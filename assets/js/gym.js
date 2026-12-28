/*
 * Gym page (/gym/): workout program, set log and rest timer.
 *
 * There is no server. Everything lives in this browser's localStorage under
 * "gym.v1"; Ayarlar can save it to a file and load it back. To change the
 * program, edit DAYS: s = sets, r = reps, rest = seconds, iso = gets an extra
 * set in weeks 3-4, u = units of the two fields, h = form tip, def = [weight,
 * reps, since] the wheels start from until the exercise is logged after since. Keep an
 * exercise's id (and its line in LOAD, for the calories): its history and its drawing (gym-moves.js) are found by it.
 */
(function () {
"use strict";

/* ---------- Program ---------- */
// Weights with DEC28 are worked out from the ones Alfred gave (the def without
// it), by the ratios of the strengthlevel.com standards. An older log counts
// only if it was at least as heavy.
const DEC28=Date.UTC(2026,11,28,18,30);
const DAYS=[
{id:'gs',name:'Göğüs & Sırt',warm:'5 dk SkiErg. İlk iki harekete 1–2 hafif ısınma seti.',ex:[
 {id:'gs1',n:'Incline dumbbell press',s:4,r:'6–8',rest:150,def:['22.5','8',DEC28],h:'Sehpa 30–45°. Kürek kemiklerini geriye-aşağı sabitle, dirsekler gövdeye ~45°. Dumbbell\'ları üst göğse indir, altta göğüste esnemeyi hisset.'},
 {id:'gs2',n:'Ağırlıklı barfiks',s:4,r:'5–8',rest:150,u:['+kg','tkr'],h:'Dumbbell\'ı ayak bileklerinle sıkıştır. Önce kürekleri aşağı çek, sonra göğsü bara götür. Altta tam asıl, sallanma yok.'},
 {id:'gs3',n:'Düz sehpa dumbbell press',s:3,r:'8–10',rest:120,def:['22.5','8',DEC28],h:'Ayaklar yerde sabit, hafif bel kavisi. Dumbbell\'ları göğüs hizasına indir, yukarıda hafif birbirine yaklaştır ama çarpıştırma.'},
 {id:'gs4',n:'Tek kol dumbbell row',s:3,r:'8–10',rest:90,def:['25','10',DEC28],h:'Diz ve el sehpada, sırt düz. Dumbbell\'ı kalçana doğru yay çizerek çek, dirsek yukarı değil geriye gitsin. Altta omuz öne uzasın.'},
 {id:'gs5',n:'Kablo fly (aşağıdan yukarı)',s:3,r:'12–15',rest:60,def:['20','12',DEC28],iso:1,h:'Makaralar en altta. Dirsekler hafif bükük ve sabit, elleri göğüs hizasında birleştir. Üst göğsü sık.'},
 {id:'gs6',n:'Diz üstü tek kol kablo pulldown',s:3,r:'10–12',rest:75,def:['50','10',DEC28],iso:1,h:'Makara en üstte, tek diz yerde. Dirseği kalçana doğru çek, gövde dönmesin. Üstte lat\'ın tam uzasın.'},
 {id:'gs7',n:'Rope straight-arm pulldown',s:2,r:'15',rest:60,def:['45','15',DEC28],iso:1,h:'Kollar neredeyse düz, kalçadan hafif öne eğil. İpi uyluklara kadar indir; tricepsle değil lat\'larla çek.'}
]},
{id:'bacak',name:'Bacak & Karın',warm:'5 dk kürek. Bulgarian\'dan önce hafif kiloyla 1–2 ısınma seti.',ex:[
 {id:'b1',n:'Bulgarian split squat',s:4,r:'6–8',rest:150,def:['20','8',DEC28],h:'Arka ayak sehpada, ön ayak ~1 büyük adım önde. Gövde hafif öne = kalça, dik = quad. Arka diz yere yaklaşana kadar in.'},
 {id:'b2',n:'Dumbbell RDL',s:4,r:'6–8',rest:150,def:['27.5','8',DEC28],h:'Dizler hafif bükük ve sabit. Kalçayı geriye it, dumbbell\'lar bacağa sürtünerek insin. Hamstring gerilince dur, sırt hep nötr.'},
 {id:'b3',n:'Topuk yüksek goblet squat',s:3,r:'10–12',rest:90,def:['25','10',DEC28],h:'Topukların altına 2.5–5 kg plaka. Dumbbell göğüste dikey. Dik gövdeyle en derine in; dizler öne gidebilir.'},
 {id:'b4',n:'Dumbbell hip thrust',s:3,r:'10–12',rest:90,def:['35','12',DEC28],h:'Kürek kemiğinin alt ucu sehpada, dumbbell kalça kemiğinde (altına havlu). Çene göğüste, üstte 1 sn kalçayı sık, bel çukurlaşmasın.'},
 {id:'b5',n:'Step-up',s:2,r:'10',rest:75,def:['15','10',DEC28],h:'Tüm ayak tabanı sehpada. Sadece öndeki bacakla it, arka ayakla zıplama. İnişi kontrollü yap.'},
 {id:'b6',n:'Tek bacak calf raise',s:4,r:'10–15',rest:60,def:['20','12',DEC28],iso:1,h:'Plaka ya da basamak kenarında tek ayak. Altta 2 sn tam esnet, üstte 1 sn sık. Sekme yok.'},
 {id:'b7',n:'Asılı leg raise',s:3,r:'12',rest:60,iso:1,u:['+kg','tkr'],h:'Sallanmadan asıl. Sadece bacakları kaldırma; pelvisi yukarı kıvır. Yavaş indir.'},
 {id:'b8',n:'Kablo crunch',s:3,r:'15',rest:60,def:['65','15',DEC28],iso:1,h:'İp üst makarada, diz çök. Kalça sabit, kaburgaları pelvise doğru kıvır. Kollarla çekme.'}
]},
{id:'ok',name:'Omuz & Kol',warm:'5 dk SkiErg + 2 hafif face pull seti. Press\'e 2 ısınma seti.',ex:[
 {id:'o1',n:'Oturarak dumbbell press',s:4,r:'5–7',rest:150,def:['17.5','10'],note:'Son set rest-pause: tükenince 15 sn nefes, tekrar tüken.',h:'Sehpa ~80°. Dumbbell\'lar kulak hizasına insin, önkollar dik. Üstte kilitlemeden dur, bel sehpadan kalkmasın.'},
 {id:'o2',n:'Yaslanarak tek kol lateral',s:4,r:'8–10',rest:90,def:['12.5','8',DEC28],iso:1,note:'Setin sonunda alt yarıda partial tekrarlar.',h:'Bir elle direğe tutun, gövdeyi yana yatır. Dirsek hafif bükük ve elden önde. Omuz hizasına kadar; trapez çalışmasın.'},
 {id:'o3',n:'Incline rear delt raise',s:3,r:'10–12',rest:75,def:['12.5','10'],iso:1,h:'Göğüs ~30° incline sehpada. Kollar hafif bükük, yanlara aç. Kürekleri sıkıştırma; arka omuzla kaldır.'},
 {id:'o4',n:'Incline dumbbell curl',s:4,r:'6–8',rest:90,def:['12.5','12'],iso:1,note:'İniş 3 sn.',h:'Sehpa 45–60°, kollar gövdenin arkasında sarkık. Dirsek sabit, avuç yukarı döner. Altta tam uzat.'},
 {id:'o5',n:'Dumbbell skull crusher',s:4,r:'6–8',rest:90,def:['7.5','15'],iso:1,h:'Düz sehpada. Dumbbell\'ları alına değil başın arkasına indir. Üst kol hafif geriye eğik ve sabit.'},
 {id:'o6',n:'Bayesian kablo curl',s:3,r:'8–10',rest:75,def:['40','12'],iso:1,h:'Makara en altta, sırtın makaraya dönük, bir adım öne. Kol gövdenin arkasından başlar; dirsek sabit kalsın.'},
 {id:'o7',n:'Overhead rope extension',s:3,r:'8–10',rest:75,def:['60','10'],iso:1,h:'Makaraya arkanı dön, hafif öne eğil. Dirsekler kulak yanında sabit; ipi ileri uzat, en uzamış noktada 2 sn esnet.'},
 {id:'o8',n:'Face pull',s:2,r:'15',rest:60,def:['60','15'],iso:1,h:'İp göz hizasında. Elleri kulaklara doğru çek, sonda başparmaklar geriye dönsün. 1 sn tut.'},
 {id:'o9',n:'Cable rope upright row',s:3,r:'12–15',rest:60,def:['50','12',DEC28],iso:1,h:'Makara en altta, ipi iki ucundan tut. Dirsekler önden gitsin, ipi göğsüne doğru çekerken ellerini yanlara aç. Dirsekler omuz hizasını geçmesin; omzun sıkışırsa daha alçakta dur.'}
]},
{id:'pump',name:'Tüm vücut pump',opt:1,warm:'5 dk kürek. Hafif, temposu yüksek bir gün.',ex:[
 {id:'p1',n:'Barfiks',s:3,r:'MAX',rest:90,u:['+kg','tkr'],h:'Tam aralık: altta tam asıl, üstte göğüs bara. Tükenmeye 1 tekrar kala dur.'},
 {id:'p2',n:'Incline dumbbell press',s:3,r:'10–12',rest:75,def:['20','12',DEC28],h:'Ağır günden daha hafif, akıcı tempo. Altta esnemeyi hisset.'},
 {id:'p3',n:'Goblet squat',s:3,r:'12–15',rest:75,def:['22.5','12',DEC28],h:'Dumbbell göğüste, dik gövde, derin in.'},
 {id:'p4',n:'Kablo lateral (myo-reps)',s:2,r:'15–20+',rest:60,def:['15','15',DEC28],iso:1,note:'Aktivasyon 15–20, sonra 5 nefes / 3–5 tekrarlık mini setler ×4.',h:'Makara en altta, kablo vücudun önünden geçsin. Dirsek önde, omuz hizasına kadar.'},
 {id:'p5',n:'Superset: kablo curl + rope pushdown',s:3,r:'12–15',rest:60,def:['50','12',DEC28],iso:1,u:['kg','tkr'],h:'Curl\'ün hemen ardından dinlenmeden pushdown. İkisinde de dirsekler gövdeye yapışık.'},
 {id:'p6',n:'SkiErg finisher',s:6,r:'20 sn',rest:40,u:['kal','sn'],note:'20 sn sprint / 40 sn dinlenme.',h:'Kollarla değil kalçayla vur: eller aşağı inerken kalçadan menteşelen. Damper 5–7.'}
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
function fresh(){return{v:1,last:null,lastDate:null,inc4:true,block:today(),step:2.5,kg:null,ss:true,mat:{n:6,w:90,r:25},hist:[],draft:null,cur:null}}
function load(){try{const s=JSON.parse(localStorage.getItem(KEY));if(s&&s.v===1)return Object.assign(fresh(),s)}catch(e){}return fresh()}
let S=load();
function save(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){toast('Kaydedilemedi')}}

/* ---------- Theme ---------- */
// Kept apart from the log, so a backup or a reset does not change it. index.html applies it before first paint.
const THEME='gym.theme',DARK=matchMedia('(prefers-color-scheme: dark)');
function theme(){try{return localStorage.getItem(THEME)||'auto'}catch(e){return'auto'}}
function setTheme(t){try{t==='auto'?localStorage.removeItem(THEME):localStorage.setItem(THEME,t)}catch(e){}applyTheme()}
function applyTheme(){const t=theme(),dark=t==='dark'||(t==='auto'&&DARK.matches);document.documentElement.dataset.theme=dark?'dark':'light';document.querySelector('meta[name="theme-color"]').content=dark?'#1c1c1e':'#f2f2f7'}
DARK.addEventListener('change',applyTheme);
applyTheme();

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
// Is this log newer than the starting weight of e (def)? t is when the workout ended.
function counts(e,h){
 const since=e.def[2];
 return h.t>=(since||0)||(!!since&&h.sets[e.id].some(x=>+x.w>=+e.def[0]));
}
function lastFor(id,start){for(let i=S.hist.length-1;i>=0;i--){const h=S.hist[i],x=h.sets[id];if(x&&x.length&&(!start||!EX[id].def||counts(EX[id],h)))return{d:h.d,sets:x}}return null}
function topRep(r){const m=String(r).match(/(\d+)\D*$/);return m?+m[1]:null}
let toastT;function toast(m,undo){
 const t=$('#toast'),off=()=>t.classList.remove('on');t.textContent=m;
 if(undo){const b=document.createElement('button');b.type='button';b.textContent='Geri al';b.addEventListener('click',()=>{off();undo()});t.appendChild(b)}
 t.classList.add('on');clearTimeout(toastT);toastT=setTimeout(off,undo?5000:2200);
}

/* ---------- Wake lock ---------- */
let WL=null;
async function wake(){try{if('wakeLock' in navigator&&!WL&&(S.draft||M.on)){WL=await navigator.wakeLock.request('screen');WL.addEventListener('release',()=>WL=null)}}catch(e){}}
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'){wake();tick();matTick()}});

/* ---------- Timer ---------- */
let AC=null;
function unlockAudio(){try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended')AC.resume()}catch(e){}}
function beep(){if(!AC)return;try{[0,.25,.5].forEach(t=>{const o=AC.createOscillator(),g=AC.createGain();o.frequency.value=880;o.connect(g);g.connect(AC.destination);g.gain.setValueAtTime(.0001,AC.currentTime+t);g.gain.exponentialRampToValueAtTime(.4,AC.currentTime+t+.02);g.gain.exponentialRampToValueAtTime(.0001,AC.currentTime+t+.18);o.start(AC.currentTime+t);o.stop(AC.currentTime+t+.2)})}catch(e){}}
const T={end:0,id:0,hide:0};
function startTimer(sec){unlockAudio();T.run=null;showRun();T.end=Date.now()+sec*1000;clearInterval(T.id);clearTimeout(T.hide);$('#timer').hidden=false;$('#timer').classList.remove('go');T.id=setInterval(tick,250);tick()}
function stopTimer(){clearInterval(T.id);T.end=0;T.run=null;$('#timer').hidden=true}
function tick(){if(!T.end)return;const left=Math.ceil((T.end-Date.now())/1000);const v=$('#tv span');if(left>0){if(T.run&&T.run.k!=='work'&&left<=3&&left!==T.run.left)tone(587,.18);if(T.run)T.run.left=left;v.textContent=mmss(left);return}
 if(T.run)return runStep();
 clearInterval(T.id);T.end=0;v.textContent='Hadi!';$('#timer').classList.add('go');beep();try{navigator.vibrate&&navigator.vibrate([200,100,200,100,300])}catch(e){}
 T.hide=setTimeout(()=>{$('#timer').hidden=true},4000)}
$('#timer').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const t=b.dataset.t;if(t==='x'&&T.run){T.end=Date.now()+3000;return tick()}if(t==='x'||t==='stop')return stopTimer();if(T.end){T.end+=(+t)*1000;tick()}});

/* ---------- Timed sets (SkiErg): 3-2-1, a start sound, an end sound, rest, next set ---------- */
// T.run: {ex, k: ready|work|rest}. It goes on by itself until the sets are done,
// so the hands stay on the machine.
const timed=e=>unitsOf(e)[1]==='sn';
const nextSet=e=>{for(let i=0;i<setCount(e);i++)if(!(draftSets(e.id)[i]||{}).k)return i;return -1};
function showRun(){
 const k=T.run&&T.run.k;
 $('#tv small').textContent=k==='ready'?'Hazırlan':k==='work'?'Çalış':'Dinlenme';
 $('#timer').classList.toggle('work',k==='work');
 document.querySelectorAll('#timer button').forEach(b=>{const t=b.dataset.t;b.hidden=t==='stop'?!k:t==='x'?!!k&&k!=='rest':!!k});
}
function runPhase(ex,k,sec){clearInterval(T.id);clearTimeout(T.hide);T.run={ex,k};T.end=Date.now()+sec*1000;$('#timer').hidden=false;$('#timer').classList.remove('go');showRun();T.id=setInterval(tick,100);tick()}
function runStart(ex){unlockAudio();if(M.on)matStop();ensureDraft();wake();runPhase(ex,'ready',3)}
function buzz(p){try{navigator.vibrate&&navigator.vibrate(p)}catch(e){}}
function runStep(){
 const {ex,k}=T.run,e=EX[ex],i=S.draft?nextSet(e):-1;
 if(i<0)return stopTimer();
 if(k!=='work'){tone(1175,.7);buzz(300);runPhase(ex,'work',Math.max(1,+suggest(e,i).r));return}
 tone(988,.25);setTimeout(()=>tone(587,.7),260);buzz([200,100,200]);
 setDone(ex,i,Object.assign(suggest(e,i),{k:1}));
 if(nextSet(e)<0){stopTimer();toast('Setler bitti, eline sağlık')}
 else if(T.end)runPhase(ex,'rest',e.rest);
}

/* ---------- Mat timer: rounds of work with a rest in between ---------- */
const READY=5; // seconds to lie down before the first round
const M={on:false,t0:0,held:0,plan:[],cues:[],cue:0,end:0,id:0};
function tone(freq,len){if(!AC)return;try{if(AC.state!=='running')AC.resume();const o=AC.createOscillator(),g=AC.createGain(),t=AC.currentTime;o.frequency.value=freq;o.connect(g);g.connect(AC.destination);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.6,t+.02);g.gain.setValueAtTime(.6,t+len-.06);g.gain.exponentialRampToValueAtTime(.0001,t+len);o.start(t);o.stop(t+len+.02)}catch(e){}}
// Phases and sounds, in seconds from the start: high tones on the first three
// seconds of a round, low ones on its last three, a long one when all is done.
function matPlan(){
 const {n,w,r}=S.mat,plan=[{k:'ready',at:0,len:READY,i:0}],cues=[];let t=READY;
 for(let i=1;i<=n;i++){
  plan.push({k:'work',at:t,len:w,i});
  for(let s=0;s<3;s++)cues.push([t+s,988,.22]);
  for(let s=3;s>0;s--)cues.push([t+w-s,587,.22]);
  t+=w;
  if(i<n){plan.push({k:'rest',at:t,len:r,i});t+=r}
 }
 cues.push([t,988,1]);
 return{plan,cues,end:t};
}
const matTime=()=>M.held||(Date.now()-M.t0)/1000;
function matStart(){unlockAudio();stopTimer();Object.assign(M,matPlan(),{on:true,t0:Date.now(),held:0,cue:0});clearInterval(M.id);M.id=setInterval(matTick,100);wake();render()}
function matHold(){if(M.held){unlockAudio();M.t0=Date.now()-M.held*1000;M.held=0;wake()}else M.held=matTime();$('.mat__keys').innerHTML=matKeys();matTick()}
function matStop(){clearInterval(M.id);M.on=false;M.held=0;if(!S.draft)try{WL&&WL.release()}catch(e){}if(TAB==='mat')render()}
function matTick(){
 if(!M.on)return;const t=matTime();
 // A sound that is already late (the phone was locked) is skipped, not played.
 for(;!M.held&&M.cue<M.cues.length&&M.cues[M.cue][0]<=t;M.cue++){const c=M.cues[M.cue];if(t-c[0]<.7){tone(c[1],c[2]);try{navigator.vibrate&&navigator.vibrate(c[2]*400)}catch(e){}}}
 if(t>=M.end){matStop();toast('Timer bitti, eline sağlık');return}
 const el=$('#mat');if(!el)return;
 const p=M.plan.filter(x=>x.at<=t).pop(),left=Math.ceil(p.at+p.len-t);
 if(el.dataset.k!==p.k){el.dataset.k=p.k;if(!CALM.matches)el.animate({transform:['scale(1)','scale(.965)','scale(1.012)','scale(1)']},{duration:620,easing:'cubic-bezier(.3,.7,.3,1)'})}
 el.classList.toggle('is-held',!!M.held);
 $('#mat-l').textContent=M.held?'Durdu':p.k==='work'?'Çalış, '+p.i+'. tur':p.k==='rest'?'Dinlen':'Hazırlan';
 rollTime($('#mat-v'),mmss(left),left<=3);
 el.style.setProperty('--done',Math.min(1,(t-p.at)/p.len).toFixed(4));
 document.querySelectorAll('.weeks--mat span').forEach((x,i)=>{x.className=i+1<p.i||(i+1===p.i&&p.k==='rest')?'is-past':i+1===p.i?'is-now':''});
}
// The clock changes like the numbers of iOS: only the digits that differ roll,
// the old one up and out, the new one in from below, both blurred on the way.
const CALM=matchMedia('(prefers-reduced-motion: reduce)');
const digits=t=>[...t].map(c=>'<span class="digit"><b>'+c+'</b></span>').join('');
function rollTime(el,text,last){
 const now=[...el.children];
 if(now.length!==text.length){el.innerHTML=digits(text);return}
 let moved=false;
 now.forEach((box,i)=>{
  const old=box.lastElementChild;if(old.textContent===text[i])return;
  const b=document.createElement('b');b.textContent=text[i];moved=true;
  if(CALM.matches){box.replaceChildren(b);return}
  box.replaceChildren(old,b);old.className='is-old';old.setAttribute('aria-hidden','true');
  old.animate({transform:['none','translateY(-38%) scale(.7)'],opacity:[1,0],filter:['blur(0)','blur(10px)']},{duration:320,easing:'ease-in',fill:'forwards'}).onfinish=()=>old.remove();
  b.animate({transform:['translateY(42%) scale(.7)','translateY(-3%) scale(1.02)','none'],opacity:[0,1,1],filter:['blur(10px)','blur(0)','blur(0)']},{duration:480,easing:'cubic-bezier(.2,.8,.3,1)'});
 });
 if(moved&&last&&!CALM.matches)el.animate({transform:['scale(1.07)','scale(1)']},{duration:600,easing:'cubic-bezier(.2,.8,.3,1)'});
}
// The ring runs along the edge of the panel, clockwise from the top middle
function matRing(){
 const el=$('#mat');if(!el)return;
 const g=11,w=el.offsetWidth-g,h=el.offsetHeight-g,q=32-g,a='A'+q+' '+q+' 0 0 1 ';
 const d='M'+(w+g)/2+' '+g+'H'+(w-q)+a+w+' '+(g+q)+'V'+(h-q)+a+(w-q)+' '+h+'H'+(g+q)+a+g+' '+(h-q)+'V'+(g+q)+a+(g+q)+' '+g+'Z';
 el.querySelectorAll('.mat__ring path').forEach(x=>x.setAttribute('d',d));
}
addEventListener('resize',matRing);
const matKeys=()=>'<button type="button" class="round" data-mat="stop"'+(M.on?'':' disabled')+'>Bitir</button>'+
 (M.on&&!M.held?'<button type="button" class="round round--hold" data-mat="hold">Duraklat</button>':'<button type="button" class="round round--go" data-mat="'+(M.on?'hold':'start')+'">'+(M.on?'Devam et':'Başlat')+'</button>');
function vMat(){
 const {n,w,r}=S.mat;
 let h='<div class="mat"><div class="weeks weeks--mat" style="grid-template-columns:repeat('+n+',1fr)" role="img" aria-label="'+n+' tur">'+'<span></span>'.repeat(n)+'</div>'+
  '<div class="mat__panel mat__panel--glow" id="mat" data-k="idle">'+['rest','work','near'].map(k=>'<div class="glow glow--'+k+'"><i></i><i></i><i></i></div>').join('')+
  '<svg class="mat__ring" aria-hidden="true"><path/><path pathLength="1"/></svg><p id="mat-l">'+n+' tur, arada '+r+' sn dinlenme</p><p class="mat__time" id="mat-v">'+digits(mmss(w))+'</p></div>'+
  '<div class="mat__keys">'+matKeys()+'</div>';
 if(M.on)return h+'</div>';
 const range=(a,b,s)=>{const o=[];for(let v=a;v<=b;v+=s)o.push(v);return o};
 const pick=(f,label,vals,show)=>pickLine(label,'data-mat-set="'+f+'"',vals.map(v=>[v,show(v)]),S.mat[f]);
 return h+'<div class="card">'+pick('n','Tur',range(1,12,1),v=>v)+pick('w','Çalışma',range(15,300,15),mmss)+pick('r','Dinlenme',range(5,120,5),v=>v+' sn')+'</div><p class="foot">Toplam '+mmss(n*w+(n-1)*r)+'. Her turun ilk ve son 3 saniyesinde ses çalar.</p></div>';
}

/* ---------- Calories: a rough estimate of active energy ---------- */
// Without the resting part, because Apple Health counts that by itself.
const KG=75; // body weight until one is chosen in Ayarlar
const bodyKg=()=>S.kg||KG;
// How a set moves weight: [times the written kg, share of the body lifted too,
// metres per rep, sides]. Weights are written per dumbbell, reps per side.
const LOAD={
 gs1:[2,0,.45,1],gs2:[1,.95,.5,1],gs3:[2,0,.45,1],gs4:[1,0,.5,2],gs5:[2,0,.6,1],gs6:[1,0,.55,2],gs7:[1,0,.7,1],
 b1:[2,.8,.4,2],b2:[2,.4,.5,1],b3:[1,.8,.5,1],b4:[1,.5,.3,1],b5:[2,.9,.4,2],b6:[1,1,.1,2],b7:[1,.35,.5,1],b8:[1,.2,.3,1],
 o1:[2,0,.5,1],o2:[1,0,.6,2],o3:[2,0,.5,1],o4:[2,0,.5,1],o5:[2,0,.4,1],o6:[1,0,.5,2],o7:[1,0,.5,1],o8:[1,0,.5,1],o9:[1,0,.45,1],
 p1:[1,.95,.5,1],p2:[2,0,.45,1],p3:[1,.8,.5,1],p4:[1,0,.6,2],p5:[1,0,.5,2]
};
// Time on sets and rests at 2 MET above rest, plus the lifting itself: muscles
// turn about 22% of energy into work, and lowering costs a third of lifting.
function setsEnergy(sets){
 let sec=0,kcal=0;
 Object.keys(sets).forEach(id=>{const e=EX[id];if(!e)return;sets[id].forEach(x=>{
  const w=+x.w||0,r=+x.r||0,l=LOAD[id];
  if(!l){sec+=r+e.rest;kcal+=w+2*bodyKg()*e.rest/3600;return} // SkiErg: its own calories
  const t=r*4*l[3]+e.rest;sec+=t;
  kcal+=2*bodyKg()*t/3600+(w*l[0]+bodyKg()*l[1])*9.81*l[2]*r*l[3]*1.33/.22/4184;
 })});
 return{min:sec/60,kcal};
}
// ACSM treadmill equations: walking up to 6 km/h, running from 8, blended between
function runKcal(x){
 const v=x.v*1000/60,g=x.g/100,run=Math.min(1,Math.max(0,(x.v-6)/2));
 const o2=(1-run)*(.1*v+1.8*v*g)+run*(.2*v+.9*v*g);
 return o2*bodyKg()/200*x.m;
}
// Minutes and calories of a finished workout. The clock is used only when it is
// believable: not ticked off all at once, not left open for hours.
function energy(x){
 const s=setsEnergy(x.sets),run=x.run?+x.run.m:0,est=s.min+run;
 return{min:Math.max(1,Math.round(x.dur>=est/2&&x.dur<=Math.max(180,est*2)?x.dur:est)),kcal:Math.round(s.kcal+(x.run?runKcal(x.run):0))};
}
const num=n=>String(n).replace('.',',');
const runText=x=>num(x.v)+' km/sa, %'+num(x.g)+' eğim, '+num(x.m)+' dk';

/* ---------- Apple Health ---------- */
// A web page cannot write to Health. The link starts the user's own shortcut
// named "Gym" (Ayarlar explains it) with minutes, calories and start as JSON.
// Log Workout fails when its Distance is left empty, so it has to be 0.
// PROMPT makes that shortcut in "Describe a Shortcut" of iOS 27.
const PROMPT=`Create a shortcut named "Gym" that saves one workout to Apple Health.

The shortcut receives text as Shortcut Input. The text is always JSON like this:
{"dakika":52,"kalori":310,"baslangic":"2026-12-25T18:05:00+03:00"}

Use these actions in this order:
1. Get Dictionary from Input, using Shortcut Input.
2. Get Dictionary Value for the key "dakika" from that dictionary. This is the duration in minutes.
3. Get Dictionary Value for the key "kalori" from the same dictionary. This is the active energy in kcal.
4. Get Dictionary Value for the key "baslangic" from the same dictionary, then Get Dates from Input to turn it into a date. This is the start time.
5. Log Workout with type Traditional Strength Training, Date set to the date from step 4, Duration set to the "dakika" value with the unit minutes, and Calories set to the "kalori" value with the unit kcal (kilocalories, not cal). Set Distance to the number 0 with the unit km. Distance must not be left empty, because an empty Distance makes the action fail.
6. Show Notification with the text "Workout saved to Health".

Do not ask me for any input, do not use fixed example values, do not create an automation, and do not add any other actions.`;
const isoLocal=t=>{const d=new Date(t),z=-d.getTimezoneOffset(),a=Math.abs(z);return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())+'T'+pad(d.getHours())+':'+pad(d.getMinutes())+':00'+(z<0?'-':'+')+pad(Math.floor(a/60))+':'+pad(a%60)};
// Older entries have a day but no time: today's count as just finished, others as ended at 18:00
const startOf=(x,min)=>isoLocal((x.t||(x.d===today()?Date.now():+new Date(x.d+'T18:00')))-min*6e4);
function healthLink(i){
 const x=S.hist[i],e=energy(x);
 return'<a class="line line--blue" data-health="'+i+'" href="shortcuts://run-shortcut?name=Gym&amp;input=text&amp;text='+encodeURIComponent(JSON.stringify({dakika:e.min,kalori:e.kcal,baslangic:startOf(x,e.min)}))+'">'+(x.h?'Sağlık\'a yeniden gönder':'Sağlık\'a ekle')+'<span class="line__end">'+e.min+' dk, ~'+e.kcal+' kcal</span></a>';
}

/* ---------- Draft ---------- */
function ensureDraft(){if(!S.draft){S.draft={day:curDay(),start:Date.now(),sets:{},add:{}};S.cur=null;save();wake()}return S.draft}
const draftSets=id=>(S.draft&&S.draft.sets[id])||[];
const draftRun=()=>(S.draft&&S.draft.run)||{};
function putRun(o){const d=ensureDraft();d.run=Object.assign(suggestRun(),o);save()}
// What the treadmill starts from: today's entry, else last time's
function suggestRun(){const last=S.hist.filter(x=>x.run).pop();return Object.assign({v:6,g:1,m:20,k:0},last&&last.run,draftRun())}
function doneCount(){if(!S.draft)return 0;let n=0;Object.values(S.draft.sets).forEach(a=>a.forEach(x=>{if(x&&x.k)n++}));return n}

/* ---------- Supersets: two exercises done in turns, shown as one card ---------- */
// The draft keeps the pairs (ss), the pairs taken apart by hand (noss) and the
// exercise ticked last (tick).
const ssOf=id=>((S.draft&&S.draft.ss)||[]).find(p=>p.includes(id));
const ssCut=(a,b)=>((S.draft&&S.draft.noss)||[]).some(p=>p.includes(a)&&p.includes(b));
const doneOf=id=>draftSets(id).filter(x=>x&&x.k).length;
const setsLeft=id=>setCount(EX[id])>doneOf(id);
const sameDay=(a,b)=>{const x=day(curDay()).ex;return x.includes(EX[a])&&x.includes(EX[b])};
// Called after a set of id is ticked. A set of one and then a set of
// another, with both still unfinished and level, makes a pair of them.
function ssFind(id){
 const d=S.draft,a=d.tick;d.tick=id;
 if(!S.ss||!a||a===id||ssOf(a)||ssOf(id)||ssCut(a,id)||!sameDay(a,id)||!setsLeft(a)||!setsLeft(id)||Math.abs(doneOf(a)-doneOf(id))>1)return false;
 ssJoin(a,id);return true;
}
function ssJoin(a,b){
 const d=ensureDraft();(d.ss=d.ss||[]).push([a,b]);d.noss=(d.noss||[]).filter(p=>!(p.includes(a)&&p.includes(b)));
 delete ACT[a];delete ACT[b];save();
}
function ssSplit(p){
 const d=S.draft;delete ACT[p.join('+')];
 d.ss=d.ss.filter(x=>x!==p);(d.noss=d.noss||[]).push(p);d.tick=null;save();
}
// Rest after set i: none when the partner's set of the same round is still to do
function restAfter(id,i){
 const p=ssOf(id);if(!p)return EX[id].rest;
 const o=p.find(x=>x!==id);if(i>=setCount(EX[o]))return EX[id].rest;
 return(draftSets(o)[i]||{}).k?Math.max(EX[id].rest,EX[o].rest):0;
}

/* ---------- Views ---------- */
let TAB='today';

/* ---------- Wheels: weight and reps are scrolled sideways, not typed ---------- */
const ITEM=58; // width of one value in px, same as --item in gym.css
const ACT={}; // card -> set opened by hand ("id:set" in a superset); otherwise the first unfinished set
const cardOf=id=>{const p=ssOf(id);return p?p.join('+'):id};
function openSet(id,i){ACT[cardOf(id)]=ssOf(id)?id+':'+i:i}
const exOf=el=>el.closest('[data-ex]').dataset.ex;
const unitsOf=e=>e.u||['kg','tkr'];
// What a set starts from: today's entry, else last time's, following a weight changed today.
function suggest(e,i){
 const x=draftSets(e.id)[i]||{},last=lastFor(e.id,true),at=j=>last?last.sets[j]||last.sets[last.sets.length-1]:e.def?{w:e.def[0],r:e.def[1]}:{};
 let prev=null,j=i-1;for(;j>=0;j--){const y=draftSets(e.id)[j];if(y&&y.k){prev=y;break}}
 const u=unitsOf(e)[0],w0=u==='+kg'?'0':u==='kal'?'5':'10',r0=(String(e.r).match(/\d+/)||['8'])[0];
 const w=prev&&prev.w!==at(j).w?prev.w:at(i).w||(prev&&prev.w);
 return{w:x.w||w||w0,r:x.r||at(i).r||(prev&&prev.r)||r0,k:x.k?1:0};
}
function wheelValues(unit,cur){
 const mill={'km/sa':[1,20],'%':[0,15],dk:[1,120]}[unit];
 const kg=unit.includes('kg'),step=mill?(unit==='dk'?1:.5):kg?S.step:1,min=mill?mill[0]:kg||unit==='kal'?0:1,max=mill?Math.max(mill[1],Math.ceil(cur)):Math.max(kg?100:unit==='tkr'?30:60,Math.ceil(cur)+10);
 const a=[];for(let v=min;v<=max;v+=step)a.push(v);
 if(!a.includes(cur)){a.push(cur);a.sort((x,y)=>x-y)}
 return a;
}
function wheelHTML(unit,f,v,label){return'<div class="wheel" data-f="'+f+'" data-unit="'+unit+'" data-v="'+esc(v)+'"><div class="wheel__track" tabindex="0" role="slider" aria-label="'+label+', '+unit+'"></div><span class="wheel__unit" aria-hidden="true">'+unit+'</span></div>'}
function fillWheel(el,v){
 const t=el.firstElementChild,cur=Number(v)||0,vals=wheelValues(el.dataset.unit,cur);
 el.vals=vals;el.dataset.v=String(cur);
 t.innerHTML=vals.map(x=>'<span>'+x+'</span>').join('');
 el.idx=-1;markWheel(el,vals.indexOf(cur));t.scrollLeft=el.idx*ITEM;
}
function markWheel(el,i){
 const t=el.firstElementChild;
 if(el.idx>=0&&t.children[el.idx])t.children[el.idx].className='';
 el.idx=i;t.children[i].className='on';el.dataset.v=String(el.vals[i]);
 t.setAttribute('aria-valuenow',el.vals[i]);t.setAttribute('aria-valuemin',el.vals[0]);t.setAttribute('aria-valuemax',el.vals[el.vals.length-1]);
}
function readWheel(el){ // take the value in the middle; true if it changed
 const i=Math.min(el.vals.length-1,Math.max(0,Math.round(el.firstElementChild.scrollLeft/ITEM)));
 if(i===el.idx)return false;markWheel(el,i);return true;
}
function keepWheel(el){ // write what the wheel shows into today's draft
 const ex=exOf(el),i=+el.closest('.set').dataset.i;
 if(ex==='run'){putRun({[el.dataset.f]:+el.dataset.v});$('#run-kcal').textContent=runPlan(suggestRun());return}
 put(ex,i,{[el.dataset.f]:el.dataset.v});
}
function put(ex,i,o){const d=ensureDraft(),arr=d.sets[ex]||(d.sets[ex]=[]);arr[i]=Object.assign(arr[i]||{w:'',r:'',k:0},o);save()}
function goWheel(el,i){el.firstElementChild.scrollTo({left:Math.min(el.vals.length-1,Math.max(0,i))*ITEM,behavior:'smooth'})}
function typeWheel(el){ // tapping the middle value types an exact number
 if(el.querySelector('input'))return;
 const inp=document.createElement('input');inp.className='wheel__input';inp.inputMode=el.dataset.f==='w'?'decimal':'numeric';inp.value=el.dataset.v;inp.setAttribute('aria-label',el.dataset.unit);
 let open=true;const done=()=>{if(!open)return;open=false;const v=parseFloat(inp.value.replace(',','.'));inp.remove();if(v>=0&&v<1000){fillWheel(el,Math.round(v*100)/100);keepWheel(el)}};
 inp.addEventListener('blur',done);inp.addEventListener('keydown',e=>{if(e.key==='Enter')done()});
 el.appendChild(inp);inp.focus();inp.select();
}
function initWheels(root){root.querySelectorAll('.wheel').forEach(el=>{
 const t=el.firstElementChild;let id;
 fillWheel(el,el.dataset.v);
 t.addEventListener('scroll',()=>{
  if(!readWheel(el))return;clearTimeout(id);id=setTimeout(()=>{if(el.isConnected)keepWheel(el)},120);
 },{passive:true});
 t.addEventListener('keydown',e=>{const k={ArrowLeft:-1,ArrowDown:-1,ArrowRight:1,ArrowUp:1}[e.key];if(k){e.preventDefault();goWheel(el,el.idx+k)}else if(e.key==='Enter')typeWheel(el)});
 t.addEventListener('click',e=>{const i=[...t.children].indexOf(e.target.closest('span'));if(i<0)return;if(i===el.idx)typeWheel(el);else goWheel(el,i)});
})}
function renderEx(id){ // redraw one exercise, so the other wheels stay where they are
 const pair=ssOf(id),at='.ex[data-ex="'+cardOf(id)+'"]',old=$(at),open=[...old.querySelectorAll('[data-hint][aria-expanded="true"]')].map(b=>b.dataset.hint);
 old.outerHTML=id==='run'?runCard():pair?ssCard(pair):exCard(EX[id]);
 const el=$(at);initWheels(el);GymMoves.start(el);
 open.forEach(h=>el.querySelector('[data-hint="'+h+'"]').click());
 showProgress();
}
function render(){
 $('#dt').textContent=new Date().toLocaleDateString('tr-TR',{weekday:'long',day:'numeric',month:'long'});
 document.querySelectorAll('nav button').forEach(b=>{const on=b.dataset.tab===TAB;b.toggleAttribute('aria-current',on);if(on)$('h1').textContent=b.textContent.trim()});
 $('#view').innerHTML=TAB==='today'?vToday():TAB==='mat'?vMat():TAB==='hist'?vHist():vSet();
 initWheels($('#view'));GymMoves.start($('#view'));
 if(TAB==='today')showProgress();
 matRing();matTick();
}

// Icons in a 24 box, drawn as lines
const ICON={
 tick:'<path d="M5 12.5l4.5 4.5L19 7.5"/>',
 info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 7.7v.01"/>',
 next:'<path d="M8.5 4.5L16 12l-7.5 7.5"/>',
 bolt:'<path d="M13.6 2.2L5.2 13.4h5.600L9.700 21.800 18.800 9.900h-6z"/>',
 play:'<path d="M8 5.500v13l10.500-6.500z"/>',
 pick:'<path d="M7 9l5-5 5 5M7 15l5 5 5-5"/>',
 heat:'<path d="M12 3c.6 3.400 5.500 5.300 5.500 10.300a5.500 5.500 0 0 1-11 0c0-2 .9-3.300 2-4.300.3 1.300.9 2 1.700 2.300C10.100 8.300 10.500 5.300 12 3z"/>'
};
const icon=(k,c)=>'<svg class="'+(c||'icon')+'" viewBox="0 0 24 24" aria-hidden="true">'+ICON[k]+'</svg>';
// The figure that stands for a day: its exercise drawing in white on the day's colour
const FACE={gs:['p1',1,'14 2 92 92'],bacak:['b3',1,'14 36 78 78'],ok:['o1',1,'17 25 86 86'],pump:['p5',1,'12 16 98 98'],run:['run',0,'8 20 98 98']}; // exercise, pose, crop
const dayIcon=id=>'<span class="day__icon">'+(FACE[id]?GymMoves.pose(FACE[id][0],FACE[id][1]).replace('class="move"','class="glyph"').replace('0 0 120 120',FACE[id][2]):'')+'</span>';
// A list row that opens the phone's own picker
const pickLine=(label,attr,opts,cur)=>'<label class="line"><span>'+label+'</span><select '+attr+'>'+opts.map(o=>'<option value="'+o[0]+'"'+(String(o[0])===String(cur==null?'':cur)?' selected':'')+'>'+o[1]+'</option>').join('')+'</select>'+icon('pick','icon line__pick')+'</label>';
const setText=x=>esc(x.w||'–')+'\u00a0×\u00a0'+esc(x.r||'–');
const setCount=e=>Math.max(setsFor(e)+((S.draft&&S.draft.add[e.id])||0),draftSets(e.id).length);
// The finished part of today's draft, in the shape of a history entry
function draftDone(){
 const d=S.draft,sets={};
 Object.keys(d.sets).forEach(id=>{const a=d.sets[id].filter(x=>x&&x.k).map(x=>({w:x.w,r:x.r}));if(a.length)sets[id]=a});
 const o={d:today(),t:Date.now(),day:Object.keys(sets).length?d.day:'run',dur:Math.round((Date.now()-d.start)/6e4),sets};
 if(d.run&&d.run.k)o.run={v:d.run.v,g:d.run.g,m:d.run.m};
 return o;
}
// Today's ring: finished sets out of the planned ones
function showProgress(){
 const all=day(curDay()).ex.reduce((a,e)=>a+setCount(e),0),n=doneCount();
 $('.sum__n').innerHTML=n+' <small>/ '+all+' set</small>';
 $('.ring').classList.toggle('is-full',all>0&&n>=all);
 $('.ring circle:last-child').setAttribute('stroke-dasharray',n?Math.min(100,n/all*100)+' 200':'0 200');
 $('.prog').textContent=S.draft?Math.max(1,Math.round((Date.now()-S.draft.start)/6e4))+' dakikadır antrenmandasın, ~'+energy(draftDone()).kcal+' kcal':S.last?'Son antrenman: '+day(S.last).name+', '+ago(S.lastDate):'Henüz kayıtlı antrenman yok';
}

const runPlan=x=>'Yaklaşık '+Math.round(runKcal(x))+' kcal';
function runCard(){
 const x=suggestRun(),open=!x.k||ACT.run;
 return'<section class="card ex" data-ex="run"><div class="ex__head"><div><h3>Koşu bandı</h3><p class="ex__plan"><b id="run-kcal">'+runPlan(x)+'</b></p><p class="ex__plan">Yaptıysan hız, eğim ve süreyi gir.</p></div>'+GymMoves.svg('run')+'</div>'+
  '<div class="sets"><div class="set set--run'+(x.k?' done':'')+(open?' open':'')+'" data-i="0">'+
  (open?'<div class="set__wheels">'+wheelHTML('km/sa','v',x.v,'Koşu bandı')+wheelHTML('%','g',x.g,'Koşu bandı eğimi')+wheelHTML('dk','m',x.m,'Koşu bandı')+'</div>'
       :'<button type="button" class="set__text" data-open="1" aria-label="Koşu bandını değiştir"><b>'+runText(x)+'</b></button>')+
  '<button type="button" class="chk" aria-label="Koşu bandı tamam" aria-pressed="'+!!x.k+'"><i>'+icon('tick')+'</i></button></div></div></section>';
}

function vToday(){
 const d=day(curDay()),nd=nextDay(),w=week();
 let h='<div class="days">'+DAYS.map((x,i)=>'<button type="button" class="day'+(x.id===nd?' day--next':'')+'" data-c="'+x.id+'" data-day="'+x.id+'" aria-pressed="'+(x.id===d.id)+'">'+dayIcon(x.id)+'<span class="day__n">'+x.ex.reduce((a,e)=>a+setsFor(e),0)+' <small>set</small></span><span class="day__name">'+esc(x.name)+'<small>'+(x.id===nd?'Sırada':x.opt?'Opsiyonel':(i+1)+'. gün')+'</small></span></button>').join('')+'</div>';
 h+='<div class="card sum" data-c="'+d.id+'"><div class="line"><svg class="ring" viewBox="0 0 80 80" aria-hidden="true"><circle cx="40" cy="40" r="33"/><circle cx="40" cy="40" r="33" pathLength="100" stroke-dasharray="0 200"/></svg><div><b class="sum__n"></b><p class="prog"></p></div></div>'+
  '<div class="line"><span class="badge" style="--badge:var(--deep)"><b>'+w+'</b></span><div><b>Hafta '+w+' / 6</b><p>'+BLOCK[w]+'</p></div></div>'+
  '<div class="line"><span class="badge" style="--badge:#d70015">'+icon('heat')+'</span><div><b>Isınma</b><p>'+esc(d.warm)+'</p></div></div>'+(!S.draft&&S.hist.length&&S.hist[S.hist.length-1].d===today()?healthLink(S.hist.length-1):'')+'</div>';
 h+='<h2 class="section">Hareketler</h2><div class="exercises" data-c="'+d.id+'">'+d.ex.map(e=>{const p=ssOf(e.id);return!p?exCard(e):d.ex.find(x=>p.includes(x.id))===e?ssCard(p):''}).join('')+'</div>';
 h+='<h2 class="section">Kardiyo</h2><div class="exercises" data-c="run">'+runCard()+'</div>';
 h+='<button type="button" class="main-btn" id="fin">Antrenmanı bitir</button>';
 return h;
}

// Name, plan, drawing, last time and form tip of an exercise
function exHead(e){
 const u=unitsOf(e),last=lastFor(e.id);
 let h='<div class="ex__head"><div><h3>'+esc(e.n)+'</h3><p class="ex__plan"><b>'+setsFor(e)+' × '+esc(e.r)+'</b>, dinlenme '+mmss(e.rest)+'</p><button type="button" class="ex__tip" data-hint="'+e.id+'" aria-expanded="false" aria-controls="h-'+e.id+'">'+icon('info')+'Form ipucu</button></div>'+GymMoves.svg(e.id)+'</div>';
 if(e.note)h+='<p class="ex__note">'+esc(e.note)+'</p>';
 if(last){
  // Only for weights: the SkiErg logs calories and seconds.
  const tr=u[0].includes('kg')&&topRep(e.r),up=tr&&last.sets.length>=e.s&&last.sets.every(x=>+x.r>=tr);
  h+='<p class="ex__last">Son ('+ago(last.d)+'): '+last.sets.map(setText).join(', ')+(up?'<span class="ex__up">Kiloyu artır</span>':'')+'</p>';
 }
 return h+'<div class="hint" id="h-'+e.id+'" hidden>'+esc(e.h)+'</div>';
}
// One set, on top of the delete button that a swipe to the left uncovers
function setRow(e,s,open,named){
 const u=unitsOf(e),x=suggest(e,s),no=s+1,who=named?esc(e.n)+', ':'',name=named?'<span class="set__name">'+esc(e.n)+'</span>':'';
 return'<div class="swipe"><div class="set'+(x.k?' done':'')+(open?' open':'')+'" data-ex="'+e.id+'" data-i="'+s+'"><span class="set__n">'+no+'</span>'+
  (open?'<div class="set__wheels">'+name+wheelHTML(u[0],'w',x.w,who+no+'. set')+wheelHTML(u[1],'r',x.r,who+no+'. set')+(timed(e)&&!x.k?'<button type="button" class="set__go" data-run="'+e.id+'">'+icon('play')+'Sesli başlat</button>':'')+'</div>'
       :'<button type="button" class="set__text" data-open="'+s+'" aria-label="'+who+no+'. seti değiştir">'+name+'<b>'+esc(x.w)+'</b> '+u[0]+' × <b>'+esc(x.r)+'</b> '+u[1]+'</button>')+
  '<button type="button" class="chk" aria-label="'+who+no+'. set tamam" aria-pressed="'+!!x.k+'"><i>'+icon('tick')+'</i></button></div>'+
  '<button type="button" class="swipe__del" data-cut="'+s+'" data-ex="'+e.id+'" aria-label="'+who+no+'. seti sil">Sil</button></div>';
}
function exCard(e){
 const ds=draftSets(e.id),n=setCount(e),list=day(curDay()).ex;
 let act=ACT[e.id];if(act===undefined)for(act=0;act<n&&(ds[act]||{}).k;)act++;
 let h='<section class="card ex" data-ex="'+e.id+'">'+exHead(e)+'<div class="sets">';
 for(let s=0;s<n;s++)h+=setRow(e,s,s===act);
 h+='</div><button type="button" class="add" data-add="'+e.id+'">Set ekle</button>';
 // A pair taken apart can be put together again, from the upper one
 if(!ssOf(e.id))list.slice(list.indexOf(e)+1).filter(x=>ssCut(e.id,x.id)&&!ssOf(x.id)).forEach(x=>{h+='<button type="button" class="add" data-join="'+e.id+'+'+x.id+'">'+esc(x.n)+' ile süper set yap</button>'});
 return h+'</section>';
}
function ssCard(p){
 const key=p.join('+'),n=p.map(id=>setCount(EX[id])),rows=[];
 for(let s=0;s<Math.max(n[0],n[1]);s++)p.forEach((id,j)=>{if(s<n[j])rows.push([id,s])});
 let act=ACT[key];if(act===undefined)act=(rows.find(r=>!(draftSets(r[0])[r[1]]||{}).k)||[]).join(':');
 return'<section class="card ex ex--ss" data-ex="'+key+'"><div class="ss"><b><span class="ss__bolt">'+icon('bolt')+'</span>Süper set</b><button type="button" data-split="'+key+'">Ayır</button></div>'+
  '<div class="ss__heads">'+p.map(id=>'<div>'+exHead(EX[id])+'</div>').join('')+'</div><div class="sets">'+
  rows.map(r=>setRow(EX[r[0]],r[1],r.join(':')===act,true)).join('')+'</div><button type="button" class="add" data-add="'+key+'">Tur ekle</button></section>';
}

function vHist(){
 if(!S.hist.length)return'<p class="card empty"><b>Henüz kayıt yok</b>İlk antrenmanı bitirince burada görünecek.</p>';
 const wkAgo=S.hist.filter(x=>dayDiff(x.d,today())<7);
 const count=x=>Object.values(x.sets).reduce((a,y)=>a+y.length,0);
 let h='<dl class="stats"><div><dt><b>Antrenman</b>son 7 gün</dt><dd>'+wkAgo.length+'</dd></div><div><dt><b>Set</b>son 7 gün</dt><dd>'+wkAgo.reduce((a,x)=>a+count(x),0)+'</dd></div><div><dt><b>Antrenman</b>toplam</dt><dd>'+S.hist.length+'</dd></div></dl><h2 class="section">Antrenmanlar</h2><div class="card">';
 for(let i=S.hist.length-1;i>=0;i--){
  const x=S.hist[i];
  h+='<details class="log"><summary data-c="'+esc(x.day)+'">'+dayIcon(x.day)+'<div><b>'+(x.day==='run'?'Koşu bandı':esc(day(x.day).name))+'</b><span class="soft">'+fmt(x.d)+(count(x)?', '+count(x)+' set':'')+', '+energy(x).min+' dk, ~'+energy(x).kcal+' kcal</span></div>'+icon('next')+'</summary><div class="log__body">';
  Object.keys(x.sets).forEach(id=>{const e=EX[id];h+='<p><b>'+esc(e?e.n:id)+'</b><span class="soft">'+x.sets[id].map(setText).join(', ')+'</span></p>'});
  if(x.run)h+='<p><b>Koşu bandı</b><span class="soft">'+runText(x.run)+', ~'+Math.round(runKcal(x.run))+' kcal</span></p>';
  h+=healthLink(i)+'<button type="button" data-del="'+i+'">Kaydı sil</button></div></details>';
 }
 return h+'</div>';
}

function vSet(){
 const btn=(id,text,c)=>'<button type="button" class="line line--'+c+'" id="'+id+'">'+text+'</button>';
 return '<div class="settings"><div class="card"><div class="line"><span>Tema</span><div class="switch">'+[['auto','Otomatik'],['light','Açık'],['dark','Koyu']].map(t=>'<button type="button" data-theme-set="'+t[0]+'"'+(theme()===t[0]?' aria-current':'')+'>'+t[1]+'</button>').join('')+'</div></div>'+
  pickLine('Kilo artışı','id="s-step"',[.5,1,2,2.5,5].map(x=>[x,String(x).replace('.',',')+' kg']),S.step)+
  '<label class="line"><span>Otomatik süper set</span><input type="checkbox" class="toggle" id="s-ss"'+(S.ss?' checked':'')+'></label></div>'+
  '<p class="foot">Aynı gündeki iki hareketi sırayla işaretlersen tek pencerede birleşirler. Karttaki Ayır ile o antrenman için ayırabilirsin.</p>'+
  '<div class="card">'+pickLine('Son antrenman','id="s-last"',[['','Hiçbiri']].concat(DAYS.map(d=>[d.id,esc(d.name)])),S.last)+
  '<label class="line"><span>4. günü sıraya kat</span><input type="checkbox" class="toggle" id="s-inc4"'+(S.inc4?' checked':'')+'></label></div>'+
  '<p class="foot">Sıradaki gün son antrenmanına göre belirlenir. 4. gün tüm vücut pump.</p>'+
  '<div class="card"><label class="line"><span>Blok başlangıcı</span><input type="date" id="s-block" value="'+esc(S.block)+'"></label>'+btn('s-reblock','Bloğu bugün başlat','blue')+'</div>'+
  '<p class="foot">6 haftalık bloğun '+week()+'. haftasındasın.</p>'+
  '<div class="card">'+pickLine('Vücut ağırlığın','id="s-kg"',[['','Seçilmedi']].concat(Array.from({length:111},(_,i)=>[i+40,(i+40)+' kg'])),S.kg)+
  btn('s-prompt','Apple Sağlık promptunu kopyala','blue')+'<details class="line-more"><summary class="line line--blue">Apple Sağlık kestirmesini kur</summary><ol><li>iOS 27 ve Apple Intelligence varsa: promptu kopyala, Kestirmeler\'de yeni kestirme açıp kutuya yapıştır, adının <b>Gym</b> olduğuna bak. Yoksa aşağıdaki adımlarla elle kur.</li><li>iPhone\'da Kestirmeler\'i aç, yeni bir kestirme oluştur ve adını <b>Gym</b> koy.</li><li><b>Girişten Sözlüğü Al</b> eylemini ekle, girişi <b>Kestirme Girişi</b> yap.</li><li><b>Sözlük Değerini Al</b> ekle, anahtara <b>dakika</b> yaz.</li><li>Bir tane daha <b>Sözlük Değerini Al</b> ekle, anahtara <b>kalori</b> yaz, kaynağını 2. adımdaki <b>Sözlük</b> yap.</li><li><b>Antrenman Kaydet</b> ekle. Türü kuvvet antrenmanı seç, süreye <b>dakika</b> değerini (birimi dakika), kaloriye <b>kalori</b> değerini (birimi cal değil, kcal), mesafeye <b>0</b> koy. Mesafe boş kalırsa kestirme hata verir.</li><li>Antrenmanı bitirince <b>Sağlık\'a ekle</b>\'ye dokun, ilk seferde izin ver.</li></ol></details></div>'+
  '<p class="foot">Kalori kaba bir tahmindir'+(S.kg?'':' ve ağırlığını seçene kadar '+KG+' kg\'ye göre hesaplanır')+'. Kiloyu her dumbbell için ayrı, tekrarı her taraf için ayrı yazdığını varsayar. Dinlenirken yaktığın kalori dahil değildir.</p>'+
  '<div class="card">'+btn('s-exp','Yedek indir','blue')+btn('s-imp','Yedek yükle','blue')+'<input type="file" id="s-file" accept="application/json,.json" hidden></div>'+
  '<p class="foot">Kayıtlar sadece bu tarayıcıda durur. Telefon değiştirirsen ya da tarayıcı verisini silersen gider, ara sıra yedek al.</p>'+
  '<div class="card">'+(S.draft?btn('s-drop','Yarım antrenmanı sil','red'):'')+btn('s-reset','Her şeyi sıfırla','red')+'</div></div>';
}

/* ---------- Backup ---------- */
// On the phone the share sheet saves the file (a page on the home screen has no
// downloads list); elsewhere it is a normal download.
function backup(){
 const file=new File([JSON.stringify(S,null,1)],'gym-yedek-'+today()+'.json',{type:'application/json'});
 const download=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(file);a.download=file.name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),1000)};
 if(matchMedia('(pointer: coarse)').matches&&navigator.canShare&&navigator.canShare({files:[file]}))navigator.share({files:[file]}).catch(e=>{if(e.name!=='AbortError')download()});
 else download();
}

