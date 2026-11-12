"""T10 local-only provenance, caption composition and verification; no network calls."""
from __future__ import annotations
import argparse
import hashlib
import json
import shutil
from datetime import datetime, timezone
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[4]
ART = ROOT / 'video/public/art/film-v4/concepts'
OUT = ROOT / 'video/out/film-v4/CONCEPTS/r1'
SRC = ROOT / 'video/src/film/concepts'
STORY = ROOT / 'video/src/story/story-v4.json'
ATLAS = ROOT / 'game/art/generated/island-atlas-v1.png'
FONT = Path('C:/Windows/Fonts/malgun.ttf')
NAMES = ['봉우리', '정원', '창 하나', '지도', '별자리', '탑뷰 퍼즐', '활자', '아침의 칠판']
CUTS = {'M1': 'V00_C01', 'M3': 'V00_C05', 'M4': 'V00_C07'}

def now(): return datetime.now(timezone.utc).isoformat()
def rel(p): return Path(p).relative_to(ROOT).as_posix()
def sha(p):
    h = hashlib.sha256()
    with Path(p).open('rb') as f:
        for block in iter(lambda: f.read(2**20), b''): h.update(block)
    return h.hexdigest()
def read(p): return json.loads(Path(p).read_text(encoding='utf-8-sig'))
def write(p, data, replace=False):
    p = Path(p)
    p.parent.mkdir(parents=True, exist_ok=True)
    with p.open('w' if replace else 'x', encoding='utf-8') as f:
        json.dump(data, f, ensure_ascii=False, indent=2)
        f.write('\n')
def image_info(p):
    with Image.open(p) as im: size, mode = list(im.size), im.mode
    return {'path': rel(p), 'sha256': sha(p), 'size': size, 'mode': mode, 'bytes': p.stat().st_size}

COMMON = '''Use case: illustration-story.
Asset type: ONE finished concept frame, landscape EXACT 8:5 aspect ratio, 1536 x 960 pixels. Full-bleed single picture, no panels, borders, captions, labels or contact sheet. It will be reviewed at thumbnail size.
Character identity: X is the rounded yellow X-shaped glyph in the supplied reference. Two vertical dark oval eyes inset in the central crossing, a dark outline, four rounded diagonal ends. This glyph itself is the entire character: NO arms, legs, fingers, hands, mouth, nose, ears, torso or other anatomy. One X only. It may be rendered in the requested medium. Include one small yellow chalk stick resting against its side or beside it; no hand is needed. Keep X discernible in silhouette.
Universal constraints: no people, human faces, hands or human shadows. No AI character or body, no floating cube, robot, orb, face or watching eyes. The AI is solely the stated environmental result. No words, letters, numerals, equations, recognizable mathematical expressions, logos, watermarks, signatures or decorative labels. Any mark on paper or board must be deliberately illegible invented broken strokes, not actual language or a solvable puzzle. Do not render any captions. No existing artist, studio, game or film style is being requested.
Color rule: blue/cyan/teal is reserved exclusively for the AI result in M4. In M1 and M3 absolutely no blue, cyan, turquoise or teal objects, lights, reflections or sky. Use warm greys, earth hues or plum-black for cold/dark areas. Never add a blue rim light to X.
'''

