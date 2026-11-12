"""Deterministic T10 captions/contact sheets. Never modifies generated originals."""
import ast
import io
import hashlib
import json
import re
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont, ImageOps
from pipeline import ROOT, ART, OUT, SRC, STORY, FONT, NAMES, CUTS, read, write, sha, rel, image_info, now

SELECTED_ATTEMPTS = {'K1_M4':2, 'K2_M4':2, 'K4_M3':2, 'K5_M3':2, 'K7_M1':2}
REJECTS = [
 ('K1_M4_a1', 'R1', '정상이 아니라 M1 출발 지점에 깃발이 추가됨'),
 ('K2_M4_a1', 'R2', 'M3의 노화·낡은 화분 대신 젊은 X와 초기 정원으로 회귀'),
 ('K4_M3_a1', 'R3', 'X가 중앙 빈 땅 가장자리에 도달하지 않고 귀퉁이에 남음'),
 ('K5_M3_a1', 'R4', 'M1과 별자리 진행·X의 누운 자세 차이가 너무 작음'),
 ('K7_M1_a1', 'R5', '활자 무늬가 Z·N 등 실제 영문자로 읽힐 수 있음'),
]
OBSERVATIONS = {
 'K1_M1':'거대 산맥과 구름, 왼쪽 아래 작은 노란 X와 분필. 따뜻한 회갈색, 파란 물건 없음.',
 'K1_M3':'눈보라와 정상 아래 바위 선반, 눈이 묻고 빛바랜 기울어진 X. 사람 신체 없음.',
 'K1_M4':'다른 봉우리 위 정상, 기존 파란 깃발과 00:40:00 타이머, 발자국 없음. AI 몸 없음.',
 'K2_M1':'빈 흙 화분과 빈 이름표, 노란 X의 낮은 접사. 과슈 붓결, 파랑 없음.',
 'K2_M3':'갈라진 화분·낙엽·빈 물뿌리개, 반쯤 감긴 눈과 기운 X. 담장 밖 어두움.',
 'K2_M4':'같은 낡은 화분과 늙은 X, 담장 개구부 너머 푸른 유리꽃 들판. 앞 화분은 비어 있음.',
 'K3_M1':'정면 도시 창 격자, 한 노란 창 안 X, 옆 창과 나머지 창 모두 꺼짐.',
 'K3_M3':'동일 도시, 약한 창빛과 종이 더미, 반쯤 감긴 눈의 작은 X. 옆 창은 계속 검정.',
 'K3_M4':'옆 창을 포함한 도시 창이 파랑, X의 창만 노랑. 아래에서 위로 밝기 차이가 남음.',
 'K4_M1':'해안선만 그린 양피지의 완전한 탑뷰, 귀퉁이 X와 분필. 글자·파랑 없음.',
 'K4_M3':'노란 선이 채운 지도와 중앙 빈 땅, 그 가장자리의 늙은 X. 갈색 펜화 유지.',
 'K4_M4':'물길의 파란 잉크와 채워진 중앙 땅, 동일 위치의 X. 잉크 외 파란 개체 없음.',
 'K5_M1':'검정·자주 하늘과 금빛 별, 성긴 미완성 연결선, 언덕 위 X와 분필.',
 'K5_M3':'금빛 연결선 증가와 남은 별 빈자리, 옆으로 기운 빛바랜 X·짧은 분필. 파랑 없음.',
 'K5_M4':'하늘 전체를 덮는 파란 별 연결망, 기존 빈자리까지 연결. 언덕과 늙은 X 유지.',
 'K6_M1':'나무 책상 정수리 탑뷰, 테두리만 맞춘 퍼즐과 첫 조각 옆 X. 무문자 표면.',
 'K6_M3':'거의 완성된 노란 퍼즐에 빈 조각 자리 하나, 비어 있는 상자, 닳은 X와 분필.',
 'K6_M4':'파란 퍼즐이 빈자리 없이 완성됨. X와 분필만 노랑이며 손·떠 있는 조각 없음.',
 'K7_M1':'흑백 목판화 공방과 노란 X, 곡선 점각 무늬의 활자와 한 빈칸. 실제 글자 없음.',
 'K7_M3':'같은 공방과 빈칸, 옅고 기울어진 X 및 짧아진 분필. 파랑 없음.',
 'K7_M4':'커다란 파란 롤러 인쇄기와 흘러 쌓인 파란 종이. 조작자·얼굴·로봇 형상 없음.',
 'K8_M1':'목재 연구실과 작은 X, 노란 추상 분필 자국 사이 빈 공간. 책등 글자 없음.',
 'K8_M3':'책상에 엎어진 X, 짧은 분필과 종이 더미, 칠판 중앙 빈칸. 숫자 없는 시계.',
 'K8_M4':'동일 방의 아침, 빈칸까지 파란 추상 자국으로 채워짐. 깨어난 X와 6시 시계, AI 몸 없음.',
}

