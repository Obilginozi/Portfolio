/*
 * Home Sweet Home: a walk through the house in the browser.
 *
 * The geometry and the light are prepared beforehand in Blender: `house.bin` holds the
 * meshes, `day-*.webp` and `night-*.webp` hold the light calculated for each surface. This file
 * only draws them and handles the walking. Coordinates are in metres: x east, y north, z up;
 * z 0 is the entrance level. three.js wants y up, so (x, y, z) becomes (x, z, -y) when drawing.
 */
import * as T from "./three.min.js";
import makeLife, { makeParts, PART } from "./life.js?v=14";

const BASE = new URL("../", import.meta.url).pathname;
const VERSION = "?v=16", DATA = "?v=11"; // DATA only changes with the files in data/ and photos/
const $ = (id) => document.getElementById(id);
const body = document.body;

// The language of the device, until the visitor picks one
const LANGUAGE = "home-language", RETURN = "home-return";
const stored = (box, key) => { try { return box.getItem(key); } catch { return null; } };
const store = (box, key, value) => { try { box.setItem(key, value); } catch { /* private browsing: it just is not kept */ } };
const asked = new URLSearchParams(location.search).get("lang") || stored(localStorage, LANGUAGE);
const turkish = asked ? asked === "tr" : (navigator.languages || [navigator.language]).some((l) => /^tr\b/i.test(l));
const t = (tr, en) => (turkish ? tr : en);
const phone = matchMedia("(hover: none) and (pointer: coarse)").matches;
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
document.documentElement.lang = turkish ? "tr" : "en";

/* ---------------------------------------------------------------- content */

// name, x, y, floor height and the direction to look in; the views of the original renders
const GROUPS = [
  [t("Dışarısı", "Outside"), [
    [t("Bahçe kapısı", "Garden gate"), 15.9, -20.2, 0, 0.27, 0.96],
    [t("Giriş kapısı", "Front door"), 18.6, -8, 0, 0.12, 0.99],
    [t("Otopark", "Parking"), 12.2, -10.2, 0, -0.85, 0.53],
    [t("Rampa", "Ramp"), 20.6, -11.8, 0, 0.7, 0.71],
    [t("Okuma cumbası, dışarıdan", "Reading bay from outside"), 11.4, -5.5, 0, -0.66, 0.75],
    [t("İç avlu", "Courtyard"), 19.15, 28.7, 0, 0, -1],
    [t("Motosiklet", "Motorcycle"), 16.6, 21.7, 0, 0.8, 0.6, -0.16],
    [t("Robot çim biçme makinesi", "Robot mower"), -2.6, 1.6, 0, 0.92, 0.39, -0.38],
    [t("Ateş çukuru", "Fire pit"), 17.9, 15.4, 0, -0.9, -0.44, -0.16],
    [t("Çardak", "Pergola"), 21.2, 16.8, 0, 0.6, -0.8],
    [t("Çocuk bahçesi", "Kids' garden"), 6.6, 20.0, 0, -0.65, -0.76, -0.1],
    [t("Açık banyo", "Open-air bathroom"), -0.4, 24.0, 0, -0.55, 0.83],
  ]],
  [t("Zemin kat", "Ground floor"), [
    [t("Giriş holü", "Entrance hall"), 19.15, -1.6, 0, 0.02, 1],
    [t("Salon", "Living hall"), 20.75, 2.55, 0, -0.55, 0.83],
    [t("Gömme oturma alanı", "Sunken sitting area"), 17.1, 7.0, 0, -0.96, 0.28, -0.22],
    [t("Yemek masası", "Dining table"), 22.6, 5.4, 0, 0.71, 0.71],
    [t("Mutfak", "Kitchen"), 27.3, 3.05, 0, 0.7, 0.71],
    [t("Ada şöminesi", "Island fireplace"), 29.3, 9.4, 0, 0.82, -0.57, -0.2],
    [t("Kiler", "Pantry"), 33.6, 1.9, 0, -0.9, -0.44],
    [t("TV salonu", "TV room"), 9.2, 2.6, 0, -1, 0.02],
    [t("Okuma cumbası", "Reading bay"), 5.3, 2.9, 0, 0.5, -0.86],
    [t("Kitaplık köşesi", "Library corner"), 9.6, 6.6, 0, -0.75, 0.66],
    [t("Ana banyo", "Main bathroom"), 3.2, 8.9, 0, -0.67, -0.74],
    [t("Çamaşır odası", "Laundry room"), 2.9, 5.3, 0, -0.95, -0.3],
    [t("Teknik oda", "Utility room"), 0.75, 1.75, 0, 0.92, 0.38, -0.12],
    [t("Çocuk oyun ve ders odası", "Kids' play and study room"), 4.6, 15.0, 0, 0.77, -0.64],
    [t("Çocuk banyosu", "Kids' bathroom"), 3.2, 14.2, 0, -0.92, 0.4],
    [t("Giyinme odası", "Dressing room"), 4.4, 22.3, 0, 0.7, 0.71],
    [t("Döner merdiven", "Spiral stairs"), 4.35, 25.4, 0, -0.97, 0.23],
    [t("Tuvalet", "Powder room"), 2.4, 23.0, 0, -0.75, -0.66],
    [t("Çalışma odası", "Study"), 30.4, 13.6, 0, 0.6, 0.8],
    [t("Spor köşesi", "Exercise corner"), 31.4, 15.6, 0, 0.1, -0.99],
    [t("Davul ve müzik köşesi", "Drums and music corner"), 32.6, 16.9, 0, -0.45, 0.89],
    [t("Misafir odası", "Guest room"), 29.0, 25.4, 0, 0.93, -0.36],
    [t("Misafir banyosu", "Guest bathroom"), 32.6, 22.6, 0, 0.9, 0.44],
  ]],
  [t("Üst kat", "Upper floor"), [
    [t("Araba odası", "Car room"), 28.95, 6.9, 2.8, 0.6, -0.8],
    [t("Araba odasından salon", "Living hall from the car room"), 28.8, 8.05, 2.8, -0.94, -0.34],
    [t("Yatak odası", "Bedroom"), 5.35, 21.7, 2.8, -0.67, 0.74],
    [t("Yatak odasındaki banyo", "Bath in the bedroom"), 2.1, 25.2, 2.8, -0.62, -0.78, -0.35],
    [t("Renkli cam", "Coloured glass"), 4.8, 24.75, 2.8, -0.91, 0.41],
    [t("Çocuk yatak odası", "Kids' bedroom"), 5.3, 12.4, 2.8, -0.89, 0.45],
    [t("Büyük teras", "Big terrace"), 6.8, 12.6, 2.8, 0.25, 0.97],
    [t("Terasın çocuk tarafı", "Kids' side of the terrace"), 8.6, 1.2, 2.8, -0.48, 0.87],
    [t("Kum ve şezlonglar", "Sand and loungers"), 33.6, 21.2, 2.8, -0.5, 0.86],
    [t("Tenis duvarı", "Tennis wall"), 31, 15.4, 2.8, 0, -1],
  ]],
];

// x, y of the guided walk. The height follows the floor.
const WALK = [
  [16, -17.2], [16, -12], [16.2, -8.6], [18.2, -8.2], [19.15, -6.2], [19.15, -2.4], [19.15, 0.6], [19.15, 3.4], [16.6, 4.4],
  [13.4, 5], [10.4, 4.6], [9.3, 5.5], [7.4, 6.3], [9.3, 6.9], [10.3, 6.4], [10.3, 5], [16.2, 4.7], [17.9, 7.6], [18.6, 10.3], [18.8, 12.6],
  [18.6, 16.8], [17, 19.5], [16.8, 21.6], [19, 20.6], [20.6, 17], [20.4, 13.4], [20.6, 10.3], [20.4, 7.6], [22.4, 4.8], [26, 4.8], [29.4, 4.6], [29.4, 9.1], [28.2, 10.2], [28.2, 12], [28.2, 15.15], [29.9, 15.15], [31.6, 14.4],
  [31.8, 17.4], [31.8, 18.8], [31.8, 17.4], [31.2, 15.15], [28.2, 15.15], [28.2, 20.5], [28.3, 22], [30, 22.4], [30.4, 24.6], [30, 22.4], [28.3, 22], [28.2, 20.5], [28.2, 11.6], [28, 10.2],
  [27.4, 5.2], [23.2, 3], [22.6, 0.95], [23.8, 0.86], [28.6, 0.86], [29.3, 1.4], [29.3, 7.4], [30, 8.3],
];

const ROOMS = {
  salon: t("Salon", "Living hall"), tv: t("TV salonu ve kitaplık", "TV room and library"), mutfak: t("Mutfak", "Kitchen"), kiler: t("Kiler", "Pantry"),
  araba: t("Araba odası", "Car room"), teknik: t("Teknik oda ve depo", "Utility room"), camasir: t("Çamaşır odası", "Laundry room"), banyo: t("Ana banyo", "Main bathroom"),
  hol: t("Giriş holü", "Entrance hall"), cbanyo: t("Çocuk banyosu", "Kids' bathroom"), cocuk: t("Çocuk oyun ve ders odası", "Kids' play and study room"),
  gbanyo: t("Tuvalet", "Powder room"), giyinme: t("Giyinme odası", "Dressing room"), ebeveyn: t("Yatak odası", "Bedroom"), cyatak: t("Çocuk yatak odası", "Kids' bedroom"),
  batikor: t("Batı koridoru", "West corridor"), dogukor: t("Doğu koridoru", "East corridor"), calisma: t("Çalışma odası", "Study"),
  mbanyo: t("Misafir banyosu", "Guest bathroom"), misafir: t("Misafir odası", "Guest room"),
};

// Brightness per room in stops by day, as in the original renders; the rest is outdoors
const STOPS = { salon: 1.25, tv: 1.5, mutfak: 1.15, kiler: 1.5, araba: 1.2, teknik: 1.8, camasir: 1.7, banyo: 1.9, hol: 2.4, cbanyo: 1.6, cocuk: 1.6, gbanyo: 1.7, giyinme: 1.8, ebeveyn: 1.15, cyatak: 1.45, batikor: 0.95, dogukor: 0.95, calisma: 1.6, mbanyo: 1.9, misafir: 1.8 };

