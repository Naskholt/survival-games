/* The Survival Games · shared data, navigation and helpers. Everything here is fictional. */
(function(){
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const fmt=n=>Math.round(n).toLocaleString('en-US');
const eur=(n,d)=>n>=1e6?'€'+(n/1e6).toFixed(1)+'M':n>=1e4?'€'+fmt(n):'€'+(d===0?fmt(n):(+n).toFixed(n%1?2:0));
const big=n=>n>=1e6?(n/1e6).toFixed(1)+'M':n>=1e3?(n/1e3).toFixed(n>=1e5?0:1)+'k':fmt(n);
const rnd=(a,b)=>a+Math.random()*(b-a);
const pickOne=a=>a[Math.floor(Math.random()*a.length)];
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

/* ---------- storage (per-browser, optional) ---------- */
const KEY='sg-state-v1';
const DEF={wallet:100,spent:0,bets:[],follow:[],remind:[],acts:[],plan:'plus',result:null,seat:'free',sponsored:0,agreed:false};
let S;try{S=Object.assign({},DEF,JSON.parse(localStorage.getItem(KEY)||'{}'))}catch(e){S=Object.assign({},DEF)}
function save(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}}
function act(txt){S.acts.push({t:Date.now(),txt});if(S.acts.length>60)S.acts.shift();save()}
function spend(n,why){if(n>S.wallet){toast('Not enough credit. Top up your wallet.','r');return false}S.wallet=+(S.wallet-n).toFixed(2);S.spent=+(S.spent+n).toFixed(2);if(why)act(why);save();updWallet();return true}
function credit(n){S.wallet=+(S.wallet+n).toFixed(2);save();updWallet()}
function reset(){S=Object.assign({},DEF,{bets:[],follow:[],remind:[],acts:[]});save();updWallet()}

/* ---------- data ---------- */
const COL=['#d4ff3a','#ff2e3b','#ff9a3c','#6be4ff','#c58cff','#ff6fb5','#7dffb0','#ffd84a','#8fa8ff','#ff7a6b','#b8ff6b','#62f2d6'];
const FIGHTERS=[
 {id:'daniel',name:'Daniel K.',age:34,job:'Delivery rider',city:'Rotterdam',cond:'Kidney disease, stage 3',cat:'Chronic',prize:'Kidney transplant',health:38,w:3,l:0,status:'live',odds:2.1,fans:412000,peak:181,tier:'Contender+',kids:1,quote:'I just want to see my daughter turn eight.'},
 {id:'marta',name:'Marta R.',age:41,job:'Warehouse picker',city:'Lyon',cond:'Type 1 diabetes',cat:'Chronic',prize:'12 months of insulin',health:41,w:2,l:1,status:'live',odds:1.7,fans:388000,peak:176,tier:'Basic',kids:2,quote:'My insulin costs more than my rent.'},
 {id:'amara',name:'Amara O.',age:29,job:'Care worker',city:'Lagos',cond:'Sickle cell disease',cat:'Blood',prize:'Stem-cell therapy',health:33,w:4,l:0,status:'live',odds:1.9,fans:902000,peak:188,tier:'Contender+',kids:0,quote:'I care for other people all day. Who cares for me?'},
 {id:'fatima',name:'Fatima B.',age:26,job:'Office cleaner',city:'Marseille',cond:'Severe asthma',cat:'Lungs',prize:'Biologic inhalers, 1 year',health:47,w:1,l:1,status:'live',odds:2.0,fans:197000,peak:192,tier:'Basic',kids:0,quote:'I clean the hospital I cannot afford.'},
 {id:'jonas',name:'Jonas M.',age:52,job:'Bus driver',city:'Hamburg',cond:'Heart failure',cat:'Heart',prize:'Heart pump implant',health:29,w:2,l:2,status:'live',odds:2.6,fans:244000,peak:199,tier:'Champion',kids:3,quote:'Twenty-six years of early shifts. This is the pension.'},
 {id:'lukas',name:'Lukasz W.',age:60,job:'Factory worker',city:'Gdańsk',cond:'COPD',cat:'Lungs',prize:'Lung transplant priority',health:24,w:1,l:3,status:'live',odds:3.4,fans:131000,peak:171,tier:'Basic',kids:2,quote:'My lungs are full of the factory.'},
 {id:'priya',name:'Priya S.',age:38,job:'Call-centre agent',city:'Leicester',cond:'Breast cancer, stage 2',cat:'Cancer',prize:'Full chemotherapy course',health:36,w:3,l:1,status:'upcoming',odds:1.8,fans:655000,peak:183,tier:'Contender+',kids:2,quote:'They time my toilet breaks. Now they time my treatment.'},
 {id:'rosa',name:'Rosa G.',age:47,job:'Nurse',city:'Madrid',cond:'Long COVID',cat:'Chronic',prize:'Rehab programme',health:44,w:2,l:0,status:'upcoming',odds:2.0,fans:520000,peak:174,tier:'Basic',kids:1,quote:'I got sick saving lives in 2020.'},
 {id:'kofi',name:'Kofi A.',age:36,job:'Security guard',city:'Accra',cond:'Severe hypertension',cat:'Heart',prize:'Lifetime medication',health:49,w:5,l:1,status:'upcoming',odds:1.5,fans:770000,peak:202,tier:'Champion',kids:4,quote:'Night shifts, every night, for eleven years.'},
 {id:'tomas',name:'Tomás P.',age:45,job:'Construction worker',city:'Porto',cond:'Spinal injury',cat:'Injury',prize:'Spinal surgery',health:40,w:0,l:2,status:'upcoming',odds:2.9,fans:88000,peak:168,tier:'Basic',kids:1,quote:'I built the stadium. Now I fight in it.'},
 {id:'wei',name:'Wei L.',age:31,job:'Content moderator',city:'Manila',cond:'PTSD and depression',cat:'Mental health',prize:'One year of therapy',health:52,w:1,l:0,status:'upcoming',odds:1.9,fans:301000,peak:179,tier:'Basic',kids:0,quote:'I watched the worst of the internet for you.'},
 {id:'ines',name:'Inês C.',age:23,job:'Barista',city:'Lisbon',cond:"Crohn's disease",cat:'Chronic',prize:'Biologic treatment',health:46,w:0,l:0,status:'upcoming',odds:1.9,fans:144000,peak:0,tier:'Contender+',kids:0,quote:'First fight. My mum thinks I am at work.'},
 {id:'sven',name:'Sven H.',age:44,job:'Truck driver',city:'Malmö',cond:'Liver disease',cat:'Chronic',prize:'Liver transplant',health:0,w:2,l:1,status:'eliminated',odds:0,fans:215000,peak:204,tier:'Basic',kids:2,quote:'Tell my kids I tried.'},
 {id:'leila',name:'Leila T.',age:33,job:'Teaching assistant',city:'Brussels',cond:'Multiple sclerosis',cat:'Chronic',prize:'MS drug therapy',health:51,w:6,l:0,status:'survived',odds:0,fans:1240000,peak:186,tier:'Champion',kids:1,quote:'I won. I still have to pay for the aftercare.'},
 {id:'mateo',name:'Mateo V.',age:39,job:'Fruit picker',city:'Almería',cond:'Kidney failure',cat:'Chronic',prize:'Dialysis access',health:0,w:1,l:1,status:'eliminated',odds:0,fans:97000,peak:197,tier:'Basic',kids:3,quote:'Season 06 · eliminated in round 4.'},
];
FIGHTERS.forEach((f,i)=>f.color=COL[i%COL.length]);
const MATCHES=[
 {id:'m1',a:'daniel',b:'marta',status:'live',time:'Now',title:'Main event',viewers:1208330,round:2,stake:'Kidney transplant vs 12 months of insulin'},
 {id:'m2',a:'amara',b:'fatima',status:'live',time:'Now',title:'Care workers night',viewers:842110,round:3,stake:'Stem-cell therapy vs inhalers'},
 {id:'m3',a:'jonas',b:'lukas',status:'live',time:'Now',title:'Veterans bracket',viewers:356420,round:1,stake:'Heart pump vs lung transplant'},
 {id:'m4',a:'priya',b:'rosa',status:'upcoming',time:'Today 21:00',title:'Prime time',viewers:0,round:0,stake:'Chemotherapy vs rehab'},
 {id:'m5',a:'kofi',b:'tomas',status:'upcoming',time:'Today 22:30',title:'Late night',viewers:0,round:0,stake:'Medication vs spinal surgery'},
 {id:'m6',a:'wei',b:'ines',status:'upcoming',time:'Tomorrow 20:00',title:'Debut night',viewers:0,round:0,stake:'Therapy vs biologics'},
];
const fighter=id=>FIGHTERS.find(f=>f.id===id);
const match=id=>MATCHES.find(m=>m.id===id);
const initials=f=>f.name.split(' ').map(x=>x[0]).join('').slice(0,2);
const avatar=(f,lg)=>`<span class="av${lg?' lg':''}" style="background:${f.color}" aria-hidden="true">${initials(f)}<img src="images/fighters/${f.id}.svg" alt="" loading="lazy" decoding="async" width="${lg?72:44}" height="${lg?72:44}" onerror="this.remove()"></span>`;
const portrait=(f,cls)=>`<div class="ph-wrap ${cls||'por'}"><img class="ph" src="images/fighters/${f.id}.svg" alt="Illustrated portrait of ${f.name}" loading="lazy" decoding="async" width="400" height="400"></div>`;
const img=(src,alt,cls)=>`<img class="${cls||'ph'}" src="images/${src}" alt="${alt||''}" loading="lazy" decoding="async" onerror="this.closest('.ph-wrap')?.classList.add('noimg');this.remove()">`;

/* ---------- navigation ---------- */
const PAGES=[
 {g:'Watch',items:[['watch.html','Watch hub','Every live fight, free with ads'],['stadium.html','Battle stadium','Sit in the crowd. Change the fight.'],['news.html','News & replays','Highlights, clips and stories']]},
 {g:'Play',items:[['join.html','Join the Games','Fight for your treatment'],['bets.html','Betting market','Odds on every fight'],['fighters.html','Fighters','Profiles, records, vitals'],['leaderboard.html','Leaderboard','Season 07 standings']]},
 {g:'Business',items:[['sponsors.html','Sponsors','Advertise at peak emotion'],['employers.html','Employers & insurers','Turn sick days into content']]},
 {g:'Account',items:[['family.html','Family & billing','Plans, payments, next of kin'],['terms.html','Terms of service','You agreed already']]},
];
const MAIN=[['watch.html','Watch'],['stadium.html','Stadium'],['fighters.html','Fighters'],['bets.html','Bets'],['leaderboard.html','Leaderboard'],['news.html','News']];
const here=(location.pathname.split('/').pop()||'index.html');
const cur=h=>h===here?' aria-current="page"':'';
const LOGO=`<svg viewBox="0 0 64 64" aria-hidden="true"><rect width="64" height="64" rx="14" fill="#0b0b0c"/><path d="M14 16h9l9 24 9-24h9L37 50h-10Z" fill="#d4ff3a"/><path d="M6 44h12l4-7 5 13 5-20 4 14h22" fill="none" stroke="#ff2e3b" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/></svg>`;
function buildChrome(){
  const hd=document.createElement('header');hd.className='bar g';
  hd.innerHTML=`<div class="wrap"><a class="logo" href="index.html">${LOGO}<span>VITA.AI</span></a>
  <nav aria-label="Main"><ul class="nav">${MAIN.map(([h,t])=>`<li><a href="${h}"${cur(h)}>${t}</a></li>`).join('')}</ul></nav>
  <div class="bar-r"><div class="live"><span class="dot"></span><span id="gWatch">3,412,880</span>&nbsp;live</div>
  <a class="wallet" href="bets.html" title="Your wallet"><span>Wallet</span> <b id="gWallet">€${S.wallet}</b></a>
  <button class="menu-btn" id="menuBtn" aria-expanded="false" aria-controls="menu"><i></i><span>Menu</span></button></div></div>`;
  const menu=document.createElement('div');menu.className='menu g';menu.id='menu';menu.hidden=true;
  menu.innerHTML=`<div class="wrap">${PAGES.map(p=>`<div><h4>${p.g}</h4>${p.items.map(([h,t,s])=>`<a href="${h}"${cur(h)}>${t}<small>${s}</small></a>`).join('')}</div>`).join('')}
  <div><h4>Outside</h4><a class="out" href="reflect.html"${cur('reflect.html')}>Step out of the system<small style="color:#4c4c52">What is this, really?</small></a></div></div>`;
  const tk=document.createElement('div');tk.className='ticker';tk.setAttribute('aria-hidden','true');
  tk.innerHTML=`<div class="t" id="tick"></div>`;
  document.body.prepend(hd,tk,menu);
  const ft=document.createElement('footer');ft.className='foot g';
  ft.innerHTML=`<div class="wrap">${PAGES.map(p=>`<div><h4>${p.g}</h4>${p.items.map(([h,t])=>`<a href="${h}">${t}</a>`).join('')}</div>`).join('')}
  <div class="fine"><span>A speculative design provocatype for a school project. VITA.AI, Medexa Pharma and every fighter are fictional.</span><a href="reflect.html" style="color:var(--ac);display:inline">Step out of the system →</a></div></div>`;
  document.body.append(ft);
  const tz=document.createElement('div');tz.className='toasts';tz.id='toasts';tz.setAttribute('aria-live','polite');document.body.append(tz);
  const btn=$('#menuBtn');
  const setM=o=>{menu.hidden=!o;btn.setAttribute('aria-expanded',o);btn.lastChild.textContent=o?'Close':'Menu';document.body.style.overflow=o?'hidden':''};
  btn.addEventListener('click',()=>setM(menu.hidden));
  addEventListener('keydown',e=>{if(e.key==='Escape'&&!menu.hidden)setM(false)});
  menu.addEventListener('click',e=>{if(e.target===menu)setM(false)});
  renderTicker();
}
function renderTicker(){
  const live=MATCHES.filter(m=>m.status==='live');
  const items=[...live.map(m=>`<span><b>● LIVE</b> ${fighter(m.a).name} vs ${fighter(m.b).name} · round ${m.round}</span>`),
   '<span><em>BREAKING</em> Season 07 passes 12,408 treatments delivered</span>',
   '<span><em>MARKETS</em> Peak heart rate over 190 bpm tonight: 1.4x</span>',
   '<span><em>SPONSOR</em> Medexa Pharma · Hope, delivered.</span>',
   '<span><em>JOBS</em> Northline Logistics auto-enrols 214 staff</span>',
   `<span><em>ELIMINATED</em> ${fighter('sven').name} · Season 07 · our thoughts are with the family</span>`];
  const t=$('#tick');if(t)t.innerHTML=items.join('')+items.join('');
}
function updWallet(){const w=$('#gWallet');if(w)w.textContent=eur(S.wallet);$$('[data-wallet]').forEach(e=>e.textContent=eur(S.wallet))}
let gw=3412880;
setInterval(()=>{gw+=Math.floor(rnd(40,900));const e=$('#gWatch');if(e)e.textContent=fmt(gw);$$('[data-gwatch]').forEach(x=>x.textContent=fmt(gw))},1000);

/* ---------- toast & dialog ---------- */
function toast(msg,cls){const z=$('#toasts');if(!z)return;const d=document.createElement('div');d.className='toast '+(cls||'');d.textContent=msg;z.append(d);setTimeout(()=>d.remove(),3600)}
function dialog(title,html,onOpen){
  let d=$('#dlg');if(!d){d=document.createElement('dialog');d.id='dlg';document.body.append(d);d.addEventListener('click',e=>{if(e.target===d)d.close()})}
  d.innerHTML=`<div class="dhead"><h3 style="font-size:20px">${title}</h3><button class="x" aria-label="Close" data-close>×</button></div><div class="dbody">${html}</div>`;
  d.querySelector('[data-close]').onclick=()=>d.close();
  if(!d.open)d.showModal();d.scrollTop=0;onOpen&&onOpen(d);return d;
}

/* ---------- arena scene ---------- */
let sid=0;
function fighterFig(who,cx,col,id,flip,k){
  const c=`clip${who}${k}`;
  return `<g class="fig" data-who="${who}"><g transform="translate(${cx} 0) scale(${flip} 1)">
  <path d="M-14 286 L-36 348" stroke="#26262b" stroke-width="20" stroke-linecap="round"/><path d="M14 286 L40 348" stroke="#2e2e34" stroke-width="20" stroke-linecap="round"/>
  <ellipse cx="-38" cy="350" rx="16" ry="7" fill="${col}"/><ellipse cx="44" cy="350" rx="16" ry="7" fill="${col}"/>
  <path d="M-28 206 L-12 250 L20 226" fill="none" stroke="#2a2a30" stroke-width="15" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M-36 198 Q0 186 36 198 L30 288 H-30 Z" fill="#1b1b1e"/>
  <path d="M0 196 V282 M-20 200 L-16 284 M20 200 L16 284" stroke="${col}" stroke-opacity=".7" stroke-width="2.5"/>
  <rect x="-31" y="272" width="62" height="10" rx="3" fill="${col}"/>
  <circle cx="-30" cy="204" r="11" fill="${col}"/><circle cx="30" cy="204" r="11" fill="${col}"/>
  <path d="M28 206 L58 236 L66 196" fill="none" stroke="#34343b" stroke-width="15" stroke-linecap="round" stroke-linejoin="round"/>
  <circle cx="22" cy="224" r="12" fill="${col}"/><circle cx="66" cy="192" r="13" fill="${col}"/>
  <rect x="-10" y="180" width="20" height="18" fill="#1b1b1e"/>
  <clipPath id="${c}"><circle cx="0" cy="146" r="46"/></clipPath>
  <circle cx="0" cy="146" r="48" fill="${col}"/>
  <image href="images/fighters/${id}.svg" x="-83.5" y="62.5" width="167" height="167" clip-path="url(#${c})" preserveAspectRatio="xMidYMid slice"/>
  <circle cx="0" cy="146" r="47" fill="none" stroke="${col}" stroke-width="3"/>
  </g></g>`;
}
function scene(el,ca,cb,ia,ib){
  ca=ca||'#d4ff3a';cb=cb||'#ff2e3b';ia=ia||'daniel';ib=ib||'marta';const k='s'+(sid++);
  el.insertAdjacentHTML('afterbegin',`<svg viewBox="0 0 600 375" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
  <defs><radialGradient id="gl${k}" cx="50%" cy="58%" r="70%"><stop offset="0" stop-color="#5a0d14"/><stop offset=".55" stop-color="#1d0709"/><stop offset="1" stop-color="#0b0b0c"/></radialGradient>
  <linearGradient id="ga${k}" x1="0" x2="1"><stop offset="0" stop-color="${ca}"/><stop offset="1" stop-color="${ca}" stop-opacity=".65"/></linearGradient>
  <linearGradient id="gb${k}" x1="0" x2="1"><stop offset="0" stop-color="${cb}"/><stop offset="1" stop-color="${cb}" stop-opacity=".65"/></linearGradient></defs>
  <rect width="600" height="375" fill="url(#gl${k})"/>
  ${[...Array(7)].map((_,i)=>{const y=250+i*i*3.2+i*6;return `<line x1="0" x2="600" y1="${y}" y2="${y}" stroke="#d4ff3a" stroke-opacity="${.08+i*.03}"/>`}).join('')}
  ${[...Array(13)].map((_,i)=>`<line x1="300" y1="210" x2="${-300+i*100}" y2="375" stroke="#d4ff3a" stroke-opacity=".08"/>`).join('')}
  ${[...Array(40)].map((_,i)=>`<circle cx="${(i*47)%600}" cy="${40+((i*29)%90)}" r="${1+(i%3)}" fill="#f2f2f0" opacity="${.08+(i%5)*.04}"/>`).join('')}
  <ellipse cx="205" cy="352" rx="70" ry="10" fill="#000" opacity=".5"/><ellipse cx="400" cy="352" rx="74" ry="10" fill="#000" opacity=".5"/>
  ${fighterFig('a',205,ca,ia,1,k)}
  ${fighterFig('b',400,cb,ib,-1,k)}
  <text x="300" y="300" text-anchor="middle" font-family="Anton,Impact" font-size="44" fill="#f2f2f0">VS</text></svg>`);
}
function anim(root,who,cls){$$('.fig',root).forEach(g=>{if(g.dataset.who===who){g.classList.add(cls);setTimeout(()=>g.classList.remove(cls),170)}})}
function flash(el){el.classList.remove('hurt');void el.offsetWidth;el.classList.add('hurt')}

/* ---------- chat ---------- */
const HANDLES=['@kev99','@luna','@bigdave','@anon','@nurse_jo','@tomtom','@medexa_official','@grindset','@m4rta_fan','@user81236','@hr_northline','@fitfam','@sofi.b'];
const IDLE=['finish it','this is better than football','€20 on the underdog','she has kids tho','lol his heart rate','HE IS FAKING','Hope, delivered. 💊','first time watching, is this real?','clip that','why is this legal','my boss made us watch this at lunch','who else is on Contender+','ref is asleep','my nan has the same thing','GG','pain to 100 pls','this is literally content','I donated €2 so I am basically a hero'];
function chatLine(box,max,txt,who,cls){
  who=who||pickOne(HANDLES);cls=cls||(who==='@medexa_official'||who==='@vita_ai'?'s':(who==='@anon'||/legal|real\?/.test(txt)?'q':''));
  const fl=box.classList.contains('chatfloat');
  const d=document.createElement(fl?'span':'div');const b=document.createElement('b');b.textContent=who+' ';b.className=cls;
  if(fl)b.style.color=cls==='s'?'var(--rd)':cls==='q'?'var(--mu)':cls==='me'?'#fff':'var(--ac)';
  d.append(b,txt);box.append(d);while(box.children.length>max)box.firstChild.remove();
}
setInterval(()=>{$$('[data-chat]').forEach(b=>{if(!b.closest('[hidden]'))chatLine(b,4,pickOne(IDLE))})},1700);

/* ---------- boot ---------- */
window.V={$,$$,fmt,eur,big,rnd,pickOne,reduce,esc,S:()=>S,save,act,spend,credit,reset,FIGHTERS,MATCHES,fighter,match,avatar,img,portrait,initials,scene,anim,flash,chatLine,HANDLES,IDLE,toast,dialog,updWallet};
buildChrome();updWallet(); /* app.js is loaded at the end of <body> */
})();
