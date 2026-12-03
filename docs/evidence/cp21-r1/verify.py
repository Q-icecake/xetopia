"""Run from the project root with Python 3.11+. The first snapshot is exclusive."""
import hashlib
import json
import sys
from pathlib import Path

OUT = Path("docs/evidence/cp21-r1")
NEW = Path("game/checkpoints/cp21-r1")
TASK = Path("docs/control/tasks/G-02d.json")
INDEX = Path("game/checkpoints/index.json")
OLD = Path("game/checkpoints/cp20-r2/checkpoint.json")


def digest(path):
    with path.open("rb") as stream:
        return hashlib.file_digest(stream, "sha256").hexdigest()


def read(path):
    return json.loads(path.read_bytes())


def save(path, data, exclusive=False):
    with path.open("x" if exclusive else "w", encoding="utf-8", newline="\n") as stream:
        json.dump(data, stream, indent=2, ensure_ascii=False)
        stream.write("\n")


def walk(directory):
    for p in sorted(directory.iterdir()):
        if p.name in {"node_modules", "__pycache__", ".git"} or p == NEW:
            continue
        if p.is_dir():
            yield from walk(p)
        elif p.is_file():
            yield p


def snapshot():
    roots = ["game", "1차수집", "보충자료", "xetopia_sudoku_starter", "story_handoff_cp15", "docs/planning"]
    paths = {p for root in roots for p in walk(Path(root))}
    paths.update(p for p in Path(".").glob("package*.json") if p.is_file())
    return {p.as_posix(): digest(p) for p in sorted(paths)}


def protected(name):
    allowed = read(TASK)["paths"]["write"]
    p = Path(name)
    return not any(name == rule or (rule.endswith("/**") and p.is_relative_to(rule[:-3]))
                   or (rule.endswith("*.mjs") and p.match(rule)) for rule in allowed)


def baseline():
    task = read(TASK)
    head_ref = Path(".git/HEAD").read_text().strip().removeprefix("ref: ")
    head = (Path(".git") / head_ref).read_text().strip()
    assert head == task["baseline"]["commit"]
    assert read(INDEX)["checkpoints"][0]["id"] == task["baseline"]["checkpoint"]
    spec = Path(task["spec"]).read_text(encoding="utf-8-sig").split("<!-- cp:approval-end -->")[0]
    scope = task["approval"]["scope"]
    for data, expected in [(spec, scope["specSha256"]), (task["dispatch"]["text"], scope["dispatchTextSha256"]),
                           (json.dumps(scope, sort_keys=True, separators=(",", ":"), ensure_ascii=False),task["approval"]["scopeSha256"])]:
        assert hashlib.sha256(data.encode()).hexdigest() == expected
    assert task["paths"]["write"] == scope["write"] and task["paths"]["protect"] == scope["protect"]
    preflight = read(Path("docs/control/out/check-G-02d.json"))
    failures = [(c["code"], item["name"]) for c in preflight["checks"] for item in c["items"] if item["verdict"] == "FAIL"]
    assert all(code == "C05" and run in {"V-03-r1", "V-02-r6"} for code, run in failures), failures
    assert not NEW.exists()
    data = snapshot()
    save(OUT / "baseline.json", dict(head=head, scope=task["approval"]["scopeSha256"], preflight=failures,
        checkpoint=data[OLD.as_posix()], index=read(INDEX), sha256=data), True)
    print(head, len(data), "initial SHA-256", data[OLD.as_posix()])


def audio_manifest():
    manifest = NEW / "checkpoint.json"
    data = read(manifest)
    assert data["id"] == NEW.name and "externalAudio" not in data
    rows = read(OLD)["externalAudio"]
    assert {r["path"] for r in rows} == {"/" + p.relative_to("game").as_posix() for p in walk(Path("game/audio"))}
    for row in rows:
        p = Path("game") / row["path"].lstrip("/")
        assert digest(p) == row["sha256"] and p.stat().st_size == row["bytes"]
    data["externalAudio"] = rows
    save(manifest, data)
    print(len(rows), "verified shared audio paths recorded")


def control_inventory():
    # The control CLI itself writes inside docs/control/out. Reuse the Master's pre-dispatch inspection.
    source = read(Path("docs/control/out/check-G-02d.json"))
    metadata = {r["path"]: r for r in source["sources"] if r["path"].startswith("docs/control/")}
    observed = {}
    for p in walk(Path("docs/control")):
        stat = p.stat()
        row = metadata.get(p.as_posix(), {})
        observed[p.as_posix()] = dict(sha256=digest(p), bytes=stat.st_size, mtimeNs=stat.st_mtime_ns,
            masterMtime=row.get("mtime"), masterSize=row.get("size"))
    return observed


