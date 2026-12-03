"""A-13 offline fixture. Run once with a fresh sample/ output directory."""
import hashlib
import io
import json
import subprocess
import sys
import zipfile
from collections import Counter
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[2]
KIT = ROOT / "tools/tts-autodl"
sys.path.insert(0, str(KIT))
import run_all as kit


def sha(data):
    return hashlib.sha256(data).hexdigest()


def main():
    story = ROOT / "docs/planning/XETOPIA_STORY_V5.json"
    cuts = {c["cutId"]: c for s in kit.read(story)["scenes"] for c in s["cuts"]}
    lines = kit.read(KIT / "lines.json")
    assert len(lines) == len({l["id"] for l in lines}) == 8
    for line in lines:
        cut = cuts[line["cut"]]
        assert [(l["speaker"], l["text"]) for l in cut["lines"]] == [(line["speaker"], line["text"])]
        assert cut["durationSec"] == line["cut_s"]
        assert round(cut["durationSec"] - 0.3, 1) == line["target_s"]
    matrix = [j for model in kit.MODELS for j in kit.jobs(model)]
    assert len(matrix) == len({j["id"] for j in matrix}) == 252
    assert Counter(j["model"] for j in matrix) == {"design":84,"custom":84,"cosy":84}
    existing = {j["id"] for j in matrix if j["model"] == "design"}
    assert all(j["reference_id"] in existing for j in matrix if j["model"] == "cosy")
    dry = subprocess.check_output([sys.executable,"-X","utf8",str(KIT / "run_all.py"),"--dry-run"])
    assert len([l for l in dry.splitlines() if l.startswith(b"audio/")]) == 252
    (HERE / "dry-run.txt").write_bytes(dry)

    archive = io.BytesIO()
    names, original = [], {}
    with zipfile.ZipFile(archive, "w") as bundle:
        for i, line in enumerate([*lines, lines[0], lines[0]]):
            duration = line["target_s"] + (0.35 if i % 2 else -1.25)
            audio = subprocess.check_output(["ffmpeg","-nostdin","-v","error","-f","lavfi","-i",
                        f"sine=frequency={240+i*53}:duration={duration}:sample_rate=48000",
                        "-af",f"volume={0.22 + i*0.14}","-c:a","pcm_s24le","-f","wav","pipe:1"])
            file = f"audio/fixture-{i}.48k.wav"
            meta = dict(id=f"fixture-{i}", model="fixture-sine", line=line, file=file, native_file=file,
                        sample_rate=48000, kind="48k", sha256=sha(audio), duration_s=duration)
            bundle.writestr(file,audio)
            bundle.writestr(file+".json",json.dumps(meta))
            names.append(file+".json")
            original[file] = sha(audio)
        bundle.writestr("manifest.json",json.dumps(dict(version=1,deliveries=names,missing=[])))
    out = HERE / "sample"
    subprocess.run([sys.executable,"-X","utf8",str(KIT / "local/prepare_listening.py"),"-",
                    "--out","docs/evidence/A-13/sample/"],input=archive.getvalue(),check=True,cwd=ROOT)
    (out / "fixture.zip").write_bytes(archive.getvalue())
    with zipfile.ZipFile(out / "fixture.zip") as bundle:
        assert all(sha(bundle.read(k)) == v for k,v in original.items())
    key = kit.read(out / "key.json")["answers"]
    lufs = [v["normalized"]["output_lufs"] for v in key.values()]
    assert len(key) == len(names) and all(abs(v+20) <= 0.3 for v in lufs)
    peaks = [v["normalized"]["true_peak_dbtp"] for v in key.values()]
    assert max(peaks) <= -1 and all(v["normalized"]["sample_rate"] == 48000 for v in key.values())
    assert all(abs(v["source"]["duration_s"] - v["normalized"]["duration_s"]) < .002 for v in key.values())
    html = (out / "listening.html").read_text(encoding="utf-8")
    assert "fixture-sine" not in html and html.count('type="application/octet-stream"') == len(key)
    print(json.dumps(dict(v5_sha256=sha(story.read_bytes()),verified_lines=len(lines),planned=len(matrix),
                     sine_samples=len(key),lufs_range=[min(lufs),max(lufs)],true_peak_range=[min(peaks),max(peaks)],
                     zip_sha256=sha(archive.getvalue()),source_wavs_unchanged=True),indent=2))


if __name__ == "__main__":
    main()
