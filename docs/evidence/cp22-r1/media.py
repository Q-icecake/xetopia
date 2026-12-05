"""Encode the approved I-03 sources and measure the decoded deliverables."""
import hashlib
import json
import re
import subprocess
import sys
from pathlib import Path

import numpy as np
from scipy.signal import correlate

ROOT = Path(__file__).resolve().parents[3]
OUT = Path("game/media/film/v5cel")
BASE = Path("video/out/film-v5/candidates")
MIX = BASE / "V-02/a6/V-02_MIX.mp4"
GROUPS = {
    "a4b": (1, 2, 4, 6, 7, 8, 9, 22, 23), "a3": (3, 5, 12),
    "a5b": (10, 16), "a5": (11, 13, 17, 19, 24), "a5c": (14, 15, 18),
}
PAIRS = {0, 20, 21}
SCALE = "scale=960:600:flags=lanczos"


def run(args):
    return subprocess.run(list(map(str, args)), cwd=ROOT, capture_output=True, check=True)


def sha(p):
    with (ROOT / p).open("rb") as f:
        return hashlib.file_digest(f, "sha256").hexdigest()


def probe(p):
    return json.loads(run(["ffprobe", "-v", "error", "-show_streams", "-of", "json", p]).stdout)["streams"]


def pcm(p):
    raw = run(["ffmpeg", "-nostdin", "-v", "error", "-i", p, "-map", "0:a:0", "-f", "f32le", "-"]).stdout
    return np.frombuffer(raw, "<f4").reshape(-1, 2)


def compare_audio(ref, decoded, count):
    assert len(ref) >= count and len(decoded) >= count
    a, b = ref[:count], decoded[:count]
    coeff = [np.corrcoef(a[:, ch], b[:, ch])[0, 1] for ch in range(2)]
    # Measure alignment independently near the beginning, middle and end in each channel.
    radius, width = 4800, 24000
    lags = []
    for segment in np.array_split(np.arange(radius, count - radius - width, width), 3):
        for ch in range(2):
            i = max(segment, key=lambda j: np.std(a[j:j+width, ch]))
            signal = a[i:i+width, ch].astype(float)
            search = b[i-radius:i+width+radius, ch].astype(float)
            if signal.std() < 1e-7:
                continue
            alignment = correlate(search, signal - signal.mean(), mode="valid", method="fft")
            sums = np.r_[0., np.cumsum(search)]
            squares = np.r_[0., np.cumsum(search * search)]
            energy = squares[width:] - squares[:-width] - (sums[width:] - sums[:-width]) ** 2 / width
            normalized = alignment / np.sqrt(np.maximum(energy, 1e-20))
            lags.append(int(normalized.argmax()) - radius)
    return {"correlation": round(min(coeff), 8), "lagSamples": max(map(abs, lags)),
            "channelWindowLags": lags, "comparedStereoSamples": count}


def loudness(p):
    stderr = run(["ffmpeg", "-nostdin", "-hide_banner", "-i", p, "-vn", "-af",
                  "loudnorm=print_format=json", "-f", "null", "-"]).stderr.decode(errors="replace")
    return float(re.findall(r'"input_i"\s*:\s*"([^"]+)"', stderr)[-1])


def faststart(p):
    names = []
    with (ROOT / p).open("rb") as f:
        while header := f.read(8):
            size = int.from_bytes(header[:4], "big")
            names.append(header[4:].decode("ascii"))
            if size < 8:
                break
            f.seek(size-8, 1)
    return names.index("moov") < names.index("mdat")


