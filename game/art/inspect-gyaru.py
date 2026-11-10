"""Read alpha connected components to locate atlas frames. Never edits PNG pixels."""
from pathlib import Path
from PIL import Image
from collections import deque
import json
root=Path(__file__).resolve().parent
im=Image.open(root/'generated/gyaru-atlas-v1.png').convert('RGBA')
a=im.getchannel('A');w,h=im.size;px=a.load();frames={}
names=['tile','block','lift','button','chest','chest-open','slime','stone','ladder','gate','key','bow']
for i,name in enumerate(names):
 x0,y0,x1,y1=round(i%4*w/4),round(i//4*h/3),round((i%4+1)*w/4),round((i//4+1)*h/3)
 remaining={(x,y) for y in range(y0,y1) for x in range(x0,x1) if px[x,y]>=160}
 largest=[]
 while remaining:
  start=remaining.pop();q=deque([start]);component=[start]
  while q:
   x,y=q.popleft()
   for p in [(x-1,y),(x+1,y),(x,y-1),(x,y+1)]:
    if p in remaining:remaining.remove(p);q.append(p);component.append(p)
  if len(component)>len(largest):largest=component
 xs,ys=zip(*largest);l,t,r,b=max(x0,min(xs)-2),max(y0,min(ys)-2),min(x1,max(xs)+3),min(y1,max(ys)+3)
 frames[name]=[l,t,r-l,b-t]
out={'size':[w,h],'frames':frames,'method':'largest connected alpha>=160 component in each4x3 cell; JSON rectangles only'}
(root/'runtime/gyaru-frames.json').write_text(json.dumps(out,indent=2)+'\n',encoding='utf8')
print(json.dumps(out))

