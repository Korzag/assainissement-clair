"""Extract only the 80 expected WebP illustrations from the committed ZIP."""
from pathlib import Path
from zipfile import ZipFile
import json
import re
import sys
import hashlib

ROOT = Path(__file__).resolve().parent
ARCHIVE = ROOT / "public/assets/ARTHESYA_illustrations_site.zip"
OUT = ROOT / "public/assets/illustrations"
PREFIX = "public/assets/illustrations/"
world = json.loads((ROOT / "donnees/univers.json").read_text(encoding="utf-8"))
expected = {"carte-monde.webp", "carte-baronnies.webp"}
for g in world["geography"]:
    expected.update(g.get("gallery", []))
if not ARCHIVE.exists():
    if all((OUT / path).is_file() for path in expected):
        print("Illustrations already installed.")
        sys.exit(0)
    raise SystemExit("Missing archive and illustrations")
with ZipFile(ARCHIVE) as z:
    bad = z.testzip()
    if bad:
        raise SystemExit("Invalid ZIP checksum: " + bad)
    validated = {}
    for rel in sorted(expected):
        if not re.fullmatch(r"(?:lieux/)?[a-z0-9-]+\.webp", rel):
            raise SystemExit("Unsafe path: " + rel)
        info = z.getinfo(PREFIX + rel)
        if info.file_size > 8 * 1024 * 1024:
            raise SystemExit("Image too large: " + rel)
        content = z.read(info)
        if content[:4] != b"RIFF" or content[8:12] != b"WEBP":
            raise SystemExit("Not a WebP image: " + rel)
        validated[rel] = content
    for rel, content in validated.items():
        dest = OUT / rel
        dest.parent.mkdir(parents=True, exist_ok=True)
        if not dest.exists() or dest.read_bytes() != content:
            dest.write_bytes(content)
print(f"Installed {len(validated)} original illustrations.")
