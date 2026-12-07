import hashlib
import json
import sys
import zipfile
import zlib
from pathlib import Path

tag = sys.argv[1]
if tag != "v0.3.1":
    raise ValueError("Expected v0.3.1")
root = Path(__file__).resolve().parents[2]
release = root / "release" / tag
windows = release / "windows"
archive = release / f"XETOPIA-{tag}-Windows.zip"
expected = sorted(p.relative_to(windows).as_posix() for p in windows.rglob("*") if p.is_file())
rows = []
with zipfile.ZipFile(archive) as bundle:
    assert bundle.namelist() == expected
    for entry in bundle.infolist():
        crc = 0
        digest = hashlib.sha256()
        with bundle.open(entry) as src, (windows / entry.filename).open("rb") as ref:
            while data := src.read(1024 * 1024):
                assert data == ref.read(len(data)), entry.filename
                crc = zlib.crc32(data, crc)
                digest.update(data)
            assert not ref.read(1)
        assert crc == entry.CRC
        rows.append(dict(path=entry.filename, bytes=entry.file_size, crc32=f"{crc:08x}", sha256=digest.hexdigest()))
report = dict(entries=rows, files=len(rows), crcAndBytesMatch=True,
              zipSha256=hashlib.sha256(archive.read_bytes()).hexdigest())
(root / "docs/evidence/I-09/zip-list.json").write_text(json.dumps(report, ensure_ascii=False, indent=2)+"\n", encoding="utf-8")
print(f"CRC and bytes matched for {len(rows)} ZIP entries.")
