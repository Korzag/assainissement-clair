"""Point d’entrée de construction conservé pour Cloudflare Pages."""
from pathlib import Path
import subprocess

subprocess.run(["node", str(Path(__file__).with_name("construire.mjs"))], check=True)
