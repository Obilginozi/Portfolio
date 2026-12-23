/*
 * Gym page (/gym/): workout program, set log and rest timer.
 *
 * There is no server. Everything lives in this browser's localStorage under
 * "gym.v1"; Ayarlar can save it to a file and load it back. To change the
 * program, edit DAYS: s = sets, r = reps, rest = seconds, iso = gets an extra
 * set in weeks 3-4, u = units of the two fields, h = form tip, q = YouTube
 * search. Keep an exercise's id, or its history is no longer found.
 */
(function () {
"use strict";

/* ---------- Program ---------- */
const DAYS=[
{id:'gs',name:'Göğüs & Sırt',warm:'5 dk SkiErg. İlk iki harekete 1–2 hafif ısınma seti.',ex:[
 {id:'gs1',n:'Incline dumbbell press',s:4,r:'6–8',rest:150,h:'Sehpa 30–45°. Kürek kemiklerini geriye-aşağı sabitle, dirsekler gövdeye ~45°. Dumbbell\'ları üst göğse indir, altta göğüste esnemeyi hisset.',q:'incline dumbbell press form'},
 {id:'gs2',n:'Ağırlıklı barfiks',s:4,r:'5–8',rest:150,u:['+kg','tkr'],h:'Dumbbell\'ı ayak bileklerinle sıkıştır. Önce kürekleri aşağı çek, sonra göğsü bara götür. Altta tam asıl, sallanma yok.',q:'weighted pull up dumbbell between feet'},
 {id:'gs3',n:'Düz sehpa dumbbell press',s:3,r:'8–10',rest:120,h:'Ayaklar yerde sabit, hafif bel kavisi. Dumbbell\'ları göğüs hizasına indir, yukarıda hafif birbirine yaklaştır ama çarpıştırma.',q:'flat dumbbell bench press form'},
 {id:'gs4',n:'Tek kol dumbbell row',s:3,r:'8–10',rest:90,h:'Diz ve el sehpada, sırt düz. Dumbbell\'ı kalçana doğru yay çizerek çek, dirsek yukarı değil geriye gitsin. Altta omuz öne uzasın.',q:'single arm dumbbell row form'},
 {id:'gs5',n:'Kablo fly (aşağıdan yukarı)',s:3,r:'12–15',rest:60,iso:1,h:'Makaralar en altta. Dirsekler hafif bükük ve sabit, elleri göğüs hizasında birleştir. Üst göğsü sık.',q:'low to high cable fly'},
 {id:'gs6',n:'Diz üstü tek kol kablo pulldown',s:3,r:'10–12',rest:75,iso:1,h:'Makara en üstte, tek diz yerde. Dirseği kalçana doğru çek, gövde dönmesin. Üstte lat\'ın tam uzasın.',q:'half kneeling single arm cable pulldown'},
 {id:'gs7',n:'Rope straight-arm pulldown',s:2,r:'15',rest:60,iso:1,h:'Kollar neredeyse düz, kalçadan hafif öne eğil. İpi uyluklara kadar indir; tricepsle değil lat\'larla çek.',q:'rope straight arm pulldown'}
]},
{id:'bacak',name:'Bacak & Karın',warm:'5 dk kürek. Bulgarian\'dan önce hafif kiloyla 1–2 ısınma seti.',ex:[
 {id:'b1',n:'Bulgarian split squat',s:4,r:'6–8',rest:150,h:'Arka ayak sehpada, ön ayak ~1 büyük adım önde. Gövde hafif öne = kalça, dik = quad. Arka diz yere yaklaşana kadar in.',q:'bulgarian split squat dumbbell form'},
 {id:'b2',n:'Dumbbell RDL',s:4,r:'6–8',rest:150,h:'Dizler hafif bükük ve sabit. Kalçayı geriye it, dumbbell\'lar bacağa sürtünerek insin. Hamstring gerilince dur, sırt hep nötr.',q:'dumbbell romanian deadlift form'},
 {id:'b3',n:'Topuk yüksek goblet squat',s:3,r:'10–12',rest:90,h:'Topukların altına 2.5–5 kg plaka. Dumbbell göğüste dikey. Dik gövdeyle en derine in; dizler öne gidebilir.',q:'heels elevated goblet squat'},
 {id:'b4',n:'Dumbbell hip thrust',s:3,r:'10–12',rest:90,h:'Kürek kemiğinin alt ucu sehpada, dumbbell kalça kemiğinde (altına havlu). Çene göğüste, üstte 1 sn kalçayı sık, bel çukurlaşmasın.',q:'dumbbell hip thrust bench'},
 {id:'b5',n:'Step-up',s:2,r:'10',rest:75,h:'Tüm ayak tabanı sehpada. Sadece öndeki bacakla it, arka ayakla zıplama. İnişi kontrollü yap.',q:'dumbbell step up form'},
 {id:'b6',n:'Tek bacak calf raise',s:4,r:'10–15',rest:60,iso:1,h:'Plaka ya da basamak kenarında tek ayak. Altta 2 sn tam esnet, üstte 1 sn sık. Sekme yok.',q:'single leg dumbbell calf raise'},
 {id:'b7',n:'Asılı leg raise',s:3,r:'12',rest:60,iso:1,u:['+kg','tkr'],h:'Sallanmadan asıl. Sadece bacakları kaldırma; pelvisi yukarı kıvır. Yavaş indir.',q:'hanging leg raise form'},
 {id:'b8',n:'Kablo crunch',s:3,r:'15',rest:60,iso:1,h:'İp üst makarada, diz çök. Kalça sabit, kaburgaları pelvise doğru kıvır. Kollarla çekme.',q:'cable crunch form'}
]},
{id:'ok',name:'Omuz & Kol',warm:'5 dk SkiErg + 2 hafif face pull seti. Press\'e 2 ısınma seti.',ex:[
 {id:'o1',n:'Oturarak dumbbell press',s:4,r:'5–7',rest:150,note:'Son set rest-pause: tükenince 15 sn nefes, tekrar tüken.',h:'Sehpa ~80°. Dumbbell\'lar kulak hizasına insin, önkollar dik. Üstte kilitlemeden dur, bel sehpadan kalkmasın.',q:'seated dumbbell shoulder press form'},
 {id:'o2',n:'Yaslanarak tek kol lateral',s:4,r:'8–10',rest:90,iso:1,note:'Setin sonunda alt yarıda partial tekrarlar.',h:'Bir elle direğe tutun, gövdeyi yana yatır. Dirsek hafif bükük ve elden önde. Omuz hizasına kadar; trapez çalışmasın.',q:'leaning single arm lateral raise'},
 {id:'o3',n:'Incline rear delt raise',s:3,r:'10–12',rest:75,iso:1,h:'Göğüs ~30° incline sehpada. Kollar hafif bükük, yanlara aç. Kürekleri sıkıştırma; arka omuzla kaldır.',q:'chest supported rear delt raise dumbbell'},
 {id:'o4',n:'Incline dumbbell curl',s:4,r:'6–8',rest:90,iso:1,note:'İniş 3 sn.',h:'Sehpa 45–60°, kollar gövdenin arkasında sarkık. Dirsek sabit, avuç yukarı döner. Altta tam uzat.',q:'incline dumbbell curl form'},
 {id:'o5',n:'Dumbbell skull crusher',s:4,r:'6–8',rest:90,iso:1,h:'Düz sehpada. Dumbbell\'ları alına değil başın arkasına indir. Üst kol hafif geriye eğik ve sabit.',q:'dumbbell skull crusher form'},
 {id:'o6',n:'Bayesian kablo curl',s:3,r:'8–10',rest:75,iso:1,h:'Makara en altta, sırtın makaraya dönük, bir adım öne. Kol gövdenin arkasından başlar; dirsek sabit kalsın.',q:'bayesian cable curl'},
 {id:'o7',n:'Overhead rope extension',s:3,r:'8–10',rest:75,iso:1,h:'Makaraya arkanı dön, hafif öne eğil. Dirsekler kulak yanında sabit; ipi ileri uzat, en uzamış noktada 2 sn esnet.',q:'overhead cable rope tricep extension'},
 {id:'o8',n:'Face pull',s:2,r:'15',rest:60,iso:1,h:'İp göz hizasında. Elleri kulaklara doğru çek, sonda başparmaklar geriye dönsün. 1 sn tut.',q:'face pull rope form'}
]},
{id:'pump',name:'Tüm vücut pump',opt:1,warm:'5 dk kürek. Hafif, temposu yüksek bir gün.',ex:[
 {id:'p1',n:'Barfiks',s:3,r:'MAX',rest:90,u:['+kg','tkr'],h:'Tam aralık: altta tam asıl, üstte göğüs bara. Tükenmeye 1 tekrar kala dur.',q:'pull up form'},
 {id:'p2',n:'Incline dumbbell press',s:3,r:'10–12',rest:75,h:'Ağır günden daha hafif, akıcı tempo. Altta esnemeyi hisset.',q:'incline dumbbell press form'},
 {id:'p3',n:'Goblet squat',s:3,r:'12–15',rest:75,h:'Dumbbell göğüste, dik gövde, derin in.',q:'goblet squat form'},
 {id:'p4',n:'Kablo lateral (myo-reps)',s:2,r:'15–20+',rest:60,iso:1,note:'Aktivasyon 15–20, sonra 5 nefes / 3–5 tekrarlık mini setler ×4.',h:'Makara en altta, kablo vücudun önünden geçsin. Dirsek önde, omuz hizasına kadar.',q:'single arm cable lateral raise'},
 {id:'p5',n:'Superset: kablo curl + rope pushdown',s:3,r:'12–15',rest:60,iso:1,u:['kg','tkr'],h:'Curl\'ün hemen ardından dinlenmeden pushdown. İkisinde de dirsekler gövdeye yapışık.',q:'cable curl rope pushdown superset'},
 {id:'p6',n:'SkiErg finisher',s:6,r:'20 sn',rest:40,u:['kal','sn'],note:'20 sn sprint / 40 sn dinlenme.',h:'Kollarla değil kalçayla vur: eller aşağı inerken kalçadan menteşelen. Damper 5–7.',q:'concept2 skierg technique'}
]}
];
const EX={};DAYS.forEach(d=>d.ex.forEach(e=>EX[e.id]=e));
const BLOCK={
 1:'Ağır hareketlerde 1–2 tekrar yedekte bitir.',
 2:'Ağır hareketlerde 1–2 tekrar yedekte bitir.',
 3:'1 tekrar yedek. İzolasyon hareketlerine +1 set eklendi.',
 4:'1 tekrar yedek. İzolasyon hareketlerine +1 set eklendi.',
 5:'Zirve haftası: tükenene kadar, drop set / rest-pause serbest.',
 6:'Deload: setler yarıya indi, 3 tekrar yedekte bitir.'
};

/* ---------- Storage ---------- */
const KEY='gym.v1';
const pad=n=>String(n).padStart(2,'0');
const today=()=>{const d=new Date();return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())};
function fresh(){return{v:1,last:null,lastDate:null,inc4:true,block:today(),hist:[],draft:null,cur:null}}
function load(){try{const s=JSON.parse(localStorage.getItem(KEY));if(s&&s.v===1)return Object.assign(fresh(),s)}catch(e){}return fresh()}
let S=load();
function save(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){toast('Kaydedilemedi')}}

