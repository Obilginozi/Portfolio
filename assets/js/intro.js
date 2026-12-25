/*
 * Landing page: holding the blank "O" key of the drawn keyboard (or O on a real one) opens a
 * list of every page of the site. Nothing shows it, and the list is only decoded when it opens,
 * so its addresses are not readable in the source. That keeps them out of sight, not secret.
 *
 * To change the list, run this in a browser console and paste the result into LIST:
 *   btoa(JSON.stringify([["Name", "/address/"], ...]))
 * To read it: JSON.parse(atob(LIST))
 * A third value of 1 makes the key two columns wide, so the rows of four stay full.
 * A third value of 2 makes it the roof above the keys; it belongs first in the list.
 */
(function () {
  "use strict";

  var LIST = "W1siSG9tZSBTd2VldCBIb21lIiwiL0hvbWVTd2VldEhvbWUvIiwyXSxbIllvZ2EiLCIveW9nYS8iXSxbIkd5bSIsIi9neW0vIl0sWyJBdGxldGlrIEJlemVseWUiLCIvQXRsZXRpa0JlemVseWUvIl0sWyJJdnkgTW9udGdvbWVyeSIsIi9JdnlNb250Z29tZXJ5LyJdLFsiRGlldGVyIENsb2NrIiwiL0RpZXRlckNsb2NrLyIsMV0sWyJFbmdpbmVlciIsIi9lbmdpbmVlci8iLDFdLFsiS2luZGxlIiwiL2tpbmRsZS8iXSxbIlN1ZG9rdSIsIi9raW5kbGUvc3Vkb2t1LyJdLFsiRmFya2xlIiwiL2tpbmRsZS9mYXJrbGUvIl0sWyJIYW5nbWFuIiwiL2tpbmRsZS9oYW5nbWFuLyJdXQ==";
  var HOLD = 600; // milliseconds
  var ROOF = '<svg viewBox="0 0 640 150" aria-hidden="true"><path d="M28 148Q4 148 26 138L296 12Q320 1 344 12L614 138Q636 148 612 148Z"/></svg>';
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
      if (page[2] === 1) link.className = "is-wide";
      if (page[2] === 2) {
        link.className = "is-roof";
        link.insertAdjacentHTML("afterbegin", ROOF);
      }
      dialog.append(link);
      // The roof brings its own animation; without it, it is a link like the others.
      if (page[2] === 2) import(page[1] + "assets/roof.js?v=1").then(function (roof) {
        if (link.isConnected) roof.default(link, link.parentNode);
      }).catch(function () {});
    });
    // Letting go of the key can count as a tap on what just opened under the finger. Only a press
    // that starts in the list counts; a click from the keyboard has detail 0. This runs before the
    // keys hear the click.
    var pressed = false;
    dialog.addEventListener("pointerdown", function () { pressed = true; });
    dialog.addEventListener("click", function (event) {
      if (!pressed && event.detail) event.preventDefault();
      else if (event.target === dialog) dialog.close();
    }, true);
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
