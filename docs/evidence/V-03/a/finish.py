"""Export an annotated ImageGen take and measure the delivered film frame. Run with python -B."""
from pathlib import Path
import json
import hashlib
import sys
import numpy as np
from PIL import Image, ImageDraw, ImageOps
from scipy import ndimage as ndi

EV = Path(__file__).resolve().parent
ROOT = EV.parents[3]
ART = ROOT / 'video/public/art/film-v5/V03D'
OUT = ROOT / 'video/out/film-v5/candidates/V-03/a'
sys.dont_write_bytecode = True
sys.path.insert(0, str(ROOT/'docs/evidence/V-02/a2'))
from measure import metrics, oklab, mask_body
from frames import blue
sys.path.pop(0)

def read(p):
    return json.loads(p.read_text(encoding='utf-8-sig'))

def dump(p, content):
    p.write_text(json.dumps(content, ensure_ascii=False, indent=2)+'\n',encoding='utf8')

def digest(p):
    return hashlib.sha256(p.read_bytes()).hexdigest()

def colors(value):
    return np.array([int(value[i:i+2],16) for i in (1,3,5)],dtype=float)

def roi(points, size):
    mask=Image.new('1',size)
    draw=ImageDraw.Draw(mask)
    for poly in points:
        draw.polygon([(round(x*size[0]/1000),round(y*size[1]/1000)) for x,y in poly],fill=1)
    return np.asarray(mask).copy()

def body_mask(im, box):
    if box is None:
        return None
    # Use the same graph-cut and foreground colour model as V-02. A loose
    # crop alone includes warm floor reflections and rays touching the actor.
    return mask_body(im,box,{})

def grade(im, protected, target):
    a=np.asarray(im)
    # Determine monotone channel curves from every eighth pixel, retaining
    # black/white endpoints and protecting actor/AI object samples.
    sample=a[::8,::8].astype(float)/255
    weights=protected[::8,::8]
    lo=np.full(3,.24); hi=np.full(3,5.)
    for _ in range(17):
        mid=(lo+hi)/2
        mean=((sample**mid)*(1-weights[...,None])+sample*weights[...,None]).mean(axis=(0,1))*255
        lo=np.where(mean>target,mid,lo)
        hi=np.where(mean>target,hi,mid)
    gamma=(lo+hi)/2
    table=np.rint(255*(np.arange(256,dtype=float)[:,None]/255)**gamma).astype(np.uint8)
    mapped=np.stack([table[a[:,:,i],i] for i in range(3)],axis=2)
    mix=np.rint(mapped*(1-protected[...,None])+a*protected[...,None]).astype(np.uint8)
    return Image.fromarray(mix),gamma.round(5).tolist()

def remove_spill(im, allowed, world):
    bad=blue(im)&~allowed
    count=int(bad.sum())
    if not count:
        return im,0
    hsv=np.array(im.convert('HSV'))
    if world=='island':
        hsv[:,:,0][bad]=np.where(hsv[:,:,0][bad]<146,98,186)
    else:
        hsv[:,:,0][bad]=185
    arr=np.array(im)
    converted=np.asarray(Image.fromarray(hsv,'HSV').convert('RGB'))
    arr[bad]=converted[bad]
    after=Image.fromarray(arr)
    remaining=blue(after)&~allowed
    if remaining.any():
        # At low signal RGB rounding can cross an HSV bin. Neutralise only
        # these residual pixels; keep their luminance.
        v=np.asarray(after.convert('L'))
        arr[remaining]=v[remaining,None]
    return Image.fromarray(arr),count

def title_world(k):
    n=int(k[1:3])
    if n<=5 or n==22: return 'gyaru'
    if n<=9 or n==23: return 'island'
    if n<=14 or n==24: return 'ice'
    return 'horror'