/* ---------- Helpers ---------- */
const $=s=>document.querySelector(s);
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const day=id=>DAYS.find(d=>d.id===id)||DAYS[0];
const order=()=>S.inc4?['gs','bacak','ok','pump']:['gs','bacak','ok'];
function nextDay(){if(!S.last)return'gs';const o=order(),i=o.indexOf(S.last);return i<0?'gs':o[(i+1)%o.length]}
const curDay=()=>(S.draft&&S.draft.day)||S.cur||nextDay();
const dayDiff=(a,b)=>Math.round((new Date(b+'T12:00')-new Date(a+'T12:00'))/864e5);
function week(){const n=dayDiff(S.block||today(),today());return n<0?1:Math.floor(n/7)%6+1}
function ago(d){if(!d)return'';const n=dayDiff(d,today());return n<=0?'bugün':n===1?'dün':n+' gün önce'}
const fmt=d=>new Date(d+'T12:00').toLocaleDateString('tr-TR',{day:'numeric',month:'short',weekday:'short'});
const mmss=s=>Math.floor(s/60)+':'+pad(s%60);
function setsFor(e){const w=week();if(w===6)return Math.max(1,Math.ceil(e.s/2));if((w===3||w===4)&&e.iso)return e.s+1;return e.s}
function lastFor(id){for(let i=S.hist.length-1;i>=0;i--){const x=S.hist[i].sets[id];if(x&&x.length)return{d:S.hist[i].d,sets:x}}return null}
function topRep(r){const m=String(r).match(/(\d+)\D*$/);return m?+m[1]:null}
let toastT;function toast(m){const t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(toastT);toastT=setTimeout(()=>t.classList.remove('on'),2200)}

