"""Compare the checkout to the approved commit without changing Git settings or the index."""
import fnmatch
import hashlib
import json
import struct
import subprocess
import zlib
from collections import Counter
from pathlib import Path

ROOT = Path(__file__).resolve().parents[3]
HERE = Path(__file__).resolve().parent
BASE = "0ad133c90cab60ef487e17abb6e1a77f0054ca5b"
GIT = ROOT / ".git"


def object_bytes(oid):
    raw = zlib.decompress((GIT/"objects"/oid[:2]/oid[2:]).read_bytes())
    assert hashlib.sha1(raw).hexdigest() == oid
    return raw.split(b"\0",1)[1]


def object_hash(kind,data):
    return hashlib.sha1(kind+b" "+str(len(data)).encode()+b"\0"+data).digest()


def game_index():
    ref = (GIT/"HEAD").read_text().strip().removeprefix("ref: ")
    assert (GIT/ref).read_text().strip() == BASE
    tree = object_bytes(object_bytes(BASE).splitlines()[0].decode().split()[1])
    pos = 0
    while pos < len(tree):
        end = tree.index(b"\0",pos)
        if tree[pos:end] == b"40000 game":
            approved = tree[end+1:end+21]
            break
        pos = end+21
    index = (GIT/"index").read_bytes()
    signature, version, count = struct.unpack(">4sII",index[:12])
    assert signature == b"DIRC" and version == 2 and hashlib.sha1(index[:-20]).digest() == index[-20:]
    items, dirs, pos = {}, {}, 12
    for _ in range(count):
        end = index.index(b"\0",pos+62)
        mode = format(struct.unpack(">I",index[pos+24:pos+28])[0],"o").encode()
        assert not struct.unpack(">H",index[pos+60:pos+62])[0] & 0x7000
        name = index[pos+62:end].decode("utf8")
        if name.startswith("game/"):
            oid = index[pos+40:pos+60]
            subtree = dirs
            parts = name.split("/")[1:]
            for part in parts[:-1]:
                subtree = subtree.setdefault(part,{})
            subtree[parts[-1]] = (mode,oid)
            items[name] = oid
        pos += (end-pos+8)//8*8
    def seal(subtree):
        rows = []
        for name,value in subtree.items():
            mode,oid = (b"40000",seal(value)) if isinstance(value,dict) else value
            key = name.encode("utf8")
            rows.append((key+b"/" if mode == b"40000" else key,mode+b" "+key+b"\0"+oid))
        return object_hash(b"tree",b"".join(row for _,row in sorted(rows)))
    assert seal(dirs) == approved
    return items,approved.hex()


def added_list():
    raw = subprocess.check_output(["rg","--files","--hidden","--null","game"],cwd=ROOT)
    return {p.decode("utf8").replace("\\","/") for p in raw.split(b"\0") if p}


def sha256_file(path):
    with path.open("rb") as stream:
        return hashlib.file_digest(stream, "sha256").hexdigest()


def accepted_inputs():
    ledger = ROOT/"docs/evidence/A-18/user-accepted-2026-12-07.sha256"
    digest = sha256_file(ledger)
    assert digest == "09e84731d10bba95194f8933ad1c38fe0ff7053d28080f488f7b52d8c6abcfa3"
    counts = Counter()
    for line in ledger.read_text("utf-8-sig").splitlines():
        if not line.strip() or line.startswith("#"):
            continue
        expected, name = line.split(maxsplit=1)
        path = (ROOT/name.removeprefix("*")).resolve()
        assert path.is_relative_to(ROOT/"video/out/film-v5/m3") or path.is_relative_to(ROOT/"video/public/audio/film-s1-20261206")
        assert path.suffix in (".mp4", ".wav", ".json") and sha256_file(path) == expected
        counts[path.suffix] += 1
    assert counts == {".mp4":100, ".wav":52, ".json":102}
    return {"sha256":digest, "files":sum(counts.values()), "types":counts}


