/*
 * The yoga poses of /yoga/, drawn with the figure of gym-moves.js (its header
 * explains the numbers). Each has two poses: how you go in, and the pose itself.
 */
(function () {
  "use strict";

  var MAT = "M22 5H98V115H22Z"; // seen from above
  var KNEEL = { u: 90, f: 180 };
  var CROSS = { u: 15, f: 172 };

  var POSES = {
    nefes: { front: 1, poses: [
      { hip: [60, 95], t: -90, arm: [82, 91], leg: CROSS },
      { hip: [60, 93], t: -90, arm: [82, 90], leg: CROSS }
    ] },
    kedi: { poses: [
      { hip: [44, 88], t: -12, curve: -17, head: 55, arm: [72, 109], leg: KNEEL, toe: [18, 109] },
      { hip: [44, 88], t: -12, curve: 12, head: -45, arm: [72, 109], leg: KNEEL, toe: [18, 109] }
    ] },
    cocuk: { poses: [
      { hip: [38, 90], t: -20, head: 0, arm: [83, 101], leg: { u: 60, f: 180 }, toe: [22, 109] },
      { hip: [38, 93], t: 20, head: 12, arm: [91, 109], leg: { u: 50, f: 180 }, toe: [24, 109] }
    ] },
    kopek: { poses: [
      { hip: [44, 82], t: 28, head: 45, arm: [93, 109], leg: [26, 109], toe: [33, 109] },
      { hip: [48, 76], t: 36, head: 66, arm: [93, 109], leg: [26, 109], toe: [33, 109] }
    ] },
    onegil: { poses: [
      { hip: [54, 70], t: -75, head: -75, arm: [72, 68], leg: [56, 109] },
      { hip: [47, 71], t: 44, head: 72, arm: [72, 109], leg: [56, 109] }
    ] },
    alcak: { poses: [
      { hip: [56, 90], t: -86, arm: [74, 84], leg: [80, 109], farLeg: { u: 110, f: 180 } },
      { hip: [60, 94], t: -88, arm: [77, 87], leg: [82, 109], farLeg: { u: 134, f: 180 } }
    ] },
    yarimspagat: { poses: [
      { hip: [46, 89], t: -80, head: -80, arm: [68, 80], leg: [83, 105], toe: [85, 99], farLeg: { u: 92, f: 180 } },
      { hip: [44, 89], t: -22, head: -8, arm: [76, 104], leg: [82, 105], toe: [84, 99], farLeg: { u: 88, f: 180 } }
    ] },
    kobra: { poses: [
      { hip: [52, 106], t: -8, head: 0, arm: [79, 109], leg: { a: 180, l: 0.99 }, toe: [7, 108] },
      { hip: [52, 106], t: -36, head: -58, arm: [79, 109], leg: { a: 180, l: 0.99 }, toe: [7, 108] }
    ] },
    sfenks: { poses: [
      { hip: [50, 106], t: -26, head: 5, arm: { u: 95, f: 0 }, leg: { a: 180, l: 0.99 }, toe: [5, 108] },
      { hip: [50, 106], t: -28, head: -55, arm: { u: 95, f: 0 }, leg: { a: 180, l: 0.99 }, toe: [5, 108] }
    ] },
    basdiz: { poses: [
      { hip: [32, 102], t: -80, head: -80, arm: [60, 88], leg: { a: 3, l: 0.99 }, toe: [74, 97], farLeg: { u: -28, f: 146 } },
      { hip: [32, 102], t: -20, head: 4, arm: [82, 98], leg: { a: 3, l: 0.99 }, toe: [74, 97], farLeg: { u: -28, f: 146 } }
    ] },
    oturone: { poses: [
      { hip: [32, 102], t: -80, head: -80, arm: [60, 88], leg: { a: 3, l: 0.99 }, toe: [74, 97] },
      { hip: [32, 102], t: -18, head: 6, arm: [82, 98], leg: { a: 3, l: 0.99 }, toe: [74, 97] }
    ] },
    burgu: { front: 1, top: 1, still: MAT, poses: [
      { hip: [60, 72], t: -90, arm: { a: 6, l: 0.98 }, leg: { u: 78, f: 92 }, otherLeg: { u: 102, f: 88 } },
      { hip: [56, 72], t: -86, arm: { a: 0, l: 0.98 }, leg: { u: 8, f: 104 }, otherLeg: { u: 22, f: 108 } }
    ] },
    yavru: { poses: [
      { hip: [44, 88], t: -4, head: 5, arm: [88, 108], leg: KNEEL, toe: [18, 109] },
      { hip: [42, 88], t: 25, head: 28, arm: [94, 109], leg: KNEEL, toe: [16, 109] }
    ] },
    savasci: { front: 1, poses: [
      { hip: [56, 86], t: -90, arm: { a: 50, l: 0.98 }, leg: [82, 109], otherLeg: [20, 109] },
      { hip: [58, 88], t: -90, arm: { a: 0, l: 0.98 }, leg: [82, 109], otherLeg: [20, 109] }
    ] },
    kelebek: { front: 1, poses: [
      { hip: [60, 94], t: -90, arm: [67, 93], leg: { u: -14, f: 146 } },
      { hip: [60, 94], t: -90, arm: [67, 93], leg: { u: 18, f: 164 } }
    ] },
    genis: { front: 1, poses: [
      { hip: [60, 99], t: -90, torso: 28, arm: [78, 93], leg: { a: 12, l: 0.99 } },
      { hip: [60, 99], t: -90, torso: 17, arm: [70, 106], leg: { a: 12, l: 0.99 } }
    ] },
    dortsekil: { poses: [
      { hip: [62, 104], t: 179, arm: [58, 92], leg: { u: -68, f: 8 }, farLeg: { u: -40, f: 192 } },
      { hip: [62, 104], t: 179, arm: [58, 90], leg: { u: -108, f: 0 }, farLeg: { u: -66, f: 178 } }
    ] },
    kopru: { poses: [
      { hip: [62, 104], t: 178, head: 180, arm: { a: 6, l: 0.98 }, leg: [84, 109] },
      { hip: [59, 91], t: 151, head: 180, arm: { a: 6, l: 0.98 }, leg: [84, 109] }
    ] },
    bebek: { poses: [
      { hip: [66, 103], t: 179, arm: [58, 88], leg: { u: -108, f: -80 }, toe: [70, 63] },
      { hip: [66, 102], t: 179, arm: [48, 77], leg: { u: -152, f: -88 }, toe: [42, 71] }
    ] },
    duzbebek: { front: 1, top: 1, still: MAT, poses: [
      { hip: [60, 80], t: -90, arm: [82, 60], leg: [82, 60] },
      { hip: [60, 80], t: -90, arm: [95, 55], leg: [95, 56] }
    ] },
    yanesneme: { front: 1, poses: [
      { hip: [60, 95], t: -90, arm: [84, 90], other: [50, 40], leg: CROSS },
      { hip: [60, 95], t: -68, arm: [97, 94], other: [82, 46], leg: { u: 15, f: 172 }, armBend: 1 }
    ] },
    iplik: { poses: [
      { hip: [44, 88], t: -12, head: 0, arm: [72, 109], far: [72, 109], leg: KNEEL, toe: [18, 109] },
      { hip: [44, 88], t: 32, head: 10, arm: [94, 107], far: [82, 92], leg: KNEEL, toe: [18, 109] }
    ] },
    dag: { front: 1, poses: [
      { hip: [60, 69], t: -90, arm: { a: 78, l: 0.98 }, leg: [65, 109] },
      { hip: [60, 69], t: -90, arm: { a: -82, l: 0.98 }, leg: [65, 109] }
    ] },
    agac: { front: 1, poses: [
      { hip: [60, 69], t: -90, arm: [62, 55], other: [58, 55], armBend: -1, leg: { u: 62, f: 124 }, otherLeg: [57, 109] },
      { hip: [60, 69], t: -90, arm: [62, 55], other: [58, 55], armBend: -1, leg: { u: 34, f: 160 }, otherLeg: [57, 109] }
    ] },
    ucgen: { front: 1, poses: [
      { hip: [54, 73], t: -90, arm: [90, 45], other: [18, 45], leg: [78, 109], otherLeg: [30, 109] },
      { hip: [50, 73], t: -24, arm: [79, 99], other: [73, 27], leg: [74, 109], otherLeg: [28, 109] }
    ] },
    otburgu: { front: 1, poses: [
      { hip: [60, 95], t: -90, arm: [82, 91], other: [38, 91], leg: CROSS },
      { hip: [60, 95], t: -90, arm: [92, 82], other: [75, 88], leg: CROSS }
    ] },
    dizgogus: { poses: [
      { hip: [64, 104], t: 179, arm: [58, 90], leg: { u: -105, f: 8 } },
      { hip: [64, 103], t: 179, arm: [57, 91], leg: { u: -145, f: 6 } }
    ] },
    duvar: { still: "M88 30V113", poses: [
      { hip: [74, 105], t: 180, arm: [70, 109], leg: { a: -112, l: 0.98 }, toe: [54, 65] },
      { hip: [78, 105], t: 180, arm: [74, 109], leg: { a: -86, l: 0.99 }, toe: [77, 60] }
    ] },
    savasana: { front: 1, top: 1, still: MAT, poses: [
      { hip: [60, 68], t: -90, arm: { a: 66, l: 0.98 }, leg: { a: 80, l: 0.99 } },
      { hip: [60, 68], t: -90, arm: { a: 62, l: 0.98 }, leg: { a: 78, l: 0.99 } }
    ] }
  };
  Object.keys(POSES).forEach(function (id) { POSES[id].time = 2200; POSES[id].hold = 1500; });
  window.GymMoves.add(POSES);
  window.YogaPoses = Object.keys(POSES);
})();
