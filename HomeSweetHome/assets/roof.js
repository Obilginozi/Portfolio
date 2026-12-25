/*
 * The roof key of the page list. Pointing at it lets the house fall out from under the roof;
 * pressing it flies through the living room window into the 3D walk.
 *
 * The fall is a small simulation, not a recorded animation: the two storeys, the furniture and
 * the lamps each have a speed, so the house can be closed or opened again at any moment.
 * Lengths are in units of the drawing (640 wide), times in seconds.
 */
const GRAVITY = 3600;
const STEP = 1 / 480;
const HEIGHT = 266;
const PHOTO = new URL("../photos/salon.webp", import.meta.url).href;
const ROOM = { x: 192, y: 4, w: 236, h: 250 }; // the living room, where the flight ends

/* ------------------------------------------------------------- drawing */
const INK = 'stroke="#1d1d1f" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"';
const rect = (x, y, w, h, fill, more = "") => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" ${more}/>`;
const line = (d, more = INK) => `<path d="${d}" fill="none" ${more}/>`;
// A thing that stands on the floor; "bounce" is how lively it is.
const thing = (bounce, art) => `<g data-bounce="${bounce}">${art}</g>`;
// A lamp that swings around the point it hangs from.
const lamp = (x, y, length, art) => `<g data-x="${x}" data-y="${y}" data-length="${length}">${art}</g>`;

function books(x, y, w) {
  const colors = ["#b5492c", "#e8dfd0", "#7d9a85", "#d9a441", "#3d4a57", "#d8c4a4"];
  let art = "";
  for (let i = 0, at = x; at < x + w - 4; i++) {
    const width = 3 + (i * 7 + x + y) % 3, height = 12 + (i * 5 + y) % 6;
    art += rect(at, y - height, width, height, colors[(i * 5 + y) % 6]);
    at += width + ((i + y) % 6 ? 0.6 : 5);
  }
  return art;
}

const wheel = (x, y) => `<circle cx="${x}" cy="${y}" r="9" fill="#2b2b2e"/><circle cx="${x}" cy="${y}" r="4.6" fill="#d5d5d8"/>`;
const bike = (x, y, color) => `<g fill="none" stroke="#1d1d1f" stroke-width="1.5"><circle cx="${x}" cy="${y}" r="9"/><circle cx="${x + 25}" cy="${y}" r="9"/></g>`
  + line(`M${x} ${y}L${x + 6} ${y - 12}H${x + 20}L${x + 11} ${y}ZM${x + 6} ${y - 12}L${x + 11} ${y}M${x + 25} ${y}L${x + 19} ${y - 16}H${x + 23}M${x + 5} ${y - 15}L${x + 6} ${y - 12}M${x + 2} ${y - 15}H${x + 8}`, `stroke="${color}" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"`);
const tree = (x, y, r) => line(`M${x} ${y}V${y - r * 2.4}`) + `<circle cx="${x}" cy="${y - r * 2.7}" r="${r}" fill="#8fae84" ${INK}/>`;
const stool = (x) => line(`M${x} 253L${x + 2} 232H${x + 10}L${x + 12} 253M${x + 1} 244H${x + 11}`) + rect(x, 229, 12, 4, "#8a5a34", INK);

const glassColors = ["#d9a441", "#3f6fa8", "#e8dfd0", "#b5492c", "#7d9a85"];
let stained = "";
for (let i = 0; i < 12; i++) stained += rect(50 + i % 3 * 9, 24 + (i / 3 | 0) * 11, 9, 11, glassColors[(i % 3 * 2 + (i / 3 | 0)) % 5], 'stroke="#1d1d1f" stroke-width="1"');
let slats = "";
for (let x = 440; x < 600; x += 8) slats += `M${x} 6V124`;

