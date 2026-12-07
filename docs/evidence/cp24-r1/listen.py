"""Cut six excerpts from the browser's mixed game output and compare them with A-18."""
import json
import sys
from pathlib import Path

import numpy as np
from scipy.signal import correlate, resample_poly

from balance import HERE, TABLE, integrated, music_model, stem_gain
from media import OUT, run, samples, sha, streams

IDS = ["V00","V01","V05","V15","V20","V21"]
RATE = 48_000


def capture_pcm(path, start, duration):
    data = run("ffmpeg","-nostdin","-v","error","-ss",f"{start:.7f}","-i",path,"-t",f"{duration:.7f}",
               "-vn","-ac","2","-ar","48000","-f","f32le","-").stdout
    return np.frombuffer(data,"<f4").reshape(-1,2)


def anchors(game, capture, nominal):
    # Locate distinctive film effects independently in eight sections of the recorded stereo signal.
    # These positions account for the recorder's time origin and the two browser audio clocks.
    width, radius = RATE//3, int(RATE*.45)
    power = np.mean(game**2,axis=1)
    windows = np.arange(radius,len(game)-width-radius,2400)
    sums = np.r_[0.,np.cumsum(power,dtype=float)]
    found = []
    for part in np.array_split(windows,8):
        if len(part)==0:continue
        best=None
        for i in sorted(part,key=lambda j:sums[j+width]-sums[j],reverse=True)[:12]:
            c = int(np.argmax(np.mean(game[i:i+width]**2,axis=0)))
            ref = game[i:i+width,c].astype(float)
            if ref.std()<1e-5:continue
            pos = nominal+i-radius
            hay = capture[pos:pos+width+2*radius,c].astype(float)
            if pos<0 or len(hay)<width:continue
            conv=correlate(hay,ref-ref.mean(),mode="valid",method="fft")
            total=np.r_[0.,np.cumsum(hay)]; energy=np.r_[0.,np.cumsum(hay**2)]
            denom=(energy[width:]-energy[:-width])-(total[width:]-total[:-width])**2/width
            coeff=conv/(np.sqrt(np.maximum(1e-20,denom))*np.linalg.norm(ref-ref.mean()))
            j=int(np.argmax(coeff)); value=float(coeff[j])
            if best is None or value>best[2]:best=(int(i+width//2),int(pos+j-i),value)
        if best and best[2]>.45:found.append(best)
    if len(found)<2:raise RuntimeError("Too few independently aligned film-effect windows")
    return found


def level(x):
    if not len(x) or np.max(abs(x))<1e-5:return None
    value=integrated(x)
    return round(float(value),2) if np.isfinite(value) else None


def picture(path,seconds):
    raw=run("ffmpeg","-nostdin","-v","error","-ss",f"{seconds:.6f}","-i",path,
            "-frames:v","1","-vf","scale=64:40","-pix_fmt","rgb24","-f","rawvideo","-").stdout
    return np.frombuffer(raw,dtype=np.uint8).astype(float)


def recorded_excerpt_checks(indexed, cut, seconds, file):
    """Identify the same browser take in the delivered MP4, including its gameplay handles."""
    recorded = samples(file)
    checks = []
    for t in (1.5, seconds/2, seconds-1.5):
        first = round(t*RATE)
        clip = resample_poly(recorded[first:first+14_400].mean(axis=1), 1, 8)
        source = capture_pcm(indexed, cut+t-.15, .6)
        reference = resample_poly(source.mean(axis=1), 1, 8)
        if np.max(abs(clip)) < .00003 and np.max(abs(reference)) < .00003:
            checks.append(None)
            continue
        width = len(clip)
        centered = clip-clip.mean()
        cov = correlate(reference, centered, mode="valid")
        sums = np.r_[0., np.cumsum(reference, dtype=float)]
        energy = np.r_[0., np.cumsum(reference**2, dtype=float)]
        local = energy[width:]-energy[:-width]-(sums[width:]-sums[:-width])**2/width
        denom = np.sqrt(np.maximum(1.e-14, local))*max(np.linalg.norm(centered), 1.e-10)
        checks.append(round(float(np.max(cov/denom)), 4))
    return checks


def captured_music_gain(residual, model):
    """Fit the native music amplitude in windows where the two browser clocks can be aligned."""
    observed=resample_poly(np.mean(residual,axis=1),1,8)
    source=resample_poly(np.mean(model,axis=1),1,8)
    width,radius=1800,3300
    gains=[]; correlations=[]
    for pos in range(0,len(source)-width,1200):
        obs=observed[pos:pos+width]
        if np.std(obs)<1.e-4:continue
        lo=max(0,pos-radius);ref=source[lo:pos+width+radius]
        cov=correlate(ref,obs-obs.mean(),mode="valid",method="fft")
        sums=np.r_[0.,np.cumsum(ref)]
        squares=np.r_[0.,np.cumsum(ref*ref)]
        energy=squares[width:]-squares[:-width]-(sums[width:]-sums[:-width])**2/width
        corr=cov/(np.sqrt(np.maximum(energy,1e-16))*np.linalg.norm(obs-obs.mean()))
        i=int(np.argmax(corr))
        if corr[i]>.85 and energy[i]/width>1.e-8:
            gains.append(cov[i]/energy[i]);correlations.append(corr[i])
    assert len(gains)>=3,"Insufficient independently aligned music windows"
    return float(np.median(gains)),len(gains),float(np.median(correlations))


def main():
    campaign_name = "sound-first-take.json" if "--first-take" in sys.argv else "sound-campaign.json"
    campaign=json.loads((HERE/campaign_name).read_text("utf-8"))
    rows={r["id"]:r for r in campaign["rows"]}
    first_four="--first-four" in sys.argv
    ids=IDS[:4] if first_four else IDS
    sources={name:campaign["recordingFile"] for name in ids}
    if not first_four and (HERE/"recording-audit.json").exists():
        final=json.loads((HERE/"sound-audit.json").read_text("utf-8"))
        session=json.loads((HERE/"recording-audit.json").read_text("utf-8"))
        assert final["recordingFile"]==session["recordingFile"]
        for r in final["rows"]:
            if r["id"] in ("V20","V21"):
                rows[r["id"]]=r;sources[r["id"]]=session["recordingFile"]
    routes=json.loads(TABLE.read_text("utf-8"))
    reference={r["id"]:r for r in json.loads((HERE/"balance.json").read_text("utf-8"))["films"]}
    scratch=(HERE/"browser-scratch").resolve()
    output=HERE/"listen";output.mkdir(exist_ok=True)
    measured=[]
    for name in ids:
        raw=Path(sources[name]).resolve()
        assert raw.is_relative_to(scratch)
        indexed=scratch/(raw.stem+"-seekable.mkv")
        # Preserve browser packets while building a seek table for the three-second handles.
        if not indexed.exists():run("ffmpeg","-nostdin","-v","error","-n","-i",raw,"-c","copy",indexed)
        row=rows[name]; start=row["bounds"]["start"]
        end=row["bounds"]["end"]
        src=OUT/(name+".mp4");frames=int(streams(src)[0]["nb_frames"]); count=frames*1600
        dry=samples(src)[:count]
        origin=max(0,start-.8)
        recording=capture_pcm(indexed,origin,end-origin+.8)
        hits=anchors(dry,recording,round((start-origin)*RATE))
        offsets=np.array([h[1] for h in hits])
        # Wall and Web Audio samples are independent observations. Preserve any observed stall in the clip.
        actual=origin+float(np.median(offsets[:3]))/RATE
        assert actual>=2.97,"The gameplay recording must include the three-second lead-in"
        seconds=6+end-start
        cut=max(0,actual-3)
        target=output/(name+".mp4")
        def aligned_file(file):
            return all(abs(float(s["duration"])-seconds)<.12 and float(s["start_time"])<1/30 for s in streams(file))
        def matching_capture(checks):
            return len(checks)==3 and all(c is None or c>.95 for c in checks)
        excerpt_checks=[]
        if target.exists() and aligned_file(target):
            excerpt_checks=recorded_excerpt_checks(indexed,cut,seconds,target)
        if not matching_capture(excerpt_checks):
            lead=max(0,cut-2)
            candidate=scratch/(name+"-CFR.mp4")
            run("ffmpeg","-nostdin","-v","error","-n","-ss",f"{lead:.7f}","-i",indexed,"-ss",f"{cut-lead:.7f}",
                "-t",f"{seconds:.7f}","-map","0:v:0","-map","0:a:0","-vf","fps=fps=30:start_time=0",
                "-c:v","libx264","-preset","veryfast","-crf","19","-pix_fmt","yuv420p","-threads","4",
                "-c:a","aac","-b:a","224k","-ar","48000","-ac","2","-movflags","+faststart",candidate)
            assert aligned_file(candidate)
            excerpt_checks=recorded_excerpt_checks(indexed,cut,seconds,candidate)
            assert matching_capture(excerpt_checks), "The exported sound must match the recorded browser take"
            candidate.replace(target)
        comparison=Path("video/out/film-v5/m3")/name/(name+"_s1_handles.mp4")
        real=samples(target);ref=samples(comparison)
        def sections(pcm):
            return dict(beforeLUFS=level(pcm[:3*RATE]),filmLUFS=level(pcm[3*RATE:3*RATE+count]),
                        afterLUFS=level(pcm[-3*RATE:]),wholeLUFS=level(pcm))
        ours,accepted=sections(real),sections(ref)
        v,a=streams(target)
        assert v["width"]==960 and v["height"]==600 and a["channels"]==2
        assert abs(float(v["duration"])-seconds)<.12 and abs(float(a["duration"])-seconds)<.12
        picture_checks=[];picture_offsets=[]
        for frac in (.25,.5,.75):
            pos=frames*frac/30
            seen=picture(target,3+pos)
            matches=[]
            for offset in (0,-1,1,-2,2,-3,3):
                expected=picture(src,pos+offset/30)
                score=float(np.corrcoef(seen,expected)[0,1])
                matches.append((score,offset))
                if score>.94:break
            score,offset=max(matches)
            picture_checks.append(round(score,4));picture_offsets.append(offset)
        assert min(picture_checks)>.8,"Captured picture differs from film"
        # Estimate gains independently from the recording. Encoded residual also contains Opus/AAC
        # error, so only signal correlated with the native OGG is attributed to game music.
        indices=np.arange(count)
        drift=np.interp(indices,[h[0] for h in hits],offsets)
        recorded=np.column_stack([np.interp(indices+drift,np.arange(len(recording)),recording[:,c]) for c in range(2)])
        effect_scale=stem_gain(dry,recorded)
        stem=dry*effect_scale
        model=music_model(routes[name],count,row["priorPosition"])
        music_scale,matches,quality=captured_music_gain(recorded-stem,model)
        difference=level(stem)-level(model*music_scale)
        measured.append(dict(id=name,source="local browser Phaser canvas, HTML video, Web Audio master and media element",
            captureFile=raw.name,captureComparison=["before","film","after"],captureCorrelation=excerpt_checks,
            path="listen/"+target.name,sha256=sha(target),bytes=target.stat().st_size,frames=int(v["nb_frames"]),
            seconds=float(v["duration"]),recorded=ours,acceptedHandles=accepted,overallDeltaLU=round(ours["wholeLUFS"]-accepted["wholeLUFS"],2),
            referenceCenterFrame=row["crossAt"],gameCenterFrame=row["actualCrossFrame"],
            centerOffsetFrames=row["actualCrossFrame"]-row["crossAt"],recordedFilmMinusMusicLU=round(difference,2),
            recordedBalanceDeltaLU=round(difference-reference[name]["acceptedFilmMinusMusicLU"],2),
            fittedFilmGain=round(effect_scale,5),fittedNativeMusicGain=round(music_scale,5),
            matchedMusicWindows=matches,medianMusicCorrelation=round(quality,4),
            checkedPictureCorrelation=picture_checks,checkedPictureOffsetsFrames=picture_offsets,
            anchorCorrelationRange=[round(min(h[2] for h in hits),3),round(max(h[2] for h in hits),3)],
            audioStartCorrectionMs=round((actual-start)*1000,2),handleSource=comparison.as_posix()))
        print(name,round(seconds,3),"s, body LUFS",ours["filmLUFS"],"reference",accepted["filmLUFS"],flush=True)
    (HERE/("listening-first.json" if first_four else "listening.json")).write_text(json.dumps(measured,indent=2)+"\n",encoding="utf-8")


if __name__=="__main__":main()