def font(n): return ImageFont.truetype(str(FONT), n)
def save(im,p):
    p=Path(p); p.parent.mkdir(parents=True,exist_ok=True)
    buffer=io.BytesIO(); im.save(buffer,format='PNG'); payload=buffer.getvalue()
    if p.exists():
        if sha(p)==hashlib.sha256(payload).hexdigest(): return
        # Preserve our own prior composition QA pass before correcting it.
        archive=OUT/'qa/prior-compositions'/f'{p.stem}-{sha(p)[:12]}.png'
        archive.parent.mkdir(parents=True,exist_ok=True)
        if not archive.exists():
            with archive.open('xb') as f: f.write(p.read_bytes())
        if not p.is_relative_to(OUT): raise ValueError('Refuse to replace art')
    with p.open('wb' if p.exists() else 'xb') as f: f.write(payload)
def wrapped(draw,text,f,width):
    rows=[]; line=''
    for word in text.split(' '):
        candidate=(line+' '+word).strip()
        if line and draw.textlength(candidate,font=f)>width:
            rows.append(line); line=word
        else: line=candidate
    if line: rows.append(line)
    return rows
def label(draw,xy,text,size=24,fill='#f0eee7'):
    draw.text(xy,text,font=font(size),fill=fill)
def normalize(im):
    # Generator output is 1585/1586x992. A fractional centered crop removes
    # at most 1.375 source pixels in height before resizing; never stretch.
    im=im.convert('RGB'); w,h=im.size
    target=8/5
    if w/h < target:
        crop_h=w/target; box=(0,(h-crop_h)/2,w,(h+crop_h)/2)
    else:
        crop_w=h*target; box=((w-crop_w)/2,0,(w+crop_w)/2,h)
    return im.resize((960,600),Image.Resampling.LANCZOS,box=box),list(box)