// Outdoor areas by x0, x1, y0, y1, lowest and highest floor, and their brightness
const AREAS = [
  [10.95, 17, 11, 16.2, -1, 1, t("Ateş çukuru", "Fire pit"), 0.6], [17, 27.4, 11, 16, -1, 1, t("Çardak", "Pergola"), 0.7], [0, 9.4, 15.8, 21, -1, 1, t("Çocuk bahçesi", "Kids' garden"), 1], [-3.3, 0, 20.9, 27.7, -1, 1, t("Açık banyo", "Open-air bathroom"), 0.8],
  [0, 11.8, 0, 27.6, 2, 4, t("Büyük teras", "Big terrace"), 0.35], [27.4, 34.6, 22, 28.7, 2, 4, t("Kum ve şezlonglar", "Sand and loungers"), 0.35], [27.4, 34.6, 11, 22, 2, 4, t("Tenis duvarı", "Tennis wall"), 0.35],
  [19, 38, -18, 0, 0.1, 4, t("Rampa", "Ramp"), 0.35], [10.95, 27.4, 16, 31, -1, 1, t("İç avlu", "Courtyard"), 0.5], [-0.5, 9.6, -9, -2.6, -1, 1, t("Otopark", "Parking"), 0.35], [-4.2, 38.5, -21.5, 0, -1, 4, t("Ön bahçe", "Front garden"), 0.35], [-4.2, 38.5, 0, 31, -1, 4, t("Bahçe", "Garden"), 0.4],
];

// Metres to pixels on the 3D plan pictures (960 px wide): both share one scale
const PLAN = { x0: 127, y0: 680, k: 22.25, w: 960, h: 768 };

/* ---------------------------------------------------------------- texts */

$("intro").textContent = t("Evi yürüyerek gez, gündüzünü ve akşamını gör.", "Walk through the house, by day and at dusk.");
$("go").textContent = t("Gez", "Walk");
$("goTour").textContent = t("Turu izle", "Watch the tour");
$("goPhotos").textContent = t("Fotoğraflar", "Photos");
$("hint").textContent = phone
  ? t("Soldaki yuvarlakla yürü, ekranı sürükleyerek bak, yere dokununca oraya git. Kapıda, yatakta, koltukta ne yapabileceğin bir tuşla çıkar.", "Walk with the circle on the left, drag to look, tap the floor to go there. A button shows what you can do at a door, a bed or a sofa.")
  : t("W A S D ya da ok tuşlarıyla yürü, sürükleyerek bak, yere tıklayınca oraya git. Shift hızlandırır, Space zıplatır, Ctrl çömeltir. F kapı açar, uzandırır, oturtur ve filmi başlatır, R yatağı döndürür.", "Walk with W A S D or the arrow keys, drag to look, click the floor to go there. Shift is faster, Space jumps, Ctrl crouches. F opens doors, lies down, sits down and starts the film, R turns the bed.");
$("places").textContent = t("Odalar", "Rooms");
$("plan").textContent = t("Plan", "Plan");
$("tour").textContent = t("Tur", "Tour");
$("photos").textContent = t("Fotoğraflar", "Photos");
$("full").textContent = t("Tam ekran", "Full screen");
$("planHint").textContent = t("Gitmek istediğin yere dokun.", "Tap where you want to go.");

/* ---------------------------------------------------------------- photos */

const gallery = $("gallery"), photo = $("photo");
let shots = [], shown = 0;

async function openGallery() {
  if (!shots.length) {
    shots = await (await fetch(BASE + "photos/photos.json" + DATA)).json();
    gallery.querySelector("h2").textContent = t("Fotoğraflar", "Photos");
    gallery.querySelector("[data-close]").textContent = t("Kapat", "Close");
    const grid = gallery.querySelector(".grid");
    shots.forEach((shot, i) => {
      const button = document.createElement("button"), img = new Image();
      button.type = "button";
      img.loading = "lazy";
      img.alt = "";
      img.src = BASE + "photos/small/" + shot[0] + ".webp";
      button.append(img, t(shot[1], shot[2]));
      button.onclick = () => showPhoto(i);
      grid.append(button);
    });
  }
  gallery.showModal();
}

function showPhoto(i) {
  shown = (i + shots.length) % shots.length;
  const shot = shots[shown], img = photo.querySelector("img");
  img.src = BASE + "photos/" + shot[0] + ".webp";
  img.alt = photo.querySelector("p").textContent = t(shot[1], shot[2]);
  if (!photo.open) photo.showModal();
}

gallery.querySelector("[data-close]").onclick = () => gallery.close();
photo.querySelector("[data-close]").onclick = () => photo.close();
photo.querySelector("[data-prev]").onclick = () => showPhoto(shown - 1);
photo.querySelector("[data-next]").onclick = () => showPhoto(shown + 1);
photo.addEventListener("keydown", (e) => {
  if (e.key === "ArrowLeft") showPhoto(shown - 1);
  if (e.key === "ArrowRight") showPhoto(shown + 1);
});
let swipe = null;
photo.addEventListener("pointerdown", (e) => { swipe = e.clientX; });
photo.addEventListener("pointerup", (e) => {
  if (swipe !== null && Math.abs(e.clientX - swipe) > 50) showPhoto(shown + (e.clientX < swipe ? 1 : -1));
  swipe = null;
});
$("photos").onclick = $("goPhotos").onclick = openGallery;

/* ---------------------------------------------------------------- shaders */

const COMMON = /* glsl */ `
  precision highp float;
  precision highp sampler2DArray;
  uniform float uNight;
  uniform vec3 uEye;
  uniform float uRise; // height of everything: 1 is the house, 0 the sheet of paper it was drawn on
  uniform vec2 uFrame; // the size of the picture in dots
  vec3 toLinear(vec3 c) { return pow(c, vec3(2.2)); }
`;

// The story (story.js) lays the first drawing over the house from above. The real colours come
// back in a circle around the motorbike; uWave is its radius, and 0 is all paper.
const PAPER = /* glsl */ `
  uniform sampler2D uPaper; uniform vec4 uSheet; uniform vec2 uCentre; uniform float uSketch, uWave;
  float paper(vec3 at) { return uSketch * smoothstep(uWave - 7.0, uWave, distance(at.xy, uCentre)); }
  vec3 drawing(vec3 at, vec3 n) {
    vec2 uv = (at.xy - uSheet.xy) / uSheet.zw;
    vec3 c = clamp(uv, 0.0, 1.0) == uv ? texture(uPaper, uv).rgb : vec3(1.0);
    return c * mix(1.0, mix(0.7 + 0.16 * abs(n.x), 1.0, abs(n.z)), uRise);
  }
`;

// Sky colour for a direction in house coordinates, shared by the dome and the haze on the ground
const SKY = /* glsl */ `
  float hash(vec2 p) { p = fract(p * vec2(123.34, 345.45)); p += dot(p, p + 34.345); return fract(p.x * p.y); }
  float value(vec2 p) {
    vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
  }
  float fbm(vec2 p) { return value(p) * 0.5 + value(p * 2.1 + 7.0) * 0.27 + value(p * 4.3 + 3.0) * 0.15 + value(p * 9.1) * 0.08; }
  vec3 sky(vec3 d) {
    float h = max(d.z, 0.0);
    vec3 day = mix(mix(vec3(0.74, 0.82, 0.9), vec3(0.36, 0.55, 0.84), smoothstep(0.0, 0.28, h)), vec3(0.12, 0.27, 0.6), smoothstep(0.15, 0.85, h)) * 1.1;
    vec3 dusk = mix(vec3(0.024, 0.032, 0.056), vec3(0.006, 0.0105, 0.024), pow(h, 0.5)) + vec3(0.05, 0.019, 0.006) * exp(-h * 9.0) * max(0.0, 0.3 - 0.7 * d.x);
    if (d.z > 0.02) {
      float c = smoothstep(0.52, 0.86, fbm(d.xy / (d.z + 0.18) * 1.3 + 4.0)) * smoothstep(0.02, 0.3, d.z);
      day = mix(day, vec3(1.2), c * 0.7);
      dusk = mix(dusk, dusk * 1.5, c);
      // The lit edge of the clouds, and stars where the sky is clear
      day += vec3(0.25, 0.2, 0.12) * c * pow(max(dot(d, vec3(-0.585, -0.682, 0.439)), 0.0), 6.0);
      vec2 g = d.xy / (d.z + 0.35) * 70.0, i = floor(g); float s = hash(i + 3.0);
      dusk += vec3(0.8, 0.88, 1.0) * 0.16 * step(0.965, s) * smoothstep(0.16, 0.0, length(fract(g) - 0.5 - 0.6 * (vec2(hash(i), hash(i + 9.0)) - 0.5))) * (1.0 - c) * smoothstep(0.08, 0.5, d.z);
    }
    float sun = max(dot(d, vec3(-0.585, -0.682, 0.439)), 0.0), moon = dot(d, normalize(vec3(-0.539, 0.539, 0.647)));
    day += vec3(1.0, 0.86, 0.62) * (0.16 * pow(sun, 14.0) + 0.5 * pow(sun, 220.0)) + vec3(9.0, 8.0, 6.0) * smoothstep(0.99985, 0.99992, sun);
    dusk += vec3(0.75, 0.82, 1.0) * (0.02 * pow(max(moon, 0.0), 90.0) + 0.5 * smoothstep(0.99982, 0.9999, moon));
    return mix(day, dusk, uNight);
  }
`;

// Tone curve of the original renders: AgX with some extra contrast
const OUTPUT = /* glsl */ `
  out vec4 pc_fragColor;
  #define gl_FragColor pc_fragColor
  uniform float uPlain; // 1 while drawing the mirror pictures, which stay linear
  
  
  vec3 punch(vec3 c) {
    if (uPlain > 0.5) return c;
    c = mix(vec3(0.42), c, 1.0) ;
    vec3 k = pow(max(c / 0.42, 0.0), vec3(1.18)) * 0.42;
    c = mix(k, 1.0 - (1.0 - c) * (1.0 - 0.12 * c), smoothstep(0.3, 0.7, c));
    float g = dot(c, vec3(0.2126, 0.7152, 0.0722));
    c = clamp(mix(vec3(g), c, 1.08), 0.0, 1.0);
    // Colours of the evening: cool shadows, warm light, darker corners
    c = mix(c, c * mix(vec3(0.9, 0.98, 1.12), vec3(1.05, 1.0, 0.9), smoothstep(0.05, 0.6, g)), uNight * 0.75);
    vec2 v = gl_FragCoord.xy / uFrame - 0.5;
    return clamp(c * (1.0 - dot(v, v) * mix(0.16, 0.6, uNight)), 0.0, 1.0);
  }
`;