if __name__ == "__main__":
    items, tree = game_index()
    changed = []
    group_counts = Counter()
    editable = ["game/audio/link.mjs","game/audio/runtime.mjs","game/world/src/film-*.ts",
                "game/world/src/story-main.ts","game/checkpoints/index.json","game/server.mjs",
                "game/browser-tests/film-*.mjs","game/verification/film-*.test.mjs","game/world/tests/film-*.test.mjs"]
    for name,oid in items.items():
        path = ROOT/name
        assert not path.name.startswith(".env")
        data = path.read_bytes()
        if object_hash(b"blob",data) != oid and (b"\0" in data[:8000] or object_hash(b"blob",data.replace(b"\r\n",b"\n")) != oid):
            assert any(fnmatch.fnmatchcase(name,pattern) for pattern in editable),"Unexpected protected difference"
            changed.append(name)
        elif name.startswith("game/checkpoints/"): group_counts["priorCheckpointFiles"]+=1
        elif name.startswith("game/minigames/"): group_counts["minigames"]+=1
        elif name.startswith("game/boss/"): group_counts["boss"]+=1
        elif name.startswith("game/audio/"): group_counts["otherAudio"]+=1
        elif name.startswith("game/media/film/"): group_counts["priorFilms"]+=1
        elif path.name in ("package.json","package-lock.json"): group_counts["packages"]+=1
    story = "game/world/src/story-main.ts"
    after = (ROOT/story).read_bytes().replace(b"\r\n",b"\n")
    for current,old in [
        (b"  clear();\n  showFilm(view,game.canvas,()=>{if(!disposed)resumeView();});",
         b"  clear();audio.holdFilm(true);\n  showFilm(view,game.canvas,()=>{audio.holdFilm(false);if(!disposed)resumeView();});"),
        (b"if(opening){showFilm(opening,g.canvas,()=>{audio.enterMap",
         b"if(opening){audio.holdFilm(true);showFilm(opening,g.canvas,()=>{audio.holdFilm(false);audio.enterMap")]:
        assert after.count(current)==1
        after=after.replace(current,old)
    assert object_hash(b"blob",after)==items[story]
    existing_exception="game/browser-tests/film-guide-comparison.mjs"
    exception_hash=sha256_file(ROOT/existing_exception)
    assert exception_hash=="399656365c637917aace11417fe0991314bcff84002cdb39a22e8be7d26c0c20"
    extra = added_list()-items.keys()-{existing_exception}
    new_patterns=["game/media/film/s1/*","game/checkpoints/cp24-r1/*",*editable,"game/world/tests/audio-*.test.mjs","game/browser-tests/audio-*.mjs"]
    assert all(any(fnmatch.fnmatchcase(p,pat) for pat in new_patterns) for p in extra),"Unexpected untracked path"
    manifest = json.loads((ROOT/"game/checkpoints/cp24-r1/checkpoint.json").read_text())
    build = HERE/"build"
    entries = {item["path"]:item for item in manifest["files"]}
    assert {p.relative_to(build).as_posix() for p in build.rglob("*") if p.is_file()} == set(entries)
    for name,item in entries.items():
        data = (build/name).read_bytes()
        assert len(data)==item["bytes"] and hashlib.sha256(data).hexdigest()==item["sha256"]
        assert sha256_file(ROOT/"game/checkpoints/cp24-r1"/name) == item["sha256"]
    media = json.loads((ROOT/"game/media/film/s1/provenance.json").read_text())
    mp4s = {item["sha256"] for name,item in entries.items() if name.endswith(".mp4")}
    assert mp4s == {row["sha256"] for row in media["films"]} and len(mp4s)==25
    assert {sha256_file(p) for p in (ROOT/"game/media/film/s1").glob("*.mp4")} == mp4s
    index_name="game/checkpoints/index.json"
    index=(ROOT/index_name).read_bytes().replace(b"\r\n",b"\n")
    first=index.index(b"    {");old_first=index.index(b'      "id": "cp23-p3"')
    restored=index[:first]+index[index.rfind(b"    {",first,old_first):]
    assert object_hash(b"blob",restored)==items[index_name]
    report=dict(baseline=BASE,gameTree=tree,tracked=len(items),trackedUnchanged=len(items)-len(changed),
                changed=sorted(changed),allowedNew=len(extra),protectedCounts=group_counts,storyReversePatch=True,
                indexAppendOnly=True,buildMatchesCheckpoint=len(entries),acceptedFilmPayloads=len(mp4s),
                payloadBytes=sum(v["bytes"] for v in entries.values()),acceptedInputs=accepted_inputs(),
                exceptionSha256=exception_hash,sharedRuntimeSha256=sha256_file(ROOT/"game/audio/runtime.mjs"))
    (HERE/"integrity.json").write_text(json.dumps(report,indent=2)+"\n",encoding="utf8")
    print("tracked",len(items),"changed",len(changed),"checkpoint",len(entries),"films",len(mp4s))