const UPPER = `
  ${rect(36, -4, 156, 130, "#f3e6d5")}${rect(192, -4, 236, 132, "#fbfaf7")}${rect(428, -4, 176, 130, "#e6cba8")}
  ${line(slats, 'stroke="#cfab80" stroke-width="2"')}
  ${rect(204, 20, 212, 74, "#e3f0f7")}
  <circle cx="386" cy="42" r="9" fill="#f6d58a"/>
  <path d="M204 94V80Q236 66 268 78T336 74T416 80V94Z" fill="#bcd1b1"/>
  ${line("M204 20H416V94H204ZM257 20V94M310 20V94M363 20V94")}
  ${stained}
  ${rect(112, 24, 26, 20, "#fff", INK)}<path d="M114 42L122 32L128 38L131 34L136 42Z" fill="#7d9a85"/>
  ${lamp(172, 0, 34, line("M172 0V26") + `<path d="M163 34L168 25H176L181 34Z" fill="#d9a441" ${INK}/>`)}
  ${bike(458, 42, "#b5492c")}${bike(516, 42, "#fbfaf7")}
  ${lamp(572, 0, 22, line("M572 0V16") + `<circle cx="572" cy="22" r="6" fill="#fff3cf" ${INK}/>`)}
  ${thing(0.05, rect(74, 78, 8, 46, "#b98955", INK) + rect(80, 100, 84, 18, "#fff", INK) + `<path d="M104 97H160Q166 97 166 103V118H104Z" fill="#7d9a85" ${INK}/>` + rect(84, 92, 17, 9, "#fff", `rx="3" ${INK}`) + line("M82 118V124M162 118V124"))}
  ${thing(0.09, `<path d="M446 112Q445 100 458 98L478 95L496 80H530L552 95L574 98Q584 100 583 112Z" fill="#c8372d" ${INK}/><path d="M486 94L498 84H511V94ZM516 84H529L542 94H516Z" fill="#dcebf3" ${INK}/>` + line("M513 96V110") + wheel(471, 114) + wheel(557, 114))}
  <g class="wall"><path d="M36 -4V126H192M192 -4V128M428 -4V128M428 126H604V-4"/></g>
  ${lamp(292, 0, 108, line("M292 0V102") + `<circle cx="292" cy="108" r="8" fill="#fff3cf" ${INK}/>`)}
  ${lamp(312, 0, 134, line("M312 0V127") + `<circle cx="312" cy="134" r="10" fill="#fff3cf" ${INK}/>`)}
  ${lamp(334, 0, 118, line("M334 0V112") + `<circle cx="334" cy="118" r="7" fill="#fff3cf" ${INK}/>`)}`;

const LOWER = `
  ${tree(20, 256, 9)}${tree(621, 256, 8)}
  ${rect(36, 126, 156, 130, "#f8f1e6")}${rect(192, 126, 236, 130, "#fbfaf7")}${rect(428, 126, 176, 130, "#eeece6")}
  ${rect(204, 144, 212, 108, "#e3f0f7")}${rect(204, 216, 212, 36, "#a9c795")}
  ${tree(386, 226, 13)}${tree(222, 222, 8)}
  ${line("M204 144H416V252H204ZM275 144V252M345 144V252")}
  ${rect(46, 146, 74, 108, "#b98955", INK)}
  ${[172, 198, 224, 250].map((y) => rect(49, y - 22, 68, 22, "#7b5230") + books(51, y, 66)).join("")}
  ${rect(470, 158, 66, 34, "#e3f0f7", INK)}${line("M503 158V192")}
  ${rect(560, 142, 42, 112, "#d8d3c8", INK)}${rect(566, 168, 30, 17, "#2b2b2e")}${rect(566, 189, 30, 17, "#2b2b2e")}
  ${lamp(484, 126, 160, line("M456 126V146M512 126V146") + rect(448, 145, 72, 4, "#fff3cf", INK))}
  <path d="M216 256V252H404V256Z" fill="#b5492c" ${INK}/>
  ${thing(0.05, line("M180 254V188M175 254H185") + `<path d="M172 190L176 172H184L188 190Z" fill="#fff3cf" ${INK}/>`)}
  ${thing(0.08, rect(130, 214, 30, 26, "#c9703a", `rx="5" ${INK}`) + rect(124, 226, 9, 22, "#c9703a", `rx="3" ${INK}`) + rect(157, 226, 9, 22, "#c9703a", `rx="3" ${INK}`) + rect(133, 234, 24, 14, "#d98a55", `rx="3" ${INK}`) + line("M128 248V254M162 248V254"))}
  ${thing(0.04, rect(232, 212, 104, 28, "#e4d6bf", `rx="6" ${INK}`) + rect(225, 222, 13, 25, "#e4d6bf", `rx="4" ${INK}`) + rect(330, 222, 13, 25, "#e4d6bf", `rx="4" ${INK}`) + rect(238, 230, 92, 17, "#efe4d2", `rx="4" ${INK}`) + line("M284 230V247M231 247V252M337 247V252"))}
  ${thing(0.16, rect(243, 216, 16, 15, "#c9703a", `rx="3" transform="rotate(-8 251 223)" ${INK}`) + rect(306, 216, 16, 15, "#d9a441", `rx="3" transform="rotate(9 314 223)" ${INK}`))}
  ${thing(0.3, `<circle cx="361" cy="244" r="8" fill="#c9703a" ${INK}/>`)}
  ${thing(0.07, `<path d="M397 236Q386 222 383 206Q394 214 398 230Q396 212 402 198Q408 212 403 230Q408 216 416 210Q414 226 404 236Z" fill="#6f9468" ${INK}/><path d="M390 236H411L408 252H393Z" fill="#fff" ${INK}/>`)}
  ${thing(0.05, rect(446, 216, 98, 38, "#fff", INK) + rect(441, 211, 108, 6, "#fff", INK))}
  ${thing(0.12, stool(452))}${thing(0.1, stool(478))}${thing(0.14, stool(504))}
  ${thing(0.2, `<path d="M520 203H538Q537 211 529 211Q521 211 520 203Z" fill="#7d9a85" ${INK}/><circle cx="526" cy="201" r="3.4" fill="#d98a2b"/><circle cx="532" cy="201" r="3.4" fill="#d98a2b"/>`)}
  <g class="wall"><path d="M36 126V256M192 126V256M428 126V256M604 126V256M8 256H632"/></g>`;

