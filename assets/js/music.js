/*
 * Scroll scenes for the artist pages. No libraries.
 *
 * Every [data-scene] gets --p, its scroll progress from 0 to 1. The CSS does
 * the rest. A scene with [data-line] children also marks the current line and
 * announces it with a "scene:line" event; data-weight="3" gives a line three
 * times the scroll distance of the others.
 * Without JavaScript, or with "reduce motion", the pages are plain and static.
 */
(function () {
  "use strict";

  // Split big lettering so each letter can tilt on its own. The text itself
  // stays available to screen readers in an unsplit copy.
  document.querySelectorAll("[data-letters]").forEach(function (el) {
    var text = el.textContent;
    var copy = document.createElement("span");
    var art = document.createElement("span");
    var n = 0;
    copy.className = "visually-hidden";
    copy.textContent = text;
    art.setAttribute("aria-hidden", "true");
    text.split(" ").forEach(function (word, w) {
      var box = document.createElement("span");
      if (w) art.appendChild(document.createTextNode(" "));
      box.className = "word";
      Array.from(word).forEach(function (letter) {
        var s = document.createElement("span");
        s.className = "letter";
        s.textContent = letter;
        s.style.setProperty("--j", Math.sin(++n * 2.4).toFixed(2));
        box.appendChild(s);
      });
      art.appendChild(box);
    });
    el.textContent = "";
    el.appendChild(copy);
    el.appendChild(art);
  });

  // Apple Music loads behind the open Spotify player, so its tab is ready when it is chosen.
  // It starts after Spotify has loaded; "loading=lazy" still keeps back the players that are
  // far below the screen, which saves data on a phone.
  if (!(navigator.connection && navigator.connection.saveData)) {
    document.querySelectorAll(".player").forEach(function (player) {
      var frames = player.querySelectorAll("iframe");
      var apple = player.querySelectorAll("input")[1];
      // While it is not seen, the keyboard and screen readers skip it too.
      function sync() { frames[1].inert = !apple.checked; }
      function prepare() { frames[1].classList.add("is-ready"); }
      sync();
      player.addEventListener("change", sync);
      // The browser can bring back the chosen tab after a reload.
      window.addEventListener("pageshow", sync);
      frames[0].addEventListener("load", prepare, { once: true });
      // In case Spotify is blocked or was faster than this script.
      window.addEventListener("load", function () { setTimeout(prepare, 5000); });
    });
  }

  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  var scenes = Array.prototype.map.call(document.querySelectorAll("[data-scene]"), function (el) {
    var total = 0;
    var lines = Array.prototype.map.call(el.querySelectorAll("[data-line]"), function (line) {
      var weight = Number(line.dataset.weight) || 1;
      total += weight;
      return { el: line, weight: weight, start: total - weight };
    });
    return { el: el, lines: lines, total: total, p: -1 };
  });
  var queued = false;

  function update() {
    queued = false;
    var vh = window.innerHeight;
    var rects = scenes.map(function (s) { return s.el.getBoundingClientRect(); });
    scenes.forEach(function (s, i) {
      var p = -rects[i].top / Math.max(1, rects[i].height - vh);
      p = Math.round(Math.min(1, Math.max(0, p)) * 10000) / 10000;
      if (p === s.p) return;
      s.p = p;
      s.el.style.setProperty("--p", p);
      if (!s.lines.length) return;
      var at = p * s.total;
      var now = 0;
      s.lines.forEach(function (line, k) { if (at >= line.start) now = k; });
      s.el.dataset.now = now;
      s.lines.forEach(function (line, k) {
        // Each line settles quickly, then holds until the next one.
        var q = Math.min(1, Math.max(0, (at - line.start) * 2));
        line.el.classList.toggle("is-now", k === now);
        line.el.classList.toggle("is-past", k < now);
        line.el.style.setProperty("--q", q.toFixed(3));
      });
      s.el.dispatchEvent(new CustomEvent("scene:line", {
        detail: { line: s.lines[now].el, progress: Math.min(1, (at - s.lines[now].start) / s.lines[now].weight) }
      }));
    });
  }

  function queue() {
    if (queued) return;
    queued = true;
    requestAnimationFrame(update);
  }

  document.documentElement.classList.add("motion");
  window.addEventListener("scroll", queue, { passive: true });
  window.addEventListener("resize", queue);
  update();
})();