// Values that are the same across a surface are not marked "flat": that can cost extra work per draw on Apple chips
const LIT_VERTEX = /* glsl */ `
  ${COMMON}
  uniform vec3 uScale, uOrigin;
  in vec3 p; in vec4 n; in vec4 c;
  #ifdef SWING
    uniform vec4 uHinge; // where the front door turns, and the sine and cosine of how far it is open
  #endif
  #ifdef MOVE
    uniform vec4 uHinge, uSway; uniform vec3 uPivot; uniform vec2 uShift, uStretch; // for doors, the curtain, the bed and the swings: life.js sets them
  #endif
  #ifdef LIGHTMAP
    in vec2 l; in vec4 m; out vec2 vL; out vec2 vK;
  #else
    in vec2 m; in vec4 d; in vec4 e; out vec3 vLight;
  #endif
  out vec3 vP, vN, vColor; out vec3 vM;
  void main() {
    vP = p * uScale + uOrigin;
    vN = n.xyz;
    #ifdef SWING
      mat2 turn = mat2(uHinge.w, uHinge.z, -uHinge.z, uHinge.w);
      vP.xy = uHinge.xy + turn * (vP.xy - uHinge.xy);
      vN.xy = turn * vN.xy;
      float shade = mix(1.0, 0.3, uHinge.z * (1.0 - uNight)); // its sunlit side ends up in the hall
    #endif
    #ifdef MOVE
      vec2 hang = vec2(dot(vP.xy - uPivot.xy, uSway.xy), vP.z - uPivot.z), lean = vec2(dot(vN.xy, uSway.xy), vN.z); // a swing turns about the bar it hangs from
      mat2 sway = mat2(uSway.w, uSway.z, -uSway.z, uSway.w);
      vec2 hung = sway * hang, leant = sway * lean;
      vP += vec3(uSway.xy * (hung.x - hang.x), hung.y - hang.y);
      vN += vec3(uSway.xy * (leant.x - lean.x), leant.y - lean.y);
      vP.x = uStretch.x + (vP.x - uStretch.x) * uStretch.y;
      vP.xy += uShift;
      mat2 turn = mat2(uHinge.w, uHinge.z, -uHinge.z, uHinge.w);
      vP.xy = uHinge.xy + turn * (vP.xy - uHinge.xy);
      vN.xy = turn * vN.xy;
    #endif
    vColor = toLinear(c.rgb);
    vM = vec3(floor(m.x * 255.0 + 0.5), m.y, c.a);
    #ifdef LIGHTMAP
      vL = l;
      vK = m.zw * m.zw * 8.0;
    #else
      vLight = mix(d.rgb * d.rgb * d.a * d.a, e.rgb * e.rgb * e.a * e.a, uNight) * 8.0;
      #ifdef SWING
        vLight *= shade;
      #endif
    #endif
    gl_Position = projectionMatrix * viewMatrix * vec4(vP.x, vP.z * uRise, -vP.y, 1.0);
  }
`;

const REFLECT = /* glsl */ `
  uniform samplerCube uEnv; uniform float uReflect; uniform vec3 uBox0, uBox1, uProbe;
  vec3 room(vec3 at, vec3 r, float lod) {
    if (uBox1.x > uBox0.x) { // bend the ray to where it meets the walls of the room
      vec3 k = max((uBox0 - at) / r, (uBox1 - at) / r);
      r = at + r * max(min(min(k.x, k.y), k.z), 0.0) - uProbe;
    }
    return textureLod(uEnv, vec3(r.x, r.z, -r.y), lod).rgb;
  }
`;

const LIT_FRAGMENT = /* glsl */ `
  ${COMMON}
  ${PAPER}
  ${REFLECT}
  ${SKY}
  uniform sampler2DArray uTex;
  uniform vec3 uStyles[STYLES]; // layer, size in metres, grain: 0 along x, 1 level, 2 upright
  uniform vec4 uGlow[3]; // kitchen fire, fire pit, film: x, y, z and strength
  #ifdef GHOST
    uniform float uGhost;
  #endif
  in vec3 vP, vN, vColor; in vec3 vM;
  // The picture is laid on from the side that faces the surface most
  vec3 pattern(int style) {
    vec3 s = uStyles[style], a = abs(vN), q = vP / s.y, dx = dFdx(q), dy = dFdy(q);
    vec2 uv, ux, uy;
    if (a.z >= max(a.x, a.y)) { uv = q.xy; ux = dx.xy; uy = dy.xy; }
    else if (a.x > a.y) { uv = q.yz; ux = dx.yz; uy = dy.yz; }
    else { uv = q.xz; ux = dx.xz; uy = dy.xz; }
    if (s.z > 1.5 && a.z < max(a.x, a.y)) { uv = uv.yx; ux = ux.yx; uy = uy.yx; }
    return textureGrad(uTex, vec3(uv, s.x), ux, uy).rgb;
  }
  // Tilts the surface by the relief of its picture; h is the height in metres
  vec3 relief(vec3 N, float h) {
    vec3 dx = dFdx(vP), dy = dFdy(vP), a = cross(dy, N), b = cross(N, dx);
    float det = dot(dx, a);
    vec3 g = sign(det) * (dFdx(h) * a + dFdy(h) * b);
    float most = abs(det) * 0.7, l = length(g); // no steeper than 35 degrees
    return normalize(abs(det) * N - g * min(1.0, most / max(l, 1e-12)));
  }
  vec3 shine(int i, vec3 color, vec3 N) {
    vec3 d = uGlow[i].xyz - vP; float r = dot(d, d);
    return color * uGlow[i].w * max(dot(N, d) / sqrt(r) * 0.85 + 0.15, 0.0) / (r + 0.25);
  }
  #ifdef LIGHTMAP
    uniform sampler2D uDay, uDusk; in vec2 vL; in vec2 vK;
  #else
    in vec3 vLight;
  #endif
  ${OUTPUT}
  void main() {
    #ifdef GHOST
      if (abs(floor(fract(52.9829189 * fract(dot(floor(gl_FragCoord.xy), vec2(0.06711056, 0.00583715)))) * 3.0) - uGhost) > 0.5) discard;
    #endif
    vec3 V = normalize(uEye - vP), N = normalize(vN);
    if (dot(N, V) < 0.0) N = -N;
    vec3 base = vColor, color;
    float tv = step(vP.x, 10.6) * step(vP.y, 10.9) * step(vP.z, 2.56) * step(0.0, vP.y) * step(4.3, vP.x);
    if (vM.x > 253.5 && vM.x < 254.5) {
      color = base * vM.y * 25.5 * mix(1.0, 1.6, uNight) * (0.78 + 0.32 * abs(dot(N, V))); // lamps: light passes through more shade at the rim
      color *= 1.0 - tv * min(uGlow[2].w * 1.6, 0.8);
    } else {
      float rough = vM.y, gloss = vM.z, away = distance(uEye, vP);
      vec3 M = N;
      if (vM.x < 200.0) {
        int style = int(vM.x + 0.5);
        vec3 tex = toLinear(pattern(style)) * 2.0;
        base *= tex;
        rough *= 1.25 - 0.25 * tex.g;
        if (away < 14.0 && uPlain < 0.5) M = normalize(mix(relief(N, tex.g * (style == 2 || style == 3 ? 0.012 : style == 10 ? 0.0035 : style == 8 ? 0.0022 : style == 9 ? 0.0009 : 0.0016)), N, smoothstep(5.0, 14.0, away)));
      }
      // No surface is one even tone
      #ifdef PHONE
        float even = value(vP.xy * 2.4 + vP.z * 1.3) * 0.7 - 0.35;
      #else
        float even = fbm(vP.xy * 1.7 + vP.z * 1.3) - 0.5;
      #endif
      base *= 1.0 + 0.1 * even;
      rough = clamp(rough * (1.0 + 0.5 * even), 0.03, 1.0);
      #ifdef LIGHTMAP
        vec3 light = mix(pow(texture(uDay, vL).rgb, vec3(3.6)) * vK.x, pow(texture(uDusk, vL).rgb, vec3(3.6)) * vK.y, uNight); // 3.6 keeps dim rooms smooth
      #else
        vec3 light = vLight;
      #endif
      vec3 sun = vec3(-0.585, -0.682, 0.439), from = normalize(vec3(-0.45, -0.5, 0.74));
      float lit = dot(light, vec3(0.3, 0.6, 0.1)), sunny = smoothstep(1.1, 2.4, lit) * (1.0 - uNight) * step(0.0, dot(N, sun));
      light *= clamp(1.0 + 1.1 * (dot(M, from) - dot(N, from)), 0.55, 1.5);
      light *= mix(vec3(1.0), vec3(0.3, 0.32, 0.38), tv * min(uGlow[2].w * 2.0, 1.0));
      if (vP.x > 28.4 && vP.y < 10.9 && vP.z < 2.6) light += shine(0, vec3(1.0, 0.42, 0.13), M);
      if (vP.x > 10.9 && vP.x < 27.5 && vP.y > 10.9) light += shine(1, vec3(1.0, 0.42, 0.13), M);
      light += tv * shine(2, vec3(0.95, 0.55, 0.42), M);
      float metal = smoothstep(0.5, 0.8, gloss), facing = max(dot(M, V), 0.0);
      color = base * light * (1.0 - 0.8 * metal);
      if (vM.x > 7.5 && vM.x < 10.5) color += base * light * pow(1.0 - max(dot(N, V), 0.0), 3.0) * 0.4; // soft threads catch light at the edge
      if (sunny > 0.0 && uPlain < 0.5) {
        float k = 2.0 / max(rough * rough * rough, 0.0015); // the sun itself, mirrored in the surface
        color += vec3(1.0, 0.93, 0.8) * sunny * pow(max(dot(M, normalize(V + sun)), 0.0), k) * min(k * 0.03, 6.0) * (0.04 + gloss * 0.5);
      }
      if (gloss > 0.0 && uReflect > 0.0) {
        float f = pow(1.0 - facing, 5.0) * (1.0 - 0.9 * rough); // a rough surface hardly mirrors at its edge
        vec3 env = min(room(vP, reflect(-V, M), rough * 6.0), vec3(6.0)) * mix(1.0, 0.35, tv * min(uGlow[2].w * 2.0, 1.0));
        color += env * mix(vec3(gloss * (0.14 + 0.86 * f)), base * gloss, metal) * uReflect;
      }
    }
    gl_FragColor = vec4(color, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    gl_FragColor.rgb = punch(gl_FragColor.rgb);
    if (uSketch > 0.0) gl_FragColor.rgb = mix(gl_FragColor.rgb, drawing(vP, normalize(vN)), paper(vP));
  }
`;