def compose():
    story=read(STORY)
    cuts={c['cutId']:c for s in story['scenes'] for c in s.get('cuts',[])}
    captions={m:'\n'.join(x['text'] for x in cuts[cut]['lines']) for m,cut in CUTS.items()}
    manifest=read(ART/'prompts.json')
    selected=[]; evidence=[]; cards={}
    for i in range(1,9):
        for m in CUTS:
            ident=f'K{i}_{m}'; attempt=SELECTED_ATTEMPTS.get(ident,1)
            raw=ART/f'originals/{ident}_a{attempt}.png'
            with Image.open(raw) as im: base,box=normalize(im)
            reduced=ART/f'reduced/{ident}.png'; save(base,reduced)
            # Full 8:5 picture is visible; captions occupy their own bottom area.
            panel=Image.new('RGBA',(960,600),(13,15,19,255))
            panel.paste(base.resize((832,520),Image.Resampling.LANCZOS),(64,0))
            band=Image.new('RGBA',(960,600),(0,0,0,0)); d=ImageDraw.Draw(band)
            d.rectangle((0,520,959,599),fill=(13,15,19,255))
            d.line((24,520,936,520),fill=(168,151,112,255),width=1)
            f=font(25)
            rows=wrapped(d,captions[m],f,912)
            if len(rows)>2: raise ValueError(f'Caption exceeds two lines: {ident}')
            y=532 if len(rows)==1 else 522
            bboxes=[]
            for line in rows:
                length=d.textlength(line,font=f); x=(960-length)/2
                bounds=d.textbbox((x,y),line,font=f)
                if not (24<=bounds[0] and bounds[2]<=936 and 516<=bounds[1] and bounds[3]<=595): raise ValueError('Caption clips')
                d.text((x,y),line,font=f,fill=(247,245,235,255)); bboxes.append(list(bounds)); y+=33
            panel=Image.alpha_composite(panel,band).convert('RGB')
            dest=OUT/f'{ident}.png'; save(panel,dest); cards[ident]=panel
            a=next(x for x in manifest['attempts'] if x['frame']==ident and x['attempt']==attempt)
            selected.append({'id':ident,'attemptNumber':a['number'],'raw':rel(raw),'rawSha256':sha(raw),'reduced':image_info(reduced),'captioned':image_info(dest),'normalizationCropSourcePixels':box})
            evidence.append({'frame':ident,'cutId':CUTS[m],'source':rel(STORY),'sourceSha256':sha(STORY),'caption':captions[m],'rows':rows,'textBboxes':bboxes,'imageBox':[64,0,896,520],'captionBand':[0,520,960,600],'imageFullyVisible':True,'fontPath':str(FONT),'fontSize':25,'fontSha256':sha(FONT)})
    # Overall: explicitly eight rows by three columns with names on the left.
    tile=(480,300); left=164; gap=12; top=84
    board=Image.new('RGB',(left+3*tile[0]+4*gap,top+8*(tile[1]+gap)+gap),'#14161a'); d=ImageDraw.Draw(board)
    label(d,(20,16),'T10  ·  여덟 세계',26)
    for j,m in enumerate(CUTS): label(d,(left+gap+j*(tile[0]+gap),49),{'M1':'M1  만남','M3':'M3  늙은 X','M4':'M4  AI의 흔적'}[m],20)
    for i in range(1,9):
        y=top+(i-1)*(tile[1]+gap)
        label(d,(20,y+105),f'K{i}',27,fill='#e6c269'); label(d,(20,y+143),NAMES[i-1],19)
        for j,m in enumerate(CUTS): board.paste(cards[f'K{i}_{m}'].resize(tile,Image.Resampling.LANCZOS),(left+gap+j*(tile[0]+gap),y))
    save(board,OUT/'board_all.png')
    # M4: two columns by four rows.
    gap=20; head=80; cell_h=645
    board=Image.new('RGB',(2*960+3*gap,head+4*cell_h+gap),'#14161a'); d=ImageDraw.Draw(board)
    label(d,(20,20),'T10  ·  M4  AI의 흔적',32)
    for i in range(1,9):
        x=gap+((i-1)%2)*(960+gap); y=head+((i-1)//2)*cell_h
        label(d,(x,y),f'K{i}  {NAMES[i-1]}',25); board.paste(cards[f'K{i}_M4'],(x,y+36))
    save(board,OUT/'board_M4.png')
    for i in range(1,9):
        b=Image.new('RGB',(2960,720),'#14161a'); d=ImageDraw.Draw(b)
        label(d,(20,14),f'K{i}  {NAMES[i-1]}',30)
        for j,m in enumerate(CUTS):
            x=20+j*980; label(d,(x,64),m,23); b.paste(cards[f'K{i}_{m}'],(x,100))
        save(b,OUT/f'board_K{i}.png')
    reject_board=Image.new('RGB',(1040,80+3*382+20),'#14161a'); d=ImageDraw.Draw(reject_board)
    label(d,(20,20),'T10  ·  탈락본  /  원본 보존',29)
    rejects=[]
    for j,(name,reason,text) in enumerate(REJECTS):
        x=20+(j%2)*510; y=80+(j//2)*382
        with Image.open(ART/f'originals/{name}.png') as im: thumb,_=normalize(im)
        reject_board.paste(thumb.resize((480,300),Image.Resampling.LANCZOS),(x,y))
        label(d,(x,y+307),f'{reason}  {name}',21,fill='#e6c269')
        for k,line in enumerate(wrapped(d,text,font(17),480)): label(d,(x,y+338+k*23),line,17)
        rejects.append({'file':f'originals/{name}.png','reasonId':reason,'reason':text,'sha256':sha(ART/f'originals/{name}.png')})
    save(reject_board,OUT/'rejects.png')
    write(OUT/'caption_evidence.json',evidence,replace=(OUT/'caption_evidence.json').exists())
    write(OUT/'selection.json',{'selected':selected,'rejects':rejects},replace=(OUT/'selection.json').exists())
    reviews=[]
    for s in selected:
        ident=s['id']
        reviews.append({'frame':ident,'raw':s['raw'],'rawSha256':s['rawSha256'],'reviewedBy':'Codex visual inspection of each generated image, then assembled boards','noHumansHandsFacesOrHumanShadows':True,'noAIBody':True,'noBlueCyanInM1M3':True if not ident.endswith('M4') else 'not_applicable','noReadableTextOrEquations':True,'textException':'00:40:00 only' if ident=='K1_M4' else None,'recognizableYellowX':True,'observation':OBSERVATIONS[ident]})
    write(OUT/'visual_review.json',{'created':now(),'scope':'visual review of originals; captions and board labels excluded from generated-art text prohibition','frames':reviews,'boardReview':'pending'},replace=(OUT/'visual_review.json').exists())
    print(json.dumps({'captioned':len(selected),'boards':10,'rejects':len(rejects),'attempts':len(manifest['attempts'])}))

def verify():
    manifest=read(ART/'prompts.json'); prov=read(ART/'provenance.json'); selection=read(OUT/'selection.json'); evidence=read(OUT/'caption_evidence.json'); visual=read(OUT/'visual_review.json')
    failures=[]; checks={}
    def check(name,value,detail=None):
        checks[name]={'pass':bool(value),'detail':detail}
        if not value: failures.append(name)
    ids={f'K{i}_{m}' for i in range(1,9) for m in CUTS}
    check('24_frames',set(s['id'] for s in selection['selected'])==ids)
    check('all_captioned_960x600',all(Image.open(OUT/f'{i}.png').size==(960,600) for i in ids))
    check('all_clean_reduced_960x600',all(Image.open(ART/f'reduced/{i}.png').size==(960,600) for i in ids))
    check('raw_aspect_within_tool_rounding',all(abs(p['size'][0]/p['size'][1]/1.6-1)<0.002 for p in prov['generated']),{'exact8to5Raw':False,'requested':[1536,960],'observedWidths':sorted({p['size'][0] for p in prov['generated']}),'observedHeights':sorted({p['size'][1] for p in prov['generated']}),'policy':'native originals retained; exact 8:5 reductions are separate; tool rounding documented'})
    check('generation_cap',len(manifest['attempts'])<=40,{'used':len(manifest['attempts']),'maximum':40})
    check('all_generated_attempts_preserved',len(prov['generated'])==len(manifest['attempts']) and all(sha(ROOT/a['output'])==a['toolOutputSha256'] for a in manifest['attempts']))
    check('provenance_matches',all(sha(ROOT/p['path'])==p['sha256'] and list(Image.open(ROOT/p['path']).size)==p['size'] for p in prov['generated']))
    references=[]
    for s in selection['selected']:
        if s['id'].endswith('M1'): continue
        a=next(a for a in manifest['attempts'] if a['number']==s['attemptNumber'])
        initial=next(x for x in selection['selected'] if x['id']==s['id'].split('_')[0]+'_M1')
        references.append(initial['raw'] in a['referenceSha256'])
    check('M3_M4_reference_selected_M1',all(references))
    # Parse actual source literals, compare with text from the source JSON.
    story=read(STORY); texts={c['cutId']:'\n'.join(l['text'] for l in c['lines']) for sc in story['scenes'] for c in sc['cuts']}
    literal_hits=[]
    for p in SRC.glob('*.py'):
        tree=ast.parse(p.read_text(encoding='utf-8'))
        values=[n.value for n in ast.walk(tree) if isinstance(n,ast.Constant) and isinstance(n.value,str)]
        for cut in CUTS.values():
            if any(texts[cut] in v for v in values): literal_hits.append([rel(p),cut])
    check('no_dialogue_literals_in_source',not literal_hits,literal_hits)
    check('captions_read_from_json',all(e['caption']==texts[e['cutId']] and e['sourceSha256']==sha(STORY) for e in evidence))
    check('caption_bounds',all(all(24<=b[0] and b[2]<=936 and 516<=b[1] and b[3]<=595 for b in e['textBboxes']) for e in evidence))
    check('caption_outside_artwork',all(e['imageBox']==[64,0,896,520] and e['captionBand']==[0,520,960,600] and all(b[1]>=520 for b in e['textBboxes']) for e in evidence))
    # Compare displayed picture pixels to the clean reduction, excluding caption area.
    all_unobscured=True
    for ident in ids:
        with Image.open(ART/f'reduced/{ident}.png') as clean, Image.open(OUT/f'{ident}.png') as panel:
            expected=clean.convert('RGB').resize((832,520),Image.Resampling.LANCZOS)
            actual=panel.convert('RGB').crop((64,0,896,520))
            all_unobscured=all_unobscured and expected.tobytes()==actual.tobytes()
    check('full_picture_pixels_preserved_under_caption_layout',all_unobscured)
    check('visual_frame_checks',len(visual['frames'])==24 and all(all(v[k] is True for k in ['noHumansHandsFacesOrHumanShadows','noAIBody','noReadableTextOrEquations','recognizableYellowX']) and v['noBlueCyanInM1M3'] in [True,'not_applicable'] for v in visual['frames']))
    check('visual_board_review',visual['boardReview']=='passed',visual.get('boardObservations'))
    required=['board_all.png','board_M4.png',*[f'board_K{i}.png' for i in range(1,9)],'rejects.png','notes.md']
    check('required_artifacts',all((OUT/p).is_file() for p in required),required)
    board_sizes={'board_all.png':(1652,2592),'board_M4.png':(1980,2680),**{f'board_K{i}.png':(2960,720) for i in range(1,9)},'rejects.png':(1040,1246)}
    check('board_geometry',all(Image.open(OUT/name).size==size for name,size in board_sizes.items()),board_sizes)
    protection=read(OUT/'protection.json')
    check('protected_files_unchanged',protection['pass'],{'checked':protection['checked'],'changed':protection['changed'],'missing':protection['missing']})
    # Scope: manifests preserve supplied protected files and explicit inputs.
    artifact_pass=all(v['pass'] for k,v in checks.items() if k!='protected_files_unchanged')
    result={'task':'T10','created':now(),'pass':not failures,'artifactPass':artifact_pass,'preservationPass':protection['pass'],'status':'PASS' if not failures else ('ARTIFACTS_COMPLETE_BASELINE_DRIFT' if artifact_pass else 'FAILED'),'failures':failures,'checks':checks,'generationCount':len(manifest['attempts']),'selectedCount':24,'rejectCount':len(selection['rejects']),'visualChecklist':visual['frames'],'limitations':['Native image_gen outputs are 1585/1586x992; untouched originals retained. Exact 8:5 clean reductions and captioned frames use a centered crop of at most 1.375 source pixels in height.','Visual checks are Codex image inspection, not independent human design approval or OCR certification.','Still concepts only: motion, audio, game integration and production render not implemented or validated.','Protected design files changed during this task outside the engineering write scope. Original baselines are retained; no pass override or source rollback was applied. See external_changes.json.']}
    write(OUT/'verify.json',result,replace=(OUT/'verify.json').exists())
    print(json.dumps({'pass':result['pass'],'failures':failures,'checks':len(checks),'generations':result['generationCount']},ensure_ascii=False))
    if failures: raise SystemExit(1)

def protect():
    expected={}
    for line in (ROOT/'.codex-runs/pre-T10-protected.sha').read_text(encoding='utf-8-sig').splitlines():
        match=re.fullmatch(r'([0-9a-fA-F]{64}) [ *](.+)',line)
        if not match: raise ValueError('Malformed protection manifest')
        expected[match[2].replace('\\','/')]=match[1].lower()
    own=read(OUT/'baseline.json')['files']
    baseline_conflicts=[p for p in own if p in expected and own[p]!=expected[p]]
    expected.update(own)
    changed=[]; missing=[]
    for i,(name,digest) in enumerate(expected.items(),1):
        p=ROOT/name
        if not p.is_file(): missing.append(name)
        elif sha(p)!=digest: changed.append(name)
        if i%5000==0: print(f'Protected hash checks {i}/{len(expected)}',flush=True)
    result={'created':now(),'checked':len(expected),'changed':changed,'missing':missing,'initialBaselineConflicts':baseline_conflicts,'pass':not changed and not missing and not baseline_conflicts,'suppliedManifestSha256':sha(ROOT/'.codex-runs/pre-T10-protected.sha')}
    write(OUT/'protection.json',result)
    print(json.dumps(result,ensure_ascii=False))

if __name__=='__main__':
    import sys
    {'compose':compose,'verify':verify,'protect':protect}[sys.argv[1]]()
