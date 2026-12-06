"""Verify masked deliverables, immutable inputs, and checkpoint media by hash."""
import hashlib
import json
from pathlib import Path
import re
import subprocess

out = Path(__file__).resolve().parent
root = out.parents[2]

def digest(path):
    h = hashlib.sha256()
    for f in sorted(path.rglob("*")) if path.is_dir() else [path]:
        if not f.is_file():
            continue
        if path.is_dir():
            h.update(f.relative_to(path).as_posix().encode() + b"\0")
        with f.open("rb") as stream:
            for block in iter(lambda: stream.read(1048576), b""):
                h.update(block)
    return h.hexdigest()

def save(name, value):
    (out / name).write_text(json.dumps(value, ensure_ascii=False, indent=2) + "\n", encoding="utf8")

def audit_fields(obj):
    if isinstance(obj, dict):
        for key, value in obj.items():
            assert not re.fullmatch(r"answer|answerEvidence|initialState|initialBoard|board|boards|bulbs|marks|coordinates|placement|solution|options|puzzleState|privateContent|widgetState", key, re.I)
            audit_fields(value)
    elif isinstance(obj, list):
        for value in obj:
            audit_fields(value)

for f in out.rglob("*.json"):
    if not {"build", "work", "browser-scratch"}.intersection(f.relative_to(out).parts):
        audit_fields(json.loads(f.read_bytes()))
matrix = [json.loads(f.read_bytes()) for f in (out/"after").glob("*.json")]
assert {(r["flow"],r["mode"],r["viewport"]["width"]) for r in matrix} == {
    (flow,mode,width) for flow in ("quiz","akari") for mode in ("pointer","keyboard") for width in (1280,960,390)}
assert len(matrix) == 12 and all(r["errors"] == r["external"] == 0 for r in matrix)
for row in matrix:
    if row["flow"] == "quiz":
        assert row["emptyButtonDrift"] == row["wrongButtonDrift"] == row["hintButtonDrift"] == row["wrongFrames"]["checked"] == 0
    else:
        assert row["checkDrift"] == row["frameHeightVariation"] == 0 and row["returnSize"]["focused"]

old = json.loads((out / "baseline-hashes.json").read_bytes())
changed = {"game/minigames/choice.mjs", "game/minigames/guides/akari/guide-fragment.html",
           "game/minigames/guides/akari/run-latest.html"}
now = {k: digest(root / k) for k in old}
assert {k for k in old if now[k] != old[k]} == changed
sealed = {}
for manifest in sorted((root / "game/checkpoints").glob("*/checkpoint.json")):
    folder = manifest.parent
    entries = json.loads(manifest.read_bytes())["files"]
    assets = {e["path"]: e["sha256"] for e in entries}
    assert len(entries) == len(assets)
    assert {f.relative_to(folder).as_posix() for f in folder.rglob("*") if f.is_file()} == {"checkpoint.json", *assets}
    for entry in entries:
        f = folder / entry["path"]
        assert f.stat().st_size == entry["bytes"] and digest(f) == entry["sha256"]
    sealed[folder.name] = assets
pilot = sealed["cp23-p2"]
assert {f.relative_to(out / "build").as_posix(): digest(f)
        for f in (out / "build").rglob("*") if f.is_file()} == pilot
films = lambda k: {p: h for p, h in sealed[k].items() if p.endswith(".mp4")}
assert films("cp22-r2") == films("cp23-p1") == films("cp23-p2")
guide = root / "game/minigames/guides/akari"
assert (guide / "run-latest.html").read_bytes().count((guide / "guide-fragment.html").read_bytes()) == 1
save("integrity.json", {
    "protectedGroupsMatched": len(old) - len(changed), "previousCheckpointsVerified": len(sealed) - 1,
    "buildFiles": len(pilot), "unchangedFilms": len(films("cp23-p2")),
    "manifestSha256": digest(root / "game/checkpoints/cp23-p2/checkpoint.json"),
    "cp23p1EvidenceUnchanged": True, "standaloneContainsExactFragmentOnce": True,
    "sourceHashes": {p: {"before": old[p], "after": now[p]} for p in sorted(changed)}
})

def seconds(path):
    return float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration",
                     "-of", "default=nk=1:nw=1", str(path)], text=True).strip())

media = {}
for edition in ("before", "previous", "after"):
    folder = out / edition
    parts = sorted(folder.glob("akari-part-*.webm"))
    lengths = [seconds(p) for p in parts]
    assert parts and all(0 < n <= 30 for n in lengths)
    # Retain wall-clock speed. Select short excerpts around the timestamp of the
    # relevant screenshot from the very same recording.
    stages = ["01-entry", "05-light", "07-over", "08-conflict", "11-wrong", "13-success", "14-return"]
    times = [(folder / f"akari-{s}.jpg").stat().st_mtime for s in stages]
    scale = sum(lengths) / (times[-1] - times[0])
    cuts = [min(max(0, (t - times[0]) * scale - .75), sum(lengths) - 3) for t in times[:-1]]
    inputs = [arg for part in parts for arg in ("-i", str(part))]
    chain = "".join(f"[{i}:v]" for i in range(len(parts))) + f"concat=n={len(parts)}:v=1:a=0,split={len(cuts)}"
    chain += "".join(f"[s{i}]" for i in range(len(cuts))) + ";"
    for i, start in enumerate(cuts):
        chain += f"[s{i}]trim=start={start:.3f}:duration=3,setpts=PTS-STARTPTS[c{i}];"
    chain += "".join(f"[c{i}]" for i in range(len(cuts))) + f"concat=n={len(cuts)}:v=1:a=0[v]"
    subprocess.run(["ffmpeg", "-loglevel", "error", "-y", *inputs, "-filter_complex", chain, "-map", "[v]",
                    "-an", "-c:v", "libvpx-vp9", "-deadline", "realtime", "-cpu-used", "8", str(folder/"akari.webm")], check=True)
    for video in [folder/"quiz.webm", folder/"akari.webm", *parts]:
        duration = seconds(video)
        assert 0 < duration <= 30
        subprocess.run(["ffmpeg", "-v", "error", "-xerror", "-i", str(video), "-f", "null", "-"], check=True)
        media[video.relative_to(out).as_posix()] = round(duration, 3)
save("media-check.json", {"fullyDecodedSeconds": media, "maxSecondsPerFile": 30,
     "recordedInputDelayMs": 1250, "akariSummary": "같은 속도로 재생한 단계 발췌. part 파일들은 전체 녹화."})
print("PASS media and integrity", len(media), "videos;", len(sealed), "checkpoints")