/* ---------- Wake lock ---------- */
let WL=null;
async function wake(){try{if('wakeLock' in navigator&&!WL&&S.draft){WL=await navigator.wakeLock.request('screen');WL.addEventListener('release',()=>WL=null)}}catch(e){}}
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'){wake();tick()}});

/* ---------- Timer ---------- */
let AC=null;
function unlockAudio(){try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended')AC.resume()}catch(e){}}
function beep(){if(!AC)return;try{[0,.25,.5].forEach(t=>{const o=AC.createOscillator(),g=AC.createGain();o.frequency.value=880;o.connect(g);g.connect(AC.destination);g.gain.setValueAtTime(.0001,AC.currentTime+t);g.gain.exponentialRampToValueAtTime(.4,AC.currentTime+t+.02);g.gain.exponentialRampToValueAtTime(.0001,AC.currentTime+t+.18);o.start(AC.currentTime+t);o.stop(AC.currentTime+t+.2)})}catch(e){}}
const T={end:0,id:0,hide:0};
function startTimer(sec){unlockAudio();T.end=Date.now()+sec*1000;clearInterval(T.id);clearTimeout(T.hide);$('#timer').hidden=false;$('#timer').classList.remove('go');T.id=setInterval(tick,250);tick()}
function stopTimer(){clearInterval(T.id);T.end=0;$('#timer').hidden=true}
function tick(){if(!T.end)return;const left=Math.ceil((T.end-Date.now())/1000);const v=$('#tv span');if(left>0){v.textContent=mmss(left);return}
 clearInterval(T.id);T.end=0;v.textContent='Hadi!';$('#timer').classList.add('go');beep();try{navigator.vibrate&&navigator.vibrate([200,100,200,100,300])}catch(e){}
 T.hide=setTimeout(()=>{$('#timer').hidden=true},4000)}
$('#timer').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const t=b.dataset.t;if(t==='x')return stopTimer();if(T.end){T.end+=(+t)*1000;tick()}});

