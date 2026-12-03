"""Assemble the technical record and verify delivered files from disk. Use python -B."""
from collections import Counter
import sys
import numpy as np
from PIL import Image
from finish import ROOT, ART, EV, OUT, read, dump, digest, blue, roi, metrics
from sheets import SPLIT, START, SELECTION, TARGET, main_name, ALL

SHEETS=['colorscript','gyaru-contact','island-contact','ice-contact','horror-contact','x-consistency','island-piece','full-arc']
EXPECTED=[n for c in TARGET for n in ([c+'-start',c] if c in START else [c+'-emerald',c+'-teal'] if c in SPLIT else [c])]
CHECK=EV/'check.json'
PROV=ART/'provenance.json'
def relative(p): return p.relative_to(ROOT).as_posix()

def package():
    frames=[read(EV/'frame-checks'/(n+'.json')) for n in EXPECTED]
    prompts=read(ART/'prompts.json')['generations']
    bases=read(EV/'input-hashes.json')
    sources={p:h for p,h in bases.items()}
    review=read(EV/'annotations.json')
    generations=[]
    for g in prompts:
        take=g.get('take',g['id'])
        path=ART/'raw'/(take+'.png')
        generations.append(dict(order=g['order'],id=g['id'],take=take,
                                rawPath=relative(path),sha256=digest(path),
                                references={p:digest(ROOT/p) for p in g['references']},
                                selected=review[g['id']].get('take',g['id'])==take))
    sha={relative(p):digest(p) for p in sorted((ART/'originals').glob('*.png'))}
    sha.update({relative(p):digest(p) for p in sorted((ART/'rejects').glob('*.png'))})
    sha.update({relative(p):digest(p) for p in sorted((ART/'layers').rglob('*.png'))})
    sha.update({relative(p):digest(p) for p in sorted((EV/'x-masks').glob('*.png'))})
    sha.update({relative(OUT/(s+'.png')):digest(OUT/(s+'.png')) for s in SHEETS})
    sha[relative(ART/'prompts.json')]=digest(ART/'prompts.json')
    for artifact in ['generation-receipts.json','sheet-check.json','annotations.json']:
        sha[relative(EV/artifact)]=digest(EV/artifact)
    derivations={}
    for f in frames:
        paths=[f['rawPath']]
        if f['visualReview'].get('timelineComposite'):
            paths.append(relative(ART/'raw/V12_C02.png'))
        derivations[f['id']]={'sourcePNGs':{k:digest(ROOT/k) for k in paths},'output':f['path'],
                              'framingPermille':f['visualReview'].get('cropPermille',[0,0,1000,1000])}
    dump(PROV,dict(task='V-03',run='V-03-r1',method='Codex built-in image_gen, preserved raw PNGs, LANCZOS framing and documented colour finish. The two V12_C03 frames use separate generated bridge and timeline layers.',
                   sources=sources,generations=generations,derivations=derivations,deliverables=sha))
    issues=[]
    for f in frames:
        n=f['id'];rv=f['visualReview']
        for key,ok in [('palette',f['paletteInBounds']),('blue spill',f['blueCyanOutside']==0),('band',rv['band']=='clear'),('text',rv['readableText']=='none'),('human figure',rv['humanFigure']=='none')]:
            if not ok:issues.append({'id':n,'issue':key})
        if f['x'] and f['x']['heightFraction']<.30 and n.split('-')[0] not in {'V01_C01','V03_C01','V06_C01','V08_C01','V11_C01','V13_C01','V16_C01','V18_C01'}:
            issues.append({'id':n,'issue':'X below 30%'})
        if rv.get('issue'):issues.append({'id':n,'issue':rv['issue']})
    summary=dict(cuts=len(TARGET),scenes=len(set(n[:3] for n in TARGET)),frames=len(frames),starts=len(START),alternativeColors=len(SPLIT),extraTakes=len(generations)-len(frames),reviewSheets=len(SHEETS),fullArcCuts=len(ALL),allFramesDistinct=len(set(f['sha256'] for f in frames)),blueCyanOutside=sum(f['blueCyanOutside'] for f in frames),blueCyanTotal=sum(f['blueCyanTotal'] for f in frames),paletteWithin=sum(f['paletteInBounds'] for f in frames),visibleXFrames=sum(f['x'] is not None for f in frames))
    dump(CHECK,dict(task='V-03',run='V-03-r1',technicalStatus='PASS' if not issues else 'REVIEW',summary=summary,issues=issues,
                    designApproval='pending',sheetPixelVerification=read(EV/'sheet-check.json'),baselineCommit='3ef5c4669710192219985e29feb143a9fc98ffba',checkpoint='cp20-r2',
                    preflight='Master check-V-03: C04 PASS, C05 FAIL V-02-r6 explicitly permitted, C01 WARN unset. Child process separately read git ref and recomputed spec/scope/dispatch hashes. No control output rewritten.',
                    methods=dict(blue='Native HSV 117..177, saturation >=36, value >=30, on Pillow 0..255 scale. Polygons in thousandths, each delimited on a visual inspection of the image. -teal chalk is a separately named exception.',
                                 palette='Full-frame arithmetic sRGB mean, rounded to the same 8-bit colour precision as the two hex endpoints, tested against their per-channel interval. The fractional mean and OKLab distance from it to both endpoints are also recorded.',
                                 separation='V-02 graph-cut body segmentation on the individually annotated crop of the image. Native binary masks saved. V-02 measure.metrics gives mean OKLab inside body and its 40-native-pixel exterior ring. Separation readings are descriptive.',
                                 screen='Reviewed the still image for readable text, people, and face or essential prop at/below y=936; lower decorative floor and shadow may remain. Isolated punctuation and geometric marks required by the story are pictograms.',
                                 format='Each original is a 1920×1200 single-layer PNG. Initial captures, normalized PNGs, images actually used as references, rejected takes and comparison sheets are individually hashed.'),
                    sheets={s:relative(OUT/(s+'.png')) for s in SHEETS},frames=frames))
    print('Packaged',summary,'issues',issues,flush=True)

