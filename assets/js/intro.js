/*
 * Landing page: holding the blank "O" key of the drawn keyboard (or O on a real one) opens a
 * list of every page of the site. Nothing shows it, and the list is only decoded when it opens,
 * so its addresses are not readable in the source. That keeps them out of sight, not secret.
 *
 * To change the list, run this in a browser console and paste the result into LIST:
 *   btoa(JSON.stringify([["Name", "/address/"], ...]))
 * To read it: JSON.parse(atob(LIST))
 */
(function () {
  "use strict";

  var LIST = "W1siRW5naW5lZXIiLCIvZW5naW5lZXIvIl0sWyJJdnkgTW9udGdvbWVyeSIsIi9JdnlNb250Z29tZXJ5LyJdLFsiQXRsZXRpayBCZXplbHllIiwiL0F0bGV0aWtCZXplbHllLyJdLFsiR3ltIiwiL2d5bS8iXSxbIllvZ2EiLCIveW9nYS8iXSxbIkRpZXRlciBDbG9jayIsIi9EaWV0ZXJDbG9jay8iXSxbIktpbmRsZSIsIi9raW5kbGUvIl0sWyJTdWRva3UiLCIva2luZGxlL3N1ZG9rdS8iXSxbIkZhcmtsZSIsIi9raW5kbGUvZmFya2xlLyJdLFsiSGFuZ21hbiIsIi9raW5kbGUvaGFuZ21hbi8iXSxbIlByaXZhY3kgUG9saWN5IiwiL0RpZXRlckNsb2NrL1ByaXZhY3lfUG9saWN5LyJdXQ==";
  var HOLD = 600; // milliseconds
  var key = document.createElement("div");
  var timer = null, dialog = null;

  function open() {
    cancel();
    if (dialog) return;
    dialog = document.createElement("dialog");
    dialog.className = "pages";
    dialog.setAttribute("aria-label", "Pages");
    JSON.parse(atob(LIST)).forEach(function (page) {
      var link = document.createElement("a");
      link.textContent = page[0];
      link.href = page[1];
      dialog.append(link);
    });
    // Letting go of the key can count as a tap on what just opened under the finger. Only a press
    // that starts in the list counts; a click from the keyboard has detail 0.
    var pressed = false;
    dialog.addEventListener("pointerdown", function () { pressed = true; });
    dialog.addEventListener("click", function (event) {
      if (!pressed && event.detail) event.preventDefault();
      else if (event.target === dialog) dialog.close();
    });
    dialog.addEventListener("close", function () {
      dialog.remove();
      dialog = null;
    });
    document.body.append(dialog);
    dialog.showModal();
    dialog.tabIndex = -1;
    dialog.focus(); // Not the first page: it would look chosen.
  }

  function press() {
    if (timer || dialog) return;
    key.classList.add("is-held");
    timer = setTimeout(open, HOLD);
  }

  function cancel() {
    clearTimeout(timer);
    timer = null;
    key.classList.remove("is-held");
  }

  key.className = "keyboard__o";
  key.addEventListener("pointerdown", function (event) { if (event.isPrimary && event.button === 0) press(); });
  ["pointerup", "pointercancel", "pointerleave"].forEach(function (name) { key.addEventListener(name, cancel); });
  key.addEventListener("contextmenu", function (event) { event.preventDefault(); });
  document.querySelector(".keyboard").append(key);

  addEventListener("keydown", function (event) {
    if (event.key.toLowerCase() === "o" && !event.repeat && !event.ctrlKey && !event.metaKey && !event.altKey) press();
  });
  addEventListener("keyup", function (event) { if (event.key.toLowerCase() === "o") cancel(); });
  addEventListener("blur", cancel);
  // Coming back with the browser's back button should show the plain page again.
  addEventListener("pagehide", function () { if (dialog) dialog.close(); });
})();
