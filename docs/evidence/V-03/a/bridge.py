"""Composite the two generated bridge poses onto the approved film's ice timeline shot."""
from PIL import Image,ImageFilter
import numpy as np
from scipy import ndimage as ndi
from finish import ART,EV,read
def compose(name,export=False):
    raw=Image.open(ART/'raw'/(name+'.png')).convert('RGB')
    plate=Image.open(ART/'raw/V12_C02.png').convert('RGB')
    start=name.endswith('-start')
    box=(198,113,284,151) if start else (198,124,285,164)
    crop=raw.crop(tuple(round(v*q/base) for v,q,base in zip(box,list(raw.size)*2,[416,260]*2)))
    h,s,v=np.asarray(crop.convert('HSV')).transpose(2,0,1)
    alpha=np.clip((s.astype(float)-50)/55,0,1)*np.clip((v.astype(float)-75)/52,0,1)*((h>=3)&(h<48))
    pieces,k=ndi.label(alpha>.18);mass=np.bincount(pieces.ravel());mass[0]=0
    if k==0:raise ValueError('bridge mask unavailable')
    area=ndi.binary_dilation(pieces==mass.argmax(),iterations=2)
    alpha=Image.fromarray(np.rint(255*alpha*area).astype(np.uint8)).filter(ImageFilter.GaussianBlur(.45))
    bridge=crop.convert('RGBA');bridge.putalpha(alpha)
    bridge=bridge.crop(bridge.getbbox())
    w=round(plate.width*.29);h=round(bridge.height*w/bridge.width)
    bridge=bridge.resize((w,h),Image.Resampling.LANCZOS)
    pos=(round(plate.width*.347),round(plate.height*(.344 if not start else .285))-h)
    layer=Image.new('RGBA',plate.size);layer.alpha_composite(bridge,pos)
    if export:
        layers=ART/'layers'/'V12_C03';layers.mkdir(parents=True,exist_ok=True)
        if not (layers/'timeline.png').exists():plate.save(layers/'timeline.png')
        layer.save(layers/('bridge-start.png' if start else 'bridge.png'))
    return Image.alpha_composite(plate.convert('RGBA'),layer).convert('RGB')