const GLASS_VERTEX = /* glsl */ `
  ${COMMON}
  uniform vec3 uScale, uOrigin;
  in vec3 p; in vec4 n; in vec4 c;
  out vec3 vP, vN; out vec4 vC;
  void main() { vP = p * uScale + uOrigin; vN = n.xyz; vC = c; gl_Position = projectionMatrix * viewMatrix * vec4(vP.x, vP.z * uRise, -vP.y, 1.0); }
`;

// Drawn twice: first the tint of the glass multiplies what is behind it, then the reflection goes on top
const GLASS_FRAGMENT = /* glsl */ `
  ${COMMON}
  ${PAPER}
  ${REFLECT}
  in vec3 vP, vN; in vec4 vC;
  ${OUTPUT}
  void main() {
    vec3 V = normalize(uEye - vP), N = normalize(vN);
    bool front = dot(N, V) > 0.0;
    if (!front) N = -N;
    float shine = vC.a, facing = 1.0 - dot(N, V);
    bool fabric = shine < 0.008, silver = shine > 0.9;
    #ifdef TINT
      gl_FragColor = vec4(mix(fabric ? vec3(1.0) : vC.rgb, vec3(1.0), paper(vP)), 1.0);
    #else
      float f = silver ? (front ? 0.95 : 0.03) : shine + 0.5 * pow(facing, 4.0);
      vec3 env;
      if (fabric) { env = textureLod(uEnv, vec3(N.x, N.z, -N.y), 5.0).rgb * toLinear(vC.rgb) * 1.3; f = 0.72; }
      else env = min(room(vP, reflect(-V, N), 0.0), vec3(6.0)) * (silver ? 0.66 : 0.85);
      f *= uReflect * (1.0 - paper(vP));
      gl_FragColor = vec4(env, 1.0);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      gl_FragColor = vec4(punch(gl_FragColor.rgb) * f, f);
    #endif
  }
`;

const FAR_VERTEX = /* glsl */ `
  ${COMMON}
  in vec3 p; out vec3 vP;
  uniform float uDome;
  void main() {
    vP = p;
    vec3 at = uDome > 0.5 ? p * 300.0 + uEye : vec3(p.xy, p.z * uRise);
    gl_Position = projectionMatrix * viewMatrix * vec4(at.x, at.z, -at.y, 1.0);
  }
`;

const FAR_FRAGMENT = /* glsl */ `
  ${COMMON}
  ${PAPER}
  ${SKY}
  uniform float uDome; in vec3 vP;
  ${OUTPUT}
  void main() {
    vec3 d = normalize(uDome > 0.5 ? vP : vP - uEye), color;
    vec3 haze = sky(normalize(vec3(d.xy, 0.015)));
    if (uDome > 0.5) {
      color = sky(d);
      float a = atan(d.y, d.x), hill = 0.018 + 0.03 * fbm(vec2(a * 3.0 + 9.0, 1.0)) + 0.006 * fbm(vec2(a * 40.0, 4.0));
      color = mix(color, haze * mix(vec3(0.46, 0.55, 0.5), vec3(0.3, 0.33, 0.42), uNight), smoothstep(hill + 0.002, hill - 0.002, d.z));
    } else {
      float road = step(-41.2, vP.y) * step(vP.y, -22.6), walk = step(-22.6, vP.y) * step(vP.y, -21.4);
      vec3 grass = vec3(0.085, 0.125, 0.04) * (0.75 + 0.5 * fbm(vP.xy * 0.35)) * (0.85 + 0.3 * value(vP.xy * 6.0));
      color = mix(mix(grass, vec3(0.09), road), vec3(0.36), walk);
      if (abs(vP.y + 31.9) < 0.07 && fract(vP.x / 5.0) < 0.5) color = vec3(0.6);
      color *= mix(vec3(1.05, 1.0, 0.95), vec3(0.008, 0.011, 0.02), uNight);
      color = mix(color, haze * mix(vec3(0.46, 0.55, 0.5), vec3(0.3, 0.33, 0.42), uNight), 1.0 - exp(-length(vP - uEye) / 160.0));
    }
    gl_FragColor = vec4(color, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    gl_FragColor.rgb = punch(gl_FragColor.rgb);
    if (uSketch > 0.0) {
      // The sky follows the land below it, so the paper ends in white all around
      float k = uDome > 0.5 ? uSketch * (1.0 - smoothstep(60.0, 260.0, uWave)) : paper(vP);
      gl_FragColor.rgb = mix(gl_FragColor.rgb, uDome > 0.5 ? vec3(1.0) : drawing(vP, vec3(0.0, 0.0, 1.0)), k);
    }
  }
`;

/* ---------------------------------------------------------------- loading */

const progress = { done: 0, total: 1 };
function step(n) {
  progress.done += n;
  const k = Math.min(1, progress.done / progress.total);
  $("bar").firstElementChild.style.transform = `scaleX(${k})`;
  $("bar").setAttribute("aria-valuenow", Math.round(k * 100));
}

async function load(path) {
  const response = await fetch(BASE + path + DATA);
  if (!response.ok) throw new Error(path + ": " + response.status);
  const reader = response.body.getReader(), parts = [];
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    parts.push(value);
    step(value.length);
  }
  return new Blob(parts, { type: response.headers.get("content-type") || "" });
}

async function picture(path) {
  const url = URL.createObjectURL(await load(path)), img = new Image();
  img.src = url;
  await img.decode();
  URL.revokeObjectURL(url);
  return img;
}

async function unpack(blob) {
  // Some servers unzip the file on the way, so look at the first bytes
  const head = new Uint8Array(await blob.slice(0, 2).arrayBuffer());
  if (head[0] !== 0x1f || head[1] !== 0x8b) return blob.arrayBuffer();
  return new Response(blob.stream().pipeThrough(new DecompressionStream("gzip"))).arrayBuffer();
}

const TYPES = { u1: Uint8Array, i1: Int8Array, u2: Uint16Array, u4: Uint32Array };

// Numbers are stored column by column as differences, one byte plane at a time
function readArray(bytes, at, type, n, size) {
  const Type = TYPES[type], width = Type.BYTES_PER_ELEMENT, out = new Type(n * size);
  for (let k = 0; k < size; k++) {
    let last = 0;
    for (let i = 0; i < n; i++) {
      let v = bytes[at + i];
      for (let b = 1; b < width; b++) v |= bytes[at + b * n + i] << (8 * b);
      last = (last + v) | 0;
      out[i * size + k] = last;
    }
    at += n * width;
  }
  return [out, at];
}

/* ---------------------------------------------------------------- scene */

let renderer, scene, camera, house, env = [], groups = [], shared, dirty = 3, night = 0, nightGoal = 0, exposure = 1;
// The front door stands closed and swings into the hall when someone comes near
let life = null, parts = [];
const drift = { x: 0, y: 0 }; // eases the way back to the floor after lying down
const DOOR = { zone: 98, open: 0, hinge: { value: [18.6, -3.5, 0, 1] } };
const STANDING = 1.62, SITTING = 1.02;
const eye = { x: 16, y: -16.6, z: 0, yaw: 0, pitch: 0, height: STANDING };
const wake = () => { dirty = Math.max(dirty, 3); };

function buildEnvironments() {
  const outside = [[19, 20.5, 1.5], [15, -9, 2.2]];
  env = house.zones.map((z) => ({ name: z[0], x0: z[1], x1: z[2], y0: z[3], y1: z[4], z0: z[5], z1: z[6], at: z.slice(7) }));
  outside.forEach((at) => env.push({ name: "", x0: 1, x1: 0, y0: 0, y1: 0, z0: 0, z1: 0, at }));
  env.forEach((e) => {
    e.target = new T.WebGLCubeRenderTarget(phone ? 64 : 128, { type: T.HalfFloatType, generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter });
    e.mood = -1;
    e.uniforms = {
      uEnv: { value: e.target.texture }, uReflect: { value: 0 }, uProbe: { value: new T.Vector3(...e.at) },
      uBox0: { value: new T.Vector3(e.x0, e.y0, e.z0) }, uBox1: { value: new T.Vector3(e.x1, e.y1, e.z1) },
    };
  });
}

function envFor(zone) {
  if (zone < house.nz) return env[zone];
  return env[house.nz + ((zone - house.nz) % 3 === 0 ? 1 : 0)];
}

// Graphics chips want every vertex to start on a multiple of 4 bytes, or the browser may have to convert it
function aligned(array, size, normalized) {
  const wide = array.BYTES_PER_ELEMENT * size % 4 ? 4 : size, n = array.length / size;
  if (wide === size) return new T.BufferAttribute(array, size, normalized);
  const out = new array.constructor(n * wide);
  for (let i = 0; i < n; i++) for (let k = 0; k < size; k++) out[i * wide + k] = array[i * size + k];
  return new T.BufferAttribute(out, wide, normalized);
}

