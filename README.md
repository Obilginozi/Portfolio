# oguzhanbilgin.com

Personal website of Oğuzhan Alfred Bilgin — a developer portfolio, two artist pages, a workout log, three games for the Kindle browser and the web version of Dieter Clock.

It is a plain static site: HTML, CSS and a little vanilla JavaScript. There is no framework, no build step and no third-party runtime dependency — fonts and icons are served from this repository. GitHub Pages publishes the `gh-pages` branch as-is to [oguzhanbilgin.com](https://oguzhanbilgin.com).

## Pages

| URL | File |
|-----|------|
| `/` | `index.html` — landing page (“I'm not a robot”) |
| `/engineer/` | `engineer/index.html` — portfolio, rendered from `engineer/data/*.json` |
| `/IvyMontgomery/` | `IvyMontgomery/index.html` — artist page |
| `/AtletikBezelye/` | `AtletikBezelye/index.html` — artist page |
| `/gym/` | `gym/index.html` — personal workout log in Turkish, designed like an iOS app (not indexed, not linked from the other pages) |
| `/yoga/` | `yoga/index.html` — timed yoga programme for beginners in Turkish, same design as `/gym/` (not indexed, not linked from the other pages) |
| `/kindle/` | `kindle/index.html` — the Kindle games, in English and Turkish |
| `/kindle/sudoku/`, `/kindle/farkle/`, `/kindle/hangman/` | copies of the game repositories, each playable offline from a bookmark |
| `/DieterClock/` | `DieterClock/index.html` — Dieter Clock for the web: clock, focus timer, countdown, stopwatch, habits |
| `/DieterClock/Privacy_Policy/` | `DieterClock/Privacy_Policy/index.html` |
| `/Clubfania/Privacy_Policy/` | `Clubfania/Privacy_Policy/index.html` — privacy policy of the game at [clubfania.com](https://clubfania.com), in Turkish at `tr/`. The app links here, so keep the addresses |

Holding the blank “O” key of the keyboard on `/` (or O on a real keyboard) for a moment opens a list of the pages (all but the privacy policy, which Dieter Clock links to). The list is in `assets/js/intro.js`, encoded so the addresses are not readable in the source; its first lines say how to change it. Add new pages there.

`Developer/index.html` (the old address of the portfolio), `DieterClock/Privacy_Policy.html` and `404.html` redirect old or mistyped addresses (for example `/developer`) to these pages.

`service-worker.js` (at the root and in `Developer/`, `IvyMontgomery/`, `AtletikBezelye/`) is a kill switch: older versions of the site installed a service worker that kept serving cached pages. These files remove it from visitors' browsers. Keep them.

The games and Dieter Clock each have their own `sw.js`, which only covers their own folder and makes them work offline. All of them share one origin, so each one may only delete caches that start with its own prefix.

## Project structure

```
├── index.html, 404.html, favicon.ico, CNAME, robots.txt, sitemap.xml
├── assets/                    shared by all pages
│   ├── css/                   fonts.css, devicon.css, intro.css, music.css, privacy.css, kindle.css, dieter.css, gym.css (also used by /yoga/), yoga.css
│   ├── js/                    intro.js (hidden page list of the landing page), music.js (scroll scenes of the artist pages), fire.js (burning lyric line), gym.js (workout program, log and mat timer), gym-moves.js (exercise animations), yoga.js (yoga programme and guided timer), yoga-moves.js (yoga poses), yoga-info.js (muscle map, pose info, flexibility guide with sources), kindle.js (language of /kindle/), dieter.js (screens of Dieter Clock), dieter-logic.js (its rules: timers, streaks, backup), dieter-names.js (generated names), dieter-tick.js (keeps timers on time in a background tab)
│   ├── audio/yoga/            recorded guidance of /yoga/ (made with scripts/yoga_voice.py)
│   ├── fonts/                 self-hosted variable fonts + devicon subset (OFL / MIT)
│   └── images/                landing page images, music icon sprite
├── engineer/
│   ├── index.html
│   ├── data/
│   │   ├── profile.json       name, photo, social links, skills (shared by both languages)
│   │   ├── en.json            English: hero, about, projects, certificates, experience
│   │   └── tr.json            Turkish: same shape as en.json
│   └── assets/                portfolio.css, portfolio.js, icons.js, images
├── Developer/                 redirect to engineer/ and the kill switch
├── IvyMontgomery/, AtletikBezelye/   page + manifest + images (styles in assets/css/music.css, scroll scenes in assets/js/music.js)
├── gym/                       page + manifest + icon (style in assets/css/gym.css, program and logic in assets/js/gym.js)
├── yoga/                      page + manifest + icon (logic in assets/js/yoga.js)
├── kindle/                    list of the games, their screenshots and one folder per game (made with scripts/sync_kindle.py)
├── DieterClock/               web app: page, manifest, sw.js, icons, texts in 14 languages (i18n/); privacy policy
├── Clubfania/Privacy_Policy/  privacy policy of Clubfania, English and Turkish
└── scripts/                   local tools (not used by the site)
```

## Editing content

- **Portfolio text, projects, certificates, experience:** edit `engineer/data/en.json` and `engineer/data/tr.json`. Keep both files in the same shape. Images go in `engineer/assets/images/` (WebP is preferred) and are referenced with absolute paths such as `/engineer/assets/images/example.webp`.
- **Skills and social links:** `engineer/data/profile.json`. A skill uses one of `icon` (a [devicon](https://devicon.dev) class), `svg` (a monochrome SVG) or `image`.
- **New devicon class:** run `python3 scripts/build_devicon.py` so the icon font includes it.
- **Yoga programme:** the poses `P` and the `DAYS` list in `assets/js/yoga.js`, ten-minute versions in `brief`, info cards and the flexibility guide in `assets/js/yoga-info.js`, drawings in `assets/js/yoga-moves.js` (drawn by `gym-moves.js`, so a change there affects both pages). Sessions go to Apple Health through a shortcut named "Yoga", the same way as on `/gym/`. The English guidance is recorded in `assets/audio/yoga/`: after changing a sentence of `EN`, run `scripts/yoga_voice.py` and raise `VOICE` in `yoga.js`.
- **Workout program:** the `DAYS` list in `assets/js/gym.js`. Each exercise's animation is a set of poses in `assets/js/gym-moves.js`. `def` is the weight and reps an exercise starts from. Calories are estimated in the same file (`LOAD`, `runKcal`); a link hands them to the owner's own iOS shortcut named "Gym", which writes them to Apple Health (`PROMPT` in the same file is the text that makes this shortcut in iOS 27). The log itself is stored only in the visitor's browser.
- **Kindle games:** change a game in its own repository (`kindle-sudoku`, `kindle-farkle`, `kindle-hangman`) and raise the cache number in its `sw.js`; in Farkle also `CACHE` in `index.html`. Then copy it here with `python3 scripts/sync_kindle.py <folder with the three checkouts>`. Don't edit `kindle/<game>/` by hand. The pages are opened by Kindle browsers, so keep their code simple.
- **Dieter Clock texts:** the languages come from the iOS app's string catalog. `python3 scripts/dieter_i18n.py <path to dieterclock_ios>` rebuilds `DieterClock/i18n/`; texts that only the web version has are in `scripts/dieter_web_strings.json`. Backups use the same file format as the iOS and Android apps, so keep the field names in `dieter-logic.js`.
- **Dieter Clock offline:** when a file is added or removed, update `FILES` in `DieterClock/sw.js` and raise the number of its cache.
- **Artist pages and privacy policies:** edit the HTML directly. Change both languages of Clubfania's policy together, with a new date.

Light/dark theme and the EN/TR choice on the portfolio are remembered in the browser.

## Local development

```bash
python3 scripts/serve.py          # http://localhost:8005
python3 scripts/check_site.py     # checks JSON, file references and icons
node scripts/dieter_test.js       # tests the rules of Dieter Clock
```

## Deployment

1. Commit to `main`.
2. Update `gh-pages` to the same commit and push it; GitHub Pages publishes it within a minute or two.

## License

Code: see `LICENSE`. Fonts: SIL Open Font License (`assets/fonts/OFL.txt`). Icons: Font Awesome Free (CC BY 4.0) and Devicon (MIT).
