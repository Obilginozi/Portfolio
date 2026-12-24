#!/usr/bin/env python3
"""Makes the texts of the web version of Dieter Clock from those of the iPhone app.

Reads <app>/DieterClock/*.lproj/Localizable.strings and scripts/dieter_web_strings.json
(texts only the web version has) and writes, for every language, the texts that
assets/js/dieter.js uses to DieterClock/i18n/<language>.json. Also writes
assets/js/dieter-names.js: the built-in preset names in all languages, so a backup made in
another language is understood.

Usage: python3 scripts/dieter_i18n.py ../dieterclock_ios
"""
import json
import os
import re
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
source = os.path.join(sys.argv[1], "DieterClock")
code = open(os.path.join(ROOT, "assets", "js", "dieter.js"), encoding="utf-8").read()
extra = json.load(open(os.path.join(ROOT, "scripts", "dieter_web_strings.json"), encoding="utf-8"))
pair = re.compile(r'^\s*"((?:[^"\\]|\\.)+)"\s*=\s*"((?:[^"\\]|\\.)*)"\s*;', re.M)

app = {}
for folder in sorted(os.listdir(source)):
    if folder.endswith(".lproj"):
        text = open(os.path.join(source, folder, "Localizable.strings"), encoding="utf-8").read()
        app[folder[:-6]] = {k: v.replace('\\"', '"').replace("\\n", "\n") for k, v in pair.findall(text)}

# A key is used when it stands in the code in quotes, or is put together from these parts.
prefixes = ("principle_", "pomodoro_principle_", "analog_clock_onboarding_", "timer_onboarding_", "notification_pomodoro_", "clock_face_")
keys = [k for k in {**app["en"], **extra} if f'"{k}"' in code or (k.startswith(prefixes) and k.endswith(("_title", "_subtitle", "_description", "_body", "_analog", "_flip")))]
missing = {k for k in re.findall(r"\bt\(\"([a-z0-9_]+)\"", code) if not k.endswith("_")} - set(keys)
if missing:
    sys.exit("No text for: " + ", ".join(sorted(missing)))

os.makedirs(os.path.join(ROOT, "DieterClock", "i18n"), exist_ok=True)
for lang, texts in app.items():
    out = {}
    for key in sorted(keys):
        value = extra[key].get(lang) if key in extra else texts.get(key)
        if value is None:
            print(f"{lang}: {key} is not translated")
            value = app["en"].get(key) or extra[key]["en"]
        out[key] = value
    with open(os.path.join(ROOT, "DieterClock", "i18n", lang + ".json"), "w", encoding="utf-8") as file:
        json.dump(out, file, ensure_ascii=False, indent=0)
        file.write("\n")

names = {key: sorted({key} | {texts[key].lower() for texts in app.values() if key in texts}) for key in ("default", "custom")}
with open(os.path.join(ROOT, "assets", "js", "dieter-names.js"), "w", encoding="utf-8") as file:
    file.write("/* Made by scripts/dieter_i18n.py: the built-in presets in every language. */\n")
    file.write("window.DIETER_NAMES = " + json.dumps(names, ensure_ascii=False) + ";\n")
print(f"{len(app)} languages, {len(keys)} texts")