function buildHouse(buffer) {
  const bytes = new Uint8Array(buffer);
  let at = 0;
  const defines = { STYLES: house.styles.length, ...(phone ? { PHONE: 1 } : {}) }, lights = { uDay: shared.uDay, uDusk: shared.uDusk };
  house.sets.forEach((set) => {
    const attributes = {};
    set.a.forEach(([name, type, size]) => {
      const [array, next] = readArray(bytes, at, type, set.n, size);
      at = next;
      attributes[name] = aligned(array, size, name === "l" || name === "n" || type === "u1");
    });
    const [index, next] = readArray(bytes, at, "u4", set.ni, 3);
    at = next;
    const indexAttribute = new T.BufferAttribute(index, 1);
    if (set.name === "glass") { buildGlass(attributes, indexAttribute); return; }
    const P = attributes.p.array, wide = attributes.p.itemSize;
    set.groups.forEach(([zone, start, count]) => {
      const geometry = new T.BufferGeometry(), low = [1e9, 1e9, 1e9], high = [-1e9, -1e9, -1e9];
      for (const name in attributes) geometry.setAttribute(name, attributes[name]);
      geometry.setIndex(indexAttribute);
      geometry.setDrawRange(start, count);
      for (let i = start; i < start + count; i++) {
        for (let k = 0; k < 3; k++) {
          const v = P[index[i] * wide + k] * house.q[k] + house.q0[k];
          if (v < low[k]) low[k] = v;
          if (v > high[k]) high[k] = v;
        }
      }
      const part = zone < DOOR.zone ? parts[zone - PART] : null, middle = low.map((v, k) => (v + high[k]) / 2);
      const e = part ? env.find((o) => o.name && middle[0] > o.x0 && middle[0] < o.x1 && middle[1] > o.y0 && middle[1] < o.y1 && middle[2] > o.z0 && middle[2] < o.z1) || env[house.nz] : envFor(zone);
      if (part) { for (const k of [0, 1]) { low[k] -= 1.9; high[k] += part.kind === "curtain" ? 6 : 1.9; } }
      const mesh = new T.Mesh(geometry, new T.ShaderMaterial({
        glslVersion: T.GLSL3, side: T.DoubleSide, vertexShader: LIT_VERTEX, fragmentShader: LIT_FRAGMENT, defines: { ...defines, ...(set.name === "lm" ? { LIGHTMAP: 1 } : {}), ...(zone === DOOR.zone ? { SWING: 1 } : {}), ...(part ? { MOVE: 1 } : {}) },
        uniforms: { ...shared.common, ...e.uniforms, ...(set.name === "lm" ? lights : {}), uTex: shared.uTex, uStyles: shared.uStyles, uScale: shared.uScale, uOrigin: shared.uOrigin, uHinge: DOOR.hinge, uGlow: shared.uGlow, ...(part ? part.uniforms : {}) },
      }));
      if (part && part.kind === "mower") { low[0] = -6; low[1] = 0; high[0] = 29; high[1] = 31; } // it drives round the house
      if (zone === DOOR.zone) high[1] += high[0] - low[0]; // leaves room for the swing
      mesh.frustumCulled = false;
      mesh.matrixAutoUpdate = false;
      groups.push({ mesh, box: new T.Box3(new T.Vector3(low[0], low[2], -high[1]), new T.Vector3(high[0], high[2], -low[1])), zone });
      scene.add(mesh);
      if (part && part.kind === "bed") buildBlur(mesh, part, groups[groups.length - 1].box);
    });
  });
  cells = readArray(bytes, at, "u1", house.grid.w * house.grid.h, 2)[0];
}

// While the bed turns, three copies a moment apart share its dots: that is the blur
const blur = { meshes: [], on: false };
function buildBlur(mesh, part, box) {
  for (const k of [0, 1, 2]) {
    const material = mesh.material.clone(), hinge = { value: [...part.uniforms.uHinge.value] };
    material.uniforms = { ...mesh.material.uniforms, uHinge: hinge, uGhost: { value: k } };
    material.defines = { ...mesh.material.defines, GHOST: 1 };
    const copy = new T.Mesh(mesh.geometry, material);
    copy.frustumCulled = copy.matrixAutoUpdate = copy.visible = false;
    scene.add(copy);
    blur.meshes.push({ copy, k: k - 1, hinge });
  }
  blur.mesh = mesh;
  blur.box = box;
}
function setBlur(amount, angle) {
  blur.on = !!amount;
  if (amount) blur.meshes.forEach(({ hinge, k }) => { hinge.value[2] = Math.sin(angle + k * amount); hinge.value[3] = Math.cos(angle + k * amount); });
}

let glass = [];
function buildGlass(attributes, index) {
  const geometry = new T.BufferGeometry();
  for (const name in attributes) geometry.setAttribute(name, attributes[name]);
  geometry.setIndex(index);
  glass = [true, false].map((tint, i) => {
    const mesh = new T.Mesh(geometry, new T.ShaderMaterial({
      glslVersion: T.GLSL3, side: T.DoubleSide, transparent: true, depthWrite: false, vertexShader: GLASS_VERTEX, fragmentShader: GLASS_FRAGMENT, defines: tint ? { TINT: 1 } : {},
      blending: T.CustomBlending, blendSrc: tint ? T.ZeroFactor : T.OneFactor, blendDst: tint ? T.SrcColorFactor : T.OneMinusSrcAlphaFactor,
      uniforms: { ...shared.common, uScale: shared.uScale, uOrigin: shared.uOrigin, uEnv: { value: null }, uReflect: { value: 0 }, uProbe: { value: null }, uBox0: { value: null }, uBox1: { value: null } },
    }));
    mesh.frustumCulled = false;
    mesh.renderOrder = 5 + i;
    scene.add(mesh);
    return mesh;
  });
}

function buildSurroundings() {
  const add = (p, index, dome) => {
    const geometry = new T.BufferGeometry();
    geometry.setAttribute("p", new T.BufferAttribute(new Float32Array(p), 3));
    geometry.setIndex(index);
    const mesh = new T.Mesh(geometry, new T.ShaderMaterial({
      glslVersion: T.GLSL3, side: T.DoubleSide, depthWrite: !dome, vertexShader: FAR_VERTEX, fragmentShader: FAR_FRAGMENT, uniforms: { ...shared.common, uDome: { value: dome ? 1 : 0 } },
    }));
    mesh.frustumCulled = false;
    mesh.renderOrder = dome ? 2 : 1;
    scene.add(mesh);
  };
  const ball = new T.SphereGeometry(1, 32, 20), a = ball.attributes.position.array, p = [];
  for (let i = 0; i < a.length; i += 3) p.push(a[i], -a[i + 2], a[i + 1]);
  add(p, [...ball.index.array], true);
  // Strips of land and the street around the garden
  const L = 260, strips = [[-L, -L, L, -41.2, -0.42], [-L, -41.2, L, -22.6, -0.32], [-L, -22.6, L, -21.4, -0.2], [-L, 30.8, L, L, -0.42], [-L, -21.4, -4.2, 30.8, -0.42], [38.5, -21.4, L, 30.8, -0.42]], q = [], index = [];
  strips.forEach(([x0, y0, x1, y1, z], i) => {
    q.push(x0, y0, z, x1, y0, z, x1, y1, z, x0, y1, z);
    index.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3);
  });
  add(q, index, false);
}

// The surroundings each shiny surface mirrors: one small picture per room, drawn one side per frame
let cube = null, blank = null, filling = null;
function capture(e) {
  if (!cube) {
    cube = new T.CubeCamera(0.05, 400, e.target);
    cube.coordinateSystem = renderer.coordinateSystem;
    cube.updateCoordinateSystem();
    blank = new T.WebGLCubeRenderTarget(1).texture;
  }
  if (!filling || filling.e !== e || filling.mood !== night) filling = { e, mood: night, side: 0 };
  cube.position.set(e.at[0], e.at[2], -e.at[1]);
  cube.updateMatrixWorld();
  const lens = cube.children[filling.side], was = shared.common.uEye.value.clone(), rise = shared.common.uRise.value, sketch = shared.common.uSketch.value, all = env.map((o) => [o.uniforms.uReflect.value, o.uniforms.uEnv.value]);
  shared.common.uEye.value.set(...e.at);
  // A picture can't be read while it is being drawn, so nothing mirrors anything here
  env.forEach((o) => { o.uniforms.uReflect.value = 0; o.uniforms.uEnv.value = blank; });
  glass.forEach((m) => { m.visible = false; });
  if (life) life.hide(true);
  blur.meshes.forEach(({ copy }) => { copy.visible = false; });
  shared.common.uPlain.value = shared.common.uRise.value = 1;
  shared.common.uSketch.value = 0;
  matrix.multiplyMatrices(lens.projectionMatrix, lens.matrixWorldInverse);
  groups.forEach((g) => { g.mesh.visible = visible(g.box, matrix); });
  e.target.texture.generateMipmaps = filling.side === 5;
  renderer.setRenderTarget(e.target, filling.side);
  renderer.render(scene, lens);
  renderer.setRenderTarget(null);
  glass.forEach((m) => { m.visible = true; });
  if (life) life.hide(false);
  shared.common.uPlain.value = 0;
  shared.common.uRise.value = rise;
  shared.common.uSketch.value = sketch;
  env.forEach((o, i) => { [o.uniforms.uReflect.value, o.uniforms.uEnv.value] = all[i]; });
  shared.common.uEye.value.copy(was);
  if (++filling.side < 6) return;
  filling = null;
  e.uniforms.uReflect.value = 1;
  e.mood = night;
}

/* ---------------------------------------------------------------- walking */

// Where a person can stand was worked out beforehand on a 10 cm grid, for two floors:
// each cell holds the height of the floor there, or 0. It already keeps clear of walls and furniture.
let cells = null;

function heights(x, y) {
  const g = house.grid, i = Math.floor((x - g.x) / g.s), j = Math.floor((y - g.y) / g.s), out = [];
  if (i < 0 || j < 0 || i >= g.w || j >= g.h) return out;
  for (let k = 0; k < 2; k++) {
    const v = cells[(j * g.w + i) * 2 + k];
    if (v) out.push((v - 1) * 0.02 - 1);
  }
  return out;
}

// The floor at a point for someone standing at height z, or null when they can't stand there
function stand(x, y, z, reach = 0.3) {
  let best = null;
  for (const h of heights(x, y)) if (Math.abs(h - z) < reach && (best === null || Math.abs(h - z) < Math.abs(best - z))) best = h;
  return best;
}

function nearest(x, y, z, far = 3) {
  for (let r = 0; r < far; r += 0.1) {
    const n = r ? Math.ceil(r * 50) : 1;
    for (let k = 0; k < n; k++) {
      const a = (k / n) * 2 * Math.PI, X = x + r * Math.cos(a), Y = y + r * Math.sin(a), h = stand(X, Y, z, 1);
      if (h !== null) return { x: X, y: Y, z: h };
    }
  }
  return null;
}