CONCEPTS = [
    {
      'style': 'Monumental cinematic landscape matte painting, realistic dramatic mountain geology, immense depth and delicate atmospheric perspective; ivory cloud oceans, charcoal umber stone, restrained sepia and pale gold. Extreme wide landscape with 95 percent mountain and sky. X remains a very small yellow accent, distinctly X-shaped, about 4 percent image height. No indoor room, desk or board.',
      'M1': 'An endless mountain range recedes into clouds. A tiny young yellow X at the lower corner of a foreground ledge gazes toward a single huge inaccessible summit soaring above the cloud sea. Its small yellow chalk is at its side. Nature completely dwarfs it. Dawn is pale parchment and warm neutral gray, never blue. No flag and no footprints.',
      'M3': 'The SAME mountain world, now on a steep snowy ledge just below the SAME summit in a blizzard. A faded ochre old X leans a little, two half-closed vertical eyes, braced against a short yellow chalk stick like a support but with NO limbs. The summit is only one final ledge above it, still unclaimed. Keep the immense landscape dominant. Warm-gray and ivory storm, plum-charcoal shadows, no blue and no flag.',
      'M4': 'The SAME summit at dawn after the final step. The old faded yellow X has just reached the summit at lower left. A single vivid BLUE flag is ALREADY planted near the crest, visibly physical cloth fluttering on a grounded pole. No one else and NO footprints. Below the flag a small blue timer may show ONLY 00:40:00; omit all timer marks if exact digits cannot be made. The flag and timer are the only blue things. Pale gold sun and ivory cloud ocean. Overwhelming quiet, no AI body.'
    },
    {
      'style': 'Warm intimate gouache picture-book painting on visible toothy paper. Thick matte pigment, soft handmade brush edges, terracotta, muted olive, apricot and cream. CLOSE low ground-level eye line. A single small terracotta pot with soil dominates the foreground; a low old garden wall behind it, fields visible above and through the wall opening. X is beside the pot, 12 percent image height. No wide epic mountain composition and no room.',
      'M1': 'A small pot of bare dark earth, not a single sprout. A blank little label on the pot, NO writing. Young bright yellow X looks at the soil from immediately beside the pot, with a yellow chalk stick. Gentle warm afternoon light. Garden wall and a soft empty field behind. Hopeful, tactile, humble. No blue.',
      'M3': 'Keep the exact SAME pot, low wall, field opening, framing and gouache medium. Many years later: the pot still contains ONLY bare soil. Faded yellow X sits tilted beside it, half-closed vertical eyes and short yellow chalk, no limbs or human aging. Worn pot edge and fallen dry leaves, an old empty watering can at the edge. Beyond the wall it is dark plum and earthy brown. No blue anywhere.',
      'M4': 'Keep the exact SAME pot, wall, framing and gouache technique. Morning reveals the entire field beyond the wall filled with endless brilliant BLUE GLASS flowers, appearing all at once overnight. Their translucent faceted blue petals catch sunrise; they are visibly glass flowers rooted in the field, not glowing eyes or floating objects. The original foreground pot stays bare, with aged faded yellow X and its yellow chalk watching. Warm apricot morning on foreground, blue confined to glass flowers. No one else.'
    },
    {
      'style': 'Bold flat graphic city poster with huge geometric planes and stark shadows, restrained screen-print grain. Frontal orthographic architectural cutaway, NO perspective. Charcoal-black buildings against burnt rust/plum night. Hundreds of rectilinear window apertures create a precise graphic rhythm. One inhabited yellow window has a clearly visible tiny rounded yellow X and its chalk. The immediate adjacent dark window is the lifelong missing space. NOT painterly scenery and NOT a cozy room close-up.',
      'M1': 'A frontal city cross-section at night. Hundreds of windows are ALL unlit except ONE yellow window in the lower-middle area. The tiny young yellow X inside that lit window faces the immediately adjacent unlit window. Make X legible inside the window, dark outline, two eyes, no limbs. Keep all other windows black. No blue or cyan anywhere.',
      'M3': 'Keep the EXACT SAME frontal city silhouette and window grid. Years later only Xs single yellow window is lit, and this yellow light is now weak. The adjacent window remains completely dark, as do all other windows. Faded yellow X leans tiredly inside its lit window, two half-closed eyes, short chalk and paper stacks with no text. No blue anywhere.',
      'M4': 'Keep the EXACT SAME city silhouette and orthographic window grid. All the windows, including the immediately adjacent formerly dark one, are now vivid BLUE, a great ascending wave just completed. The single window containing aged yellow X remains yellow, the only warm window in the entire blue city. Convey the rising wave by brightness in horizontal rows, but every window except Xs is blue. Blue is exclusively light inside window apertures, not the night sky. No floating entity or body.'
    },
    {
      'style': 'Antique parchment cartography and exquisite sepia ink pen drawing, complete overhead flat lay, ZERO oblique perspective or horizon. Broad aged cream sheet fills the frame with curled edges, hatching, paper fibers and brown creases. Coastlines and eventually roads and rivers are cartographic drawings only. Tiny yellow X stands on the parchment. No compass letters, labels, numbers or real map names. No room or blackboard.',
      'M1': 'A large parchment map seen DIRECTLY from above. Only the outer irregular coastline is drawn with fine sepia pen; the great interior is entirely blank. A small young yellow X at a map corner has its yellow chalk resting against it, ready to mark the land. All pigment is warm ochre, brown and yellow. No blue.',
      'M3': 'Keep the SAME parchment shape, coastline and absolute top view. Very old parchment with deeper fold marks. Almost the entire interior is now covered with fine YELLOW chalk roads, branching rivers and tiny drawn villages, except ONE clearly defined empty land patch in the middle. Faded old yellow X with half-closed eyes rests beside that patch with its shortened yellow chalk. No text and no blue.',
      'M4': 'Keep the SAME old map, coastline, parchment and absolute top view. Physical saturated BLUE ink has flowed in from the map edges along the existing drawn waterways. It overruns Xs yellow lines and completely fills the formerly blank central land patch with a fine branching blue map. Show wet capillary ink margins and a little pooling in the paper fibers, not a floating magical object or creature. Old yellow X and yellow chalk at the central patch edge. No labels or text.'
    },
    {
      'style': 'Deep cosmic light painting, luminous fine star dust and subtle long exposure texture. Vast upward-looking sky occupies 90 percent of picture above a low dark hill. Velvet BLACK and unmistakable aubergine/plum universe, gold pinprick stars, NOT blue space. Tiny yellow X on the hill. Very different from a mountain panorama: no mountain ridges, only an enormous curved overhead sky.',
      'M1': 'A young small yellow X on the hill looks UP at the vast night. Its yellow chalk points beside it toward a few fine GOLD lines joining sparse gold stars in one unfinished constellation. One missing vertex is visibly an empty dark gap, the neighboring line segments stop short of it. Keep that one constellation clear and sparse, no charts, letters, real zodiac or formulas. No blue or cyan at all.',
      'M3': 'Keep the SAME low hill, vast upward sky, star arrangement and cosmic light-painting technique. Old faded yellow X lies tilted on the hill with half-closed vertical eyes and short yellow chalk beside it. The GOLD constellation is nearly complete but the SAME missing vertex remains dark. More delicate accumulated gold connections, quiet plum-black sky, no blue whatsoever.',
      'M4': 'Keep the SAME low hill, viewpoint and stars. A vast precise BLUE web now connects ALL stars across the entire sky in countless geometric lines. It has spread from horizon to zenith, overwhelming the tiny earlier yellow constellation. A BLUE star now occupies the formerly missing vertex. Faded yellow X and yellow chalk remain tiny on the hill. Blue appears only in actual star points and their connection lines, the background remains plum-black. No hovering orb or AI body.'
    },
    {
      'style': 'Photoreal miniature tabletop still life, straight-down zenith camera at EXACT 90 degrees, no horizon and no tilted view. Real warm walnut wood grain, coffee ring, dust, tiny hard-edged sunlight and physical cardboard jigsaw pieces, shallow relief. An enormous jigsaw board fills most of the picture. X is a tiny rounded yellow X-shaped physical token with two dark eyes, NO arms or legs. An empty piece box at the edge has no text. Puzzle imagery is an abstract warm yellow texture, NO real puzzle solution or letters.',
      'M1': 'The huge jigsaw board on the wooden desk is almost completely EMPTY, only its outer frame and a handful of first yellow pieces. Young yellow X is next to its first yellow jigsaw piece, the piece rests against it without a hand. One yellow chalk stick beside X. A few blank loose pieces and an unmarked box. Strong warm raking morning light, exact overhead view. No blue.',
      'M3': 'Keep the SAME desk, jigsaw board footprint, box and exact 90-degree overhead camera. Years of dust and coffee marks now accumulate. The yellow cardboard puzzle is nearly complete: EXACTLY ONE jigsaw-shaped hole remains. Old faded yellow X with half-closed eyes tilts beside that one hole, short yellow chalk beside it. Piece box is visibly empty. No blue and no words.',
      'M4': 'Keep the SAME aged wooden desk, board, coffee marks, box and exact overhead camera. The puzzle has become vivid BLUE piece by piece from the perimeter inward; the entire completed jigsaw surface is now BLUE, replacing the earlier yellow pieces. The final BLUE piece is fully seated flush in the last hole, with a very narrow fresh contact seam showing where it clicked. No pieces levitate. Old faded yellow X and its small yellow chalk remain beside the finished board. No hands, no AI body, no readable image or text on the jigsaw.'
    },
    {
      'style': 'High contrast BLACK AND WHITE woodcut / linocut print, coarse carved lines and fibrous black ink on ivory paper, PLUS yellow for X and chalk; M4 additionally vivid blue for a machine and paper output only. MECHANICAL SIDE ELEVATION, horizontal workshop rhythm. Rows of type blocks, racks, rollers and hanging paper make a strongly graphic handcrafted industrial world. Absolutely no brown painterly room rendering. All type blocks carry illegible invented notches only, NO actual letters or equations.',
      'M1': 'In a dark print workshop seen strictly from the side, small bright yellow X places one type block against a printing plate using its body, no hand. The plate is slightly readable from its edge and has ONE central empty slot. Xs yellow chalk rests beside the plate. Old manual press, paper drying rack and carved machinery in black-and-white. No blue, no type words, no human worker.',
      'M3': 'Keep the SAME woodcut medium, side-elevation workbench, manual plate and workshop. Old faded yellow X stands tilted before the now nearly complete printing plate, whose single empty central slot still remains. Many finished but unreadable papers are hung behind. Short yellow chalk at Xs side, half-closed eyes, no human anatomy. All surroundings pure black ink and ivory, no blue.',
      'M4': 'Keep the SAME side-elevation workshop and coarse woodcut style. Reveal beyond the partition a huge grounded BLUE printing press operating by itself. Physical rollers and heavy mechanical frame, absolutely no face, eyes, robot silhouette or operator. Completed BLUE paper sheets pile up like a mountain and spill into Xs little workshop, covering the old manual plate. Tiny old yellow X remains beside its yellow chalk. Blue is only on press and printed sheets; all other scenery black-and-white. No readable words or numerals.'
    },
    {
      'style': 'Dense hand-painted game illustration of a lived-in scholar study, warmly worn wooden desk, amber brass lamp, tall left window, central large framed charcoal chalkboard, packed bookshelves on the right, curved papers and tactile outlined brushwork. Plum night shadows and honey light. Use supplied study image for architecture and painterly materials. No actual text on books or papers. X belongs in this world as the rounded yellow glyph. Three-quarter intimate whole-room view, NOT poster, photo, engraving or cosmic landscape.',
      'M1': 'Keep the study architecture from the room reference. A small bright young yellow X stands on the broad desk beneath a huge chalkboard and looks up at ONE empty rectangular patch in the center. Around this blank patch are sparse yellow illegible chalk gestures: broken organic loops and scratches, NEVER actual letters, digits or formulas. Yellow chalk rests against X. Books and papers on room edges, amber lamp. No blue anywhere.',
      'M3': 'Keep the EXACT SAME room, large board, window, desk, shelves and hand-painted medium as M1. Deep plum night beyond window. The board has accumulated many yellow illegible chalk gestures but its ONE central patch is still empty. Old faded yellow X has slumped asleep ON the desk directly under that blank, no pillow, body or hands; its two vertical eyes are half-closed, a shortened yellow chalk lies beside it. Amber lamp dim and flickering, more worn paper stacks. The unnumbered clock hands may indicate an arbitrary time. No blue.',
      'M4': 'Keep the EXACT SAME room, board, window, desk, shelves and painterly medium. Morning warm sunlight enters window. The old yellow X has just opened its two eyes on the desk; the entire chalkboard is ALREADY covered edge-to-edge in dense BLUE invented illegible chalk strokes, INCLUDING the former central blank patch, which is now completely filled blue. No real words, numerals, symbols forming equations or solvable problems. Marks have a very slight fresh wet glow. The unnumbered wall clock hands indicate 40 minutes later than M3. Nobody else is in the room; the AI NEVER appears. Yellow chalk remains beside X. Blue only on the board marks.'
    }
]

