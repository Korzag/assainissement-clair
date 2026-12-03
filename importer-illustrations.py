"""Verify and install the original and V5 WebP illustrations."""
from pathlib import Path
from zipfile import ZipFile
import json
import re

ROOT = Path(__file__).resolve().parent
OUT = ROOT / "public/assets/illustrations"
PREFIX = "public/assets/illustrations/"
world = json.loads((ROOT / "donnees/univers.json").read_text(encoding="utf-8"))
expected = {"carte-monde.webp", "carte-baronnies.webp"}
for g in world["geography"]:
    expected.update(g.get("gallery", []))
system = world["classSystem"]
for c in world["classes"] + system["complementaryClasses"] + system["advancedClasses"]:
    if c.get("illustration"):
        assert c["illustration"].startswith("/assets/illustrations/")
        expected.add(c["illustration"].removeprefix("/assets/illustrations/"))
# Full-size portraits are optional until their archive is committed.
people_file = ROOT / "donnees/personnages-illustres.json"
optional = set()
if people_file.is_file():
    optional.update(p["portrait"] for p in json.loads(people_file.read_text(encoding="utf-8")))
allowed = expected | optional
safe = re.compile(r"(?:(?:classes|scenes|details|lieux|pnj)/)?[a-z0-9-]+\.webp")
assert all(safe.fullmatch(rel) for rel in allowed), "Unsafe path"
archives = [ROOT / "public/assets/ARTHESYA_illustrations_site.zip"] + sorted((ROOT / "public/assets/illustrations-v5").glob("*.zip"))
validated = {}
for path in archives:
    if not path.is_file():
        continue
    with ZipFile(path) as z:
        bad = z.testzip()
        if bad:
            raise SystemExit("Invalid ZIP checksum: " + bad)
        for info in z.infolist():
            if not info.filename.startswith(PREFIX):
                continue
            rel = info.filename.removeprefix(PREFIX)
            if rel not in allowed:
                continue
            if info.file_size > 8 * 1024 * 1024:
                raise SystemExit("Image too large: " + rel)
            data = z.read(info)
            if data[:4] != b"RIFF" or data[8:12] != b"WEBP":
                raise SystemExit("Not a WebP image: " + rel)
            validated[rel] = data
for rel in expected:
    if rel not in validated:
        p = OUT / rel
        if not p.is_file():
            raise SystemExit("Missing image: " + rel)
        data = p.read_bytes()
        if data[:4] != b"RIFF" or data[8:12] != b"WEBP":
            raise SystemExit("Invalid existing image: " + rel)
        validated[rel] = data
for rel, data in validated.items():
    p = OUT / rel
    p.parent.mkdir(parents=True, exist_ok=True)
    if not p.exists() or p.read_bytes() != data:
        p.write_bytes(data)
print(f"{len(validated)} illustrations referenced by the site verified and installed.")
