"""Build an offline listening session using FFmpeg and the Python standard library."""
import argparse
import base64
import csv
import hashlib
import io
import json
import math
import random
import re
import subprocess
import sys
import uuid
import zipfile
from datetime import date
from pathlib import Path

HERE = Path(__file__).resolve().parent
LINES = {line["id"]: line for line in json.loads((HERE.parent / "lines.json").read_text(encoding="utf-8"))}
TARGET = "I=-20:TP=-1.0:LRA=11"


def ffmpeg(args, wav):
    proc = subprocess.run(["ffmpeg", "-nostdin", "-hide_banner", "-nostats", "-i", "pipe:0",
                           *args], input=wav, capture_output=True)
    log = proc.stderr.decode("utf-8", "replace")
    if proc.returncode:
        raise ValueError("FFmpeg 오류 " + log[-900:])
    return log


def measure(wav):
    log = ffmpeg(["-af", "loudnorm=" + TARGET + ":print_format=json", "-f", "null", "-"], wav)
    stats = json.loads(log[log.rindex("{"):log.rindex("}") + 1])
    if not all(math.isfinite(float(value)) for value in stats.values() if value != stats["normalization_type"]):
        raise ValueError("음량 측정 불가 (무음 또는 너무 짧은 파일)")
    return stats


def normalize(wav, dest):
    initial = measure(wav)
    options = [TARGET, "linear=true", "print_format=json"]
    for option, key in (("measured_I", "input_i"), ("measured_TP", "input_tp"),
                        ("measured_LRA", "input_lra"), ("measured_thresh", "input_thresh"),
                        ("offset", "target_offset")):
        options.append(option + "=" + initial[key])
    ffmpeg(["-af", "loudnorm=" + ":".join(options), "-map_metadata", "-1",
            "-ar", "48000", "-c:a", "pcm_s24le", "-n", str(dest)], wav)
    final = measure(dest.read_bytes())
    probe = subprocess.check_output(["ffprobe", "-v", "error", "-select_streams", "a:0",
                                     "-show_entries", "stream=duration,sample_rate,channels",
                                     "-of", "json", str(dest)])
    info = json.loads(probe)["streams"][0]
    return dict(duration_s=float(info["duration"]), sample_rate=int(info["sample_rate"]),
                channels=info["channels"], input_lufs=float(initial["input_i"]),
                output_lufs=float(final["input_i"]), true_peak_dbtp=float(final["input_tp"]))


def build(bundle, out):
    manifest = json.loads(bundle.read("manifest.json"))
    names = manifest["deliveries"]
    if not names or len(names) != len(set(names)) or len(bundle.namelist()) != len(set(bundle.namelist())):
        raise ValueError("비어 있거나 중복된 시험 묶음입니다.")
    groups = {key: [] for key in LINES}
    for name in names:
        if not re.fullmatch(r"audio/[A-Za-z0-9_-]+\.48k\.wav\.json", name):
            raise ValueError("잘못된 sidecar 경로")
        meta = json.loads(bundle.read(name))
        line_id = meta["line"]["id"]
        if (meta["file"] + ".json" != name or meta["line"] != LINES[line_id]
                or meta["sample_rate"] != 48000 or meta["kind"] != "48k"):
            raise ValueError("sidecar와 파일 또는 승인 대사 불일치: " + name)
        groups[line_id].append(meta)

    out.mkdir(parents=True, exist_ok=False)
    audio = out / "normalized"
    audio.mkdir()
    session = uuid.uuid4().hex
    key, public = {}, []
    for line_id, takes in groups.items():
        random.SystemRandom().shuffle(takes)
        for position, meta in enumerate(takes, 1):
            token = f"{line_id}-{position:02}"
            wav = bundle.read(meta["file"])
            if hashlib.sha256(wav).hexdigest() != meta["sha256"]:
                raise ValueError("입력 WAV 해시 불일치: " + meta["file"])
            info = normalize(wav, audio / (token + ".wav"))
            target = LINES[line_id]["target_s"]
            row = dict(token=token, line=line_id, text=LINES[line_id]["text"], target_s=target,
                       duration_s=info["duration_s"], delta_s=round(info["duration_s"] - target, 6))
            public.append(row)
            key[token] = dict(source=meta, normalized=info)
    (out / "key.json").write_text(json.dumps(dict(session=session, answers=key), ensure_ascii=False,
                                             indent=2), encoding="utf-8")
    with (out / "durations.csv").open("x", newline="", encoding="utf-8-sig") as stream:
        writer = csv.DictWriter(stream, fieldnames=list(public[0]))
        writer.writeheader()
        writer.writerows(public)
    template = (HERE / "listening.template.html").read_text(encoding="utf-8")
    before, after = template.split("<!-- WAV_DATA -->")
    data = json.dumps(dict(session=session, rows=public, missing=len(manifest.get("missing", []))),
                      ensure_ascii=False).replace("<", "\\u003c")
    with (out / "listening.html").open("x", encoding="utf-8") as page:
        page.write(before.replace("/*SESSION*/null", data))
        for item in public:
            token = item["token"]
            page.write(f'<script type="application/octet-stream" id="wav-{token}">')
            page.write(base64.b64encode((audio / (token + ".wav")).read_bytes()).decode("ascii"))
            page.write("</script>\n")
        page.write(after)
    print(f"{len(public)}개 음량 측정 및 독립 HTML 생성: {out / 'listening.html'}")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("zip", nargs="?", default="out.zip", help="out.zip 경로, 표준 입력은 -")
    parser.add_argument("--out", type=Path, default=HERE.parents[2] / "video/out/tts-test" / date.today().isoformat())
    args = parser.parse_args()
    archive = io.BytesIO(sys.stdin.buffer.read()) if args.zip == "-" else args.zip
    with zipfile.ZipFile(archive) as bundle:
        build(bundle, args.out)
