"""Read-only PNG alpha and decoded-frame fidelity measurements."""
import json
import sys
from pathlib import Path
from PIL import Image, ImageChops, ImageStat

art, source, decoded = map(Path, sys.argv[1:4])
assets = []
for p in sorted((art / 'originals').glob('*.png')):
    im = Image.open(p)
    alpha = im.getchannel('A') if im.mode == 'RGBA' else None
    assets.append({'file': 'originals/' + p.name, 'width': im.width, 'height': im.height,
                   'mode': im.mode, 'alphaMin': alpha.getextrema()[0] if alpha else None,
                   'alphaMax': alpha.getextrema()[1] if alpha else None,
                   'opaqueBodyBox': alpha.point(lambda x: 255 if x > 180 else 0).getbbox() if alpha else None})
a, b = Image.open(source).convert('RGB'), Image.open(decoded).convert('RGB')
if a.size != b.size:
    raise ValueError('Frame size differs')
diff = ImageChops.difference(a, b)
frame = {'meanAbsoluteError': sum(ImageStat.Stat(diff).mean) / 3,
         'maximumChannelError': max(hi for lo, hi in diff.getextrema()), 'width': a.width, 'height': a.height,
         'lumaMeanAbsoluteError': ImageStat.Stat(ImageChops.difference(a.convert('L'), b.convert('L'))).mean[0]}
if len(sys.argv) > 4:
    delivery = Image.open(sys.argv[4]).convert('RGB')
    frame['chromaSubsamplingBaselineMAE'] = sum(ImageStat.Stat(ImageChops.difference(a, delivery)).mean) / 3
    frame['deliverySpaceMeanAbsoluteError'] = sum(ImageStat.Stat(ImageChops.difference(delivery, b)).mean) / 3
print(json.dumps({'assets': assets, 'lastFrame': frame}))