const HOUSE = `<svg class="house" viewBox="0 0 640 ${HEIGHT}" aria-hidden="true">
  <rect class="house__area" width="640" height="${HEIGHT}" fill="none"/>
  <g data-floor="lower">${LOWER}</g><g data-floor="upper">${UPPER}</g></svg>`;

/* ------------------------------------------------------------- physics */
function simulate(svg) {
  const floor = (name, hidden, delay) => ({ node: svg.querySelector(`[data-floor=${name}]`), hidden, delay, y: -hidden, v: 0, wait: delay });
  const lower = floor("lower", HEIGHT, 0), upper = floor("upper", 150, 0.17);
  const things = [], lamps = [];
  for (const on of [lower, upper]) {
    on.node.querySelectorAll("[data-bounce]").forEach((node) => things.push({ node, on, bounce: +node.dataset.bounce, y: on.y, v: 0 }));
    on.node.querySelectorAll("[data-length]").forEach((node) => lamps.push({ node, on, x: node.dataset.x, y: node.dataset.y, length: +node.dataset.length, angle: 0, v: 0 }));
  }
  const roof = { y: 0, v: 0 };
  let still = 0;

  // Something heavy stopped with this speed: the lamps start to swing and the roof feels it.
  function hit(on, speed) {
    if (speed < 60) return;
    for (const l of lamps) if (l.on === on) l.v += speed * 0.0011 * Math.sqrt(GRAVITY * 0.35) / l.length;
    roof.v += speed * 0.05;
  }

  function step(open) {
    for (const f of [lower, upper]) {
      if (open) {
        if (f.wait > 0) { f.wait -= STEP; continue; }
        f.v += GRAVITY * STEP;
      } else if (f === lower) f.v -= GRAVITY * 0.75 * STEP; // the lower storey pushes the upper one up
      else f.v += GRAVITY * 0.2 * STEP;
      f.y += f.v * STEP;
      if (f.y > 0) {
        hit(f, f.v);
        f.y = 0;
        f.v = f.v > 90 ? -f.v * 0.27 : 0;
      }
    }
    if (upper.y > lower.y) { // one storey rests on the other
      const speed = upper.v - lower.v, middle = (upper.v + lower.v) / 2;
      upper.y = lower.y;
      if (speed > 0) {
        if (open) hit(upper, speed);
        upper.v = open ? middle - speed * 0.12 : lower.v;
        lower.v = open ? middle + speed * 0.12 : lower.v;
      }
    }
    for (const f of [lower, upper]) if (f.y < -f.hidden) { f.y = -f.hidden; f.v = 0; f.wait = f.delay; }

    for (const t of things) {
      t.v += GRAVITY * STEP;
      t.y += t.v * STEP;
      if (t.y > t.on.y) {
        const speed = t.v - t.on.v;
        t.y = t.on.y;
        t.v = t.on.v - (speed > 90 ? speed * t.bounce : 0);
      } else if (t.y < t.on.y - 24) { t.y = t.on.y - 24; t.v = Math.max(t.v, t.on.v); }
    }
    for (const l of lamps) {
      l.v += (-GRAVITY * 0.35 / l.length * Math.sin(l.angle) - 1.9 * l.v) * STEP;
      l.angle = Math.max(-0.4, Math.min(0.4, l.angle + l.v * STEP));
    }
    roof.v += (-900 * roof.y - 26 * roof.v) * STEP;
    roof.y += roof.v * STEP;
  }

  return {
    lower, upper, roof,
    kick() { roof.v -= 90; }, // the roof jumps a little as it lets go
    rest() { for (const b of [lower, upper, ...things]) b.y = b.v = 0; },
    landed: () => upper.wait <= 0 && upper.y > -0.5 && lower.y > -0.5 && Math.abs(upper.v) + Math.abs(lower.v) < 60,
    // Moves on by some seconds; false once nothing moves any more.
    run(seconds, open) {
      for (let n = Math.round(seconds / STEP); n > 0; n--) step(open);
      const moving = open
        ? lamps.some((l) => Math.abs(l.v) + Math.abs(l.angle) > 0.01) || things.some((t) => Math.abs(t.y) > 0.05) || Math.abs(lower.y) + Math.abs(upper.y) > 0.05
        : lower.y > -lower.hidden || upper.y > -upper.hidden;
      still = moving || Math.abs(roof.y) + Math.abs(roof.v) > 0.05 ? 0 : still + 1;
      return still < 3;
    },
    draw() {
      for (const f of [lower, upper]) f.node.setAttribute("transform", `translate(0 ${f.y.toFixed(2)})`);
      for (const t of things) t.node.setAttribute("transform", `translate(0 ${(t.y - t.on.y).toFixed(2)})`);
      for (const l of lamps) l.node.setAttribute("transform", `rotate(${(l.angle * 57.3).toFixed(2)} ${l.x} ${l.y})`);
    },
  };
}

