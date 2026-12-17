/* ============ PROOF! — ENGINE ============ */
const $=(s,el=document)=>el.querySelector(s);
const $$=(s,el=document)=>[...el.querySelectorAll(s)];
const SAVE_KEY='proof_save_v2';
const rnd=a=>a[Math.floor(Math.random()*a.length)];
const shuffle=a=>{a=a.slice(); for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1)); [a[i],a[j]]=[a[j],a[i]];} return a;};
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const R=(a,b)=>a+Math.random()*(b-a);

const AGENCY={en:'The Proof Crew',af:'Die Bewysbende'};
function defaultProfile(){ return {agency:AGENCY[LANG], sibs:[{rel:'Sister',name:'Riley',look:1,role:'observer'},{rel:'Brother',name:'Alex',look:1,role:'tinkerer'}]}; }
function defaultSave(){ return {profile:null,found:[],journal:{},cases:{},revealed:[],paused:{},playtest:false}; }
function loadSave(){ try{ return Object.assign(defaultSave(),JSON.parse(localStorage.getItem(SAVE_KEY))||{}); }catch(e){ return defaultSave(); } }
let SAVE=loadSave();
function persist(){ try{ localStorage.setItem(SAVE_KEY,JSON.stringify(SAVE)); }catch(e){} }

function preload(){
  const list=['bg/hq.webp','bg/map.webp','bg/bench.webp','items/burst.webp','items/bulbLit.webp','fx/cloud1.webp','fx/cloud2.webp','fx/cloud3.webp','fx/raincloud.webp','fx/balloon.webp','fx/leaf.webp'];
  Object.values(CASES).forEach(c=>{ list.push(c.bg); if(c.lab.good){ list.push('items/'+c.lab.good.img+'.webp','items/'+c.lab.bad.img+'.webp'); } });
  for(let i=1;i<=LOOKS;i++) list.push(`chars/sister_${i}.webp`,`chars/brother_${i}.webp`,`chars/sister_${i}_face.webp`,`chars/brother_${i}_face.webp`);
  list.forEach(s=>{ const im=new Image(); im.src=A+s; });
}

const MIN_SCALE=.55; /* below this the words are too small to read, so the game is blocked (phones) */
function fit(){ const s=Math.min(innerWidth/1280,innerHeight/800), typing=/^(INPUT|TEXTAREA)$/.test((document.activeElement||{}).tagName||'');
  if(!typing||s>=MIN_SCALE) tooSmall(s<MIN_SCALE); /* a tablet's keyboard also makes the window smaller: don't block then */
  $('#stage').style.transform=`scale(${s}) translate(-50%,-50%)`; document.documentElement.style.setProperty('--scale',s); }
function tooSmall(on){ const el=$('#toosmall'); el.classList.toggle('on',on); $('#stage').inert=on; if(!on){ el.innerHTML=''; return; }
  const turn=innerHeight>innerWidth&&Math.min(innerHeight/1280,innerWidth/800)>=MIN_SCALE;
  const en=turn?['Turn your screen sideways','Detectives need a wide view!']:['This screen is too small','Detectives need to see every clue! Please play on a tablet or computer.'];
  const af=turn?['Draai jou skerm dwars','Speurders het ’n wye uitsig nodig!']:['Hierdie skerm is te klein','Speurders moet elke leidraad kan sien! Speel asseblief op ’n tablet of rekenaar.'];
  const [a,b]=LANG==='af'?[af,en]:[en,af];
  el.innerHTML=`<div class="ts-box"><div class="ts-ic">${ICON.mag}</div><div><h1>${a[0]}</h1><p>${a[1]}</p><p class="ts-2" lang="${LANG==='af'?'en':'af'}"><b>${b[0]}.</b> ${b[1]}</p></div></div>`; }
addEventListener('resize',fit); document.addEventListener('focusout',()=>setTimeout(fit,400));
function isFull(){ return !!(document.fullscreenElement||document.webkitFullscreenElement); }
function toggleFull(){ const el=document.documentElement; if(!isFull()) (el.requestFullscreen||el.webkitRequestFullscreen||function(){}).call(el); else (document.exitFullscreen||document.webkitExitFullscreen||function(){}).call(document); }
function langBtns(){ return `<div class="langsw"><button data-lang="af" class="${LANG==='af'?'on':''}">Afrikaans</button><button data-lang="en" class="${LANG==='en'?'on':''}">English</button></div>`; }
function switchLang(l){ if(l===LANG) return; const old=AGENCY[LANG]; setLang(l); if(SAVE.profile&&SAVE.profile.agency===old){ SAVE.profile.agency=AGENCY[LANG]; persist(); } sfx('pop');
  if(SCREEN==='map'){ closeModal(); renderMap(); openSettings(); } else renderTitle(); }
document.addEventListener('click',e=>{ const b=e.target.closest('[data-lang]'); if(b) switchLang(b.dataset.lang); });
function cornerBtns(){ return `<div class="icon-btn snd-btn" title="${tr('Sound','Klank')}">${SND.muted?ICON.soundOff:ICON.soundOn}</div><div class="icon-btn fs-btn" title="${tr('Full screen','Volskerm')}">${isFull()?ICON.exitfull:ICON.full}</div>`; }
['fullscreenchange','webkitfullscreenchange'].forEach(ev=>document.addEventListener(ev,()=>{ $$('.fs-btn').forEach(b=>b.innerHTML=isFull()?ICON.exitfull:ICON.full); setTimeout(fit,50); }));
document.addEventListener('click',e=>{
  if(e.target.closest('.fs-btn')) toggleFull();
  if(e.target.closest('.snd-btn')){ SND.muted=!SND.muted; try{localStorage.setItem('proof_mute',SND.muted?'1':'0')}catch(x){} $$('.snd-btn').forEach(b=>b.innerHTML=SND.muted?ICON.soundOff:ICON.soundOn); if(!SND.muted) sfx('pop'); }
  if(e.target.closest('.btn,.icon-btn:not(.snd-btn),.tab,.ttab,.choice,.look,.big-tile,.case-pick')) sfx('click');
});
document.addEventListener('pointerdown',()=>actx(),{once:true});

let SCREEN='title';
function show(id){ SCREEN=id; $$('.screen').forEach(s=>s.classList.toggle('on',s.id===id)); }
let toastT;
function toast(msg,cls=''){ const t=$('#toast'); t.className='toast show '+cls; t.innerHTML=msg; clearTimeout(toastT); toastT=setTimeout(()=>t.className='toast',3000); }
function modal(html){ $('#modal').innerHTML=html; $('#modalBg').classList.add('on'); }
function closeModal(){ $('#modalBg').classList.remove('on'); }
document.addEventListener('click',e=>{ if(e.target.closest('.close-x')) closeModal(); });
function shake(){ const s=$('#stage'); s.classList.remove('shake'); void s.offsetWidth; s.classList.add('shake'); }
function flash(c){ const f=$('#flash'); f.className=''; void f.offsetWidth; f.className=c; }
function P(){ return SAVE.profile||defaultProfile(); }
const relName=s=>s.rel==='Sister'?tr('Sister','Suster'):tr('Brother','Broer');
function sibByRole(r){ return P().sibs.find(s=>s.role===r); }
function sibBg(s){ return s.rel==='Sister'?'var(--orange)':'var(--teal)'; }
function haveItem(id){ return ITEMS[id].starter||SAVE.found.includes(id); }
function solvedCount(){ return Object.values(SAVE.cases).filter(c=>c.solved).length; }
function isUnlocked(loc){ if(SAVE.playtest||!loc.unlockAfter) return true; if(loc.unlockAfter[0]==='@') return solvedCount()>=+loc.unlockAfter.slice(1); return !!(SAVE.cases[loc.unlockAfter]||{}).solved; }
function caseUnlocked(id){ const c=CASES[id]; return SAVE.playtest||!c.unlockAfter||!!(SAVE.cases[c.unlockAfter]||{}).solved; }
function motes(n,w=1280,h=800){ let s=''; for(let i=0;i<n;i++) s+=`<div class="mote" style="left:${R(0,w)}px;top:${R(h*.35,h)}px;animation-duration:${R(6,12)}s;animation-delay:${-R(0,10)}s"></div>`; return s; }

/* ---------- weather & ambience ---------- */
function leavesHTML(n,t0,t1){ let s=''; for(let i=0;i<n;i++) s+=`<div class="wx leafy" style="left:0;top:${R(t0,t1)}px;animation-duration:${R(9,15)}s;animation-delay:${-R(0,14)}s">${fxImg('leaf',`width:${R(26,40)}px;animation-duration:${R(1.1,2)}s`)}</div>`; return s; }
function cloudHTML(id,top,w,dur,delay,extra=''){ return `<div class="wx wcloud" style="left:0;top:${top}px;animation-duration:${dur}s;animation-delay:${delay}s">${fxImg(id,`width:${w}px`)}${extra}</div>`; }
function glints(pts){ return pts.map(([x,y],i)=>`<div class="glint" style="left:${x}px;top:${y}px;animation-delay:${(i*.37)%2.4}s">${GLINT}</div>`).join(''); }
let WEATHER=null;
const WEATHERS={sunny:['☀','SUNNY','SONNIG'],breezy:['🍃','BREEZY','WINDERIG'],showers:['🌧','SHOWERS','REËNBUIE']};
function weatherHTML(){
  WEATHER=rnd(Object.keys(WEATHERS)); let s='';
  if(WEATHER==='sunny'){ s+=`<div class="sunburst"></div>`+cloudHTML('cloud1',30,230,120,-30)+cloudHTML('cloud3',190,150,95,-70)+cloudHTML('cloud2',420,260,140,-100)+`<div class="wx balloon" style="left:0;top:0;animation-delay:${-R(20,90)}s">${fxImg('balloon','width:90px')}</div>`; }
  if(WEATHER==='breezy'){ s+=cloudHTML('cloud2',40,280,48,-10)+cloudHTML('cloud1',250,220,40,-28)+cloudHTML('cloud3',500,170,44,-5)+cloudHTML('cloud2',640,240,52,-35)+leavesHTML(9,120,700); }
  if(WEATHER==='showers'){ s+=`<div class="rainveil"></div>`; const rc=(t,w,d,dl)=>cloudHTML('raincloud',t,w,d,dl,`<div class="rainbox"></div>`);
    s+=rc(20,300,90,-20)+rc(260,260,110,-70)+cloudHTML('cloud1',480,220,100,-40)+rc(560,240,80,-10);
    for(let i=0;i<14;i++) s+=`<div class="splash" style="left:${R(40,1240)}px;top:${R(150,780)}px;animation-delay:${R(0,1.2)}s;animation-duration:${R(.9,1.5)}s"></div>`; }
  return s;
}
function ambientHTML(c){
  let s=''; const a=c.ambient||[];
  if(a.includes('motes')) s+=motes(14,930,620);
  if(a.includes('leaves')) s+=leavesHTML(4,40,480);
  if(a.includes('heat')) (c.heatSpots||[]).forEach(([x,y],i)=>{ s+=`<div class="heat" style="left:${x}px;top:${y}px;animation-delay:${i*.7}s">${HEATWAVE}</div>`; });
  if(a.includes('stars')) s+=glints([[470,30],[520,90],[575,40],[610,120],[640,60],[500,150],[600,170],[545,15]]);
  if(a.includes('sparkles')) s+=glints([[420,200],[520,180],[700,300],[840,260],[900,190],[600,330],[380,250],[760,340]]);
  return s;
}

/* =================== TITLE =================== */
function renderTitle(){
  const p=P(), sis=p.sibs.find(s=>s.rel==='Sister'), bro=p.sibs.find(s=>s.rel==='Brother');
  $('#title').innerHTML=`${img('bg/hq.webp','bgimg')}${motes(18)}<div class="vignette"></div><div class="corner-tr">${langBtns()}${cornerBtns()}</div>
   ${logoHTML()}<div class="tag">${tr('SCIENCE DETECTIVES','WETENSKAPSPEURDERS')}</div>
   <img class="kid hopin breathe" src="${sibBody(sis)}" style="left:390px;animation-delay:.1s,0s" alt=""><img class="kid hopin breathe" src="${sibBody(bro)}" style="left:640px;animation-delay:.25s,1.2s" alt="">
   <div class="left-note"><div class="panel">${tr('Weird things are happening in Brightwater.<br>Find the clues. Test your ideas.','Vreemde dinge gebeur in Helderwater.<br>Soek die leidrade. Toets jou idees.')}<br><span style="color:#d3122b">${tr('Prove it!','Bewys dit!')}</span></div></div>
   <div class="menu"><button class="btn orange" id="playBtn" style="font-size:40px;padding:14px 40px">${SAVE.profile?tr('PLAY ▶','SPEEL ▶'):tr('START ▶','BEGIN ▶')}</button>${SAVE.profile?`<button class="btn small" id="editBtn">${tr('Change detectives','Verander speurders')}</button>`:''}</div>`;
  $('#playBtn').onclick=()=>{ if(SAVE.profile){ renderMap(); show('map'); } else openCreate(); };
  if($('#editBtn')) $('#editBtn').onclick=openCreate;
}