def prepare():
    if ART.exists() or OUT.exists(): raise RuntimeError('T10 output already exists; inspect before resuming')
    ART.mkdir(parents=True)
    (ART/'originals').mkdir()
    (ART/'references').mkdir()
    OUT.mkdir(parents=True)
    frame = read(ROOT/'game/art/runtime/island-frames.json')['frames']['x-idle']
    x,y,w,h=frame
    with Image.open(ATLAS) as im: im.crop((x,y,x+w,y+h)).save(ART/'references/x-idle.png')
    paths = [ROOT/'AGENTS.md', ROOT/'docs/roles/engineering.md', ROOT/'docs/design/08_CONCEPT_DIVERGENCE.md', ROOT/'docs/specs/T10_CONCEPT_FRAMES.md', STORY, ATLAS, ROOT/'game/art/runtime/island-frames.json']
    # Capture current protected input bytes, not a Git-derived view.
    for base in ['video/src', 'video/public', 'docs/design', 'docs/planning', 'story_handoff_cp15']:
        paths.extend(p for p in (ROOT/base).rglob('*') if p.is_file() and not p.is_relative_to(ART) and not p.is_relative_to(SRC))
    paths.extend(p for p in (ROOT/'video').glob('*') if p.is_file())
    paths = sorted(set(paths))
    write(OUT/'baseline.json', {'created':now(), 'files':{rel(p):sha(p) for p in paths}, 'providedManifest':{'path':'.codex-runs/pre-T10-protected.sha','sha256':sha(ROOT/'.codex-runs/pre-T10-protected.sha')}})
    plans=[]
    for i,c in enumerate(CONCEPTS,1):
        for m in CUTS:
            refs=[str(ART/'references/x-idle.png')]
            if m!='M1': refs.insert(0,str(ART/f'originals/K{i}_M1_a1.png'))
            if i==8 and m=='M1': refs.append(str(ROOT/'video/public/art/film-v4/gen/gen-01-room-wide.png'))
            role = 'Input 1 is the character identity reference only.' if m=='M1' else 'Input 1 is the M1 edit/world/style reference: preserve this world and exact medium; input 2 is character identity. Make the requested later moment as a full new frame.'
            if i==8 and m=='M1': role += ' Input 2 is the room architecture and painterly style reference.'
            prompt=COMMON+'\n'+role+'\nStyle, world and framing: '+c['style']+'\nMoment '+m+': '+c[m]
            plans.append({'id':f'K{i}_{m}', 'name':NAMES[i-1], 'moment':m, 'prompt':prompt, 'referencePaths':refs, 'purpose':f'K{i} {NAMES[i-1]} {m}', 'status':'planned'})
    write(ART/'prompts.json', {'task':'T10','tool':'image_gen__imagegen','limit':40,'plans':plans,'attempts':[]})
    write(ART/'provenance.json', {'task':'T10','inputs':{rel(p):sha(p) for p in paths[:0]},'referenceCrop':{'source':rel(ATLAS),'sourceSha256':sha(ATLAS),'xywh':frame,**image_info(ART/'references/x-idle.png')},'generated':[]})
    write(OUT/'work_spec.json', {'role':'engineering','owner':'Codex single writer','goal':'T10: 24 generated frames and subtitle comparison boards following design 08 sections 2-3','inputs':'baseline.json','allowed':['video/public/art/film-v4/concepts/**','video/src/film/concepts/**','video/out/film-v4/CONCEPTS/r1/**','docs/specs/T10_CONCEPT_FRAMES.report.md'],'forbidden':['Git commands and commits','other agents','network except built-in image_gen','installation','existing files outside allowlist'],'tests':['native originals and copy SHA-256','24 subtitle frames at 960x600','caption JSON source and no source literals','per-frame visual review','eight-way differentiation at thumbnail size','protected-file hash verification'],'completion':'all requested artifacts present and verify.json pass'})
    print(json.dumps({'prepared':True,'plans':len(plans),'protectedInputs':len(paths)},ensure_ascii=False))

