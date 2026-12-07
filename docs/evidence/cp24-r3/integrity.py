"""Compare protected game bytes and G-04's preview connection without exposing game data."""
import hashlib
import json
import sys
from pathlib import Path

here = Path(__file__).resolve().parent
game = here.parents[2] / "game"
changed = {
    "world/src/story-main.ts", "world/src/film-player.ts", "world/index.html",
    "audio/link.mjs", "audio/runtime.mjs", "checkpoints/index.json", "server.mjs",
    "world/src/sound-check.ts", "world/src/sound-check.css",
}

def sha(path):
    with path.open("rb") as stream:
        return hashlib.file_digest(stream, "sha256").digest()

def group(root):
    total = hashlib.sha256()
    count = 0
    def visit(path):
        nonlocal count
        rel = path.relative_to(game).as_posix()
        if (path.name.startswith(".") or path.name == "node_modules" or rel in changed
                or rel in {"art/soundcheck", "checkpoints/cp24-r3"}
                or rel.startswith(("browser-tests/sound-check", "world/tests/sound-check"))):
            return
        if path.is_dir():
            for child in sorted(path.iterdir()):
                visit(child)
        else:
            total.update(rel.encode() + b"\0" + sha(path))
            count += 1
    visit(root)
    return {"files": count, "sha256": total.hexdigest()}

groups = {p.name: group(p) for p in sorted(game.iterdir())
          if p.name != "node_modules" and not p.name.startswith(".") and p.name not in changed}
story = (game / "world/src/story-main.ts").read_text(encoding="utf-8").splitlines()
preview = next(i for i, line in enumerate(story) if "if(firstActionPreview){" in line)
protected = [next(line for line in story if "const firstActionPreview=" in line),
             *story[preview:story.index("      }", preview) + 1]]
groups["G-04 preview lines"] = {"sha256": hashlib.sha256("\n".join(protected).encode()).hexdigest()}
baseline = here / "protected-before.json"
if sys.argv[1:] == ["baseline"]:
    with baseline.open("x", encoding="utf-8") as f:
        json.dump(groups, f, indent=2)
else:
    same = groups == json.loads(baseline.read_text(encoding="utf-8"))
    guides = game / "minigames/guides"
    approved = json.loads((guides / "provenance.json").read_text(encoding="utf-8"))
    originals = [row for row in approved["files"] if row["copy"].endswith(("guide-fragment.html","run-latest.html"))]
    pilot = json.loads((here.parent / "cp23-p3/integrity.json").read_text(encoding="utf-8"))["sourceHashes"]
    guide_hashes = {}
    for row in originals:
        name = row["copy"]
        expected = (pilot["game/minigames/guides/"+name]["after"]
                    if name.startswith("akari/") else row["sha256"])
        actual = sha(guides / name).hex()
        assert actual == expected
        guide_hashes[name] = {"sha256": actual, "baseline": "G-04" if name.startswith("akari/") else "provenance"}
    assert any("const opening=segmentReview||firstActionPreview ? null : films.request('V00');" == line for line in story)
    assert story[preview-1] == "    else {audio.enterMap(world.stageId);g.canvas.focus();"
    (here / "integrity.json").write_text(json.dumps({"unchanged": same, "groups": groups,
        "approvedGuideCopies": len(originals), "approvedGuideHashesMatch": True, "guideHashes": guide_hashes}, indent=2))
    if not same:
        raise SystemExit("Protected bytes changed")
print("Protected files:", sum(g.get("files", 0) for g in groups.values()))
