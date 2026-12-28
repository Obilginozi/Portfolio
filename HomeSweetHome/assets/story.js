/*
 * The story of the house: a squared exercise book, the first drawing, the revisions, and at the
 * end the drawing itself rises into the 3D house. Everything follows the scroll position, so it
 * can be watched forwards, backwards or stopped; "Watch" only scrolls by itself.
 *
 * The drawing is the real one: story/drawing.webp holds its colours and story/ink.webp its
 * handwriting (red: how dark, green: when the pen got there). The exercise book still
 * exists, but there is no photo of it yet: HOUSE below stands in for it, and the page says so. Positions of the drawing are in pixels of the original picture;
 * positions in the garden are in metres, as in home.js.
 */
const BLUE = "#5bc4f7", PENCIL = "#55565f";
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const part = (v, a, b) => clamp((v - a) / (b - a));
const ease = (v) => v * v * (3 - 2 * v);
const mix = (a, b, k) => a + (b - a) * k;

/* ----------------------------------------------------------- the drawing */

// The words, by name: place in ink.webp, size, and place in the drawing
const INK = { yatak: [392, 305, 314, 218, 185, 63], bahce: [390, 744, 170, 104, 224, 374], cocuk: [168, 744, 220, 121, 265, 664], oturma: [840, 537, 109, 132, 694, 76], teras: [465, 537, 109, 201, 612, 489], misafir: [0, 744, 166, 122, 1567, 93], banyo: [90, 868, 73, 61, 1669, 275], calisma: [576, 537, 157, 157, 1567, 513], cardak: [791, 744, 146, 98, 908, 689], oturma2: [735, 537, 103, 135, 1300, 665], balkon: [165, 868, 123, 41, 1196, 821], yasam: [0, 537, 463, 205, 985, 848], kat: [562, 744, 227, 104, 1039, 1053], loft: [0, 305, 237, 230, 606, 894], araba: [239, 305, 151, 226, 1599, 843], otopark: [0, 868, 88, 82, 1708, 1083], park: [650, 0, 313, 233, 138, 937], kapi: [290, 868, 24, 19, 1463, 270], cizgi: [0, 0, 648, 303, 917, 844] };

// Each part of the drawing: left, top, width, height there; where it really ended up in the
// garden (west, south, east, north); when it appears; and the words written on it.
// The yellow note "Alti banyo" was a later addition, so it is left out.
const PARTS = [
  { at: [536, 825, 1259, 358], to: [9.9, 0, 34.6, 11], when: 0, solid: true, words: { cizgi: 0.07, yasam: 0.12, kat: 0.2, loft: 0.26, araba: 0.32, otopark: 0.38, balkon: 0.4 } },
  { at: [1573, 1099, 111, 85], on: 0, when: 0.4, note: true },
  { at: [538, 45, 286, 778], to: [5.95, 11, 11.8, 27.6], when: 0.1, solid: true, words: { teras: 0.44, oturma: 0.48 } },
  { at: [65, 45, 469, 242], to: [0, 20.95, 5.9, 27.7], when: 0.16, solid: true, words: { yatak: 0.5 } },
  { at: [84, 65, 111, 85], on: 3, when: 0.55, note: true },
  { at: [199, 641, 335, 178], to: [0, 11, 5.9, 15.8], when: 0.2, solid: true, words: { cocuk: 0.56 } },
  { at: [1510, 45, 282, 343], to: [27.5, 19.6, 34.6, 27.7], when: 0.24, solid: true, words: { misafir: 0.6, banyo: 0.64 } },
  { at: [1510, 389, 282, 434], to: [27.5, 11, 34.6, 19.5], when: 0.28, solid: true, words: { calisma: 0.66 } },
  { at: [65, 297, 465, 328], to: [0, 15.9, 5.9, 20.85], when: 0.34, words: { bahce: 0.7 } },
  { at: [62, 823, 467, 450], to: [0.2, -17.8, 9.4, -3.2], when: 0.38, words: { park: 0.74 } },
  { at: [909, 613, 513, 202], to: [11.9, 11.2, 27.3, 15.9], when: 0.42, words: { cardak: 0.8, oturma2: 0.83 } },
  { at: [534, 1191, 1262, 84], to: [9.9, -2.5, 34.6, -0.5], when: 0.46 },
  { at: [1804, 53, 96, 360], to: [35.6, 19.6, 37.6, 27.7], when: 0.5 }, { at: [1804, 479, 96, 360], to: [35.6, 11, 37.6, 19.2], when: 0.53 }, { at: [1804, 905, 96, 360], to: [35.6, 2.4, 37.6, 10.6], when: 0.56 },
  { at: [1434, 240, 74, 80], to: [25.6, 22, 27.4, 24], when: 0.62, words: { kapi: 0.66 } },
  { at: [924, 124, 68, 68], to: [13.2, 25.3, 15, 27.1], when: 0.86 }, { at: [1310, 107, 68, 68], to: [23.3, 25.3, 25.1, 27.1], when: 0.88 }, { at: [924, 374, 68, 68], to: [13.2, 18.6, 15, 20.4], when: 0.9 },
  { at: [1304, 367, 68, 68], to: [23.3, 18.6, 25.1, 20.4], when: 0.92 }, { at: [1112, 465, 68, 68], to: [18.2, 17.4, 20, 19.2], when: 0.94 },
  { at: [1046, 230, 238, 118], to: [16.7, 22.2, 21.6, 24.65], when: 0.9, rolls: true },
];
const LIFT = 0.085; // the drawing sits this much above the middle, to leave room for the words
const METRE = 0.021; // of one pixel while the drawing is still a drawing
const SHEET = { x: -8, y: -20, size: 51, pixels: 2048 };
const BIKE = [19.15, 23.45];
const spread = ([x, y, w, h]) => [17.2 + (x - 1024) * METRE, 5.2 - (y + h - 655) * METRE, 17.2 + (x + w - 1024) * METRE, 5.2 - (y - 655) * METRE];
PARTS.forEach((p) => {
  p.from = spread(p.at);
  if (p.on === undefined) return;
  const base = PARTS[p.on].at, to = PARTS[p.on].to, k = Math.min((to[2] - to[0]) / base[2], (to[3] - to[1]) / base[3]);
  p.to = settle(p.at, base, to, k);
});