/* =================== CREATE =================== */
let DRAFT, POPKID=-1;
function openCreate(){ DRAFT=JSON.parse(JSON.stringify(P())); POPKID=-1; renderCreate(); show('create'); }
function renderCreate(){
  const card=(i,side)=>{ const s=DRAFT.sibs[i], who=s.rel==='Sister'?'sister':'brother';
    return `<div class="sib-card panel ${side}" data-i="${i}"><div class="panel-head"><span>${esc(s.name||relName(s))}</span><span class="role-tag">${s.role==='observer'?tr('👁 OBSERVER','👁 WAARNEMER'):tr('🔧 TINKERER','🔧 “TINKERER”')}</span></div>
     <div class="body"><div class="label">${tr(s.rel+'’s name',relName(s)+' se naam')}</div><input class="text-in nm" maxlength="12" value="${esc(s.name)}"><div class="label">${tr('Pick a look','Kies ’n voorkoms')}</div>
      <div class="looks">${[1,2,3,4].slice(0,LOOKS).map(n=>`<div class="look ${s.look===n?'sel':''}" data-look="${n}"><img src="${A}chars/${who}_${n}_face.webp" alt=""></div>`).join('')}</div>
      <div class="role-desc">${s.role==='observer'?tr('👁 <b>Observer:</b> when leading a case, spots one extra clue straight away.','👁 <b>Waarnemer:</b> sien dadelik een ekstra leidraad raak wanneer hy of sy die saak lei.'):tr('🔧 <b>Tinkerer:</b> when leading a case, gets one free hint that doesn’t cost a star.','🔧 <b>“Tinkerer”:</b> kry een gratis wenk, sonder om ’n ster te verloor, wanneer hy of sy die saak lei.')}</div></div></div>`; };
  $('#create').innerHTML=`${img('bg/hq.webp','bgimg')}${motes(12)}<div class="vignette"></div><div class="corner-tr">${cornerBtns()}</div>
   <div class="top">${logoHTML()}<br><span class="sub">${tr('MEET YOUR DETECTIVES','ONTMOET JOU SPEURDERS')}</span></div>${card(0,'left')}${card(1,'right')}
   <button class="btn small swap" id="swapRoles">${tr('⇄ Swap jobs','⇄ Ruil take om')}</button>
   <div class="stagekids"><img class="breathe ${POPKID===0?'pop':''}" src="${sibBody(DRAFT.sibs[0])}" alt=""><img class="breathe ${POPKID===1?'pop':''}" style="animation-delay:1.3s" src="${sibBody(DRAFT.sibs[1])}" alt=""></div>
   <div class="bottom"><button class="btn small" id="backTitle">${tr('◀ Back','◀ Terug')}</button><div class="agency">${tr('AGENCY NAME','AGENTSKAP SE NAAM')} <input class="text-in" id="agencyIn" maxlength="22" value="${esc(DRAFT.agency)}"></div>
     <button class="btn orange" id="goBtn" style="margin-left:auto">${tr('LET\'S INVESTIGATE ▶','KOM ONS ONDERSOEK ▶')}</button></div>`;
  $$('#create .sib-card').forEach(c=>{ const i=+c.dataset.i;
    c.querySelector('.nm').oninput=e=>{ DRAFT.sibs[i].name=e.target.value; c.querySelector('.panel-head span').textContent=e.target.value||relName(DRAFT.sibs[i]); };
    $$('[data-look]',c).forEach(el=>el.onclick=()=>{ DRAFT.sibs[i].look=+el.dataset.look; POPKID=i; sfx('pop'); renderCreate(); }); });
  $('#swapRoles').onclick=()=>{ DRAFT.sibs.forEach(s=>s.role=s.role==='observer'?'tinkerer':'observer'); POPKID=-1; renderCreate(); };
  $('#agencyIn').oninput=e=>DRAFT.agency=e.target.value;
  $('#backTitle').onclick=()=>{ renderTitle(); show('title'); };
  $('#goBtn').onclick=()=>{ DRAFT.sibs.forEach(s=>{ s.name=(s.name||'').trim()||relName(s); }); DRAFT.agency=(DRAFT.agency||'').trim()||AGENCY[LANG]; SAVE.profile=DRAFT; persist(); renderMap(); show('map'); };
}

/* =================== MAP =================== */
function locState(l){
  if(!isUnlocked(l)) return {kind:'locked',open:[]};
  if(!l.caseIds.length) return {kind:'open',open:[]};
  const unsolved=l.caseIds.filter(caseUnlocked).filter(id=>!(SAVE.cases[id]||{}).solved);
  return {kind:unsolved.length?'case':'solved',open:unsolved};
}
function renderMap(){
  const p=P(); let locs='',fog='',fresh=[];
  LOCATIONS.forEach(l=>{
    const st=locState(l), fx=l.x+(l.fx||0)-150, fy=l.y+(l.fy||-70)-110;
    if(st.kind==='locked') fog+=`<div class="fog" style="left:${fx}px;top:${fy}px;width:300px;height:220px"></div>`;
    else if(l.unlockAfter&&!SAVE.revealed.includes(l.id)){ fog+=`<div class="fog lift" style="left:${fx}px;top:${fy}px;width:300px;height:220px"></div>`; fresh.push(l.id); }
    const icon=st.kind==='locked'?ICON.lock:st.kind==='solved'?ICON.check:st.kind==='case'?ICON.mag:ICON.sparkle;
    const busy=st.kind!=='locked'&&l.caseIds.some(id=>SAVE.paused[id]);
    const badge=busy?`<span class="new busy">⏸ ${tr('BUSY','BESIG')}</span>`:st.kind==='case'?`<span class="new">${st.open.length>1?st.open.length+tr(' NEW CASES',' NUWE SAKE'):tr('NEW CASE','NUWE SAAK')}</span>`:'';
    locs+=`<div class="loc ${st.kind} ${fresh.includes(l.id)?'fresh':''}" data-id="${l.id}" style="left:${l.x}px;top:${l.y}px">${badge}<div class="pin">${icon}</div><div class="tag">${l.name}</div></div>`;
  });
  const gl=glints([[1150,720],[1220,600],[980,765],[1100,690],[1240,700],[880,785],[1190,770],[60,560],[130,700]]);
  const wx=weatherHTML(), W=WEATHERS[WEATHER];
  $('#map').innerHTML=`${img('bg/map.webp','bgimg')}${gl}${fog}${locs}${wx}
   <div class="map-head">${logoHTML()}${portraitHTML(sibFace(p.sibs[0]),sibBg(p.sibs[0]))}${portraitHTML(sibFace(p.sibs[1]),sibBg(p.sibs[1]))}<div class="agency-plate">${esc(p.agency)}</div><div class="wx-chip">${W[0]} ${tr(W[1],W[2])}</div></div>
   <div class="corner-tr"><div class="icon-btn" id="setBtn" title="${tr('Settings','Instellings')}">${ICON.gear}</div>${cornerBtns()}</div>
   <div class="map-bottom"><div class="big-tile" id="kitBtn">${ICON.kit}${tr('LAB KIT','LABKIS')}</div><div class="big-tile" id="cbBtn">${ICON.book}${tr('CASES','SAKE')}</div></div>`;
  if(WEATHER==='showers') setTimeout(()=>sfx('rain'),300);
  if(fresh.length){ SAVE.revealed.push(...fresh); persist(); setTimeout(()=>{ if(SCREEN!=='map') return; sfx('sparkle'); toast(tr('🗺 New parts of town have opened up!','🗺 Nuwe dele van die dorp is nou oop!'),'find'); },1300); }
  $$('#map .loc').forEach(el=>el.onclick=()=>{
    const l=LOCATIONS.find(x=>x.id===el.dataset.id);
    if(!isUnlocked(l)){ sfx('dud'); return toast(tr('🔒 Solve more cases to open up this part of town.','🔒 Los nog sake op om hierdie deel van die dorp oop te sluit.')); }
    if(!l.caseIds.length) return toast(tr('Nothing strange here… yet!','Niks vreemds hier nie… nog nie!'));
    const avail=l.caseIds.filter(caseUnlocked);
    if(l.caseIds.length===1&&avail.length===1) return openBrief(avail[0]);
    openPicker(l);
  });
  $('#kitBtn').onclick=openKit; $('#cbBtn').onclick=openCasebook; $('#setBtn').onclick=openSettings;
}
function bestStars(id){ const r=(SAVE.cases[id]||{}).best||{}; return Math.max(0,...Object.values(r)); }
function openPicker(l){
  modal(`<div class="panel-head" style="background:var(--yellow)">${l.name}: ${tr('CASES','SAKE')}<button class="close-x">✕</button></div><div class="content">
   ${l.caseIds.map(id=>{ const c=CASES[id], ok=caseUnlocked(id), r=SAVE.cases[id]||{};
     return `<div class="case-pick ${ok?'':'locked'}" data-c="${id}">${itemImg(c.thumb)}<div style="flex:1"><h3>${c.title}</h3><div style="font-weight:600">${ok?c.teaser:tr('🔒 Locked','🔒 Gesluit')}</div>${r.cold?`<div style="color:#2f6fe0;font-weight:800">❄ ${tr('Cold case','Onopgeloste saak')}</div>`:''}${busyTag(id)}</div><div class="mini-stars">${[1,2,3].map(n=>starSVG(bestStars(id)>=n)).join('')}</div></div>`;}).join('')}</div>`);
  $$('.case-pick').forEach(el=>el.onclick=()=>{ if(el.classList.contains('locked')) return sfx('dud'); openBrief(el.dataset.c); });
}
function kitKnown(id){ const it=ITEMS[id]; return it.rig==='circuit'?it.kind!=='object':!!it.known; }
function journalMark(id){ const it=ITEMS[id], j=SAVE.journal[id], J=RIG_JOURNAL[it.rig]; return kitKnown(id)?'':(j===true?J[0]:j===false?J[1]:'?'); }
function openKit(){
  const all=Object.keys(ITEMS);
  modal(`<div class="panel-head" style="background:var(--orange);color:#fff;text-shadow:2px 2px 0 #121212">${tr('LAB KIT','LABKIS')}: ${all.filter(haveItem).length} ${tr('ITEMS','ITEMS')}<button class="close-x">✕</button></div>
   <div class="content"><div class="legend">${tr('Discoveries you’ve made are marked on each item. ? = not tested yet.','Jou ontdekkings word by elke item gemerk. ? = nog nie getoets nie.')}</div>
   <div class="kitgrid">${all.map(id=>{ const h=haveItem(id), it=ITEMS[id]; return `<div class="tile ${h?'':'locked'}">${h?`<span class="jt">${journalMark(id)}</span>`:''}${itemImg(id)}<div class="tn">${h?it.name:'???'}</div></div>`;}).join('')}</div></div>`);
}
function openCasebook(){
  modal(`<div class="panel-head" style="background:var(--teal);color:#fff;text-shadow:2px 2px 0 #121212">${tr('CASEBOOK','SAAKBOEK')}<button class="close-x">✕</button></div>
   <div class="content">${LOCATIONS.flatMap(l=>l.caseIds).map(id=>CASES[id]).map(c=>{ const r=SAVE.cases[c.id]||{};
     return `<div class="cb-row">${itemImg(c.thumb).replace('<img','<img style="width:64px;height:64px"')}<div><h3>${c.title}</h3><div style="font-weight:600;font-size:14px">${c.teaser}</div>${r.cold?`<div style="color:#2f6fe0;font-weight:800">❄ ${tr('COLD CASE: try again!','ONOPGELOS: probeer weer!')}</div>`:''}${busyTag(c.id)}</div>
     <div class="diffs">${DIFFS.map(d=>`<div>${d.name}<div class="mini-stars">${[1,2,3].map(n=>starSVG((r.best||{})[d.id]>=n)).join('')}</div></div>`).join('')}</div></div>`;}).join('')}</div>`);
}
function openSettings(){
  modal(`<div class="panel-head" style="background:var(--yellow)">${tr('SETTINGS','INSTELLINGS')}<button class="close-x">✕</button></div>
   <div class="content"><div class="label">${tr('Language','Taal')}</div>${langBtns()}<div style="display:flex;gap:16px;flex-wrap:wrap;margin-top:20px"><button class="btn small" id="sEdit">${tr('Change detectives','Verander speurders')}</button><button class="btn small" id="sTitle">${tr('Title screen','Beginskerm')}</button><button class="btn small coral" id="sReset">${tr('Reset all progress','Vee alle vordering uit')}</button></div>
   <div ${window.JEM?'hidden':''}><div class="label" style="margin-top:20px">${tr('Play-testing','Speeltoets')}</div><button class="btn small ${SAVE.playtest?'teal':''}" id="sPlay">${SAVE.playtest?tr('✓ All locations open','✓ Alle plekke is oop'):tr('Open every location','Maak elke plek oop')}</button>
   <div style="font-size:14px;font-weight:700;margin-top:6px">${tr('Opens every part of town and every case straight away, for testing.','Maak elke deel van die dorp en elke saak dadelik oop, om te toets.')}</div></div></div>`);
  $('#sEdit').onclick=()=>{ closeModal(); openCreate(); };
  $('#sTitle').onclick=()=>{ closeModal(); renderTitle(); show('title'); };
  $('#sPlay').onclick=()=>{ SAVE.playtest=!SAVE.playtest; persist(); closeModal(); renderMap(); };
  $('#sReset').onclick=()=>{ modal(`<div class="panel-head" style="background:var(--coral);color:#fff;text-shadow:2px 2px 0 #121212">${tr('RESET ALL PROGRESS?','VEE ALLE VORDERING UIT?')}<button class="close-x">✕</button></div>
    <div class="content" style="font-size:20px;font-weight:700">${tr('Delete all detectives, stars and kit items?','Vee alle speurders, sterre en labkis-items uit?')}<div style="display:flex;gap:14px;justify-content:flex-end;margin-top:18px"><button class="btn small" id="rNo">${tr('No, keep everything','Nee, hou alles')}</button><button class="btn small coral" id="rYes">${tr('Yes, delete','Ja, vee uit')}</button></div></div>`);
    $('#rNo').onclick=openSettings; $('#rYes').onclick=()=>{ SAVE=defaultSave(); persist(); closeModal(); renderTitle(); show('title'); }; };
}