def main():
    (ROOT / OUT).mkdir(exist_ok=True, parents=True)
    provenance = ROOT / OUT / "provenance.json"
    verifying = provenance.is_file()
    mix_pcm = pcm(MIX)
    offset = 0
    clips = []
    for n in range(25):
        name = f"V{n:02}"
        pair = n in PAIRS
        group = "V-02/c9" if pair else "V-03/" + next(g for g, ids in GROUPS.items() if n in ids)
        src = BASE / group / (name + ".mp4")
        aud = BASE / "V-02/a6/mix-work" / (name + "-master.wav") if pair else src
        dst = OUT / (name + ".mp4")
        vst = probe(src)[0]
        ast = next(s for s in probe(aud) if s["codec_type"] == "audio")
        assert int(ast["channels"]) == 2 and int(ast["sample_rate"]) == 48000
        cap = "1020k" if n == 0 else "1850k"
        cmd = ["ffmpeg", "-nostdin", "-hide_banner", "-loglevel", "error", "-n", "-i", src]
        if pair:
            cmd += ["-i", aud]
        cmd += ["-map", "0:v:0", "-map", "1:a:0" if pair else "0:a:0", "-vf", SCALE,
                "-c:v", "libx264", "-preset", "slow", "-threads", "6", "-crf", "18",
                "-maxrate", cap, "-bufsize", cap, "-profile:v", "high", "-pix_fmt", "yuv420p"]
        if not pair and ast["codec_name"] == "aac" and ast["profile"] == "LC" and int(ast["bit_rate"]) >= 128000:
            cmd += ["-c:a", "copy"]
        else:
            cmd += ["-c:a", "aac", "-profile:a", "aac_low", "-b:a", "224k"]
        cmd += ["-movflags", "+faststart", dst]
        entry = {"id": name, "sources": [{"path": p.as_posix(), "sha256": sha(p)}
                                          for p in dict.fromkeys([src, aud])],
                 "command": subprocess.list2cmdline([p.as_posix() if isinstance(p, Path) else p for p in cmd])}
        if not (ROOT / dst).exists():
            if verifying:
                raise FileNotFoundError(f"Missing delivered film: {name}")
            run(cmd)
        streams = probe(dst)
        v, a = streams
        frames = int(v["nb_frames"])
        assert frames == int(vst["nb_frames"])
        assert (v["codec_name"], v["profile"], v["pix_fmt"], v["width"], v["height"], v["avg_frame_rate"]) == (
            "h264", "High", "yuv420p", 960, 600, "30/1")
        assert a["codec_name"] == "aac" and a["profile"] == "LC" and int(a["bit_rate"]) >= 128000
        assert int(a["sample_rate"]) == 48000 and a["channels"] == 2 and float(a["start_time"]) == 0
        meter = run(["ffmpeg", "-nostdin", "-hide_banner", "-threads", "4", "-i", src, "-i", dst,
                     "-filter_complex_threads", "4", "-filter_complex", f"[0:v]{SCALE}[ref];[ref][1:v]ssim",
                     "-an", "-f", "null", "-"]).stderr.decode(errors="replace")
        score = float(re.findall(r"All:([0-9.]+)", meter)[-1])
        ref, actual = pcm(aud), pcm(dst)
        count = frames * 1600
        sound = compare_audio(ref, actual, count)
        li, lo = loudness(aud), loudness(dst)
        entry.update(path=dst.as_posix(), sha256=sha(dst), bytes=(ROOT / dst).stat().st_size,
                     frames=frames, seconds=float(v["duration"]), ssim=score, faststart=faststart(dst),
                     audioBitrate=int(a["bit_rate"]), audio=sound, sourceLUFS=li, outputLUFS=lo,
                     loudnessDeltaLU=round(lo-li, 3))
        if pair:
            entry["approvedMix"] = {"path": MIX.as_posix(), "startSample": offset,
                                    **compare_audio(mix_pcm[offset:offset+count], actual, count)}
            offset += count
        assert entry["bytes"] <= 12000000, f"{name}: size limit; report before bitrate changes"
        clips.append(entry)
        print(name, entry["bytes"], "SSIM", score, "r", sound["correlation"], "lag", sound["lagSamples"], flush=True)
    size = sum(c["bytes"] for c in clips)
    assert size <= 60000000, f"total {size}: report before bitrate changes"
    result = {"task": "I-03", "ffmpeg": run(["ffmpeg", "-version"]).stdout.decode().splitlines()[0],
              "format": "960x600 30fps H.264 High yuv420p, AAC-LC stereo 48kHz, faststart",
              "ssimReference": SCALE, "audioComparison": "48 kHz decoded stereo, whole film Pearson per channel (minimum), three alignment windows per channel",
              "approvedMixSHA256": sha(MIX), "totalBytes": size, "films": clips}
    for c in clips:
        comparisons = [c["audio"]] + ([c["approvedMix"]] if "approvedMix" in c else [])
        assert c["faststart"] and c["ssim"] >= .97 and abs(c["loudnessDeltaLU"]) <= .5, (c["id"], c["ssim"], c["loudnessDeltaLU"])
        assert all(m["correlation"] >= .99 and m["lagSamples"] == 0 for m in comparisons), c["id"]
    try:
        with provenance.open("x", encoding="utf-8") as f:
            json.dump(result, f, ensure_ascii=False, indent=2)
    except FileExistsError:
        assert json.loads(provenance.read_text(encoding="utf-8")) == result, "delivered provenance differs"
    print(f"PASS {len(clips)} films, {size} bytes", flush=True)


if __name__ == "__main__":
    try:
        main()
    except subprocess.CalledProcessError as error:
        sys.exit(error.stderr.decode(errors="replace")[-1200:])
