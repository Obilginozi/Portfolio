/*
 * Scroll scenes for the artist pages. No libraries.
 *
 * Every [data-scene] gets --p, its scroll progress from 0 to 1. The CSS does
 * the rest. A scene with [data-line] children also marks the current line.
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

  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  var scenes = Array.prototype.map.call(document.querySelectorAll("[data-scene]"), function (el) {
    return { el: el, lines: el.querySelectorAll("[data-line]"), p: -1 };
  });
  var queued = false;

  function update() {
    queued = false;
    var vh = window.innerHeight;
    var rects = scenes.map(function (s) { return s.el.getBoundingClientRect(); });
    scenes.forEach(function (s, i) {
      var p = -rects[i].top / Math.max(1, rects[i].height - vh);
      p = Math.round(Math.min(1, Math.max(0, p)) * 1000) / 1000;
      if (p === s.p) return;
      s.p = p;
      s.el.style.setProperty("--p", p);
      var count = s.lines.length;
      if (!count) return;
      var now = Math.min(count - 1, Math.floor(p * count));
      s.el.dataset.now = now;
      s.lines.forEach(function (line, k) {
        // Each line settles in the first half of its turn, then holds.
        var q = Math.min(1, Math.max(0, (p * count - k) * 2));
        line.classList.toggle("is-now", k === now);
        line.classList.toggle("is-past", k < now);
        line.style.setProperty("--q", q.toFixed(3));
      });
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