/* =================== BRIEF =================== */
let BRIEF={diff:0,lead:'observer'};
function openBrief(caseId,fresh){
  if(SAVE.paused[caseId]&&!fresh){ const c=CASES[caseId];
    modal(`<div class="panel-head" style="background:var(--yellow)">${tr('CASE','SAAK')}: ${c.title.toUpperCase()}<button class="close-x">✕</button></div>
     <div class="content" style="display:flex;gap:20px;align-items:center"><div style="width:110px;flex:none">${itemImg(c.thumb).replace('<img','<img width="110"')}</div><div style="flex:1;font-size:20px;font-weight:700">${tr('You’re already busy with this case. Your clues and test results are safe.','Jy is reeds besig met hierdie saak. Jou leidrade en toetsuitslae is veilig gestoor.')}
     <div style="display:flex;gap:14px;justify-content:flex-end;margin-top:18px"><button class="btn small" id="bAgain">${tr('Start over','Begin oor')}</button><button class="btn orange" id="bGo">${tr('CARRY ON ▶','SPEEL VERDER ▶')}</button></div></div></div>`);
    $('#bGo').onclick=()=>{ closeModal(); resumeCase(caseId); }; $('#bAgain').onclick=()=>openBrief(caseId,true); return; }
  const c=CASES[caseId], p=P(), r=SAVE.cases[caseId]||{};
  const draw=()=>{
    modal(`<div class="panel-head" style="background:var(--yellow)">${tr('CASE','SAAK')}: ${c.title.toUpperCase()}<button class="close-x">✕</button></div>
    <div class="content"><p style="font-size:19px;font-weight:700;margin:0 0 6px">${c.teaser}</p>${r.cold?`<p style="color:#2f6fe0;font-weight:800;margin:0">❄ ${tr('Cold case. Solve it now for up to 2 stars.','Onopgeloste saak. Los dit nou op vir tot 2 sterre.')}</p>`:''}
     <div class="label">${tr('How tough?','Hoe moeilik?')}</div>
     <div class="diff-row">${DIFFS.map((d,i)=>`<div class="choice ${BRIEF.diff===i?'sel':''}" data-d="${i}"><h3>${d.name}</h3><p>${d.desc}</p><div class="mini-stars" style="margin-top:6px">${[1,2,3].map(n=>starSVG(((r.best||{})[d.id]||0)>=n)).join('')}</div></div>`).join('')}</div>
     <div class="label">${tr('Who leads this case?','Wie lei hierdie saak?')}</div>
     <div class="lead-row">${p.sibs.map(s=>`<div class="choice ${BRIEF.lead===s.role?'sel':''}" data-l="${s.role}"><div class="mini">${portraitHTML(sibFace(s),sibBg(s))}<div><h3>${esc(s.name)}</h3><p>${s.role==='observer'?tr('👁 Observer: spots one extra clue at the start.','👁 Waarnemer: sien aan die begin een ekstra leidraad raak.'):tr('🔧 Tinkerer: one free hint that doesn’t cost a star.','🔧 “Tinkerer”: een gratis wenk, sonder om ’n ster te verloor.')}</p></div></div></div>`).join('')}</div>
     <div style="text-align:right;margin-top:18px"><button class="btn orange" id="takeCase">${tr('TAKE THE CASE ▶','VAT DIE SAAK ▶')}</button></div></div>`);
    $$('[data-d]').forEach(el=>el.onclick=()=>{BRIEF.diff=+el.dataset.d; draw();});
    $$('[data-l]').forEach(el=>el.onclick=()=>{BRIEF.lead=el.dataset.l; draw();});
    $('#takeCase').onclick=()=>{ closeModal(); startCase(caseId,BRIEF.diff,BRIEF.lead); };
  };
  draw();
}

/* =================== RUN + CLUES =================== */
let RUN=null, cardSeq=0;
/* ---------- pause and carry on: an unfinished case is kept, so players can go to the map and try another one ---------- */
function pauseCase(){ if(!RUN||SCREEN!=='case'||RUN.over||RUN.strikes>=3) return;
  const {c,...rest}=RUN; SAVE.paused[c.id]=JSON.parse(JSON.stringify({...rest,found:[...RUN.found],budget:RUN.budget===Infinity?'inf':RUN.budget,busy:false,selected:null,grantMsg:null,lang:LANG})); persist(); }
function leaveCase(){ if(!RUN||RUN.strikes>=3) return; if(RUN.busy) return void setTimeout(leaveCase,150);
  pauseCase(); RUN=null; closeModal(); renderMap(); show('map'); toast(tr('🗺 Your case is saved. Carry on whenever you like!','🗺 Jou saak is gestoor. Speel verder wanneer jy wil!'),'find'); }
function resumeCase(id){ const p=SAVE.paused[id], same=p.lang===LANG; RUN={...JSON.parse(JSON.stringify(p)),c:CASES[id],found:new Set(p.found),budget:p.budget==='inf'?Infinity:p.budget};
  cardSeq=Math.max(cardSeq,0,...RUN.cards.map(cd=>cd.id));
  if(!same){ RUN.said=''; RUN.clues.forEach(cl=>Object.assign(cl,clueWords(cl.id))); RUN.cards.forEach(fillCard); }
  const t=RUN.tab||'inv'; enterCase(); setTab(t); }
function clueWords(id){ if(id==='bonus'){ const n=sibByRole('observer').name, o=RUN.cl.obs; return {title:tr(`${n} noticed…`,`${n} het opgemerk…`),text:RUN.c.suspects[o.sid].look[o.look]}; }
  const h=hotList().find(x=>x.id===id); if(h.type==='talk') return {title:RUN.c.people[h.person].name,text:witnessText(h.person)};
  if(h.type==='look'){ const s=RUN.c.suspects[h.suspect]; return {title:h.title,text:s.look[RUN.cl.look[h.suspect]]||s.look.neutral}; } return {title:h.title,text:h.text}; }
addEventListener('pagehide',pauseCase); document.addEventListener('visibilitychange',()=>{ if(document.hidden) pauseCase(); });
let autoT; function autoSave(){ if(RUN&&RUN.busy) autoT=setTimeout(autoSave,500); else pauseCase(); }
['click','pointerup'].forEach(ev=>document.addEventListener(ev,()=>{ clearTimeout(autoT); autoT=setTimeout(autoSave,500); })); /* keep the saved copy up to date while playing */
const busyTag=id=>SAVE.paused[id]?`<div style="color:#c96b00;font-weight:800">⏸ ${tr('Busy with this case','Besig met hierdie saak')}</div>`:'';
const OPEN_BY_DIFF=[1,2,2];
function dealClues(c,diff,truth,suspects,lead){
  const innocents=shuffle(suspects.filter(s=>s!==truth));
  const nClear=Math.max(0,innocents.length-OPEN_BY_DIFF[diff]);
  const cleared=innocents.slice(0,nClear), openInn=innocents.slice(nClear);
  const look={}; suspects.forEach(s=>look[s]='neutral'); look[truth]='guilty';
  const wit={}, W=c.witnesses, normal=shuffle(Object.keys(W).filter(w=>!W[w].confident));
  cleared.forEach(sid=>{ const opts=['look',...normal.filter(w=>!wit[w]&&W[w].clear&&W[w].clear[sid])]; const pick=rnd(opts); if(pick==='look') look[sid]='clear'; else wit[pick]={kind:'clear',sid}; });
  const gChance=[1,.6,0][diff]; let gave=false;
  normal.forEach(w=>{ if(wit[w]) return; const g=W[w].guilty&&W[w].guilty[truth]; if(g&&!gave&&Math.random()<gChance){ wit[w]={kind:'guilty',sid:truth}; gave=true; } else wit[w]={kind:'filler'}; });
  if(diff===2) look[truth]=Math.random()<.5?'guilty':'neutral';
  Object.keys(W).filter(w=>W[w].confident).forEach(w=>{ wit[w]={kind:'blame',sid:rnd(innocents.filter(s=>W[w].blame[s]))}; });
  let obs=null;
  if(lead==='observer'){ if(openInn.length){ const s=rnd(openInn); obs={sid:s,look:'clear'}; } else obs={sid:truth,look:'guilty'}; }
  return {look,wit,obs,cleared,openInn};
}
function startCase(caseId,diff,lead){
  const c=CASES[caseId];
  const suspects=Object.keys(c.suspects).filter(k=>c.suspects[k].minDiff<=diff);
  const truth=rnd(suspects.filter(k=>!c.suspects[k].neverGuilty));
  const nSlots=(c.lab.roles||[0,0,0,0]).length;
  RUN={c,diff,lead,truth,suspects,cl:dealClues(c,diff,truth,suspects,lead),
    found:new Set(),clues:[],parts:[],slots:Array(nSlots).fill(null),cards:[],tests:0,
    budget:diff===0?Infinity:OPEN_BY_DIFF[diff]+1+(diff===2?2:0), rigOK:false, rigTried:[],
    hints:0,freeHint:lead==='tinkerer'?1:0,strikes:0,cleared:{},proven:{},confirm:{},marks:{},
    trayTab:'kit',selected:null,newItems:[],lastUnclear:false,acc:{},said:'',entered:false,busy:false,newest:null};
  if(RUN.cl.obs) RUN.clues.push({id:'bonus',kind:'bonus',...clueWords('bonus')});
  delete SAVE.paused[caseId]; persist();
  if(c.grants){ const g=c.grants.items.filter(id=>!SAVE.found.includes(id)); if(g.length){ SAVE.found.push(...g); persist(); RUN.grantMsg=c.grants.text; } }
  playHook();
}
function helper(){ return sibByRole(RUN.lead==='observer'?'tinkerer':'observer'); }
function leader(){ return sibByRole(RUN.lead); }