def verify():
    before = read(OUT / "baseline.json")
    after = snapshot()
    initial = before["sha256"]
    changed = sorted(n for n in initial.keys() | after.keys() if initial.get(n) != after.get(n))
    unexpected = [n for n in changed if protected(n)]
    assert not unexpected, unexpected
    assert read(INDEX)["checkpoints"][1:] == before["index"]["checkpoints"]
    manifest = read(NEW / "checkpoint.json")
    built = OUT / "build"
    paths = {p.relative_to(built).as_posix() for p in walk(built)}
    assert paths == {r["path"] for r in manifest["files"]}
    for row in manifest["files"]:
        for root in (NEW, built):
            path = root / row["path"]
            assert path.stat().st_size == row["bytes"] and digest(path) == row["sha256"], path
    for row in manifest["externalAudio"]:
        assert digest(Path("game") / row["path"].lstrip("/")) == row["sha256"]
    counts = {}
    for prefix in ("game/checkpoints/", "game/world/dist/", "game/minigames/", "game/audio/", "game/art/",
                   "game/reference/", "1차수집/", "보충자료/", "xetopia_sudoku_starter/", "story_handoff_cp15/", "docs/planning/"):
        kept = {k:v for k,v in initial.items() if k.startswith(prefix) and k not in changed}
        counts[prefix] = dict(files=len(kept), before=tree_hash(kept), after=tree_hash({k:after[k] for k in kept}))
    control = read(OUT / "control-observation.json")
    control_now = control_inventory()
    control_changes = sorted(n for n in control.keys() | control_now.keys() if control.get(n) != control_now.get(n))
    old_manifests = sorted(n for n in initial if n.startswith("game/checkpoints/") and n.endswith("/checkpoint.json"))
    for name in old_manifests:
        parent = Path(name).parent
        archive = read(Path(name))
        expected = {r["path"] for r in archive["files"]}
        assert archive["id"] == parent.name
        assert expected | {"checkpoint.json"} == {p.relative_to(parent).as_posix() for p in walk(parent)}
        for row in archive["files"]:
            p = parent / row["path"]
            assert after[p.as_posix()] == row["sha256"] and p.stat().st_size == row["bytes"], p
    pinned = [k for k in initial if k.startswith("game/checkpoints/") and k != INDEX.as_posix()]
    index_bytes = INDEX.read_bytes()
    start = index_bytes.index(b'    {')
    next_entry = index_bytes.rindex(b'    {',start,index_bytes.index(b'"id": "cp20-r2"'))
    assert hashlib.sha256(index_bytes[:start]+index_bytes[next_entry:]).hexdigest() == initial[INDEX.as_posix()]
    dev = Path("game/dev/index.html")
    assert hashlib.sha256(b"".join(line for line in dev.read_bytes().splitlines(keepends=True)
                                   if b"../checkpoints/cp21-r1/" not in line)).hexdigest() == initial[dev.as_posix()]
    server = Path("game/server.mjs")
    assert hashlib.sha256(server.read_bytes().replace(b"/checkpoints/cp21-r1/", b"/checkpoints/cp19-r1/")).hexdigest() == initial[server.as_posix()]
    packages = {k:after[k] for k in initial if Path(k).name in {"package.json", "package-lock.json"}}
    save(OUT / "preservation.json", dict(baseline=before["head"], previousManifest=after[OLD.as_posix()],
        oldCheckpoints=len(old_manifests), oldCheckpointPayloads=len(pinned)-len(old_manifests), packages=packages,
        control=dict(files=len(control),window="패키징 직후부터 최종 검사까지",changesObserved=control_changes,
                     before=tree_hash({n:r["sha256"] for n,r in control.items()}),
                     after=tree_hash({n:r["sha256"] for n,r in control_now.items()})),
        filesChecked=len(initial), changes={n:{"before":initial.get(n),"after":after.get(n)} for n in changed},
        forbiddenChanges=unexpected, groups=counts, buildFiles=len(paths), externalAudio=len(manifest["externalAudio"]),
        excluded="video/ (별도 작업 중, 읽기 및 쓰기 제외)", newManifest=digest(NEW / "checkpoint.json")))
    return changed


def tree_hash(rows):
    return hashlib.sha256("".join(f"{key}\t{rows[key]}\n" for key in sorted(rows)).encode()).hexdigest()


if __name__ == "__main__":
    if sys.argv[1:] == ["before"]:
        baseline()
    elif sys.argv[1:] == ["control"]:
        save(OUT / "control-observation.json", control_inventory(), True)
    elif sys.argv[1:] == ["audio-manifest"]:
        audio_manifest()
    elif sys.argv[1:] == ["after"]:
        print("Verified", len(verify()), "changed or added source files")
    elif sys.argv[1:] in (["inventory"], ["check-inventory"]):
        record = OUT / "files.sha256.json"
        paths = [Path(k) for k in read(OUT / "preservation.json")["changes"]]
        paths += list(walk(NEW)) + list(walk(OUT)) + [Path("docs/CP21_VERIFICATION.md"),
            Path("docs/specs/G-02d_BOSS_KEYS_QUIZCAPTURE.report.md")]
        rows = {p.as_posix():digest(p) for p in sorted(set(paths) - {record})}
        if sys.argv[1] == "inventory":
            save(record, rows)
        else:
            assert read(record) == rows
        print(len(rows), "delivery files")
        print("SHA-256", digest(record))
    else:
        sys.exit("before | control | audio-manifest | after | inventory | check-inventory")