// Where something written on a part lands: in the same place on it, but never stretched
function settle([x, y, w, h], base, to, k) {
  const cx = mix(to[0], to[2], (x + w / 2 - base[0]) / base[2]), cy = mix(to[3], to[1], (y + h / 2 - base[1]) / base[3]);
  return [cx - (w * k) / 2, cy - (h * k) / 2, cx + (w * k) / 2, cy + (h * k) / 2];
}

// Handwriting that can be written bit by bit
class Word {
  constructor(picture, [x, y, w, h]) {
    this.canvas = document.createElement("canvas");
    Object.assign(this.canvas, { width: w, height: h });
    this.pen = this.canvas.getContext("2d", { willReadFrequently: true });
    this.pen.drawImage(picture, x, y, w, h, 0, 0, w, h);
    this.data = this.pen.getImageData(0, 0, w, h);
    this.source = this.data.data.slice();
    this.written = -1;
    this.write(0);
  }
  write(k) {
    if (Math.abs(k - this.written) < 0.004 && k !== 0 && k !== 1 || k === this.written) return;
    this.written = k;
    const from = this.source, to = this.data.data, now = k * 262;
    for (let i = 0; i < from.length; i += 4) {
      to[i] = to[i + 1] = to[i + 2] = 20;
      to[i + 3] = from[i] ? from[i] * clamp((now - from[i + 1]) / 10) : 0;
    }
    this.pen.putImageData(this.data, 0, 0);
  }
}

/* ------------------------------------------------------ the exercise book */

// A child's house on squared paper, in squares, with the door in the middle. Lines in the order they are drawn.
const HOUSE = [
  [[-4, 0], [-4, 6], [4, 6], [4, 0], [-4, 0]], [[-4, 3], [4, 3]], [[-5, 6], [0, 9], [5, 6], [-5, 6]],
  [[-0.5, 0], [-0.5, 2], [0.5, 2], [0.5, 0]], [[0.25, 1], [0.35, 1]],
  ...[[-3, 1], [2, 1], [-3, 4], [2, 4]].flatMap(([x, y]) => [[[x, y], [x, y + 1], [x + 1, y + 1], [x + 1, y], [x, y]], [[x + 0.5, y], [x + 0.5, y + 1]], [[x, y + 0.5], [x + 1, y + 0.5]]]),
  [[-0.5, 4], [-0.5, 5], [0.5, 5], [0.5, 4], [-0.5, 4]], [[0, 4], [0, 5]], [[-0.5, 4.5], [0.5, 4.5]],
  [[2, 7.8], [2, 9], [3, 9], [3, 7.2]], [[2.5, 9.3], [2.8, 9.6], [2.4, 9.9], [2.9, 10.3], [2.6, 10.7]],
  [[-7.5, 0], [7.5, 0]], [[6, 0], [6, 2]], [[6, 2], [5.2, 2.4], [5.2, 3.4], [6, 4], [6.8, 3.4], [6.8, 2.4], [6, 2]],
  [[-6.8, 8], [-7, 8.6], [-6.6, 9.1], [-6, 9.1], [-5.6, 8.6], [-5.8, 8], [-6.3, 7.8], [-6.8, 8]], [[-6.3, 7.5], [-6.3, 7]], [[-5.4, 8], [-5, 7.7]], [[-7.2, 8], [-7.6, 7.7]], [[-5.3, 8.9], [-4.8, 9.1]],
];
// Cut into short pieces that wobble a little, as by hand
const strokes = HOUSE.map((line, n) => {
  const out = [];
  for (let i = 0; i + 1 < line.length; i++) {
    const [a, b] = [line[i], line[i + 1]], count = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) * 3));
    for (let k = i ? 1 : 0; k <= count; k++) {
      const s = n * 7 + i * 3 + k;
      out.push([mix(a[0], b[0], k / count) + 0.035 * Math.sin(s * 2.1), mix(a[1], b[1], k / count) + 0.035 * Math.sin(s * 1.7 + 2)]);
    }
  }
  return out;
});
const inkLength = strokes.reduce((n, s) => n + s.length, 0);