// Small steps that slide along whatever is in the way
function move(p, dx, dy) {
  const n = Math.max(1, Math.ceil(Math.hypot(dx, dy) / 0.05));
  for (let i = 0; i < n; i++) {
    for (const [ax, ay] of [[dx / n, dy / n], [dx / n, 0], [0, dy / n]]) {
      const h = ax || ay ? stand(p.x + ax, p.y + ay, p.z) : null;
      if (h === null || (life && life.blocked(p.x, p.y, p.z, p.x + ax, p.y + ay))) continue;
      p.x += ax; p.y += ay; p.z = h;
      break;
    }
  }
}

/* ---------------------------------------------------------------- moving about */

const PACE = 4.6, RUN = 2 * PACE, CROUCH = 1.2; // metres a second: walking (keys, circle and tap), with Shift, and crouched
const keys = new Set(), stick = { x: 0, y: 0 };
let target = null, touring = null, eyeZ = STANDING;
let hop = 0, speed = 0; // height above the floor during a jump, and how fast it changes

function sit(down) {
  eye.height = down ? SITTING : STANDING;
  wake();
}

function jump() {
  if (life.pose()) { life.leave(); return; }
  if (eye.height === SITTING) { sit(false); return; }
  if (!hop) speed = 3.1;
  wake();
}

function swingDoor(dt) {
  const near = eye.z < 1 && Math.abs(eye.x - 19.15) < 2 && eye.y > -6.9 && eye.y < -1.15 ? 1 : 0;
  if (near === DOOR.open) return false;
  DOOR.open = calm ? near : Math.max(0, Math.min(1, DOOR.open + (near ? 2.4 : -0.9) * dt));
  const angle = DOOR.open * DOOR.open * (3 - 2 * DOOR.open) * 1.62;
  DOOR.hinge.value = [18.6, -3.5, Math.sin(angle), Math.cos(angle)];
  return true;
}

function lookAt(x, y, z) {
  eye.yaw = Math.atan2(x - eye.x, y - eye.y);
  eye.pitch = Math.atan2(z - eye.z - eye.height, Math.hypot(x - eye.x, y - eye.y));
}

function place([, x, y, z, dx, dy, tilt = -0.03]) {
  stopTour();
  if (life) life.leave();
  drift.x = drift.y = 0;
  target = null;
  Object.assign(eye, nearest(x, y, z) || { x, y, z });
  eyeZ = eye.z + eye.height;
  eye.yaw = Math.atan2(dx, dy);
  eye.pitch = tilt;
  exposure = exposureGoal();
  wake();
}

function zoneAt(x, y, z) {
  return env.findIndex((e) => e.name && x > e.x0 && x < e.x1 && y > e.y0 && y < e.y1 && z > e.z0 && z < e.z1);
}

function exposureGoal() {
  const zone = zoneAt(eye.x, eye.y, eye.z + 1), area = areaAt() || [];
  const day = zone >= 0 ? STOPS[env[zone].name] : area[7] || 0.4, dusk = zone >= 0 ? 0.6 + day * 0.85 : 2.5;
  return 2 ** (day * (1 - night) + dusk * night);
}

function areaAt() {
  return AREAS.find((a) => eye.x >= a[0] && eye.x <= a[1] && eye.y >= a[2] && eye.y <= a[3] && eye.z >= a[4] && eye.z <= a[5]);
}

function startTour() {
  // Resample the route into even steps and round its corners
  const points = [];
  WALK.forEach((a, i) => {
    const b = WALK[i + 1];
    if (!b) return;
    const n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.1));
    for (let k = 0; k < n; k++) points.push([a[0] + ((b[0] - a[0]) * k) / n, a[1] + ((b[1] - a[1]) * k) / n]);
  });
  const smooth = (path) => path.map((_, i) => {
    let x = 0, y = 0;
    for (let k = -3; k <= 3; k++) {
      const q = path[Math.min(path.length - 1, Math.max(0, i + k))];
      x += q[0] / 7; y += q[1] / 7;
    }
    return [x, y];
  });
  let z = 0;
  // Step aside where a corner cuts through furniture
  const path = smooth(smooth(smooth(smooth(points)).map(([x, y]) => {
    const spot = stand(x, y, z, 0.5) === null ? nearest(x, y, z, 1) : { x, y, z: stand(x, y, z, 0.5) };
    if (!spot) return [x, y];
    z = spot.z;
    return [spot.x, spot.y];
  })));
  life.leave();
  life.openAll();
  drift.x = drift.y = 0;
  sit(false);
  hop = speed = 0;
  z = 0;
  path.forEach((p) => {
    const h = stand(p[0], p[1], z, 0.5);
    if (h !== null) z = h;
    p.push(z);
  });
  touring = { path, at: 0 };
  target = null;
  Object.assign(eye, { x: path[0][0], y: path[0][1], z: path[0][2] });
  eyeZ = eye.z + eye.height;
  lookAt(path[25][0], path[25][1], path[25][2] + eye.height);
  $("tour").setAttribute("aria-pressed", "true");
  wake();
}

function stopTour() {
  touring = null;
  $("tour").setAttribute("aria-pressed", "false");
}

const turn = (from, to) => ((to - from + 3 * Math.PI) % (2 * Math.PI)) - Math.PI;

function update(dt) {
  let busy = false;
  const running = keys.has("ShiftLeft") || keys.has("ShiftRight");
  if (touring) {
    const { path } = touring;
    touring.at += (dt * 1.35) / 0.1;
    const i = Math.min(path.length - 1, Math.floor(touring.at)), f = Math.min(1, touring.at - i), a = path[i], b = path[Math.min(path.length - 1, i + 1)];
    eye.x = a[0] + (b[0] - a[0]) * f; eye.y = a[1] + (b[1] - a[1]) * f; eye.z = a[2];
    const ahead = path[Math.min(path.length - 1, i + 24)], d = Math.hypot(ahead[0] - eye.x, ahead[1] - eye.y);
    if (d > 0.5) eye.yaw += turn(eye.yaw, Math.atan2(ahead[0] - eye.x, ahead[1] - eye.y)) * (1 - Math.exp(-dt * 1.7));
    eye.pitch += (Math.max(-0.2, Math.min(0.2, (ahead[2] - eye.z) * 0.12)) - 0.04 - eye.pitch) * (1 - Math.exp(-dt * 1.5));
    if (i >= path.length - 1) stopTour();
    busy = true;
  } else {
    const on = (...names) => names.some((k) => keys.has(k));
    let f = (on("KeyW", "ArrowUp") ? 1 : 0) - (on("KeyS", "ArrowDown") ? 1 : 0) - stick.y, s = (on("KeyD") ? 1 : 0) - (on("KeyA") ? 1 : 0) + stick.x;
    const r = (on("ArrowRight", "KeyE") ? 1 : 0) - (on("ArrowLeft", "KeyQ") ? 1 : 0);
    if (r) { eye.yaw += r * dt * 1.7; busy = true; }
    const l = Math.hypot(f, s);
    if (l > 0.05 || target) life.leave();
    if (l > 0.05) {
      if (l > 1) { f /= l; s /= l; }
      target = null;
      const v = (eye.height === SITTING ? CROUCH : running ? RUN : PACE) * dt, sin = Math.sin(eye.yaw), cos = Math.cos(eye.yaw);
      move(eye, (sin * f + cos * s) * v, (cos * f - sin * s) * v);
      busy = true;
    } else if (target) {
      const dx = target.x - eye.x, dy = target.y - eye.y, d = Math.hypot(dx, dy), v = Math.min(d, PACE * dt), x = eye.x, y = eye.y;
      target.time += dt;
      move(eye, (dx / d) * v, (dy / d) * v);
      if (d < 0.08 || target.time > 12 || Math.hypot(eye.x - x, eye.y - y) < v * 0.15) target = null;
      busy = true;
    }
  }
  if (hop || speed) {
    speed -= 9.8 * dt;
    hop = Math.max(0, hop + speed * dt);
    if (!hop) speed = 0;
    busy = true;
  }
  if (swingDoor(dt)) busy = true;
  if (life.update(dt)) busy = true;
  if (drift.x || drift.y) {
    const k = calm ? 0 : Math.exp(-dt * 7);
    drift.x *= k; drift.y *= k;
    if (Math.hypot(drift.x, drift.y) < 0.002) drift.x = drift.y = 0;
    busy = true;
  }
  const goal = life.pose() ? life.pose().z : eye.z + eye.height;
  if (Math.abs(goal - eyeZ) > 0.001) { eyeZ += (goal - eyeZ) * (1 - Math.exp(-dt * (running ? 18 : 9))); busy = true; }
  if (night !== nightGoal) {
    night = calm ? nightGoal : Math.max(0, Math.min(1, night + Math.sign(nightGoal - night) * dt * 0.9));
    busy = true;
  }
  const light = exposureGoal();
  if (Math.abs(light - exposure) > 0.004) { exposure += (light - exposure) * (1 - Math.exp(-dt * 2.6)); busy = true; }
  return busy;
}

/* ---------------------------------------------------------------- drawing */

const view = $("view");
let pixels = 1, slow = 0;

function resize() {
  const w = innerWidth, h = innerHeight;
  renderer.setPixelRatio(pixels);
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.fov = w > h ? 62 : 78;
  camera.updateProjectionMatrix();
  shared.common.uFrame.value = [view.width, view.height];
  wake();
}

function visible(box, m) {
  // A box is out of sight when all its corners are beyond one side of the picture
  const e = m.elements, out = [0, 0, 0, 0, 0];
  for (let i = 0; i < 8; i++) {
    const x = i & 1 ? box.max.x : box.min.x, y = i & 2 ? box.max.y : box.min.y, z = i & 4 ? box.max.z : box.min.z;
    const X = e[0] * x + e[4] * y + e[8] * z + e[12], Y = e[1] * x + e[5] * y + e[9] * z + e[13], W = e[3] * x + e[7] * y + e[11] * z + e[15];
    if (X < -W) out[0]++;
    if (X > W) out[1]++;
    if (Y < -W) out[2]++;
    if (Y > W) out[3]++;
    if (W < 0) out[4]++;
  }
  return !out.includes(8);
}

const matrix = new T.Matrix4();
let roomShown = null;

