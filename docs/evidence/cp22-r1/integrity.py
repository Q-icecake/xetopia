"""Compare protected inputs by digest; never serialize game data or puzzle state."""
import hashlib
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[3]
HERE = Path(__file__).resolve().parent


def digest(file):
    with file.open("rb") as f:
        return hashlib.file_digest(f, "sha256").hexdigest()


def group(entries):
    aggregate = hashlib.sha256()
    files = sorted({p for entry in entries for p in
                    (entry.rglob("*") if entry.is_dir() else [entry])
                    if p.is_file() and not p.name.startswith(".env")})
    for p in files:
        aggregate.update((p.relative_to(ROOT).as_posix() + "\0" + digest(p) + "\n").encode())
    return {"files": len(files), "sha256": aggregate.hexdigest()}


def record():
    game, docs = ROOT / "game", ROOT / "docs"
    cp = game / "checkpoints"
    media = game / "media/film"
    src = game / "world/src"
    return {
        "earlierCheckpoints": group(p for p in cp.glob("cp*") if p.name != "cp22-r1"),
        "previousFilm": group([media / "V00.mp4", media / "provenance.json"]),
        "previousFilmSHA256": digest(media / "V00.mp4"),
        "worldDist": group([game / "world/dist"]),
        "rulesAndBoss": group([*src.glob("*-model.ts"), src / "bridge.ts", src / "campaign.ts",
                               src / "guidance.ts", game / "boss"]),
        "puzzles": group([game / "minigames", game / "data", game / "logic"]),
        "story": group([ROOT / "story_handoff_cp15", docs / "planning/XETOPIA_STORY_V5.json"]),
        "packages": group([p for d in (ROOT, game, game / "world", game / "browser-tests")
                           for p in [d / "package.json", d / "package-lock.json"] if p.exists()]),
    }


if __name__ == "__main__":
    phase = sys.argv[1]
    current = record()
    if phase == "after":
        assert current == json.loads((HERE / "protected-before.json").read_text()), "protected inputs changed"
    with (HERE / f"protected-{phase}.json").open("x", encoding="utf-8") as f:
        json.dump(current, f, indent=2)
    print(phase, {name: item["files"] for name,item in current.items() if isinstance(item, dict)})