/* =================== HOOK =================== */
function playHook(){
  const c=RUN.c, h=c.hook, p=P(), sis=p.sibs.find(s=>s.rel==='Sister'), bro=p.sibs.find(s=>s.rel==='Brother');
  const panels=[
    `${img(c.bg,'bgimg')}<img class="fig" src="${sibBody(sis)}" style="left:4%;height:62%" alt=""><img class="fig" src="${sibBody(bro)}" style="left:44%;height:60%" alt="">`,
    `<div style="position:absolute;inset:0;background:var(--yellow)" class="dots"></div><div class="rays"></div><img class="focus ${h.focusAnim}" src="${A}items/${h.focus}.webp" alt=""><div class="sfxword">${h.word}</div>`,
    `<div style="position:absolute;inset:0;background:${h.color}" class="dots"></div><div class="rays"></div><img class="fig" src="${personBody(h.person)}" style="left:50%;translate:-50% 0;height:80%;bottom:80px" alt="">`];
  $('#hook').innerHTML=`<div class="corner-tr">${cornerBtns()}</div><div class="comic-strip">${panels.map((x,i)=>`<div class="cpanel">${x}<div class="caption ${i===2?'speech':''}">${h.captions[i]}</div></div>`).join('')}</div>
   <button class="btn small skip" id="hookSkip">${tr('Skip','Slaan oor')}</button><button class="btn orange next" id="hookNext">${tr('NEXT ▶','VOLGENDE ▶')}</button>`;
  show('hook');
  let step=0; const cp=$$('#hook .cpanel');
  const adv=()=>{ if(step<3){ cp[step].classList.add('show'); sfx('whoosh'); setTimeout(()=>sfx('thump'),180); if(step===2) setTimeout(shake,200); step++; if(step===3) $('#hookNext').innerHTML=tr('TAKE THE CASE ▶','VAT DIE SAAK ▶'); } else enterCase(); };
  setTimeout(adv,150); $('#hookNext').onclick=adv; $('#hookSkip').onclick=enterCase;
}

/* =================== CASE SCREEN =================== */
function enterCase(){
  const c=RUN.c;
  $('#case').innerHTML=`<div class="topbar"><div class="icon-btn" id="toMap" title="${tr('Back to town','Terug dorp toe')}">${ICON.map}</div><div class="case-title">${c.title.toUpperCase()}</div>
     <div class="tabs"><div class="tab" data-t="inv"><span class="n">1</span>${tr('INVESTIGATE','ONDERSOEK')}</div><div class="tab" data-t="lab"><span class="n">2</span>${tr('LAB','LAB')}</div><div class="tab" data-t="acc"><span class="n">3</span>${tr('ACCUSE','BESKULDIG')}</div></div>
     <div class="hearts" id="hearts"></div><button class="btn small" id="hintBtn" style="padding:6px 10px">${ICON.bulbHint}<span id="hintLbl">${tr('HINT','WENK')}</span></button>${cornerBtns()}</div>
   <div class="case-body"><div class="pane" id="paneInv"></div><div class="pane" id="paneLab"></div><div class="pane" id="paneAcc"></div></div>`;
  $$('#case .tab').forEach(t=>t.onclick=()=>setTab(t.dataset.t));
  $('#toMap').onclick=leaveCase;
  $('#hintBtn').onclick=giveHint;
  renderHearts(); updateHintBtn(); renderInv(); renderLab(); setTab('inv'); show('case');
  if(RUN.grantMsg){ const gm=RUN.grantMsg; RUN.grantMsg=null; setTimeout(()=>{ sfx('sparkle'); toast('🎒 '+gm,'find'); },700); }
}
function setTab(t){ RUN.tab=t; $$('#case .tab').forEach(x=>x.classList.toggle('on',x.dataset.t===t));
  $('#paneInv').classList.toggle('on',t==='inv'); $('#paneLab').classList.toggle('on',t==='lab'); $('#paneAcc').classList.toggle('on',t==='acc');
  if(t==='lab') renderLab(); if(t==='acc') renderAcc(); }
function renderHearts(bi){ $('#hearts').innerHTML=[0,1,2].map(i=>heartSVG(i>=RUN.strikes).replace('<svg',`<svg class="${i===bi?'breaking':''}"`)).join(''); }
function updateHintBtn(){ const b=$('#hintLbl'); if(b) b.textContent=RUN.freeHint?tr('FREE HINT','GRATIS WENK'):tr('HINT','WENK'); }

/* ---------- INVESTIGATE ---------- */
function hotList(){
  const c=RUN.c, list=c.hotspots.filter(h=>!h.suspect||RUN.suspects.includes(h.suspect)).map(h=>({...h,type:h.suspect?'look':h.find?'find':'info'}));
  Object.keys(c.people).forEach(k=>{ const pp=c.people[k]; list.push({id:'w_'+k,person:k,type:'talk',x:pp.x,y:pp.bottom-pp.h*0.62}); });
  return list;
}
function witnessText(w){ const a=RUN.cl.wit[w], W=RUN.c.witnesses[w]; if(a.kind==='clear') return W.clear[a.sid]; if(a.kind==='guilty') return W.guilty[a.sid]; if(a.kind==='blame') return W.blame[a.sid]; return W.filler; }
function renderInv(){
  const c=RUN.c, hs=hotList(), looks=hs.filter(h=>h.type==='look');
  const iconFor=h=>RUN.found.has(h.id)?ICON.check:h.type==='talk'?ICON.talk:h.type==='find'?ICON.sparkle:ICON.mag;
  const people=Object.entries(c.people).map(([k,v],i)=>`<div class="npcwrap" id="npc_${k}" style="height:${v.h}px;left:${v.x}px;top:${v.bottom-v.h}px"><img class="breathe ${RUN.entered?'':'hopin'}" src="${personBody(k)}" style="animation-delay:${RUN.entered?'':(.2+i*.15)+'s,'}${i*.9}s" alt=""></div>`).join('');
  const h=helper();
  $('#paneInv').innerHTML=`<div class="scene-wrap">${img(c.bg,'bgimg')}${ambientHTML(c)}${people}
     ${hs.map(h=>`<div class="hot ${h.type==='talk'?'talker':''} ${h.type==='find'?'find':''} ${RUN.found.has(h.id)?'done':''}" data-h="${h.id}" style="left:${h.x}px;top:${h.y}px"><div class="ring"></div>${iconFor(h)}</div>`).join('')}
     <div class="bubble-pop" id="pop"></div></div>
   <div class="scene-foot">${portraitHTML(sibFace(h),sibBg(h))}<div class="say">${RUN.found.size?tr('Listen carefully: some clues prove a thing is <b>fine</b>. We won’t need to test those!','Luister mooi: party leidrade bewys dat iets <b>in orde</b> is. Daardie goed hoef ons nie te toets nie!'):tr('Tap the glowing circles to search the scene and talk to people.','Tik op die gloeiende sirkels om die toneel te deursoek en met mense te praat.')}</div></div>
   <div class="notes panel"><div class="panel-head">${tr('CASE NOTES','SAAKNOTAS')}</div>
     <div class="list">${RUN.clues.length?RUN.clues.map(cl=>`<div class="clue ${cl.kind==='talk'?'witness':''} ${cl.kind==='bonus'?'bonus':''} ${RUN.newest===cl.id?'newest':''}"><span class="ct">${esc(cl.title)}</span>${esc(cl.text)}</div>`).join(''):`<div style="font-weight:700;padding:8px">${tr('Nothing yet. Start searching!','Nog niks nie. Begin soek!')}</div>`}</div>
     <div class="foot">${tr('Suspects found','Verdagtes gevind')}: ${RUN.parts.length} / ${looks.length}<div style="margin-top:8px;text-align:right"><button class="btn small teal" id="goLab">${tr('TO THE LAB ▶','NA DIE LAB ▶')}</button></div></div></div>`;
  RUN.entered=true; RUN.newest=null;
  const list=$('#paneInv .notes .list'); list.scrollTop=list.scrollHeight;
  $$('#paneInv .hot').forEach(el=>el.onclick=()=>openHot(el.dataset.h));
  $('#goLab').onclick=()=>setTab('lab');
}
function openHot(hid){
  const c=RUN.c, h=hotList().find(x=>x.id===hid); let text,title,thumb,got='';
  if(h.type==='talk'){ text=witnessText(h.person); title=c.people[h.person].name; thumb=`<img src="${personFace(h.person)}" alt="" style="object-fit:cover">`; sfx('talk'); const n=$('#npc_'+h.person); if(n){ n.classList.remove('talking'); void n.offsetWidth; n.classList.add('talking'); } }
  else if(h.type==='look'){ const s=c.suspects[h.suspect]; text=s.look[RUN.cl.look[h.suspect]]||s.look.neutral; title=h.title; thumb=itemImg(partIcon(h.suspect)); sfx('pop'); }
  else if(h.type==='find'){ text=h.text; title=h.title; thumb=itemImg(h.find); sfx('sparkle'); }
  else { text=h.text; title=h.title; thumb=ICON.mag; sfx('pop'); }
  if(!RUN.found.has(hid)){
    RUN.found.add(hid);
    if(h.type==='talk'||h.type==='info'){ RUN.clues.push({id:hid,title,text,kind:h.type==='talk'?'talk':'look'}); RUN.newest=hid; }
    else if(h.type==='look'){ RUN.clues.push({id:hid,title,text,kind:'look'}); RUN.newest=hid; if(!RUN.parts.includes(h.suspect)){ RUN.parts.push(h.suspect); got=tr(`🧪 Added to your Lab: <b>${partName(h.suspect)}</b>`,`🧪 By jou lab gevoeg: <b>${partName(h.suspect)}</b>`); } }
    else if(h.type==='find'){ const id=h.find; if(!SAVE.found.includes(id)){ SAVE.found.push(id); persist(); RUN.newItems.push(id); got=tr(`🎒 New kit item: <b>${ITEMS[id].name}</b>`,`🎒 Nuut in jou labkis: <b>${ITEMS[id].name}</b>`); } else got=tr(`You already have the ${ITEMS[id].name} in your kit.`,`Jy het reeds die ${ITEMS[id].name.toLowerCase()} in jou labkis.`); }
  }
  const pop=$('#pop');
  pop.innerHTML=`<div class="who"><div class="thumb">${thumb}</div><div><h3>${esc(title)}</h3>${esc(text)}</div></div>${got?`<div class="got">${got}</div>`:''}<button class="btn small ok" id="popOk">OK</button><div style="clear:both"></div>`;
  pop.style.left=Math.min(Math.max(h.x-210,10),930-440)+'px'; pop.style.top=(h.y>330?Math.max(h.y-300,10):h.y+50)+'px';
  pop.classList.remove('on'); void pop.offsetWidth; pop.classList.add('on');
  $('#popOk').onclick=()=>{ pop.classList.remove('on'); renderInv(); };
}

/* ---------- LAB model ---------- */
const CIRCUIT_POS=[[126,240],[340,112],[554,240],[340,368]];
function lab(){ return RUN.c.lab; }
function slotRoles(){ return lab().roles||[null,null,null,null]; }
function slotPos(){ if(lab().type==='circuit') return CIRCUIT_POS; const n=slotRoles().length, gap=160, x0=340-gap*(n-1)/2; return slotRoles().map((_,i)=>[x0+i*gap,372]); }
function partName(sid){ return RUN.c.suspects[sid].name; }
function partIcon(sid){ const s=RUN.c.suspects[sid]; return (RUN.truth===sid&&s.iconGuilty)||s.icon; }
function info(ref){
  if(!ref) return null;
  if(ref.t==='scene'){ const s=RUN.c.suspects[ref.id]; return {key:'s:'+ref.id,id:ref.id,scene:true,name:s.name.replace(/^(The|Die) /,''),Name:s.name,plural:!!s.plural,role:s.kind||s.role,icon:partIcon(ref.id),works:ref.id!==RUN.truth}; }
  const it=ITEMS[ref.id]; return {key:'k:'+ref.id,id:ref.id,scene:false,name:it.name.toLowerCase(),Name:it.name,role:it.kind||it.role,icon:ref.id,works:it.works};
}
function known(i){ if(i.scene){ if(RUN.cleared[i.id]) return true; if(RUN.proven[i.id]) return false; return undefined; } return kitKnown(i.id)?true:SAVE.journal[i.id]; }
function partStatus(sid){ if(RUN.cleared[sid]) return ['clear',tr('FINE ✓','IN ORDE ✓')]; if(RUN.proven[sid]) return ['fail',tr('TO BLAME!','SKULDIG!')]; if(RUN.confirm[sid]) return ['half',tr('FAILED ×1','MISLUK ×1')]; if(!RUN.parts.includes(sid)) return ['unk',tr('NOT FOUND','SOEK NOG')]; return ['unk',tr('UNTESTED','ONGETOETS')]; }
function words(infos){ const L=lab(); if(L.type!=='circuit') return {good:L.good.text,bad:L.bad.text,fine:tr('fine','in orde')};
  const out=infos&&infos.find(i=>i.role==='output'); const o=out?out.icon:'bulb'; return {good:o==='sBell'?tr('The bell rang','Die klok het gelui'):o==='buzzer'?tr('The buzzer buzzed','Die gonser het gegons'):tr('The bulb lit up','Die gloeilampie het gebrand'),bad:tr('Nothing happened','Niks het gebeur nie'),fine:tr('working','werk')}; }
