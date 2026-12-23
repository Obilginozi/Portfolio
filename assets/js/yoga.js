/*
 * Yoga page (/yoga/): a beginner programme for one mat and no props. Three days
 * a week plus an optional fourth, every pose held for a time. A session runs by
 * itself: get ready, hold, next pose, with a bell and a spoken pose name.
 * Everything is stored only in this browser (localStorage "yoga.v1").
 */
(function () {
  "use strict";

  /* ---------- Poses: Turkish name, Sanskrit name, how, easier way ---------- */
  // side: done once per side. moves: keeps moving during the hold.
  // fix: always the same length. quiet: no ticks at the end.
  var P = {
    nefes: { n: "Bağdaşta nefes", a: "Sukhasana", moves: 1, fix: 1, h: "Bağdaş kur, omurganı uzat. Burnundan yavaşça nefes al, daha uzun ver.", e: "Dizlerin havada kalıyorsa sırtını duvara yasla ya da bacaklarını uzat." },
    kedi: { n: "Kedi ve inek", a: "Marjaryasana, Bitilasana", moves: 1, fix: 1, h: "Ellerin omuz, dizlerin kalça altında. Nefes alırken belini çukurlaştır, verirken sırtını yuvarla.", e: "Bileklerin ağrırsa yumruklarının üstünde dur." },
    cocuk: { n: "Çocuk duruşu", a: "Balasana", h: "Kalçanı topuklarına bırak, kollarını öne uzat, alnını mata koy.", e: "Alnın yere değmiyorsa yumruklarını üst üste koyup alnını yasla." },
    kopek: { n: "Aşağı bakan köpek", a: "Adho Mukha Svanasana", h: "Ellerinle matı it, kalçanı yukarı ve geriye gönder. Boynun gevşek.", e: "Dizlerini bol bük. Topukların yere değmek zorunda değil." },
    onegil: { n: "Ayakta öne eğilme", a: "Uttanasana", h: "Dizlerin hafif bükük, kalçadan öne katlan. Başını ve kollarını bırak.", e: "Ellerin yere yetişmiyorsa baldırlarını tut. Yavaşça doğrul." },
    alcak: { n: "Alçak hamle", a: "Anjaneyasana", side: "Sağ ayak önde|Sol ayak önde", h: "Arka dizin yerde, ellerin ön dizinde. Kalçanı öne ve aşağı bırak.", e: "Arka dizin acıyorsa matı altına katla." },
    yarimspagat: { n: "Yarım spagat", a: "Ardha Hanumanasana", side: "Sağ bacak önde|Sol bacak önde", h: "Ön bacağını topuğunun üstüne uzat, kalçanı arka dizinin üstünde tut. Uzun sırtla öne eğil.", e: "Ön dizini bükük bırak, daha az eğil." },
    kobra: { n: "Kobra", a: "Bhujangasana", h: "Yüzüstü yat, ellerin göğsünün yanında. Sırtından güç alarak göğsünü kaldır, omuzların aşağıda.", e: "Göğsünü yalnızca birkaç santim kaldır." },
    sfenks: { n: "Sfenks", a: "Salamba Bhujangasana", h: "Yüzüstü yat, dirseklerin omuz altında. Ön kollarını bastır, göğsünü öne aç.", e: "Belin sıkışırsa dirseklerini öne kaydır." },
    basdiz: { n: "Tek bacağa uzanma", a: "Janu Sirsasana", side: "Sağ bacak uzun|Sol bacak uzun", h: "Bir bacağın uzun, öbür tabanın iç bacağında. Kalçadan uzun bacağına eğil.", e: "Uzun bacağının dizini hafif bük, baldırını tut." },
    oturone: { n: "Oturarak öne eğilme", a: "Paschimottanasana", h: "Bacakların uzun, sırtın uzun. Kalçadan öne eğil, ellerin nereye yetişirse.", e: "Dizlerini bük, karnını uyluklarına yaklaştır." },
    burgu: { n: "Yatarak burgu", a: "Supta Matsyendrasana", side: "Dizler sağa|Dizler sola", h: "Sırtüstü yat, kolların yanda. Dizlerini bir yana bırak, iki omzun yerde kalsın.", e: "Dizlerin yere değmiyorsa altına elini koy ya da daha az dön." },
    yavru: { n: "Yavru köpek", a: "Uttana Shishosana", h: "Dizlerin üstünde, kalçan dizlerinin hizasında. Ellerini öne yürüt, göğsünü mata doğru erit.", e: "Alnını ön kollarına koy." },
    savasci: { n: "Savaşçı 2", a: "Virabhadrasana II", side: "Sağ diz bükük|Sol diz bükük", h: "Ayakların geniş açık, bir dizini bileğinin üstüne bük. Kolların yanda, bakışın önde.", e: "Dizini daha az bük, adımını kısalt." },
    kelebek: { n: "Kelebek", a: "Baddha Konasana", h: "Ayak tabanlarını birleştir, dizlerini yana bırak. Sırtın uzun.", e: "Topuklarını kendinden uzaklaştır. Dizlerine bastırma." },
    genis: { n: "Geniş açı oturuş", a: "Upavistha Konasana", h: "Bacaklarını rahat ettiğin kadar aç, ellerini öne yürüt. Dizlerin tavana baksın.", e: "Dizlerini hafif bük, ellerin arkada dik otur." },
    dortsekil: { n: "Yatarak dört", a: "Supta Kapotasana", side: "Sağ bilek üstte|Sol bilek üstte", h: "Sırtüstü yat, bir bileğini öbür dizinin üstüne koy. Alttaki uyluğunu kendine çek.", e: "Alttaki ayağını yerde bırak." },
    kopru: { n: "Köprü", a: "Setu Bandha Sarvangasana", h: "Sırtüstü yat, ayakların kalça genişliğinde. Tabanlarını bastır, kalçanı kaldır.", e: "Kalçanı daha az kaldır. Başını yana çevirme." },
    bebek: { n: "Mutlu bebek", a: "Ananda Balasana", h: "Sırtüstü yat, ayaklarının dışını tut. Dizlerini koltuk altlarına yaklaştır.", e: "Ayaklarına yetişmiyorsan baldırlarını tut." },
    yanesneme: { n: "Oturarak yana esneme", a: "Parsva Sukhasana", side: "Sağa eğil|Sola eğil", h: "Bir elin yerde, öbür kolun başının üstünden yana uzasın. İki kalçan yerde.", e: "Yerdeki dirseğini bük, daha az eğil." },
    iplik: { n: "İğneye iplik", a: "Parsva Balasana", side: "Sağ kol altta|Sol kol altta", h: "Dört ayak üstünde bir kolunu göğsünün altından geçir. Omzunu ve yanağını mata bırak.", e: "Omzun inmiyorsa başını öbür koluna yasla." },
    dag: { n: "Dağ duruşu", a: "Tadasana", moves: 1, fix: 1, h: "Ayakta dik dur. Nefes alırken kollarını yukarı uzat, verirken indir.", e: "Omzun rahatsızsa kollarını omuz hizasında bırak." },
    agac: { n: "Ağaç", a: "Vrksasana", side: "Sol ayak yerde|Sağ ayak yerde", h: "Bir tabanını öbür bacağının içine yasla, ama dizine değil. Sabit bir noktaya bak.", e: "Parmak ucunu yerde bırak ya da duvara tutun." },
    ucgen: { n: "Üçgen", a: "Trikonasana", side: "Sağa eğil|Sola eğil", h: "Bacakların geniş ve uzun. Yana uzan, alt elin baldırında, üst kolun tavana.", e: "Alt elini uyluğuna koy, dizini hafif bük." },
    otburgu: { n: "Oturarak burgu", a: "Parivrtta Sukhasana", side: "Sağa dön|Sola dön", h: "Nefes alırken uza, verirken göbeğinden başlayarak dön. Elinle zorlama.", e: "Daha az dön, omurganı uzun tut." },
    dizgogus: { n: "Diz göğse", a: "Apanasana", side: "Sağ diz|Sol diz", h: "Sırtüstü yat, bir dizini göğsüne çek, öbür bacağın uzun.", e: "Yerdeki dizini bük." },
    duvar: { n: "Bacaklar duvarda", a: "Viparita Karani", fix: 1, quiet: 1, h: "Kalçanı duvara yaklaştır, bacaklarını duvara yasla. Kolların gevşek.", e: "Bacağının arkası çekiyorsa kalçanı duvardan uzaklaştır." },
    savasana: { n: "Dinlenme", a: "Savasana", fix: 1, quiet: 1, h: "Sırtüstü uzan, gözlerini kapat. Bütün bedenini yere bırak, nefesini serbest bırak.", e: "Belin rahatsızsa dizlerini bük, tabanların yerde." }
  };

  /* ---------- English: [name on screen and spoken, how (spoken), sides (spoken)] ---------- */
  var EN = {
    nefes: ["Easy seat breathing", "Sit cross-legged and lengthen your spine. Breathe in slowly through your nose, and breathe out a little longer."],
    kedi: ["Cat and cow", "Hands under your shoulders, knees under your hips. Breathe in and arch your back. Breathe out and round it."],
    cocuk: ["Child's pose", "Sink your hips to your heels, reach your arms forward, and rest your forehead on the mat."],
    kopek: ["Downward dog", "Push the mat away and send your hips up and back. Let your neck relax. Bend your knees if you need to."],
    onegil: ["Standing forward fold", "Soften your knees and fold from your hips. Let your head and arms hang."],
    alcak: ["Low lunge", "Back knee down, hands on your front thigh. Let your hips sink forward and down.", "Right foot forward|Left foot forward"],
    yarimspagat: ["Half split", "Straighten your front leg with the heel down. Keep your hips over your back knee and fold forward with a long back.", "Right leg forward|Left leg forward"],
    kobra: ["Cobra", "Lie on your belly, hands beside your chest. Use your back to lift your chest, and keep your shoulders down."],
    sfenks: ["Sphinx", "Lie on your belly, elbows under your shoulders. Press your forearms down and open your chest forward."],
    basdiz: ["Head to knee pose", "One leg long, the other foot against your inner thigh. Fold from your hips over the long leg.", "Right leg long|Left leg long"],
    oturone: ["Seated forward fold", "Legs long, back long. Fold from your hips, and rest your hands wherever they reach."],
    burgu: ["Lying twist", "Lie on your back, arms out to the sides. Drop your knees to one side and keep both shoulders down.", "Knees to the right|Knees to the left"],
    yavru: ["Puppy pose", "Keep your hips over your knees. Walk your hands forward and melt your chest toward the mat."],
    savasci: ["Warrior two", "Step your feet wide and bend one knee over the ankle. Arms out to the sides, eyes forward.", "Right knee bent|Left knee bent"],
    kelebek: ["Butterfly", "Bring the soles of your feet together and let your knees fall open. Keep your back long."],
    genis: ["Wide leg seated fold", "Open your legs as far as is comfortable and walk your hands forward. Keep your knees pointing up."],
    dortsekil: ["Lying figure four", "Lie on your back and rest one ankle on the other knee. Pull the lower thigh toward you.", "Right ankle on top|Left ankle on top"],
    kopru: ["Bridge", "Lie on your back, feet hip width apart. Press your feet down and lift your hips."],
    bebek: ["Happy baby", "Lie on your back and hold the outside of your feet. Bring your knees toward your armpits."],
    yanesneme: ["Seated side bend", "One hand on the floor, the other arm reaching over your head. Keep both hips down.", "Lean to the right|Lean to the left"],
    iplik: ["Thread the needle", "On all fours, slide one arm under your chest. Rest your shoulder and cheek on the mat.", "Right arm under|Left arm under"],
    dag: ["Mountain pose", "Stand tall. Breathe in and reach your arms up. Breathe out and lower them."],
    agac: ["Tree pose", "Place one foot on the inside of the other leg, but not on the knee. Look at one steady point.", "Stand on your left foot|Stand on your right foot"],
    ucgen: ["Triangle", "Legs wide and long. Reach to the side, lower hand on your shin, top arm to the ceiling.", "Reach to the right|Reach to the left"],
    otburgu: ["Seated twist", "Breathe in and grow taller. Breathe out and turn from your belly. Don't force it with your hands.", "Turn to the right|Turn to the left"],
    dizgogus: ["Knee to chest", "Lie on your back and pull one knee to your chest. Keep the other leg long.", "Right knee|Left knee"],
    duvar: ["Legs up the wall", "Bring your hips close to the wall and rest your legs on it. Let your arms relax."],
    savasana: ["Final rest", "Lie on your back and close your eyes. Let your whole body sink into the floor, and let your breath flow freely."]
  };

  /* ---------- Programme: [pose, seconds (per side)] ---------- */
  // c is the colour set of gym.css, face the drawing on the tile (pose, crop).
  var DAYS = [
    { id: "kalca", c: "ok", name: "Kalça ve bacak", face: ["alcak", "14 30 90 90"], ps: [["nefes", 60], ["kedi", 60], ["cocuk", 40], ["kopek", 30], ["alcak", 30], ["yarimspagat", 30], ["onegil", 30], ["basdiz", 35], ["kelebek", 60], ["dortsekil", 35], ["dizgogus", 30], ["savasana", 180]] },
    { id: "sirt", c: "run", name: "Sırt ve omuz", face: ["kedi", "8 40 82 82"], ps: [["nefes", 60], ["kedi", 60], ["iplik", 30], ["yavru", 40], ["sfenks", 40], ["cocuk", 30], ["kobra", 20], ["kopek", 30], ["yanesneme", 30], ["otburgu", 30], ["kopru", 30], ["burgu", 40], ["bebek", 40], ["savasana", 180]] },
    { id: "tum", c: "bacak", name: "Tüm vücut", face: ["savasci", "10 24 98 98"], ps: [["nefes", 45], ["kedi", 45], ["dag", 45], ["onegil", 30], ["kopek", 30], ["alcak", 30], ["savasci", 25], ["ucgen", 30], ["agac", 30], ["cocuk", 40], ["genis", 40], ["oturone", 40], ["kopru", 30], ["burgu", 40], ["savasana", 180]] },
    { id: "gevse", c: "pump", opt: 1, name: "Gevşeme", face: ["nefes", "18 30 84 84"], ps: [["nefes", 90], ["yanesneme", 30], ["kedi", 60], ["cocuk", 60], ["kelebek", 75], ["oturone", 50], ["burgu", 50], ["bebek", 50], ["duvar", 180], ["savasana", 240]] }
  ];
  var MAIN = DAYS.filter(function (d) { return !d.opt; });
  var GOAL = 3; // sessions a week
  var LEVELS = [["1", "Kısa", 1], ["2", "Orta", 1.25], ["3", "Uzun", 1.5]];
  var STEP_UP = 6; // sessions on a level before "auto" makes the holds longer
  var KEEP = 300; // a session shorter than this many seconds is not saved

  /* ---------- Small helpers ---------- */
  var $ = function (s) { return document.querySelector(s); };
  function pad(n) { return String(n).padStart(2, "0"); }
  function iso(d) { return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); }
  function today() { return iso(new Date()); }
  function date(s) { return new Date(s + "T12:00:00"); }
  function monday() { var d = date(today()); d.setDate(d.getDate() - (d.getDay() + 6) % 7); return iso(d); }
  function longDate(d) { return d.toLocaleDateString("tr-TR", { weekday: "long", day: "numeric", month: "long" }); }
  function mmss(s) { return Math.floor(s / 60) + ":" + pad(s % 60); }
  function dayOf(id) { return DAYS.find(function (d) { return d.id === id; }) || DAYS[0]; }
  var toastId;
  function toast(m) { var t = $("#toast"); t.textContent = m; t.classList.add("on"); clearTimeout(toastId); toastId = setTimeout(function () { t.classList.remove("on"); }, 2600); }

  /* ---------- Storage ---------- */
  var KEY = "yoga.v1", THEME = "yoga.theme";
  function fresh() { return { v: 1, level: "auto", gap: 10, sound: true, voice: true, hist: [] }; }
  function valid(o) { return o && o.v === 1 && Array.isArray(o.hist) && o.hist.every(function (x) { return x && /^\d{4}-\d\d-\d\d$/.test(x.d) && P_DAY[x.day] && x.min >= 0; }); }
  var P_DAY = {}; DAYS.forEach(function (d) { P_DAY[d.id] = 1; });
  function load() { try { var o = JSON.parse(localStorage.getItem(KEY)); if (valid(o)) return Object.assign(fresh(), o); } catch (e) {} return fresh(); }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { toast("Kaydedilemedi"); } }
  var S = load(), TAB = "today", CUR = null;

  /* ---------- Theme ---------- */
  var DARK = matchMedia("(prefers-color-scheme: dark)");
  function theme() { try { return localStorage.getItem(THEME) || "auto"; } catch (e) { return "auto"; } }
  function applyTheme() {
    var t = theme(), dark = t === "dark" || (t === "auto" && DARK.matches);
    document.documentElement.dataset.theme = dark ? "dark" : "light";
    $('meta[name="theme-color"]').content = dark ? "#1c1c1e" : "#f2f2f7";
  }
  function setTheme(t) { try { if (t === "auto") localStorage.removeItem(THEME); else localStorage.setItem(THEME, t); } catch (e) {} applyTheme(); }
  DARK.addEventListener("change", applyTheme);
  applyTheme();

  /* ---------- Which day, how long ---------- */
  function thisWeek() { var m = monday(); return S.hist.filter(function (x) { return x.d >= m; }); }
  // The three days take turns. Once three are done this week, the optional one is next.
  function nextDay() {
    var wk = thisWeek(), main = wk.filter(function (x) { return !dayOf(x.day).opt; });
    if (main.length >= GOAL && main.length === wk.length) return "gevse";
    var last = S.hist.filter(function (x) { return !dayOf(x.day).opt; }).pop();
    if (!last) return MAIN[0].id;
    return MAIN[(MAIN.indexOf(dayOf(last.day)) + 1) % MAIN.length].id;
  }
  function level() { return S.level === "auto" ? LEVELS[Math.min(LEVELS.length - 1, Math.floor(S.hist.length / STEP_UP))] : LEVELS.find(function (l) { return l[0] === S.level; }) || LEVELS[0]; }
  function secs(x) { return P[x[0]].fix ? x[1] : Math.round(x[1] * level()[2] / 5) * 5; }
  // One entry per hold: a pose with two sides gives two
  function steps(d) {
    var out = [];
    d.ps.forEach(function (x) {
      var p = P[x[0]];
      (p.side ? p.side.split("|") : [""]).forEach(function (side, i) { out.push({ id: x[0], p: p, side: side, en: (EN[x[0]][2] || "").split("|")[i], second: i === 1, len: secs(x) }); });
    });
    return out;
  }
  function minutes(d) { return Math.round(steps(d).reduce(function (a, s) { return a + s.len + S.gap; }, 0) / 60); }

  /* ---------- Sound, voice, screen ---------- */
  var AC = null, WL = null;
  function unlock() { try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state !== "running") AC.resume(); } catch (e) {} }
  function tone(freq, len, vol) {
    if (!AC || !S.sound) return;
    try {
      if (AC.state !== "running") AC.resume();
      var o = AC.createOscillator(), g = AC.createGain(), t = AC.currentTime;
      o.frequency.value = freq; o.connect(g); g.connect(AC.destination);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(vol, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t + len);
      o.start(t); o.stop(t + len + 0.02);
    } catch (e) {}
  }
  function bell() { tone(528, 2.4, 0.45); tone(1056, 1.4, 0.12); }
  function tick3() { tone(440, 0.25, 0.4); }
  function hush() { try { speechSynthesis.cancel(); } catch (e) {} }
  function say(text) {
    if (!S.voice || !("speechSynthesis" in window)) return;
    try { hush(); var u = new SpeechSynthesisUtterance(text); u.lang = "en-US"; u.rate = 0.92; speechSynthesis.speak(u); } catch (e) {}
  }
  function wake() {
    if (!("wakeLock" in navigator) || WL || !R) return;
    navigator.wakeLock.request("screen").then(function (l) {
      if (!R) { l.release(); return; }
      WL = l; l.addEventListener("release", function () { WL = null; });
    }).catch(function () {});
  }
  document.addEventListener("visibilitychange", function () { if (document.visibilityState === "visible") { wake(); run(); } });

  /* ---------- The running session ---------- */
  // R: { day, plan: [{k: ready|hold, at, len, i, s}], cues: [[second, kind]], ... }
  var R = null;
  function plan(d) {
    var list = [], cues = [], t = 0;
    steps(d).forEach(function (s, i) {
      list.push({ k: "ready", at: t, len: S.gap, i: i, s: s });
      t += S.gap;
      list.push({ k: "hold", at: t, len: s.len, i: i, s: s });
      cues.push([t, "bell"]);
      if (!s.p.quiet) for (var x = 3; x > 0; x--) cues.push([t + s.len - x, "tick"]);
      t += s.len;
    });
    return { day: d, plan: list, cues: cues, end: t, n: list.length / 2 };
  }
  function now() { return R.held !== null ? R.held : (Date.now() - R.t0) / 1000; }
  function start(id) {
    unlock();
    R = Object.assign(plan(dayOf(id)), { t0: Date.now(), held: null, cue: 0, shown: null, spent: 0, last: Date.now() });
    R.id = setInterval(run, 100);
    wake(); render(); scrollTo(0, 0);
  }
  function hold() {
    if (R.held === null) { R.held = now(); hush(); }
    else { unlock(); R.t0 = Date.now() - R.held * 1000; R.held = null; R.last = Date.now(); wake(); }
    vKeys(); run();
  }
  function jump(by) {
    var t = now(), cur = phase(t), i = cur.i + by;
    // Back restarts the pose first, like a music player, unless it has just begun
    if (by < 0 && t - R.plan[cur.i * 2].at > S.gap + 3) i = cur.i;
    if (i >= R.n) { finish(); return; }
    t = R.plan[Math.max(0, i) * 2].at;
    if (R.held !== null) R.held = t; else R.t0 = Date.now() - t * 1000;
    R.cue = R.cues.findIndex(function (c) { return c[0] >= t; });
    R.shown = null;
    run();
  }
  function phase(t) { return R.plan.filter(function (p) { return p.at <= t; }).pop() || R.plan[0]; }
  function run() {
    if (!R) return;
    var t = now(), n = Date.now();
    if (R.held === null) R.spent += (n - R.last) / 1000;
    R.last = n;
    if (t >= R.end) { bell(); finish(); return; }
    // A sound that is already late (the phone was locked) is skipped, not played
    for (; R.held === null && R.cue < R.cues.length && R.cues[R.cue][0] <= t; R.cue++) {
      if (t - R.cues[R.cue][0] < 0.7) { if (R.cues[R.cue][1] === "bell") bell(); else tick3(); }
    }
    var p = phase(t), key = p.k + p.i;
    if (R.shown !== key) {
      R.shown = key;
      show(p);
      if (R.held === null) {
        if (p.k === "ready") say((p.i === R.n - 1 ? "Last pose. " : "") + (p.s.second ? "Switch sides. " : EN[p.s.id][0] + ". ") + p.s.en);
        else if (!p.s.second) { var r = R; setTimeout(function () { if (R === r && R.shown === key && R.held === null) say(EN[p.s.id][1]); }, 1200); }
      }
    }
    $("#t-time").textContent = mmss(Math.ceil(p.at + p.len - t));
    $("#t-label").textContent = R.held !== null ? "Durdu" : p.k === "ready" ? (p.s.second ? "Taraf değiştir" : "Hazırlan") : p.s.side || (p.s.p.moves ? "Nefesinle hareket et" : "Pozda kal");
    $("#play").style.setProperty("--done", Math.min(1, (t - p.at) / p.len).toFixed(4));
  }
  function stop() { clearInterval(R.id); R = null; hush(); try { if (WL) WL.release(); } catch (e) {} }
  function finish() {
    var r = R, ok = r.spent >= KEEP;
    stop();
    if (ok) {
      var before = level()[0];
      S.hist.push({ d: today(), day: r.day.id, min: Math.max(1, Math.round(r.spent / 60)) });
      CUR = null; save();
      var longer = level()[0] !== before;
      say("All done. Well done.");
      toast(longer ? "Kaydedildi. Artık pozlar biraz daha uzun" : "Kaydedildi, eline sağlık");
    } else toast("5 dakikadan kısa olduğu için kaydedilmedi");
    render(); scrollTo(0, 0);
  }

  /* ---------- Views ---------- */
  var ICON = {
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 7.700v.01"/>',
    next: '<path d="M8.5 4.5L16 12l-7.5 7.5"/>',
    back: '<path d="M15.5 4.5L8 12l7.500 7.500"/>',
    pick: '<path d="M7 9l5-5 5 5M7 15l5 5 5-5"/>',
    time: '<circle cx="12" cy="13.500" r="7.500"/><path d="M12 9.500v4l2.500 1.500M9.500 2.500h5"/>',
    heart: '<path d="M12 20C5 15.500 3 12 3 8.800 3 6 5.200 4 7.600 4c1.900 0 3.500 1 4.400 2.700C12.900 5 14.500 4 16.400 4 18.800 4 21 6 21 8.800 21 12 19 15.500 12 20z"/>'
  };
  function icon(k, c) { return '<svg class="' + (c || "icon") + '" viewBox="0 0 24 24" aria-hidden="true">' + ICON[k] + "</svg>"; }
  function dayIcon(d) { return '<span class="day__icon">' + GymMoves.pose(d.face[0], 1).replace('class="move"', 'class="glyph"').replace("0 0 120 120", d.face[1]) + "</span>"; }
  function pickLine(label, attr, opts, cur) {
    return '<label class="line"><span>' + label + "</span><select " + attr + ">" + opts.map(function (o) { return '<option value="' + o[0] + '"' + (String(o[0]) === String(cur) ? " selected" : "") + ">" + o[1] + "</option>"; }).join("") + "</select>" + icon("pick", "icon line__pick") + "</label>";
  }

  function vToday() {
    var next = nextDay(), d = dayOf(CUR || next), wk = thisWeek(), n = wk.length, last = S.hist[S.hist.length - 1];
    var note = !last ? "Haftada 3 gün, aralarında birer gün boşluk bırakmaya çalış." : last.d === today() ? "Bugün yaptın. Yarın dinlenebilirsin." : n >= GOAL ? "Bu haftanın hedefi tamam. 4. gün istersen." : "Hedefe " + (GOAL - n) + " gün kaldı.";
    var h = '<div class="days">' + DAYS.map(function (x, i) {
      return '<button type="button" class="day' + (x.id === next ? " day--next" : "") + '" data-c="' + x.c + '" data-day="' + x.id + '" aria-pressed="' + (x === d) + '">' + dayIcon(x) + '<span class="day__n">' + minutes(x) + ' <small>dk</small></span><span class="day__name">' + x.name + "<small>" + (x.id === next ? "Sırada" : x.opt ? "Opsiyonel" : i + 1 + ". gün") + "</small></span></button>";
    }).join("") + "</div>";
    h += '<button type="button" class="main-btn main-btn--start" id="go">Başlat</button>';
    h += '<div class="card sum" data-c="' + d.c + '"><div class="line"><svg class="ring' + (n >= GOAL ? " is-full" : "") + '" viewBox="0 0 80 80" aria-hidden="true"><circle cx="40" cy="40" r="33"/><circle cx="40" cy="40" r="33" pathLength="100" stroke-dasharray="' + (n ? Math.min(100, n / GOAL * 100) : 0) + ' 200"' + (n ? "" : ' stroke="none"') + '/></svg><div><b class="sum__n">' + n + " <small>/ " + GOAL + " gün bu hafta</small></b><p>" + note + "</p></div></div>" +
      '<div class="line"><span class="badge" style="--badge:var(--deep)">' + icon("time") + "</span><div><b>" + level()[1] + " tutuş</b><p>" + levelText() + "</p></div></div>" +
      '<div class="line"><span class="badge" style="--badge:#d70015">' + icon("heart") + "</span><div><b>Acı değil, gerginlik</b><p>Hafif çekme normal. Keskin acı, uyuşma ya da baş dönmesi olursa pozdan çık.</p></div></div></div>";
    h += '<h2 class="section">Pozlar</h2><div class="card">' + d.ps.map(function (x) {
      var p = P[x[0]], s = secs(x);
      return '<details class="log pose" data-c="' + d.c + '"><summary>' + GymMoves.pose(x[0], 1) + "<div><b>" + EN[x[0]][0] + '</b><span class="soft">' + (p.side ? "Her taraf " : "") + (s >= 60 ? mmss(s) + " dk" : s + " sn") + "</span></div>" + icon("next") + '</summary><div class="pose__body">' + GymMoves.svg(x[0]) + "<div><p>" + p.h + "</p><p><b>Zorlanırsan:</b> " + p.e + "</p></div></div>" + YogaInfo.card(x[0]) + otherNames(p) + "</details>";
    }).join("") + "</div>";
    h += '<h2 class="section">Bilgi kartları</h2><div class="card">' + YogaInfo.learn.map(function (x) {
      return '<details class="log learn"><summary><div><b>' + x[0] + "</b></div>" + icon("next") + "</summary><p>" + x[1] + "</p></details>";
    }).join("") + "</div>";
    return h;
  }
  function otherNames(p) { return '<p class="info__names">Türkçesi: ' + p.n + "<br>Sanskritçesi: " + p.a + "</p>"; }
  function levelText() {
    if (S.level !== "auto") return "Süreyi Ayarlar'dan seçtin.";
    var i = LEVELS.indexOf(level());
    return i === LEVELS.length - 1 ? "En uzun süredesin." : STEP_UP * (i + 1) - S.hist.length + " seans sonra pozlar biraz uzar.";
  }

  function vPlay() {
    return '<div class="mat play" id="play" data-c="' + R.day.c + '"><div class="weeks" style="grid-template-columns:repeat(' + R.n + ',1fr)" aria-hidden="true">' + "<span></span>".repeat(R.n) + '</div><div class="card play__pose"><button type="button" class="play__info" data-play="info" aria-label="Poz hakkında bilgi">' + icon("info") + '</button><div id="p-fig"></div><p id="p-how"></p></div>' +
      '<div class="mat__panel" id="p-panel" role="timer"><div class="mat__fill"></div><p id="t-label"></p><p class="mat__time" id="t-time"></p><div class="mat__bar"><i></i></div></div>' +
      '<p class="play__next" id="p-next"></p><div class="mat__keys" id="keys"></div></div>';
  }
  function vKeys() {
    $("#keys").innerHTML = '<button type="button" class="round" data-play="stop">Bitir</button><button type="button" class="round round--small" data-play="back" aria-label="Önceki poz">' + icon("back") + '</button><button type="button" class="round round--small" data-play="next" aria-label="Sonraki poz">' + icon("next") + "</button>" +
      (R.held === null ? '<button type="button" class="round round--hold" data-play="hold">Duraklat</button>' : '<button type="button" class="round round--go" data-play="hold">Devam et</button>');
  }
  function show(p) {
    var s = p.s, next = R.plan[p.i * 2 + 2], fig = $("#p-fig");
    $("#dt").textContent = R.day.name + ", " + (p.i + 1) + " / " + R.n;
    $("h1").textContent = EN[s.id][0];
    $("#p-panel").dataset.k = p.k === "hold" ? "work" : "ready";
    // On the way in the figure shows the movement, in the hold it holds too
    fig.innerHTML = p.k === "ready" || s.p.moves ? GymMoves.svg(s.id) : GymMoves.pose(s.id, 1);
    fig.className = s.second ? "is-mirror" : "";
    if (p.k === "ready" || s.p.moves) GymMoves.start(fig);
    $("#p-how").textContent = s.p.h;
    $("#p-next").textContent = next ? "Sırada: " + (next.s.second ? "aynı poz, " + next.s.side.toLocaleLowerCase("tr") : EN[next.s.id][0]) : "Son poz";
    document.querySelectorAll(".weeks span").forEach(function (x, i) { x.className = i < p.i ? "is-past" : i === p.i ? "is-now" : ""; });
  }

  // The card of the running pose, on a sheet. The session waits while it is open.
  function openInfo() {
    var s = phase(now()).s, wait = R.held === null, sheet = $("#sheet");
    if (wait) hold();
    sheet.innerHTML = '<div class="sheet__head"><h2>' + EN[s.id][0] + '</h2><button type="button" class="sheet__close">Kapat</button></div><p class="sheet__easy"><b>Zorlanırsan:</b> ' + s.p.e + "</p>" + YogaInfo.card(s.id) + otherNames(s.p);
    sheet.onclose = function () { if (wait && R && R.held !== null) hold(); };
    sheet.showModal(); sheet.scrollTop = 0;
  }

  function vHist() {
    if (!S.hist.length) return '<p class="card empty"><b>Henüz kayıt yok</b>İlk seansını bitirince burada görünecek.</p>';
    var total = S.hist.reduce(function (a, x) { return a + x.min; }, 0);
    var h = '<dl class="stats"><div><dt><b>Seans</b>bu hafta</dt><dd>' + thisWeek().length + "</dd></div><div><dt><b>Seans</b>toplam</dt><dd>" + S.hist.length + "</dd></div><div><dt><b>Dakika</b>toplam</dt><dd>" + total + '</dd></div></dl><h2 class="section">Seanslar</h2><div class="card">';
    for (var i = S.hist.length - 1; i >= 0; i--) {
      var x = S.hist[i], d = dayOf(x.day);
      h += '<details class="log"><summary data-c="' + d.c + '">' + dayIcon(d) + "<div><b>" + d.name + '</b><span class="soft">' + longDate(date(x.d)) + ", " + x.min + " dk</span></div>" + icon("next") + '</summary><div class="log__body"><button type="button" data-del="' + i + '">Kaydı sil</button></div></details>';
    }
    return h + "</div>";
  }

  function vSet() {
    function btn(id, text, c) { return '<button type="button" class="line line--' + c + '" id="' + id + '">' + text + "</button>"; }
    function toggle(id, text, on) { return '<label class="line"><span>' + text + '</span><input type="checkbox" class="toggle" id="' + id + '"' + (on ? " checked" : "") + "></label>"; }
    return '<div class="settings"><div class="card"><div class="line"><span>Tema</span><div class="switch">' + [["auto", "Otomatik"], ["light", "Açık"], ["dark", "Koyu"]].map(function (t) { return '<button type="button" data-theme-set="' + t[0] + '"' + (theme() === t[0] ? " aria-current" : "") + ">" + t[1] + "</button>"; }).join("") + "</div></div></div>" +
      '<div class="card">' + pickLine("Tutma süresi", 'id="s-level"', [["auto", "Otomatik"]].concat(LEVELS), S.level) + pickLine("Pozlar arası", 'id="s-gap"', [5, 10, 15, 20].map(function (x) { return [x, x + " sn"]; }), S.gap) + "</div>" +
      '<p class="foot">Otomatikte pozlar kısa başlar, her ' + STEP_UP + " seansta bir uzar.</p>" +
      '<div class="card">' + toggle("s-voice", "Sesli anlatım (İngilizce)", S.voice) + toggle("s-sound", "Zil ve geri sayım", S.sound) + "</div>" +
      '<p class="foot">Zil her pozun başında, geri sayım son 3 saniyede çalar. iPhone sessizdeyken zil duyulmayabilir.</p>' +
      '<div class="card">' + btn("s-exp", "Yedek indir", "blue") + btn("s-imp", "Yedek yükle", "blue") + '<input type="file" id="s-file" accept="application/json,.json" hidden></div>' +
      '<p class="foot">Kayıtlar sadece bu tarayıcıda durur. Telefon değiştirirsen ya da tarayıcı verisini silersen gider.</p>' +
      '<div class="card">' + btn("s-reset", "Her şeyi sıfırla", "red") + "</div>" +
      '<p class="foot">Hamilelik, yeni bir sakatlık, bel fıtığı, yüksek tansiyon ya da göz tansiyonu varsa başlamadan önce doktoruna danış.</p></div>';
  }

  function render() {
    document.body.classList.toggle("is-playing", !!R);
    $(".dock").hidden = !!R;
    if (R) { $("#view").innerHTML = vPlay(); vKeys(); R.shown = null; run(); return; }
    $("#dt").textContent = longDate(new Date());
    document.querySelectorAll("nav button").forEach(function (b) { var on = b.dataset.tab === TAB; b.toggleAttribute("aria-current", on); if (on) $("h1").textContent = b.textContent.trim(); });
    $("#view").innerHTML = TAB === "today" ? vToday() : TAB === "hist" ? vHist() : vSet();
    GymMoves.start({ querySelectorAll: function () { return document.querySelectorAll(".pose__body .move"); } });
  }

  // On the phone the share sheet saves the file, elsewhere it is a download
  function backup() {
    var file = new File([JSON.stringify(S, null, 1)], "yoga-yedek-" + today() + ".json", { type: "application/json" });
    function download() { var a = document.createElement("a"); a.href = URL.createObjectURL(file); a.download = file.name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000); }
    if (matchMedia("(pointer: coarse)").matches && navigator.canShare && navigator.canShare({ files: [file] })) navigator.share({ files: [file] }).catch(function (e) { if (e.name !== "AbortError") download(); });
    else download();
  }

  /* ---------- Events ---------- */
  $("nav").addEventListener("click", function (e) { var b = e.target.closest("button"); if (!b) return; TAB = b.dataset.tab; render(); scrollTo(0, 0); });

  // Close with the button or by tapping outside the sheet
  $("#sheet").addEventListener("click", function (e) { if (e.target === this || e.target.closest(".sheet__close")) this.close(); });

  $("#view").addEventListener("change", function (e) {
    var t = e.target;
    if (t.id === "s-level") S.level = t.value;
    else if (t.id === "s-gap") S.gap = +t.value;
    else if (t.id === "s-voice") S.voice = t.checked;
    else if (t.id === "s-sound") S.sound = t.checked;
    else if (t.id === "s-file" && t.files[0]) {
      t.files[0].text().then(function (text) {
        var o = null;
        try { o = JSON.parse(text); } catch (x) {}
        if (!valid(o)) { toast("Geçersiz dosya"); return; }
        S = Object.assign(fresh(), o); save(); render(); toast("Yedek yüklendi");
      });
      return;
    } else return;
    save();
  });

  $("#view").addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (!b) return;
    if (b.dataset.day) { CUR = b.dataset.day; render(); }
    else if (b.id === "go") start(CUR || nextDay());
    else if (b.dataset.play === "hold") hold();
    else if (b.dataset.play === "back") jump(-1);
    else if (b.dataset.play === "next") jump(1);
    else if (b.dataset.play === "info") openInfo();
    else if (b.dataset.play === "stop") {
      if (R.held === null) hold();
      if (confirm(R.spent >= KEEP ? "Seans bitirilip kaydedilsin mi?" : "Seans bitirilsin mi? 5 dakikadan kısa olduğu için kaydedilmez.")) finish();
    }
    else if (b.dataset.themeSet) { setTheme(b.dataset.themeSet); render(); }
    else if (b.dataset.del) { if (confirm("Bu kayıt silinsin mi?")) { S.hist.splice(+b.dataset.del, 1); save(); render(); } }
    else if (b.id === "s-exp") backup();
    else if (b.id === "s-imp") $("#s-file").click();
    else if (b.id === "s-reset") { if (confirm("Bütün kayıtlar ve ayarlar silinecek. Emin misin?")) { S = fresh(); CUR = null; save(); render(); } }
  });

  render();
  // Ask the browser not to clear the log when it is short on space
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(function () {});
})();
