#!/usr/bin/env python3
"""Rebuild assets/css/devicon.css and assets/fonts/devicon.woff2 with only the
devicon classes used in Developer/data/*.json.

Needs npm (to download devicon) and fonttools + brotli:
    pip install fonttools brotli
Usage: python3 scripts/build_devicon.py
"""
import glob
import json
import os
import re
import subprocess
import sys
import tarfile
import tempfile

VERSION = "2.17.0"
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

used = set()
for path in glob.glob(os.path.join(ROOT, "Developer", "data", "*.json")):
    used |= set(re.findall(r"devicon-[a-z0-9]+-[a-z0-9-]+", open(path, encoding="utf-8").read()))

with tempfile.TemporaryDirectory() as tmp:
    subprocess.run(["npm", "pack", f"devicon@{VERSION}", "--silent"], cwd=tmp, check=True, stdout=subprocess.DEVNULL)
    with tarfile.open(os.path.join(tmp, f"devicon-{VERSION}.tgz")) as tar:
        tar.extractall(tmp, members=[m for m in tar.getmembers() if m.name in ("package/devicon.min.css", "package/fonts/devicon.woff")])
    source_css = open(os.path.join(tmp, "package", "devicon.min.css"), encoding="utf-8").read()

    glyphs = {}
    for selectors, content in re.findall(r'([^{}]+)\{content:"([^"]+)"\}', source_css):
        for selector in selectors.split(","):
            match = re.match(r"\s*\.(devicon-[a-z0-9-]+):before\s*$", selector)
            if match:
                glyphs[match.group(1)] = content
    missing = sorted(used - set(glyphs))
    if missing:
        sys.exit("Unknown devicon classes: " + ", ".join(missing))

    rules = "\n".join(f'.{name}::before {{ content: "{glyphs[name]}"; }}' for name in sorted(used))
    unicodes = ",".join(sorted({"U+%04X" % ord(glyphs[name]) for name in used}))
    subprocess.run([sys.executable, "-m", "fontTools.subset", os.path.join(tmp, "package", "fonts", "devicon.woff"),
                    f"--unicodes={unicodes}", "--flavor=woff2", "--no-hinting", "--layout-features=",
                    "--output-file=" + os.path.join(ROOT, "assets", "fonts", "devicon.woff2")], check=True)

css_path = os.path.join(ROOT, "assets", "css", "devicon.css")
header = open(css_path, encoding="utf-8").read().split("\n.devicon-")[0].rstrip()
open(css_path, "w", encoding="utf-8").write(header + "\n\n" + rules + "\n")
print(f"devicon: {len(used)} icons written")
