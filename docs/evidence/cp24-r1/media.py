"""Encode the A-18 accepted sources locally and measure the decoded I-05 delivery."""
import hashlib
import importlib.util
import json
import re
import subprocess
import sys
from pathlib import Path

import numpy as np

ROOT = Path(__file__).resolve().parents[3]
BIN = Path("D:/Program Files/ffmpeg/bin")
PUBLIC = Path("video/public/audio/film-s1-20261206")
OUT = Path("game/media/film/s1")
MANIFEST = Path("docs/evidence/A-18/user-accepted-2026-12-07.sha256")
SCALE = "scale=960:600:flags=lanczos"
spec = importlib.util.spec_from_file_location("i03metrics", ROOT / "docs/evidence/cp22-r1/media.py")
metrics = importlib.util.module_from_spec(spec)
spec.loader.exec_module(metrics)


def run(tool, *args):
    return subprocess.run([str(BIN / (tool + ".exe")), *map(str, args)], capture_output=True,
                          cwd=ROOT, check=True)


def streams(path):
    return json.loads(run("ffprobe", "-v", "error", "-show_streams", "-of", "json", path).stdout)["streams"]


def samples(path):
    raw = run("ffmpeg", "-nostdin", "-v", "error", "-i", path, "-map", "0:a:0",
              "-ac", "2", "-ar", "48000", "-f", "f32le", "-").stdout
    return np.frombuffer(raw, "<f4").reshape(-1, 2)


def loudness(path):
    raw = run("ffmpeg", "-nostdin", "-hide_banner", "-i", path, "-vn", "-af",
              "loudnorm=print_format=json", "-f", "null", "-").stderr
    return float(re.findall(rb'"input_i"\s*:\s*"([^"]+)"', raw)[-1])


def sha(path):
    with (ROOT / path).open("rb") as stream:
        return hashlib.file_digest(stream, "sha256").hexdigest()


def accepted():
    expected = {}
    for line in (ROOT / MANIFEST).read_text("utf-8-sig").splitlines():
        if line and not line.startswith("#"):
            digest, path = line.split(" *", 1)
            assert path not in expected and sha(path) == digest, path
            expected[path] = digest
    assert len(expected) == 254
    return expected


