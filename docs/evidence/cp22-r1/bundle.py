import hashlib
import json
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[2]
BUILD = HERE / "build"
CP = ROOT / "game/checkpoints/cp22-r1"


def sha(path):
    with path.open("rb") as source:
        return hashlib.file_digest(source,"sha256").hexdigest()


def files(base, skip=()):
    return {p.relative_to(base).as_posix(): {"bytes":p.stat().st_size,"sha256":sha(p)}
            for p in base.rglob("*") if p.is_file() and p.name not in skip}


def main():
    build = files(BUILD)
    copy = files(CP, ["checkpoint.json"])
    manifest = json.loads((CP / "checkpoint.json").read_text(encoding="utf-8"))
    assert manifest["id"] == "cp22-r1"
    assert build == copy == {e["path"]: {"bytes":e["bytes"], "sha256":e["sha256"]} for e in manifest["files"]}
    provenance = json.loads((ROOT / "game/media/film/v5cel/provenance.json").read_text(encoding="utf-8"))
    embedded = {p:v for p,v in build.items() if p.endswith(".mp4")}
    assert len(embedded) == len(provenance["films"]) == 25
    for film in provenance["films"]:
        copies = [p for p in embedded if Path(p).name.startswith(film["id"]+"-")]
        assert len(copies) == 1 and embedded[copies[0]]["sha256"] == film["sha256"] == sha(ROOT / film["path"])
        assert all(sha(ROOT / src["path"]) == src["sha256"] for src in film["sources"])
    assert sha(ROOT / provenance["films"][0]["approvedMix"]["path"]) == provenance["approvedMixSHA256"]
    assert sum(c["bytes"] for c in embedded.values()) == provenance["totalBytes"]
    assert [c["id"] for c in json.loads((CP.parent/"index.json").read_text(encoding="utf-8-sig"))["checkpoints"]].count("cp22-r1") == 1
    report = {"id":manifest["id"],"payloadFiles":len(build),"payloadBytes":sum(v["bytes"] for v in build.values()),
              "films":len(embedded),"filmBytes":provenance["totalBytes"],"buildMatchesManifestAndCopy":True,
              "sourceDigestsRechecked":True,"files":build}
    (HERE/"bundle.json").write_text(json.dumps(report,indent=2)+"\n",encoding="utf-8")
    print({k:v for k,v in report.items() if k!="files"})


if __name__ == "__main__":
    main()