def begin(frame, extra=''):
    data=read(ART/'prompts.json')
    if len(data['attempts'])>=40: raise RuntimeError('40-generation cap reached')
    plan=next(x for x in data['plans'] if x['id']==frame)
    attempt=sum(x['frame']==frame for x in data['attempts'])+1
    for p in plan['referencePaths']:
        if not Path(p).is_file(): raise RuntimeError(f'Missing inspected reference {p}')
    refs=list(plan['referencePaths'])
    if not frame.endswith('_M1'):
        firsts=[a for a in data['attempts'] if a['frame']==frame.split('_')[0]+'_M1' and a['status']=='generated']
        if firsts: refs[0]=str(ROOT/firsts[-1]['output'])
    prompt=plan['prompt']
    if frame.endswith('_M4'):
        age_frames=[a for a in data['attempts'] if a['frame']==frame.split('_')[0]+'_M3' and a['status']=='generated']
        age=ROOT/age_frames[-1]['output'] if age_frames else ART/'missing.png'
        if age.exists():
            refs.append(str(age))
            prompt+='\nInput 3 is the later M3 AGE and wear reference. Maintain this faded old tilted X, half-closed eyes, shortened chalk and accumulated wear in M4. Do NOT rejuvenate X or reset the aged world to M1. Use M1 for world/style continuity and M3 for age continuity.'
    prompt+= ('\nTargeted correction: '+extra if extra else '')
    record={'number':len(data['attempts'])+1,'frame':frame,'attempt':attempt,'started':now(),'purpose':plan['purpose'],'prompt':prompt,'referencePaths':refs,'referenceSha256':{rel(Path(p)):sha(p) for p in refs},'status':'started','output':rel(ART/f'originals/{frame}_a{attempt}.png')}
    data['attempts'].append(record)
    write(ART/'prompts.json',data,replace=True)
    print(json.dumps({'prompt':prompt,'referenced_image_paths':refs,'transparent_background':False},ensure_ascii=False))

def ingest(source):
    data=read(ART/'prompts.json'); a=data['attempts'][-1]
    if a['status']!='started': raise RuntimeError('No pending attempt')
    dest=ROOT/a['output']; source=Path(source)
    with source.open('rb') as s, dest.open('xb') as d: shutil.copyfileobj(s,d)
    if sha(source)!=sha(dest): raise RuntimeError('Copy hash mismatch')
    a.update(status='generated',completed=now(),toolOutputPath=str(source),toolOutputSha256=sha(source))
    write(ART/'prompts.json',data,replace=True)
    p=read(ART/'provenance.json'); p['generated'].append({'attemptNumber':a['number'],'frame':a['frame'],'untouchedCopy':True,**image_info(dest)})
    write(ART/'provenance.json',p,replace=True)
    print(json.dumps(image_info(dest),ensure_ascii=False))

if __name__=='__main__':
    parser=argparse.ArgumentParser()
    parser.add_argument('command',choices=['prepare','begin','ingest'])
    parser.add_argument('value',nargs='?')
    parser.add_argument('--extra',default='')
    args=parser.parse_args()
    if args.command=='prepare': prepare()
    elif args.command=='begin': begin(args.value,args.extra)
    elif args.command=='ingest': ingest(args.value)
