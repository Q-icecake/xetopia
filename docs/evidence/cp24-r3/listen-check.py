"""Check the actual screen/audio recording against the shipped clips, in memory."""
from hashlib import sha256
from pathlib import Path
import json
import re
import subprocess
import numpy as np
from scipy.signal import correlate

here = Path(__file__).resolve().parent
game = here.parents[2] / "game"
recording = here / "listen/soundcheck.mp4"
movie = game / "media/film/s1/V00.mp4"
sample_rate = 24000

def ff(args, **options):
    return subprocess.run(["ffmpeg", "-nostdin", "-hide_banner", *args], capture_output=True,
                          check=True, **options)

def meta(path):
    return json.loads(subprocess.check_output(["ffprobe", "-v", "error", "-show_streams", "-show_format",
                                               "-of", "json", str(path)]))

def pcm(path):
    channels = next(s["channels"] for s in meta(path)["streams"] if s["codec_type"] == "audio")
    p = ff(["-loglevel", "error", "-i", str(path), "-map", "0:a:0", "-vn", "-ar", str(sample_rate),
            "-f", "f32le", "pipe:1"])
    data = np.frombuffer(p.stdout, "<f4").reshape(-1, channels)
    return np.repeat(data, 2, axis=1) if channels == 1 else data

def piece(data, start, end):
    return data[round(start*sample_rate):round(end*sample_rate)]

def align(observed, reference):
    a, b = observed.mean(axis=1), reference.mean(axis=1)
    i = int(np.argmax(correlate(a, b, mode="valid", method="fft")))
    aligned = a[i:i+len(b)]
    correlation = np.dot(aligned,b)/(np.linalg.norm(aligned)*np.linalg.norm(b))
    return i/sample_rate, float(correlation)

def lufs(data):
    p = ff(["-nostats", "-f", "f32le", "-ar", str(sample_rate), "-ac", "2", "-i", "pipe:0",
            "-af", "ebur128", "-f", "null", "-"], input=data.astype("<f4").tobytes())
    return float(re.findall(rb"I:\s*(-?[\d.]+) LUFS", p.stderr)[-1])

def frame(path, second):
    p = ff(["-loglevel","error","-ss",f"{second:.4f}","-i",str(path),"-an","-frames:v","1",
            "-vf","scale=160:100","-pix_fmt","rgb24","-f","rawvideo","pipe:1"])
    return np.frombuffer(p.stdout,"u1").astype(float)

probe = meta(recording)
kinds = [s["codec_type"] for s in probe["streams"]]
assert kinds.count("video") == kinds.count("audio") == 1
ff(["-v", "error", "-xerror", "-i", str(recording), "-map", "0:v", "-map", "0:a", "-f", "null", "-"])
live, film = pcm(recording), pcm(movie)
def sound(name):
    return pcm(game / ("audio/ogg/" + name + ".ogg"))

bgm, ambient = sound("B09_loop"), sound("S63_loop")
video_gain, bed_gain = 10**(-8.36/20), 10**(-10/20)
bed = piece(film,60,65)*video_gain + piece(bgm,7.5,12.5)*bed_gain
lag, preview_corr = align(piece(live,0,8), piece(bed,.4,3.9))
preview_start = lag-.4
lag, opening_corr = align(live[10*sample_rate:], piece(film,1,8)*video_gain)
opening_start = 10+lag-1
assert preview_corr>.9 and opening_corr>.9, "Recorded tracks do not match V00"
opening_seconds = len(live)/sample_rate-opening_start
assert 10 <= opening_seconds < 10.6 and 11.8 < opening_start-preview_start < 13.5

# Compare steady film and map windows, then the complete effects sequence including reward ducking.
total = 12*sample_rate
t = np.arange(total)/sample_rate
music = piece(bgm,7.5,19.5).copy()
reward_t = 10.5
reward_duration = 1.2094
duck = np.ones(total)
duck[t>=reward_t] = 10**(-6/20)
release = t >= reward_t + reward_duration
duck[release] += (1-10**(-6/20))*np.minimum(1,(t[release]-reward_t-reward_duration)/.4)
map_mix = music*duck[:,None]
start = round(4.8*sample_rate)
map_mix[start:] += ambient[np.arange(total-start)%len(ambient)]
for name, second in [("S43",9.2),("S22",9.65),("S30",10.65)]:
    effect = sound(name); i = round(second*sample_rate); n = min(len(effect),total-i)
    map_mix[i:i+n] += effect[:n]

levels = []
for name,a,b,ref in [("film",.4,4.65,bed),("music",5.2,8.9,map_mix),("effects",9,12,map_mix)]:
    expected = lufs(piece(ref,a,b))
    actual = lufs(piece(live,preview_start+a,preview_start+b))
    levels.append({"part":name,"from":a,"to":b,"referenceLUFS":expected,"recordingLUFS":actual,
                   "differenceLU":round(actual-expected,2)})
screen_error = float(np.mean(np.abs(frame(recording,opening_start+3)-frame(movie,3))))
result = {"video":probe["streams"][0]["codec_name"],"audio":probe["streams"][1]["codec_name"],
          "seconds":float(probe["format"]["duration"]),"sha256":sha256(recording.read_bytes()).hexdigest(),
          "fullDecode":True,"previewStartsAt":preview_start,"openingStartsAt":opening_start,
          "openingSecondsOnTrack":opening_seconds,"previewCorrelation":preview_corr,"openingCorrelation":opening_corr,
          "openingFrameMeanAbsoluteRGBErrorOf255":screen_error,"auditionLevels":levels}
(here/"listen-check.json").write_text(json.dumps(result,indent=2)+"\n")
print(json.dumps(result))
assert screen_error < 10 and all(abs(r["differenceLU"])<=1 for r in levels)