def finish(name,review,pal):
    cut=name.split('-')[0]; world=title_world(cut)
    raw=ART/'raw'/(review.get('take',name)+'.png')
    with Image.open(raw) as original:
        size=list(original.size)
        source_rgb=original.convert('RGB')
        if review.get('timelineComposite'):
            from bridge import compose
            source_rgb=compose(name,export=True)
        if 'cropPermille' in review:
            source_rgb=source_rgb.crop(tuple(round(q*s/1000) for q,s in zip(review['cropPermille'],size*2)))
        im=ImageOps.fit(source_rgb,(1920,1200),Image.Resampling.LANCZOS)
    body=body_mask(im,review['x'])
    regions=review.get('regions',[])
    allowed=roi([r['polygon'] for r in regions],im.size)
    rawmean=np.asarray(im).mean(axis=(0,1));base,shade=map(colors,pal[1:3])
    allowed_min=np.minimum(base,shade);allowed_max=np.maximum(base,shade)
    protected=np.zeros((im.height,im.width),dtype=np.float32)
    if body is not None: protected=np.asarray(body).astype(np.float32)
    if body is not None and review.get('broadActorProtection'):
        radius=review['broadActorProtection']
        distance=ndi.distance_transform_edt(~np.asarray(body))
        protected=np.maximum(protected,np.exp(-.5*(distance/radius)**2).astype(np.float32))
    # Only qualifying colours within the annotated prop are protected.
    protected=np.maximum(protected,(blue(im)&allowed).astype(np.float32))
    if review.get('keepProp'):
        prop=roi(review['keepProp'],im.size)
        outside_distance=ndi.distance_transform_edt(~prop)
        protected=np.maximum(protected,np.exp(-.5*(outside_distance/24)**2).astype(np.float32))
    if review.get('goldRegions'):
        local=roi(review['goldRegions'],im.size)
        hue,sat,val=np.asarray(im.convert('HSV')).transpose(2,0,1)
        gold=local&(hue>=9)&(hue<=48)&(sat>=60)&(val>=115)
        protected=np.maximum(protected,ndi.gaussian_filter(gold.astype(np.float32),review.get('goldFeather',2)))
    protected=ndi.gaussian_filter(protected,2)
    delta=base-shade
    t=review.get('palettePosition',float(np.clip(np.dot(rawmean-shade,delta)/np.dot(delta,delta),.14,.86)))
    target=shade+delta*t
    # Keep the natural grade when the three-channel mean already lies inside
    # the approved range. Otherwise target the nearest point on the palette ramp.
    source=im; curves=[]; touched=[]
    if review.get('purpleDoor'):
        hsv=np.array(im.convert('HSV'))
        door=roi([review['purpleDoor']],im.size)
        red=door&((hsv[:,:,0]>222)|(hsv[:,:,0]<14))&(hsv[:,:,1]>66)
        hsv[:,:,0][red]=199
        pixel=np.array(im);pixel[red]=np.asarray(Image.fromarray(hsv,'HSV').convert('RGB'))[red]
        im=Image.fromarray(pixel)
    if review.get('toneRamp'):
        knots=np.array([colors(c) for c in review['toneRamp']])
        table=np.stack([np.interp(np.arange(256),[0,64,132,206,255],knots[:,i]) for i in range(3)],axis=1)
        toned=table[np.asarray(im.convert('L'))]
        hold=np.maximum(protected,ndi.gaussian_filter(allowed.astype(np.float32),10))
        hold=np.maximum(hold,review.get('toneOriginalMix',0))[...,None]
        im=Image.fromarray(np.rint(toned*(1-hold)+np.asarray(im)*hold).astype(np.uint8))
    if body is not None and review.get('backgroundShade',0):
        left,top,right,bottom=body.getbbox()
        yy,xx=np.ogrid[:im.height,:im.width]
        dist=((xx-(left+right)/2)/(right-left))**2+((yy-(top+bottom)/2)/(bottom-top))**2
        influence=np.exp(-1.4*dist)*(1-protected)
        gain=1-review['backgroundShade']*influence
        im=Image.fromarray(np.rint(np.asarray(im)*gain[...,None]).astype(np.uint8))

    for i in range(4):
        mean=np.asarray(im).mean(axis=(0,1))
        if not ((mean>=allowed_min+.35)&(mean<=allowed_max-.35)).all():
            im,gamma=grade(im,protected,target);curves.append(gamma)
        im,spill=remove_spill(im,allowed,world);touched.append(spill)
        mean=np.asarray(im).mean(axis=(0,1))
        if ((np.rint(mean)>=allowed_min)&(np.rint(mean)<=allowed_max)).all(): break
    # A neutral exposure change preserves hue where the spill pass at the
    # edge of a lavender palette raises the mean of one channel slightly.
    exposure=1.
    if not ((mean>=allowed_min)&(mean<=allowed_max)).all():
        low=np.max((allowed_min+.5)/np.maximum(mean,.01))
        high=np.min((allowed_max-.5)/np.maximum(mean,.01))
        if low<=high:
            exposure=float(np.clip(1.,low,high))
            im=im.point([min(255,round(v*exposure)) for v in range(256)]*3)
            im,spill=remove_spill(im,allowed,world);touched.append(spill)
    if body is not None and review.get('wallShadow'):
        # Shape the local shadow on the wall behind X. Rebalance the distant
        # background so the overall exposure and prescribed palette survive.
        l,t0,r,b=body.getbbox()
        yy,xx=np.ogrid[:im.height,:im.width]
        radius=((xx-(l+r)/2)/(r-l))**2+((yy-(t0+b)/2)/(b-t0))**2
        dist=ndi.distance_transform_edt(~np.asarray(body))
        edge=1-np.exp(-.5*(dist/6)**2)
        influence=np.exp(-.88*radius)*edge
        rgb=np.asarray(im,dtype=np.float32)
        wall=rgb*(1-review['wallShadow']*influence[...,None])
        lost=(rgb-wall).sum(axis=(0,1))
        headroom=(255-wall)*(1-np.exp(-.32*radius))[...,None]*edge[...,None]
        wall+=headroom*(lost/np.maximum(1,headroom.sum(axis=(0,1))))
        im=Image.fromarray(np.clip(np.rint(wall),0,255).astype(np.uint8))
        im,spill=remove_spill(im,allowed,world);touched.append(spill)
    path=ART/'originals'/(name+'.png')
    im.save(path,compress_level=5)
    native_mask=blue(im);outside=int((native_mask&~allowed).sum())
    region_counts=[dict(**r,blueCyanPixels=int((native_mask&roi([r['polygon']],im.size)).sum())) for r in regions]
    sep=None
    if body is not None:
        masks=EV/'x-masks';masks.mkdir(exist_ok=True)
        body.save(masks/(name+'.png'))
        sep=metrics(im,body)
        bounds=sep['bodyBoundsPx'];sep['heightFraction']=(bounds[3]-bounds[1])/im.height
    mean=np.asarray(im).mean(axis=(0,1))
    lab=oklab(np.array([[*mean],[*base],[*shade]],dtype=float))
    return dict(id=name,cutId=cut,rawPath=raw.relative_to(ROOT).as_posix(),rawSha256=digest(raw),rawSize=size,
                path=path.relative_to(ROOT).as_posix(),sha256=digest(path),size=list(im.size),
                rawMeanRGB=rawmean.round(3).tolist(),meanRGB=mean.round(3).tolist(),baseRGB=base.tolist(),shadeRGB=shade.tolist(),
                deltaEToBase=round(float(np.linalg.norm(lab[0]-lab[1])),6),deltaEToShade=round(float(np.linalg.norm(lab[0]-lab[2])),6),
                mean8bitRGB=np.rint(mean).astype(int).tolist(),paletteInBounds=bool(((np.rint(mean)>=allowed_min)&(np.rint(mean)<=allowed_max)).all()),gradeGamma=curves,finalExposure=round(exposure,6),
                blueCyanTotal=int(native_mask.sum()),rawBlueCyanOutside=int((blue(source)&~allowed).sum()),blueCyanOutside=outside,
                paletteSpillCorrectedPerPass=touched,blueCyanRegions=region_counts,x=sep,
                visualReview={k:v for k,v in review.items() if k not in ('regions','x','take')})

if __name__=='__main__':
    plan=read(EV/'cut-plan.json');pal={v[0]:v for v in plan['palette']}
    reviews=read(EV/'annotations.json')
    folder=EV/'frame-checks';folder.mkdir(exist_ok=True)
    for name in sys.argv[1:] or reviews.keys():
        result=finish(name,reviews[name],pal[name.split('-')[0]])
        dump(folder/(name+'.json'),result)
        print(name,'palette',result['paletteInBounds'],'outside',result['blueCyanOutside'],'height',round(result['x']['heightFraction'],3) if result['x'] else '-',flush=True)
