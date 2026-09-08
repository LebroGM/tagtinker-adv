#!/usr/bin/env python3
# SPDX-License-Identifier: GPL-3.0-only
"""Copy the browser application to the GitHub Pages directory."""
from pathlib import Path
import argparse
import shutil

root = Path(__file__).resolve().parent.parent
parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('--check', action='store_true', help='Fail when published assets differ from web/')
args = parser.parse_args()
for relative in ('index.html', 'app.js', 'vendor/zxing.min.js', 'vendor/ZXING-LICENSE'):
    source = root / 'web' / relative
    destination = root / 'docs' / relative
    if args.check:
        if not destination.exists() or source.read_bytes() != destination.read_bytes():
            raise SystemExit(f'Outdated web asset: {destination.relative_to(root)}')
    else:
        destination.parent.mkdir(parents=True, exist_ok=True)
        shutil.copyfile(source, destination)