function discWord(good){ const J=RIG_JOURNAL[lab().rig]; return good?J[2]:J[3]; }

/* ---------- LAB render ---------- */
function loopSVG(){ const [l,t,r,b]=[126,112,554,368]; const d=`M${l} ${t+24} Q${l} ${t} ${l+24} ${t} H${r-24} Q${r} ${t} ${r} ${t+24} V${b-24} Q${r} ${b} ${r-24} ${b} H${l+24} Q${l} ${b} ${l} ${b-24}Z`;
  return {svg:`<svg class="loop" viewBox="0 0 680 476"><path d="${d}" fill="none" stroke="${INK}" stroke-width="15"/><path d="${d}" fill="none" stroke="#ff4f5e" stroke-width="8"/><path id="flowPath" d="${d}" fill="none" stroke="#ffe46b" stroke-width="8" opacity="0"/></svg>`,d}; }
function boardHTML(){
  return `<h3>${tr('SUSPECTS','VERDAGTES')}</h3><div class="bhelp">${tr('Tap a suspect to mark it: ✓ fine · ? suspicious','Tik op ’n verdagte om dit te merk: ✓ in orde · ? verdag')}</div>`+RUN.suspects.map((sid,i)=>{const st=partStatus(sid), has=RUN.parts.includes(sid), m=RUN.marks[sid]||'';
    return `<div class="sus ${m?'m-'+m:''}" data-sus="${sid}" style="--r:${[-1.5,1,-0.5,1.5,-1][i%5]}deg;${has?'':'opacity:.6'}"><span class="pinhead"></span>${m?`<span class="mymark">${m==='fine'?tr('✓ FINE','✓ IN ORDE'):tr('? SUS','? VERDAG')}</span>`:''}
      <div class="ic">${has?itemImg(partIcon(sid)):'<span style="font:40px var(--head)">?</span>'}</div><div><div class="nm">${has?partName(sid):tr('Not found yet','Nog nie gevind nie')}</div><span class="stamp ${st[0]}">${st[1]}</span></div></div>`;}).join('');
}
function bindBoard(){ $$('#paneLab .sus').forEach(el=>{ const sid=el.dataset.sus;
  el.onclick=()=>{ if(!RUN.parts.includes(sid)) return; const m=RUN.marks[sid]||''; RUN.marks[sid]=m===''?'fine':m==='fine'?'sus':''; sfx('click'); $('#paneLab .board').innerHTML=boardHTML(); bindBoard(); showTip({t:'scene',id:sid}); };
  el.onpointerenter=e=>{ if(e.pointerType==='mouse'&&RUN.parts.includes(sid)) showTip({t:'scene',id:sid}); }; }); }
function renderLab(){ if(!RUN.rigOK) return renderPicker(); renderBench(); }

/* ---------- EXPERIMENT PICKER ---------- */
function budgetText(){ return RUN.budget===Infinity?`${lab().noun}: ∞`:`${lab().noun}: ${RUN.budget}`; }
function renderPicker(msg){
  const h=helper(), L=lab();
  $('#paneLab').innerHTML=`<div class="board">${boardHTML()}</div>
   <div class="picker"><h2>${tr('WHICH EXPERIMENT DO WE NEED?','WATTER EKSPERIMENT HET ONS NODIG?')}</h2>
    <div class="need">${portraitHTML(sibFace(leader()),sibBg(leader()))}<div>${tr(`We need to find out <b>${L.need}</b>.`,`Ons moet uitvind <b>${L.need}</b>.`)}<div style="font-size:14px;color:#56627a;margin-top:2px">${tr('Pick the experiment that can answer that question.','Kies die eksperiment wat daardie vraag kan beantwoord.')}${RUN.diff>0?tr(' A wrong pick costs one test!',' ’n Verkeerde keuse kos een toets!'):''}</div></div></div>
    <div class="riggrid">${shuffleStable(Object.keys(RIGS)).map(k=>{ const r=RIGS[k]; return `<div class="rigcard ${RUN.rigTried.includes(k)?'tried':''}" data-rig="${k}">${itemImg(r.icon)}<h3>${r.name}</h3><p>${r.q}</p></div>`; }).join('')}</div>
    <div class="pfoot">${portraitHTML(sibFace(h),sibBg(h))}<div class="say" id="psay"><span>${msg||tr('Think first: what question does each experiment answer?','Dink eers: watter vraag beantwoord elke eksperiment?')}</span></div><div class="pbudget">${budgetText()}</div></div></div>`;
  bindBoard();
  $$('#paneLab .rigcard').forEach(el=>el.onclick=()=>pickRig(el.dataset.rig));
}
let RIG_ORDER=null;
function shuffleStable(keys){ if(!RUN.rigOrder) RUN.rigOrder=shuffle(keys); return RUN.rigOrder; }
function pickRig(k){
  if(RUN.rigTried.includes(k)) return;
  const L=lab(), r=RIGS[k], run=RUN;
  if(k===L.rig){
    RUN.rigOK=true; sfx('right'); const card=$(`.rigcard[data-rig="${k}"]`); if(card) card.classList.add('right');
    setTimeout(()=>{ if(RUN!==run) return; renderBench(); say(tr(`Yes! The <b>${r.name}</b> can show us ${L.need}. ${L.intro}`,`Ja! Die <b>${r.name.toLowerCase()}</b> kan ons wys ${L.need}. ${L.intro}`)); },550); return;
  }
  RUN.rigTried.push(k); sfx('dud'); shake();
  let cost='';
  if(RUN.diff>0&&RUN.budget!==Infinity&&RUN.budget>0){ RUN.budget--; cost=tr(` <b>That wasted one of our tests.</b>`,` <b>Dit het een van ons toetse gemors.</b>`); }
  renderPicker(tr(`The ${r.name} answers “${r.q}” But we need to find out ${L.need}. That won’t help!${cost}`,`Die ${r.name.toLowerCase()} beantwoord “${r.q}” Maar ons moet uitvind ${L.need}. Dit gaan nie help nie!${cost}`));
}

/* ---------- BENCH ---------- */
function renderBench(){
  const h=helper(), L=lab(), circ=L.type==='circuit', lp=loopSVG(), rg=RIGS[L.rig];
  $('#paneLab').innerHTML=`<div class="board">${boardHTML()}</div>
   <div class="bench" id="bench">${img('bg/bench.webp','bgimg')}${circ?lp.svg:`<div class="night" id="night" style="background:${L.tint}"></div>`}
     <div class="hint-line">${L.prompt}</div><div class="rigtag">${itemImg(rg.icon)}${rg.name.toUpperCase()}</div>
     ${circ?[0,1,2].map(i=>`<div class="spark" style="offset-path:path('${lp.d}');animation-delay:${-i*.47}s"></div>`).join(''):`<div class="resbox"><img id="resImg" class="${L.anim==='grow'?'sprout':''}" src="${A}items/${iconOf(L.start)}.webp" alt=""></div><div class="daylbl" id="daylbl"></div>`}
     ${slotPos().map((p,i)=>`<div class="slot" data-s="${i}" style="left:${p[0]-66}px;top:${p[1]-66}px"><span class="num">${i+1}</span></div>`).join('')}
     <div class="budget" id="budget"></div><div class="burstfx" id="burstfx">${itemImg('burst')}<span id="burstTxt"></span></div></div>
   <div class="bench-controls"><div class="sayer">${portraitHTML(sibFace(h),sibBg(h))}<div class="say" id="say"></div></div><button class="btn small" id="clearBench">${tr('Clear','Maak leeg')}</button><button class="btn orange" id="runBtn">${tr('⚡ RUN TEST','⚡ TOETS')}</button></div>
   <div class="evidence" id="evid"></div>
   <div class="tray"><div class="ttabs"><div class="ttab ${RUN.trayTab==='kit'?'on':''}" data-tt="kit">${tr('OUR KIT','ONS LABKIS')}</div><div class="ttab ${RUN.trayTab==='scene'?'on':''}" data-tt="scene">${tr('SUSPECTS','VERDAGTES')}</div></div>
     <div class="grid" id="trayGrid"></div><div class="tipbox" id="tipbox"><div class="tempty">${tr('Hover over (or tap) anything to take a closer look.','Wys na iets (of tik daarop) om dit van naderby te bekyk.')}</div></div></div>`;
  $$('#paneLab .ttab').forEach(t=>t.onclick=()=>{ RUN.trayTab=t.dataset.tt; RUN.selected=null; renderBench(); });
  $('#runBtn').onclick=runTest;
  $('#clearBench').onclick=()=>{ if(RUN.busy) return; RUN.slots=RUN.slots.map(()=>null); resetFx(); renderSlots(); renderTray(); };
  $$('#paneLab .slot').forEach(sl=>{ sl.onclick=()=>slotTap(+sl.dataset.s); sl.onpointerenter=e=>{ const r=RUN.slots[+sl.dataset.s]; if(e.pointerType==='mouse'&&r) showTip(r); }; });
  bindBoard(); say(RUN.said||L.intro,true); renderSlots(); renderTray(); renderEvidence(); renderBudget();
}
function renderBudget(bump){ const b=$('#budget'); if(!b) return; b.textContent=budgetText(); b.classList.toggle('empty',RUN.budget===0); if(bump){ b.classList.remove('bump'); void b.offsetWidth; b.classList.add('bump'); } }
/* long messages: make the letters a little smaller until everything fits */
function fitText(el,min=12){ let f=15; el.style.fontSize=f+'px'; while(f>min&&el.scrollHeight>el.clientHeight+1){ f-=.5; el.style.fontSize=f+'px'; } }
function say(t,quiet){ RUN.said=t; const el=$('#say'); if(el){ el.innerHTML=`<span>${t}</span>`; fitText(el); if(!quiet){ el.classList.remove('new'); void el.offsetWidth; el.classList.add('new'); } } }
function selRole(){ const i=info(RUN.selected); return i&&i.role; }
function renderSlots(jp){
  const roles=slotRoles();
  RUN.slots.forEach((ref,i)=>{ const el=$(`#paneLab .slot[data-s="${i}"]`); if(!el) return; const inf=info(ref);
    el.className='slot'+(inf?' filled':'')+(inf&&inf.scene?' scenepart':'')+(RUN.selected&&!inf&&(!roles[i]||roles[i]===selRole())?' ready':'');
    el.innerHTML=`<span class="num">${i+1}</span>${!inf&&roles[i]?`<span class="rolelbl">${ROLE_NAMES[roles[i]]}</span>`:''}${inf?itemImg(inf.icon).replace('class=""',`class="${jp===i?'placed':''}"`):''}${inf?`<span class="slotlabel">${esc(inf.Name)}</span>`:''}`; });
}
function roleTag(role){ return lab().type==='circuit'?'':`<span class="rl">${ROLE_NAMES[role]}</span>`; }
function renderTray(){
  const g=$('#trayGrid'); if(!g) return; let html='';
  if(RUN.trayTab==='kit') html=RUN.c.kit.filter(haveItem).map(id=>{ const it=ITEMS[id]; return `<div class="tile ${RUN.selected&&RUN.selected.t==='kit'&&RUN.selected.id===id?'sel':''} ${RUN.newItems.includes(id)?'new':''}" data-t="kit" data-id="${id}">${roleTag(it.role)}<span class="jt">${journalMark(id).replace('?','')}</span>${itemImg(id)}<div class="tn">${it.name}</div></div>`;}).join('');
  else html=RUN.parts.length?RUN.parts.map(sid=>{ const used=RUN.slots.some(r=>r&&r.t==='scene'&&r.id===sid), st=partStatus(sid), s=RUN.c.suspects[sid];
      return `<div class="tile scenepart ${used?'used':''} ${RUN.selected&&RUN.selected.t==='scene'&&RUN.selected.id===sid?'sel':''}" data-t="scene" data-id="${sid}">${roleTag(s.role)}<span class="jt">${st[0]==='clear'?'✓':st[0]==='fail'?'✖':''}</span>${itemImg(partIcon(sid))}<div class="tn">${partName(sid)}</div></div>`;}).join('')
      :`<div style="grid-column:1/3;font-weight:700;padding:8px">${tr('No suspects yet. Search the scene in <b>Investigate</b> to find them.','Nog geen verdagtes nie. Deursoek die toneel by <b>Ondersoek</b> om hulle te vind.')}</div>`;
  g.innerHTML=html; $$('.tile',g).forEach(attachDrag);
}
function showTip(ref){
  const box=$('#tipbox'); if(!box) return; let icon,title,desc,know;
  if(ref.t==='scene'){ const s=RUN.c.suspects[ref.id], st=partStatus(ref.id); icon=partIcon(ref.id); title=s.name; desc=ref.id===RUN.truth?(s.tip.guilty||s.tip.innocent):s.tip.innocent;
    know=st[0]==='clear'?tr('✓ Tested: it’s fine.','✓ Getoets: dis in orde.'):st[0]==='fail'?tr('✖ Tested: this is the problem!','✖ Getoets: dis die probleem!'):st[0]==='half'?tr('? Failed once. Repeat to be sure.','? Het een keer misluk. Herhaal om seker te maak.'):tr('? Not tested yet.','? Nog nie getoets nie.'); }
  else { const it=ITEMS[ref.id], j=SAVE.journal[ref.id], J=RIG_JOURNAL[it.rig]; icon=ref.id; title=it.name; desc=it.about;
    know=kitKnown(ref.id)?tr('✓ From our kit: we know this works.','✓ Uit ons labkis: ons weet dit werk.'):j===true?tr(`✓ We found out it ${J[2]}.`,`✓ Ons het uitgevind: dit ${J[2]}.`):j===false?tr(`✖ We found out it ${J[3]}.`,`✖ Ons het uitgevind: dit ${J[3]}.`):tr('? We haven’t tested this yet.','? Ons het dit nog nie getoets nie.'); }
  box.innerHTML=`<div class="ti">${itemImg(icon)}</div><div><h4>${esc(title)}</h4><div class="td">${esc(desc)}</div><div class="tk">${know}</div></div>`;
  box.classList.remove('flash'); void box.offsetWidth; box.classList.add('flash');
}
function renderEvidence(){ const e=$('#evid'); if(!e) return;
  e.innerHTML=RUN.cards.length?RUN.cards.slice().reverse().map(cd=>cardHTML(cd).replace('class="ecard ',`class="ecard ${cd.id===RUN.newestCard?'newest ':''}`)).join(''):`<div class="empty">${tr('Test results you can use as PROOF will appear here.','Toetsuitslae wat jy as BEWYS kan gebruik, verskyn hier.')}</div>`; RUN.newestCard=null; }
