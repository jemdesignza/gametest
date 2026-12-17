/* ============ PROOF! — ART HELPERS + SOUND ============ */
const INK='#121212';
const A='assets/';
const img=(src,cls='',style='')=>`<img src="${A}${src}" class="${cls}" style="${style}" alt="" draggable="false">`;
const iconOf=id=>(typeof ITEMS!=='undefined'&&ITEMS[id]&&ITEMS[id].icon)||id;
const itemImg=id=>img(`items/${iconOf(id)}.webp`);
const fxImg=(id,style='')=>img(`fx/${id}.webp`,'',style);
const sibBody=s=>`${A}chars/${s.rel==='Sister'?'sister':'brother'}_${s.look}.webp`;
const sibFace=s=>`${A}chars/${s.rel==='Sister'?'sister':'brother'}_${s.look}_face.webp`;
const personBody=id=>`${A}people/${id}.webp`;
const personFace=id=>`${A}people/${id}_face.webp`;
function portraitHTML(src,bg,style=''){ return `<div class="portrait" style="background:${bg||'var(--teal)'};${style}"><img src="${src}" alt=""></div>`; }
const ICON={
  full:`<svg viewBox="0 0 32 32" fill="none" stroke="${INK}" stroke-width="3.5" stroke-linecap="round"><path d="M4 11V4h7M21 4h7v7M28 21v7h-7M11 28H4v-7"/></svg>`,
  exitfull:`<svg viewBox="0 0 32 32" fill="none" stroke="${INK}" stroke-width="3.5" stroke-linecap="round"><path d="M11 4v7H4M28 11h-7V4M21 28v-7h7M4 21h7v7"/></svg>`,
  soundOn:`<svg viewBox="0 0 32 32" fill="none" stroke="${INK}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"><path d="M5 12h5l7-6v20l-7-6H5z" fill="#ffd23f"/><path d="M21 11a7 7 0 0 1 0 10M24 7a12 12 0 0 1 0 18"/></svg>`,
  soundOff:`<svg viewBox="0 0 32 32" fill="none" stroke="${INK}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"><path d="M5 12h5l7-6v20l-7-6H5z" fill="#cfcfcf"/><path d="M21 12l8 8M29 12l-8 8"/></svg>`,
  map:`<svg viewBox="0 0 32 32" fill="none" stroke="${INK}" stroke-width="3" stroke-linejoin="round"><path d="M3 7l8-3 10 3 8-3v21l-8 3-10-3-8 3z" fill="#ffd23f"/><path d="M11 4v21M21 7v21"/></svg>`,
  gear:`<svg viewBox="0 0 32 32"><path d="M16 3l3 1 1 4 3 2 4-1 2 3-2 3v3l2 3-2 3-4-1-3 2-1 4-3 1-3-1-1-4-3-2-4 1-2-3 2-3v-3l-2-3 2-3 4 1 3-2 1-4z" fill="#ffd23f" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/><circle cx="16" cy="16" r="5" fill="#fff" stroke="${INK}" stroke-width="2.5"/></svg>`,
  bulbHint:`<svg viewBox="0 0 32 32" width="26" height="26"><path d="M16 3a9 9 0 0 0-5 16v4h10v-4a9 9 0 0 0-5-16z" fill="#ffd23f" stroke="${INK}" stroke-width="2.5"/><path d="M12 26h8M13 29h6" stroke="${INK}" stroke-width="2.5" stroke-linecap="round"/></svg>`,
  mag:`<svg viewBox="0 0 40 40"><circle cx="17" cy="17" r="11" fill="#bfefff" stroke="${INK}" stroke-width="4"/><path d="M25 25l10 10" stroke="${INK}" stroke-width="7" stroke-linecap="round"/><path d="M25 25l10 10" stroke="#ff7a1a" stroke-width="3" stroke-linecap="round"/><path d="M11 13a7 7 0 0 1 6-5" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/></svg>`,
  talk:`<svg viewBox="0 0 40 40"><path d="M5 8h30v19H17l-8 7v-7H5z" fill="#fff" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/><circle cx="13" cy="18" r="2.5"/><circle cx="20" cy="18" r="2.5"/><circle cx="27" cy="18" r="2.5"/></svg>`,
  sparkle:`<svg viewBox="0 0 40 40"><path d="M20 3l4 12 13 5-13 5-4 12-4-12-13-5 13-5z" fill="#fff" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/></svg>`,
  check:`<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="15" fill="#2fbf5b" stroke="${INK}" stroke-width="3.5"/><path d="M12 20l6 6 10-12" fill="none" stroke="#fff" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  kit:`<svg viewBox="0 0 60 60"><rect x="6" y="20" width="48" height="32" rx="5" fill="#ff7a1a" stroke="${INK}" stroke-width="4"/><path d="M22 20v-7h16v7" fill="none" stroke="${INK}" stroke-width="4"/><path d="M6 32h48" stroke="${INK}" stroke-width="4"/><rect x="25" y="28" width="10" height="9" rx="2" fill="#ffd23f" stroke="${INK}" stroke-width="3"/></svg>`,
  book:`<svg viewBox="0 0 60 60"><path d="M8 10h20q2 0 2 3v38q0-3-3-3H8z" fill="#12b5b0" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/><path d="M52 10H32q-2 0-2 3v38q0-3 3-3h19z" fill="#fff4dc" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/><circle cx="41" cy="27" r="6" fill="none" stroke="${INK}" stroke-width="3"/><path d="M45 31l4 4" stroke="${INK}" stroke-width="3"/></svg>`,
  lock:`<svg viewBox="0 0 40 40"><path d="M12 18v-5a8 8 0 0 1 16 0v5" fill="none" stroke="${INK}" stroke-width="5"/><rect x="8" y="18" width="24" height="18" rx="4" fill="#ffd23f" stroke="${INK}" stroke-width="4"/><circle cx="20" cy="27" r="3" fill="${INK}"/></svg>`,
};
const GLINT=`<svg viewBox="0 0 20 20"><path d="M10 0l2 8 8 2-8 2-2 8-2-8-8-2 8-2z" fill="#fff"/></svg>`;
const SWOOSH=`<svg width="260" height="70" viewBox="0 0 260 70"><path d="M5 50 Q80 10 150 34 T255 20" fill="none" stroke="${INK}" stroke-width="9" stroke-linecap="round"/><path d="M5 50 Q80 10 150 34 T255 20" fill="none" stroke="#fff" stroke-width="4.5" stroke-linecap="round"/></svg>`;
const HEATWAVE=`<svg viewBox="0 0 30 90"><path d="M15 88 q-10 -10 0 -20 t0 -20 t0 -20 t0 -20" fill="none" stroke="rgba(255,255,255,.85)" stroke-width="3.5" stroke-linecap="round"/></svg>`;
function heartSVG(full){ return `<svg viewBox="0 0 40 36"><path d="M20 34 L4 18 A9 9 0 0 1 20 6 A9 9 0 0 1 36 18Z" fill="${full?'#ff4f5e':'#56627a'}" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>${full?'<path d="M9 14a5 5 0 0 1 5-4" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/>':''}</svg>`; }
function starSVG(on){ return `<svg viewBox="0 0 40 40"><path d="M20 3l5.2 11 12 1.4-8.9 8.2 2.4 11.9L20 29.6 9.3 35.5l2.4-11.9L2.8 15.4l12-1.4z" fill="${on?'#ffd23f':'#56627a'}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/></svg>`; }
function logoHTML(){ return LANG==='af'?`<span class="logo">Bewys!<span class="mag">${ICON.mag}</span></span>`:`<span class="logo">Pr<span class="mag">${ICON.mag}</span>of!</span>`; }

/* ---------------- SOUND (synthesised, no audio files) ---------------- */
const SND={ctx:null,muted:(()=>{try{return localStorage.getItem('proof_mute')==='1'}catch(e){return false}})()};
function actx(){ if(!SND.ctx){ const C=window.AudioContext||window.webkitAudioContext; if(!C) return null; SND.ctx=new C(); } if(SND.ctx.state==='suspended') SND.ctx.resume(); return SND.ctx; }
function tone(freq,dur,{type='sine',vol=.2,slide=0,delay=0,attack=.005}={}){
  const c=actx(); if(!c) return; const t=c.currentTime+delay; const o=c.createOscillator(), g=c.createGain(); o.type=type; o.frequency.setValueAtTime(freq,t);
  if(slide) o.frequency.exponentialRampToValueAtTime(Math.max(20,freq*slide),t+dur);
  g.gain.setValueAtTime(.0001,t); g.gain.exponentialRampToValueAtTime(vol,t+attack); g.gain.exponentialRampToValueAtTime(.0001,t+dur);
  o.connect(g).connect(c.destination); o.start(t); o.stop(t+dur+.05);
}
function noise(dur,{vol=.2,delay=0,freq=1000,q=1,sweep=0}={}){
  const c=actx(); if(!c) return; const t=c.currentTime+delay; const b=c.createBuffer(1,Math.ceil(c.sampleRate*dur),c.sampleRate), d=b.getChannelData(0);
  for(let i=0;i<d.length;i++) d[i]=Math.random()*2-1;
  const s=c.createBufferSource(); s.buffer=b; const f=c.createBiquadFilter(); f.type='bandpass'; f.Q.value=q; f.frequency.setValueAtTime(freq,t);
  if(sweep) f.frequency.exponentialRampToValueAtTime(freq*sweep,t+dur);
  const g=c.createGain(); g.gain.setValueAtTime(vol,t); g.gain.exponentialRampToValueAtTime(.0001,t+dur); s.connect(f).connect(g).connect(c.destination); s.start(t); s.stop(t+dur);
}
const SFX={
  click:()=>tone(700,.05,{type:'square',vol:.05}),
  pop:()=>tone(320,.13,{vol:.28,slide:2.4}),
  talk:()=>[0,1,2].forEach(i=>tone(260+Math.random()*220,.06,{type:'square',vol:.05,delay:i*.08})),
  whoosh:()=>noise(.35,{vol:.35,freq:400,q:.8,sweep:5}),
  thump:()=>{ tone(110,.28,{vol:.5,slide:.4}); noise(.1,{vol:.25,freq:300}); },
  zap:()=>{ noise(.3,{vol:.18,freq:3000,q:3}); tone(700,.3,{type:'sawtooth',vol:.07,slide:1.8}); },
  ring:()=>{ for(let i=0;i<9;i++){ tone(1320,.09,{type:'triangle',vol:.16,delay:i*.07}); tone(1980,.07,{vol:.06,delay:i*.07}); } },
  buzz:()=>tone(150,.7,{type:'sawtooth',vol:.1}),
  dud:()=>tone(190,.35,{vol:.3,slide:.55}),
  fail:()=>{ tone(392,.22,{type:'square',vol:.1}); tone(294,.55,{type:'square',vol:.1,delay:.24}); },
  heart:()=>tone(520,.45,{type:'triangle',vol:.18,slide:.3}),
  sparkle:()=>[1046,1318,1568,2093].forEach((f,i)=>tone(f,.16,{type:'triangle',vol:.11,delay:i*.06})),
  win:()=>[523,659,784,1046,784,1046].forEach((f,i)=>tone(f,i===5?.7:.16,{type:'square',vol:.09,delay:i*.12})),
  stamp:()=>{ tone(85,.32,{vol:.6,slide:.5}); noise(.16,{vol:.4,freq:500}); },
  grow:()=>[392,494,587,784,988].forEach((f,i)=>tone(f,.2,{type:'triangle',vol:.13,delay:i*.3})),
  wilt:()=>tone(520,1.1,{vol:.16,slide:.33}),
  drip:()=>[0,1,2,3,4].forEach(i=>tone(900+Math.random()*300,.08,{vol:.12,slide:.4,delay:i*.3})),
  sizzle:()=>noise(1.4,{vol:.12,freq:5000,q:.7}),
  shimmer:()=>[0,1,2,3,4,5].forEach(i=>tone(1800+i*240,.12,{type:'triangle',vol:.05,delay:i*.2})),
  whirr:()=>tone(300,1.4,{type:'sawtooth',vol:.05,slide:1.6}),
  slosh:()=>[0,.5,1].forEach(d=>noise(.35,{vol:.18,freq:500,q:.6,delay:d})),
  creak:()=>tone(140,1.3,{type:'sawtooth',vol:.06,slide:1.3}),
  flicker:()=>[0,1,2,3].forEach(i=>noise(.05,{vol:.18,freq:2500,delay:i*.09})),
  page:()=>noise(.2,{vol:.14,freq:2200,q:.6}),
  tick:()=>tone(1200,.03,{type:'square',vol:.04}),
  gull:()=>[0,.22].forEach(d=>tone(1500,.18,{type:'sawtooth',vol:.035,slide:.6,delay:d})),
  rain:()=>noise(2.5,{vol:.05,freq:6000,q:.4}),
  right:()=>[659,880,1175].forEach((f,i)=>tone(f,.18,{type:'triangle',vol:.14,delay:i*.09})),
};
function sfx(n){ if(SND.muted) return; try{ SFX[n]&&SFX[n](); }catch(e){} }
