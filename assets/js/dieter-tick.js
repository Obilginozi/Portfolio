/* Dieter Clock (web) — browsers slow down the timers of a tab in the background, but not those of a worker. */
var timer = null;
onmessage = function (event) {
  clearInterval(timer);
  timer = event.data ? setInterval(function () { postMessage(0); }, 200) : null;
};