/* ---------- A set is done: save it, look for a superset, start the rest ---------- */
function setDone(ex,i,v){
 put(ex,i,v);delete ACT[cardOf(ex)];
 const joined=ssFind(ex);save();
 if(TAB==='today'){
  if(joined){render();const c=$('.ex[data-ex="'+cardOf(ex)+'"]'),o=c.querySelector('.set.open');c.classList.add('is-new');if(o)o.scrollIntoView({block:'center'})}
  else renderEx(ex);
 }
 if(joined)toast('Süper set açıldı');
 buzz(30);
 const rest=restAfter(ex,i);if(rest)startTimer(rest);else{unlockAudio();stopTimer()}
}

/* ---------- Deleting a set: swipe it to the left ---------- */
// One set more or less than now, for this workout only
function resize(id,by){const d=ensureDraft(),e=EX[id];d.add[id]=setCount(e)+by-setsFor(e)}
function cutSet(id,i){
 const d=ensureDraft(),sets=d.sets[id],before=[sets&&sets.slice(),d.add[id]];
 resize(id,-1);if(sets)sets.splice(i,1);
 delete ACT[cardOf(id)];save();renderEx(id);
 toast('Set silindi',()=>{
  if(S.draft!==d)return;
  if(before[0])d.sets[id]=before[0];else delete d.sets[id];
  if(before[1]===undefined)delete d.add[id];else d.add[id]=before[1];
  delete ACT[cardOf(id)];save();if(TAB==='today')renderEx(id);
 });
}
const DEL=84; // width of the delete button, same as in gym.css
let SW=null,swiped=false; // the row under the finger; whether the coming click belongs to a swipe
function slide(row,x){row.classList.toggle('is-open',x<0);row.firstElementChild.style.transform=x?'translateX('+x+'px)':''}
$('#view').addEventListener('pointerdown',e=>{
 swiped=false;SW=null;
 const row=e.target.closest('.swipe'),was=row&&row.classList.contains('is-open');
 document.querySelectorAll('.swipe.is-open').forEach(r=>{if(r!==row)slide(r,0)});
 // The wheels are scrolled sideways themselves, so a swipe starts beside them
 if(!row||e.button||e.target.closest('.wheel,.swipe__del'))return;
 SW={row,id:e.pointerId,x:e.clientX,y:e.clientY,from:was?-DEL:0,to:0,on:false};
});
$('#view').addEventListener('pointermove',e=>{
 if(!SW||e.pointerId!==SW.id)return;
 const dx=e.clientX-SW.x,dy=e.clientY-SW.y,set=SW.row.firstElementChild;
 if(!SW.on){
  if(Math.hypot(dx,dy)<8)return;
  if(Math.abs(dy)>=Math.abs(dx)){SW=null;return}
  SW.on=true;set.setPointerCapture(e.pointerId);set.classList.add('is-held');
 }
 SW.to=Math.min(0,SW.from+dx);slide(SW.row,SW.to);
});
function endSwipe(e){
 if(!SW||e.pointerId!==SW.id)return;
 const {row,on,from,to}=SW,set=row.firstElementChild;SW=null;
 if(!on){if(from){slide(row,0);swiped=true}return} // a tap closes an open row
 swiped=true;set.classList.remove('is-held');
 if(e.type==='pointercancel')slide(row,0);
 else if(-to>row.offsetWidth*.55)cutSet(set.dataset.ex,+set.dataset.i);
 else slide(row,-to>DEL/2?-DEL:0);
}
$('#view').addEventListener('pointerup',endSwipe);
$('#view').addEventListener('pointercancel',endSwipe);
$('#view').addEventListener('click',e=>{if(swiped){swiped=false;e.stopPropagation();e.preventDefault()}},true);