/* ---------- Draft ---------- */
function ensureDraft(){if(!S.draft){S.draft={day:curDay(),start:Date.now(),sets:{},add:{}};S.cur=null;save();wake()}return S.draft}
const draftSets=id=>(S.draft&&S.draft.sets[id])||[];
function doneCount(){if(!S.draft)return 0;let n=0;Object.values(S.draft.sets).forEach(a=>a.forEach(x=>{if(x&&x.k)n++}));return n}

/* ---------- Views ---------- */
let TAB='today';
function render(){
 $('#dt').textContent=new Date().toLocaleDateString('tr-TR',{weekday:'long',day:'numeric',month:'long'});
 document.querySelectorAll('nav button').forEach(b=>b.toggleAttribute('aria-current',b.dataset.tab===TAB));
 $('#view').innerHTML=TAB==='today'?vToday():TAB==='hist'?vHist():vSet();
}

const TICK='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
const setText=x=>esc(x.w||'–')+' × '+esc(x.r||'–');
function progText(){if(!S.draft)return'Henüz set işaretlenmedi';return doneCount()+' set tamam, '+Math.max(1,Math.round((Date.now()-S.draft.start)/6e4))+' dk'}

function vToday(){
 const d=day(curDay()),nd=nextDay(),w=week();
 let h='<p class="last-day soft">'+(S.last?'Son antrenman: '+esc(day(S.last).name)+', '+ago(S.lastDate):'Henüz kayıtlı antrenman yok')+'</p>';
 h+='<div class="days">'+DAYS.map((x,i)=>'<button type="button" class="key day'+(x.id===nd?' day--next':'')+'" data-day="'+x.id+'" aria-pressed="'+(x.id===d.id)+'"><small>'+(x.id===nd?'Sırada':x.opt?'Opsiyonel':(i+1)+'. gün')+'</small>'+esc(x.name)+'</button>').join('')+'</div>';
 h+='<div class="block"><div class="weeks" role="img" aria-label="6 haftalık bloğun '+w+'. haftası">';
 for(let i=1;i<=6;i++)h+='<span class="'+(i===w?'is-now':i<w?'is-past':'')+'">'+i+'</span>';
 h+='</div><p><b>Hafta '+w+'.</b> '+BLOCK[w]+'</p><p><b>Isınma.</b> '+esc(d.warm)+'</p></div>';
 h+='<div class="exercises">'+d.ex.map(exCard).join('')+'</div>';
 h+='<button type="button" class="space" id="fin"><span class="prog">'+progText()+'</span><b>Antrenmanı bitir</b></button>';
 return h;
}