def ensure(ok,message):
    if not ok:raise ValueError(message)

def verify():
    rec=read(CHECK);p=read(PROV);generation=read(ART/'prompts.json')['generations']
    actual=list((ART/'originals').glob('*.png'));frames=rec['frames']
    ensure(len(TARGET)==48 and len(EXPECTED)==59 and set(EXPECTED)=={f.stem for f in actual},'expected frame inventory')
    ensure(set(TARGET)=={k for k in ALL if k not in SELECTION} and len(SELECTION)==30 and len(ALL)==78,'V5 and 30 selected originals')
    ensure(EXPECTED==[f['id'] for f in frames],'cut and variant order')
    ensure([g['order'] for g in generation]==list(range(1,len(generation)+1)),'generation order')
    ensure(max(Counter(g['id'].split('-')[0] for g in generation).values())<=3,'three-generation limit per cut')
    ensure(len(generation)==len(p['generations']),'generation inventory')
    for g,rr in zip(generation,p['generations']):
        ensure(g['id']==rr['id'] and digest(ROOT/rr['rawPath'])==rr['sha256'],'raw checksum '+g['id'])
        ensure(all(digest(ROOT/k)==v for k,v in rr['references'].items()),'reference checksums '+g['id'])
    rejected={digest(f) for f in (ART/'rejects').glob('*.png')}
    ensure(rejected=={rr['sha256'] for rr in p['generations'] if not rr['selected']},'all rejected takes preserved')
    ensure(all(digest(ROOT/k)==v for k,v in {**p['sources'],**p['deliverables']}.items()),'source/deliverable SHA-256')
    ensure(len({f['sha256'] for f in frames})==59,'distinct image count')
    for f in frames:
        n=f['id'];path=ROOT/f['path']
        with Image.open(path) as png:
            ensure(png.format=='PNG' and png.size==(1920,1200),n+' PNG frame')
            im=png.convert('RGB')
        ensure(digest(path)==f['sha256'],n+' frame checksum')
        b=blue(im); reg=roi([r['polygon'] for r in f['blueCyanRegions']],im.size)
        ensure(int(b.sum())==f['blueCyanTotal'] and int((b&~reg).sum())==f['blueCyanOutside'],n+' blue measurement')
        mean=np.asarray(im).mean(axis=(0,1));a=np.array(f['baseRGB']);z=np.array(f['shadeRGB'])
        ensure(np.allclose(mean,f['meanRGB'],atol=.00051),n+' mean')
        mean8=np.rint(mean)
        ensure(f['paletteInBounds']==bool(np.all((mean8>=np.minimum(a,z))&(mean8<=np.maximum(a,z)))),n+' palette measurement')
        if f['x']:
            with Image.open(EV/'x-masks'/(n+'.png')) as mask:
                result=metrics(im,mask.convert('1'))
                ensure(all(f['x'][k]==v for k,v in result.items()),n+' OKLab / 40px ring')
    for n in SHEETS:
        with Image.open(OUT/(n+'.png')) as sh:
            ensure(sh.format=='PNG' and sh.width>=800 and sh.height>=600,n+' PNG');sh.verify()
    print('Integrity PASS: 22 scenes / 48 cuts / 59 distinct full-size PNGs / 8 sheets / 78 chronological thumbnails.')
    print('All input, reference, raw and delivered SHA-256 hashes matched.')
    print('Blue masks, sRGB mean, OKLab separation and 40 px exterior ring values independently recomputed.')
    print('Technical verdict:',rec['technicalStatus'], '|',len(rec['issues']),'outstanding items')
    if rec['issues']:sys.exit(1)
if __name__=='__main__':
    if sys.argv[1:]==['package']:package()
    elif sys.argv[1:]==['verify']:verify()
    else:raise SystemExit('usage: verify.py package | verify')