function person(c, x, y, h, turn = 0, wave = 0) {
  c.save();
  c.translate(x, y - h / 2);
  c.rotate(turn);
  c.beginPath();
  c.arc(0, -h * 0.36, h * 0.13, 0, 7);
  c.moveTo(0, -h * 0.23); c.lineTo(0, h * 0.14);
  c.moveTo(-h * 0.24, -h * (0.02 + 0.2 * wave)); c.lineTo(0, -h * 0.13); c.lineTo(h * 0.24, -h * (0.02 + 0.2 * wave));
  c.moveTo(-h * 0.16, h * 0.5); c.lineTo(0, h * 0.14); c.lineTo(h * 0.16, h * 0.5);
  c.stroke();
  c.restore();
}

/* --------------------------------------------------------------- the page */

export default async function build(stage) {
  const { t, calm } = stage, folder = stage.base + "assets/story/", photos = stage.base + "photos/";
  const picture = async (src) => { const img = new Image(); img.src = src; await img.decode(); return img; };
  if (!document.querySelector("link[data-story]")) {
    await new Promise((done) => {
      const link = Object.assign(document.createElement("link"), { rel: "stylesheet", href: stage.base + "assets/story.css" + stage.version, onload: done, onerror: done });
      link.dataset.story = "";
      document.head.append(link);
    });
  }
  const [colours, ink] = await Promise.all([picture(folder + "drawing.webp"), picture(folder + "ink.webp")]);
  const words = Object.fromEntries(Object.entries(INK).map(([name, box]) => [name, new Word(ink, box)]));

  // Each word of the drawing with the place it became
  const PLACES = [
    ["bahce", folder + "garden.webp", t("Çocuk bahçesi", "The kids' garden")],
    ["cardak", photos + "cardak.webp", t("Çardak", "The pergola")],
    ["araba", photos + "salon-araba-odasi.webp", t("Araba ve motor için çekme kat", "A mezzanine for the car and the motorbike")],
    [null, photos + "acik-banyo.webp", t("Açık hava banyosu ve buz kovası", "The open-air bath and the ice bucket")],
    ["calisma", photos + "calisma-masasi.webp", t("Çalışma odası", "The study")],
    ["yasam", photos + "mutfaktan-salona.webp", t("Mutfak ve yaşam alanı", "The kitchen and living space")],
  ];
  const REVISIONS = [
    [6, "rev6", t("Beyaz duvarlar, çimli rampa, köşede küp saat.", "White walls, a grassy ramp, a cube clock on the corner.")],
    [7, "rev7", t("İçerisi daha bomboş ve bembeyaz.", "Inside, everything is still bare and white.")],
    [8, "rev8", t("Motosiklet avluda, çizimdeki yerinde.", "The motorbike is in the courtyard, where the drawing had it.")],
    [9, "rev9", t("Çardak salona yaklaştı, koltuklar geldi.", "The pergola moved up to the living hall, and the sofas arrived.")],
    [10, "rev10", t("Köşeye barbekü ve dış mutfak kuruldu.", "A barbecue and an outdoor kitchen took the corner.")],
    [11, "rev11", t("Çalılar kalktı, avlu açıldı. Terasa saksılar kondu.", "The hedges went and the courtyard opened up. Plants moved onto the terrace.")],
    [12, "rev12", t("Halı serildi, kitaplar dizildi, lambalar yandı.", "The rug went down, the books went in, the lamps came on.")],
  ];

  // Where each chapter starts, in screens of scrolling
  const A = { book: 0.7, count: 1.9, change: 3.2, draw: 3.9, years: 6.6, places: 9.3 };
  A.night = A.places + PLACES.length * 1.15;
  A.revisions = A.night + 1.1;
  A.back = A.revisions + REVISIONS.length * 0.85 + 0.5;
  A.end = A.back + 5.4;

  const dialog = document.createElement("dialog");
  dialog.className = "story";
  dialog.setAttribute("aria-label", t("Evin hikâyesi", "The story of the house"));
  dialog.innerHTML = `
    <div class="story__scroll" tabindex="0"><div class="story__length"></div></div>
    <div class="story__stage">
      <img class="story__plan" alt="" hidden>
      <canvas></canvas>
      <div class="story__places"></div>
      <section class="story__night"><h2></h2><p></p></section>
      <div class="story__revisions"></div>
      <div class="story__texts"></div>
      <div class="story__finish"><button type="button" class="button button--main" data-walk></button><button type="button" class="button" data-again></button></div>
    </div>
    <div class="story__bar"><button type="button" data-play></button><button type="button" data-language></button><button type="button" data-close></button></div>`;
  const $ = (q) => dialog.querySelector(q);
  const scroll = $(".story__scroll"), canvas = $("canvas"), c = canvas.getContext("2d"), plan = $(".story__plan"), finish = $(".story__finish");
  $(".story__length").style.height = (A.end + 1) * 100 + "%";
  $(".story__night h2").textContent = t("24 Aralık 2026", "24 December 2026");
  $(".story__night p").textContent = t("O gece revizyonlar birbirini izledi. Sabah olduğunda evin odaları vardı.", "That night one revision followed another. By morning the house had rooms.");
  $("[data-walk]").textContent = t("İçeri gir", "Come in");
  $("[data-again]").textContent = t("Başa dön", "Back to the start");
  $("[data-close]").textContent = t("Kapat", "Close");

  /* Texts: from, to, the words, and a class for how they look */
  const TEXTS = [
    [-1, A.book, `<h1>${t("Hayalden eve", "From a dream to a home")}</h1><p>${t("Kareli bir defterde başladı.", "It began in a squared exercise book.")}</p>`, "is-title"],
    [A.book + 0.1, A.count, `<p>${t("İlk evimi ilkokulda, kareli bir deftere çizdim. İki katlıydı.", "I drew my first house at primary school, in a squared exercise book. It had two floors.")}</p>`],
    [A.count + 0.05, A.change - 0.1, `<p>${t("Cetvelim karelerdi: duvarın boyunu, pencerenin enini, hepsini tek tek kare sayarak bulurdum.", "The squares were my ruler. The length of a wall, the width of a window: I found them all by counting.")}</p>`],
    [A.book + 0.1, A.change - 0.1, `<small>${t("2004 civarı. Defter hâlâ duruyor, buradaki çizim temsili.", "Around 2004. The exercise book still exists; this drawing only stands in for it.")}</small>`, "is-note"],
    [A.change, A.draw + 0.05, `<p class="is-large">${t("Defterler değişti, hayal değişmedi.", "The notebooks changed. The dream did not.")}</p>`, "is-middle"],
    [A.draw + 0.3, A.years - 0.15, `<p>${t("Mavi kutular, el yazısı notlar, ortada bir motosiklet.", "Blue boxes, handwritten notes, a motorbike in the middle.")}</p>`],
    [A.draw + 0.3, A.years - 0.15, `<small>${t("Çizimin kendisi, hatırladığım kadarıyla 2022'den.", "The drawing itself, from 2022 as far as I remember.")}</small>`, "is-note"],
    [A.years, A.years + 1.15, `<p>${t("Bu çizime baktığımda bitmiş evi görüyordum. Yıllarca böyle oldu.", "When I looked at this drawing, I saw the finished house. It was like that for years.")}</p>`],
    [A.years + 1.2, A.places - 0.05, `<p>${t("Çocuklarımın, torunlarımın yerlerde yuvarlanıp oynadığı, içine mutlu bir aile tablosunun sığdığı bir ev.", "A house where my children and grandchildren roll around and play, with room for one happy family picture.")}</p>`],
    [A.back + 0.35, A.back + 1.5, `<p>${t("O kareler zamanla plana,", "In time, those squares became a plan,")}</p>`],
    [A.back + 1.6, A.back + 3.1, `<p>${t("plan da duvarlara dönüştü.", "and the plan became walls.")}</p>`],
    [A.end - 0.75, 1e9, `<p class="is-large">${t("Şimdi kapısı açık.<br>Buyurun, içeri girin.", "Now the door is open.<br>Please, come in.")}</p>`, "is-last"],
  ].map(([from, to, html, look = ""]) => {
    const node = document.createElement("div");
    node.className = "story__text " + look;
    node.innerHTML = html;
    $(".story__texts").append(node);
    return { from, to, node };
  });

  const later = []; // pictures that load once the story is open
  const places = PLACES.map(([name, src, label], i) => {
    const node = document.createElement("section");
    node.className = "story__place";
    node.innerHTML = `<div class="story__block"><img alt=""></div><div class="story__word"></div><p></p>`;
    node.querySelector("img").alt = node.querySelector("p").textContent = label;
    later.push([node.querySelector("img"), src]);
    const holder = node.querySelector(".story__word"), place = { node, holder, start: A.places + i * 1.15, block: node.firstChild, img: node.querySelector("img"), label: node.querySelector("p") };
    if (name) {
      picture(folder + `word-${name}.webp`).then((big) => {
        place.word = new Word(big, [0, 0, big.width, big.height]);
        place.ratio = big.width / big.height;
        holder.append(place.word.canvas);
        shown = -1;
      }).catch(() => {});
    } else {
      holder.classList.add("is-sticker");
      holder.textContent = "Açık hava banyosu ve buz kovası";
      place.ratio = 1.25;
    }
    $(".story__places").append(node);
    return place;
  });
  const revisions = REVISIONS.map(([number, file, text], i) => {
    const node = document.createElement("section");
    node.className = "story__revision";
    node.innerHTML = `<img alt=""><div><b></b><p></p></div>`;
    node.querySelector("b").textContent = t("Revizyon ", "Revision ") + number;
    node.querySelector("p").textContent = node.querySelector("img").alt = text;
    later.push([node.querySelector("img"), folder + file + ".webp"]);
    $(".story__revisions").append(node);
    return { node, note: node.lastChild, start: A.revisions + i * 0.85 };
  });
  later.push([plan, photos + "plan-ust.webp"]);
  document.body.append(dialog);

  /* ------------------------------------------------------------- drawing */

  let W = 0, H = 0, shown = -1, now = 0, playing = false, run = 0, last = 0, idle = 0;
  const map = { x: 0, y: 0, k: 1 }; // the point in the middle and the pixels per metre
  const box = ([x0, y0, x1, y1]) => [W / 2 + (x0 - map.x) * map.k, H / 2 - (y1 - map.y) * map.k, (x1 - x0) * map.k, (y1 - y0) * map.k];

  // morph: 0 as drawn, 1 where everything really is. done: how much is drawn. sun: angle of the shadows
  function drawing(pen, frame, morph, done, sun) {
    const moved = PARTS.map((p, i) => {
      const k = ease(part(morph, (i % 7) * 0.05, 0.7 + (i % 7) * 0.05));
      return p.from.map((v, n) => mix(v, p.to[n], k));
    });
    if (sun !== null) {
      const dx = Math.cos(sun) * -1.9 * map.k, dy = -Math.abs(Math.sin(sun)) * 0.9 * map.k;
      pen.fillStyle = "#dde3ea";
      PARTS.forEach((p, i) => {
        if (!p.solid) return;
        const [x, y, w, h] = frame(moved[i]), corners = [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
        corners.forEach(([ax, ay], n) => {
          const [bx, by] = corners[(n + 1) % 4];
          pen.beginPath();
          pen.moveTo(ax, ay); pen.lineTo(bx, by); pen.lineTo(bx + dx, by + dy); pen.lineTo(ax + dx, ay + dy);
          pen.fill();
        });
        pen.fillRect(x + dx, y + dy, w, h);
      });
    }
    PARTS.forEach((p, i) => {
      const k = ease(part(done, p.when, p.when + 0.1));
      if (!k) return;
      const [x, y, w, h] = frame(moved[i]);
      if (p.solid) { // pulled open from its corner, as in a drawing app
        pen.fillStyle = BLUE;
        pen.fillRect(x, y, w * k, h * k);
        return;
      }
      pen.save();
      pen.globalAlpha = Math.min(1, k * 2);
      if (!p.note) pen.globalCompositeOperation = "multiply";
      pen.translate(x + w / 2 - (p.rolls ? (1 - k) * w * 2 : 0), y + h / 2);
      const s = p.rolls ? 1 : mix(0.7, 1, k) + 0.12 * Math.sin(k * Math.PI);
      pen.scale(s, s);
      pen.drawImage(colours, ...p.at, -w / 2, -h / 2, w, h);
      pen.restore();
    });
    PARTS.forEach((p, i) => {
      for (const name in p.words) {
        const k = part(done, p.words[name], p.words[name] + 0.09);
        if (!k) continue;
        const word = words[name], [, , w, h, x, y] = INK[name], [bx, by, bw, bh] = frame(moved[i]);
        word.write(k);
        // Words keep their shape however their box is stretched
        const s = Math.min(bw / p.at[2], bh / p.at[3]);
        pen.drawImage(word.canvas, bx + ((x + w / 2 - p.at[0]) / p.at[2]) * bw - (w * s) / 2, by + ((y + h / 2 - p.at[1]) / p.at[3]) * bh - (h * s) / 2, w * s, h * s);
      }
    });
  }

  // Where the first house stands: higher on phones, where the words below take more lines
  const ground = () => H * (H > W ? 0.66 : 0.72);

  function squares(size, lines, dots) {
    const x0 = (W / 2) % size, y0 = (ground()) % size;
    if (lines > 0) {
      c.globalAlpha = lines;
      c.strokeStyle = "#cfe0f1";
      c.lineWidth = 1;
      c.beginPath();
      for (let x = x0; x < W; x += size) { c.moveTo(x, 0); c.lineTo(x, H); }
      for (let y = y0; y < H; y += size) { c.moveTo(0, y); c.lineTo(W, y); }
      c.stroke();
      c.strokeStyle = "#f0b9b4";
      c.beginPath();
      const margin = x0 + size * Math.min(2, Math.floor(W / size / 9));
      c.moveTo(margin, 0); c.lineTo(margin, H);
      c.stroke();
    }
    if (dots > 0) { // the squares become the dots of the drawing app
      c.globalAlpha = dots;
      c.fillStyle = "#d9d9de";
      const d = size / 2;
      for (let x = x0 % d; x < W; x += d) for (let y = y0 % d; y < H; y += d) c.fillRect(x - 0.8, y - 0.8, 1.6, 1.6);
    }
    c.globalAlpha = 1;
  }

  function book(u, size) {
    const k = part(u, A.book, A.count + 0.35), count = part(u, A.count, A.change - 0.35), gone = ease(part(u, A.change, A.change + 0.45));
    if (!k || gone === 1) return;
    const X = (x) => W / 2 + x * size, Y = (y) => ground() - y * size;
    c.save();
    c.globalAlpha = 1 - gone;
    // Counting: eight squares along the wall, then six up
    const n = Math.floor(count * 14.99);
    c.font = `600 ${size * 0.5}px "Bradley Hand", "Segoe Print", "Noteworthy", "Comic Sans MS", cursive`;
    c.textAlign = "center";
    c.textBaseline = "middle";
    for (let i = 0; i < n; i++) {
      const across = i < 8, x = across ? -4 + i : 4, y = across ? -1 : i - 8;
      c.fillStyle = "rgba(91, 196, 247, .22)";
      c.fillRect(X(x), Y(y + 1), size, size);
      c.fillStyle = "#2a78b8";
      c.fillText(across ? i + 1 : i - 7, X(x + 0.5), Y(y + 0.5));
    }
    c.strokeStyle = PENCIL;
    c.lineCap = c.lineJoin = "round";
    let left = k * inkLength;
    for (const line of strokes) {
      if (left <= 0) break;
      for (const pass of [0, 1]) { // twice, like a pencil that goes over a line again
        c.lineWidth = size * (pass ? 0.03 : 0.07);
        c.beginPath();
        line.slice(0, Math.ceil(left)).forEach(([x, y], i) => c[i ? "lineTo" : "moveTo"](X(x) + pass * size * 0.045, Y(y) + pass * size * 0.03 * Math.sin(i)));
        c.stroke();
      }
      left -= line.length;
    }
    c.restore();
  }

  // Children tumble across the courtyard of the drawing, and in the end the family stands together
  function family(u) {
    const k = part(u, A.years + 1.1, A.places - 0.2), out = part(u, A.places + 0.1, A.places + 0.2);
    if (!k || out === 1) return;
    const spot = (x, y) => box([...at(x, y), ...at(x, y)]), at = (x, y) => [17.2 + (x - 1024) * METRE, 5.2 - (y - 655) * METRE];
    c.save();
    c.strokeStyle = "#1d1d1f";
    c.lineCap = "round";
    const size = 104 * METRE * map.k;
    c.lineWidth = Math.max(1.4, size * 0.05);
    [[0, 215, 0.72, 1], [0.12, 445, 0.6, -1], [0.22, 590, 0.66, 1]].forEach(([delay, y, scale, way]) => {
      const m = part(k, delay, delay + 0.62), x = way > 0 ? mix(850, 1470, m) : mix(1470, 850, m);
      if (!m || m === 1) return;
      const [px, py] = spot(x, y);
      c.globalAlpha = Math.min(1, m * 8, (1 - m) * 8);
      person(c, px, py - Math.abs(Math.sin(m * 9)) * size * 0.25, size * scale, way * m * 6 * Math.PI, 1);
    });
    const f = part(k, 0.55, 0.95);
    [[982, 1], [1050, 0.92], [1106, 0.55], [1156, 0.66], [1204, 0.48], [1262, 0.88], [1330, 0.95]].forEach(([x, scale], i) => {
      const a = part(f, i * 0.1, i * 0.1 + 0.3);
      if (!a) return;
      const [px, py] = spot(x, 462);
      c.globalAlpha = a;
      person(c, px, py - Math.sin(a * Math.PI) * size * 0.3, size * scale, 0, 0.25);
    });
    c.restore();
  }

  /* The camera of the drawing: close to the pen at first, then all of it */
  function follow(u) {
    const wide = Math.min(W / 42, (H * 0.7) / 27), near = Math.min((H * 0.66) / 27, wide * 2.4), d = part(u, A.draw, A.years - 0.5);
    const path = [[0, 20, -2], [0.3, 25, -2], [0.5, 7, 8], [0.66, 29, 9], [0.8, 14, 0], [1, 17.2, 5.2]]; // how far along, x, y
    let i = 0;
    while (i < path.length - 2 && d > path[i + 1][0]) i++;
    const k = ease(part(d, path[i][0], path[i + 1][0])), away = ease(part(d, 0.78, 1));
    map.k = mix(near, wide, away);
    // Never show more emptiness beside the drawing than there is
    const slack = Math.max(0, 21 - W / map.k / 2);
    map.x = 17.2 + clamp(mix(path[i][1], path[i + 1][1], k) - 17.2, -slack, slack);
    map.y = mix(path[i][2], path[i + 1][2], k) * (1 - away) + 5.2 * away - LIFT * H / map.k;
  }

  function paper(u) {
    const size = Math.min(W / 17, H / 15);
    const change = ease(part(u, A.change + 0.1, A.change + 0.6)), again = u >= A.back - 0.5;
    c.setTransform(canvas.width / W, 0, 0, canvas.width / W, 0, 0);
    c.fillStyle = "#fff";
    c.fillRect(0, 0, W, H);
    if (!again) {
      squares(size, 1 - change, change);
      book(u, size);
      if (u < A.draw - 0.05) return;
      follow(u);
      const years = part(u, A.years, A.places - 0.1), days = 3, sun = years * days * Math.PI;
      const awake = part(years, 0, 0.05) * (1 - part(years, 0.93, 1));
      drawing(c, box, 0, part(u, A.draw, A.years - 0.4), awake ? sun : null);
      if (awake) { // days go by: the light warms, dims and comes back
        const dark = Math.pow(Math.abs(Math.cos(sun)), 6) * awake;
        c.globalCompositeOperation = "multiply";
        c.fillStyle = `rgb(${mix(255, 126, dark)}, ${mix(255, 146, dark)}, ${mix(255, 196, dark)})`;
        c.fillRect(0, 0, W, H);
        c.globalCompositeOperation = "source-over";
      }
      family(u);
      return;
    }
    squares(size, 0, 1 - part(u, A.back + 1, A.back + 1.5));
    const morph = part(u, A.back + 0.45, A.back + 1.45), k = ease(morph), wide = Math.min(W / 42, (H * 0.7) / 27), real = overhead();
    map.k = mix(wide, real, k);
    map.x = 17.2;
    map.y = 5.2 - (LIFT * (1 - k) * H) / map.k;
    drawing(c, box, morph, 1, null);
  }

  /* ------------------------------------------------------------ the house */

  const overhead = () => Math.min(W / 43, H / 50);

  // Stops of the flight: how far along, angle around the house, height angle, distance, target, field of view
  function flight(k) {
    const tall = H > W, far = tall ? 1.35 : 1, top = H / overhead() / 2 / Math.tan((15 * Math.PI) / 180), fov = tall ? 78 : 62;
    const stops = [
      [0, -90, 89.99, top, 17.2, 5.2, 0, 30], [0.36, -72, 46, 50 * far, 17.2, 7, 1, mix(30, fov, 0.75)], [0.62, 5, 32, 40 * far, 18, 10, 1, fov],
      [0.82, 68, 24, 27, 19, 13.5, 1.4, fov], [1, 90, 0, 12.7, 19.15, 16, 1.62, fov],
    ];
    let i = 0;
    while (i < stops.length - 2 && k > stops[i + 1][0]) i++;
    // A smooth curve through all stops
    const q = part(k, stops[i][0], stops[i + 1][0]), a = stops[Math.max(0, i - 1)], b = stops[i], d = stops[i + 1], e = stops[Math.min(stops.length - 1, i + 2)];
    const v = b.map((_, n) => {
      const span = d[0] - b[0], m0 = i ? ((d[n] - a[n]) / (d[0] - a[0])) * span : 0, m1 = e === d ? 0 : ((e[n] - b[n]) / (e[0] - b[0])) * span;
      return (2 * q ** 3 - 3 * q ** 2 + 1) * b[n] + (q ** 3 - 2 * q ** 2 + q) * m0 + (3 * q ** 2 - 2 * q ** 3) * d[n] + (q ** 3 - q ** 2) * m1;
    });
    const az = (v[1] * Math.PI) / 180, el = (clamp(v[2], 0, 89.99) * Math.PI) / 180, flat = v[3] * Math.cos(el);
    return { x: v[4] + flat * Math.cos(az), y: v[5] + flat * Math.sin(az), z: v[6] + v[3] * Math.sin(el), yaw: Math.atan2(-Math.cos(az), -Math.sin(az)), pitch: -el, fov: v[7] };
  }

  let laid = false;
  function layDrawing() {
    if (laid) return;
    const sheet = document.createElement("canvas"), k = SHEET.pixels / SHEET.size;
    sheet.width = sheet.height = SHEET.pixels;
    const pen = sheet.getContext("2d");
    pen.fillStyle = "#fff";
    pen.fillRect(0, 0, SHEET.pixels, SHEET.pixels);
    drawing(pen, ([x0, y0, x1, y1]) => [(x0 - SHEET.x) * k, (SHEET.y + SHEET.size - y1) * k, (x1 - x0) * k, (y1 - y0) * k], 1, 1, null);
    stage.sheet(sheet, SHEET.x, SHEET.y, SHEET.size, SHEET.size, BIKE);
    laid = true;
  }

  function finale(u) {
    const three = stage.ready(), f = u - A.back;
    if (three) stage.open();
    const over = part(f, 1.5, 1.7);
    canvas.style.opacity = 1 - over;
    dialog.classList.toggle("is-clear", three && f > 1.4 && u < 1e8);
    if (three) {
      plan.hidden = true;
      if (f < 1.4) return;
      layDrawing();
      stage.draw(flight(part(f, 1.8, 5)), Math.max(0.001, ease(part(f, 1.75, 2.7))), 1 - part(f, 4.3, 4.4), part(f, 2.7, 4.3) ** 2.6 * 330);
    } else { // without 3D the drawing turns into the finished plan
      const k = (overhead() / 22.25);
      plan.hidden = f < 1.4;
      Object.assign(plan.style, { width: 960 * k + "px", left: W / 2 - (127 + 17.2 * 22.25) * k + "px", top: H / 2 - (680 - 5.2 * 22.25) * k + "px" });
    }
  }

  /* ----------------------------------------------------------- one moment */

  function show(node, k) {
    node.style.opacity = k;
    node.style.visibility = k > 0.01 ? "visible" : "hidden";
  }

  function render(u) {
    const covered = u > A.places + 0.3 && u < A.back - 0.45;
    if (!covered) paper(u);
    for (const { from, to, node } of TEXTS) {
      const k = Math.min(part(u, from, from + 0.18), 1 - part(u, to - 0.15, to));
      show(node, k);
      node.style.transform = `translateY(${(1 - ease(part(u, from, from + 0.25))) * 18}px)`;
    }
    places.forEach((p, i) => {
      const q = (u - p.start) / 1.15, on = q > -0.02 && u < (i < places.length - 1 ? places[i + 1].start + 0.35 : A.night + 0.45);
      p.node.style.visibility = on ? "visible" : "hidden";
      if (!on) return;
      const rise = ease(part(q, 0, 0.24)), open = ease(part(q, 0.44, 0.7));
      p.node.style.transform = `translateY(${(1 - rise) * 100}%)`;
      const bw = Math.min(W * 0.78, H * 0.9), bh = Math.min(H * 0.5, bw * 0.62), ix = (W - bw) / 2, iy = (H - bh) / 2;
      p.block.style.clipPath = `inset(${iy * (1 - open)}px ${ix * (1 - open)}px)`;
      p.block.style.setProperty("--shade", open);
      p.img.style.opacity = part(q, 0.48, 0.66);
      p.img.style.transform = `scale(${mix(1.12, 1, ease(part(q, 0.44, 1)))})`;
      const size = Math.min(bw * 0.62, bh * 0.72 * p.ratio), end = Math.min(W * 0.4, 230, 130 * p.ratio), s = mix(1, end / size, open);
      const margin = Math.max(20, W * 0.04);
      Object.assign(p.holder.style, { width: size + "px", height: size / p.ratio + "px", transform: `translate(${mix((W - size) / 2, margin, open)}px, ${mix((H - size / p.ratio) / 2, H - margin * 0.6 - 96 - (size / p.ratio) * s, open)}px) scale(${s})` });
      if (p.word) { p.word.write(part(q, 0.16, 0.42)); p.holder.style.filter = `invert(${open})`; }
      else Object.assign(p.holder.style, { opacity: part(q, 0.16, 0.24), fontSize: size * 0.118 + "px" });
      p.label.style.opacity = part(q, 0.66, 0.76);
    });
    const night = $(".story__night");
    night.style.visibility = u > A.night && u < A.revisions + 0.6 ? "visible" : "hidden";
    night.style.transform = `translateY(${(1 - ease(part(u, A.night, A.night + 0.35))) * 100}%)`;
    revisions.forEach((r, i) => {
      const next = revisions[i + 1], k = ease(part(u, r.start, r.start + 0.42)), leave = ease(part(u, A.back - 0.45, A.back));
      r.node.style.visibility = k && !(next && u > next.start + 0.45) && leave < 1 ? "visible" : "hidden";
      r.node.style.clipPath = `inset(0 0 0 ${(1 - k) * 100}%)`;
      r.node.style.transform = `translateY(${-leave * 100}%)`;
      r.note.style.opacity = part(u, r.start + 0.3, r.start + 0.42);
    });
    if (u > A.back - 0.5) finale(u);
    else {
      canvas.style.opacity = 1;
      dialog.classList.remove("is-clear");
      plan.hidden = true;
    }
    const over = part(u, A.end - 0.4, A.end - 0.15);
    show(finish, over);
  }

  function resize() {
    W = innerWidth;
    H = innerHeight;
    const k = Math.min(2, devicePixelRatio || 1);
    canvas.width = Math.round(W * k);
    canvas.height = Math.round(H * k);
    shown = -1;
  }

  function play(value) {
    playing = value;
    $("[data-play]").textContent = playing ? t("Durdur", "Pause") : t("Oynat", "Play");
  }

  let position = 0;
  function tick(time) {
    if (!dialog.open) return;
    run = requestAnimationFrame(tick);
    const dt = Math.min(0.05, (time - last) / 1000 || 0.016);
    last = time;
    if (playing) {
      position += dt * 0.42 * H;
      scroll.scrollTop = position;
      if (position >= A.end * H) play(false);
    }
    const goal = playing ? position / H : scroll.scrollTop / H;
    now = calm || Math.abs(goal - now) < 0.0008 ? goal : now + (goal - now) * (1 - Math.exp(-dt * 7));
    // The mirrors of the 3D house fill in over some frames, so its last view keeps being drawn
    idle = now === shown ? idle + 1 : 0;
    if (idle > (now > A.back + 1.4 ? 150 : 0)) return;
    shown = now;
    render(now);
  }

  function open(at = 0) {
    document.body.classList.add("is-story");
    later.splice(0).forEach(([img, src]) => { img.src = src; });
    dialog.showModal();
    resize();
    now = at;
    scroll.scrollTop = position = at * H;
    scroll.focus({ preventScroll: true });
    play(!calm && !at);
    last = performance.now();
    cancelAnimationFrame(run);
    run = requestAnimationFrame(tick);
  }

  stage.otherLanguage($("[data-language]"), () => scroll.scrollTop / H);

  let walk = false;
  dialog.addEventListener("close", () => {
    cancelAnimationFrame(run);
    document.body.classList.remove("is-story");
    stage.close(walk && stage.ready());
    walk = false;
  });
  addEventListener("resize", () => { if (dialog.open) { const at = scroll.scrollTop / H; resize(); scroll.scrollTop = position = at * H; } });
  // Any touch of the visitor's own takes over from the player
  ["wheel", "touchstart", "pointerdown"].forEach((type) => scroll.addEventListener(type, () => play(false), { passive: true }));
  dialog.addEventListener("keydown", (event) => { if (/^(Arrow(Up|Down)|Page(Up|Down)|Home|End)$/.test(event.key) || (event.key === " " && event.target === scroll)) play(false); });
  $("[data-play]").onclick = () => {
    if (!playing && scroll.scrollTop >= A.end * H - 2) scroll.scrollTop = now = 0;
    position = scroll.scrollTop;
    play(!playing);
  };
  $("[data-close]").onclick = () => dialog.close();
  $("[data-walk]").onclick = () => { walk = true; dialog.close(); };
  $("[data-again]").onclick = () => { scroll.scrollTop = position = now = 0; play(!calm); };
  if (!stage.ready()) $("[data-walk]").hidden = document.body.classList.contains("is-lost");

  return { open };
}