function exCard(e){
 const u=e.u||['kg','tkr'],plan=setsFor(e),ds=draftSets(e.id),extra=(S.draft&&S.draft.add[e.id])||0;
 const n=Math.max(plan+extra,ds.length),last=lastFor(e.id);
 let h='<section class="ex" data-ex="'+e.id+'"><div class="ex__head"><div><h2>'+esc(e.n)+'</h2><p class="ex__plan"><b>'+plan+' × '+esc(e.r)+'</b>, dinlenme '+mmss(e.rest)+'</p></div><button type="button" class="key ex__help" data-hint="'+e.id+'" aria-expanded="false" aria-controls="h-'+e.id+'" aria-label="Form ipucu: '+esc(e.n)+'">?</button></div>';
 if(e.note)h+='<p class="ex__note">'+esc(e.note)+'</p>';
 if(last){
  // Only for weights: the SkiErg logs calories and seconds.
  const tr=u[0].includes('kg')&&topRep(e.r),up=tr&&last.sets.length>=e.s&&last.sets.every(x=>+x.r>=tr);
  h+='<p class="ex__last">Son ('+ago(last.d)+'): '+last.sets.map(setText).join(', ')+(up?'<span class="ex__up">Kiloyu artır</span>':'')+'</p>';
 }
 h+='<div class="hint" id="h-'+e.id+'" hidden>'+esc(e.h)+'<br><a href="https://www.youtube.com/results?search_query='+encodeURIComponent(e.q)+'" target="_blank" rel="noopener noreferrer">YouTube\'da izle</a></div>';
 h+='<div class="sets">';
 for(let s=0;s<n;s++){
  const x=ds[s]||{},p=last?(last.sets[s]||last.sets[last.sets.length-1]):null;
  h+='<div class="set'+(x.k?' done':'')+'" data-i="'+s+'"><span class="set__n">'+(s+1)+'</span>'+
   '<label><input inputmode="decimal" autocomplete="off" data-f="w" value="'+esc(x.w||'')+'" placeholder="'+esc(p?p.w:'')+'" aria-label="'+(s+1)+'. set, '+u[0]+'"><span>'+u[0]+'</span></label>'+
   '<label><input inputmode="numeric" autocomplete="off" data-f="r" value="'+esc(x.r||'')+'" placeholder="'+esc(p?p.r:'')+'" aria-label="'+(s+1)+'. set, '+u[1]+'"><span>'+u[1]+'</span></label>'+
   '<button type="button" class="key chk" aria-label="'+(s+1)+'. set tamam" aria-pressed="'+!!x.k+'">'+TICK+'</button></div>';
 }
 h+='</div><button type="button" class="add" data-add="'+e.id+'">Set ekle</button></section>';
 return h;
}

