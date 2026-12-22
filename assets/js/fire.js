/*
 * "Yan ama yakma": the line catches fire and falls to ash (/AtletikBezelye/).
 *
 * Draws the [data-burn] line on a canvas, in the style of the band's artwork.
 * What has burnt depends only on the scroll progress sent by music.js, so
 * scrolling back puts the letters together again; only the flicker of the
 * flames runs on time. Without this script the line is ordinary lettering.
 */
(function () {
  "use strict";

  var line = document.querySelector("[data-burn]");
  if (!line) return;
  var scene = line.closest("[data-scene]");
  var stage = line.parentNode;
  var canvas = document.createElement("canvas");
  var ctx = canvas.getContext("2d");
  if (!ctx) return;
  canvas.className = "fire";
  canvas.setAttribute("aria-hidden", "true");

  var INK = "#17301f";
  var CREAM = "#f6e7c1";
  var MUSTARD = "#e9b02f";
  var ORANGE = "#dc6a2c";
  var ASH = ["#d3ccbb", "#b3ada0", "#8f8b82", "#6b6a64", "#494b46"];

  var W = 0, H = 0, dpr = 1, em = 0, cell = 8, ink = 6;
  var glyphs = [], flakes = [];
  var word = document.createElement("canvas");   // the settled lettering
  var rest = document.createElement("canvas");   // what is left of it
  var restAt = -1;
  var progress = 0, active = false, running = false;

  function clamp(v) { return Math.min(1, Math.max(0, v)); }
  function span(v, a, b) { return clamp((v - a) / (b - a)); }
  function smooth(v) { return v * v * (3 - 2 * v); }
  function rand(n) { var s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); }

  function moundHeight(x) {
    var d = (x - W / 2) / (Math.max(W * 0.34, 150));
    return Math.min(H * 0.2, W * 0.24) * Math.exp(-d * d);
  }

  function drawLetters(c, k) {
    c.font = "900 " + em + "px Inter, sans-serif";
    c.lineWidth = em * 0.17;
    c.miterLimit = 4;
    c.strokeStyle = INK;
    c.fillStyle = CREAM;
    glyphs.forEach(function (g) {
      c.save();
      c.translate(g.x + g.w / 2, g.y + g.h / 2);
      c.rotate(g.j * 4 * Math.PI / 180);
      c.translate(0, em * (g.j * 0.045 + k * (g.j + 1) * 0.55));
      c.scale(1, 1.16 + k * (g.j + 1) * 0.45);
      c.strokeText(g.t, -g.w / 2, g.base - g.h / 2);
      c.fillText(g.t, -g.w / 2, g.base - g.h / 2);
      c.restore();
    });
  }

  function size(c) {
    c.width = Math.round(W * dpr);
    c.height = Math.round(H * dpr);
    c.getContext("2d").setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function measure() {
    W = stage.clientWidth;
    H = stage.clientHeight;
    dpr = Math.min(1.5, window.devicePixelRatio || 1);
    em = parseFloat(getComputedStyle(line).fontSize);
    ink = Math.max(4, Math.min(8, W * 0.006));
    [canvas, word, rest].forEach(size);

    ctx.font = "900 " + em + "px Inter, sans-serif";
    var m = ctx.measureText("Y");
    var locale = document.documentElement.lang;
    glyphs = Array.prototype.map.call(line.querySelectorAll(".letter"), function (el) {
      var h = el.offsetHeight;
      return {
        t: el.textContent.toLocaleUpperCase(locale),
        x: el.offsetLeft, y: el.offsetTop, w: el.offsetWidth, h: h,
        j: parseFloat(el.style.getPropertyValue("--j")) || 0,
        base: (h - m.fontBoundingBoxAscent - m.fontBoundingBoxDescent) / 2 + m.fontBoundingBoxAscent
      };
    });

    // Cut the lettering into flakes: one per grid cell that has ink in it.
    var wc = word.getContext("2d");
    drawLetters(wc, 0);
    var data = wc.getImageData(0, 0, word.width, word.height).data;
    var top = H, bottom = 0;
    glyphs.forEach(function (g) { top = Math.min(top, g.y); bottom = Math.max(bottom, g.y + g.h); });
    cell = Math.max(5, em / 17);
    // Any ink inside the cell counts, or thin edges would never burn.
    var inked = function (x, y) {
      for (var v = -2; v <= 2; v++) {
        for (var u = -2; u <= 2; u++) {
          var px = Math.floor((x + u * cell / 4) * dpr), py = Math.floor((y + v * cell / 4) * dpr);
          if (px >= 0 && py >= 0 && px < word.width && py < word.height && data[(py * word.width + px) * 4 + 3] > 8) return true;
        }
      }
      return false;
    };
    flakes = [];
    var n = 0;
    for (var y = cell / 2; y < H; y += cell) {
      for (var x = cell / 2; x < W; x += cell) {
        if (!inked(x, y)) continue;
        n++;
        var a = rand(n), b = rand(n + 0.37), c = rand(n + 0.71);
        // Fire climbs from below, with ragged tongues.
        var rise = clamp((bottom - y) / (bottom - top));
        var ragged = 0.5 + 0.25 * Math.sin(x / em * 5) + 0.25 * Math.sin(x / em * 11 + y / em * 4);
        var tx = W / 2 + (x - W / 2) * 0.8 + (a - 0.5) * em * 1.4;
        flakes.push({
          x: x, y: y, a: a, b: b,
          at: 0.34 + 0.36 * clamp(rise * 0.66 + ragged * 0.3 + c * 0.04),
          tx: tx,
          ty: H - moundHeight(tx) * (0.25 + 0.85 * b) - cell * c,
          s: cell * (0.55 + 0.75 * c),
          up: a > 0.9,
          grey: ASH[Math.floor(b * ASH.length)]
        });
      }
    }
    restAt = -1;
  }

  // The lettering minus burnt flakes, charred along the edge of the fire.
  function updateRest(r) {
    if (r === restAt) return;
    restAt = r;
    var c = rest.getContext("2d");
    c.clearRect(0, 0, W, H);
    c.drawImage(word, 0, 0, W, H);
    c.globalCompositeOperation = "source-atop";
    // Three soft passes, scorched to charred to glowing, then the hole itself.
    [[0.1, 1.5, "rgba(84,44,14,0.32)"], [0.055, 1.3, "rgba(38,28,22,0.75)"], [0.016, 1, ORANGE]].forEach(function (pass) {
      dots(c, pass[1], pass[2], function (f) { return r > f.at - pass[0] && r < f.at + 0.02; });
    });
    c.globalCompositeOperation = "destination-out";
    dots(c, 0.86, "#000", function (f) { return r >= f.at; });
    c.globalCompositeOperation = "source-over";
  }

  // One path for all matching flakes, so overlaps do not add up.
  function dots(c, radius, colour, test) {
    c.fillStyle = colour;
    c.beginPath();
    flakes.forEach(function (f) {
      if (!test(f)) return;
      var q = cell * radius * (0.85 + 0.3 * f.a);
      c.moveTo(f.x + q, f.y);
      c.arc(f.x, f.y, q, 0, Math.PI * 2);
    });
    c.fill();
  }

  function flames(t, height, width, seed, colour) {
    if (height < 2) return;
    height = Math.min(height, width * 3.3);
    var n = Math.ceil(W / width) + 2;
    var x = -width;
    var low = function (i) { return H - height * (0.2 + 0.14 * Math.sin(t * 2.1 + i * 1.9 + seed)); };
    ctx.beginPath();
    ctx.moveTo(x, H + 40);
    ctx.lineTo(x, low(0));
    for (var i = 0; i < n; i++) {
      var tall = height * (0.62 + 0.38 * rand(i + seed)) * (0.9 + 0.1 * Math.sin(t * 5 + i * 2.7 + seed));
      var tip = x + width * (0.5 + 0.24 * Math.sin(t * 2.6 + i * 1.3 + seed));
      var y0 = low(i), y1 = low(i + 1), top = H - tall;
      ctx.bezierCurveTo(x, y0 - (y0 - top) * 0.5, tip + width * 0.1, top + (y0 - top) * 0.45, tip, top);
      ctx.bezierCurveTo(tip + width * 0.34, top + (y1 - top) * 0.34, x + width, y1 - (y1 - top) * 0.42, x + width, y1);
      x += width;
    }
    ctx.lineTo(x, H + 40);
    ctx.closePath();
    ctx.fillStyle = colour;
    ctx.strokeStyle = INK;
    ctx.lineWidth = ink;
    ctx.lineJoin = "round";
    ctx.fill();
    ctx.stroke();
  }

  function mound(g) {
    if (g <= 0) return;
    var step = Math.max(34, W * 0.05), puffs = [];
    for (var x = -step; x <= W + step; x += step) {
      puffs.push([x, H + step * 0.75 - moundHeight(x) * g - step * 0.35 * g, step * (0.72 + 0.2 * rand(x))]);
    }
    [[INK, ink], [ASH[1], 0]].forEach(function (pass) {
      ctx.fillStyle = pass[0];
      ctx.beginPath();
      puffs.forEach(function (p) {
        ctx.moveTo(p[0] + p[2] + pass[1], p[1]);
        ctx.arc(p[0], p[1], p[2] + pass[1], 0, Math.PI * 2);
        ctx.rect(p[0] - step / 2 - 1, p[1], step + 2, H);
      });
      ctx.fill("nonzero");
    });
  }

  function ash(r) {
    flakes.forEach(function (f) {
      if (r < f.at) return;
      var q = clamp((r - f.at) / 0.28);
      var fall = q * q;
      var x = f.x + (f.tx - f.x) * smooth(q) + Math.sin(q * 7 + f.a * 6) * em * 0.16 * (1 - q);
      var y = f.y + (f.ty - f.y) * fall - Math.sin(q * Math.PI) * em * (0.1 + 0.5 * f.b);
      var s = f.s;
      if (f.up) {
        // a few sparks go up instead
        x = f.x + Math.sin(q * 5 + f.b * 6) * em * 0.5;
        y = f.y - q * H * 0.75;
        s *= 1 - q;
      }
      if (s < 0.4) return;
      var turn = (f.a - 0.5) * 9 * q;
      var cos = Math.cos(turn) * dpr, sin = Math.sin(turn) * dpr;
      ctx.setTransform(cos, sin, -sin, cos, x * dpr, y * dpr);
      ctx.fillStyle = f.up || q < 0.1 ? (f.b > 0.5 ? MUSTARD : ORANGE) : q < 0.2 ? INK : f.grey;
      ctx.fillRect(-s / 2, -s / 2, s, s * 0.8);
    });
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function draw(now) {
    var t = now / 1000;
    var r = progress;
    var k = 1 - span(r, 0, 0.14);
    var fire = smooth(span(r, 0.13, 0.42)) * (1 - smooth(span(r, 0.72, 0.95)));
    var w = Math.max(125, W * 0.13);

    ctx.clearRect(0, 0, W, H);
    flames(t, H * 0.92 * fire, w * 1.25, 1, ORANGE);
    flames(t * 1.15, H * 0.62 * fire, w, 7, MUSTARD);
    if (r < 0.34 - 0.1) {
      drawLetters(ctx, k);
    } else {
      updateRest(r);
      ctx.drawImage(rest, 0, 0, W, H);
    }
    mound(smooth(span(r, 0.6, 0.97)));
    ash(r);
    flames(t * 1.25, H * 0.3 * fire, w * 0.8, 13, ORANGE);
    flames(t * 1.4, H * 0.19 * fire, w * 0.62, 19, MUSTARD);
    flames(t * 1.5, H * 0.1 * fire, w * 0.5, 23, CREAM);
  }

  function loop(now) {
    var box = stage.getBoundingClientRect();
    if (!active || box.bottom < 0 || box.top > window.innerHeight) {
      running = false;
      return;
    }
    draw(now);
    requestAnimationFrame(loop);
  }

  function wake() {
    if (running || !active) return;
    running = true;
    requestAnimationFrame(loop);
  }

  scene.addEventListener("scene:line", function (e) {
    if (!canvas.parentNode) {
      stage.appendChild(canvas);
      stage.classList.add("has-fire");
      measure();
    }
    active = e.detail.line === line;
    progress = e.detail.progress;
    canvas.style.visibility = active ? "visible" : "hidden";
    wake();
  });

  function remeasure() {
    if (!canvas.parentNode) return;
    measure();
    wake();
  }

  var timer;
  window.addEventListener("resize", function () {
    clearTimeout(timer);
    timer = setTimeout(remeasure, 120);
  });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(remeasure);
})();