function cardHTML(cd,pick){ return `<div class="ecard ${cd.type} ${pick?'pick':''}" data-c="${cd.id}"><span class="ct">${cd.title}</span>${cd.text}</div>`; }
function targetSlot(slot,ref){ const roles=slotRoles(), role=info(ref).role; if(!roles[slot]||roles[slot]===role) return slot;
  const j=roles.indexOf(role); if(j>=0){ say(tr(`That goes in the <b>${ROLE_NAMES[role]}</b> spot. Popped it in for you!`,`Dit hoort by <b>${ROLE_NAMES[role]}</b>. Ek het dit vir jou daar ingesit!`),true); return j; } return -1; }
function placeAt(slot,ref){ if(RUN.busy) return; slot=targetSlot(slot,ref); if(slot<0) return;
  if(ref.t==='scene') RUN.slots=RUN.slots.map(r=>r&&r.t==='scene'&&r.id===ref.id?null:r);
  RUN.slots[slot]={...ref}; RUN.selected=null; resetFx(); sfx('pop'); renderSlots(slot); renderTray(); }
function slotTap(i){ if(RUN.busy) return; if(RUN.selected){ placeAt(i,RUN.selected); return; } if(RUN.slots[i]){ RUN.slots[i]=null; resetFx(); sfx('click'); renderSlots(); renderTray(); } }
function attachDrag(tile){
  let sx,sy,drag=false,ghost=null,over=null; const ref={t:tile.dataset.t,id:tile.dataset.id};
  tile.addEventListener('pointerenter',e=>{ if(e.pointerType==='mouse') showTip(ref); });
  tile.addEventListener('pointerdown',e=>{ sx=e.clientX; sy=e.clientY; drag=false; tile.setPointerCapture(e.pointerId); });
  tile.addEventListener('pointermove',e=>{ if(sx===undefined) return;
    if(!drag&&Math.hypot(e.clientX-sx,e.clientY-sy)>8){ drag=true; ghost=document.createElement('div'); ghost.className='ghost'; const s=+getComputedStyle(document.documentElement).getPropertyValue('--scale')||1;
      ghost.style.width=ghost.style.height=(110*s)+'px'; ghost.style.margin=`${-55*s}px 0 0 ${-55*s}px`; ghost.innerHTML=itemImg(ref.t==='scene'?partIcon(ref.id):ref.id); document.body.appendChild(ghost); }
    if(drag){ ghost.style.left=e.clientX+'px'; ghost.style.top=e.clientY+'px'; const el=document.elementFromPoint(e.clientX,e.clientY), sl=el&&el.closest('#paneLab .slot'); if(over&&over!==sl) over.classList.remove('hover'); if(sl) sl.classList.add('hover'); over=sl; } });
  tile.addEventListener('pointerup',()=>{ if(sx===undefined) return;
    if(drag){ if(ghost) ghost.remove(); if(over){ over.classList.remove('hover'); placeAt(+over.dataset.s,ref); } }
    else { RUN.selected=(RUN.selected&&RUN.selected.t===ref.t&&RUN.selected.id===ref.id)?null:ref; showTip(ref); renderTray(); renderSlots(); if(RUN.selected) { const nm=ref.t==='scene'?partName(ref.id):ITEMS[ref.id].name; say(tr(`Now tap a spot on the bench to put the <b>${nm.replace(/^The /,'')}</b> there.`,`Tik nou op ’n plek op die werkbank om die <b>${nm.replace(/^Die /,'')}</b> daar te sit.`),true); }; }
    sx=undefined; drag=false; ghost=null; over=null; });
  tile.addEventListener('pointercancel',()=>{ if(ghost) ghost.remove(); sx=undefined; drag=false; });
}

/* ---------- LAB effects ---------- */
function resetFx(){
  const fp=$('#flowPath'); if(fp){ fp.setAttribute('opacity','0'); fp.classList.remove('flow'); }
  $$('#paneLab .spark').forEach(s=>s.classList.remove('on')); $$('#paneLab .slot img').forEach(s=>s.classList.remove('ringing','glowing'));
  const b=$('#burstfx'); if(b) b.classList.remove('on');
  const ri=$('#resImg'), L=RUN&&lab(); if(ri&&L&&L.start&&!RUN.busy){ ri.src=A+'items/'+iconOf(L.start)+'.webp'; ri.className=L.anim==='grow'?'sprout':''; ri.style.scale=''; }
  const dl=$('#daylbl'); if(dl) dl.classList.remove('on');
}
function burst(word,tone){ const b=$('#burstfx'); $('#burstTxt').textContent=word; b.className='burstfx '+(tone||''); void b.offsetWidth; b.classList.add('on'); }
function circuitFx(lit,infos){
  resetFx(); let word=lit?tr('ZAP!','ZAP!'):'. . .';
  if(lit){ const fp=$('#flowPath'); fp.setAttribute('opacity','1'); fp.classList.add('flow'); $$('#paneLab .spark').forEach(s=>s.classList.add('on')); sfx('zap'); } else sfx('dud');
  infos.forEach((inf,i)=>{ if(inf.role!=='output'||!lit) return; const sl=$(`#paneLab .slot[data-s="${i}"] img`);
    if(inf.icon==='bulb'){ sl.src=A+'items/bulbLit.webp'; sl.classList.add('glowing'); word=tr('GLOW!','GLOEI!'); }
    if(inf.icon==='sBell'){ sl.classList.add('ringing'); word=tr('RIIIING!','TRIIING!'); setTimeout(()=>sfx('ring'),120); }
    if(inf.icon==='buzzer'){ sl.classList.add('ringing'); word=tr('BZZZZ!','ZZZZZ!'); sfx('buzz'); } });
  burst(word,lit?'':'grey');
}
function rigFx(good,done){
  resetFx(); RUN.busy=true; const L=lab(), ri=$('#resImg'), dl=$('#daylbl'), n=$('#night');
  ri.src=A+'items/'+iconOf(L.start)+'.webp'; dl.classList.add('on'); n.classList.remove('cycle'); void n.offsetWidth; n.classList.add('cycle'); sfx(L.sound);
  let d=1; dl.textContent=L.timer.replace('#',d); const iv=setInterval(()=>{ d++; dl.textContent=L.timer.replace('#',d); sfx('tick'); if(d>=6) clearInterval(iv); },240);
  if(L.anim==='grow'){ ri.className='sprout'; requestAnimationFrame(()=>requestAnimationFrame(()=>{ ri.className=''; ri.style.scale=good?'1':'.8'; })); } else ri.className='shaking';
  setTimeout(()=>{ const out=good?L.good:L.bad;
    ri.src=A+'items/'+iconOf(out.img)+'.webp'; ri.style.scale=''; ri.className=out.cls||'popres';
    if(out.flash) flash(out.flash);
    burst(out.word, good?'green':'grey'); sfx(good?'sparkle':'wilt'); dl.classList.remove('on'); RUN.busy=false; done(); },1650);
}

