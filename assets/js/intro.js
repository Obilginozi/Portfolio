/*
 * Landing page: holding the blank "O" key of the drawn keyboard (or O on a real one) opens a
 * list of every page of the site. Nothing shows it, and the list is only decoded when it opens,
 * so its addresses are not readable in the source. That keeps them out of sight, not secret.
 *
 * To change the list, run this in a browser console and paste the result into LIST:
 *   btoa(JSON.stringify([["Name", "/address/"], ...]))
 * To read it: JSON.parse(atob(LIST))
 * A third value of 1 makes the key two columns wide, so the rows of four stay full.
 */
(function () {
  "use strict";

  var LIST = "W1siWW9nYSIsIi95b2dhLyJdLFsiR3ltIiwiL2d5bS8iXSxbIkF0bGV0aWsgQmV6ZWx5ZSIsIi9BdGxldGlrQmV6ZWx5ZS8iXSxbIkl2eSBNb250Z29tZXJ5IiwiL0l2eU1vbnRnb21lcnkvIl0sWyJEaWV0ZXIgQ2xvY2siLCIvRGlldGVyQ2xvY2svIiwxXSxbIkVuZ2luZWVyIiwiL2VuZ2luZWVyLyIsMV0sWyJLaW5kbGUiLCIva2luZGxlLyJdLFsiU3Vkb2t1IiwiL2tpbmRsZS9zdWRva3UvIl0sWyJGYXJrbGUiLCIva2luZGxlL2ZhcmtsZS8iXSxbIkhhbmdtYW4iLCIva2luZGxlL2hhbmdtYW4vIl1d";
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
      if (page[2]) link.className = "is-wide";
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
