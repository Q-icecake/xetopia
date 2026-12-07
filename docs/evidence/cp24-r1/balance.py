"""Compare the film-to-music level difference in the accepted mix and the game's gain model."""
import json
import sys
from functools import lru_cache
from pathlib import Path

import numpy as np
from scipy.signal import sosfilt

from media import PUBLIC, OUT, samples

HERE = Path(__file__).resolve().parent
TABLE = OUT / "music.json"
RATE = 48_000
# BS.1770 K-weighting for 48 kHz. Integrated loudness uses 400 ms blocks, 75% overlap.
K = [[1.53512485958697, -2.69169618940638, 1.19839281085285, 1, -1.69065929318241, .73248077421585],
     [1, -2, 1, 1, -1.99004745483398, .99007225036621]]


def integrated(pcm):
    filtered = sosfilt(K, pcm, axis=0)
    energy = np.r_[0., np.cumsum(np.sum(filtered * filtered, axis=1))]
    starts = np.arange(0, len(pcm) - 19200 + 1, 4800)
    powers = (energy[starts+19200] - energy[starts]) / 19200
    above = powers[powers > 10 ** ((-70 + .691) / 10)]
    if not len(above):return -np.inf
    gated = above[above >= np.mean(above) * .1]
    return -.691 + 10 * np.log10(np.mean(gated))