/* ---------------------------------------------------------------- page */
const wait = (ms) => new Promise((done) => setTimeout(done, ms));

export default function roofKey(link, list) {
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const name = document.createElement("span");
  name.append(link.lastChild);
  link.append(name);
  link.insertAdjacentHTML("afterbegin", HOUSE);
  const svg = link.querySelector(".house"), cap = [name, link.querySelector("svg:not(.house)")];
  const keys = [...list.querySelectorAll("a:not(.is-roof)")];
  const house = simulate(svg);
  let open = false, last = 0, frame = 0, timer = 0, leaving = false, photo = null, places = [], reach = 0;
  house.draw();

  function paint() {
    const scale = svg.clientWidth / 640, edge = HEIGHT + house.lower.y;
    reach = open ? Math.max(reach, edge) : edge; // a bounce does not bring the keys back
    house.draw();
    for (const part of cap) part.style.transform = `translateY(${(house.roof.y * scale).toFixed(2)}px)`;
    // The keys give way as the house comes down over them.
    keys.forEach((key, i) => {
      const covered = Math.max(0, Math.min(1, (reach - places[i].top) / places[i].height));
      key.style.opacity = covered ? 1 - covered : "";
      key.style.transform = covered ? `translateY(${covered * 14}px) scale(${1 - covered * 0.06})` : "";
    });
  }

  function tick(now) {
    // After a slow frame the fall goes on where it was instead of jumping.
    const more = house.run(Math.min(1 / 30, (now - last) / 1000), open);
    last = now;
    paint();
    frame = more && link.isConnected ? requestAnimationFrame(tick) : 0;
  }

  function set(value) {
    clearTimeout(timer);
    if (open === value || leaving) return;
    open = value;
    list.classList.toggle("has-house", open);
    // If the list has to scroll, it keeps cutting off what does not fit.
    list.classList.toggle("is-fitting", list.scrollHeight <= list.clientHeight + 1);
    if (open) {
      const scale = svg.clientWidth / 640, top = link.offsetTop + link.offsetHeight;
      places = keys.map((key) => {
        const y = (key.offsetTop - top) / scale;
        // A key that the house only half covers is gone too once the house stands.
        return { top: y, height: Math.max(1, Math.min(key.offsetHeight / scale, HEIGHT - y)) };
      });
      if (!photo) {
        photo = new Image();
        photo.alt = "";
        photo.src = PHOTO;
      }
      if (calm) { house.rest(); paint(); return; }
      if (house.lower.y <= -house.lower.hidden) house.kick();
    } else if (calm) { house.lower.y = -house.lower.hidden; house.upper.y = -house.upper.hidden; paint(); return; }
    if (!frame) {
      last = performance.now();
      frame = requestAnimationFrame(tick);
    }
  }

  const later = (value, ms) => { clearTimeout(timer); timer = setTimeout(set, ms, value); };
  // Moving, not entering: the list may open with the pointer already resting here.
  link.addEventListener("pointermove", (event) => { if (event.pointerType !== "touch") { if (open) clearTimeout(timer); else if (!timer || !link.dataset.near) later(true, 70); link.dataset.near = "1"; } });
  link.addEventListener("pointerleave", (event) => { delete link.dataset.near; if (event.pointerType !== "touch") later(false, 140); });
  link.addEventListener("focus", () => { if (link.matches(":focus-visible")) set(true); });
  link.addEventListener("blur", () => set(false));

  /* The flight: the list grows until the living room is larger than the window, while a photo of
     that room appears behind its walls. The photo is cut to the drawn room, and the two stay in
     step because every edge changes linearly. */
  async function enter() {
    const wasOpen = open;
    set(true);
    clearTimeout(timer);
    leaving = true;
    list.classList.add("is-leaving");
    await Promise.race([photo.decode().catch(() => {}), wait(4000)]);
    for (let n = 0; n < 40 && !house.landed(); n++) await wait(50);
    if (!wasOpen) await wait(550); // touch and keyboard: time to see the house
    if (!list.isConnected) return;

    const box = svg.getBoundingClientRect(), whole = list.getBoundingClientRect(), k = box.width / 640;
    const x = box.x + ROOM.x * k, y = box.y + ROOM.y * k, w = ROOM.w * k, h = ROOM.h * k;
    const grow = Math.max(innerWidth / w, innerHeight / h) * 1.04;
    const dx = innerWidth / 2 - (x + w / 2), dy = innerHeight / 2 - (y + h / 2);
    const right = innerWidth - x - w, bottom = innerHeight - y - h;
    const over = [(innerHeight - h * grow) / 2, (innerWidth - w * grow) / 2];
    const timing = { duration: 1150, easing: "cubic-bezier(.62, .02, .12, 1)", fill: "both" };

    const arrival = document.createElement("dialog");
    arrival.className = "arrival";
    arrival.append(photo);
    document.body.append(arrival);
    list.addEventListener("close", () => arrival.remove());
    arrival.showModal();
    list.classList.add("is-fitting");
    list.style.transformOrigin = `${x + w / 2 - whole.x}px ${y + h / 2 - whole.y}px`;
    list.animate([{ transform: "none" }, { transform: `translate(${dx}px, ${dy}px) scale(${grow})` }], timing);
    arrival.animate([
      { clipPath: `inset(${y}px ${right}px ${bottom}px ${x}px)` },
      { clipPath: `inset(${over[0]}px ${over[1]}px)` },
    ], timing);
    photo.animate([{ transform: "scale(1.2)" }, { transform: "none" }], timing);
    photo.animate([{ opacity: 0 }, { opacity: 0, offset: 0.2 }, { opacity: 1, offset: 0.52 }, { opacity: 1 }], { duration: 1150, fill: "both" });
    await wait(1000);
    arrival.classList.add("is-there"); // the same glass that the page starts with
    await wait(420);
    if (list.isConnected) location.href = link.href;
  }

  link.addEventListener("click", (event) => {
    if (event.defaultPrevented || calm || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    if (!leaving) enter();
  });
}
