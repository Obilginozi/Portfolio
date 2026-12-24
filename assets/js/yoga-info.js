/*
 * What /yoga/ teaches: the muscles of every pose on a small body map, what the
 * pose is good for, the usual mistake, a researched guide to flexibility with
 * its sources, and a few short tips. Plain Turkish.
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
    duzbebek: { s: ["ic", "ark", "baldir"], w: [], y: "İç ve arka uyluğu, sırtına yük bindirmeden aynı anda uzatır.", m: "Bacakları çekip kuyruk sokumunu havaya kaldırmak. Belin yerde kalsın, bacakların gerekirse bükülsün." },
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

  /* ---------- Flexibility guide ---------- */
  // The drawings carry real numbers; the text of each card says where from.
  function text(x, y, s, more) { return '<text x="' + x + '" y="' + y + '"' + (more || "") + ">" + s + "</text>"; }
  function art(label, body) { return '<svg class="art" viewBox="0 0 320 150" role="img" aria-label="' + label + '">' + body + "</svg>"; }
  function bar(y, name, w, note) {
    return text(0, y, name) + text(320, y, note, ' text-anchor="end" class="art__soft"') + '<rect class="art__dim" x="0" y="' + (y + 9) + '" width="320" height="12" rx="6"/>' + (w ? '<rect x="0" y="' + (y + 9) + '" width="' + w + '" height="12" rx="6"/>' : "");
  }
  // Effect sizes 0.74 and 0.37 on a scale that ends at 1
  var ART_GAIN = art("Gerilmeye dayanma orta düzeyde artar, kas sertliği biraz azalır, lif boyu belirgin değişmez", bar(16, "Gerilmeye dayanma", 237, "belirgin artış") + bar(68, "Kas sertliği", 118, "biraz azalma") + bar(120, "Kas lifinin boyu", 0, "belirgin değişim yok"));
  var ART_DOSE = art("Her kas grubu için haftada toplam 10 dakika", text(0, 58, "10", ' class="art__big"') + text(82, 34, "dakika") + text(82, 56, "her kas grubu, haftada", ' class="art__soft"') +
    [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(function (i) { return '<rect x="' + i * 32.4 + '" y="84" width="28" height="42" rx="8"/>'; }).join(""));
  // Gain against the start: 0.93 after the programme, 0.55 after the break
  var ART_KEEP = art("Esneklik program sonunda en yüksekte, 2-6 hafta aradan sonra biraz düşer ama başlangıcın üstünde kalır",
    '<path class="art__rule" d="M0 118H320"/><path class="art__line" d="M24 118C80 118 100 28 160 28C210 28 240 65 296 65"/><circle cx="24" cy="118" r="8"/><circle cx="160" cy="28" r="8"/><circle cx="296" cy="65" r="8"/>' +
    text(0, 144, "Başlangıç") + text(160, 144, "Program sonu", ' text-anchor="middle"') + text(320, 144, "2-6 hafta ara", ' text-anchor="end"'));
  function week(y, name, on) {
    return text(0, y + 14, name) + [0, 1, 2, 3, 4, 5, 6].map(function (i) { return '<rect' + (on.indexOf(i) < 0 ? ' class="art__dim"' : "") + ' x="' + (94 + i * 32.6) + '" y="' + y + '" width="26" height="20" rx="7"/>'; }).join("");
  }
  var ART_WEEK = art("Örnek hafta: 3 gün yoga, 5 gün yürüyüş, 2 gün güç", ["P", "S", "Ç", "P", "C", "C", "P"].map(function (d, i) { return text(107 + i * 32.6, 18, d, ' text-anchor="middle" class="art__soft"'); }).join("") + week(34, "Yoga", [0, 2, 4]) + week(74, "Yürüyüş", [0, 1, 3, 5, 6]) + week(114, "Güç", [1, 5]));

  // c: colour, t: title, lead, art, body: [heading, text], sure: how certain, src: [name, link]
  var GUIDE = [
    { c: "ok", t: "Esneklik nasıl kazanılır?", lead: "Önce kasın uzamaz, gerilmeye alışırsın.", art: ART_GAIN, body: [
      ["Bedende ne değişiyor?", "Haftalarca esneyen kişiler daha güçlü bir gerilmeye dayanabiliyor. Kasları da biraz yumuşuyor. Kas liflerinin boyunda ise belirgin bir değişim ölçülmemiş."],
      ["Ne zaman fark edersin?", "Yeni başlayanlarla yapılan yoga çalışmalarında ölçülebilir fark 6-10 haftada görülmüş. Seans biter bitmez hissettiğin açıklığın bir kısmı geçicidir, kalıcı olan haftalar içinde birikir."],
      ["Sen ne yapmalısın?", "Her seansta rekor deneme. Rahat nefes alabildiğin yerde kal ve haftaları kaçırmamaya çalış."]
    ], sure: "65 çalışmanın ortak sonucu. Katılanların çoğu genç ve erkekti.", src: [["Ingram ve ark. 2025, Sports Medicine", "https://pubmed.ncbi.nlm.nih.gov/40180774/"], ["Yeni başlayanlarda hatha yoga çalışması", "https://pmc.ncbi.nlm.nih.gov/articles/PMC8023443/"]] },
    { c: "run", t: "Nasıl artırılır?", lead: "Belirleyici olan toplam süre, zorlamak değil.", art: ART_DOSE, body: [
      ["Ne kadar esnemeli?", "Kazanç, bir kas grubu haftada toplam 10 dakika kadar esnediğinde en yüksek düzeye çıkıyor. Daha fazlası ek esneklik getirmemiş."],
      ["Ne o kadar önemli değil?", "Süreyi kaç güne böldüğün, ne kadar sert esnediğin, yaşın ve cinsiyetin sonucu belirgin değiştirmemiş. Başta daha az esnek olanlar ise daha çok ilerlemiş."],
      ["Bu programda", "Üç günü tam yaparsan bacak arkan haftada yaklaşık 6 dakika esner. Tutuşlar uzadıkça bu 9 dakikaya çıkar."],
      ["Güç çalışması da sayılır", "Ağırlıkla yapılan güç çalışması, hareket açıklığını esneme kadar artırmış. Sadece vücut ağırlığıyla yapılanlarda bu etki görülmemiş."]
    ], sure: "189 çalışma ve 6.654 yetişkin. 10 dakika bir ortalamadır, sende biraz farklı olabilir.", src: [["Ingram ve ark. 2025, esneme dozu", "https://pubmed.ncbi.nlm.nih.gov/39614059/"], ["Alizadeh ve ark. 2023, güç çalışması", "https://pubmed.ncbi.nlm.nih.gov/36622555/"]] },
    { c: "bacak", t: "Nasıl korunur?", lead: "Ara verince hepsi gitmez, ama azalır.", art: ART_KEEP, body: [
      ["Ara verince ne olur?", "Esnemeyi 2-6 hafta bırakanlar kazandıklarının bir kısmını kaybetmiş, yine de başladıkları yerin üstünde kalmış. Bu arada hareketli olanlar kazandıklarını korumuş."],
      ["Korumak daha az emek ister", "Okul çocuklarında, haftada iki kez yalnızca 1 dakika esnemek bacak arkasındaki kazancı 11 hafta korumaya yetmiş. Yetişkinler için kesin bir süre henüz bilinmiyor."],
      ["Yoğun haftalarda", "Programı bırakmak yerine iki kısa seans yap. Uzun bir aradan sonra bir seviye kısa tutuşla dön."]
    ], sure: "Ara verme üzerine 13 çalışma var, araştırmacılar bu kısmın kanıtını düşük güvenilirlikte buluyor.", src: [["Konrad ve ark. 2025, ara vermenin etkisi", "https://pmc.ncbi.nlm.nih.gov/articles/PMC12638565/"], ["Mayorga-Vega ve ark. 2016, koruma programı", "https://pubmed.ncbi.nlm.nih.gov/26957928/"]] },
    { c: "pump", t: "Uzun vadede formda kalmak", lead: "Esneklik, hareket ve güç birlikte yürür.", art: ART_WEEK, body: [
      ["Haftalık hedef", "Dünya Sağlık Örgütü yetişkinlere haftada en az 150 dakika orta tempolu hareket ve en az 2 gün kas güçlendirme öneriyor."],
      ["Yoga bunun neresinde?", "Buradaki seanslar sakin ve ağırlıklı olarak esneme. Yanına konuşabildiğin ama şarkı söyleyemediğin tempoda yürüyüş ve iki gün güç çalışması ekle."],
      ["Yaş ilerledikçe", "55-86 yaş arasındaki 436 kişide, her 10 yaş için kalça bükülmesi 6-7 derece daha azmış. Omuz ve kalçayı düzenli hareket ettirmek bu yüzden önemli."],
      ["Örnek hafta", "Pazartesi, çarşamba ve cuma yoga. Beş gün yarım saat yürüyüş. Salı ve cumartesi çömelme, şınav ya da ağırlık."]
    ], sure: "Haftalık hedef resmî bir öneridir. Örnek hafta ona göre hazırlanmış bir fikirdir, sana uyana çevir.", src: [["Dünya Sağlık Örgütü 2020 kılavuzu", "https://pmc.ncbi.nlm.nih.gov/articles/PMC7719906/"], ["Stathokostas ve ark. 2013, yaş ve esneklik", "https://pmc.ncbi.nlm.nih.gov/articles/PMC3703899/"]] }
  ];

  // Short tips: colour, title, the pose that shows it, text
  var TIPS = [
    ["run", "Doğru esneme nasıl hissedilir?", "oturone", "Kasın ortasında, 10 üzerinden 4-6 şiddetinde bir çekme ara. Eklemde batma, sinir gibi yanma ya da uyuşma varsa pozu küçült."],
    ["pump", "Nefes neden önemli?", "nefes", "Nefesini tutuyorsan fazla zorluyorsun demektir. Nefes verirken kasların gevşemesi kolaylaşır, pozu o anda biraz derinleştir."],
    ["ok", "Kalçadan katlanmak ne demek?", "onegil", "Öne eğilirken bel değil, uyluğun gövdeyle birleştiği yer bükülür. Göbeğini uyluğuna yaklaştırdığını düşün. Dizleri bükmek bunu kolaylaştırır."],
    ["bacak", "Esneyen ve çalışan kas farkı", "kopru", "Bir taraf uzarken karşı taraf çoğu zaman çalışır. Örneğin köprüde kalçan çalışır, kalça önün uzar. İyi esneklik ikisini de ister."],
    ["run", "Sağ ve sol neden farklı?", "yarimspagat", "Neredeyse herkesin bir tarafı daha esnektir. İki tarafı aynı derinliğe zorlama, aynı süre kal yeter."]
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
  // "Kalça önü (iliopsoas)" becomes a chip with the everyday name first
  function chips(list, cls, title) {
    if (!list.length) return "";
    return '<div class="muscles ' + cls + '"><h3>' + title + "</h3><ul>" + list.map(function (a) {
      var n = AREAS[a].n.split(" (");
      return "<li>" + n[0].charAt(0).toLocaleUpperCase("tr") + n[0].slice(1) + (n[1] ? " <small>" + n[1].replace(")", "") + "</small>" : "") + "</li>";
    }).join("") + "</ul></div>";
  }
  function muscles(id) {
    var x = INFO[id];
    return x.s.length || x.w.length ? map(id) + '<div class="muscles__list">' + chips(x.s, "muscles--s", "Esneyen") + chips(x.w, "muscles--w", "Çalışan") + "</div>" : "";
  }

  window.YogaInfo = { ids: Object.keys(INFO), info: INFO, muscles: muscles, guide: GUIDE, tips: TIPS };
})();