/* ---------- LAB rules ---------- */
/* cardSeq numbers the test cards */
function fillCard(cd){
  const inf=cd.refs.map(info), W=words(cd.out?[{role:'output',icon:cd.out}]:[]), circ=lab().type==='circuit', f=inf[0], pl=inf.length>1||f.plural, N=listNames(inf);
  if(cd.type==='works'){ cd.title=tr('✓ IT’S FINE','✓ DIS IN ORDE'); cd.text=tr(`We tested ${N}. ${W.good}, so ${pl?'they are':'it’s'} ${W.fine}.`,`Ons het ${N} getoets. ${W.good}. Dit beteken ${circ?(pl?'hulle werk':'dit werk'):(pl?'hulle is in orde':'dit is in orde')}.`); }
  if(cd.type==='pending'){ cd.title=tr('? FAILED ONCE','? EEN KEER MISLUK'); cd.text=tr(`Only new thing: ${N}. ${W.bad}. Repeat to be sure!`,`Enigste nuwe ding: ${N}. ${W.bad}. Herhaal om seker te maak!`); }
  if(cd.type==='proof'&&cd.twice){ cd.title=tr('★ PROOF (TESTED TWICE)','★ BEWYS (TWEE KEER GETOETS)'); cd.text=tr(`Only new thing: ${N}. ${W.bad}, twice. Everything else is fine. ${pl?'They’re':'It’s'} to blame!`,`Enigste nuwe ding: ${N}. ${W.bad}, twee keer. Alles anders is in orde. ${pl?'Hulle is':'Dit is'} die skuldige!`); }
  else if(cd.type==='proof'){ cd.title=tr('★ PROOF','★ BEWYS'); cd.text=tr(`Only new thing: ${N}. ${W.bad}. Everything else is fine, so ${pl?'they’re':'it’s'} to blame!`,`Enigste nuwe ding: ${N}. ${W.bad}. Alles anders is in orde, so ${pl?'hulle':'dit'} is die skuldige!`); }
  if(cd.type==='unclear'){ cd.title=tr('? UNCLEAR','? ONDUIDELIK'); cd.text=tr(`${W.bad}, but ${N} were ${bothAll(inf.length)} untested. Can’t tell which one caused it.`,`${W.bad}, maar ${N} was ${bothAll(inf.length)} ongetoets. Ons kan nie sê watter een dit veroorsaak het nie.`); }
}
const refsOf=arr=>arr.map(i=>({t:i.scene?'scene':'kit',id:i.id}));
function addCard(cd){ const o=RUN.slots.map(info).find(i=>i&&i.role==='output'); cd.out=o?o.icon:null; fillCard(cd); cd.id=++cardSeq; RUN.cards.push(cd); RUN.newestCard=cd.id; }
function listNames(arr){ const n=arr.map(i=>`${tr('the','die')} <b>${i.name}</b>`); return n.length<2?n.join(''):n.slice(0,-1).join(', ')+tr(' and ',' en ')+n[n.length-1]; }
function bothAll(n){ return n===2?tr('both','albei'):tr('all','almal'); }
function runTest(){
  if(RUN.busy) return;
  const L=lab(), infos=RUN.slots.map(info), circ=L.type==='circuit';
  if(infos.some(x=>!x)){ const empty=RUN.slots.map((r,i)=>r?null:i).filter(i=>i!==null); sfx('dud');
    say(circ?tr(`There’s a gap at spot ${empty.map(i=>i+1).join(' & ')}. Electricity needs a complete loop to flow, so fill every spot.`,`Daar’s ’n gaping by plek ${empty.map(i=>i+1).join(' & ')}. Elektrisiteit het ’n volledige kring nodig om te vloei, so vul elke plek.`):tr(`This test still needs: <b>${empty.map(i=>ROLE_NAMES[slotRoles()[i]].toLowerCase()).join(', ')}</b>.`,`Hierdie toets kort nog: <b>${empty.map(i=>ROLE_NAMES[slotRoles()[i]].toLowerCase()).join(', ')}</b>.`));
    empty.forEach(i=>{ const sl=$(`#paneLab .slot[data-s="${i}"]`); sl.classList.add('hover'); setTimeout(()=>sl.classList.remove('hover'),700); }); return; }
  if(circ&&!infos.some(i=>i.role==='power')){ sfx('dud'); return say(tr(`Nothing will happen: there’s no <b>power source</b>. A battery, maybe?`,`Niks gaan gebeur nie: daar’s geen <b>kragbron</b> nie. ’n Battery, dalk?`)); }
  if(circ&&!infos.some(i=>i.role==='output')){ sfx('dud'); return say(tr(`Even if electricity flows, how would we know? We need something that <b>shows</b> it working, like a bulb.`,`Selfs al vloei daar elektrisiteit, hoe sal ons weet? Ons het iets nodig wat <b>wys</b> dat dit werk, soos ’n gloeilampie.`)); }
  const uniq=[]; infos.forEach(i=>{ if(!uniq.find(u=>u.key===i.key)) uniq.push(i); });
  const sceneOn=uniq.filter(i=>i.scene);
  if(sceneOn.length){ if(RUN.budget<=0){ sfx('dud'); return offerExtraTest(); } RUN.budget--; renderBudget(true); }
  RUN.tests++;
  if(RUN.diff===2&&sceneOn.length&&Math.random()<0.25){ resetFx(); burst(circ?tr('FLICKER?','FLIKKER?'):tr('OOPS!','OEPS!'),'pink'); sfx('flicker'); return say(L.flaky+(RUN.budget===0?tr(` …and that was our last one!`,` …en dit was ons laaste een!`):'')); }
  const failers=infos.filter(i=>!i.works), good=failers.length===0, unknowns=uniq.filter(i=>known(i)===undefined), W=words(infos);
  const apply=()=>{ judge(good,failers,unknowns,sceneOn,W); renderEvidence(); renderTray(); const bd=$('#paneLab .board'); if(bd){ bd.innerHTML=boardHTML(); bindBoard(); } };
  if(circ){ circuitFx(good,infos); apply(); } else rigFx(good,apply);
}
function judge(good,failers,unknowns,sceneOn,W){
  const circOK=lab().type==='circuit';
  if(good){ const disc=[];
    unknowns.forEach(u=>{ if(u.scene) RUN.cleared[u.id]=true; else { SAVE.journal[u.id]=true; disc.push(u); } }); persist();
    if(sceneOn.length){ const pl=sceneOn.length>1||sceneOn[0].plural;
      addCard({type:'works',parts:sceneOn.map(s=>s.id),refs:refsOf(sceneOn)});
      say(tr(`${W.good}! So ${listNames(sceneOn)} ${pl?'are':'is'} <b>not</b> the problem. Cross ${pl?'them':'it'} off!`,`${W.good}! Dit beteken ${listNames(sceneOn)} is <b>nie</b> die probleem nie. Skakel ${pl?'hulle':'dit'} uit!`)); }
    else if(disc.length) say(tr(`${W.good}! So ${listNames(disc)} ${discWord(true)}. Good to know.`,`${W.good}! Dit beteken ${listNames(disc)} ${discWord(true)}. Goed om te weet.`));
    else say(tr(`${W.good}! Our kit set-up works. Now swap in <b>one</b> suspect at a time to compare.`,`${W.good}! Die opstelling uit ons labkis werk. Ruil nou <b>een</b> verdagte op ’n slag in om te vergelyk.`));
    disc.forEach(d=>{ sfx('sparkle'); toast(tr(`${RIG_JOURNAL[lab().rig][0]} Discovery: the ${d.name} ${discWord(true)}!`,`${RIG_JOURNAL[lab().rig][0]} Ontdekking: die ${d.name} ${discWord(true)}!`),'find'); }); return; }
  const f=failers[0];
  if(unknowns.length===1&&failers.length===1&&f.key===unknowns[0].key){
    if(f.scene){ const prev=RUN.cards.find(cd=>cd.type==='pending'&&cd.part===f.id);
      if(RUN.diff===2&&!(RUN.confirm[f.id]>=1)){ RUN.confirm[f.id]=1;
        addCard({type:'pending',part:f.id,refs:refsOf([f])});
        say(tr(`${W.bad}! Everything else came from our kit… but results can be wobbly. Let’s run that <b>exact</b> test once more to be sure.`,`${W.bad}! Ons weet alles anders is in orde… maar uitslae kan wankelrig wees. Kom ons doen <b>presies</b> daardie toets nog een keer om seker te maak.`)); }
      else { RUN.proven[f.id]=true; if(RUN.diff===2) RUN.confirm[f.id]=2;
        if(prev){ prev.type='proof'; prev.twice=true; fillCard(prev); RUN.newestCard=prev.id; }
        else addCard({type:'proof',part:f.id,refs:refsOf([f])});
        say(tr(`${W.bad}! And everything else in the test is stuff we <b>know</b> is fine. So it must be ${listNames([f])}. That’s PROOF!`,`${W.bad}! En ons <b>weet</b> alles anders in die toets is in orde. Dit moet dus ${listNames([f])} wees. Dis BEWYS!`)); setTimeout(()=>sfx('stamp'),300); } }
    else { SAVE.journal[f.id]=false; persist(); say(tr(`${W.bad}! Everything else is fine, so the <b>${f.name}</b> must be the reason.`,`${W.bad}! Alles anders is in orde, so die <b>${f.name}</b> moet die rede wees.`)); toast(tr(`${RIG_JOURNAL[lab().rig][1]} Discovery: the ${f.name} ${discWord(false)}!`,`${RIG_JOURNAL[lab().rig][1]} Ontdekking: die ${f.name} ${discWord(false)}!`),'find'); }
    RUN.lastUnclear=false;
  } else if(unknowns.length===0) say(tr(`${W.bad}. But we already knew ${listNames(failers)} would cause that. That test didn’t teach us anything new.`,`${W.bad}. Maar ons het reeds geweet ${listNames(failers)} sou dit veroorsaak. Daardie toets het ons niks nuuts geleer nie.`));
  else { RUN.lastUnclear=true; const sceneU=unknowns.filter(u=>u.scene);
    if(sceneU.length) addCard({type:'unclear',parts:sceneU.map(s=>s.id),refs:refsOf(unknowns)});
    say(tr(`${W.bad}… but ${listNames(unknowns)} were ${bothAll(unknowns.length)} untested. Which one caused it? We can’t tell!`,`${W.bad}… maar ${listNames(unknowns)} was ${bothAll(unknowns.length)} ongetoets. Watter een het dit veroorsaak? Ons kan nie sê nie!`)); }
}
function offerExtraTest(){
  const L=lab(), J=RUN.c.judge;
  if(3-RUN.strikes<=1){ say(tr(`We’re out of ${L.noun.toLowerCase()}, and we can’t risk our last ❤. Use the evidence and clues we have.`,`Ons ${L.noun.toLowerCase()} is op, en ons kan nie ons laaste ❤ waag nie. Gebruik die bewyse en leidrade wat ons het.`)); return; }
  modal(`<div class="panel-head" style="background:var(--coral);color:#fff;text-shadow:2px 2px 0 #121212">${tr(`OUT OF ${L.noun}!`,`${L.noun} IS OP!`)}<button class="close-x">✕</button></div>
   <div class="content" style="display:flex;gap:18px;align-items:center"><img src="${personFace(J.id)}" style="width:110px;border:4px solid #121212;border-radius:10px;background:#ffd23f" alt="">
   <div style="font-size:20px;font-weight:700">${J.name}: ${tr('“I can find you <b>one</b> more… but it’ll cost you.”<br><br>Trade a ❤ for one extra test?','“Ek kan nog <b>een</b> vir julle kry… maar dit gaan julle kos.”<br><br>Ruil ’n ❤ vir een ekstra toets?')}
   <div style="display:flex;gap:14px;justify-content:flex-end;margin-top:14px"><button class="btn small" id="xNo">${tr('No, I’ll think harder','Nee, ek sal harder dink')}</button><button class="btn small coral" id="xYes">${tr('Yes (−1 ❤)','Ja (−1 ❤)')}</button></div></div></div>`);
  $('#xNo').onclick=closeModal;
  $('#xYes').onclick=()=>{ closeModal(); RUN.strikes++; renderHearts(RUN.strikes-1); sfx('heart'); flash('red'); RUN.budget=1; renderBudget(true); say(tr(`One more test. Make it count!`,`Nog een toets. Gebruik dit slim!`)); };
}

/* ---------- HINTS ---------- */
function hintText(){
  const L=lab(), looks=hotList().filter(h=>h.type==='look'), foundLooks=looks.filter(h=>RUN.found.has(h.id)).length, talks=hotList().filter(h=>h.type==='talk'), heard=talks.filter(h=>RUN.found.has(h.id)).length, noun=L.noun.toLowerCase();
  if(RUN.cards.some(cd=>cd.type==='proof')) return tr(`We’ve got PROOF! Go to <b>Accuse</b>, pick the guilty suspect and show the ★ PROOF card.`,`Ons het BEWYS! Gaan na <b>Beskuldig</b>, kies die skuldige verdagte en wys die ★ BEWYS-kaart.`);
  if(foundLooks===0) return tr(`Let’s search the scene first. Tap the glowing circles, and talk to people too.`,`Kom ons deursoek eers die toneel. Tik op die gloeiende sirkels, en praat ook met mense.`);
  if(heard<talks.length) return tr(`We haven’t talked to everyone yet. Witnesses might tell us which things are definitely <b>fine</b>.`,`Ons het nog nie met almal gepraat nie. Getuies kan dalk vir ons sê watter goed beslis <b>in orde</b> is.`);
  if(!RUN.rigOK) return tr(`In the Lab, we have to choose the right experiment. Ask yourself: are we trying to find out about electricity? Plants? Heat? Mud? Light? Magnets? Floating? Grip? The mystery is about <b>${L.need}</b>.`,`In die lab moet ons die regte eksperiment kies. Vra jouself: wil ons iets uitvind oor elektrisiteit? Plante? Hitte? Modder? Lig? Magnete? Dryf? Greep? Ons moet uitvind <b>${L.need}</b>.`);
  if(RUN.cards.some(cd=>cd.type==='pending')) return tr(`One bad result isn’t enough when results are wobbly. Run the <b>same</b> test again to be sure.`,`Een slegte uitslag is nie genoeg wanneer uitslae wankelrig is nie. Doen <b>dieselfde</b> toets weer om seker te maak.`);
  if(RUN.lastUnclear) return tr(`We put more than one untested thing in at once. Swap the extras for kit things we <b>know</b> are fine, so only ONE thing is new.`,`Ons het meer as een ongetoetste ding gelyk ingesit. Ruil die ekstras om vir goed uit ons labkis wat ons <b>weet</b> in orde is, sodat net EEN ding nuut is.`);
  if(RUN.budget===0) return tr(`We’re out of ${noun}. Without a ★ PROOF card, an accusation is a gamble. Which suspect does the evidence point to?`,`Ons ${noun} is op. Sonder ’n ★ BEWYS-kaart is ’n beskuldiging ’n raaiskoot. Na watter verdagte wys die bewyse?`);
  if(RUN.tests===0) return tr(`Idea: set up a test using only kit things we know are fine: ${L.kitHint}. Then swap in just ONE suspect.`,`Idee: stel ’n toets op met net goed uit ons labkis wat ons weet in orde is: ${L.kitHint}. Ruil dan net EEN verdagte in.`)+(RUN.budget!==Infinity?tr(` We only have ${RUN.budget} ${noun}, so don’t test things a clue has already proved fine!`,` Ons het net ${RUN.budget} ${noun} oor, so moenie goed toets wat ’n leidraad reeds bewys het in orde is nie!`):'');
  const untested=RUN.suspects.filter(s=>RUN.parts.includes(s)&&!RUN.cleared[s]&&!RUN.proven[s]);
  if(foundLooks<looks.length&&untested.length===0) return tr(`There are still suspects we haven’t found. Back to <b>Investigate</b>!`,`Daar is nog verdagtes wat ons nie gevind het nie. Terug na <b>Ondersoek</b>!`);
  if(RUN.budget!==Infinity) return tr(`Read the case notes again. Which suspects has a clue <b>proved</b> fine? Mark them ✓ on the board, then test the others.`,`Lees weer die saaknotas. Watter verdagtes is volgens ’n leidraad <b>beslis</b> in orde? Merk hulle ✓ op die bord en toets dan die ander.`);
  if(untested.length) return tr(`Still untested: ${untested.map(s=>'<b>'+partName(s)+'</b>').join(', ')}. Test them one at a time.`,`Nog nie getoets nie: ${untested.map(s=>'<b>'+partName(s)+'</b>').join(', ')}. Toets hulle een vir een.`);
  return tr(`Look at the suspects board. Which one hasn’t been crossed off?`,`Kyk na die verdagtebord. Watter een is nog nie uitgeskakel nie?`);
}
function giveHint(){ const t=hintText(); if(RUN.freeHint>0) RUN.freeHint--; else RUN.hints++; updateHintBtn(); sfx('page'); const h=helper();
  modal(`<div class="panel-head" style="background:var(--yellow)">${esc(h.name).toUpperCase()} ${tr('SAYS…','SÊ…')}<button class="close-x">✕</button></div>
   <div class="content"><div style="display:flex;gap:16px;align-items:center">${portraitHTML(sibFace(h),sibBg(h),'width:110px;height:110px')}<div style="font-size:21px;font-weight:700">${t}</div></div>
   <div style="text-align:right;margin-top:10px;font-size:14px;font-weight:700;color:#56627a">${tr('Hints used','Wenke gebruik')}: ${RUN.hints}${RUN.freeHint?tr(' (+1 free left)',' (nog 1 gratis oor)'):''}</div></div>`); }

