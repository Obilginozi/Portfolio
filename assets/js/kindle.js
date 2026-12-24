/*
 * /kindle/: language buttons. Loaded in <head> without defer, so the saved theme and language
 * apply before first paint. Uses the same localStorage keys as /Developer/.
 * Kindle browsers open this page too, so it stays with old, simple JavaScript.
 */
(function () {
  "use strict";

  var root = document.documentElement;
  var LANG = "portfolio.lang";

  function read(key) {
    try { return localStorage.getItem(key); } catch (e) { return null; }
  }

  var saved = read(LANG);
  if (saved === "en" || saved === "tr") root.lang = saved;
  else root.lang = /^tr\b/i.test(navigator.language || "") ? "tr" : "en";
  if (read("portfolio.theme") === "dark") root.setAttribute("data-theme", "dark");

  document.addEventListener("DOMContentLoaded", function () {
    var buttons = document.querySelectorAll("[data-set-lang]");
    var i;

    function mark() {
      for (i = 0; i < buttons.length; i++) {
        buttons[i].setAttribute("aria-pressed", String(buttons[i].getAttribute("data-set-lang") === root.lang));
      }
      document.title = (root.lang === "tr" ? "Kindle oyunları" : "Kindle games") + " | Oğuzhan Alfred Bilgin";
    }

    function choose() {
      root.lang = this.getAttribute("data-set-lang");
      try { localStorage.setItem(LANG, root.lang); } catch (e) {}
      mark();
    }

    for (i = 0; i < buttons.length; i++) buttons[i].addEventListener("click", choose);
    mark();
  });
})();
