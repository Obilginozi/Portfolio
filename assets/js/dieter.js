/*
 * Dieter Clock (web) — screens and behaviour. The rules (timers, streaks, history, backup)
 * are in dieter-logic.js, the texts in /DieterClock/i18n/ (made by scripts/dieter_i18n.py
 * from the texts of the iPhone app). Everything is stored in the visitor's browser.
 */
(function () {
  "use strict";
  var L = window.DieterLogic;

  // ================================================================ texts

  var LANGUAGES = {
    en: "English", tr: "Türkçe", de: "Deutsch", es: "Español", fr: "Français", it: "Italiano", nl: "Nederlands",
    "pt-BR": "Português (Brasil)", ru: "Русский", ar: "العربية", ja: "日本語", ko: "한국어", "zh-Hans": "简体中文", "zh-Hant": "繁體中文"
  };
  var strings = {}, lang = "en";

  function t(key, value) {
    var text = strings[key] || key;
    return value === undefined ? text : text.replace(/%(lld|@|d)/, String(value));
  }

  function preferredLanguage() {
    var wanted = settings.language ? [settings.language] : (navigator.languages || [navigator.language || "en"]);
    for (var i = 0; i < wanted.length; i++) {
      var code = wanted[i];
      if (LANGUAGES[code]) return code;
      if (/^zh/i.test(code)) return /hant|tw|hk|mo/i.test(code) ? "zh-Hant" : "zh-Hans";
      if (/^pt/i.test(code)) return "pt-BR";
      if (LANGUAGES[code.slice(0, 2).toLowerCase()]) return code.slice(0, 2).toLowerCase();
    }
    return "en";
  }

  function format(ms, options) { return new Intl.DateTimeFormat(lang, options).format(ms); }
  /** Clock times follow the device: 24 hours or AM/PM. */
  var clockFormat = new Intl.DateTimeFormat(undefined, { hour: "numeric", minute: "2-digit" });
  var uses24Hour = !clockFormat.resolvedOptions().hour12;
  function timeText(ms) { return clockFormat.format(ms); }
  function unit(value, name) {
    return new Intl.NumberFormat(lang, { style: "unit", unit: name, unitDisplay: "short" }).format(value);
  }
  function minutesText(minutes) {
    var h = Math.floor(minutes / 60), m = minutes % 60;
    return [h ? unit(h, "hour") : "", m || !h ? unit(m, "minute") : ""].filter(Boolean).join(" ");
  }
  function upper(text) { return text.toLocaleUpperCase(lang).replace(/[:：]\s*$/, ""); }
  function dayTitle(day) {
    var today = L.startOfDay(Date.now());
    if (day === today) return t("today");
    if (day === L.addDays(today, -1)) return t("history_yesterday");
    return new Date(day).getFullYear() === new Date().getFullYear()
      ? format(day, { weekday: "long", day: "numeric", month: "long" })
      : format(day, { day: "numeric", month: "long", year: "numeric" });
  }
  function shortDay(ms) { return format(ms, { day: "numeric", month: "short" }); }

  // ================================================================ stored data

  var DEFAULTS = {
    language: null, themeIndex: 0, clockFace: "analog", showDate: true, horizontalNumbers: true,
    flipOn: false, flipPomodoro: true, flipTimer: true, flipStopwatch: true,
    keepAwake: false, sound: "default", haptics: true, notifications: false, countUp: false, skipBreaks: false,
    hours: 0, minutes: 5, seconds: 0, preset: null
  };

  function read(key, fallback) {
    try {
      var value = JSON.parse(localStorage.getItem("dieter." + key));
      return value == null ? fallback : value;
    } catch (e) { return fallback; }
  }
  function write(key, value) {
    try { localStorage.setItem("dieter." + key, JSON.stringify(value)); return true; }
    catch (e) { return false; } // Storage is off or full: everything still works until the page is closed.
  }

  var settings, timers, habits, presets, sessions, stopwatch, seen, skipNextBreak;

  function load() {
    settings = Object.assign({}, DEFAULTS, read("settings", {}));
    habits = read("habits", []);
    presets = read("presets", []);
    sessions = read("sessions", []);
    stopwatch = read("stopwatch", []);
    seen = read("seen", {});
    skipNextBreak = read("skipNextBreak", false);
    var saved = read("timers", {}), now = Date.now();
    timers = {
      pomodoro: L.validTimer(saved.pomodoro, now) ? saved.pomodoro : L.newTimer(0),
      countdown: L.validTimer(saved.countdown, now) ? saved.countdown : L.newTimer(0),
      stopwatch: L.newTimer(0)
    };
    var watch = saved.stopwatch; // Has no end, so its length is not checked.
    if (watch && watch.paused >= 0 && (!watch.isRunning || watch.startTime <= now + 60000)) timers.stopwatch = watch;
  }
  function saveSettings() { write("settings", settings); }
  function saveTimers() { write("timers", timers); write("skipNextBreak", skipNextBreak); }
  function saveHabits() {
    write("habits", habits);
    // Asks the browser not to clear the data when space runs low.
    if (habits.length && navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(function () {});
  }
  function markSeen(key) { seen[key] = true; write("seen", seen); }

  // ================================================================ themes

  function theme(name, bg, surface, text, accent, hand, minute, second, tick, flip, isDark) {
    return { name: name, bg: bg, surface: surface, text: text, accent: accent, hand: hand, minute: minute, second: second, tick: tick, flip: flip, dark: isDark };
  }
  var BLACK = "0 0 0", WHITE = "255 255 255", YELLOW = "255 211 17";
  var THEMES = [
    theme("classic_light", "242 242 242", WHITE, BLACK, BLACK, "0 0 0 / .8", BLACK, YELLOW, "0 0 0 / .3", "217 217 217"),
    theme("classic_dark", "33 32 36", "33 32 36", WHITE, WHITE, "255 255 255 / .75", WHITE, YELLOW, "255 255 255 / .5", "57 56 61", true),
    theme("warm_minimal", "250 245 235", "252 250 242", "77 51 26", "204 102 51", "102 77 51", "77 51 26", "204 102 51", "77 51 26 / .3", "232 219 199"),
    theme("cool_minimal", "235 242 250", "242 247 252", "26 51 77", "51 102 204", "51 77 102", "26 51 77", "51 102 204", "26 51 77 / .3", "204 219 237"),
    theme("monochrome", BLACK, "26 26 26", WHITE, WHITE, "255 255 255 / .8", WHITE, "255 255 255 / .7", "255 255 255 / .4", "38 38 38", true),
    theme("soft_pastel", "250 242 250", "252 247 252", "51 26 77", "153 102 204", "77 51 102", "51 26 77", "153 102 204", "51 26 77 / .3", "230 212 237")
  ];
  /** What a theme becomes when the device is in dark mode. */
  var DARK = {
    warm_minimal: theme("warm_minimal", "38 31 26", "51 43 38", "250 242 235", "242 140 89", "242 230 217", "250 242 235", "242 140 89", "250 242 235 / .5", "66 55 46", true),
    cool_minimal: theme("cool_minimal", "26 31 38", "38 43 51", "235 242 250", "102 153 242", "217 230 242", "235 242 250", "102 153 242", "235 242 250 / .5", "45 54 66", true),
    soft_pastel: theme("soft_pastel", "38 31 38", "51 43 51", "250 242 250", "191 140 242", "230 217 242", "250 242 250", "191 140 242", "250 242 250 / .5", "66 54 68", true)
  };
  var darkMode = matchMedia("(prefers-color-scheme: dark)");
  var desktop = matchMedia("(min-width: 900px) and (min-height: 560px)"); // The same as in dieter.css.

  function adapted(base) {
    if (!darkMode.matches || base.dark) return base;
    return base.name === "classic_light" ? THEMES[1] : DARK[base.name];
  }
  function themeVars(th) {
    var signal = /^classic/.test(th.name) ? th.second : th.accent;
    return {
      "--bg": "rgb(" + th.bg + ")", "--surface": "rgb(" + th.surface + ")", "--t": th.text, "--a": th.accent,
      "--hand": "rgb(" + th.hand + ")", "--minute": "rgb(" + th.minute + ")", "--second": "rgb(" + th.second + ")",
      "--tick": "rgb(" + th.tick + ")", "--flip": "rgb(" + th.flip + ")", "--signal": "rgb(" + signal + ")",
      "--on-signal": th.name === "classic_light" || th.dark ? "#000" : "#fff",
      "--switch": th.name === "monochrome" ? "#808080" : "rgb(" + signal + ")"
    };
  }
  function setVars(node, th) {
    var vars = themeVars(th);
    Object.keys(vars).forEach(function (key) { node.style.setProperty(key, vars[key]); });
  }
  function applyTheme() {
    var th = adapted(THEMES[settings.themeIndex] || THEMES[0]);
    setVars(document.documentElement, th);
    document.documentElement.style.colorScheme = th.dark ? "dark" : "light";
    document.querySelector('meta[name="theme-color"]').content = "rgb(" + th.bg.split(" ").join(",") + ")";
  }

  // ================================================================ building blocks

  /** h("button.row", {onclick: f}, "text", child…). Text is always set as text, never as HTML. */
  function h(tag, attrs) {
    var parts = tag.split("."), node = document.createElement(parts[0] || "div");
    if (parts.length > 1) node.className = parts.slice(1).join(" ");
    Object.keys(attrs || {}).forEach(function (key) {
      var value = attrs[key];
      if (value == null || value === false) return;
      if (key.slice(0, 2) === "on") node.addEventListener(key.slice(2), value);
      else if (key in node && key !== "role" && key.indexOf("-") < 0 && typeof value !== "string") node[key] = value;
      else node.setAttribute(key, value === true ? "" : value);
    });
    append(node, Array.prototype.slice.call(arguments, 2));
    return node;
  }
  function append(node, children) {
    children.forEach(function (child) {
      if (Array.isArray(child)) append(node, child);
      else if (child != null && child !== false) node.append(child);
    });
  }
  function fill(node) {
    node.textContent = "";
    append(node, Array.prototype.slice.call(arguments, 1));
  }

  var ICONS = {
    gear: '<circle cx="12" cy="12" r="2.9"/><path d="M10.4 5.6L10.6 2.9L13.4 2.9L13.6 5.6L15.4 6.3L17.4 4.6L19.4 6.6L17.7 8.6L18.4 10.4L21.1 10.6L21.1 13.4L18.4 13.6L17.7 15.4L19.4 17.4L17.4 19.4L15.4 17.7L13.6 18.4L13.4 21.1L10.6 21.1L10.4 18.4L8.6 17.7L6.6 19.4L4.6 17.4L6.3 15.4L5.6 13.6L2.9 13.4L2.9 10.6L5.6 10.4L6.3 8.6L4.6 6.6L6.6 4.6L8.6 6.3z"/>',
    timer: '<path d="M4.6 6.2A9 9 0 1 1 3 12"/><path d="M4.2 2.8v3.8H8M12 7v5l3.4 2"/>',
    focus: '<path d="M12 3a9 9 0 1 1-7.8 4.5"/><path d="M12 3v3.6M12 12 7 7"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 6.6V12l3.8 2.2"/>',
    habits: '<circle cx="12" cy="12" r="9"/><path d="m8 12.4 2.8 2.8L16.2 9.4"/>',
    stopwatch: '<circle cx="12" cy="13.6" r="7.8"/><path d="M12 9.2v4.4M9.6 2.8h4.8M12 2.8v3M18 7.2l1.4-1.4"/>',
    chart: '<path d="M4 3.5v16.5h16.5"/><path d="m7.5 15 4-4.5 3 2.6 5-6.1"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5.4M12 7.4v.4"/>',
    history: '<path d="M4.6 6.2A9 9 0 1 1 3 12"/><path d="M4.2 2.8v3.8H8M12 7v5l3.4 2"/>',
    plus: '<path d="M12 5v14M5 12h14"/>', close: '<path d="m6 6 12 12M18 6 6 18"/>', check: '<path d="m5 12.6 4.6 4.6L19 7.6"/>',
    down: '<path d="m6 9.5 6 6 6-6"/>', back: '<path d="m14.5 5-7 7 7 7"/>', pencil: '<path d="M4 20l1-4.2L16.6 4.2a1.9 1.9 0 0 1 2.7 0l.5.5a1.9 1.9 0 0 1 0 2.7L8.2 19z"/>',
    trash: '<path d="M4.5 6.5h15M9.5 6V4h5v2M6.5 6.5l.9 13.5h9.2l.9-13.5M10.3 10v6.5M13.7 10v6.5"/>',
    play: '<path d="M7.5 4.6v14.8L19.6 12z" fill="currentColor"/>', pause: '<path d="M7.2 5h3.2v14H7.2zM13.6 5h3.2v14h-3.2z" fill="currentColor"/>',
    reset: '<path d="M5.4 8.2A8 8 0 1 0 12 4H8.4"/><path d="M11 1.2 8.2 4 11 6.8"/>',
    skip: '<path d="M4 6.2v11.6L11.8 12zM12.4 6.2v11.6l7.8-5.8z"/>', skipOn: '<path d="M4 6.2v11.6L11.8 12zM12.4 6.2v11.6l7.8-5.8z" fill="currentColor"/>',
    end: '<path d="M5.5 5.5v13L15.8 12zM18.5 5.5v13"/>', sliders: '<path d="M3 7h9.5M17.5 7H21M3 17h3.5M11.5 17H21"/><circle cx="15" cy="7" r="2.4"/><circle cx="9" cy="17" r="2.4"/>',
    up: '<path d="M12 15.5V3.5M8 7l4-4 4 4M6.5 10.5h-1.6v10h14.2v-10h-1.6"/>', save: '<path d="M12 3.5v12M8 12l4 4 4-4M6.5 10.5h-1.6v10h14.2v-10h-1.6"/>',
    out: '<path d="M7 17 17 7M9 7h8v8"/>', full: '<path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5"/>',
    calendar: '<rect x="3.8" y="5" width="16.4" height="15.2" rx="2"/><path d="M3.8 9.8h16.4M8.2 2.8v4M15.8 2.8v4"/>',
    cup: '<path d="M5 8.5h11.5v6a5 5 0 0 1-5 5H10a5 5 0 0 1-5-5zM16.5 10h1.7a2.3 2.3 0 0 1 0 4.8h-1.9M8.2 3.2v2.4M11.8 3.2v2.4"/>',
    shrink: '<path d="M20 4l-6.4 6.4M13.6 5v5.4H19M4 20l6.4-6.4M10.4 19v-5.4H5"/>', loop: '<path d="M4.4 10A8 8 0 0 1 19 8.2M19.6 14A8 8 0 0 1 5 15.8M19.4 3.8v4.6h-4.6M4.6 20.2v-4.6h4.6"/>',
    turn: '<path d="M5 4v7.5a3 3 0 0 0 3 3h11M15 10.4l4.2 4.1-4.2 4.1"/>', person: '<circle cx="12" cy="7.8" r="4"/><path d="M4.4 20.4a7.6 7.6 0 0 1 15.2 0"/>',
    star: '<path d="m12 3.4 2.6 5.6 6 .7-4.5 4.1 1.3 6L12 16.7l-5.4 3.1 1.3-6-4.5-4.1 6-.7z"/>',
    sun: '<circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.4M12 19.1v2.4M2.5 12h2.4M19.1 12h2.4M5.3 5.3 7 7M17 17l1.7 1.7M5.3 18.7 7 17M17 7l1.7-1.7"/>',
    tap: '<path d="M9 12.8V6.6a1.7 1.7 0 0 1 3.4 0V11l4.6 1.2c1.3.3 2 1.4 1.8 2.7l-.6 3.6a3 3 0 0 1-3 2.5h-2.6a3.6 3.6 0 0 1-2.9-1.5l-3.2-4.4c-.9-1.3.7-2.8 1.9-1.8z"/><path d="M6 8.2a4.8 4.8 0 1 1 9.4 0"/>',
    bolt: '<path d="M13.2 2.8 5 13.6h6l-1 7.6 8.4-11.2h-6.2z"/>', heart: '<path d="M12 20.2S3.4 15 3.4 8.9a4.6 4.6 0 0 1 8.6-2.3 4.6 4.6 0 0 1 8.6 2.3C20.6 15 12 20.2 12 20.2z"/>',
    location: '<path d="M20.6 3.4 3.4 10.6l7.6 2.4 2.4 7.6z"/>'
  };
  function icon(name) {
    var span = h("span.icon", { "aria-hidden": "true" });
    span.innerHTML = '<svg viewBox="0 0 24 24">' + ICONS[name] + "</svg>"; // Only the constants above.
    return span;
  }
  function iconButton(name, label, action) {
    return h("button.icon-button", { type: "button", "aria-label": label, title: label, onclick: action }, icon(name));
  }
  function caption(text, tag) { return h((tag || "div") + ".caption", null, upper(text)); }
  function pill(text, action, symbol) { return h("button.pill", { type: "button", onclick: action }, symbol && icon(symbol), text); }

  function row(title, detail, trailing, attrs) {
    return h((attrs ? "button" : "div") + ".row", attrs && Object.assign({ type: "button" }, attrs),
      h("span.row-text", null, h("span", null, title), detail && h("small", null, detail)), trailing);
  }
  function toggle(title, detail, isOn, change) {
    var knob = h("button.switch", { type: "button", role: "switch", "aria-checked": String(!!isOn), "aria-label": title });
    function set(value) { knob.setAttribute("aria-checked", String(value)); }
    var node = row(title, detail, knob);
    node.classList.add("tappable");
    node.addEventListener("click", function () {
      var value = knob.getAttribute("aria-checked") !== "true";
      set(value);
      Promise.resolve(change(value)).then(function (result) { if (result === false) set(!value); });
    });
    return node;
  }
  function choice(title, detail, options, value, change) {
    var select = h("select", { "aria-label": title, onchange: function () { change(select.value); } }, options.map(function (o) {
      return h("option", { value: String(o[0]), selected: o[0] === value }, o[1]);
    }));
    return row(title, detail, h("span.select", null, select, icon("down")));
  }
  function section(title) {
    return h("section.section", null, title && caption(title, "h3"), title && h("hr"), Array.prototype.slice.call(arguments, 1));
  }

  function toast(text) {
    var node = h("div.toast", { role: "status" }, text), host = document.querySelector("dialog[open]:last-of-type") || document.body;
    host.append(node);
    setTimeout(function () { node.remove(); }, 4500);
  }

  /** A page above the screen: a title, a button to close it, and the content. */
  function sheet(title, build, options) {
    options = options || {};
    var body = h("div.sheet-body"), heading = h("h2", null, title);
    var left = h("div.sheet-side"), right = h("div.sheet-side.end");
    var dialog = h("dialog.sheet" + (options.small ? ".small" : ""), { "aria-label": title }, h("header.sheet-head", null, left, heading, right), body);
    var api = {
      body: body, left: left, right: right, dialog: dialog,
      close: function () { dialog.close(); },
      title: function (text) { heading.textContent = text; dialog.setAttribute("aria-label", text); },
      refresh: function () { var top = body.scrollTop; fill(body, build(api)); body.scrollTop = top; }
    };
    if (options.close !== false) right.append(iconButton("close", t("done"), api.close));
    dialog.addEventListener("close", function () {
      dialog.remove();
      sheets.splice(sheets.indexOf(api), 1);
      if (options.onclose) options.onclose();
    });
    dialog.addEventListener("click", function (event) {
      if (event.target === dialog && !options.keep) api.close(); // The area around the page.
    });
    sheets.push(api);
    document.body.append(dialog);
    fill(body, build(api));
    dialog.showModal();
    return api;
  }
  var sheets = [];

  function confirmDialog(title, message, action, run) {
    var dialog = h("dialog.confirm", { "aria-label": title }, h("h2", null, title), h("p", null, message),
      h("div.confirm-buttons", null,
        h("button", { type: "button", onclick: function () { dialog.close(); } }, t("cancel")),
        h("button.danger", { type: "button", onclick: function () { dialog.close(); run(); } }, action)));
    dialog.addEventListener("close", function () { dialog.remove(); });
    document.body.append(dialog);
    dialog.showModal();
  }

  // ================================================================ sound, vibration, notifications

  var audio = null;
  /** Browsers allow sound only after a tap, so this is called from the start button. */
  function unlockAudio() {
    var Context = window.AudioContext || window.webkitAudioContext;
    if (!audio && Context) audio = new Context();
    if (audio && audio.state === "suspended") audio.resume();
  }
  function note(frequency, start, length, volume, shape) {
    var at = audio.currentTime + start, tone = audio.createOscillator(), gain = audio.createGain();
    tone.type = shape || "sine";
    tone.frequency.value = frequency;
    gain.gain.setValueAtTime(0.0001, at);
    gain.gain.exponentialRampToValueAtTime(volume, at + Math.min(0.02, length / 4));
    gain.gain.exponentialRampToValueAtTime(0.0001, at + length);
    tone.connect(gain).connect(audio.destination);
    tone.start(at);
    tone.stop(at + length + 0.05);
  }
  function canPlay() { return audio && settings.sound !== "none"; }
  /** Five quiet ticks when a timer starts. */
  function playStart() {
    if (canPlay()) for (var i = 0; i < 5; i++) note(i % 2 ? 600 : 800, i * 0.4, 0.09, (i === 4 ? 0.012 : 0.08) * (1 - i * 0.14));
  }
  /** Three ticks that get louder just before the end. */
  function playNearEnd() {
    if (canPlay()) for (var i = 0; i < 3; i++) note(800, i * 0.5, 0.13, 0.05 + i * 0.09);
  }
  function playEnd() {
    if (!canPlay()) return;
    if (settings.sound === "bell") [880, 1760, 2637].forEach(function (f, i) { note(f, 0, 2.4 - i * 0.6, 0.3 / (i + 1)); });
    else if (settings.sound === "chime") [784, 988, 1175, 1568].forEach(function (f, i) { note(f, i * 0.16, 1.2, 0.22); });
    else if (settings.sound === "tone") [0, 0.4, 0.8].forEach(function (s) { note(660, s, 0.28, 0.24, "triangle"); });
    else [0, 0.5, 1].forEach(function (s) { note(988, s, 0.18, 0.25); note(1319, s + 0.18, 0.28, 0.25); });
  }
  var canVibrate = "vibrate" in navigator && matchMedia("(pointer: coarse)").matches;
  function vibrate(pattern) { if (canVibrate && settings.haptics) navigator.vibrate(pattern); }

  /** A habit from a backup can have reminders on while this browser was never asked. */
  function hasReminder(habit) { return habit.notificationsEnabled && Notification.permission === "granted"; }
  function askForNotifications() {
    if (!("Notification" in window)) return Promise.resolve(false);
    return Promise.resolve(Notification.requestPermission()).then(function (answer) {
      if (answer !== "granted") toast(t("web_notifications_blocked"));
      return answer === "granted";
    });
  }
  function notify(title, body, tag, screen) {
    if (!("Notification" in window) || Notification.permission !== "granted") return;
    var options = { body: body, tag: tag, icon: "/DieterClock/icons/icon-192.png", data: "/DieterClock/#" + screen };
    var ready = "serviceWorker" in navigator ? navigator.serviceWorker.getRegistration() : Promise.resolve(null);
    ready.then(function (registration) {
      if (registration && registration.active) return registration.showNotification(title, options);
      var shown = new Notification(title, options);
      shown.onclick = function () { window.focus(); show(screen); shown.close(); };
    }).catch(function () {});
  }

  // ================================================================ presets

  function isNamed(preset, key) { return preset.name.toLowerCase() === t(key).toLowerCase(); }

  /** Default (25/5/15) is always there and first; Default and Custom take the current language. */
  function preparePresets() {
    var before = JSON.stringify(presets);
    ["default", "custom"].forEach(function (key) {
      var found = false;
      presets = presets.filter(function (p) {
        if (window.DIETER_NAMES[key].indexOf(p.name.toLowerCase()) < 0) return true;
        if (found) return false;
        found = true;
        p.name = t(key);
        return true;
      });
    });
    var standard = presets.filter(function (p) { return isNamed(p, "default"); })[0] || newPreset(t("default"), 25, 5, 15);
    standard.workMinutes = 25; standard.breakMinutes = 5; standard.longBreakMinutes = 15;
    presets = [standard].concat(presets.filter(function (p) { return p !== standard; }));
    if (!presets.some(function (p) { return p.id === settings.preset; })) { settings.preset = standard.id; saveSettings(); }
    presets.forEach(function (p) { p.currentStreak = L.presetStreak(p.completionDates, Date.now()); });
    if (JSON.stringify(presets) !== before) write("presets", presets);
  }
  function newPreset(name, work, rest, long) {
    return {
      id: L.uuid(), name: name, workMinutes: work, breakMinutes: rest, longBreakMinutes: long, createdAt: Date.now(), isActive: true,
      currentStreak: 0, longestStreak: 0, totalSessions: 0, lastUsedDate: null, completionDates: []
    };
  }
  function currentPreset() {
    return presets.filter(function (p) { return p.id === settings.preset; })[0] || presets[0];
  }
  function orderedPresets() {
    return presets.slice(0, 1).concat(presets.slice(1).sort(function (a, b) {
      return (b.lastUsedDate || b.createdAt) - (a.lastUsedDate || a.createdAt);
    }));
  }
  function choosePreset(id) {
    settings.preset = id;
    currentPreset().lastUsedDate = Date.now();
    saveSettings();
    write("presets", presets);
    setUpPomodoro();
  }
  function phaseSeconds(phase) {
    var p = currentPreset();
    return (phase === "work" ? p.workMinutes : phase === "shortBreak" ? p.breakMinutes : p.longBreakMinutes) * 60;
  }
  /** New lengths apply to a timer that has not been started. */
  function setUpPomodoro() {
    if (!L.isActive(timers.pomodoro)) timers.pomodoro.total = phaseSeconds(timers.pomodoro.phase);
    saveTimers();
    screens.focus.update();
  }
  /** The wheels were turned: use the preset with these times, or keep them as "Custom". */
  function setDurations(work, rest, long) {
    var match = presets.filter(function (p) { return p.workMinutes === work && p.breakMinutes === rest && p.longBreakMinutes === long; })[0];
    if (!match) {
      match = presets.filter(function (p) { return isNamed(p, "custom"); })[0];
      if (!match) { match = newPreset(t("custom"), work, rest, long); presets.push(match); }
      match.workMinutes = work; match.breakMinutes = rest; match.longBreakMinutes = long;
    }
    choosePreset(match.id);
  }

  // ================================================================ timers

  var nearEnd = {};

  function countdownSeconds() { return settings.hours * 3600 + settings.minutes * 60 + settings.seconds; }

  function startTimer(mode) {
    var timer = timers[mode];
    unlockAudio();
    if (!L.isActive(timer)) {
      if (mode === "pomodoro") {
        timer.total = phaseSeconds(timer.phase);
        if (timer.phase === "work" && settings.skipBreaks) skipNextBreak = true;
      } else if (mode === "countdown") {
        timer.total = countdownSeconds();
        if (!timer.total) return;
      }
    }
    L.run(timer, Date.now());
    nearEnd[mode] = false;
    playStart();
    vibrate(20);
    timersChanged();
  }
  function pauseTimer(mode) {
    L.pause(timers[mode], Date.now());
    vibrate(12);
    timersChanged();
  }
  function resetTimer(mode) {
    var now = Date.now(), length = L.elapsed(timers[mode], now);
    if (mode === "stopwatch" && length > 0) {
      stopwatch = read("stopwatch", stopwatch);
      stopwatch.unshift({ id: L.uuid(), endDate: now, duration: length });
      write("stopwatch", stopwatch);
    }
    timers[mode] = L.newTimer(mode === "pomodoro" ? phaseSeconds("work") : mode === "countdown" ? countdownSeconds() : 0);
    if (mode === "pomodoro") skipNextBreak = false;
    timersChanged();
  }
  function skipBreak() {
    var completed = timers.pomodoro.completed;
    timers.pomodoro = L.newTimer(phaseSeconds("work"));
    timers.pomodoro.completed = completed;
    timersChanged();
  }
  function timersChanged() {
    saveTimers();
    updateTicking();
    updateTimerScreens();
  }

  /** Noticed as it happens, or in a tab in the background; not when the page is opened later. */
  function isNews(end, now) { return now - end < 2000 || (document.hidden && now - end < 600000); }

  function finishPomodoro(now) {
    var done = timers.pomodoro, end = L.endDate(done);
    recordSession(done, end);
    var next = L.nextPhase(done.phase, done.completed, done.phase === "work" && (skipNextBreak || settings.skipBreaks));
    timers.pomodoro = L.newTimer(phaseSeconds(next.phase));
    timers.pomodoro.phase = next.phase;
    timers.pomodoro.completed = next.completed;
    timers.pomodoro.waiting = true;
    skipNextBreak = settings.skipBreaks;
    if (isNews(end, now)) {
      var key = done.phase === "work" ? "work" : done.phase === "shortBreak" ? "break" : "long_break";
      announce("focus", t("notification_pomodoro_" + key + "_title"), t("notification_pomodoro_" + key + "_body"));
    }
  }
  function recordSession(timer, end) {
    sessions = read("sessions", sessions); // Another tab may have written it already.
    if (L.alreadyRecorded(sessions, timer.phase, end)) return;
    var preset = currentPreset();
    sessions.push({
      id: L.uuid(), presetId: preset.id, presetName: preset.name, startDate: end - timer.total * 1000, endDate: end,
      duration: timer.total, phase: timer.phase, isCompleted: true
    });
    write("sessions", sessions);
    if (timer.phase !== "work") return;
    preset.totalSessions += 1;
    preset.lastUsedDate = end;
    if (preset.completionDates.indexOf(L.startOfDay(end)) < 0) preset.completionDates.push(L.startOfDay(end));
    preset.currentStreak = L.presetStreak(preset.completionDates, Date.now());
    preset.longestStreak = Math.max(preset.longestStreak, preset.currentStreak);
    write("presets", presets);
  }
  function finishCountdown(now) {
    var end = L.endDate(timers.countdown);
    timers.countdown = L.newTimer(countdownSeconds());
    if (!isNews(end, now)) return;
    announce("timer", t("notification_timer_complete_title"), t("notification_timer_complete_body"));
    toast(t("timer_complete"));
  }
  function announce(screen, title, body) {
    playEnd();
    vibrate([200, 100, 200, 100, 300]);
    if (settings.notifications && document.hidden) notify(title, body, "dieter-" + screen, screen);
  }

  function tick() {
    var now = Date.now(), changed = false;
    ["pomodoro", "countdown"].forEach(function (mode) {
      var timer = timers[mode];
      if (!timer.isRunning) return;
      var left = L.remaining(timer, now);
      if (left <= 0) {
        (mode === "pomodoro" ? finishPomodoro : finishCountdown)(now);
        changed = true;
      } else if (left <= 3 && !nearEnd[mode] && timer.total > 3) {
        nearEnd[mode] = true;
        playNearEnd();
      }
    });
    if (changed) timersChanged();
    else updateTimerScreens(true);
  }

  var ticker = null;
  function updateTicking() {
    var on = timers.pomodoro.isRunning || timers.countdown.isRunning || timers.stopwatch.isRunning;
    if (ticker === null) {
      try {
        var worker = new Worker("/assets/js/dieter-tick.js");
        worker.onmessage = tick;
        ticker = function (run) { worker.postMessage(run); };
      } catch (e) {
        var id;
        ticker = function (run) { clearInterval(id); if (run) id = setInterval(tick, 200); };
      }
    }
    ticker(on);
  }

  function shownSeconds(mode, now) {
    var timer = timers[mode];
    if (timer.waiting) return timer.total;
    if (mode === "stopwatch" || (mode === "countdown" && settings.countUp)) return Math.floor(L.elapsed(timer, now));
    // Rounded up: 5:00 stays for the first second, and 0:00 is the end.
    return Math.ceil(L.remaining(timer, now) - 0.001);
  }

  /** The running time is also in the title of the tab. */
  function updateTitle(now) {
    var order = [["pomodoro", "focus"], ["countdown", "timer"], ["stopwatch", "stopwatch"]];
    var running = order.filter(function (o) { return timers[o[0]].isRunning; });
    var shown = running.filter(function (o) { return o[1] === current; })[0] || running[0];
    var title = shown ? L.clockText(shownSeconds(shown[0], now)) + " · " + t(shown[1]) : pageTitle;
    if (document.title !== title) document.title = title;
  }
  var pageTitle = document.title;

  function updateTimerScreens(onlyTime) {
    var now = Date.now();
    ["timer", "focus", "stopwatch"].forEach(function (name) {
      if (screens[name] && (name === current || !onlyTime)) screens[name].update(onlyTime);
    });
    updateTitle(now);
  }

  // ================================================================ wheel

  /** A column of numbers to scroll, drag, click or type in. */
  function wheel(label, unitText, from, to, change) {
    var value = from, settle = null, typed = "", typedAt = 0;
    var list = h("div.wheel-list", {
      tabIndex: 0, role: "spinbutton", "aria-label": label, "aria-valuemin": String(from), "aria-valuemax": String(to)
    });
    for (var n = from; n <= to; n++) list.append(h("div", { "data-n": String(n) }, String(n)));
    var node = h("div.wheel", null, h("div.wheel-title", null, caption(label), h("small", null, unitText || "\u00a0")), h("div.wheel-window", null, list));

    /** Rows are taller on a desktop. */
    function row() { return list.firstChild.offsetHeight || 36; }
    function mark() {
      list.setAttribute("aria-valuenow", String(value));
      var old = list.querySelector(".on");
      if (old) old.classList.remove("on");
      list.children[value - from].classList.add("on");
    }
    function go(next, smooth) {
      next = Math.min(to, Math.max(from, next));
      var changed = next !== value;
      value = next;
      mark();
      list.scrollTo({ top: (value - from) * row(), behavior: smooth ? "smooth" : "auto" });
      if (changed) change();
    }
    list.addEventListener("scroll", function () {
      clearTimeout(settle);
      settle = setTimeout(function () {
        if (!list.offsetParent) return;
        var next = Math.min(to, Math.max(from, Math.round(list.scrollTop / row()) + from));
        if (next !== value) { value = next; mark(); change(); }
      }, 90);
    });
    // One notch of a mouse wheel is one number; a trackpad scrolls freely.
    list.addEventListener("wheel", function (event) {
      if (event.deltaMode === 0 && Math.abs(event.deltaY) < 50) return;
      event.preventDefault();
      go(value + (event.deltaY > 0 ? 1 : -1), true);
    }, { passive: false });
    list.addEventListener("keydown", function (event) {
      var step = { ArrowUp: -1, ArrowDown: 1, PageUp: -5, PageDown: 5 }[event.key];
      if (step) go(value + step);
      else if (event.key === "Home") go(from);
      else if (event.key === "End") go(to);
      else if (/^\d$/.test(event.key)) {
        typed = event.timeStamp - typedAt < 1200 ? (typed + event.key).slice(-2) : event.key;
        typedAt = event.timeStamp;
        go(Number(typed));
      } else return;
      event.preventDefault();
    });
    var drag = null;
    list.addEventListener("pointerdown", function (event) {
      if (event.pointerType === "mouse") { drag = { y: event.clientY, top: list.scrollTop, moved: false }; list.setPointerCapture(event.pointerId); }
    });
    list.addEventListener("pointermove", function (event) {
      if (!drag) return;
      if (Math.abs(event.clientY - drag.y) > 4) { drag.moved = true; list.classList.add("drag"); }
      if (drag.moved) list.scrollTop = drag.top - (event.clientY - drag.y);
    });
    list.addEventListener("pointerup", function (event) {
      if (!drag) return;
      var moved = drag.moved;
      drag = null;
      list.classList.remove("drag");
      if (moved) go(Math.round(list.scrollTop / row()) + from, true);
      else {
        var hit = document.elementFromPoint(event.clientX, event.clientY);
        if (hit && hit.dataset.n) go(Number(hit.dataset.n), true);
      }
    });
    list.addEventListener("pointercancel", function () { drag = null; list.classList.remove("drag"); });
    mark();
    return {
      node: node,
      value: function () { return value; },
      set: function (next) { value = Math.min(to, Math.max(from, next)); mark(); this.place(); },
      /** The position is lost while the wheel is hidden. */
      place: function () { list.scrollTop = (value - from) * row(); }
    };
  }

  // ================================================================ flip cards

  function flipCard() {
    var parts = ["top", "bottom", "top flap", "bottom flap"].map(function (kind) {
      return h("div.half." + kind.replace(" ", "."), null, h("span.digits"), h("span.ampm"));
    });
    var node = h("div.card", { "aria-hidden": "true" }, parts), shown = null, ending = null;
    function put(part, value) {
      part.children[0].textContent = value.text;
      part.children[1].textContent = value.period || "";
    }
    return {
      node: node,
      set: function (value, quick) {
        var key = value.text + (value.period || "");
        if (shown && key === shown.key) return;
        var old = shown || value;
        put(parts[0], value); put(parts[1], old); put(parts[2], old); put(parts[3], value);
        node.classList.remove("turn", "quick");
        clearTimeout(ending);
        if (shown && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
          void node.offsetWidth; // Starts the animation again.
          node.classList.add("turn");
          if (quick) node.classList.add("quick");
          ending = setTimeout(function () { put(parts[1], value); node.classList.remove("turn", "quick"); }, quick ? 260 : 510);
        } else put(parts[1], value);
        shown = { key: key, text: value.text, period: value.period };
      }
    };
  }
  /** Cards in a row or a column, as large as the room allows. */
  function flipRow(count, className) {
    var cards = [], node = h("div.cards" + (className || ""));
    for (var i = 0; i < count; i++) { cards.push(flipCard()); node.append(cards[i].node); }
    return {
      node: node,
      size: function (width, height, stacked) {
        var across = stacked ? 1 : count, down = stacked ? count : 1, gap = 0.05;
        var size = Math.min(width / (across * 1.18 + (across - 1) * gap * 1.18), height / (down + (down - 1) * gap));
        node.style.setProperty("--h", Math.max(40, Math.floor(size)) + "px");
        node.classList.toggle("stacked", !!stacked);
      },
      set: function (values, quick) { values.forEach(function (v, i) { cards[i].set(v, quick); }); }
    };
  }

  // ================================================================ screens

  var root = document.getElementById("app"), screens = {}, current = null;
  var TABS = ["timer", "focus", "clock", "habits", "stopwatch"];

  function header(title, actions) {
    return h("header.head", null, h("h1", null, title), h("div.head-actions", null, actions));
  }

  // ---------------------------------------------------------------- clock

  function buildClock() {
    var face = h("div.face"), date = h("p.flip-date"), node, hands = null, flips = null, timeout = null;
    var canFill = !!document.documentElement.requestFullscreen;
    var tools = h("div.clock-tools", null,
      iconButton("info", t("clock"), clockGuide),
      canFill && iconButton("full", t("web_full_screen"), function () {
        if (document.fullscreenElement) document.exitFullscreen();
        else document.documentElement.requestFullscreen().catch(function () {});
      }),
      iconButton("gear", t("settings"), function () { openSettings(); }));
    var line = h("div.minute-line", null, h("i"));
    node = h("section.screen.clock", { hidden: true, "aria-label": t("clock") }, face, tools);

    // A tap hides everything but the clock.
    face.addEventListener("click", function () { document.body.classList.toggle("desk"); });

    function dial(size) {
      var parts = [], i, angle;
      for (i = 0; i < 60; i++) {
        var major = i % 5 === 0;
        parts.push('<line class="mark' + (major ? " major" : "") + '" x1="0" x2="0" y1="' + -size / 2 + '" y2="' + -size * (major ? 0.42 : 0.46) + '" transform="rotate(' + i * 6 + ')"/>');
      }
      for (i = 1; i <= 12; i++) {
        angle = i * Math.PI / 6;
        parts.push('<text x="' + Math.sin(angle) * size * 0.35 + '" y="' + -Math.cos(angle) * size * 0.35 + '" font-size="' + size * 0.08 + '"' +
          (settings.horizontalNumbers ? "" : ' transform="rotate(' + i * 30 + " " + Math.sin(angle) * size * 0.35 + " " + -Math.cos(angle) * size * 0.35 + ')"') + ">" + i + "</text>");
      }
      return '<svg viewBox="' + [-size / 2, -size / 2, size, size].join(" ") + '" width="' + size + '" height="' + size + '">' +
        '<circle class="plate" r="' + size / 2 + '"/>' + parts.join("") +
        (settings.showDate ? '<g transform="translate(' + -size * 0.05 + " " + size * 0.15 + ')"><rect class="date-box" width="' + size * 0.1 + '" height="' + size * 0.1 + '" rx="' + size * 0.012 + '"/>' +
          '<path class="date-bar" d="M0 ' + size * 0.012 + "a" + size * 0.012 + " " + size * 0.012 + " 0 0 1 " + size * 0.012 + " " + -size * 0.012 + "h" + size * 0.076 + "a" + size * 0.012 + " " + size * 0.012 + " 0 0 1 " + size * 0.012 + " " + size * 0.012 + 'z"/>' +
          '<text class="date" x="' + size * 0.05 + '" y="' + size * 0.056 + '" font-size="' + size * 0.052 + '"></text></g>' : "") +
        '<line class="hand hour" y1="0" y2="' + -size * 0.25 + '"/><line class="hand minute" y1="0" y2="' + -size * 0.35 + '"/>' +
        '<g class="second"><line y1="' + size * 0.1 + '" y2="' + -size * 0.4 + '"/><circle cy="' + size * 0.1 + '" r="' + size * 0.025 + '"/></g>' +
        '<circle class="hub" r="' + size * 0.025 + '"/><circle class="ring" r="' + size * 0.015 + '"/></svg>';
    }

    function draw() {
      if (node.hidden) return;
      var width = node.clientWidth, height = node.clientHeight;
      hands = flips = null;
      face.textContent = "";
      if (settings.clockFace === "analog") {
        face.innerHTML = dial(Math.round(Math.min(width, height) * (desktop.matches ? 0.88 : 0.7))); // Numbers only.
        hands = { hour: face.querySelector(".hour"), minute: face.querySelector(".minute"), second: face.querySelector(".second"), date: face.querySelector(".date") };
      } else {
        var stacked = height > width;
        flips = flipRow(2, ".big");
        flips.size(width * (stacked ? 0.72 : 0.84), height * (stacked ? 0.66 : 0.58), stacked);
        append(face, [flips.node, line, settings.showDate && date]);
      }
      face.setAttribute("role", "img");
      move();
    }
    function move() {
      var now = new Date(), hour = now.getHours(), minute = now.getMinutes(), second = now.getSeconds();
      if (hands) {
        hands.hour.setAttribute("transform", "rotate(" + (hour % 12 * 30 + minute / 2) + ")");
        hands.minute.setAttribute("transform", "rotate(" + minute * 6 + ")");
        hands.second.setAttribute("transform", "rotate(" + second * 6 + ")");
        if (hands.date) hands.date.textContent = now.getDate();
      } else if (flips) {
        flips.set([
          uses24Hour ? { text: L.two(hour) } : { text: String(hour % 12 || 12), period: hour < 12 ? "AM" : "PM" },
          { text: L.two(minute) }
        ]);
        line.firstChild.style.transform = "scaleX(" + second / 60 + ")";
        date.textContent = format(now, { weekday: "long", day: "numeric", month: "long" });
      }
      face.setAttribute("aria-label", timeText(now));
      clearTimeout(timeout);
      if (!node.hidden && !document.hidden) timeout = setTimeout(move, 1000 - Date.now() % 1000 + 5);
    }
    return { node: node, update: draw, resize: draw, show: function () {
      draw();
      if (!seen.clock) { markSeen("clock"); setTimeout(function () { toast(t("analog_clock_onboarding_4_subtitle")); }, 1200); }
    }, hide: function () { clearTimeout(timeout); document.body.classList.remove("desk"); } };
  }

  function clockGuide() {
    var pages = [["clock", 1], ["bolt", 2], ["sun", 3], ["tap", 4]].filter(function (p) {
      return p[1] !== 2 || matchMedia("(pointer: coarse)").matches; // Charging stands are for phones.
    }).map(function (p) { return introPage(p[0], "analog_clock_onboarding_" + p[1]); });
    introSheet(t("clock"), pages);
  }

  // ---------------------------------------------------------------- introductions

  function introPage(symbol, key) {
    return { symbol: symbol, title: t(key + "_title"), subtitle: t(key + "_subtitle"), text: t(key + "_description") };
  }
  function intro(pages, finish) {
    var index = 0, node = h("div.intro");
    function draw() {
      var page = pages[index], last = index === pages.length - 1;
      fill(node,
        h("div.intro-top", null,
          index > 0 ? iconButton("back", t("back"), function () { index -= 1; draw(); }) : h("span"),
          !last && h("button.plain", { type: "button", onclick: finish }, t("skip"))),
        h("div.intro-page", null, icon(page.symbol), h("div", null, h("h2", null, page.title), h("p.subtitle", null, page.subtitle), h("p", null, page.text))),
        h("div.intro-bottom", null,
          pages.length > 1 && h("div.marks", { role: "img", "aria-label": index + 1 + " / " + pages.length }, pages.map(function (_, i) { return h("i" + (i === index ? ".on" : "")); })),
          pill(last ? t("get_started") : t("next"), function () {
            if (last) finish(); else { index += 1; draw(); }
          })));
    }
    draw();
    return node;
  }
  function introSheet(title, pages, onclose) {
    sheet(title, function (api) { return intro(pages, api.close); }, { onclose: onclose });
  }

  // ---------------------------------------------------------------- the parts of a timer screen

  function reading(mode, flipKey) {
    var note_ = h("div.caption.reading-caption"), digits = h("div.reading-digits"), marks = [], scale = h("div.scale", { "aria-hidden": "true" });
    for (var i = 0; i <= 60; i++) { marks.push(h("i" + (i % 5 === 0 ? ".major" : ""))); scale.append(marks[i]); }
    var from = h("span", null, "0"), to = h("span");
    var plain = h("div.reading-plain", null, digits, scale, h("div.scale-ends", { "aria-hidden": "true" }, from, to));
    var flipHost = h("div.reading-flip"), flips = null, flipCount = 0, dots = [];
    var progress = h("div.minute-line", null, h("i")), cycle = h("div.cycle");
    for (i = 0; i < 4; i++) { dots.push(h("i")); if (mode === "pomodoro") cycle.append(dots[i]); }
    var node = h("div.reading", null, note_, plain, flipHost, cycle);
    var needle = -1;

    return {
      node: node,
      update: function (text, now) {
        if (node.hidden) return;
        var timer = timers[mode], seconds = shownSeconds(mode, now);
        var share = timer.waiting ? 0 : mode === "stopwatch" ? seconds % 60 / 60 : timer.total ? Math.min(1, L.elapsed(timer, now) / timer.total) : 0;
        var isFlip = settings.clockFace === "flip" && settings.flipOn && settings[flipKey] && L.isActive(timer);
        var width = Math.min(node.clientWidth, desktop.matches ? 1000 : 640), height = node.clientHeight - 100;
        note_.textContent = upper(text);
        plain.hidden = isFlip;
        flipHost.hidden = !isFlip;
        var shown = L.clockText(seconds);
        if (isFlip) {
          var h_ = Math.floor(seconds / 3600);
          var values = (h_ ? [String(h_)] : []).concat([L.two(Math.floor(seconds % 3600 / 60)), L.two(seconds % 60)]).map(function (v) { return { text: v }; });
          if (!flips || flipCount !== values.length) {
            flips = flipRow(flipCount = values.length);
            fill(flipHost, flips.node, mode !== "stopwatch" && progress);
          }
          flips.size(width, Math.max(48, height - 30));
          flips.set(values, true);
          progress.firstChild.style.transform = "scaleX(" + share + ")";
        } else {
          flips = null;
          if (digits.textContent !== shown) digits.textContent = shown;
          var colons = shown.split(":").length - 1;
          digits.style.fontSize = Math.max(32, Math.min(desktop.matches ? 240 : 112, width / ((shown.length - colons) * 0.64 + colons * 0.3), (height - 58) / 1.2)) + "px";
          digits.classList.toggle("dim", timer.waiting);
          var passed = Math.floor(share * 60);
          if (passed !== needle) {
            needle = passed;
            marks.forEach(function (m, i) { m.classList.toggle("passed", i < passed); m.classList.toggle("needle", i === passed); });
          }
          to.textContent = mode === "stopwatch" ? "60" : L.clockText(timer.total);
        }
        if (mode === "pomodoro") {
          var finished = L.finishedInCycle(timer.completed, timer.phase);
          dots.forEach(function (d, i) { d.className = i < finished ? "done" : timer.phase === "work" && i === finished ? "now" : ""; });
          cycle.setAttribute("role", "img");
          cycle.setAttribute("aria-label", t("session") + " " + Math.min(4, finished + (timer.phase === "work" ? 1 : 0)) + " / 4");
        }
      }
    };
  }

  function controls(mode) {
    var main = h("button.main-button", { type: "button", onclick: function () {
      if (timers[mode].isRunning) pauseTimer(mode); else startTimer(mode);
    } });
    var left = h("div.side"), right = h("div.side"), shown = {};
    function side(host, key, action) {
      var state = action ? action.symbol + action.isOn : "";
      if (shown[key] === state) return;
      shown[key] = state;
      fill(host, action && h("button", { type: "button", "aria-pressed": action.isOn == null ? null : String(action.isOn), onclick: action.run }, icon(action.symbol), h("span", null, action.label)));
    }
    return {
      node: h("div.controls", null, left, main, right),
      update: function (enabled, reset, trailing) {
        var running = timers[mode].isRunning;
        if (shown.main !== running) {
          shown.main = running;
          fill(main, icon(running ? "pause" : "play"));
          main.setAttribute("aria-label", t(running ? "pause" : "start"));
        }
        main.disabled = !enabled;
        side(left, "left", reset && { symbol: "reset", label: t("reset"), run: function () { resetTimer(mode); } });
        side(right, "right", trailing);
      }
    };
  }

  function timerScreen(title, actions, parts) {
    return h("section.screen.instrument", { hidden: true, "aria-label": title }, header(title, actions),
      h("div.instrument-reading", null, parts.reading), h("div.panel", null, parts.panel), parts.controls);
  }

  // ---------------------------------------------------------------- timer

  function buildTimer() {
    var display = reading("countdown", "flipTimer"), keys = controls("countdown");
    function turned() {
      settings.hours = wheels[0].value(); settings.minutes = wheels[1].value(); settings.seconds = wheels[2].value();
      saveSettings();
      if (!L.isActive(timers.countdown)) { timers.countdown.total = countdownSeconds(); saveTimers(); }
      update();
    }
    var wheels = [wheel(t("hours"), "", 0, 23, turned), wheel(t("minutes_label"), "", 0, 59, turned), wheel(t("seconds"), "", 0, 59, turned)];
    var setup = h("div.wheels", { dir: "ltr" }, wheels.map(function (w) { return w.node; }));
    var quick = [5, 10, 15, 25, 30].map(function (minutes) {
      return h("button.choice", { type: "button", "aria-label": unit(minutes, "minute"), onclick: function () {
        settings.hours = 0; settings.minutes = minutes; settings.seconds = 0;
        place();
        turned();
      } }, String(minutes));
    });
    var panel = h("div.choices.spread", null, quick, h("small", { "aria-hidden": "true" }, t("min")));
    var node = timerScreen(t("timer"), [], { reading: [setup, display.node], panel: panel, controls: keys.node });

    function place() {
      wheels[0].set(settings.hours); wheels[1].set(settings.minutes); wheels[2].set(settings.seconds);
    }
    function update(onlyTime) {
      var active = L.isActive(timers.countdown);
      if (!onlyTime) {
        var wasHidden = setup.hidden;
        setup.hidden = panel.hidden = active;
        display.node.hidden = !active;
        if (wasHidden && !active) place();
        quick.forEach(function (b) {
          var on = !settings.hours && !settings.seconds && settings.minutes === Number(b.textContent);
          b.classList.toggle("on", on);
          b.setAttribute("aria-pressed", String(on));
        });
        keys.update(active || countdownSeconds() > 0, active);
      }
      display.update(timers.countdown.isRunning ? "" : t("paused"), Date.now());
    }
    return { node: node, update: update, mode: "countdown", resize: function () { place(); update(); }, show: function () {
      place();
      update();
      if (!seen.timer) {
        markSeen("timer");
        introSheet(t("timer"), [introPage("focus", "timer_onboarding")]);
      }
    } };
  }

  // ---------------------------------------------------------------- focus

  function buildFocus() {
    var display = reading("pomodoro", "flipPomodoro"), keys = controls("pomodoro");
    function turned() { setDurations(wheels[0].value(), wheels[1].value(), wheels[2].value()); }
    var wheels = [wheel(t("work"), t("min"), 1, 60, turned), wheel(t("short_break"), t("min"), 1, 30, turned), wheel(t("long_break"), t("min"), 1, 60, turned)];
    var setup = h("div.wheels", { dir: "ltr" }, wheels.map(function (w) { return w.node; }));
    var names = h("div.choices.scroll"), status = h("p.status");
    var picker = h("div.preset-line", null, names, iconButton("sliders", t("pomodoro_presets"), openPresets));
    var node = timerScreen(t("focus"), [
      iconButton("chart", t("history"), openPomodoroHistory),
      iconButton("info", t("pomodoro_guide_title"), openPomodoroGuide)
    ], { reading: [setup, display.node], panel: [picker, status], controls: keys.node });
    var welcome = h("div.welcome");
    node.append(welcome);

    function place() {
      var p = currentPreset();
      wheels[0].set(p.workMinutes); wheels[1].set(p.breakMinutes); wheels[2].set(p.longBreakMinutes);
    }
    function update(onlyTime) {
      var timer = timers.pomodoro, active = L.isActive(timer), isSetup = !active && !timer.waiting;
      var phase = t(timer.phase === "work" ? "work" : timer.phase === "shortBreak" ? "short_break" : "long_break");
      if (!onlyTime) {
        welcome.hidden = !!seen.focus;
        if (!seen.focus && !welcome.firstChild) {
          welcome.append(intro([introPage("focus", "pomodoro_principle_1"), introPage("cup", "pomodoro_principle_2"), introPage("chart", "pomodoro_principle_3"), introPage("sliders", "pomodoro_principle_4")],
            function () { markSeen("focus"); welcome.textContent = ""; update(); }));
        }
        setup.hidden = picker.hidden = !isSetup;
        display.node.hidden = isSetup;
        if (isSetup) {
          place();
          fill(names, orderedPresets().map(function (p) {
            var on = p.id === settings.preset;
            return h("button.choice" + (on ? ".on" : ""), { type: "button", "aria-pressed": String(on), onclick: function () { choosePreset(p.id); } }, p.name);
          }));
          var chosen = names.querySelector(".on");
          if (chosen) names.scrollLeft = chosen.offsetLeft - names.clientWidth / 2 + chosen.offsetWidth / 2;
        }
        status.textContent = timer.waiting ? t("press_play_to_start") : active && timer.phase === "work" && skipNextBreak ? t("next_break_will_be_skipped") : "";
        var trailing = null;
        if (timer.isRunning && timer.phase === "work") {
          trailing = { symbol: skipNextBreak ? "skipOn" : "skip", label: t("skip"), isOn: !!skipNextBreak, run: function () { skipNextBreak = !skipNextBreak; timersChanged(); } };
        } else if (timer.isRunning) trailing = { symbol: "end", label: t("skip"), run: skipBreak };
        keys.update(true, !isSetup, trailing);
      }
      display.update(timer.waiting ? t("next_session") + " · " + phase : timer.isRunning ? phase : phase + " · " + t("paused"), Date.now());
    }
    return { node: node, update: update, mode: "pomodoro", show: update, resize: function () { update(); } };
  }

  function openPresets() {
    sheet(t("select_preset"), function (api) {
      fill(api.left, iconButton("plus", t("new_preset"), function () { api.close(); openNewPreset(); }));
      return h("div.page", null, orderedPresets().map(function (p, index) {
        var details = [p.workMinutes, p.breakMinutes, p.longBreakMinutes].join(" / ") + " " + t("min") + (p.currentStreak ? "  ·  " + t("streak") + " " + p.currentStreak : "");
        return h("div.row-line", null,
          row(p.name, details, p.id === settings.preset && icon("check"), { "aria-pressed": String(p.id === settings.preset), onclick: function () { choosePreset(p.id); api.close(); } }),
          index > 0 && iconButton("trash", t("delete") + ": " + p.name, function () {
            confirmDialog(t("delete_preset"), t("delete_preset_confirmation", p.name), t("delete"), function () {
              presets = presets.filter(function (other) { return other !== p; });
              write("presets", presets);
              if (settings.preset === p.id) choosePreset(presets[0].id); else screens.focus.update();
              api.refresh();
            });
          }));
      }));
    });
  }

  function stepper(title, value, from, to, change) {
    var output = h("output", null, unit(value, "minute"));
    var slider = h("input", { type: "range", min: String(from), max: String(to), value: String(value), "aria-label": title, oninput: function () {
      output.textContent = unit(Number(slider.value), "minute");
      change(Number(slider.value));
    } });
    return h("div.stepper", null, h("div", null, h("span", null, title), output), slider);
  }

  function openNewPreset() {
    var values = { work: 25, rest: 5, long: 15 }, save;
    var name = h("input.big-input", { type: "text", maxLength: 40, placeholder: t("preset_name_example"), "aria-label": t("preset_name"), oninput: check });
    function check() {
      var text = name.value.trim().toLowerCase();
      save.disabled = !text || window.DIETER_NAMES.default.indexOf(text) >= 0 || window.DIETER_NAMES.custom.indexOf(text) >= 0;
    }
    function submit() {
      var preset = newPreset(name.value.trim(), values.work, values.rest, values.long);
      presets.push(preset);
      choosePreset(preset.id);
      api.close();
    }
    var api = sheet(t("new_preset"), function () {
      return h("form.page", { onsubmit: function (e) { e.preventDefault(); if (!save.disabled) submit(); } }, caption(t("preset_name")), name, h("hr"),
        stepper(t("work"), 25, 1, 60, function (v) { values.work = v; }), h("hr"),
        stepper(t("short_break"), 5, 1, 30, function (v) { values.rest = v; }), h("hr"),
        stepper(t("long_break"), 15, 1, 60, function (v) { values.long = v; }), h("hr"));
    }, { close: false, keep: true });
    save = h("button.plain.strong", { type: "button", onclick: submit }, t("save"));
    api.left.append(iconButton("close", t("cancel"), api.close));
    api.right.append(save);
    check();
    name.focus();
  }

  function guide(title, heading, lead, pointsTitle, points, tipsTitle, tips) {
    sheet(title, function () {
      return h("div.page.guide", null, h("h2", null, heading), h("p.lead", null, lead),
        section(pointsTitle, points.map(function (p, i) { return h("div.guide-line", null, h("b", null, String(i + 1)), h("div", null, h("h4", null, p[0]), h("p", null, p[1]))); })),
        section(tipsTitle, tips.map(function (tip) { return h("div.guide-line", null, h("b", null, "–"), h("p", null, tip)); })));
    });
  }
  function openPomodoroGuide() {
    guide(t("pomodoro_guide_title"), t("pomodoro_technique_title"), t("pomodoro_technique_subtitle"), t("how_it_works_title"),
      [[t("work_session_title"), t("work_session_description")], [t("short_break_title"), t("short_break_description")], [t("repeat_title"), t("repeat_description")], [t("long_break_title"), t("long_break_description")]],
      t("tips_title"), [t("tip_1"), t("tip_2"), t("tip_3"), t("tip_4")]);
  }
  function openHabitGuide() {
    guide(t("habit_building_guide"), t("science_based_habit_building"), t("build_lasting_habits"), t("key_principles"),
      [[t("info_start_small_title"), t("info_start_small_description")], [t("info_consistency_title"), t("info_consistency_description")], [t("info_create_triggers_title"), t("info_create_triggers_description")],
        [t("info_if_then_title"), t("info_if_then_description")], [t("info_identity_title"), t("info_identity_description")], [t("info_feedback_title"), t("info_feedback_description")]],
      t("tips_for_success"), [t("tip_1_text"), t("tip_2_text"), t("tip_3_text"), t("tip_4_text"), t("tip_5_text"), t("tip_6_text")]);
  }

  // ---------------------------------------------------------------- stopwatch

  function buildStopwatch() {
    var display = reading("stopwatch", "flipStopwatch"), keys = controls("stopwatch");
    var node = timerScreen(t("stopwatch"), [iconButton("history", t("stopwatch_history"), openStopwatchHistory)],
      { reading: display.node, panel: null, controls: keys.node });
    function update(onlyTime) {
      var timer = timers.stopwatch, active = L.isActive(timer);
      if (!onlyTime) keys.update(true, active);
      display.update(active && !timer.isRunning ? t("paused") : "", Date.now());
    }
    return { node: node, update: update, mode: "stopwatch", show: update, resize: function () { update(); } };
  }

  // ================================================================ history

  function stat(label, value, note_) {
    return h("div.stat", null, caption(label), h("strong", null, value), note_ && h("small", null, note_));
  }
  function hero(label, value, notes) {
    return h("div.hero", null, caption(label), h("strong", null, value), notes && h("p", null, notes));
  }
  function percentText(change) { return (change > 0 ? "+" : change < 0 ? "−" : "±") + Math.abs(change) + " %"; }
  function emptyState(symbol, title, message) { return h("div.empty", null, icon(symbol), h("h3", null, title), h("p", null, message)); }

  function timeframes(value, change) {
    return h("div.timeframes", null, ["week", "month", "year"].map(function (key) {
      return h("button" + (key === value ? ".on" : ""), { type: "button", "aria-pressed": String(key === value), onclick: function () { change(key); } }, upper(t(key)));
    }));
  }

  /** One bar per day or month, zeros included, with three grid lines and the average. */
  function barChart(list, timeframe, label, valueText, showAverage) {
    var max = Math.max.apply(null, list.map(function (b) { return b.value; }).concat(1));
    var steps = [1, 2, 5, 10, 15, 20, 30, 60, 90, 120, 180, 240, 300, 600, 1200, 1800, 3000, 6000, 12000, 30000];
    var step = steps.filter(function (s) { return s * 3 >= max; })[0] || Math.ceil(max / 3), top = Math.ceil(max / step) * step;
    var lines = [];
    for (var v = 0; v <= top; v += step) lines.push(h("i.grid-line", { style: "bottom:" + v / top * 100 + "%" }, h("span", null, String(v))));
    var average = list.reduce(function (s, b) { return s + b.value; }, 0) / list.length;
    if (showAverage && average > 0) lines.push(h("i.average", { style: "bottom:" + average / top * 100 + "%" }));
    return h("figure.chart.by-" + timeframe, { role: "img", "aria-label": label }, h("div.plot", null, lines, h("div.bars", null, list.map(function (b, i) {
      var name = timeframe === "year" ? format(b.date, { month: "long", year: "numeric" }) : format(b.date, { weekday: "short", day: "numeric", month: "short" });
      return h("div.bar" + (i === list.length - 1 ? ".now" : ""), { title: name + ": " + valueText(b.value) }, h("b", { style: "height:" + b.value / top * 100 + "%" }));
    }))), h("div.axis", null, list.map(function (b, i) {
      if (timeframe === "month") return h("span", null, i % 7 === 0 ? shortDay(b.date) : "");
      return h("span", null, format(b.date, timeframe === "year" ? { month: "narrow" } : { weekday: "narrow" }));
    })));
  }

  /** A square per day. counts = {day: number}; from = days before it stay empty. */
  function dayGrid(weeks, counts, from, isBinary) {
    var now = Date.now(), columns = L.gridWeeks(weeks, now), today = L.startOfDay(now), month = -1;
    var max = Math.max.apply(null, Object.keys(counts).map(function (k) { return counts[k]; }).concat(1));
    var table = h("div.day-columns", null, columns.map(function (week) {
      var m = new Date(week[0]).getMonth(), label = m !== month ? format(week[0], { month: "short" }) : "";
      month = m;
      return h("div.week", null, h("span.month", null, label), week.map(function (day) {
        if (day > today || day < from) return h("i.none");
        var count = counts[day] || 0, level = !count ? 0 : isBinary ? 4 : Math.min(4, Math.ceil(count / max * 4));
        return h("i.l" + level, { title: shortDay(day) + (count && !isBinary ? ": " + count : "") });
      }));
    }));
    var node = h("div.day-grid", { dir: "ltr", "aria-hidden": "true" }, h("div.weekdays", null, h("span.month"), ["mon", "", "wed", "", "fri", "", "sun"].map(function (d) { return h("span", null, d && t(d)); })), table);
    requestAnimationFrame(function () { table.scrollLeft = table.scrollWidth; });
    return node;
  }
  function gridLegend() {
    return h("div.legend", { "aria-hidden": "true" }, h("span", null, t("history_less")), [0, 1, 2, 3, 4].map(function (l) { return h("i.l" + l); }), h("span", null, t("history_more")));
  }
  function valueRow(title, detail, value) {
    return h("div.value-row", null, h("div", null, h("span", null, title), h("small", null, detail)), h("span", null, value));
  }

  function dayGroups(list, build, total) {
    var groups = [], byDay = {};
    list.forEach(function (s) {
      var day = L.startOfDay(s.endDate);
      if (!byDay[day]) groups.push(byDay[day] = { day: day, list: [] });
      byDay[day].list.push(s);
    });
    var LIMIT = 60, node = h("div"), shown = 0, more;
    function add() {
      groups.slice(shown, shown + LIMIT).forEach(function (g) {
        node.insertBefore(h("div.day-group", null, h("div.day-head", null, h("h4", null, upper(dayTitle(g.day))), h("span", null, total(g.list))), g.list.map(build)), more || null);
      });
      shown += LIMIT;
      if (more) more.hidden = shown >= groups.length;
    }
    more = h("button.plain", { type: "button", onclick: add }, t("history_more"));
    node.append(more);
    add();
    return node;
  }
  function sessionRow(title, detail, value, isStrong, remove) {
    return h("div.session" + (isStrong ? ".strong" : ""), null, h("i"), h("div", null, title && h("span", null, title), h("small", null, detail)), h("b", null, value), iconButton("trash", t("delete"), remove));
  }
  function range(s) { return timeText(s.endDate - s.duration * 1000) + " – " + timeText(s.endDate); }

  function openPomodoroHistory() {
    var timeframe = "week";
    sheet(t("history"), function (api) {
      var r = L.pomodoroHistory(sessions, timeframe, Date.now());
      if (r.isEmpty) return emptyState("focus", t("history_empty_title"), t("history_empty_body"));
      var phases = { work: t("work"), shortBreak: t("short_break"), longBreak: t("long_break") };
      var used = presets.slice(1).map(function (p) {
        var list = r.focus.filter(function (s) { return s.presetId === p.id; });
        return { name: p.name, count: list.length, minutes: list.reduce(function (sum, s) { return sum + Math.floor(s.duration / 60); }, 0) };
      }).filter(function (p) { return p.count; });
      return h("div.page.history", null, timeframes(timeframe, function (key) { timeframe = key; api.refresh(); }),
        hero(t("history_focus_time"), minutesText(r.minutes), t("history_sessions_count", r.focus.length) + (r.change == null ? "" : " · " + t("history_vs_previous", percentText(r.change)))),
        h("hr"),
        h("div.stats", null, stat(t("history_avg_day"), minutesText(r.average)), stat(t("history_streak"), String(r.streak), t("history_longest_streak", r.longestStreak)),
          stat(t("history_best_day"), r.best ? minutesText(r.best.minutes) : "–", r.best && shortDay(r.best.date)), stat(t("history_breaks"), minutesText(r.breakMinutes))),
        r.focus.length > 0 && section(t("history_focus_minutes"), barChart(r.buckets, timeframe, t("history_focus_minutes"), minutesText, true)),
        r.focus.length > 0 && timeframe !== "week" && section(t("history_activity"), dayGrid(timeframe === "year" ? 53 : 5, r.counts, 0), gridLegend()),
        used.length > 0 && section(t("history_presets"), used.map(function (p) { return valueRow(p.name, t("history_sessions_count", p.count), minutesText(p.minutes)); })),
        r.sessions.length > 0 && section(t("history_sessions"), dayGroups(r.sessions, function (s) {
          return sessionRow(s.taskName || phases[s.phase], range(s), minutesText(Math.floor(s.duration / 60)), s.phase === "work", function () {
            sessions = sessions.filter(function (other) { return other !== s; });
            write("sessions", sessions);
            api.refresh();
          });
        }, function (list) { return minutesText(list.reduce(function (sum, s) { return sum + (s.phase === "work" ? Math.floor(s.duration / 60) : 0); }, 0)); })));
    });
  }

  function openStopwatchHistory() {
    var taps = 0, tapped = 0;
    var api = sheet(t("stopwatch_history"), function (api) {
      fill(api.left, stopwatch.length > 0 && iconButton("trash", t("clear_history"), function () {
        confirmDialog(t("clear_history"), t("clear_history_confirmation"), t("clear_history"), function () { stopwatch = []; write("stopwatch", stopwatch); api.refresh(); });
      }));
      if (!stopwatch.length) return emptyState("stopwatch", t("stopwatch_history_empty"), t("history_stopwatch_empty_body"));
      var list = stopwatch.slice().sort(function (a, b) { return b.endDate - a.endDate; });
      function sum(items) { return items.reduce(function (s, i) { return s + i.duration; }, 0); }
      var longest = list.reduce(function (a, b) { return b.duration > a.duration ? b : a; }), today = L.startOfDay(Date.now());
      return h("div.page.history", null, hero(t("history_total"), L.clockText(sum(list)), t("history_sessions_count", list.length)), h("hr"),
        h("div.stats", null, stat(t("history_average"), L.clockText(sum(list) / list.length)), stat(t("history_longest"), L.clockText(longest.duration), shortDay(longest.endDate)),
          stat(t("today"), L.clockText(sum(list.filter(function (s) { return s.endDate >= today; }))))),
        section(t("history_sessions"), dayGroups(list, function (s) {
          return sessionRow("", range(s), L.clockText(s.duration), true, function () {
            stopwatch = stopwatch.filter(function (other) { return other !== s; });
            write("stopwatch", stopwatch);
            api.refresh();
          });
        }, function (items) { return L.clockText(sum(items)); })));
    });
    tripleTap(api.dialog.querySelector("h2"), function () { greeting(null, "Umarım en kısa zamanda bu özelliği kullanmayı bırakırsın.", "OB Başarılar Diler."); });
  }

  function tripleTap(node, run) {
    node.addEventListener("click", function (event) { if (event.detail === 3) run(); });
  }
  function greeting(symbol, text, title) {
    sheet(title || "Selam olsun...", function () { return h("div.greeting", null, symbol && icon(symbol), h("p", null, text)); }, { small: true });
  }

  // ================================================================ habits

  function findHabit(id) { return habits.filter(function (x) { return x.id === id; })[0]; }
  function activeHabits() {
    return habits.filter(function (x) { return x.isActive; }).sort(function (a, b) { return b.createdAt - a.createdAt; });
  }
  function habitsChanged() { saveHabits(); screens.habits.update(); }

  function doneButton(habit, className) {
    var done = L.isCompletedOn(habit, Date.now());
    return h("button.done-button" + (className || "") + (done ? ".on" : ""), {
      type: "button", "aria-pressed": String(done), "aria-label": habit.title + ", " + t(done ? "completed" : "tap_to_complete"),
      onclick: function () {
        var now = Date.now();
        L.setCompleted(habit, !L.isCompletedOn(habit, now), now, now);
        vibrate(15);
        habitsChanged();
        sheets.slice().forEach(function (s) { if (s.isHabit) s.refresh(); });
      }
    }, h("span", null, done && icon("check")));
  }
  function weekDots(habit) {
    return h("div.dots", { dir: "ltr", "aria-hidden": "true" }, L.lastSevenDays(habit, Date.now()).map(function (d) {
      return h("i" + (d.done ? ".done" : d.scheduled ? ".open" : ""));
    }));
  }

  function buildHabits() {
    var list = h("div.habit-list"), shownDay = 0;
    var add = h("button.add-button", { type: "button", "aria-label": t("add_habit"), title: t("add_habit"), onclick: function () { openHabitForm(); } }, icon("plus"), h("span", null, t("add_habit")));
    var welcome = h("div.welcome");
    var node = h("section.screen.habits", { hidden: true, "aria-label": t("habits") }, h("div.column", null,
      header(t("habits"), [iconButton("chart", t("history"), openHabitHistory), iconButton("info", t("habit_building_guide"), openHabitGuide)]), list, add), welcome);

    function rows(items) {
      return items.map(function (x) {
        var streak = L.isAutomatic(x, Date.now()) ? t("automatic") : t("streak") + " " + x.currentStreak;
        return h("div.habit", null, doneButton(x), h("button.habit-open", { type: "button", onclick: function () { openHabit(x.id); } },
          h("span.habit-name", null, h("span", null, x.title), x.identityStatement && h("small", null, x.identityStatement)),
          h("span.habit-week", null, weekDots(x), h("small", null, streak))));
      });
    }
    function update() {
      welcome.hidden = !!seen.habits;
      if (!seen.habits && !welcome.firstChild) {
        welcome.append(intro([introPage("shrink", "principle_start_small"), introPage("calendar", "principle_consistency"), introPage("loop", "principle_create_triggers"),
          introPage("turn", "principle_if_then"), introPage("person", "principle_identity"), introPage("star", "principle_reward")],
          function () { markSeen("habits"); welcome.textContent = ""; update(); }));
      }
      var now = Date.now(), all = activeHabits();
      shownDay = L.startOfDay(now);
      var due = all.filter(function (x) { return L.isScheduled(x.daysOfWeek, now); }), others = all.filter(function (x) { return due.indexOf(x) < 0; });
      if (!all.length) return fill(list, h("div.empty", null, h("h3", null, t("start_building_habits")), h("p", null, t("create_first_habit_description"))));
      var top = list.scrollTop;
      fill(list,
        due.length > 0 && h("div.habit-group", null, h("div.day-head", null, h("h4", null, upper(t("today"))), h("span", null, due.filter(function (x) { return L.isCompletedOn(x, now); }).length + " / " + due.length)), rows(due)),
        others.length > 0 && h("div.habit-group", null, h("div.day-head", null, h("h4", null, upper(t("habits_other_days")))), rows(others)));
      list.scrollTop = top;
    }
    return { node: node, update: update, show: update, resize: function () {}, newDay: function () { if (shownDay !== L.startOfDay(Date.now())) { refreshStreaks(); update(); } } };
  }
  function refreshStreaks() { habits.forEach(function (x) { L.recalculate(x, Date.now()); }); }

  function openHabit(id) {
    var api = sheet(findHabit(id).title, function (api) {
      var x = findHabit(id), now = Date.now();
      api.title(x.title);
      var days = Math.min(L.AUTOMATIC_DAYS, L.daysSinceStart(x, now)), marks = [], counts = {};
      for (var i = 0; i <= L.AUTOMATIC_DAYS; i++) marks.push(h("i" + (i % 7 === 0 ? ".major" : "") + (i < days ? ".passed" : i === days ? ".needle" : "")));
      x.completionDates.forEach(function (d) { counts[L.startOfDay(d)] = 1; });
      var texts = [["tiny_action", x.tinyAction], ["identity", x.identityStatement], ["cue", x.cue], ["if_then", x.ifThenStatement], ["reward", x.reward], ["why_important", x.description]].filter(function (p) { return p[1]; });
      return h("div.page.habit-page", null,
        h("div.habit-done", null, doneButton(x, ".large"), h("p", { "aria-hidden": "true" }, t(L.isCompletedOn(x, now) ? "completed" : "tap_to_complete"))),
        h("div.stats.large", null, stat(t("streak"), String(x.currentStreak)), stat(t("total"), String(x.totalCompletions)), stat(t("days"), String(L.daysSinceStart(x, now)))),
        h("div.block", null, caption(t("progress_to_automaticity")), h("div.scale", { "aria-hidden": "true" }, marks),
          h("p.note.split", null, h("span", null, L.isAutomatic(x, now) ? t("habit_is_automatic") : days < L.AUTOMATIC_DAYS ? L.AUTOMATIC_DAYS - days + " " + t("days_until_automatic") : ""), h("span", null, days + " / " + L.AUTOMATIC_DAYS))),
        h("div.block", null, caption(t("activity")), dayGrid(18, counts, L.startOfDay(x.createdAt), true)),
        texts.length > 0 && h("div.texts", null, h("hr"), texts.map(function (p) { return h("div", null, caption(t(p[0])), h("p", null, p[1])); })),
        h("div.section", null, texts.length === 0 && h("hr"),
          "Notification" in window && toggle(t("enable_notifications"), t("web_reminder_note"), hasReminder(x), function (on) {
            return (on ? askForNotifications() : Promise.resolve(true)).then(function (ok) {
              x.notificationsEnabled = on && ok;
              saveHabits();
              return ok;
            });
          }),
          row(t("web_calendar"), t("web_calendar_note"), icon("calendar"), { onclick: function () {
          download(L.calendarFile(x, Date.now()), "text/calendar", x.title.replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-+|-+$/g, "").slice(0, 40) + ".ics");
        } })));
    });
    api.isHabit = true;
    api.left.append(iconButton("pencil", t("edit_habit"), function () { openHabitForm(findHabit(id), api); }));
  }

  function openHabitForm(habit, parent) {
    var draft = Object.assign({}, habit || L.newHabit(Date.now())), save, api;
    draft.daysOfWeek = draft.daysOfWeek.slice();
    var name = h("input.big-input", { type: "text", maxLength: 120, value: draft.title, placeholder: t("read_daily_example"), "aria-label": t("habit_name"), oninput: function () { draft.title = name.value; check(); } });
    name.value = draft.title;
    function check() { save.disabled = !draft.title.trim(); }
    function submit() {
      draft.title = draft.title.trim();
      if (habit) Object.assign(habit, draft); else habits.push(draft);
      L.recalculate(habit || draft, Date.now());
      habitsChanged();
      if (parent) parent.refresh();
      api.close();
    }
    var days = h("div.days", null, [["mon", 1], ["tue", 2], ["wed", 3], ["thu", 4], ["fri", 5], ["sat", 6], ["sun", 0]].map(function (d) {
      var button = h("button", { type: "button", "aria-pressed": String(draft.daysOfWeek.indexOf(d[1]) >= 0), onclick: function () {
        var on = draft.daysOfWeek.indexOf(d[1]) >= 0;
        // The last day stays: a habit needs one.
        if (on && draft.daysOfWeek.length > 1) draft.daysOfWeek = draft.daysOfWeek.filter(function (x) { return x !== d[1]; });
        else if (!on) draft.daysOfWeek = draft.daysOfWeek.concat(d[1]).sort();
        button.setAttribute("aria-pressed", String(draft.daysOfWeek.indexOf(d[1]) >= 0));
      } }, t(d[0]));
      return button;
    }));
    var time = h("input", { type: "time", "aria-label": t("time"), oninput: setTime });
    function setTime() {
      var parts = time.value.split(":");
      if (parts.length < 2) return;
      var d = new Date();
      d.setHours(Number(parts[0]), Number(parts[1]), 0, 0);
      draft.scheduledTime = d.getTime();
    }
    var at = draft.scheduledTime == null ? null : new Date(draft.scheduledTime);
    time.value = at ? L.two(at.getHours()) + ":" + L.two(at.getMinutes()) : "10:00";
    var timeRow = row(t("time"), null, time);
    timeRow.hidden = !at;
    function field(key, label, example, help) {
      var input = h("textarea", { rows: 1, maxLength: 500, placeholder: example ? t(example) : "", "aria-label": t(label), oninput: grow });
      input.value = draft[key];
      function grow() { draft[key] = input.value; input.style.height = "auto"; input.style.height = input.scrollHeight + "px"; }
      return h("div.field", null, caption(t(label)), input, h("hr"), help && h("p.note", null, t(help)));
    }
    var hasDetails = ["description", "identityStatement", "tinyAction", "cue", "ifThenStatement", "reward"].some(function (k) { return draft[k]; });
    var details = h("details.details", { open: hasDetails }, h("summary", null, t("habit_optional_details"), icon("down")),
      field("tinyAction", "tiny_action_label", "tiny_action_example", "start_small_description"),
      field("identityStatement", "identity_statement", "identity_statement_example", "identity_based_description"),
      field("cue", "cue", "cue_example"), field("ifThenStatement", "if_then_statement", "if_then_example"),
      field("reward", "reward", "reward_example"), field("description", "why_important"));

    api = sheet(t(habit ? "edit_habit" : "new_habit"), function () {
      return h("form.page", { onsubmit: function (e) { e.preventDefault(); if (!save.disabled) submit(); } }, caption(t("habit_name")), name, h("hr"),
        h("div.block.days-block", null, caption(t("days_of_week")), days), h("hr"),
        toggle(t("set_specific_time"), null, !!at, function (on) { timeRow.hidden = !on; if (on) setTime(); else draft.scheduledTime = null; }), timeRow,
        "Notification" in window && toggle(t("enable_notifications"), t("web_reminder_note"), hasReminder(draft), function (on) {
          return (on ? askForNotifications() : Promise.resolve(true)).then(function (ok) {
            draft.notificationsEnabled = on && ok;
            return ok;
          });
        }), details,
        habit && h("button.delete", { type: "button", onclick: function () {
          confirmDialog(t("delete_habit"), t("delete_habit_confirmation"), t("delete"), function () {
            habits = habits.filter(function (x) { return x.id !== habit.id; });
            habitsChanged();
            api.close();
            if (parent) parent.close();
          });
        } }, t("delete_habit")));
    }, { close: false, keep: true });
    save = h("button.plain.strong", { type: "button", onclick: submit }, t(habit ? "save" : "create"));
    api.left.append(iconButton("close", t("cancel"), api.close));
    api.right.append(save);
    check();
    if (!habit) name.focus();
  }

  function openHabitHistory() {
    var timeframe = "week";
    sheet(t("history"), function (api) {
      var list = activeHabits();
      if (!list.length) return emptyState("habits", t("history_habits_empty_title"), t("history_habits_empty_body"));
      var r = L.habitHistory(list, timeframe, Date.now());
      function rate(v) { return v == null ? "–" : Math.round(v * 100) + " %"; }
      return h("div.page.history", null, timeframes(timeframe, function (key) { timeframe = key; api.refresh(); }),
        hero(t("total_completions"), String(r.total), r.change != null && t("history_vs_previous", percentText(r.change))), h("hr"),
        h("div.stats", null, stat(t("history_on_schedule"), rate(r.rate)), stat(t("history_streak"), String(r.streak), t("history_longest_streak", r.longestStreak)), stat(t("active_habits"), String(list.length))),
        r.total > 0 && section(t("completions_over_time"), barChart(r.buckets, timeframe, t("completions_over_time"), String)),
        timeframe !== "week" && section(t("history_activity"), dayGrid(timeframe === "year" ? 53 : 5, r.counts, 0), gridLegend()),
        section(t("habit_statistics"), r.habits.map(function (x) {
          return h("div.value-row", null, h("div", null, h("span", null, x.habit.title), h("small", null, x.count + " " + t("completions") + (x.habit.currentStreak ? " · " + t("history_streak") + " " + x.habit.currentStreak : ""))),
            h("div.end", null, h("span", null, rate(x.rate)), weekDots(x.habit)));
        })));
    });
  }

  /** Reminders work while the page is open. A reminder that was missed for 15 minutes is dropped. */
  function checkReminders() {
    var now = Date.now(), sent = read("reminded", {});
    habits.forEach(function (x) {
      var due = L.dueReminder(x, now, 900000);
      if (!due || sent[x.id] === due) return;
      sent[x.id] = due;
      write("reminded", sent);
      notify(x.title, x.tinyAction || x.description || t("habit_reminder"), "habit-" + x.id, "habits");
    });
    screens.habits.newDay();
  }

  // ================================================================ settings

  function download(text, type, name) {
    var url = URL.createObjectURL(new Blob([text], { type: type + ";charset=utf-8" }));
    var link = h("a", { href: url, download: name || "dieter" });
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 10000);
  }

  function miniClock(face) {
    if (face === "flip") return h("span.mini-flip", { "aria-hidden": "true" }, h("b", null, "10"), h("b", null, "08"));
    return h("span.mini-clock", { "aria-hidden": "true" }, h("i.m1"), h("i.m2"), h("i.m3"));
  }
  function sample(name, isOn, th, face, choose) {
    var box = h("span.sample-box", null, miniClock(face));
    if (th) setVars(box, th);
    return h("button.sample" + (isOn ? ".on" : ""), { type: "button", "aria-pressed": String(isOn), onclick: choose }, box, h("span", null, name), h("i"));
  }

  /** Settings of the phone app under their names there, for the backup file. */
  var BACKUP_KEYS = {
    selectedThemeIndex: "themeIndex", countdownHours: "hours", countdownMinutes: "minutes", countdownSeconds: "seconds", keepScreenAwake: "keepAwake",
    showDate: "showDate", horizontalNumbers: "horizontalNumbers", notificationSound: "sound", skipBreaks: "skipBreaks", hapticFeedback: "haptics", clockFace: "clockFace",
    flipOnOtherScreens: "flipOn", flipPomodoro: "flipPomodoro", flipTimer: "flipTimer", flipStopwatch: "flipStopwatch"
  };
  var DIRECTIONS = ["countDown", "countUp"];

  function exportBackup() {
    var out = { timerCountDirection: DIRECTIONS[settings.countUp ? 1 : 0] }, now = new Date();
    Object.keys(BACKUP_KEYS).forEach(function (key) { out[key] = settings[BACKUP_KEYS[key]]; });
    var text = L.makeBackup({ habits: habits, presets: presets, sessions: sessions, stopwatch: stopwatch }, out, now.getTime());
    download(text, "application/json", "DieterClock-Backup-" + now.getFullYear() + "-" + L.two(now.getMonth() + 1) + "-" + L.two(now.getDate()) + ".json");
    toast(t("backup_export_success"));
  }
  function importBackup(file) {
    return file.text().then(function (text) {
      var backup = L.readBackup(text), s = backup.settings;
      if (backup.data.habits) habits = backup.data.habits;
      if (backup.data.presets) presets = backup.data.presets.map(function (p) { return Object.assign(newPreset(p.name, 25, 5, 15), p); });
      if (backup.data.sessions) sessions = backup.data.sessions;
      if (backup.data.stopwatch) stopwatch = backup.data.stopwatch;
      Object.keys(BACKUP_KEYS).forEach(function (key) {
        var name = BACKUP_KEYS[key];
        if (typeof s[key] === typeof DEFAULTS[name]) settings[name] = s[key];
      });
      if (DIRECTIONS.indexOf(s.timerCountDirection) >= 0) settings.countUp = s.timerCountDirection === "countUp";
      cleanSettings();
      refreshStreaks();
      preparePresets();
      saveSettings(); saveHabits(); write("presets", presets); write("sessions", sessions); write("stopwatch", stopwatch);
      if (habits.length) markSeen("habits");
      setUpPomodoro();
      if (!L.isActive(timers.countdown)) timers.countdown.total = countdownSeconds();
      settingsChanged();
      toast(t("backup_import_success"));
    }).catch(function () { toast(t("backup_invalid_file")); });
  }
  function cleanSettings() {
    function limit(key, max) { var v = settings[key]; if (!(v >= 0 && v <= max && v % 1 === 0)) settings[key] = DEFAULTS[key]; }
    limit("themeIndex", THEMES.length - 1); limit("hours", 23); limit("minutes", 59); limit("seconds", 59);
    if (["analog", "flip"].indexOf(settings.clockFace) < 0) settings.clockFace = "analog";
    if (["default", "bell", "chime", "tone", "none"].indexOf(settings.sound) < 0) settings.sound = "default";
  }

  function settingsChanged() {
    saveSettings();
    applyTheme();
    updateWakeLock();
    TABS.forEach(function (name) { screens[name].update(); });
  }

  function openSettings(tab) {
    var tabs = ["theme_tab", "general_tab", "backup", "about_tab"], index = tab || 0;
    function set(key, api) { return function (value) { settings[key] = value; settingsChanged(); if (api) api.refresh(); }; }

    function themePage(api) {
      var th = adapted(THEMES[settings.themeIndex]);
      return [section(t("clock_face_section"), h("div.samples.two", null, ["analog", "flip"].map(function (face) {
        return sample(t("clock_face_" + face), settings.clockFace === face, th, face, function () { set("clockFace", api)(face); });
      })), settings.clockFace === "flip" && toggle(t("flip_other_screens"), null, settings.flipOn, function (on) {
        if (on && !settings.flipPomodoro && !settings.flipTimer && !settings.flipStopwatch) settings.flipPomodoro = settings.flipTimer = settings.flipStopwatch = true;
        set("flipOn", api)(on);
      }), settings.clockFace === "flip" && settings.flipOn && [["flipPomodoro", "pomodoro"], ["flipTimer", "timer"], ["flipStopwatch", "stopwatch"]].map(function (item) {
        return row(t(item[1]), null, settings[item[0]] && icon("check"), { "aria-pressed": String(settings[item[0]]), onclick: function () {
          settings[item[0]] = !settings[item[0]];
          if (!settings.flipPomodoro && !settings.flipTimer && !settings.flipStopwatch) settings.flipOn = false;
          settingsChanged();
          api.refresh();
        } });
      })), section(t("theme_selection"), h("div.samples", null, THEMES.map(function (item, i) {
        return sample(t(item.name), settings.themeIndex === i, item, settings.clockFace, function () { set("themeIndex", api)(i); });
      })))];
    }
    function generalPage(api) {
      return [section(null,
        "wakeLock" in navigator && toggle(t("keep_screen_awake"), t("keep_screen_awake_description"), settings.keepAwake, set("keepAwake")),
        choice(t("notification_sound"), t("notification_sound_description"), ["default", "bell", "chime", "tone", "none"].map(function (s) { return [s, t(s)]; }), settings.sound, function (value) {
          set("sound")(value);
          unlockAudio();
          playEnd();
        }),
        "Notification" in window && toggle(t("notifications"), t("web_notifications_note"), settings.notifications && Notification.permission === "granted", function (on) {
          return (on ? askForNotifications() : Promise.resolve(true)).then(function (ok) { set("notifications")(on && ok); return ok; });
        }),
        canVibrate && toggle(t("haptic_feedback"), t("haptic_feedback_description"), settings.haptics, function (on) { set("haptics")(on); vibrate(30); }),
        choice(t("web_language"), null, Object.keys(LANGUAGES).map(function (code) { return [code, LANGUAGES[code]]; }), lang, function (code) {
          settings.language = code;
          saveSettings();
          try { sessionStorage.setItem("dieter.settings-tab", "1"); } catch (e) { /* The page just opens on the clock. */ }
          location.reload();
        })),
      section(t("clock"), toggle(t("show_date"), t("show_date_description"), settings.showDate, set("showDate")),
        settings.clockFace === "analog" && toggle(t("horizontal_numbers"), t("horizontal_numbers_description"), settings.horizontalNumbers, set("horizontalNumbers"))),
      section(t("timer"), choice(t("timer_count_direction_title"), t("timer_count_direction_description"),
        [["down", t("timer_count_direction_count_down")], ["up", t("timer_count_direction_count_up")]], settings.countUp ? "up" : "down", function (v) { set("countUp")(v === "up"); })),
      section(t("focus"), toggle(t("skip_breaks"), t("skip_breaks_description"), settings.skipBreaks, set("skipBreaks")))];
    }
    function backupPage(api) {
      var input = h("input", { type: "file", accept: ".json,application/json", hidden: true, onchange: function () {
        var file = input.files[0];
        input.value = "";
        if (file) importBackup(file).then(api.refresh);
      } });
      return [h("p.lead", null, t("web_data_note")), section(t("backup"),
        row(t("export_data"), t("export_data_subtitle"), icon("save"), { onclick: exportBackup }),
        row(t("import_data"), t("import_data_subtitle"), icon("up"), { onclick: function () { input.click(); } }), input,
        h("p.note", null, t("web_backup_note")))];
    }
    function link(title, detail, address) {
      return h("a.row", { href: address, target: address[0] === "/" ? null : "_blank", rel: "noopener" }, h("span.row-text", null, h("span", null, title), detail && h("small", null, detail)), icon("out"));
    }
    function aboutPage() {
      var name = h("h2", null, t("dieter_clock")), idea = h("section.section.idea", null, caption(t("design_philosophy"), "h3"), h("p", null, t("design_philosophy_text")));
      tripleTap(name, function () { greeting("heart", "DSK'ya sevgilerle..."); });
      tripleTap(idea, function () { greeting("location", "Üreğil bir gün sen de Londra olacaksın :)"); });
      return [h("div", null, name, h("p.lead", null, t("by_developer"))), idea,
        section(null, h("hr"), link(t("website"), "oguzhanbilgin.com", "/Developer/"), link(t("privacy_policy"), null, "/DieterClock/Privacy_Policy/")),
        h("a.pill", { href: "https://buymeacoffee.com/obilginozi", target: "_blank", rel: "noopener" }, icon("cup"), t("buy_me_a_coffee"))];
    }

    sheet(t("settings"), function (api) {
      return h("div.page.settings", null, h("div.timeframes", null, tabs.map(function (key, i) {
        return h("button" + (i === index ? ".on" : ""), { type: "button", "aria-pressed": String(i === index), onclick: function () { index = i; api.refresh(); api.body.scrollTop = 0; } }, upper(t(key)));
      })), [themePage, generalPage, backupPage, aboutPage][index](api));
    });
  }

  // ---------------------------------------------------------------- screen stays on

  var wakeLock = null;
  function updateWakeLock() {
    if (!("wakeLock" in navigator)) return;
    if (settings.keepAwake && !document.hidden && !wakeLock) {
      wakeLock = navigator.wakeLock.request("screen").then(function (lock) {
        lock.addEventListener("release", function () { wakeLock = null; });
        return lock;
      }).catch(function () { wakeLock = null; });
    } else if (!settings.keepAwake && wakeLock) {
      wakeLock.then(function (lock) { if (lock) lock.release(); });
    }
  }

  // ================================================================ tabs and start

  function show(name) {
    if (TABS.indexOf(name) < 0) name = "clock";
    if (name === current) return;
    if (current) {
      screens[current].node.hidden = true;
      if (screens[current].hide) screens[current].hide();
    }
    current = name;
    screens[name].node.hidden = false;
    screens[name].show();
    tabButtons.forEach(function (b) {
      if (b.dataset.tab === name) b.setAttribute("aria-current", "page"); else b.removeAttribute("aria-current");
    });
    if (location.hash.slice(1) !== name && (name !== "clock" || location.hash)) history.replaceState(null, "", "#" + name);
    updateTitle(Date.now());
  }
  var tabButtons = TABS.map(function (name) {
    return h("button", { type: "button", "data-tab": name, onclick: function () { show(name); } }, icon(name), h("span"));
  });

  function start() {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
    cleanSettings();
    refreshStreaks();
    preparePresets();
    if (!L.isActive(timers.countdown)) timers.countdown.total = countdownSeconds();
    applyTheme();
    screens.timer = buildTimer(); screens.focus = buildFocus(); screens.clock = buildClock(); screens.habits = buildHabits(); screens.stopwatch = buildStopwatch();
    if (!L.isActive(timers.pomodoro)) timers.pomodoro.total = phaseSeconds(timers.pomodoro.phase);
    tabButtons.forEach(function (b) { b.lastChild.textContent = t(b.dataset.tab); });
    fill(root,
      h("nav.tabs", { "aria-label": "Dieter Clock" }, h("span.brand", null, "Dieter Clock"), h("div.tab-list", null, tabButtons), iconButton("gear", t("settings"), function () { openSettings(); })),
      h("main", null, TABS.map(function (name) { return screens[name].node; })));

    tick(); // Settles what ended while the page was closed.
    TABS.forEach(function (name) { screens[name].update(); });
    show(location.hash.slice(1) || "clock");
    updateTicking();
    updateWakeLock();
    checkReminders();
    setInterval(checkReminders, 20000);

    addEventListener("hashchange", function () { show(location.hash.slice(1)); });
    new ResizeObserver(function () { screens[current].resize(); }).observe(root);
    darkMode.addEventListener("change", settingsChanged);
    document.addEventListener("visibilitychange", function () {
      if (document.hidden) return;
      tick();
      screens[current].update();
      updateWakeLock();
      checkReminders();
    });
    // Another tab changed something. Its timers and lists are the newest.
    addEventListener("storage", function (event) {
      if (!event.key || event.key.indexOf("dieter.") !== 0 || event.key === "dieter.reminded") return;
      load();
      preparePresets();
      settingsChanged();
      updateTicking();
      updateTimerScreens();
    });
    document.addEventListener("keydown", function (event) {
      var mode = screens[current].mode;
      if (event.key !== " " || !mode || document.querySelector("dialog[open]") || /BUTTON|INPUT|TEXTAREA|SELECT/.test(event.target.tagName)) return;
      event.preventDefault();
      if (timers[mode].isRunning) pauseTimer(mode); else startTimer(mode);
    });
    swipeTabs();

    try {
      var tab = sessionStorage.getItem("dieter.settings-tab");
      if (tab) { sessionStorage.removeItem("dieter.settings-tab"); openSettings(Number(tab)); }
    } catch (e) { /* No storage: nothing to open. */ }
    if ("serviceWorker" in navigator) navigator.serviceWorker.register("/DieterClock/sw.js", { scope: "/DieterClock/" }).catch(function () {});
  }

  /** A clearly sideways swipe goes to the next screen. */
  function swipeTabs() {
    var from = null;
    root.addEventListener("touchstart", function (e) {
      from = e.touches.length === 1 && !e.target.closest(".scroll, .welcome") ? { x: e.touches[0].clientX, y: e.touches[0].clientY } : null;
    }, { passive: true });
    root.addEventListener("touchend", function (e) {
      if (!from) return;
      var x = e.changedTouches[0].clientX - from.x, y = e.changedTouches[0].clientY - from.y;
      if (Math.abs(x) < 100 || Math.abs(x) < Math.abs(y) * 2) return;
      var next = TABS.indexOf(current) + ((x < 0) === (document.documentElement.dir !== "rtl") ? 1 : -1);
      if (TABS[next]) show(TABS[next]);
    }, { passive: true });
  }

  load();
  lang = preferredLanguage();
  applyTheme();
  fetch("/DieterClock/i18n/" + lang + ".json").then(function (r) {
    if (!r.ok) throw new Error("no texts");
    return r.json();
  }).catch(function () {
    lang = "en";
    return fetch("/DieterClock/i18n/en.json").then(function (r) { return r.json(); });
  }).then(function (texts) { strings = texts; start(); });
})();
