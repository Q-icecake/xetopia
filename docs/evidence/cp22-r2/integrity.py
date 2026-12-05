"""Record digests only. Keep the I-03-r1 evidence and all previous checkpoints intact."""
import hashlib
import json
from pathlib import Path
import sys

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[2]
GAME = ROOT / "game"
HOST = GAME / "minigames/guide-host.mjs"
CONTRACT = GAME / "minigames/guide-contract.mjs"
OLD = b"options.snapshot,onComplete,undefined,wrong"
NEW = b"options.snapshot,onComplete,options.clock,wrong"


def digest(path):
    with path.open("rb") as stream:
        return hashlib.file_digest(stream, "sha256").hexdigest()


def group(entries, exclude=()):
    paths = sorted({p for entry in entries
                    for p in (entry.rglob("*") if entry.is_dir() else [entry])
                    if p.is_file() and p not in exclude and not p.name.startswith(".env")})
    combined = hashlib.sha256()
    for path in paths:
        combined.update(f"{path.relative_to(ROOT).as_posix()}\0{digest(path)}\n".encode())
    return {"files": len(paths), "sha256": combined.hexdigest()}


def record():
    world = GAME / "world"
    src = world / "src"
    return {
        "guideHost": digest(HOST),
        "guideContract": digest(CONTRACT),
        "otherPuzzleFiles": group([GAME / d for d in ("minigames", "data", "logic")], [HOST]),
        "rulesAndBoss": group([*src.glob("*-model.ts"), src / "bridge.ts", src / "campaign.ts",
                               src / "guidance.ts", GAME / "boss"]),
        "films": group([GAME / "media/film"]),
        "checkpoints": group(p for p in (GAME / "checkpoints").glob("cp*") if p.name != "cp22-r2"),
        "r1Evidence": group([HERE.parent / "cp22-r1"]),
        "worldDist": group([world / "dist"]),
        "packages": group(d / name for d in (ROOT, GAME, world, GAME / "browser-tests")
                          for name in ("package.json", "package-lock.json") if (d / name).exists()),
    }


phase = sys.argv[1]
assert phase in ("before", "after")
current = record()
if phase == "before":
    previous = json.loads((HERE.parent / "cp22-r1/protected-after.json").read_text())
    assert group([GAME / d for d in ("minigames", "data", "logic")]) == previous["puzzles"]
    assert current["rulesAndBoss"] == previous["rulesAndBoss"]
    assert HOST.read_bytes().count(OLD) == 1
else:
    before = json.loads((HERE / "protected-before.json").read_text())
    assert all(before[k] == v for k, v in current.items() if k != "guideHost")
    host = HOST.read_bytes()
    assert host.count(NEW) == 1 and hashlib.sha256(host.replace(NEW, OLD)).hexdigest() == before["guideHost"]
    checkpoint = lambda id: json.loads((GAME / "checkpoints" / id / "checkpoint.json").read_text())
    def films(id):
        return {f["path"]: f["sha256"] for f in checkpoint(id)["files"] if f["path"].endswith(".mp4")}
    assert len(films("cp22-r1")) == 25 and films("cp22-r1") == films("cp22-r2")
    build = HERE / "build"
    manifest = checkpoint("cp22-r2")["files"]
    assert {p.relative_to(build).as_posix() for p in build.rglob("*") if p.is_file()} == {f["path"] for f in manifest}
    assert all(digest(build / f["path"]) == f["sha256"] for f in manifest)
with (HERE / f"protected-{phase}.json").open("x", encoding="utf-8") as out:
    json.dump(current, out, indent=2)
print(f"integrity-{phase} PASS")
