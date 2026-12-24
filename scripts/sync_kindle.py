#!/usr/bin/env python3
"""Copies the three Kindle games into kindle/<game>/.

The games live in their own repositories (kindle-sudoku, kindle-farkle, kindle-hangman). Change
them there, never here, then run this with the folder that holds the three checkouts:

    python3 scripts/sync_kindle.py ../

Only the files a player needs are copied. The title, description and link preview for this site
are added to each index.html on the way; the rest of the file stays as it is.
"""
import os
import shutil
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SITE = "https://oguzhanbilgin.com"

GAMES = {
    "sudoku": (
        ["index.html", "sw.js"], "Sudoku",
        "Sudoku for the Kindle browser. Six levels, one solution per puzzle, works in airplane mode.",
    ),
    "farkle": (
        ["index.html", "farkle.js", "i18n.js", "sw.js"], "Farkle",
        "The dice game Farkle for the Kindle browser. One to four players, works in airplane mode.",
    ),
    "hangman": (
        ["index.html", "sw.js"], "Hangman",
        "Hangman for the Kindle browser. One types a word, the others guess. Works in airplane mode.",
    ),
}

HEAD = """<title>{title}</title>
<meta name="description" content="{text}">
<meta name="author" content="Oğuzhan Alfred Bilgin">
<link rel="canonical" href="{site}/kindle/{game}/">
<link rel="icon" href="/favicon.ico">
<meta property="og:type" content="website">
<meta property="og:title" content="{title} for Kindle">
<meta property="og:description" content="{text}">
<meta property="og:url" content="{site}/kindle/{game}/">
<meta property="og:image" content="{site}/kindle/images/share-{game}.png">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:creator" content="@Obilginozi">"""


def main():
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    for game, (names, title, text) in GAMES.items():
        source = os.path.join(sys.argv[1], "kindle-" + game)
        target = os.path.join(ROOT, "kindle", game)
        os.makedirs(target, exist_ok=True)
        for name in names:
            shutil.copyfile(os.path.join(source, name), os.path.join(target, name))
        page = os.path.join(target, "index.html")
        with open(page, encoding="utf-8") as file:
            html = file.read()
        start, end = html.index("<title>"), html.index("</title>") + len("</title>")
        head = HEAD.format(title=title, text=text, site=SITE, game=game)
        with open(page, "w", encoding="utf-8") as file:
            file.write(html[:start] + head + html[end:])
        print("kindle/" + game)


if __name__ == "__main__":
    main()