function draw() {
  camera.position.set(eye.x + drift.x, eyeZ + hop, -eye.y - drift.y);
  camera.rotation.set(eye.pitch, -eye.yaw, 0, "YXZ");
  camera.updateMatrixWorld();
  shared.common.uEye.value.set(eye.x + drift.x, eye.y + drift.y, eyeZ + hop);
  shared.common.uNight.value = night * night * (3 - 2 * night);
  const zone = zoneAt(eye.x, eye.y, eye.z + 1), here = zone >= 0 ? env[zone] : env[house.nz + (eye.y < 3 ? 1 : 0)];
  if (night === nightGoal) {
    // Refresh the mirror pictures of the rooms nearby, nearest first
    const d = (e) => (e === here ? -1 : Math.hypot(e.at[0] - eye.x, e.at[1] - eye.y, 2 * (e.at[2] - eyeZ)));
    const stale = env.filter((e) => e.mood !== night && (e === here || d(e) < 14));
    if (stale.length) {
      capture(filling && filling.mood === night && here.mood === night ? filling.e : stale.sort((a, b) => d(a) - d(b))[0]);
      wake();
    }
  }
  for (const k of ["uEnv", "uReflect", "uProbe", "uBox0", "uBox1"]) glass.forEach((m) => { m.material.uniforms[k].value = here.uniforms[k].value; });
  matrix.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
  const p = camera.position;
  groups.forEach((g) => {
    g.mesh.visible = shared.common.uRise.value < 1 || visible(g.box, matrix);
    g.mesh.renderOrder = g.box.distanceToPoint(p) / 1000;
  });
  if (blur.mesh) {
    const seen = blur.mesh.visible;
    blur.meshes.forEach(({ copy }) => { copy.visible = seen && blur.on; });
    if (blur.on) blur.mesh.visible = false;
  }
  life.draw(camera, shared.common.uNight.value);
  renderer.toneMappingExposure = exposure;
  renderer.render(scene, camera);

  let name = zone >= 0 ? ROOMS[here.name] : (areaAt() || [])[6];
  if (name !== roomShown) $("room").textContent = roomShown = name || "";
  drawMarker();
}

let last = 0, guest = null; // guest draws the frames while the story is open
function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(0.1, (now - last) / 1000 || 0.016);
  last = now;
  if (gallery.open || document.hidden) return;
  if (guest) { guest(); return; }
  if (update(dt)) {
    wake();
    // Too slow for this device: draw fewer pixels
    if (dt > 0.034) slow++; else slow = Math.max(0, slow - 0.5);
    if (slow > 40 && pixels > 0.8) { pixels = Math.max(0.8, pixels * 0.82); slow = 0; resize(); }
  }
  if (dirty > 0) { dirty--; draw(); }
}

/* ---------------------------------------------------------------- input */

const pointer = { id: null, x: 0, y: 0, far: 0 };

// Follow the line of sight until it reaches a floor
function pick(cx, cy) {
  const d = new T.Vector3((cx / innerWidth) * 2 - 1, 1 - (cy / innerHeight) * 2, 0.5).unproject(camera).sub(camera.position).normalize();
  let x = eye.x, y = eye.y, z = eyeZ;
  for (let s = 0; s < 800; s++) {
    x += d.x * 0.04; y -= d.z * 0.04; z += d.y * 0.04;
    const h = heights(x, y).find((v) => Math.abs(v - z) < 0.05);
    if (h !== undefined || z < eye.z - 3.5) return { x, y };
    if (z < eye.z - 0.05 && eye.z < 1.2) return { x, y };
  }
  return null;
}

view.addEventListener("pointerdown", (e) => {
  if (pointer.id !== null) return;
  Object.assign(pointer, { id: e.pointerId, x: e.clientX, y: e.clientY, far: 0 });
  view.setPointerCapture(e.pointerId);
  view.focus({ preventScroll: true });
  closePanels();
});
view.addEventListener("pointermove", (e) => {
  if (e.pointerId !== pointer.id) return;
  const dx = e.clientX - pointer.x, dy = e.clientY - pointer.y, k = (phone ? 0.0052 : 0.0034) * (e.pointerType === "mouse" ? -1 : 1); // a finger drags the scene, the mouse turns the head
  pointer.x = e.clientX; pointer.y = e.clientY;
  pointer.far += Math.abs(dx) + Math.abs(dy);
  if (pointer.far < 5) return;
  if (touring) stopTour();
  eye.yaw -= dx * k;
  eye.pitch = Math.max(-1.35, Math.min(1.35, eye.pitch + dy * k));
  wake();
});
const release = (e) => {
  if (e.pointerId !== pointer.id) return;
  pointer.id = null;
  if (e.type === "pointerup" && pointer.far < 6) {
    if (touring) { stopTour(); return; }
    if (life.tap()) return;
    const at = pick(e.clientX, e.clientY);
    if (at) { target = { ...at, time: 0 }; wake(); }
  }
};
view.addEventListener("pointerup", release);
view.addEventListener("pointercancel", release);

// Ctrl sits down: a short press stays seated until the next one, a long press lasts as long as it is held
let ctrl = null;
function pressCtrl() {
  if (ctrl || life.pose()) return;
  ctrl = { since: performance.now(), seated: eye.height === SITTING };
  sit(true);
}
function releaseCtrl() {
  if (ctrl && (ctrl.seated || performance.now() - ctrl.since > 350)) sit(false);
  ctrl = null;
}
// On Windows and Linux Ctrl+W closes the tab and a page can't stop that, only ask first
addEventListener("beforeunload", (e) => { if (ctrl) e.preventDefault(); });
view.addEventListener("contextmenu", (e) => e.preventDefault()); // a click with Ctrl held, on a Mac
// Space belongs to the walk again after a click on a button
document.addEventListener("click", (e) => {
  if (e.detail && body.classList.contains("is-walking") && e.target.closest("button") && !document.querySelector("dialog[open]") && !guest) view.focus({ preventScroll: true });
});

addEventListener("keydown", (e) => {
  if (!body.classList.contains("is-walking") || document.querySelector("dialog[open]") || guest || e.metaKey || e.altKey) return;
  if (/^Control/.test(e.code)) {
    if (touring) stopTour();
    pressCtrl();
    return;
  }
  if (e.ctrlKey && !ctrl) return;
  if (e.ctrlKey && /^(Key[WASDQE]|Arrow\w+|Space)$/.test(e.code)) e.preventDefault();
  if (e.code === "Space" && !e.target.closest("button, a, input")) {
    e.preventDefault();
    if (touring) stopTour();
    if (!e.repeat) jump();
    return;
  }
  if (e.code === "Escape") { closePanels(); life.leave(); }
  if ((e.code === "KeyF" || e.code === "KeyR") && !e.repeat && !e.ctrlKey) life.press(e.code === "KeyF" ? "f" : "r");
  if (/^(Key[WASDQE]|Arrow\w+|Shift\w+)$/.test(e.code)) {
    if (touring && !e.code.startsWith("Shift")) stopTour();
    keys.add(e.code);
    if (e.code.startsWith("Arrow")) e.preventDefault();
    wake();
  }
});
addEventListener("keyup", (e) => {
  keys.delete(e.code);
  if (/^Control/.test(e.code)) releaseCtrl();
});
addEventListener("blur", () => {
  keys.clear();
  releaseCtrl();
});

const pad = $("stick");
let padId = null;
function tilt(e) {
  const b = pad.getBoundingClientRect(), r = b.width / 2;
  let x = (e.clientX - b.left - r) / r, y = (e.clientY - b.top - r) / r;
  const l = Math.hypot(x, y);
  if (l > 1) { x /= l; y /= l; }
  Object.assign(stick, { x, y });
  pad.firstElementChild.style.transform = `translate(${x * 34}px, ${y * 34}px)`;
  wake();
}
pad.addEventListener("pointerdown", (e) => { padId = e.pointerId; pad.setPointerCapture(padId); stopTour(); tilt(e); });
pad.addEventListener("pointermove", (e) => { if (e.pointerId === padId) tilt(e); });
["pointerup", "pointercancel"].forEach((type) => pad.addEventListener(type, (e) => {
  if (e.pointerId !== padId) return;
  padId = null;
  Object.assign(stick, { x: 0, y: 0 });
  pad.firstElementChild.style.transform = "";
}));

/* ---------------------------------------------------------------- buttons and panels */

// What the visitor can do right here: the two keys, which are also buttons to tap
const act = { f: $("actF"), r: $("actR") };
for (const k in act) act[k].onclick = () => life.press(k);
const say = {
  offer(o) {
    for (const k in act) {
      act[k].hidden = !o[k];
      if (o[k]) act[k].querySelector("span").textContent = o[k].text;
    }
  },
  score(text) { if ($("score").textContent !== text) $("score").textContent = text; },
};

function setLight(value) {
  nightGoal = value;
  $("light").textContent = value ? t("Gündüz", "Day") : t("Akşam", "Dusk");
  $("light").setAttribute("aria-pressed", String(!!value));
  wake();
}

const panels = [["places", "placesPanel"], ["plan", "planPanel"]];
function closePanels(except) {
  panels.forEach(([button, panel]) => {
    if (button === except) return;
    $(panel).hidden = true;
    $(button).setAttribute("aria-expanded", "false");
  });
}
panels.forEach(([button, panel]) => {
  $(button).onclick = () => {
    closePanels(button);
    const open = $(panel).hidden;
    $(panel).hidden = !open;
    $(button).setAttribute("aria-expanded", String(open));
    if (open && button === "plan") showFloor(eye.z > 1.5 ? 1 : 0);
  };
});

GROUPS.forEach(([title, places]) => {
  const h = document.createElement("h2");
  h.textContent = title;
  $("placesPanel").append(h);
  places.forEach((spot) => {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = spot[0];
    button.onclick = () => { place(spot); closePanels(); };
    $("placesPanel").append(button);
  });
});

let floor = 0;
[t("Zemin kat", "Ground floor"), t("Üst kat", "Upper floor")].forEach((name, i) => {
  const button = document.createElement("button");
  button.type = "button";
  button.textContent = name;
  button.onclick = () => showFloor(i);
  $("floors").append(button);
});

function showFloor(i) {
  floor = i;
  [...$("floors").children].forEach((b, k) => b.setAttribute("aria-pressed", String(k === i)));
  const img = $("map").querySelector("img");
  img.alt = $("floors").children[i].textContent;
  img.src = BASE + "photos/" + (i ? "plan-ust" : "plan-zemin") + ".webp";
  drawMarker();
}

