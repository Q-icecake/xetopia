"""A-12 준비 산출물의 프레임, 자산, 문자, 출력 폭을 읽기 전용으로 대조한다."""
import hashlib
import json
import math
import re
import struct
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[2]
AUDIO = ROOT / "video/public/audio/game-20261112"


def load(path):
    return json.loads(path.read_text(encoding="utf-8-sig"))


def sha(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def verify():
    story_path = ROOT / "docs/planning/XETOPIA_STORY_V5.json"
    story = load(story_path)
    cue = load(HERE / "cue-sheet.json")
    tts = load(HERE / "tts-fit.json")
    sfx = load(HERE / "sfx-gaps.json")
    bgm = load(HERE / "bgm-analysis.json")
    mix = load(HERE / "mix-targets.json")
    sources = load(AUDIO / "DOWNLOAD_MANIFEST.json")["files"]
    processed = load(AUDIO / "processed/PROCESSED_MANIFEST.json")["outputs"]
    game = load(ROOT / "game/audio/assets.json")["assets"]
    asset_ids = {row["id"] for row in sources}
    gap_rows = {g["id"]: g for g in sfx["gaps"]}
    inventory_ids = {v["id"] for v in sfx["heldInventory"]}
    assert inventory_ids == {i for i in asset_ids if i.startswith("S")}
    measured = {t["id"]: t for t in bgm["tracks"]}
    assert {x["slot"] for x in mix["mapLevels"]} == {f"M{i:02}" for i in range(1, 8)}
    assert set(measured) == {x["track"] for x in mix["mapLevels"]}
    assert cue["fps"] == story["fps"] == 30 and cue["sourceSHA256"] == sha(story_path)
    assert len(cue["scenes"]) == len(story["scenes"]) == 25
    expected_lines, events, missing, cuts, frames, used_ids = [], set(), {}, 0, 0, set()
    html = (HERE / "cue-sheet.html").read_text(encoding="utf-8")
    assert not re.search(r'<(?:script|link|iframe|audio|img)\b[^>]*(?:src|href)=["\'](?:https?:)?//', html, re.I)
    for original, film in zip(story["scenes"], cue["scenes"], strict=True):
        sid = film["sceneId"]
        assert sid == original["sceneId"] and film["frames"] == original["frames"]
        assert f'<article id="{sid}"' in html
        pos = 0
        for p in film["clips"]:
            tr = p["trackId"]
            assert tr in measured and p["file"] == game[tr]["formats"]["ogg"]["processedPath"]
            duration = next(m["decodedSeconds"] for m in measured[tr]["processedMeasurements"]
                            if m["format"] == "ogg" and m["gameCopy"])
            length = p["endExclusive"] - p["startFrame"]
            assert 0 <= p["startFrame"] < p["endExclusive"] <= film["frames"]
            assert 0 <= p["sourceStartSeconds"] <= duration - length / 30 + .0001
        for ref, cut in zip(original["cuts"], film["cuts"], strict=True):
            cid = cut["cutId"]
            assert ref["cutId"] == cid and cut["sceneId"] == sid
            assert cut["startFrame"] == pos and cut["visualAction"] == ref["visualAction"]
            pos += ref["frames"]
            assert pos == cut["endExclusive"] and ref["frames"] == cut["frames"]
            assert ref["durationSec"] * 30 == cut["frames"] and f'id="{cid}"' in html
            expected_lines.extend((cid, i, l["speaker"], l["style"], l["text"]) for i, l in enumerate(ref["lines"]))
            used_ids.update(m["trackId"] for m in cut["music"])
            used_ids.update(a["assetId"] for a in cut["ambience"])
            for event in cut["events"]:
                eid = event["eventId"]
                assert eid not in events and cut["startFrame"] <= event["frame"] < pos
                assert event["frame"] == cut["startFrame"] + event["localFrame"]
                events.add(eid)
                if event["assetId"] is None:
                    assert event["gapId"] in gap_rows and event["availability"] == "없음"
                    missing[eid] = event["gapId"]
                else:
                    assert event["assetId"] in inventory_ids and event["gapId"] is None
                    used_ids.add(event["assetId"])
            cuts += 1
        assert pos == film["frames"]
        frames += pos
    assert not (used_ids - asset_ids)
    reverse = {e["eventId"]: g["id"] for g in gap_rows.values() for e in g["events"]}
    assert reverse == missing
    by_scene = {scene["sceneId"]: scene for scene in cue["scenes"]}
    opening = by_scene["V00"]
    handoff = cue["handoffs"][0]
    tail = opening["clips"][0]
    assert tail["startFrame"] == opening["cuts"][11]["startFrame"]
    assert all(not c["music"] for c in opening["cuts"][:11])
    assert tail["trackId"] == "B09" and tail["fadeOutFrames"] == 0
    tail_seconds = (tail["endExclusive"] - tail["startFrame"]) / 30
    assert abs(tail["sourceStartSeconds"] + tail_seconds - handoff["lastFilmBoundarySeconds"]) < .00001
    assert handoff["gameStartOffsetSeconds"] == 0
    for sid, ids in (("V05", ["B09", "B06"]), ("V10", ["B06", "B02"]), ("V15", ["B02", "B04"])):
        left, right = by_scene[sid]["clips"]
        assert [left["trackId"], right["trackId"]] == ids
        assert left["endExclusive"] - right["startFrame"] == left["fadeOutFrames"] == right["fadeInFrames"] == 24
    lead = by_scene["V19"]["clips"][-1]
    first, repeat = by_scene["V20"]["clips"]
    assert lead["trackId"] == first["trackId"] == repeat["trackId"] == "B15"
    assert lead["startFrame"] == by_scene["V19"]["cuts"][-1]["startFrame"]
    assert (lead["endExclusive"] - lead["startFrame"]) / 30 == first["sourceStartSeconds"]
    assert first["endExclusive"] - repeat["startFrame"] == 2
    candidates = []
    for group in gap_rows.values():
        assert 2 <= len(group["candidates"]) <= 3
        for c in group["candidates"]:
            assert c["license"] == "CC0-1.0" and c["durationMs"] > 0 and c["downloaded"] is False
            assert c["title"] and c["author"] and c["sourcePage"].startswith("https://sfxmint.com/sounds/")
            assert ".mp3" in c["previewMP3"] and ".wav" in c["originalWAV"]
            candidates.append(c["id"])
    assert len(set(candidates)) == len(candidates)
    actual_lines = [(l["cutId"], l["lineIndex"], l["speaker"], l["style"], l["text"]) for l in tts["lines"]]
    assert actual_lines == expected_lines
    page_count = {"V-03b": 0, "V-02b": 0}
    for l in tts["lines"]:
        sub = l["subtitle"]
        assert " ".join(sub["pages"]) == l["text"]
        assert sub["tailFrames"] == l["cutFrames"] - 1 - sub["lastGlyphFrame"] >= 45
        if len(sub["pages"]) == 2:
            page_count[sub["source"][:5]] += 1
        spoken = l["text"]
        for src, dst in tts["method"]["pronunciation"].items():
            spoken = spoken.replace(src, dst)
        n = len(re.findall("[가-힣]", spoken))
        assert n == l["spokenSyllables"]
        pauses = len(re.findall(r"[.!?]+(?=\s*\S)", spoken))
        for r, fit in l["rates"].items():
            duration = n / float(r) + .3 * pauses
            assert abs(fit["readSeconds"] - duration) < .00006
            assert fit["neededFrames"] == math.ceil(duration * 30 - 1e-8)
            assert fit["overflow"] == (duration > l["cutSeconds"] + 1e-9)
    assert page_count == {"V-02b": 5, "V-03b": 12}
    for row in sources:
        assert sha(AUDIO / row["path"]) == row["sha256"]
    for row in processed:
        assert sha(ROOT / row["output"]["path"]) == row["output"]["sha256"]
    for tr in measured.values():
        for m in tr["originalMeasurements"] + tr["processedMeasurements"]:
            assert sha(ROOT / m["path"]) == m["sha256"]
    screens = {}
    for width in (380, 1280):
        with (HERE / f"cue-sheet-{width}.png").open("rb") as f:
            h = f.read(24)
        assert h[:8] == b"\x89PNG\r\n\x1a\n"
        w, height = struct.unpack(">II", h[16:24])
        assert w == width and height > 700
        screens[w] = height
    return {"scenes": len(cue["scenes"]), "cuts": cuts, "frames": frames, "lines": len(actual_lines),
            "events": len(events), "heldEvents": len(events)-len(missing), "gapEvents": len(missing),
            "gapTypes": len(gap_rows), "unknownAssetIds": len(used_ids-asset_ids), "CC0Candidates": len(candidates),
            "ineligibleLicenses": 0, "originalTextMismatches": 0, "subtitleTwoPages": page_count,
            "overflowByRate": {r: sum(l["rates"][r]["overflow"] for l in tts["lines"]) for r in ("5.5","6.5","7.5")},
            "sourceManifestFiles": len(sources), "processedEncodings": len(processed), "screenshotHeights": screens}


if __name__ == "__main__":
    print(json.dumps(verify(), ensure_ascii=False, indent=2))
