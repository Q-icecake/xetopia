"""Compare the actual return recording to the four unmodified effect waveforms."""
import hashlib
import json
from pathlib import Path
import subprocess

import numpy as np
from scipy.signal import correlate

out = Path(__file__).resolve().parent
rate = 24000
assets = {'P06':'S03', 'W10':'S22', 'P07':'S27', 'X03':'S30'}

def pcm(path):
    cmd = ['ffmpeg','-v','error','-i',str(path),'-map','0:a:0','-ac','1','-ar',str(rate),'-f','f32le','-']
    return np.frombuffer(subprocess.check_output(cmd), dtype='<f4').astype(np.float64)

def match(signal, template, lo, hi):
    template = template - template.mean()
    start, end = round(lo * rate), round(hi * rate)
    window = signal[start:end + len(template)]
    dot = correlate(window, template, mode='valid', method='fft')
    def sums(x):
        p = np.concatenate(([0.],np.cumsum(x)))
        return p[len(template):] - p[:-len(template)]
    energy = sums(window*window) - sums(window)**2 / len(template)
    score = dot / np.sqrt(np.maximum(energy,1e-12) * np.dot(template,template))
    best = int(np.argmax(score))
    return {'startSeconds':(start+best)/rate, 'correlation':round(float(score[best]),4)}

results = {}
for edition in ['before','after']:
    take = out / 'listen' / ('V02-'+edition+'.mp4')
    report = json.loads((out/('first-map-'+edition+'.json')).read_text(encoding='utf-8'))['record']
    assert hashlib.sha256(take.read_bytes()).hexdigest() == report['sha256']
    signal = pcm(take)
    close = report['duration'] - report['afterClose']
    assert np.isfinite(signal).all() and np.max(np.abs(signal)) > .001
    matched = {}
    for id,sound in assets.items():
        result = match(signal, pcm(Path('game/audio/ogg')/(sound+'.ogg')), close+.35, close+.90)
        matched[id] = {'msAfterClose':round(1000*(result['startSeconds']-close),1),'correlation':result['correlation']}
    results[edition] = {'samples':len(signal),'sampleRate':rate,'digitalPeak':round(float(np.max(np.abs(signal))),5),'matches':matched}
(out/'listen'/'waveforms.json').write_text(json.dumps(results,indent=2)+'\n',encoding='utf-8')
print(json.dumps({k:v['matches'] for k,v in results.items()}))