function drawMarker() {
  if ($("planPanel").hidden) return;
  const dot = $("map").querySelector("b"), x = (PLAN.x0 + eye.x * PLAN.k) / PLAN.w, y = (PLAN.y0 - eye.y * PLAN.k) / PLAN.h;
  dot.hidden = (eye.z > 1.5 ? 1 : 0) !== floor || x < 0 || x > 1 || y < 0 || y > 1;
  dot.style.left = x * 100 + "%";
  dot.style.top = y * 100 + "%";
  dot.style.transform = `rotate(${eye.yaw}rad)`;
}

$("map").onclick = (e) => {
  if (!house) return;
  const b = $("map").getBoundingClientRect(), feet = floor ? 2.8 : 0;
  const x = (((e.clientX - b.left) / b.width) * PLAN.w - PLAN.x0) / PLAN.k, y = (PLAN.y0 - ((e.clientY - b.top) / b.height) * PLAN.h) / PLAN.k;
  const spot = nearest(x, y, feet);
  if (!spot) return;
  stopTour();
  life.leave();
  drift.x = drift.y = 0;
  target = null;
  Object.assign(eye, spot);
  eyeZ = eye.z + eye.height;
  exposure = exposureGoal();
  wake();
};

$("light").onclick = () => setLight(nightGoal ? 0 : 1);
$("tour").onclick = () => { closePanels(); if (touring) stopTour(); else startTour(); };
$("full").onclick = () => (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen()).catch(() => {});
if (!document.fullscreenEnabled) $("full").hidden = true;

function enter(tour) {
  body.classList.add("is-walking");
  view.focus({ preventScroll: true });
  if (tour) startTour(); else place(GROUPS[0][1][0]);
}
$("go").onclick = () => enter(false);
$("goTour").onclick = () => enter(true);

/* ---------------------------------------------------------------- language */

// All texts are set while the page loads, so another language loads it again and returns to the
// same place. The large files come from the browser's own store.
function otherLanguage(button, moment = null) {
  button.textContent = turkish ? "English" : "Türkçe";
  button.lang = turkish ? "en" : "tr";
  button.onclick = () => {
    const walking = body.classList.contains("is-walking"), { x, y, z, yaw, pitch } = eye;
    store(localStorage, LANGUAGE, button.lang);
    store(sessionStorage, RETURN, JSON.stringify({ story: moment && moment(), eye: walking && !moment ? { x, y, z, yaw, pitch } : null, night: nightGoal }));
    const url = new URL(location.href);
    url.searchParams.delete("lang");
    if (url.href === location.href) location.reload(); else location.replace(url);
  };
}
otherLanguage($("language"));

function comeBack() {
  let was = null;
  try {
    was = JSON.parse(stored(sessionStorage, RETURN));
    sessionStorage.removeItem(RETURN);
  } catch { /* nothing to return to */ }
  if (!was) return;
  if (typeof was.story === "number") { openStory(was.story); return; }
  if (!was.eye || !house) return;
  enter(false);
  Object.assign(eye, nearest(was.eye.x, was.eye.y, was.eye.z) || {}, { yaw: was.eye.yaw, pitch: was.eye.pitch });
  eyeZ = eye.z + eye.height;
  exposure = exposureGoal();
  setLight(was.night ? 1 : 0);
}

/* ---------------------------------------------------------------- the story */

// What the story may do with the house: hold the camera, flatten the house and draw on it
const stage = {
  t, calm, base: BASE, version: VERSION, otherLanguage, start: GROUPS[0][1][4],
  ready: () => !!last && !body.classList.contains("is-lost"),
  open() {
    if (this.kept || !this.ready()) return;
    life.leave();
    drift.x = drift.y = 0;
    this.kept = { ...eye, eyeZ, exposure, night };
    stopTour();
    target = null;
    night = nightGoal = 0;
    guest = () => {};
  },
  sheet(canvas, x, y, w, h, centre) {
    const map = texture(canvas), c = shared.common;
    map.generateMipmaps = true;
    map.minFilter = T.LinearMipmapLinearFilter;
    map.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    c.uPaper.value = map;
    c.uSheet.value = [x, y, w, h];
    c.uCentre.value = centre;
  },
  draw(at, rise, sketch, wave) {
    Object.assign(eye, { x: at.x, y: at.y, z: at.z - eye.height, yaw: at.yaw, pitch: at.pitch });
    eyeZ = at.z;
    exposure = 2 ** 0.45;
    Object.assign(shared.common.uRise, { value: rise });
    Object.assign(shared.common.uSketch, { value: sketch });
    Object.assign(shared.common.uWave, { value: wave });
    if (camera.fov !== at.fov) { camera.fov = at.fov; camera.updateProjectionMatrix(); }
    draw();
  },
  // Goes back to where the visitor was, or stays in the courtyard to walk on from there
  close(walk) {
    guest = null;
    if (!this.kept) return;
    shared.common.uRise.value = 1;
    shared.common.uSketch.value = 0;
    const { eyeZ: z, exposure: light, night: mood, ...rest } = this.kept;
    this.kept = null;
    if (walk) {
      body.classList.add("is-walking");
      place(this.start);
      view.focus({ preventScroll: true });
    } else {
      Object.assign(eye, rest);
      eyeZ = z;
      exposure = light;
      night = nightGoal = Math.round(mood);
    }
    setLight(nightGoal);
    resize();
  },
};

let story = null;
async function openStory(at = 0) {
  closePanels();
  story = story || import("./story.js" + VERSION).then((module) => module.default(stage));
  try { (await story).open(at); } catch (error) { console.error(error); story = null; }
}
$("story").textContent = t("Hikâye", "Story");
$("goStory").textContent = t("Hikâyesi", "The story");
$("story").onclick = $("goStory").onclick = () => openStory();

/* ---------------------------------------------------------------- start */

function texture(image) {
  const map = new T.Texture(image);
  map.colorSpace = T.NoColorSpace;
  map.generateMipmaps = false;
  map.minFilter = map.magFilter = T.LinearFilter;
  map.needsUpdate = true;
  return map;
}

function stack(images, size) {
  const canvas = document.createElement("canvas"), data = new Uint8Array(size * size * 4 * images.length);
  canvas.width = canvas.height = size;
  const c = canvas.getContext("2d", { willReadFrequently: true });
  c.translate(0, size);
  c.scale(1, -1);
  images.forEach((img, i) => {
    c.drawImage(img, 0, 0, size, size);
    data.set(c.getImageData(0, 0, size, size).data, i * size * size * 4);
  });
  const map = new T.DataArrayTexture(data, size, size, images.length);
  map.wrapS = map.wrapT = T.RepeatWrapping;
  map.minFilter = T.LinearMipmapLinearFilter;
  map.magFilter = T.LinearFilter;
  map.generateMipmaps = true;
  map.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  map.needsUpdate = true;
  return map;
}

async function start() {
  setLight(0);
  renderer = new T.WebGLRenderer({ canvas: view, antialias: true, powerPreference: "high-performance" });
  renderer.toneMapping = T.AgXToneMapping;
  scene = new T.Scene();
  camera = new T.PerspectiveCamera(62, 1, 0.06, 700);
  const size = phone || renderer.capabilities.maxTextureSize < 4096 ? 2048 : 4096;
  house = await (await fetch(BASE + "data/house.json" + DATA)).json();
  progress.total = house.bytes.bin + house.bytes.grass + house.bytes["day" + size] + house.bytes["night" + size] + house.bytes.tex;
  const [bin, grass, day, dusk, ...tex] = await Promise.all([
    load("data/house.bin").then(unpack), load("data/grass.bin").then(unpack).then((b) => new Uint16Array(b.buffer || b)), picture(`data/day-${size}.webp`), picture(`data/night-${size}.webp`),
    ...house.layers.map((name) => picture(`data/tex/${name}.webp`)),
  ]);
  shared = {
    common: {
      uNight: { value: 0 }, uPlain: { value: 0 }, uEye: { value: new T.Vector3() }, uRise: { value: 1 },
      uPaper: { value: new T.Texture() }, uSheet: { value: [0, 0, 1, 1] }, uCentre: { value: [0, 0] }, uSketch: { value: 0 }, uWave: { value: 0 }, uFrame: { value: [1, 1] },
    },
    // Light that moves: the two fires and the film, each as x, y, z and strength
    uGlow: { value: [house.fire[0].x, house.fire[0].y, house.fire[0].z + 0.2, 0, house.fire[1].x, house.fire[1].y, house.fire[1].z + 0.3, 0, house.screen[0] + 0.1, (house.screen[1] + house.screen[2]) / 2, (house.screen[3] + house.screen[4]) / 2, 0] },
    uScale: { value: new T.Vector3(...house.q) }, uOrigin: { value: new T.Vector3(...house.q0) }, uStyles: { value: house.styles.map((v) => new T.Vector3(...v)) },
    uDay: { value: texture(day) }, uDusk: { value: texture(dusk) }, uTex: { value: stack(tex, phone ? 512 : 1024) },
  };
  buildEnvironments();
  parts = makeParts(house.dyn);
  buildHouse(bin);
  buildSurroundings();
  life = makeLife({
    t, phone, calm, scene, shared, house, grass, visible, eye, parts, glass, keys, wake, nearest, say, drift, stopTour, blur: setBlur, glow: shared.uGlow.value,
    glsl: { common: COMMON, sky: SKY, output: OUTPUT }, touring: () => !!touring, hopping: () => hop > 0, stored: (key) => stored(localStorage, key), store: (key, value) => store(localStorage, key, value),
  });
  pixels = Math.min(devicePixelRatio || 1, phone ? 1.6 : 2);
  resize();
  addEventListener("resize", resize);
  view.addEventListener("webglcontextlost", () => {
    body.classList.remove("is-walking");
    giveUp();
  });
  place(GROUPS[0][1][0]);
  draw();
  body.classList.remove("is-loading");
  $("go").disabled = $("goTour").disabled = false;
  requestAnimationFrame(frame);
  comeBack();
}

function giveUp() {
  body.classList.add("is-lost");
  body.classList.remove("is-loading");
  $("intro").textContent = t("Bu cihazda 3D gezinti açılamadı. Fotoğraflara bakabilirsin.", "The 3D walk could not open on this device. You can still see the photos.");
  $("go").hidden = $("goTour").hidden = $("hint").hidden = true;
}

start().catch((error) => {
  console.error(error);
  giveUp();
  comeBack();
});