/* ---------- Events ---------- */
document.querySelector('nav').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;TAB=b.dataset.tab;render();scrollTo(0,0)});

$('#view').addEventListener('change',e=>{
 const t=e.target;
 if(t.id==='s-last'){S.last=t.value||null;S.lastDate=t.value?today():null;S.cur=null;save();toast('Sıradaki: '+day(nextDay()).name)}
 else if(t.id==='s-kg'){S.kg=+t.value||null;save();render()}
 else if(t.id==='s-step'){S.step=+t.value;save()}
 else if(t.dataset.matSet){S.mat[t.dataset.matSet]=+t.value;save();render()}
 else if(t.id==='s-ss'){S.ss=t.checked;save()}
 else if(t.id==='s-inc4'){S.inc4=t.checked;save()}
 else if(t.id==='s-block'&&t.value){S.block=t.value;save();render()}
 else if(t.id==='s-file'&&t.files[0]){const r=new FileReader();r.onload=()=>{try{const o=JSON.parse(r.result);if(o.v!==1||!Array.isArray(o.hist))throw 0;S=Object.assign(fresh(),o);save();render();toast('Yedek yüklendi')}catch(x){toast('Geçersiz dosya')}};r.readAsText(t.files[0])}
});

$('#view').addEventListener('click',e=>{
 const a=e.target.closest('[data-health]');
 if(a){S.hist[+a.dataset.health].h=1;save();return}
 const t=e.target,b=t.closest('button');if(!b)return;
 if(b.dataset.day){
  if(S.draft&&S.draft.day!==b.dataset.day){if((doneCount()||draftRun().k)&&!confirm('Bugünkü kayıtlar silinip gün değiştirilsin mi?'))return;S.draft=null}
  S.cur=b.dataset.day;save();render();return}
 if(b.dataset.hint){const h=$('#h-'+b.dataset.hint);h.hidden=!h.hidden;b.setAttribute('aria-expanded',!h.hidden);return}
 if(b.dataset.open){const ex=exOf(b);if(ex==='run')ACT.run=1;else openSet(ex,+b.dataset.open);renderEx(ex);return}
 if(b.dataset.themeSet){setTheme(b.dataset.themeSet);render();return}
 if(b.dataset.mat){b.dataset.mat==='start'?matStart():b.dataset.mat==='hold'?matHold():matStop();return}
 if(b.dataset.add){const ids=b.dataset.add.split('+');ids.forEach(id=>resize(id,1));save();renderEx(ids[0]);return}
 if(b.dataset.run){runStart(b.dataset.run);return}
 if(b.dataset.cut){cutSet(b.dataset.ex,+b.dataset.cut);return}
 if(b.dataset.split){ssSplit(ssOf(b.dataset.split.split('+')[0]));render();return}
 if(b.dataset.join){const p=b.dataset.join.split('+');ssJoin(p[0],p[1]);render();$('.ex[data-ex="'+cardOf(p[0])+'"]').classList.add('is-new');return}
 if(b.classList.contains('chk')){
  if(b.closest('.ex').dataset.ex==='run'){
   const v=suggestRun(),was=v.k,row=b.closest('.set');row.querySelectorAll('.wheel').forEach(w=>{readWheel(w);v[w.dataset.f]=+w.dataset.v});
   v.k=was&&!row.classList.contains('open')?0:1;delete ACT.run;putRun(v);renderEx('run');return}
  const row=b.closest('.set'),ex=exOf(row),i=+row.dataset.i,v=suggest(EX[ex],i),was=v.k,open=row.classList.contains('open');
  row.querySelectorAll('.wheel').forEach(w=>{readWheel(w);v[w.dataset.f]=w.dataset.v});
  // An open finished set is only being corrected: the check closes it. Otherwise it ticks or unticks.
  v.k=was&&!open?0:1;put(ex,i,v);
  if(v.k&&!was)setDone(ex,i,v);else{if(v.k)delete ACT[cardOf(ex)];else openSet(ex,i);renderEx(ex)}
  return}
 if(b.id==='fin'){
  if(!doneCount()&&!draftRun().k)return toast('Önce en az bir seti işaretle');
  const x=draftDone();S.hist.push(x);
  if(x.day!=='run'){S.last=x.day;S.lastDate=today()} // a run alone does not use up the day
  S.draft=null;S.cur=null;save();stopTimer();Object.keys(ACT).forEach(k=>delete ACT[k]);
  if(!M.on)try{WL&&WL.release()}catch(x){}
  render();scrollTo(0,0);toast('Kaydedildi. Sıradaki: '+day(nextDay()).name);return}
 if(b.dataset.del){if(confirm('Bu kayıt silinsin mi?')){S.hist.splice(+b.dataset.del,1);save();render()}return}
 if(b.id==='s-reblock'){S.block=today();save();render();toast('Blok 1. haftadan başladı');return}
 if(b.id==='s-prompt'){(navigator.clipboard?navigator.clipboard.writeText(PROMPT):Promise.reject()).then(()=>toast('Prompt kopyalandı'),()=>toast('Kopyalanamadı'));return}
 if(b.id==='s-exp'){backup();return}
 if(b.id==='s-imp'){$('#s-file').click();return}
 if(b.id==='s-drop'){if(confirm('Yarım antrenman silinsin mi?')){S.draft=null;save();render()}return}
 if(b.id==='s-reset'){if(confirm('Tüm geçmiş silinecek. Emin misin?')){S=fresh();save();render()}return}
});

render();
if(S.draft)wake();
// Ask the browser not to clear the log when it is short on space.
if(navigator.storage&&navigator.storage.persist)navigator.storage.persist().catch(()=>{});
})();