function vHist(){
 if(!S.hist.length)return'<p class="empty">Henüz kayıt yok. İlk antrenmanı bitirince burada görünecek.</p>';
 const wkAgo=S.hist.filter(x=>dayDiff(x.d,today())<7);
 const count=x=>Object.values(x.sets).reduce((a,y)=>a+y.length,0);
 let h='<dl class="stats"><div><dt>antrenman, son 7 gün</dt><dd>'+wkAgo.length+'</dd></div><div><dt>set, son 7 gün</dt><dd>'+wkAgo.reduce((a,x)=>a+count(x),0)+'</dd></div><div><dt>antrenman, toplam</dt><dd>'+S.hist.length+'</dd></div></dl>';
 for(let i=S.hist.length-1;i>=0;i--){
  const x=S.hist[i];
  h+='<details class="log"><summary><div class="row"><b>'+esc(day(x.day).name)+'</b><span class="soft">'+fmt(x.d)+'</span></div><span class="soft">'+count(x)+' set'+(x.dur?', '+esc(x.dur)+' dk':'')+'</span></summary><div class="log__body">';
  Object.keys(x.sets).forEach(id=>{const e=EX[id];h+='<p><b>'+esc(e?e.n:id)+'</b><span class="soft">'+x.sets[id].map(setText).join(', ')+'</span></p>'});
  h+='<button type="button" class="key key--red" data-del="'+i+'">Kaydı sil</button></div></details>';
 }
 return h;
}

function vSet(){
 return '<div class="settings"><section><label class="field"><span>Son yaptığım antrenman (sıradakini belirler)</span><select id="s-last"><option value="">Hiçbiri</option>'+
  DAYS.map(d=>'<option value="'+d.id+'"'+(S.last===d.id?' selected':'')+'>'+esc(d.name)+'</option>').join('')+'</select></label>'+
  '<label class="field field--toggle"><span>4. günü (tüm vücut pump) sıraya kat</span><input type="checkbox" id="s-inc4"'+(S.inc4?' checked':'')+'></label>'+
  '<label class="field"><span>6 haftalık bloğun başlangıcı (şu an hafta '+week()+')</span><input type="date" id="s-block" value="'+esc(S.block)+'"></label>'+
  '<button type="button" class="key" id="s-reblock">Bloğu bugün başlat</button></section>'+
  '<section><p>Kayıtlar sadece bu tarayıcıda durur. Telefon değiştirirsen ya da tarayıcı verisini silersen gider, ara sıra yedek al.</p>'+
  '<div class="keys"><button type="button" class="key" id="s-exp">Yedek indir</button><button type="button" class="key" id="s-imp">Yedek yükle</button><input type="file" id="s-file" accept="application/json,.json" hidden></div></section>'+
  '<section><div class="keys">'+(S.draft?'<button type="button" class="key key--red" id="s-drop">Yarım antrenmanı sil</button>':'')+'<button type="button" class="key key--red" id="s-reset">Her şeyi sıfırla</button></div></section></div>';
}

/* ---------- Events ---------- */
document.querySelector('nav').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;TAB=b.dataset.tab;render();scrollTo(0,0)});

$('#view').addEventListener('input',e=>{
 const inp=e.target;if(!inp.dataset.f)return;
 const ex=inp.closest('.ex').dataset.ex,i=+inp.closest('.set').dataset.i;
 const d=ensureDraft(),arr=d.sets[ex]||(d.sets[ex]=[]);
 arr[i]=arr[i]||{w:'',r:'',k:0};arr[i][inp.dataset.f]=inp.value.trim().replace(',','.');save();
});

