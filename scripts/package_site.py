"""Create a provider-neutral static website deployment directory."""

from __future__ import annotations

import argparse
from pathlib import Path
import shutil


ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT
DEFAULT_OUTPUT = ROOT / "dist" / "marketing-site"
FILES = ("index.html", "404.html", "robots.txt", "sitemap.xml", "_headers")
DIRECTORIES = ("assets", "documents", ".well-known")


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--output", type=Path, default=DEFAULT_OUTPUT)
    args = parser.parse_args()
    output = args.output.resolve()
    root = ROOT.resolve()
    if root not in output.parents:
        raise SystemExit("Output directory must remain inside the repository.")
    if output.exists():
        shutil.rmtree(output)
    output.mkdir(parents=True)
    for name in FILES:
        shutil.copy2(SOURCE / name, output / name)
    for name in DIRECTORIES:
        shutil.copytree(SOURCE / name, output / name)
    print(output)


if __name__ == "__main__":
    main()
