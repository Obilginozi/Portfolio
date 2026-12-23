/*
 * Gym page (/gym/): workout program, set log and rest timer.
 *
 * There is no server. Everything lives in this browser's localStorage under
 * "gym.v1"; Ayarlar can save it to a file and load it back. To change the
 * program, edit DAYS: s = sets, r = reps, rest = seconds, iso = gets an extra
 * set in weeks 3-4, u = units of the two fields, h = form tip. Keep an
 * exercise's id: its history and its drawing (gym-moves.js) are found by it.
 */
(function () {
"use strict";

/* ---------- Program ---------- */
const DAYS=[
{id:'gs',name:'Göğüs & Sırt',warm:'5 dk SkiErg. İlk iki harekete 1–2 hafif ısınma seti.',ex:[
 {id:'gs1',n:'Incline dumbbell press',s:4,r:'6–8',rest:150,h:'Sehpa 30–45°. Kürek kemiklerini geriye-aşağı sabitle, dirsekler gövdeye ~45°. Dumbbell\'ları üst göğse indir, altta göğüste esnemeyi hisset.'},
 {id:'gs2',n:'Ağırlıklı barfiks',s:4,r:'5–8',rest:150,u:['+kg','tkr'],h:'Dumbbell\'ı ayak bileklerinle sıkıştır. Önce kürekleri aşağı çek, sonra göğsü bara götür. Altta tam asıl, sallanma yok.'},
 {id:'gs3',n:'Düz sehpa dumbbell press',s:3,r:'8–10',rest:120,h:'Ayaklar yerde sabit, hafif bel kavisi. Dumbbell\'ları göğüs hizasına indir, yukarıda hafif birbirine yaklaştır ama çarpıştırma.'},
 {id:'gs4',n:'Tek kol dumbbell row',s:3,r:'8–10',rest:90,h:'Diz ve el sehpada, sırt düz. Dumbbell\'ı kalçana doğru yay çizerek çek, dirsek yukarı değil geriye gitsin. Altta omuz öne uzasın.'},
 {id:'gs5',n:'Kablo fly (aşağıdan yukarı)',s:3,r:'12–15',rest:60,iso:1,h:'Makaralar en altta. Dirsekler hafif bükük ve sabit, elleri göğüs hizasında birleştir. Üst göğsü sık.'},
 {id:'gs6',n:'Diz üstü tek kol kablo pulldown',s:3,r:'10–12',rest:75,iso:1,h:'Makara en üstte, tek diz yerde. Dirseği kalçana doğru çek, gövde dönmesin. Üstte lat\'ın tam uzasın.'},
 {id:'gs7',n:'Rope straight-arm pulldown',s:2,r:'15',rest:60,iso:1,h:'Kollar neredeyse düz, kalçadan hafif öne eğil. İpi uyluklara kadar indir; tricepsle değil lat\'larla çek.'}
]},
{id:'bacak',name:'Bacak & Karın',warm:'5 dk kürek. Bulgarian\'dan önce hafif kiloyla 1–2 ısınma seti.',ex:[
 {id:'b1',n:'Bulgarian split squat',s:4,r:'6–8',rest:150,h:'Arka ayak sehpada, ön ayak ~1 büyük adım önde. Gövde hafif öne = kalça, dik = quad. Arka diz yere yaklaşana kadar in.'},
 {id:'b2',n:'Dumbbell RDL',s:4,r:'6–8',rest:150,h:'Dizler hafif bükük ve sabit. Kalçayı geriye it, dumbbell\'lar bacağa sürtünerek insin. Hamstring gerilince dur, sırt hep nötr.'},
 {id:'b3',n:'Topuk yüksek goblet squat',s:3,r:'10–12',rest:90,h:'Topukların altına 2.5–5 kg plaka. Dumbbell göğüste dikey. Dik gövdeyle en derine in; dizler öne gidebilir.'},
 {id:'b4',n:'Dumbbell hip thrust',s:3,r:'10–12',rest:90,h:'Kürek kemiğinin alt ucu sehpada, dumbbell kalça kemiğinde (altına havlu). Çene göğüste, üstte 1 sn kalçayı sık, bel çukurlaşmasın.'},
 {id:'b5',n:'Step-up',s:2,r:'10',rest:75,h:'Tüm ayak tabanı sehpada. Sadece öndeki bacakla it, arka ayakla zıplama. İnişi kontrollü yap.'},
 {id:'b6',n:'Tek bacak calf raise',s:4,r:'10–15',rest:60,iso:1,h:'Plaka ya da basamak kenarında tek ayak. Altta 2 sn tam esnet, üstte 1 sn sık. Sekme yok.'},
 {id:'b7',n:'Asılı leg raise',s:3,r:'12',rest:60,iso:1,u:['+kg','tkr'],h:'Sallanmadan asıl. Sadece bacakları kaldırma; pelvisi yukarı kıvır. Yavaş indir.'},
 {id:'b8',n:'Kablo crunch',s:3,r:'15',rest:60,iso:1,h:'İp üst makarada, diz çök. Kalça sabit, kaburgaları pelvise doğru kıvır. Kollarla çekme.'}
]},
{id:'ok',name:'Omuz & Kol',warm:'5 dk SkiErg + 2 hafif face pull seti. Press\'e 2 ısınma seti.',ex:[
 {id:'o1',n:'Oturarak dumbbell press',s:4,r:'5–7',rest:150,note:'Son set rest-pause: tükenince 15 sn nefes, tekrar tüken.',h:'Sehpa ~80°. Dumbbell\'lar kulak hizasına insin, önkollar dik. Üstte kilitlemeden dur, bel sehpadan kalkmasın.'},
 {id:'o2',n:'Yaslanarak tek kol lateral',s:4,r:'8–10',rest:90,iso:1,note:'Setin sonunda alt yarıda partial tekrarlar.',h:'Bir elle direğe tutun, gövdeyi yana yatır. Dirsek hafif bükük ve elden önde. Omuz hizasına kadar; trapez çalışmasın.'},
 {id:'o3',n:'Incline rear delt raise',s:3,r:'10–12',rest:75,iso:1,h:'Göğüs ~30° incline sehpada. Kollar hafif bükük, yanlara aç. Kürekleri sıkıştırma; arka omuzla kaldır.'},
 {id:'o4',n:'Incline dumbbell curl',s:4,r:'6–8',rest:90,iso:1,note:'İniş 3 sn.',h:'Sehpa 45–60°, kollar gövdenin arkasında sarkık. Dirsek sabit, avuç yukarı döner. Altta tam uzat.'},
 {id:'o5',n:'Dumbbell skull crusher',s:4,r:'6–8',rest:90,iso:1,h:'Düz sehpada. Dumbbell\'ları alına değil başın arkasına indir. Üst kol hafif geriye eğik ve sabit.'},
 {id:'o6',n:'Bayesian kablo curl',s:3,r:'8–10',rest:75,iso:1,h:'Makara en altta, sırtın makaraya dönük, bir adım öne. Kol gövdenin arkasından başlar; dirsek sabit kalsın.'},
 {id:'o7',n:'Overhead rope extension',s:3,r:'8–10',rest:75,iso:1,h:'Makaraya arkanı dön, hafif öne eğil. Dirsekler kulak yanında sabit; ipi ileri uzat, en uzamış noktada 2 sn esnet.'},
 {id:'o8',n:'Face pull',s:2,r:'15',rest:60,iso:1,h:'İp göz hizasında. Elleri kulaklara doğru çek, sonda başparmaklar geriye dönsün. 1 sn tut.'}
]},
{id:'pump',name:'Tüm vücut pump',opt:1,warm:'5 dk kürek. Hafif, temposu yüksek bir gün.',ex:[
 {id:'p1',n:'Barfiks',s:3,r:'MAX',rest:90,u:['+kg','tkr'],h:'Tam aralık: altta tam asıl, üstte göğüs bara. Tükenmeye 1 tekrar kala dur.'},
 {id:'p2',n:'Incline dumbbell press',s:3,r:'10–12',rest:75,h:'Ağır günden daha hafif, akıcı tempo. Altta esnemeyi hisset.'},
 {id:'p3',n:'Goblet squat',s:3,r:'12–15',rest:75,h:'Dumbbell göğüste, dik gövde, derin in.'},
 {id:'p4',n:'Kablo lateral (myo-reps)',s:2,r:'15–20+',rest:60,iso:1,note:'Aktivasyon 15–20, sonra 5 nefes / 3–5 tekrarlık mini setler ×4.',h:'Makara en altta, kablo vücudun önünden geçsin. Dirsek önde, omuz hizasına kadar.'},
 {id:'p5',n:'Superset: kablo curl + rope pushdown',s:3,r:'12–15',rest:60,iso:1,u:['kg','tkr'],h:'Curl\'ün hemen ardından dinlenmeden pushdown. İkisinde de dirsekler gövdeye yapışık.'},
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
function fresh(){return{v:1,last:null,lastDate:null,inc4:true,block:today(),step:2.5,mat:{n:6,w:90,r:25},hist:[],draft:null,cur:null}}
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
function lastFor(id){for(let i=S.hist.length-1;i>=0;i--){const x=S.hist[i].sets[id];if(x&&x.length)return{d:S.hist[i].d,sets:x}}return null}
function topRep(r){const m=String(r).match(/(\d+)\D*$/);return m?+m[1]:null}
let toastT;function toast(m){const t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(toastT);toastT=setTimeout(()=>t.classList.remove('on'),2200)}

/* ---------- Wake lock ---------- */
let WL=null;
async function wake(){try{if('wakeLock' in navigator&&!WL&&(S.draft||M.on)){WL=await navigator.wakeLock.request('screen');WL.addEventListener('release',()=>WL=null)}}catch(e){}}
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'){wake();tick();matTick()}});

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
function matHold(){if(M.held){unlockAudio();M.t0=Date.now()-M.held*1000;M.held=0;wake()}else M.held=matTime();render()}
function matStop(){clearInterval(M.id);M.on=false;M.held=0;if(!S.draft)try{WL&&WL.release()}catch(e){}if(TAB==='mat')render()}
function matTick(){
 if(!M.on)return;const t=matTime();
 // A sound that is already late (the phone was locked) is skipped, not played.
 for(;!M.held&&M.cue<M.cues.length&&M.cues[M.cue][0]<=t;M.cue++){const c=M.cues[M.cue];if(t-c[0]<.7){tone(c[1],c[2]);try{navigator.vibrate&&navigator.vibrate(c[2]*400)}catch(e){}}}
 if(t>=M.end){matStop();toast('Mat bitti, eline sağlık');return}
 const el=$('#mat');if(!el)return;
 const p=M.plan.filter(x=>x.at<=t).pop(),left=Math.ceil(p.at+p.len-t);
 el.dataset.k=p.k;
 $('#mat-l').textContent=M.held?'Durdu':p.k==='work'?'Çalış, '+p.i+'. tur':p.k==='rest'?'Dinlen':'Hazırlan';
 $('#mat-v').textContent=mmss(left);
 el.style.setProperty('--done',Math.min(1,(t-p.at)/p.len).toFixed(4));
 document.querySelectorAll('.weeks--mat span').forEach((x,i)=>{x.className=i+1<p.i||(i+1===p.i&&p.k==='rest')?'is-past':i+1===p.i?'is-now':''});
}
function vMat(){
 const {n,w,r}=S.mat;
 let h='<div class="mat"><div class="weeks weeks--mat" style="grid-template-columns:repeat('+n+',1fr)" role="img" aria-label="'+n+' tur">'+'<span></span>'.repeat(n)+'</div>'+
  '<div class="mat__panel" id="mat" data-k="idle"><div class="mat__fill"></div><p id="mat-l">'+n+' tur, arada '+r+' sn dinlenme</p><p class="mat__time" id="mat-v">'+mmss(w)+'</p><div class="mat__bar"><i></i></div></div>'+
  '<div class="mat__keys"><button type="button" class="round" data-mat="stop"'+(M.on?'':' disabled')+'>Bitir</button>'+
  (M.on&&!M.held?'<button type="button" class="round round--hold" data-mat="hold">Duraklat</button>':'<button type="button" class="round round--go" data-mat="'+(M.on?'hold':'start')+'">'+(M.on?'Devam et':'Başlat')+'</button>')+'</div>';
 if(M.on)return h+'</div>';
 const range=(a,b,s)=>{const o=[];for(let v=a;v<=b;v+=s)o.push(v);return o};
 const pick=(f,label,vals,show)=>pickLine(label,'data-mat-set="'+f+'"',vals.map(v=>[v,show(v)]),S.mat[f]);
 return h+'<div class="card">'+pick('n','Tur',range(1,12,1),v=>v)+pick('w','Çalışma',range(15,300,15),mmss)+pick('r','Dinlenme',range(5,120,5),v=>v+' sn')+'</div><p class="foot">Toplam '+mmss(n*w+(n-1)*r)+'. Her turun ilk ve son 3 saniyesinde ses çalar.</p></div>';
}

/* ---------- Draft ---------- */
function ensureDraft(){if(!S.draft){S.draft={day:curDay(),start:Date.now(),sets:{},add:{}};S.cur=null;save();wake()}return S.draft}
const draftSets=id=>(S.draft&&S.draft.sets[id])||[];
function doneCount(){if(!S.draft)return 0;let n=0;Object.values(S.draft.sets).forEach(a=>a.forEach(x=>{if(x&&x.k)n++}));return n}

/* ---------- Views ---------- */
let TAB='today';

/* ---------- Wheels: weight and reps are scrolled sideways, not typed ---------- */
const ITEM=58; // width of one value in px, same as --item in gym.css
const ACT={}; // exercise id -> set opened by hand; otherwise the first unfinished set
const unitsOf=e=>e.u||['kg','tkr'];
// What a set starts from: today's entry, else last time's, following a weight changed today.
function suggest(e,i){
 const x=draftSets(e.id)[i]||{},last=lastFor(e.id),at=j=>last&&(last.sets[j]||last.sets[last.sets.length-1])||{};
 let prev=null,j=i-1;for(;j>=0;j--){const y=draftSets(e.id)[j];if(y&&y.k){prev=y;break}}
 const u=unitsOf(e)[0],w0=u==='+kg'?'0':u==='kal'?'5':'10',r0=(String(e.r).match(/\d+/)||['8'])[0];
 const w=prev&&prev.w!==at(j).w?prev.w:at(i).w||(prev&&prev.w);
 return{w:x.w||w||w0,r:x.r||at(i).r||(prev&&prev.r)||r0,k:x.k?1:0};
}
function wheelValues(unit,cur){
 const kg=unit.includes('kg'),step=kg?S.step:1,min=kg||unit==='kal'?0:1,max=Math.max(kg?100:unit==='tkr'?30:60,Math.ceil(cur)+10);
 const a=[];for(let v=min;v<=max;v+=step)a.push(v);
 if(!a.includes(cur)){a.push(cur);a.sort((x,y)=>x-y)}
 return a;
}
function wheelHTML(unit,f,v,n){return'<div class="wheel" data-f="'+f+'" data-unit="'+unit+'" data-v="'+esc(v)+'"><div class="wheel__track" tabindex="0" role="slider" aria-label="'+n+'. set, '+unit+'"></div><span class="wheel__unit" aria-hidden="true">'+unit+'</span></div>'}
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
 const ex=el.closest('.ex').dataset.ex,i=+el.closest('.set').dataset.i;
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
 const old=$('[data-ex="'+id+'"]'),open=!$('#h-'+id).hidden;
 old.outerHTML=exCard(EX[id]);
 const el=$('[data-ex="'+id+'"]');initWheels(el);GymMoves.start(el);
 if(open)el.querySelector('[data-hint]').click();
 showProgress();
}
function render(){
 $('#dt').textContent=new Date().toLocaleDateString('tr-TR',{weekday:'long',day:'numeric',month:'long'});
 document.querySelectorAll('nav button').forEach(b=>{const on=b.dataset.tab===TAB;b.toggleAttribute('aria-current',on);if(on)$('h1').textContent=b.textContent.trim()});
 $('#view').innerHTML=TAB==='today'?vToday():TAB==='mat'?vMat():TAB==='hist'?vHist():vSet();
 initWheels($('#view'));GymMoves.start($('#view'));
 if(TAB==='today')showProgress();
 matTick();
}

// Icons in a 24 box, drawn as lines
const ICON={
 tick:'<path d="M5 12.5l4.5 4.5L19 7.5"/>',
 info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 7.7v.01"/>',
 next:'<path d="M8.5 4.5L16 12l-7.5 7.5"/>',
 pick:'<path d="M7 9l5-5 5 5M7 15l5 5 5-5"/>',
 heat:'<path d="M12 3c.6 3.400 5.500 5.300 5.500 10.300a5.500 5.500 0 0 1-11 0c0-2 .9-3.300 2-4.300.3 1.300.9 2 1.700 2.300C10.100 8.300 10.500 5.300 12 3z"/>'
};
const icon=(k,c)=>'<svg class="'+(c||'icon')+'" viewBox="0 0 24 24" aria-hidden="true">'+ICON[k]+'</svg>';
// The figure that stands for a day: its exercise drawing in white on the day's colour
const FACE={gs:['p1',1,'14 2 92 92'],bacak:['b3',1,'14 36 78 78'],ok:['o1',1,'17 25 86 86'],pump:['p5',1,'12 16 98 98']}; // exercise, pose, crop
const dayIcon=id=>'<span class="day__icon">'+(FACE[id]?GymMoves.pose(FACE[id][0],FACE[id][1]).replace('class="move"','class="glyph"').replace('0 0 120 120',FACE[id][2]):'')+'</span>';
// A list row that opens the phone's own picker
const pickLine=(label,attr,opts,cur)=>'<label class="line"><span>'+label+'</span><select '+attr+'>'+opts.map(o=>'<option value="'+o[0]+'"'+(String(o[0])===String(cur==null?'':cur)?' selected':'')+'>'+o[1]+'</option>').join('')+'</select>'+icon('pick','icon line__pick')+'</label>';
const setText=x=>esc(x.w||'–')+'\u00a0×\u00a0'+esc(x.r||'–');
const setCount=e=>Math.max(setsFor(e)+((S.draft&&S.draft.add[e.id])||0),draftSets(e.id).length);
// Today's ring: finished sets out of the planned ones
function showProgress(){
 const all=day(curDay()).ex.reduce((a,e)=>a+setCount(e),0),n=doneCount();
 $('.sum__n').innerHTML=n+' <small>/ '+all+' set</small>';
 $('.ring').classList.toggle('is-full',n>=all);
 $('.ring circle:last-child').setAttribute('stroke-dasharray',n?Math.min(100,n/all*100)+' 200':'0 200');
 $('.prog').textContent=S.draft?Math.max(1,Math.round((Date.now()-S.draft.start)/6e4))+' dakikadır antrenmandasın':S.last?'Son antrenman: '+day(S.last).name+', '+ago(S.lastDate):'Henüz kayıtlı antrenman yok';
}

function vToday(){
 const d=day(curDay()),nd=nextDay(),w=week();
 let h='<div class="days">'+DAYS.map((x,i)=>'<button type="button" class="day'+(x.id===nd?' day--next':'')+'" data-c="'+x.id+'" data-day="'+x.id+'" aria-pressed="'+(x.id===d.id)+'">'+dayIcon(x.id)+'<span class="day__n">'+x.ex.reduce((a,e)=>a+setsFor(e),0)+' <small>set</small></span><span class="day__name">'+esc(x.name)+'<small>'+(x.id===nd?'Sırada':x.opt?'Opsiyonel':(i+1)+'. gün')+'</small></span></button>').join('')+'</div>';
 h+='<div class="card sum" data-c="'+d.id+'"><div class="line"><svg class="ring" viewBox="0 0 80 80" aria-hidden="true"><circle cx="40" cy="40" r="33"/><circle cx="40" cy="40" r="33" pathLength="100" stroke-dasharray="0 200"/></svg><div><b class="sum__n"></b><p class="prog"></p></div></div>'+
  '<div class="line"><span class="badge" style="--badge:var(--deep)"><b>'+w+'</b></span><div><b>Hafta '+w+' / 6</b><p>'+BLOCK[w]+'</p></div></div>'+
  '<div class="line"><span class="badge" style="--badge:#d70015">'+icon('heat')+'</span><div><b>Isınma</b><p>'+esc(d.warm)+'</p></div></div></div>';
 h+='<h2 class="section">Hareketler</h2><div class="exercises" data-c="'+d.id+'">'+d.ex.map(exCard).join('')+'</div>';
 h+='<button type="button" class="main-btn" id="fin">Antrenmanı bitir</button>';
 return h;
}

function exCard(e){
 const u=unitsOf(e),plan=setsFor(e),ds=draftSets(e.id),n=setCount(e),last=lastFor(e.id);
 let act=ACT[e.id];if(act===undefined)for(act=0;act<n&&(ds[act]||{}).k;)act++;
 let h='<section class="card ex" data-ex="'+e.id+'"><div class="ex__head"><div><h3>'+esc(e.n)+'</h3><p class="ex__plan"><b>'+plan+' × '+esc(e.r)+'</b>, dinlenme '+mmss(e.rest)+'</p><button type="button" class="ex__tip" data-hint="'+e.id+'" aria-expanded="false" aria-controls="h-'+e.id+'">'+icon('info')+'Form ipucu</button></div>'+GymMoves.svg(e.id)+'</div>';
 if(e.note)h+='<p class="ex__note">'+esc(e.note)+'</p>';
 if(last){
  // Only for weights: the SkiErg logs calories and seconds.
  const tr=u[0].includes('kg')&&topRep(e.r),up=tr&&last.sets.length>=e.s&&last.sets.every(x=>+x.r>=tr);
  h+='<p class="ex__last">Son ('+ago(last.d)+'): '+last.sets.map(setText).join(', ')+(up?'<span class="ex__up">Kiloyu artır</span>':'')+'</p>';
 }
 h+='<div class="hint" id="h-'+e.id+'" hidden>'+esc(e.h)+'</div>';
 h+='<div class="sets">';
 for(let s=0;s<n;s++){
  const x=suggest(e,s),open=s===act,no=s+1;
  h+='<div class="set'+(x.k?' done':'')+(open?' open':'')+'" data-i="'+s+'"><span class="set__n">'+no+'</span>'+
   (open?'<div class="set__wheels">'+wheelHTML(u[0],'w',x.w,no)+wheelHTML(u[1],'r',x.r,no)+'</div>'
        :'<button type="button" class="set__text" data-open="'+s+'" aria-label="'+no+'. seti değiştir"><b>'+esc(x.w)+'</b> '+u[0]+' × <b>'+esc(x.r)+'</b> '+u[1]+'</button>')+
   '<button type="button" class="chk" aria-label="'+no+'. set tamam" aria-pressed="'+!!x.k+'"><i>'+icon('tick')+'</i></button></div>';
 }
 h+='</div><button type="button" class="add" data-add="'+e.id+'">Set ekle</button></section>';
 return h;
}

function vHist(){
 if(!S.hist.length)return'<p class="card empty"><b>Henüz kayıt yok</b>İlk antrenmanı bitirince burada görünecek.</p>';
 const wkAgo=S.hist.filter(x=>dayDiff(x.d,today())<7);
 const count=x=>Object.values(x.sets).reduce((a,y)=>a+y.length,0);
 let h='<dl class="stats"><div><dt><b>Antrenman</b>son 7 gün</dt><dd>'+wkAgo.length+'</dd></div><div><dt><b>Set</b>son 7 gün</dt><dd>'+wkAgo.reduce((a,x)=>a+count(x),0)+'</dd></div><div><dt><b>Antrenman</b>toplam</dt><dd>'+S.hist.length+'</dd></div></dl><h2 class="section">Antrenmanlar</h2><div class="card">';
 for(let i=S.hist.length-1;i>=0;i--){
  const x=S.hist[i];
  h+='<details class="log"><summary data-c="'+esc(x.day)+'">'+dayIcon(x.day)+'<div><b>'+esc(day(x.day).name)+'</b><span class="soft">'+fmt(x.d)+', '+count(x)+' set'+(x.dur?', '+esc(x.dur)+' dk':'')+'</span></div>'+icon('next')+'</summary><div class="log__body">';
  Object.keys(x.sets).forEach(id=>{const e=EX[id];h+='<p><b>'+esc(e?e.n:id)+'</b><span class="soft">'+x.sets[id].map(setText).join(', ')+'</span></p>'});
  h+='<button type="button" data-del="'+i+'">Kaydı sil</button></div></details>';
 }
 return h+'</div>';
}

function vSet(){
 const btn=(id,text,c)=>'<button type="button" class="line line--'+c+'" id="'+id+'">'+text+'</button>';
 return '<div class="settings"><div class="card"><div class="line"><span>Tema</span><div class="switch">'+[['auto','Otomatik'],['light','Açık'],['dark','Koyu']].map(t=>'<button type="button" data-theme-set="'+t[0]+'"'+(theme()===t[0]?' aria-current':'')+'>'+t[1]+'</button>').join('')+'</div></div>'+
  pickLine('Kilo artışı','id="s-step"',[.5,1,2,2.5,5].map(x=>[x,String(x).replace('.',',')+' kg']),S.step)+'</div>'+
  '<div class="card">'+pickLine('Son antrenman','id="s-last"',[['','Hiçbiri']].concat(DAYS.map(d=>[d.id,esc(d.name)])),S.last)+
  '<label class="line"><span>4. günü sıraya kat</span><input type="checkbox" class="toggle" id="s-inc4"'+(S.inc4?' checked':'')+'></label></div>'+
  '<p class="foot">Sıradaki gün son antrenmanına göre belirlenir. 4. gün tüm vücut pump.</p>'+
  '<div class="card"><label class="line"><span>Blok başlangıcı</span><input type="date" id="s-block" value="'+esc(S.block)+'"></label>'+btn('s-reblock','Bloğu bugün başlat','blue')+'</div>'+
  '<p class="foot">6 haftalık bloğun '+week()+'. haftasındasın.</p>'+
  '<div class="card">'+btn('s-exp','Yedek indir','blue')+btn('s-imp','Yedek yükle','blue')+'<input type="file" id="s-file" accept="application/json,.json" hidden></div>'+
  '<p class="foot">Kayıtlar sadece bu tarayıcıda durur. Telefon değiştirirsen ya da tarayıcı verisini silersen gider, ara sıra yedek al.</p>'+
  '<div class="card">'+(S.draft?btn('s-drop','Yarım antrenmanı sil','red'):'')+btn('s-reset','Her şeyi sıfırla','red')+'</div></div>';
}

/* ---------- Events ---------- */
document.querySelector('nav').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;TAB=b.dataset.tab;render();scrollTo(0,0)});

$('#view').addEventListener('change',e=>{
 const t=e.target;
 if(t.id==='s-last'){S.last=t.value||null;S.lastDate=t.value?today():null;S.cur=null;save();toast('Sıradaki: '+day(nextDay()).name)}
 else if(t.id==='s-step'){S.step=+t.value;save()}
 else if(t.dataset.matSet){S.mat[t.dataset.matSet]=+t.value;save();render()}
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
 if(b.dataset.open){const ex=b.closest('.ex').dataset.ex;ACT[ex]=+b.dataset.open;renderEx(ex);return}
 if(b.dataset.themeSet){setTheme(b.dataset.themeSet);render();return}
 if(b.dataset.mat){b.dataset.mat==='start'?matStart():b.dataset.mat==='hold'?matHold():matStop();return}
 if(b.dataset.add){const d=ensureDraft();d.add[b.dataset.add]=(d.add[b.dataset.add]||0)+1;save();renderEx(b.dataset.add);return}
 if(b.classList.contains('chk')){
  const row=b.closest('.set'),ex=b.closest('.ex').dataset.ex,i=+row.dataset.i,v=suggest(EX[ex],i),was=v.k,open=row.classList.contains('open');
  row.querySelectorAll('.wheel').forEach(w=>{readWheel(w);v[w.dataset.f]=w.dataset.v});
  // An open finished set is only being corrected: the check closes it. Otherwise it ticks or unticks.
  v.k=was&&!open?0:1;put(ex,i,v);
  if(v.k)delete ACT[ex];else ACT[ex]=i;
  renderEx(ex);
  if(v.k&&!was){try{navigator.vibrate&&navigator.vibrate(30)}catch(x){}startTimer(EX[ex].rest)}
  return}
 if(b.id==='fin'){
  if(!doneCount())return toast('Önce en az bir seti işaretle');
  const d=S.draft,sets={};
  Object.keys(d.sets).forEach(id=>{const a=d.sets[id].filter(x=>x&&x.k).map(x=>({w:x.w,r:x.r}));if(a.length)sets[id]=a});
  S.hist.push({d:today(),day:d.day,dur:Math.round((Date.now()-d.start)/6e4),sets});
  S.last=d.day;S.lastDate=today();S.draft=null;S.cur=null;save();stopTimer();Object.keys(ACT).forEach(k=>delete ACT[k]);
  if(!M.on)try{WL&&WL.release()}catch(x){}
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
