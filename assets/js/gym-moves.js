/*
 * Small line animations of the exercises on /gym/, drawn in code. /yoga/ adds
 * its own poses with GymMoves.add (yoga-moves.js).
 *
 * A figure lives in a 120 x 120 box. Every pose gives the hip, the direction
 * of the torso and where hands and feet go; elbows and knees are worked out
 * from fixed limb lengths, so nobody grows between two poses. Angles are in
 * degrees: 0 points right, 90 down.
 *
 * MOVES[exercise id] = {
 *   still:  things that do not move (bench, bar, box), as an SVG path
 *   poses:  the poses, played in a loop
 *   weight: what is held ("disc", "bar", "goblet", "hip", "feet")
 *   top:    seen from above, so there is no floor line
 *   time, hold: ms to move to the next pose and to rest there
 *   flow:   poses run into each other without a stop
 *   front:  seen from the front; arms and legs are mirrored
 * }
 * A limb is [x, y] (reach that point), {a, l} (straight out at angle a, l = part
 * of full length) or {u, f} (angles of upper arm and forearm). A pose may also
 * bend the spine (curve: px up or down) and turn the head (head: angle).
 */
(function () {
  "use strict";

  var TORSO = 28, ARM = 14, LEG = 20;
  var FLOOR = "M6 113H114";
  var STAND = [58, 109];

  function rad(a) { return a * Math.PI / 180; }
  function move(p, a, l) { return [p[0] + Math.cos(rad(a)) * l, p[1] + Math.sin(rad(a)) * l]; }

  var incline = "M75 92L42 69M75 92H88M80 92V112M52 77V112";
  var flat = "M30 83H84M38 83V112M78 83V112";
  var seat = "M46 93H74M60 93V112";
  var bar = "M22 12H98";
  var tower = "M108 6V112";

  var press = { still: incline, weight: "disc", poses: [
    { hip: [70, 84], t: -145, arm: [54, 60], leg: [94, 109] },
    { hip: [70, 84], t: -145, arm: [48, 41], leg: [94, 109] }
  ] };
  function pullUp(weight) {
    return { still: bar, front: 1, weight: weight, poses: [
      { hip: [60, 67], t: -90, arm: [77, 12], leg: [63, 105] },
      { hip: [60, 50], t: -90, arm: [77, 12], leg: [63, 88] }
    ] };
  }
  function goblet(still) {
    return { still: still, weight: "goblet", poses: [
      { hip: [55, 70], t: -88, arm: { u: 75, f: -40 }, leg: STAND },
      { hip: [42, 91], t: -62, arm: { u: 75, f: -40 }, leg: STAND }
    ] };
  }

  var MOVES = {
    gs1: press,
    gs2: pullUp("feet"),
    gs3: { still: flat, weight: "disc", poses: [
      { hip: [72, 77], t: 180, arm: [50, 68], leg: [90, 109] },
      { hip: [72, 77], t: 180, arm: [45, 50], leg: [90, 109] }
    ] },
    gs4: { still: "M24 91H88M32 91V112M80 91V112", weight: "disc", face: -1, poses: [
      { hip: [70, 72], t: 200, arm: [46, 90], far: [36, 88], leg: [80, 109], farLeg: [77, 86], armBend: -1, legBend: 1, farLegBend: 1 },
      { hip: [70, 72], t: 200, arm: [57, 71], far: [36, 88], leg: [80, 109], farLeg: [77, 86], armBend: -1, legBend: 1, farLegBend: 1 }
    ] },
    gs5: { front: 1, pulley: [112, 108], still: "M112 60V112M8 60V112", poses: [
      { hip: [60, 71], t: -90, arm: [90, 62], armBend: -1, leg: [69, 109] },
      { hip: [60, 71], t: -90, arm: [64, 50], armBend: -1, leg: [69, 109] }
    ] },
    gs6: { still: tower, pulley: [106, 10], poses: [
      { hip: [48, 90], t: -90, arm: [68, 41], leg: [69, 109], farLeg: [29, 108], far: { u: 80, f: 40 } },
      { hip: [48, 90], t: -90, arm: [59, 72], leg: [69, 109], farLeg: [29, 108], far: { u: 80, f: 40 } }
    ] },
    gs7: { still: tower, pulley: [106, 10], poses: [
      { hip: [48, 72], t: -68, arm: { a: -25, l: 0.97 }, leg: STAND },
      { hip: [48, 72], t: -68, arm: { a: 98, l: 0.97 }, leg: STAND }
    ] },
    b1: { still: "M8 97H32M14 97V112M27 97V112", weight: "disc", poses: [
      { hip: [55, 70], t: -84, arm: { a: 90, l: 1 }, leg: [63, 109], farLeg: [25, 91] },
      { hip: [50, 88], t: -76, arm: { a: 90, l: 1 }, leg: [63, 109], farLeg: [25, 91] }
    ] },
    b2: { weight: "disc", poses: [
      { hip: [56, 70], t: -88, arm: { a: 82, l: 1 }, leg: STAND },
      { hip: [44, 73], t: -14, arm: { a: 108, l: 1 }, leg: STAND }
    ] },
    b3: goblet("M46 112L56 112L47 107Z"),
    b4: { still: "M12 86H38M18 86V112M33 86V112", weight: "hip", poses: [
      { hip: [59, 97], t: -145, arm: { a: 24, l: 0.95 }, leg: [86, 109] },
      { hip: [64, 80], t: -180, arm: { a: -10, l: 0.98 }, leg: [86, 109] }
    ] },
    b5: { still: "M64 95H94V112H64Z", weight: "disc", poses: [
      { hip: [47, 71], t: -80, arm: { a: 90, l: 1 }, leg: [74, 91], farLeg: [42, 109] },
      { hip: [73, 52], t: -88, arm: { a: 90, l: 1 }, leg: [74, 91], farLeg: [60, 87] }
    ] },
    b6: { still: "M60 105H88V112H60Z", weight: "disc", poses: [
      { hip: [59, 68], t: -90, arm: { a: 90, l: 1 }, leg: [58, 107], toe: [67, 102], farLeg: [45, 93] },
      { hip: [62, 56], t: -90, arm: { a: 90, l: 1 }, leg: [61, 95], toe: [67, 102], farLeg: [48, 81] }
    ] },
    b7: { still: "M40 12H80", poses: [
      { hip: [58, 68], t: -90, arm: [60, 12], leg: { a: 90, l: 0.99 } },
      { hip: [54, 66], t: -80, arm: [60, 12], leg: { a: -8, l: 0.99 } }
    ] },
    b8: { still: tower, pulley: [106, 10], poses: [
      { hip: [44, 89], t: -72, arm: [66, 52], leg: [27, 108] },
      { hip: [44, 89], t: 2, arm: [87, 84], leg: [27, 108] }
    ] },
    o1: { front: 1, still: "M52 60H68V94H52ZM60 94V112", weight: "bar", poses: [
      { hip: [60, 88], t: -90, arm: [82, 52], leg: [74, 109] },
      { hip: [60, 88], t: -90, arm: [72, 33], leg: [74, 109] }
    ] },
    o2: { front: 1, still: "M22 8V112", weight: "bar", oneArm: 1, poses: [
      { hip: [50, 73], t: -62, arm: { a: 88, l: 0.96 }, other: [23, 48], leg: [43, 109], otherLeg: [33, 109] },
      { hip: [50, 73], t: -62, arm: { a: -8, l: 0.96 }, other: [23, 48], leg: [43, 109], otherLeg: [33, 109] }
    ] },
    o3: { front: 1, still: "M51 70H69V98H51ZM60 98V112", weight: "bar", torso: 18, poses: [
      { hip: [60, 82], t: -90, arm: { a: 68, l: 0.94 }, leg: [78, 109] },
      { hip: [60, 82], t: -90, arm: { a: -4, l: 0.94 }, leg: [78, 109] }
    ] },
    o4: { still: "M68 93L43 57M68 93H84M74 93V112M52 71V112", weight: "disc", poses: [
      { hip: [62, 85], t: -125, arm: { u: 92, f: 86 }, leg: [86, 109] },
      { hip: [62, 85], t: -125, arm: { u: 88, f: -58 }, leg: [86, 109] }
    ] },
    o5: { still: flat, weight: "disc", poses: [
      { hip: [72, 77], t: 180, arm: { u: -112, f: -92 }, leg: [90, 109] },
      { hip: [72, 77], t: 180, arm: { u: -122, f: -196 }, leg: [90, 109] }
    ] },
    o6: { still: "M12 6V112", pulley: [14, 106], poses: [
      { hip: [62, 71], t: -82, arm: { u: 122, f: 112 }, leg: [70, 109], farLeg: [50, 109] },
      { hip: [62, 71], t: -82, arm: { u: 116, f: -42 }, leg: [70, 109], farLeg: [50, 109] }
    ] },
    o7: { still: "M12 6V112", pulley: [14, 34], poses: [
      { hip: [52, 72], t: -62, arm: { u: -58, f: -176 }, leg: [70, 109], farLeg: [40, 109] },
      { hip: [52, 72], t: -62, arm: { u: -46, f: -34 }, leg: [70, 109], farLeg: [40, 109] }
    ] },
    o8: { still: tower, pulley: [106, 32], poses: [
      { hip: [46, 71], t: -92, arm: [72, 38], armBend: -1, leg: [52, 109] },
      { hip: [46, 71], t: -94, arm: [54, 32], armBend: -1, leg: [52, 109] }
    ] },
    o9: { still: tower, pulley: [106, 106], poses: [
      { hip: [52, 71], t: -88, arm: [64, 68], armBend: -1, leg: STAND },
      { hip: [52, 71], t: -90, arm: [64, 46], armBend: -1, leg: STAND }
    ] },
    p1: pullUp(null),
    p2: press,
    p3: goblet(""),
    p4: { front: 1, still: "M10 60V112", pulley: [12, 108], oneArm: 1, poses: [
      { hip: [60, 71], t: -90, arm: { a: 100, l: 0.96 }, other: { u: 140, f: 40 }, leg: [68, 109], otherLeg: [52, 109] },
      { hip: [60, 71], t: -90, arm: { a: -4, l: 0.96 }, other: { u: 140, f: 40 }, leg: [68, 109], otherLeg: [52, 109] }
    ] },
    // Curl from the low pulley, then pushdown from the high one
    p5: { still: tower, poses: [
      { hip: [52, 71], t: -88, arm: { u: 88, f: 62 }, leg: STAND, pulley: [106, 106] },
      { hip: [52, 71], t: -88, arm: { u: 84, f: -62 }, leg: STAND, pulley: [106, 106] },
      { hip: [52, 71], t: -88, arm: { u: 88, f: 62 }, leg: STAND, pulley: [106, 106] },
      { hip: [52, 71], t: -80, arm: { u: 86, f: 74 }, leg: STAND, pulley: [106, 10] },
      { hip: [52, 71], t: -80, arm: { u: 82, f: -42 }, leg: STAND, pulley: [106, 10] },
      { hip: [52, 71], t: -80, arm: { u: 86, f: 74 }, leg: STAND, pulley: [106, 10] }
    ] },
    // Treadmill: a running stride, played without stops
    run: { still: "M14 113H104M100 113V58H86", time: 210, flow: 1, poses: [
      { hip: [54, 70], t: -80, arm: { u: 130, f: 40 }, far: { u: 50, f: -40 }, leg: [71, 105], farLeg: [33, 98] },
      { hip: [54, 71], t: -80, arm: { u: 92, f: 0 }, far: { u: 92, f: 0 }, leg: [56, 109], farLeg: [47, 95] },
      { hip: [54, 70], t: -80, arm: { u: 50, f: -40 }, far: { u: 130, f: 40 }, leg: [33, 98], farLeg: [71, 105] },
      { hip: [54, 71], t: -80, arm: { u: 92, f: 0 }, far: { u: 92, f: 0 }, leg: [47, 95], farLeg: [56, 109] }
    ] },
    p6: { still: "M106 6V112M94 112H114", pulley: [104, 12], time: 620, poses: [
      { hip: [56, 70], t: -84, arm: [74, 18], leg: STAND },
      { hip: [42, 77], t: -30, arm: [50, 82], leg: STAND }
    ] }
  };

  function mix(a, b, q) {
    if (typeof a === "number") return a + (b - a) * q;
    if (Array.isArray(a)) return a.map(function (v, i) { return mix(v, b[i], q); });
    var o = {};
    Object.keys(a).forEach(function (k) { o[k] = mix(a[k], b[k], q); });
    return o;
  }

  // Joints of a limb: [root, elbow or knee, hand or foot]
  function limb(root, goal, len, bend) {
    if (goal.u !== undefined) {
      var mid = move(root, goal.u, len);
      return [root, mid, move(mid, goal.f, len)];
    }
    var end = goal.a !== undefined ? move(root, goal.a, goal.l * len * 2) : goal;
    var dx = end[0] - root[0], dy = end[1] - root[1], d = Math.hypot(dx, dy) || 0.01;
    var reach = Math.min(d, len * 1.998);
    end = [root[0] + dx / d * reach, root[1] + dy / d * reach];
    var h = Math.sqrt(len * len - reach * reach / 4) * bend;
    return [root, [(root[0] + end[0]) / 2 - dy / d * h, (root[1] + end[1]) / 2 + dx / d * h], end];
  }

  function mirror(goal) {
    if (Array.isArray(goal)) return [120 - goal[0], goal[1]];
    var o = {};
    Object.keys(goal).forEach(function (k) { o[k] = k === "l" ? goal[k] : 180 - goal[k]; });
    return o;
  }

  function line(points) {
    return points.map(function (p, i) { return (i ? "L" : "M") + p[0].toFixed(1) + " " + p[1].toFixed(1); }).join("");
  }
  function dot(p) { return "M" + p[0].toFixed(1) + " " + p[1].toFixed(1) + "h.01"; }

  function spine(a, b, curve) {
    return "M" + a[0].toFixed(1) + " " + a[1].toFixed(1) + "Q" + ((a[0] + b[0]) / 2).toFixed(1) + " " + ((a[1] + b[1]) / 2 + curve).toFixed(1) + " " + b[0].toFixed(1) + " " + b[1].toFixed(1);
  }

  // Path data of every layer for one pose
  function draw(m, p) {
    var neck = move(p.hip, p.t, p.torso || m.torso || TORSO);
    var out = { far: "", arm: "", body: p.curve === undefined ? line([p.hip, neck]) : spine(p.hip, neck, p.curve), head: dot(move(neck, p.head === undefined ? p.t : p.head, 12)), weight: "", plate: "", cable: "" };
    var hands = [], arm, leg;
    if (m.front) {
      var side = p.t + 90;
      var right = move(neck, side, 8), left = move(neck, side, -8);
      var hipR = move(p.hip, side, 4), hipL = move(p.hip, side, -4);
      var bend = p.armBend || 1;
      arm = limb(right, p.arm, ARM, bend);
      var arm2 = limb(left, p.other || mirror(p.arm), ARM, -bend);
      leg = limb(hipR, p.leg, LEG, -1);
      var leg2 = limb(hipL, p.otherLeg || mirror(p.leg), LEG, 1);
      out.arm = line(arm) + line(arm2);
      out.body += line([left, right]) + line([hipL, hipR]) + line(leg) + line(leg2);
      hands = m.oneArm ? [arm[2]] : [arm[2], arm2[2]];
      if (m.weight === "feet") out.plate = dot([60, leg[2][1] + 3]);
    } else {
      var face = m.face || 1;
      arm = limb(neck, p.arm, ARM, p.armBend || 1);
      leg = limb(p.hip, p.leg, LEG, p.legBend || -1);
      out.body += line(leg.concat([p.toe || move(leg[2], p.leg.a !== undefined ? p.leg.a - 60 : face > 0 ? 0 : 180, 7)]));
      out.arm = line(arm);
      if (p.far) out.far += line(limb(neck, p.far, ARM, p.armBend || 1));
      if (p.farLeg) out.far += line(limb(p.hip, p.farLeg, LEG, p.farLegBend || -1));
      hands = [arm[2]];
    }
    if (m.weight === "disc") out.plate = hands.map(dot).join("");
    if (m.weight === "bar") hands.forEach(function (h) { out.weight += line([[h[0] - 7, h[1]], [h[0] + 7, h[1]]]); });
    if (m.weight === "goblet") out.weight = line([[hands[0][0] + 1, hands[0][1] - 6], [hands[0][0] + 1, hands[0][1] + 7]]);
    if (m.weight === "hip") out.plate = dot(move(p.hip, p.t + 90, 9));
    var pulley = p.pulley || m.pulley;
    if (pulley) {
      out.cable = line([pulley, hands[0]]) + (m.front && !m.oneArm ? line([[120 - pulley[0], pulley[1]], hands[1]]) : "");
      out.weight = hands.map(function (h) { return line([[h[0] - 2, h[1]], [h[0] + 2, h[1]]]); }).join("");
    }
    out.gap = out.arm; // a wider line in the page colour, so an arm shows in front of the body
    return out;
  }

  var LAYERS = ["cable", "far", "body", "gap", "head", "arm", "weight", "plate"];

  function layers(m, pose, cls) {
    var d = draw(m, pose);
    return LAYERS.map(function (k) { return '<path class="mv-' + k + (cls || "") + '" d="' + d[k] + '"/>'; }).join("");
  }

  function svg(id) {
    var m = MOVES[id];
    if (!m) return "";
    return '<svg class="move" data-move="' + id + '" viewBox="0 0 120 120" aria-hidden="true">' +
      '<path class="mv-floor" d="' + (m.top ? "" : FLOOR) + '"/><path class="mv-still" d="' + (m.still || "") + '"/>' + layers(m, m.poses[0]) + "</svg>";
  }

  // Where the loop is at time t: each step eases over, then rests a moment
  function poseAt(m, t) {
    var step = m.time || 1150, rest = m.hold || m.flow ? m.hold || 0 : m.time ? 90 : 260, n = m.poses.length;
    var x = t % (n * (step + rest)), i = Math.floor(x / (step + rest));
    var q = Math.min(1, (x - i * (step + rest)) / step);
    var a = m.poses[i], b = m.poses[(i + 1) % n];
    // The pulley of the superset changes at once, it does not slide
    var pose = mix(a, b, m.flow ? q : q * q * (3 - 2 * q));
    if (a.pulley) pose.pulley = a.pulley;
    return pose;
  }

  var seen = new Set(), ticking = false, last = 0;
  function tick(now) {
    if (!seen.size) { ticking = false; return; }
    if (now - last > 30) {
      last = now;
      seen.forEach(function (el) {
        if (!el.isConnected) { seen.delete(el); return; }
        var d = draw(MOVES[el.dataset.move], poseAt(MOVES[el.dataset.move], now));
        LAYERS.forEach(function (k, i) { el.children[i + 2].setAttribute("d", d[k]); });
      });
    }
    requestAnimationFrame(tick);
  }

  var watcher = "IntersectionObserver" in window && new IntersectionObserver(function (entries) {
    entries.forEach(function (e) { seen[e.isIntersecting ? "add" : "delete"](e.target); });
    if (seen.size && !ticking) { ticking = true; requestAnimationFrame(tick); }
  });
  var still = matchMedia("(prefers-reduced-motion: reduce)");

  window.GymMoves = {
    ids: Object.keys(MOVES),
    add: function (more) { Object.assign(MOVES, more); },
    svg: svg,
    // Start the figures inside root; only those on screen move.
    start: function (root) {
      root.querySelectorAll(".move").forEach(function (el) {
        var m = MOVES[el.dataset.move];
        if (still.matches || !watcher) {
          // No motion: the end pose, with the start pose faint behind it
          el.innerHTML = el.innerHTML.split('<path class="mv-cable')[0] + '<g opacity=".25">' + layers(m, m.poses[0]) + "</g>" + layers(m, m.poses[1]);
        } else watcher.observe(el);
      });
    },
    // One fixed pose, for checking a drawing
    pose: function (id, i) { var m = MOVES[id]; return svg(id).replace(/<path class="mv-cable.*$/, layers(m, m.poses[i]) + "</svg>"); }
  };
})();