$('#view').addEventListener('change',e=>{
 const t=e.target;
 if(t.id==='s-last'){S.last=t.value||null;S.lastDate=t.value?today():null;S.cur=null;save();toast('Sıradaki: '+day(nextDay()).name)}
 else if(t.id==='s-inc4'){S.inc4=t.checked;save()}
 else if(t.id==='s-block'&&t.value){S.block=t.value;save();render()}
 else if(t.id==='s-file'&&t.files[0]){const r=new FileReader();r.onload=()=>{try{const o=JSON.parse(r.result);if(o.v!==1||!Array.isArray(o.hist))throw 0;S=Object.assign(fresh(),o);save();render();toast('Yedek yüklendi')}catch(x){toast('Geçersiz dosya')}};r.readAsText(t.files[0])}
});

$('#view').addEventListener('click',e=>{
 const t=e.target,b=t.closest('button');if(!b)return;
 if(b.dataset.day){
  if(S.draft&&S.draft.day!==b.dataset.day){if(doneCount()&&!confirm('Bugünkü kayıtlar silinip gün değiştirilsin mi?'))return;S.draft=null}
  S.cur=b.dataset.day;save();render();return}
 if(b.dataset.hint){const h=$('#h-'+b.dataset.hint);h.hidden=!h.hidden;b.setAttribute('aria-expanded',!h.hidden);return}
 if(b.dataset.add){const d=ensureDraft();d.add[b.dataset.add]=(d.add[b.dataset.add]||0)+1;save();render();return}
 if(b.classList.contains('chk')){
  const row=b.closest('.set'),ex=b.closest('.ex').dataset.ex,i=+row.dataset.i,d=ensureDraft(),arr=d.sets[ex]||(d.sets[ex]=[]);
  const [wi,ri]=row.querySelectorAll('input');
  arr[i]=arr[i]||{w:'',r:'',k:0};
  if(!arr[i].k){if(!wi.value&&wi.placeholder)wi.value=wi.placeholder;if(!ri.value&&ri.placeholder)ri.value=ri.placeholder;arr[i].w=wi.value.trim().replace(',','.');arr[i].r=ri.value.trim()}
  arr[i].k=arr[i].k?0:1;row.classList.toggle('done',!!arr[i].k);b.setAttribute('aria-pressed',!!arr[i].k);save();
  if(arr[i].k){try{navigator.vibrate&&navigator.vibrate(30)}catch(x){}startTimer(EX[ex].rest)}
  $('.prog').textContent=progText();
  return}
 if(b.id==='fin'){
  if(!doneCount())return toast('Önce en az bir seti işaretle');
  const d=S.draft,sets={};
  Object.keys(d.sets).forEach(id=>{const a=d.sets[id].filter(x=>x&&x.k).map(x=>({w:x.w,r:x.r}));if(a.length)sets[id]=a});
  S.hist.push({d:today(),day:d.day,dur:Math.round((Date.now()-d.start)/6e4),sets});
  S.last=d.day;S.lastDate=today();S.draft=null;S.cur=null;save();stopTimer();
  try{WL&&WL.release()}catch(x){}
  render();scrollTo(0,0);toast('Kaydedildi. Sıradaki: '+day(nextDay()).name);return}
 if(b.dataset.del){if(confirm('Bu kayıt silinsin mi?')){S.hist.splice(+b.dataset.del,1);save();render()}return}
 if(b.id==='s-reblock'){S.block=today();save();render();toast('Blok 1. haftadan başladı');return}
 if(b.id==='s-exp'){const blob=new Blob([JSON.stringify(S,null,1)],{type:'application/json'}),a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='gym-yedek-'+today()+'.json';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),1000);return}
 if(b.id==='s-imp'){$('#s-file').click();return}
 if(b.id==='s-drop'){if(confirm('Yarım antrenman silinsin mi?')){S.draft=null;save();render()}return}
 if(b.id==='s-reset'){if(confirm('Tüm geçmiş silinecek. Emin misin?')){S=fresh();save();render()}return}
});

render();
if(S.draft)wake();
// Ask the browser not to clear the log when it is short on space.
if(navigator.storage&&navigator.storage.persist)navigator.storage.persist().catch(()=>{});
})();