/* ---------- ACCUSE ---------- */
function renderAcc(){
  const a=RUN.acc, sus=RUN.suspects.filter(s=>RUN.parts.includes(s));
  $('#paneAcc').innerHTML=`<div class="acc-wrap">
    <div class="acc-col"><div class="panel"><div class="panel-head">${tr('1 · WHO’S TO BLAME?','1 · WIE IS DIE SKULDIGE?')}</div><div class="scroll">${sus.length?sus.map(sid=>{const st=partStatus(sid); return `<div class="sus ${a.suspect===sid?'sel':''}" data-s="${sid}"><div class="ic">${itemImg(partIcon(sid))}</div><div><div class="nm">${partName(sid)}</div><span class="stamp ${st[0]}">${st[1]}</span></div></div>`;}).join(''):`<div style="font-weight:700">${tr('Find suspects in Investigate first.','Vind eers verdagtes by Ondersoek.')}</div>`}</div></div></div>
    <div class="acc-col"><div class="panel"><div class="panel-head">${tr('2 · YOUR PROOF','2 · JOU BEWYS')}</div><div class="scroll">${RUN.cards.length?RUN.cards.slice().reverse().map(cd=>cardHTML(cd,true).replace('ecard ','ecard '+(a.card===cd.id?'sel ':''))).join(''):`<div style="font-weight:700">${tr('No test results yet. Run tests in the Lab!','Nog geen toetsuitslae nie. Doen toetse in die lab!')}</div>`}</div></div></div>
    <div class="acc-col"><div class="panel"><div class="panel-head">${tr('3 · A CLUE THAT FITS','3 · ’N LEIDRAAD WAT PAS')}</div><div class="scroll">${RUN.clues.length?RUN.clues.map(cl=>`<div class="clue ${a.clue===cl.id?'sel':''}" data-cl="${cl.id}"><span class="ct">${esc(cl.title)}</span>${esc(cl.text)}</div>`).join(''):`<div style="font-weight:700">${tr('No clues yet.','Nog geen leidrade nie.')}</div>`}</div></div></div></div>
   <div class="acc-summary">${portraitHTML(sibFace(leader()),sibBg(leader()))}<div class="txt">${a.suspect?`${tr('We accuse','Ons beskuldig')} <b>${partName(a.suspect).toLowerCase()}</b>`:tr('Pick a suspect','Kies ’n verdagte')}${a.suspect&&a.card?'':','} ${a.card?tr('with proof','met bewys'):tr('pick your proof','kies jou bewys')} ${a.clue?tr('and a clue.','en ’n leidraad.'):tr('and a clue that fits.','en ’n leidraad wat pas.')}
       <div style="font-size:14px;color:#56627a">${tr('Careful: a wrong accusation costs a ❤. Lose all three and the case goes cold.','Pasop: ’n verkeerde beskuldiging kos ’n ❤. Verloor al drie en die saak bly onopgelos.')}</div></div><button class="btn coral" id="accBtn" ${a.suspect&&a.card&&a.clue?'':'disabled'}>${tr('ACCUSE!','BESKULDIG!')}</button></div>`;
  $$('#paneAcc [data-s]').forEach(el=>el.onclick=()=>{a.suspect=el.dataset.s; renderAcc();});
  $$('#paneAcc [data-c]').forEach(el=>el.onclick=()=>{a.card=+el.dataset.c; renderAcc();});
  $$('#paneAcc [data-cl]').forEach(el=>el.onclick=()=>{a.clue=el.dataset.cl; renderAcc();});
  $('#accBtn').onclick=accuse;
}
function accuse(){
  const a=RUN.acc, cd=RUN.cards.find(x=>x.id===a.card), J=RUN.c.judge;
  if(cd&&cd.type==='proof'&&cd.part===a.suspect) return caseSolved();
  RUN.strikes++; renderHearts(RUN.strikes-1); shake(); flash('red'); sfx('fail'); setTimeout(()=>sfx('heart'),500);
  let msg;
  if(a.suspect===RUN.truth) msg=tr(`${J.name} frowns: “Hmm. But how do you <b>know</b>? That evidence doesn’t prove it.”<br><br>You need a ★ PROOF card about that exact suspect.`,`${J.name} frons: “Hmm. Maar hoe <b>weet</b> julle? Daardie bewysstuk bewys dit nie.”<br><br>Jy het ’n ★ BEWYS-kaart oor presies daardie verdagte nodig.`);
  else { msg=RUN.c.strikeLines[Math.min(RUN.strikes-1,RUN.c.strikeLines.length-1)]; RUN.cleared[a.suspect]=true; msg+=tr(`<br><br>So <b>${partName(a.suspect).toLowerCase()}</b> wasn’t the problem after all.`,`<br><br>Dit was toe nie <b>${partName(a.suspect).toLowerCase()}</b> nie.`); }
  RUN.acc={};
  if(RUN.strikes>=3) return setTimeout(coldCase,700);
  modal(`<div class="panel-head" style="background:var(--coral);color:#fff;text-shadow:2px 2px 0 #121212">${tr('NOT QUITE…','NIE HEELTEMAL NIE…')}<button class="close-x">✕</button></div>
    <div class="content" style="display:flex;gap:18px;align-items:flex-start"><img src="${personFace(J.id)}" style="width:120px;border:4px solid #121212;border-radius:10px;background:#ffd23f" alt="">
    <div style="font-size:20px;font-weight:700">${msg}<div style="margin-top:14px">❤ ${3-RUN.strikes} ${3-RUN.strikes===1?tr('chance left.','kans oor.'):tr('chances left.','kanse oor.')}</div><div style="text-align:right"><button class="btn small" id="backLab">${tr('BACK TO THE LAB','TERUG NA DIE LAB')}</button></div></div></div>`);
  $('#backLab').onclick=()=>{ closeModal(); setTab('lab'); }; renderAcc();
}

/* ---------- CLOSE ---------- */
function recordResult(solved,stars){ RUN.over=true; delete SAVE.paused[RUN.c.id]; const id=RUN.c.id, r=SAVE.cases[id]||(SAVE.cases[id]={best:{}}); r.best=r.best||{};
  if(solved){ const d=DIFFS[RUN.diff].id; r.best[d]=Math.max(r.best[d]||0,stars); r.solved=true; r.cold=false; } else r.cold=true; persist(); }
function caseSolved(){ const wasCold=(SAVE.cases[RUN.c.id]||{}).cold; let stars=1+(RUN.strikes===0?1:0)+(RUN.hints===0?1:0); if(wasCold) stars=Math.min(stars,2);
  const first=!(SAVE.cases[RUN.c.id]||{}).solved; recordResult(true,stars); showClosed(true,stars,first); }
function coldCase(){ recordResult(false,0); closeModal(); showClosed(false,0,false); }
function confetti(){ const cols=['#ffd23f','#ff4f5e','#12b5b0','#ff7a1a','#2f6fe0','#2fbf5b']; let h=''; for(let i=0;i<46;i++) h+=`<div class="confetti" style="left:${R(0,1280)}px;background:${rnd(cols)};--dx:${R(-150,150)}px;animation-duration:${R(2.2,4.2)}s;animation-delay:${R(0,.8)}s"></div>`; return h; }
function showClosed(solved,stars,first){
  const s=RUN.c.suspects[RUN.truth], p=P();
  const reasons=[tr('Solved the case','Saak opgelos'),RUN.strikes===0?tr('No wrong accusations','Geen verkeerde beskuldigings nie'):tr('Wrong accusation made','Verkeerde beskuldiging gemaak'),RUN.hints===0?tr('No hints needed','Geen wenke nodig nie'):tr(`${RUN.hints} hint${RUN.hints>1?'s':''} used`,`${RUN.hints} wenk${RUN.hints>1?'e':''} gebruik`)];
  $('#closed').innerHTML=`${img('bg/hq.webp','bgimg')}<div class="vignette"></div><div class="corner-tr">${cornerBtns()}</div>
   <img class="fig hopin" src="${sibBody(p.sibs[0])}" style="left:-30px;animation-delay:.6s" alt=""><img class="fig hopin" src="${sibBody(p.sibs[1])}" style="right:-30px;animation-delay:.75s" alt="">
   <div class="card panel" style="padding:20px 28px"><div style="text-align:center"><div class="bigstamp ${solved?'':'cold'}">${solved?tr('CASE CLOSED','SAAK OPGELOS'):tr('COLD CASE','ONOPGELOS')}</div></div>
     ${solved?`<div class="stars">${[1,2,3].map((n,i)=>`<span class="star-pop" style="animation-delay:${.7+i*.25}s">${starSVG(stars>=n)}</span>`).join('')}</div><div style="text-align:center;font-weight:700;font-size:15px;color:#56627a">${reasons.join(' · ')}</div>`
      :`<p style="text-align:center;font-size:20px;font-weight:700">${tr('Three wrong accusations and the trail went cold. You can reopen it from the map (for up to 2 stars).','Drie verkeerde beskuldigings, en die spoor het doodgeloop. Jy kan die saak weer op die kaart oopmaak (vir tot 2 sterre).')}</p>`}
     <h2 style="font-size:34px;margin-top:12px">${solved?tr('What really happened','Wat regtig gebeur het'):tr('Here’s what really happened','Dis wat regtig gebeur het')}</h2><div class="explain">${s.explain}</div>
     <div class="stats"><span class="stat">${tr('🧪 Tests run:','🧪 Toetse gedoen:')} ${RUN.tests}</span><span class="stat">${tr('🔬 Wrong experiments:','🔬 Verkeerde eksperimente:')} ${RUN.rigTried.length}</span><span class="stat">${tr('💡 Hints:','💡 Wenke:')} ${RUN.hints}</span><span class="stat">${tr('❤ Wrong guesses:','❤ Verkeerde raaiskote:')} ${RUN.strikes}</span>
       ${RUN.newItems.length?`<span class="stat" style="background:#fff3b0">${tr('🎒 New kit:','🎒 Nuut in labkis:')} ${RUN.newItems.map(i=>ITEMS[i].name).join(', ')}</span>`:''}${solved&&first?`<span class="stat" style="background:#ddf7e5">${tr('🗺 New places to explore!','🗺 Nuwe plekke om te verken!')}</span>`:''}</div>
     <div style="display:flex;gap:16px;justify-content:flex-end;margin-top:14px"><button class="btn small" id="again">${tr('Play again','Speel weer')}</button><button class="btn orange" id="toTown">${tr('BACK TO TOWN ▶','TERUG DORP TOE ▶')}</button></div></div>${solved?confetti():''}`;
  show('closed'); setTimeout(()=>{ sfx('stamp'); shake(); },350); if(solved) setTimeout(()=>sfx('win'),900); else setTimeout(()=>sfx('fail'),700);
  const cid=RUN.c.id;
  $('#again').onclick=()=>{ RUN=null; renderMap(); show('map'); openBrief(cid); };
  $('#toTown').onclick=()=>{ RUN=null; renderMap(); show('map'); };
}
window.addEventListener('load',()=>{ fit(); preload(); renderTitle(); show('title'); });
