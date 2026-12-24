#!/usr/bin/env python3
"""Record the spoken guidance of /yoga/ into assets/audio/yoga/.

Run it again after changing a sentence of `EN` in assets/js/yoga.js.

Needs ffmpeg, `pip install kokoro-onnx` (Python 3.11-3.13) and two files from
https://github.com/thewh1teagle/kokoro-onnx/releases/tag/model-files-v1.0
Usage: python scripts/yoga_voice.py <folder with kokoro-v1.0.onnx and voices-v1.0.bin> [clip ...]
Without clip names it records all except ONCE, which may hold a hand-made ending.
The voice is "Nicole" of Kokoro-82M (Apache 2.0).
"""
import json
import os
import re
import subprocess
import sys

import numpy as np
from kokoro_onnx import Kokoro

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "assets", "audio", "yoga")
VOICE, SPEED, PAUSE = "af_nicole", 0.9, 0.55  # seconds between sentences
ONCE = {"duzbebek-end": "You are doing so beautifully."}


def sentences():
    """File name -> text. Poses: name, -how, and -1 / -2 for the two sides."""
    source = open(os.path.join(ROOT, "assets", "js", "yoga.js"), encoding="utf-8").read()
    block = re.search(r"var EN = \{(.*?)\n  \};", source, re.S).group(1)
    clips = {"last": "Last pose.", "switch": "Switch sides.", "done": "All done. Well done."}
    for pose, value in re.findall(r"^\s+(\w+): (\[.*\]),?$", block, re.M):
        name, how, *sides = json.loads(value)
        clips[pose] = name + "."
        clips[pose + "-how"] = how
        for i, side in enumerate(sides[0].split("|") if sides else []):
            clips[f"{pose}-{i + 1}"] = side + "."
    return clips


def trim(x, rate):
    """Cut the silence around a sentence, keep a little air."""
    loud = np.flatnonzero(np.abs(x) > 0.01)
    return x[max(0, loud[0] - int(0.04 * rate)): loud[-1] + int(0.12 * rate)]


def main():
    model = sys.argv[1]
    kokoro = Kokoro(os.path.join(model, "kokoro-v1.0.onnx"), os.path.join(model, "voices-v1.0.bin"))
    os.makedirs(OUT, exist_ok=True)
    wanted = sys.argv[2:]
    clips = {k: v for k, v in {**sentences(), **ONCE}.items() if (k in wanted if wanted else k not in ONCE)}
    for name, text in clips.items():
        parts = []
        for line in re.findall(r"[^.]+\.", text):
            x, rate = kokoro.create(line.strip(), voice=VOICE, speed=SPEED, lang="en-us")
            parts += [trim(x, rate), np.zeros(int(PAUSE * rate), dtype=np.float32)]
        x = np.concatenate(parts[:-1])
        # The same loudness for every clip, measured on the voice itself
        voiced = x[np.abs(x) > 0.02]
        x = x * min(0.13 / np.sqrt(np.mean(voiced ** 2)), 0.9 / np.abs(x).max())
        subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-f", "f32le", "-ar", str(rate), "-ac", "1", "-i", "-",
                        "-codec:a", "libmp3lame", "-b:a", "48k", os.path.join(OUT, name + ".mp3")],
                       input=x.astype(np.float32).tobytes(), check=True)
        print(f"{name:16} {len(x) / rate:5.1f} s  peak {np.abs(x).max():.2f}  {text}")


if __name__ == "__main__":
    main()
