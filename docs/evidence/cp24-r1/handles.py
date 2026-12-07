"""Estimate the accepted equal-power centers directly from the six listening references."""
import json
from functools import lru_cache
from pathlib import Path

import numpy as np
from scipy.signal import correlate, resample_poly

from balance import HERE, TABLE, stem_gain, track
from media import samples

SR = 6000
SPF = SR//30


def mono(x):
    return resample_poly(np.mean(x,axis=1),1,8).astype(float)


@lru_cache(maxsize=6)
def song(sound):
    return mono(track(sound))


def source_offset(sound, reference, frame):
    # Search the shipped OGG for a short passage of the decoded listening reference.
    source=song(sound)
    first=int(frame*SPF)
    piece=reference[first:first+2*SPF]
    if len(piece)<SPF:raise ValueError("short search passage")
    centered=piece-np.mean(piece)
    corr=correlate(source,centered,mode="valid",method="fft")
    sums=np.r_[0.,np.cumsum(source)]
    power=np.r_[0.,np.cumsum(source**2)]
    width=len(piece)
    denom=power[width:]-power[:-width]-(sums[width:]-sums[:-width])**2/width
    normalized=corr/(np.sqrt(np.maximum(1e-10,denom))*np.linalg.norm(centered))
    peak=int(np.argmax(normalized))
    return peak-first,float(normalized[peak])


def estimate(name,cue):
    src=Path("video/out/film-v5/m3")/name
    handles=samples(src/(name+"_s1_handles.mp4"))
    body=samples(src/(name+"_s1_game.mp4"))[:cue["length"]*1600]
    if name=="V00":
        item=json.loads((Path("docs/evidence/A-18/a/V00/verification.json")).read_text("utf-8"))["handles"]
        return dict(id=name,source="A-18 V00 accepted-handle PCM reference comparison",startFrame=item["cut12StartFrame"],
                    centerFrame=item["cut13SettledFrame"],bodyCorrelation=item["bodyCorrelation"],
                    postCorrelation=item["postB09ReferenceCorrelation"])
    g=mono(body);h=mono(handles)
    amp=stem_gain(body,handles[3*48000:3*48000+len(body)])
    residual=h.copy();residual[90*SPF:90*SPF+len(g)]-=g*amp
    center=cue["center"]
    start=cue.get("start",center-cue["frames"]/2);end=cue.get("end",center+cue["frames"]/2)
    # Both anchors lie close to the dissolve, but on opposite sides. A moving compilation
    # loop can contain a seam, so evaluate several alternative alignments on each side.
    def candidates(sound,frames):
        found=[source_offset(sound,residual,90+f) for f in frames]
        best={}
        for offset,c in found:best[offset]=max(best.get(offset,0),c)
        return sorted(best.items(),key=lambda kv:kv[1],reverse=True)[:3]
    left=candidates(cue["before"],[max(-75,int(start)-i) for i in (2,6,11,17,24)])
    right=candidates(cue["after"],[min(cue["length"]+64,int(end)+i) for i in (1,4,9,15,22)])
    lo=max(0,int(start)-8);hi=min(cue["length"],int(end)+10)
    ix=np.arange((lo+90)*SPF,(hi+90)*SPF,2); frame=ix/SPF-90
    obs=h[ix];dry=g[ix-90*SPF]
    points=np.array(cue["duck"])
    duck=10**(np.interp(frame,points[:,0],points[:,1])/20)
    best=None
    for off0,c0 in left:
        a=song(cue["before"]); old=a[(ix+off0)%len(a)]*duck
        for off1,c1 in right:
            b=song(cue["after"]); new=b[(ix+off1)%len(b)]*duck
            for shift in range(-12,13):
                theta=np.interp(frame,[start+shift,center+shift,end+shift],[0,np.pi/4,np.pi/2])
                parts=np.column_stack((old*np.cos(theta),new*np.sin(theta),dry))
                gains=np.linalg.lstsq(parts,obs,rcond=None)[0]
                if min(gains[:2])<=0:continue
                error=np.mean((obs-parts@gains)**2)
                if best is None or error<best[0]:best=(error,shift,c0,c1)
    if best is None:return dict(id=name,centerFrame=None,method="unresolved")
    residualPower,shift,c0,c1=best
    fit=float(1-residualPower/np.mean(obs**2))
    return dict(id=name,source="decoded s1_handles, approved dry film and shipped OGG waveform fit",
                cueCenterFrame=center,centerFrame=center+shift,fitPowerFraction=round(fit,5),
                referenceAnchors=[round(c0,4),round(c1,4)])


if __name__=="__main__":
    routes=json.loads(TABLE.read_text("utf-8"))
    rows=[estimate(n,routes[n]) for n in ("V00","V01","V05","V15","V20","V21")]
    (HERE/"handles-timing.json").write_text(json.dumps(rows,indent=2)+"\n",encoding="utf-8")
    for r in rows:print(r["id"],r.get("centerFrame"),r.get("fitPowerFraction"))