def encode(scene, approved, repair=False):
    source = Path(f"video/out/film-v5/m3/{scene}/{scene}_s1_game.mp4")
    wave, = PUBLIC.glob(f"*/{scene}_game.wav")
    dst = OUT / (scene + ".mp4")
    video = next(s for s in streams(source) if s["codec_type"] == "video")
    frames = int(video["nb_frames"])
    reference, uncompressed = samples(source), samples(wave)
    count = frames * 1600
    check = metrics.compare_audio(reference, uncompressed, count)
    use_wave = check["correlation"] >= .99 and check["lagSamples"] == 0
    args = ["-nostdin", "-hide_banner", "-loglevel", "error", "-n", "-i", source.as_posix()]
    if use_wave:
        args += ["-i", wave.as_posix()]
    scale = SCALE + ":out_range=tv" if video.get("color_range") == "pc" else SCALE
    args += ["-map", "0:v:0", "-map", "1:a:0" if use_wave else "0:a:0", "-vf", scale,
             "-c:v", "libx264", "-preset", "slow", "-threads", "6", "-crf", "18",
             "-maxrate", "1020k", "-bufsize", "1020k", "-profile:v", "high", "-pix_fmt", "yuv420p",
             "-c:a", "aac", "-profile:a", "aac_low", "-ar", "48000", "-ac", "2", "-b:a", "224k"]
    if scale != SCALE:
        args += ["-color_range","tv"]
    candidate = Path("docs/evidence/cp24-r1")/(scene + "-limited.mp4") if repair else dst
    args += ["-movflags", "+faststart", candidate.as_posix()]
    if repair or not dst.is_file():
        run("ffmpeg", *args)
    if repair:
        candidate.replace(dst)
    v, a = streams(dst)
    meter = run("ffmpeg", "-nostdin", "-hide_banner", "-threads", "4", "-i", source, "-i", dst,
                "-filter_complex_threads", "4", "-filter_complex", f"[0:v]{scale}[ref];[ref][1:v]ssim",
                "-an", "-f", "null", "-").stderr
    sound = metrics.compare_audio(reference, samples(dst), count)
    source_lu, output_lu = loudness(source), loudness(dst)
    entry = dict(id=scene, sources=[{"path": p.as_posix(), "sha256": approved[p.as_posix()]} for p in (source, wave)],
                 audioFrom=(wave if use_wave else source).as_posix(), wavComparison=check,
                 command=subprocess.list2cmdline([str(BIN / "ffmpeg.exe"), *args]), path=dst.as_posix(),
                 sha256=sha(dst), bytes=dst.stat().st_size, frames=int(v["nb_frames"]), seconds=float(v["duration"]),
                 sourceFrames=frames, ssim=float(re.findall(rb"All:([0-9.]+)", meter)[-1]),
                 faststart=metrics.faststart(dst), audioBitrate=int(a["bit_rate"]), audio=sound,
                 sourceLUFS=source_lu, outputLUFS=output_lu, loudnessDeltaLU=round(output_lu-source_lu, 3))
    entry["formatOK"] = ((v["codec_name"], v["profile"], v["width"], v["height"], v["pix_fmt"], v["avg_frame_rate"])
                         == ("h264", "High", 960, 600, "yuv420p", "30/1") and
                         (a["codec_name"], a["profile"], a["sample_rate"], a["channels"]) == ("aac", "LC", "48000", 2)
                         and float(a["start_time"]) == 0 and entry["frames"] == frames)
    entry["passed"] = (entry["formatOK"] and entry["faststart"] and entry["bytes"] <= 13_000_000 and
                       entry["ssim"] >= .97 and abs(entry["loudnessDeltaLU"]) <= .5 and
                       sound["correlation"] >= .99 and sound["lagSamples"] == 0)
    print(scene, entry["bytes"], entry["ssim"], sound["correlation"], sound["lagSamples"], entry["passed"], flush=True)
    return entry


if __name__ == "__main__":
    approved = accepted()
    OUT.mkdir(parents=True, exist_ok=True)
    target = OUT / "provenance.json"
    repair = "--repair-format" in sys.argv
    if repair:
        prior = json.loads(target.read_text("utf-8"))
        assert prior["task"] == "I-05-r1" and all(sha(row["path"]) == row["sha256"] for row in prior["films"])
        films = [row if row["formatOK"] else encode(row["id"],approved,True) for row in prior["films"]]
    else:
        films = [encode(f"V{n:02}", approved) for n in range(25)]
    size = sum(f["bytes"] for f in films)
    result = dict(task="I-05-r1", ffmpeg=run("ffmpeg", "-version").stdout.decode().splitlines()[0],
                  acceptedManifest=MANIFEST.as_posix(), manifestSHA256=sha(MANIFEST),
                  format="960x600 30fps H.264 High yuv420p, AAC-LC stereo 48kHz 224k, faststart",
                  ssimReference=SCALE, audioComparison="Minimum full-length stereo Pearson and three alignment windows per channel at 48 kHz",
                  totalBytes=size, films=films)
    if target.exists() and not repair:
        # An already repaired delivery retains the command that produced it.
        for old, new in zip(json.loads(target.read_text("utf-8"))["films"], films):
            new["command"] = old["command"]
        assert json.loads(target.read_text("utf-8")) == result
    else:
        with target.open("w" if repair else "x", encoding="utf-8") as file:
            json.dump(result, file, ensure_ascii=False, indent=2)
            file.write("\n")
    print("Total bytes", size, "passed", sum(f["passed"] for f in films))
    raise SystemExit(0 if all(f["passed"] for f in films) and size <= 70_000_000 else 1)
