#!/usr/bin/env python3
"""Sanity checks to run before pushing: no network needed.

- every JSON file parses and the portfolio data has the expected shape;
- every local file referenced from HTML, CSS, JSON and manifests exists;
- every devicon class used in the data has a glyph in assets/css/devicon.css.

Usage: python3 scripts/check_site.py   (exit code 1 on problems)
"""
import json
import os
import re
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
problems = []


def rel(path):
    return os.path.relpath(path, ROOT)


def files(*exts):
    for base, dirs, names in os.walk(ROOT):
        dirs[:] = [d for d in dirs if not d.startswith(".") and d != "node_modules"]
        for name in names:
            if name.endswith(exts):
                yield os.path.join(base, name)


# 1. JSON
for path in files(".json"):
    try:
        json.load(open(path, encoding="utf-8"))
    except ValueError as err:
        problems.append(f"{rel(path)}: invalid JSON ({err})")

data_dir = os.path.join(ROOT, "Developer", "data")
profile = json.load(open(os.path.join(data_dir, "profile.json"), encoding="utf-8"))
for key in ("name", "photo", "social", "skills"):
    if key not in profile:
        problems.append(f"profile.json: missing '{key}'")
for lang in ("en", "tr"):
    content = json.load(open(os.path.join(data_dir, lang + ".json"), encoding="utf-8"))
    for key in ("hero", "sections", "about", "projects", "certificates", "experience"):
        if key not in content:
            problems.append(f"{lang}.json: missing '{key}'")
    for kind in ("projects", "certificates"):
        for item in content.get(kind, []):
            for key in ("title", "date", "images"):
                if not item.get(key):
                    problems.append(f"{lang}.json: {kind} item without '{key}': {item.get('title')}")

# 2. Local references (absolute "/..." paths, and relative url(...) in CSS)
ref = re.compile(r'(?:src|href|content)="(/[^"#?]*)|"(?:image|photo|svg|src|url)":\s*"(/[^"]+)"|"(/Developer/assets/[^"]+)"|url\("?(\.\./[^")]+|/[^")]+)"?\)')
for path in files(".html", ".css", ".json", ".js"):
    text = open(path, encoding="utf-8", errors="ignore").read()
    for match in ref.finditer(text):
        target = next(g for g in match.groups() if g)
        if target.startswith("//"):
            continue
        if target.startswith("/"):
            full = os.path.join(ROOT, target.lstrip("/"))
        else:
            full = os.path.normpath(os.path.join(os.path.dirname(path), target))
        if target.endswith("/"):
            full = os.path.join(full, "index.html")
        if not os.path.exists(full):
            problems.append(f"{rel(path)}: missing {target}")

# 3. Devicon glyphs
css = open(os.path.join(ROOT, "assets", "css", "devicon.css"), encoding="utf-8").read()
defined = set(re.findall(r"\.(devicon-[a-z0-9-]+)::before", css))
for path in files(".json", ".html"):
    for name in set(re.findall(r"devicon-[a-z0-9]+-[a-z0-9-]+", open(path, encoding="utf-8").read())):
        if name not in defined:
            problems.append(f"{rel(path)}: {name} has no glyph (run scripts/build_devicon.py)")

if problems:
    print("\n".join(sorted(set(problems))))
    sys.exit(1)
print("OK: data, references and icons look good.")
