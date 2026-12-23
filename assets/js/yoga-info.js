/*
 * What /yoga/ teaches: the muscles of every pose on a small body map, what the
 * pose is good for, the usual mistake, and a few general cards. Plain Turkish.
 */
(function () {
  "use strict";

  // Muscle areas: name, and the shape on the front (f) or back (b) of the body.
  // Shapes are the right half; the left half is mirrored.
  function oval(x, y, rx, ry) { return '<ellipse cx="' + x + '" cy="' + y + '" rx="' + rx + '" ry="' + ry + '"/>'; }
  var AREAS = {
    omuz: { n: "omuz (deltoid)", f: oval(66, 31, 4.6, 5.4), b: oval(66, 31, 4.6, 5.4) },
    gogus: { n: "göğüs (pektoral)", f: oval(56.3, 34, 5.6, 4.6) },
    karin: { n: "karın", f: '<rect x="50" y="41" width="5" height="19" rx="2"/><rect x="50" y="41" width="2" height="19"/>' },
    yan: { n: "yan karın (oblik)", f: oval(58.6, 50, 2.5, 8) },
    kalcaon: { n: "kalça önü (iliopsoas)", f: oval(55.6, 64.5, 4.4, 3.6) },
    onuyluk: { n: "ön uyluk (kuadriseps)", f: oval(58.8, 81, 4, 10.5) },
    ic: { n: "iç uyluk (addüktör)", f: oval(53, 79, 1.9, 9) },
    kol: { n: "arka kol (triseps)", b: oval(69.6, 43, 2.8, 6.5) },
    sirt: { n: "üst sırt (trapez, romboid)", b: '<path d="M50 23L61 29.500Q58 38 50 44Z"/>' },
    kanat: { n: "kanat (latissimus)", b: oval(58, 44, 3.6, 7) },
    bel: { n: "omurga boyu kaslar (erektor spina)", b: oval(52.6, 52.5, 1.9, 8) },
    kalca: { n: "kalça (gluteus)", b: oval(55.8, 66, 5.4, 5.2) },
    ark: { n: "arka uyluk (hamstring)", b: oval(57.4, 83, 4.4, 9.5) },
    baldir: { n: "baldır", b: oval(58, 105, 3.4, 8) }
  };

  // s: areas that stretch, w: areas that work, y: what it is good for, m: the usual mistake
  var INFO = {
    nefes: { s: ["ic"], w: ["bel"], y: "Diyafram, yani ana nefes kasın rahat çalışır. Uzun nefes vermek bedeni sakinleştirir.", m: "Omuzları kaldırarak nefes almak. Karnın ve kaburgaların genişlesin." },
    kedi: { s: ["bel", "sirt"], w: ["karin"], y: "Omurganın her bölümünü sırayla hareket ettirir, iyi bir ısınmadır.", m: "Sadece belden hareket etmek. Kuyruk sokumundan boynuna kadar dalga gibi ilerle." },
    cocuk: { s: ["bel", "kanat", "kalca"], w: [], y: "Sırtı ve kalçayı yumuşakça uzatır. Yorulduğunda her an dönebileceğin dinlenme pozudur.", m: "Omuzları kulaklara çekmek. Kollarını bırak, boynun uzun kalsın." },
    kopek: { s: ["ark", "baldir", "kanat"], w: ["omuz", "kol", "onuyluk"], y: "Bacak arkasını uzatırken kolları ve omuzları güçlendirir.", m: "Topukları yere değdirmek için sırtı yuvarlamak. Önce sırtın uzun olsun, dizler bükülebilir." },
    onegil: { s: ["ark", "baldir", "bel"], w: [], y: "Bacak arkasının tamamını uzatır, boynun yükünü alır.", m: "Dizleri kilitleyip belden bükülmek. Hareket kalça ekleminden başlar." },
    alcak: { s: ["kalcaon", "onuyluk"], w: ["kalca"], y: "Çok oturunca kısa pozisyonda kalan kalça önünü açar. Esnemeyi arkadaki bacağında hissedersin.", m: "Beli çukurlaştırmak. Arka kalçanı hafif sık, kaburgalarını topla." },
    yarimspagat: { s: ["ark", "baldir"], w: [], y: "Bacak arkasını tek tek çalıştırır, sağ ve sol arasındaki farkı görürsün.", m: "Kalçayı geriye kaçırmak. Kalçan arka dizinin üstünde kalsın." },
    kobra: { s: ["karin", "gogus"], w: ["bel", "kalca"], y: "Sırtı güçlendirir, gün boyu öne kapanan göğsü açar.", m: "Kollarla itip beli sıkıştırmak. Ellerinin yükü çok az olsun." },
    sfenks: { s: ["karin"], w: ["bel", "sirt"], y: "Kobranın yumuşak hâlidir, geriye eğilmeye alıştırır.", m: "Omuzların arasına çökmek. Dirseklerinle yeri it." },
    basdiz: { s: ["ark", "bel", "ic"], w: [], y: "Uzun bacağın arkasını ve sırtın yanını birlikte uzatır.", m: "Başı dize yetiştirmeye çalışmak. Göğsün öne gitsin, baş en son iner." },
    oturone: { s: ["ark", "baldir", "bel"], w: [], y: "Bütün arka hattı, topuktan sırta kadar uzatır.", m: "Ayakları çekiştirip sırtı kamburlaştırmak. Dizleri bükmek daha doğru bir esneme verir." },
    burgu: { s: ["yan", "kalca", "gogus", "bel"], w: [], y: "Omurgayı yerçekimiyle, zorlamadan döndürür.", m: "Dizleri yere bastırmak. Omzun kalkıyorsa daha az dön." },
    yavru: { s: ["kanat", "omuz", "gogus"], w: [], y: "Omuzların baş üstüne açılmasını kolaylaştırır.", m: "Bele çökmek. Karnını hafif topla, esneme koltuk altında olsun." },
    savasci: { s: ["ic", "gogus"], w: ["onuyluk", "kalca", "omuz"], y: "Bacak gücü ve dayanıklılık kazandırır, kalçayı yana açar.", m: "Bükülü dizin içe düşmesi. Dizin ayak parmaklarınla aynı yöne baksın." },
    kelebek: { s: ["ic"], w: ["bel"], y: "İç uyluğu ve kasıkları açar, bağdaş kurmayı kolaylaştırır.", m: "Dizleri zıplatmak ya da elle bastırmak. Ağırlıkları yeter." },
    genis: { s: ["ic", "ark"], w: ["bel"], y: "İç ve arka uyluğu aynı anda uzatır.", m: "Dizlerin öne devrilmesi. Diz kapakların tavana baksın." },
    dortsekil: { s: ["kalca"], w: [], y: "Kalçanın derinindeki döndürücü kaslara, örneğin piriformise ulaşır. Dizi güvercin pozundan daha az yorar.", m: "Üstteki ayağı gevşek bırakmak. Ayak bileğini hafif bük, dizin korunsun." },
    kopru: { s: ["kalcaon", "gogus"], w: ["kalca", "ark", "bel"], y: "Kalçayı güçlendirirken kalça önünü açar. Uzun oturmanın iyi bir karşılığıdır.", m: "Dizlerin yana açılması. Dizlerin kalça genişliğinde kalsın." },
    bebek: { s: ["ic", "kalca", "bel"], w: [], y: "Kalçayı ve beli yerde, yük bindirmeden gevşetir.", m: "Kuyruk sokumunu havaya kaldırmak. Belin yere yayılsın." },
    yanesneme: { s: ["yan", "kanat"], w: [], y: "Kaburga aralarını açar, nefesin yanlara genişlemesine yardım eder.", m: "Öne kapanmak. Göğsün karşıya baksın, iki kalçan yerde kalsın." },
    iplik: { s: ["sirt", "omuz"], w: [], y: "Kürek kemiklerinin arasını ve omuz arkasını gevşetir.", m: "Ağırlığı boyna vermek. Yük omzunda olsun." },
    dag: { s: ["kanat"], w: ["onuyluk", "kalca", "bel"], y: "Bütün ayakta pozların temeli. Dengeli ve uzun durmayı öğretir.", m: "Dizleri kilitlemek ve beli çukurlaştırmak." },
    agac: { s: ["ic"], w: ["kalca", "baldir", "karin"], y: "Dengeyi ve ayak bileği kontrolünü geliştirir. Sallanmak normaldir, kaslar böyle öğrenir.", m: "Ayağı dizin yanına bastırmak. Tabanın dizin altında ya da üstünde olsun." },
    ucgen: { s: ["ark", "ic", "yan"], w: ["onuyluk", "kalca"], y: "Bacakları ve gövdenin yanını birlikte uzatır.", m: "Ele yetişmek için gövdeyi öne düşürmek. Elin daha yukarıda dursun." },
    otburgu: { s: ["yan", "sirt"], w: ["bel"], y: "Sırtın üst kısmının dönme hareketini artırır.", m: "Elle çekerek dönmek. Önce uza, sonra dön." },
    dizgogus: { s: ["kalca", "bel"], w: [], y: "Bel ve kalçayı en yumuşak yoldan gevşetir.", m: "Omuzları yerden kaldırmak. Başın ve omuzların yerde kalsın." },
    duvar: { s: ["ark"], w: [], y: "Bacakları dinlendirir, bedeni yavaşlatır.", m: "Dizleri zorla düz tutmak. Hafif bükülü kalabilir." },
    savasana: { s: [], w: [], y: "Hiçbir kas çalışmaz. Beden gevşer, nefes ve nabız yavaşlar. Seansın bir parçası, atlama.", m: "Hemen kalkmak. Önce yana dön, sonra ellerinle destek alıp otur." }
  };

  // General cards: title, text
  var LEARN = [
    ["Esneklik nasıl artar?", "İlk haftalardaki ilerlemenin çoğu, sinir sisteminin gerilmeye alışmasından gelir. Bu yüzden sık ve yumuşak esnemek, arada bir zorlamaktan daha çok işe yarar."],
    ["Doğru esneme nasıl hissedilir?", "Kasın ortasında, 10 üzerinden 4-6 şiddetinde bir çekme ara. Eklemde batma, sinir gibi yanma ya da uyuşma varsa pozu küçült."],
    ["Nefes neden önemli?", "Nefesini tutuyorsan fazla zorluyorsun demektir. Nefes verirken kasların gevşemesi kolaylaşır, pozu o anda biraz derinleştir."],
    ["Kalçadan katlanmak ne demek?", "Öne eğilirken bel değil, uyluğun gövdeyle birleştiği yer bükülür. Göbeğini uyluğuna yaklaştırdığını düşün. Dizleri bükmek bunu kolaylaştırır."],
    ["Esneyen ve çalışan kas farkı", "Bir taraf uzarken karşı taraf çoğu zaman çalışır. Örneğin köprüde kalçan çalışır, kalça önün uzar. İyi esneklik ikisini de ister."],
    ["Sağ ve sol neden farklı?", "Neredeyse herkesin bir tarafı daha esnektir. İki tarafı aynı derinliğe zorlama, aynı süre kal yeter."]
  ];

  // Front and back of the body; stretching and working areas in two colours
  function map(id) {
    var x = INFO[id], base = '<circle cx="50" cy="11" r="7.500"/><path d="M37 28Q50 21 63 28L60 48L61 64Q50 69 39 64L40 48Z"/><path class="bm-arm" d="M66 31L70 47L73 63M34 31L30 47L27 63"/><path class="bm-leg" d="M56 68L58 92L58 118M44 68L42 92L42 118"/>';
    function side(k, dx) {
      function shapes(list, cls) { return list.map(function (a) { var p = AREAS[a][k]; return p ? '<g class="' + cls + '">' + p + '<g transform="matrix(-1 0 0 1 100 0)">' + p + "</g></g>" : ""; }).join(""); }
      return '<g transform="translate(' + dx + ' 0)"><g class="bm-base">' + base + "</g>" + shapes(x.s, "bm-s") + shapes(x.w, "bm-w") + '<text x="50" y="137">' + (k === "f" ? "Ön" : "Arka") + "</text></g>";
    }
    return '<svg class="bodymap" viewBox="20 0 132 140" aria-hidden="true">' + side("f", 0) + side("b", 72) + "</svg>";
  }
  function names(list) { var t = list.map(function (a) { return AREAS[a].n; }).join(", "); return t.charAt(0).toLocaleUpperCase("tr") + t.slice(1); }

  function card(id) {
    var x = INFO[id];
    return '<div class="info"><div class="info__top">' + map(id) + "<div>" +
      (x.s.length ? '<p class="info__s"><b>Esneyen</b>' + names(x.s) + "</p>" : "") +
      (x.w.length ? '<p class="info__w"><b>Çalışan</b>' + names(x.w) + "</p>" : "") +
      (x.s.length || x.w.length ? "" : "<p><b>Kaslar</b>Hepsi dinleniyor</p>") +
      "</div></div><p><b>Neye yarar?</b>" + x.y + "</p><p><b>Sık yapılan hata</b>" + x.m + "</p></div>";
  }

  window.YogaInfo = { card: card, learn: LEARN, ids: Object.keys(INFO) };
})();