def stem_gain(game, view):
    # Fit the shared effects stem on 100 ms blocks dominated by those effects.
    # The approved AAC and group-specific mastering can differ from a single scalar.
    g = game[:len(game)//4800*4800].reshape(-1, 9600).astype('float64')
    v = view[:len(g)*4800].reshape(-1, 9600).astype('float64')
    gg = np.einsum('ij,ij->i',g,g)
    gv = np.einsum('ij,ij->i',g,v)
    vv = np.einsum('ij,ij->i',v,v)
    similarity = gv / np.sqrt(np.maximum(1e-30, gg*vv))
    chosen = (gg > np.max(gg)*.005) & (similarity >= .90)
    if not chosen.any():
        chosen = gg > np.max(gg)*.2
    return float(np.median(gv[chosen] / gg[chosen]))


@lru_cache(maxsize=7)
def track(sound):
    source, = Path("game/audio/ogg").glob(sound + "*.ogg")
    return samples(source)


def routing(path):
    cue = json.loads(path.read_text("utf-8-sig"))
    name = path.name[:3]
    route = dict(id=name, source=path.as_posix(), length=cue["frames"], releaseFrames=15)
    if name == "V00":
        route.update(before=None, after="B09", center=None, frames=0, entry=[1575,1710],
                     duck=[[0,None],[1575,None],[1710,-10],[cue["frames"]-1,-10]])
    else:
        route.update({k:v for k,v in cue["music"].items() if k in ("before","after","start","center","end","frames")})
        route["duck"] = cue["duck"]
    return route


def music_model(route, count, before_seconds=3., after_offset=0.):
    frame = np.arange(count) / 1600
    def segment(sound, seconds):
        pcm = track(sound)
        return pcm[(np.arange(count)+round(seconds*RATE)) % len(pcm)]
    if route.get("entry"):
        start, end = route["entry"]
        return segment(route["after"], -start/30+after_offset) * (
            np.clip((frame-start)/(end-start),0,1) * 10**(-10/20))[:,None]
    if route["before"] == route["after"]:
        music = segment(route["before"], before_seconds)
    else:
        center = route["center"]
        start = route.get("start",center-route["frames"]/2)
        end = route.get("end",center+route["frames"]/2)
        phase = np.interp(frame,[start,center,end],[0,np.pi/4,np.pi/2])
        music = (segment(route["before"],before_seconds) * np.cos(phase)[:,None] +
                 segment(route["after"],-start/30+after_offset) * np.sin(phase)[:,None])
    points = np.array(route["duck"])
    return music * (10**(np.interp(frame,points[:,0],points[:,1])/20))[:,None]


@lru_cache(maxsize=7)
def track_power(sound):
    y = sosfilt(K,track(sound),axis=0)
    count = len(y)//1600
    return np.sum(y[:count*1600].reshape(count,1600,2)**2,axis=(1,2))/1600


def phase_profile(cue, film_lu, reference_gap):
    # Model BS.1770 energy at 30 Hz over two independent tracks. For the common-source
    # practice cuts there is only one term. The incoming track starts at the cue.
    f = np.arange(cue["length"])
    pts = np.array(cue["duck"])
    energy_gain = 10**(np.interp(f,pts[:,0],pts[:,1])/10)
    before = track_power(cue["before"])
    if cue["before"] == cue["after"]:
        left = energy_gain
        right = np.zeros_like(left)
    else:
        center = cue["center"]
        start = cue.get("start",center-cue["frames"]/2)
        end = cue.get("end",center+cue["frames"]/2)
        theta = np.interp(f,[start,center,end],[0,np.pi/4,np.pi/2])
        left = energy_gain*np.cos(theta)**2
        incoming = track_power(cue["after"])
        right = energy_gain*np.sin(theta)**2*np.interp((f-start)%len(incoming),np.arange(len(incoming)),incoming)
    profile=[]
    for position in range(0,len(before),15):
        signal = before[(f+position)%len(before)]*left+right
        sums = np.r_[0.,np.cumsum(signal)]
        block = (sums[12::3]-sums[:-12:3])/12
        above = block[block>10**((-70+.691)/10)]
        loud = -.691+10*np.log10(np.mean(above[above>=np.mean(above)*.1]))
        profile.append(round(float(reference_gap+loud-film_lu),3))
    return profile


def calibrated_gain(route, position):
    if not route.get("gainByHalfSecond"):
        return route["videoGainDb"]
    profile=route["gainByHalfSecond"]
    q=(position%route["periodSeconds"])*2
    return float(np.interp(q,[*range(len(profile)),route["periodSeconds"]*2],[*profile,profile[0]]))


def measure(route, verify, observation=None):
    name = route["id"]
    base = Path("video/out/film-v5/m3") / name
    count = route["length"]*1600
    g = samples(base / (name+"_s1_game.mp4"))[:count]
    view = samples(base / (name+"_s1.mp4"))[:count]
    factor = stem_gain(g,view)
    film_ref = g*factor
    ref_gap = integrated(film_ref) - integrated(view-film_ref)
    position = observation["priorPosition"] if observation else 3.
    model = music_model(route,count,position)
    dry = samples(OUT/(name+".mp4"))[:count] if verify else g
    game_gap = integrated(dry) - integrated(model)
    trim = route.get("videoGainDb",round(ref_gap-game_gap,2))
    route["videoGainDb"] = trim
    if not verify and route["before"]:
        route["periodSeconds"]=len(track(route["before"]))/RATE
        route["gainByHalfSecond"]=phase_profile(route,integrated(dry),ref_gap)
    trim = calibrated_gain(route,position)
    if observation:
        assert abs(trim-observation["videoGainDb"])<.005
        trim=observation["videoGainDb"]
    adjusted = integrated(dry * 10**(trim/20)) - integrated(model)
    return dict(id=name, acceptedFilmMinusMusicLU=round(ref_gap,3), gameFilmMinusMusicLU=round(adjusted,3),
                differenceLU=round(adjusted-ref_gap,3), fittedEffectsGain=round(factor,5),
                beforePositionSeconds=round(position,4),videoGainDb=round(trim,4))


if __name__ == "__main__":
    natural = "--natural" in sys.argv
    actual = "--campaign" in sys.argv or natural
    verify = "--verify" in sys.argv or actual
    routes = json.loads(TABLE.read_text("utf-8")) if verify else {
        p.name[:3]:routing(p) for p in sorted(PUBLIC.glob("*/*_cues.json"),key=lambda p:p.name)}
    assert len(routes)==25
    observed = "sound-campaign.json" if natural else "sound-audit.json"
    rows = {r["id"]:r for r in json.loads((HERE/observed).read_text("utf-8"))["rows"]} if actual else {}
    if actual: assert len(rows)==25
    measurements = [measure(route,verify,rows.get(route["id"])) for route in routes.values()]
    if verify:
        output="campaign-balance.json" if actual else "balance.json"
        if natural:
            output="natural-balance.json"
        (HERE/output).write_text(json.dumps({"method":"BS.1770 gated stereo, decoded approved AAC effects fitted to viewing mix, native OGG and per-frame power crossfade. The incoming track begins at its cue.",
            "priorMusicPhase":"Observed game playhead and HTML video volume" if actual else "Three seconds into the preceding game track",
            "films":measurements}, indent=2)+"\n",encoding="utf-8")
    else:
        if "--add-phase-profile" in sys.argv:
            old=json.loads(TABLE.read_text("utf-8"))
            assert set(old)==set(routes) and all("gainByHalfSecond" not in r for r in old.values())
            assert all(old[k]["source"]==v["source"] for k,v in routes.items())
        with TABLE.open("w" if "--add-phase-profile" in sys.argv else "x",encoding="utf-8") as f:
            json.dump(routes,f,indent=2); f.write("\n")
    worst = max(abs(m["differenceLU"]) for m in measurements)
    print("films",len(routes),"maximum balance difference LU",worst)
    assert worst <= 1.5
