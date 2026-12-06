/* ==========================================================================
   BINDU – 2am Drone Show  |  app.js
   One master clock (T, seconds) drives three scenes. Every frame is a pure
   function of T, so pausing, skipping and replaying are always smooth.

   Scene 1  0.0 – 4.4   "My brain at 2am"  (code typing on a tilted laptop)
   Scene 2  4.4 – 19.8  "And somehow..."   (drone dots -> sphere -> your portrait + name, fireworks)
   Scene 3  19.8 – 28.2 moon + sign        (comment PROMPT -> follow for more -> following)

   Change texts / name below, or use the URL:  ?name=ANITHA&keyword=LINK
   ========================================================================== */
(() => {
'use strict';

/* ------------------------------ CONFIG ---------------------------------- */
const qs = new URLSearchParams(location.search);
const CONFIG = {
  name:        (qs.get('name') || 'BINDU').toUpperCase(),
  keyword:     (qs.get('keyword') || 'PROMPT'),
  introTitle:  'My brain at 2am',
  introSub:    "let's do something unnecessary..",
  droneTitle:  'And somehow',
  droneSub:    'it turned interesting..',
  signLine1:   'comment',
  signLine3:   'to get the link',
  followLine1: 'follow',
  followLine2: 'for more',
  followingTxt:'following',
  photo:       'img/bindu_cutout.png',   // transparent cut-out (best)
  photoFallback:'img/bindu.jpg',         // plain photo (soft oval mask is applied)
};

const SC = [ {s:0,e:4.4}, {s:4.4,e:19.8}, {s:19.8,e:28.2} ];
const TOTAL = SC[2].e;

/* ------------------------------ helpers --------------------------------- */
const $ = id => document.getElementById(id);
const clamp = (v,a=0,b=1) => v<a?a:v>b?b:v;
const lerp = (a,b,t) => a+(b-a)*t;
const TAU = Math.PI*2;
const ease = t => t<.5 ? 4*t*t*t : 1-Math.pow(-2*t+2,3)/2;
const easeOut = t => 1-Math.pow(1-t,3);
const easeBack = t => { const c1=1.70158,c3=c1+1; return 1+c3*Math.pow(t-1,3)+c1*Math.pow(t-1,2); };
const rnd = (a,b) => a+Math.random()*(b-a);
const gauss = () => (Math.random()+Math.random()+Math.random()-1.5)/1.5;
const setText = (el,t) => { if(el._t!==t){ el._t=t; el.textContent=t; } };
const setCls  = (el,c,on) => { if(el.classList.contains(c)!==on) el.classList.toggle(c,on); };

const stage = $('stage'), cv = $('cv'), ctx = cv.getContext('2d');
const scenes = [$('s1'),$('s2'),$('s3')];
const barFills = [...document.querySelectorAll('.bars b')];

let W=360, H=640, U=3.6, DPR=1;

/* ------------------------------ text setup ------------------------------ */
document.title = `${CONFIG.name} • A 2am Drone Show`;
$('introTitle').textContent = CONFIG.introTitle;
$('droneTitle').textContent = CONFIG.droneTitle;
$('l1').textContent = CONFIG.signLine1;
$('l2').textContent = CONFIG.keyword;
$('f1').textContent = CONFIG.followLine1;
$('pillTxt').textContent = CONFIG.followingTxt;

/* ------------------------------ layout ---------------------------------- */
function layout(){
  const vw = innerWidth, vh = innerHeight;
  let w, h;
  if (vw <= 560) { w = vw; h = vh; }            // phones: fill the screen
  else { h = vh; w = h*9/16; if (w > vw) { w = vw; h = w*16/9; } }
  stage.style.width = w+'px'; stage.style.height = h+'px';
  stage.style.maxWidth = w+'px';
  W = w; H = h; U = w/100;
  stage.style.setProperty('--u', U+'px');
  DPR = Math.min(2, window.devicePixelRatio || 1);
  cv.width = Math.round(W*DPR); cv.height = Math.round(H*DPR);
  ctx.setTransform(DPR,0,0,DPR,0,0);
  if (imgReady) buildDrones();
}

/* ------------------------------ decor ----------------------------------- */
// keyboard keys
(() => { const k=$('keys'); for(let i=0;i<52;i++){ k.appendChild(document.createElement('b')); } })();

// city skyline (scene 2)
(() => {
  const g=$('skyline'); let x=-8; const ns='http://www.w3.org/2000/svg'; let seed=7;
  const r=()=>{ seed=(seed*16807)%2147483647; return seed/2147483647; };
  while(x<110){
    const w=2+r()*5, h=2+r()*r()*14;
    const b=document.createElementNS(ns,'rect');
    b.setAttribute('x',x.toFixed(2)); b.setAttribute('y',(138-h).toFixed(2));
    b.setAttribute('width',w.toFixed(2)); b.setAttribute('height',(h+12).toFixed(2));
    g.appendChild(b);
    if (r()>.55){ const a=document.createElementNS(ns,'rect'); a.setAttribute('x',(x+w*.4).toFixed(2)); a.setAttribute('y',(138-h-2.2).toFixed(2)); a.setAttribute('width','.35'); a.setAttribute('height','2.4'); g.appendChild(a); }
    x+=w+r()*.6;
  }
})();

// stars (scene 3)
(() => {
  const box=$('stars'); const n=30;
  for(let i=0;i<n;i++){
    const s=document.createElement('i'); const dia=i%3===0;
    s.className='st '+(dia?'dia':'dot');
    const size = dia ? rnd(2.4,4.2) : rnd(.7,1.4);
    s.style.left=rnd(2,97)+'%'; s.style.top=rnd(2,86)+'%';
    s.style.width=s.style.height=`calc(var(--u)*${size.toFixed(2)})`;
    s.style.animationDelay=(-rnd(0,3)).toFixed(2)+'s';
    s.style.animationDuration=rnd(1.8,3.6).toFixed(2)+'s';
    box.appendChild(s);
  }
})();

// sparkle rays for "following"
(() => {
  const sp=$('sparks');
  for(let i=0;i<12;i++){ const r=document.createElement('i'); r.style.setProperty('--a',(i*30)+'deg'); r.style.animationDelay=(i%2?.05:0)+'s'; sp.appendChild(r); }
  const pos=[[-22,-6],[22,-9],[-16,9],[24,6],[0,-12]];
  pos.forEach((p,i)=>{ const u=document.createElement('u'); u.style.left=`calc(var(--u)*${p[0]})`; u.style.top=`calc(var(--u)*${p[1]})`; u.style.animationDelay=(i*.18)+'s'; sp.appendChild(u); });
})();

/* =========================================================================
   SCENE 1 – typing code
   ========================================================================= */
const CODE = `// drone_show.js  -  2:07 AM
import { Swarm, Light } from "./drones";

const BINDU = new Swarm({ count: 3200 });
const sky = document.querySelector("#night");

function sphere(i, n) {
  const y = 1 - (i / (n - 1)) * 2;
  const r = Math.sqrt(1 - y * y);
  const t = i * 2.39996;
  return [Math.cos(t) * r, y, Math.sin(t) * r];
}

async function pixelsOf(photo) {
  const img = await load(photo);
  const grid = sample(img, 6.9);
  return grid.filter(p => p.alpha > 128);
}

for (let i = 0; i < BINDU.count; i++) {
  BINDU.drone[i].goTo(sphere(i, 3200));
  BINDU.drone[i].glow("#ffb59a");
}

await sleep(2200);
BINDU.explode({ power: 1.4 });
const face = await pixelsOf("bindu.png");
BINDU.formation(face, { ease: "inOutCubic" });

fireworks.launch({ rings: 6, colors: 5 });
BINDU.write("BINDU", { angle: -19 });
// why am I even doing this?
sky.append(BINDU.canvas);
console.log("it turned interesting..");`.split('\n');

function hlLine(s){
  const esc = x => x.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
  const re = /(\/\/.*$)|("[^"]*"|'[^']*'|`[^`]*`)|\b(const|let|function|return|for|if|else|new|await|async|import|from|of)\b|\b(\d+\.?\d*)\b|([A-Za-z_$][\w$]*)(?=\()/g;
  let out='', last=0, m;
  while((m=re.exec(s))){
    out += esc(s.slice(last,m.index));
    if(m[1]) out += `<span class="c">${esc(m[1])}</span>`;
    else if(m[2]) out += `<span class="s">${esc(m[2])}</span>`;
    else if(m[3]) out += `<span class="k">${m[3]}</span>`;
    else if(m[4]) out += `<span class="n">${m[4]}</span>`;
    else out += `<span class="f">${m[5]}</span>`;
    last = re.lastIndex;
  }
  return out + esc(s.slice(last));
}
const CODE_HL = CODE.map(hlLine);
const CODE_LEN = CODE.map(l=>l.length+1);
const CODE_TOTAL = CODE_LEN.reduce((a,b)=>a+b,0);
const codeEl = $('code'); let lastChars=-1;
const MAX_LINES = 22;

function renderCode(chars){
  chars = Math.min(CODE_TOTAL, chars|0);
  if (chars===lastChars) return; lastChars=chars;
  let rem=chars, lines=[], i=0;
  for(; i<CODE.length; i++){
    if(rem>=CODE_LEN[i]){ lines.push(CODE_HL[i]); rem-=CODE_LEN[i]; }
    else { lines.push(hlLine(CODE[i].slice(0,rem))+'<span class="cur"></span>'); break; }
  }
  if(i===CODE.length) lines[lines.length-1]+='<span class="cur"></span>';
  codeEl.innerHTML = lines.slice(-MAX_LINES).join('\n');
}

function pop(el,t,t0,dur,from=.5){
  const k = clamp((t-t0)/dur);
  el.style.opacity = clamp(k*2.2);
  el.style.transform = `scale(${lerp(from,1,easeBack(k))})`;
}
function typed(el,text,t,t0,cps){ setText(el, text.slice(0, Math.max(0, Math.floor((t-t0)*cps)))); }

function renderIntro(t){
  pop($('introTitle'),t,.15,.55,.55);
  typed($('introSub'),CONFIG.introSub,t,.75,20);
  renderCode(Math.max(0,(t-.1))*135);
  const lap=$('laptop');
  // glitchy blur right before the cut
  const b = clamp((t-3.2)/1.1);
  lap.style.filter = b>0 ? `blur(${(b*b*2.6).toFixed(2)}px) brightness(${1+b*.25})` : '';
  const fl = clamp((t-4.12)/.28);
  $('flash').style.opacity = fl>0 ? (fl*.55).toFixed(2) : 0;
}

/* =========================================================================
   SCENE 2 – drone show
   ========================================================================= */
const EXP0 = 5.2, ARR0 = 6.3, DISS0 = 13.7, D_LEN = SC[1].e - SC[1].s;
let img = new Image(), imgReady = false;
let P = null;                    // particle data
let FW = [], nextFw = 7, lastFwT = 0;
let portrait = {x:0,y:0,w:0,h:0,canvas:null};

function loadImage(src){
  return new Promise((res,rej)=>{ const im=new Image(); im.onload=()=>res(im); im.onerror=rej; im.src=src; });
}

const colCache = [];
const colOf = key => colCache[key] || (colCache[key] = `rgb(${((key>>8)&15)*17},${((key>>4)&15)*17},${(key&15)*17})`);

function buildDrones(){
  const g = W/62;                               // dot spacing
  const bw = W*0.74, bh = bw*img.naturalHeight/img.naturalWidth;
  const cx0 = W*0.53 - bw/2, cy0 = H*0.535 - bh/2;
  portrait = {x:cx0, y:cy0, w:bw, h:bh, canvas:null};

  // ---- sample the photo
  const off = document.createElement('canvas');
  off.width = Math.round(bw); off.height = Math.round(bh);
  const o = off.getContext('2d', {willReadFrequently:true});
  o.drawImage(img,0,0,off.width,off.height);
  let id = o.getImageData(0,0,off.width,off.height);
  let d = id.data, transparent = 0;
  for(let i=3;i<d.length;i+=4*37) if(d[i]<240) transparent++;
  if (transparent < 12){                        // plain photo -> soft oval mask
    o.globalCompositeOperation='destination-in';
    const gr=o.createRadialGradient(off.width*.5,off.height*.55,off.width*.18,off.width*.5,off.height*.55,off.width*.62);
    gr.addColorStop(0,'#000'); gr.addColorStop(.7,'#000'); gr.addColorStop(1,'rgba(0,0,0,0)');
    o.save(); o.translate(0,0); o.scale(1,off.height/off.width*0.92); o.fillStyle=gr; o.fillRect(0,0,off.width,off.height*2); o.restore();
    o.globalCompositeOperation='source-over';
    id = o.getImageData(0,0,off.width,off.height); d = id.data;
  }
  // bottom fade for the revealed photo too
  const fadeC = document.createElement('canvas'); fadeC.width=off.width; fadeC.height=off.height;
  const fc = fadeC.getContext('2d'); fc.drawImage(off,0,0);
  fc.globalCompositeOperation='destination-in';
  const fg = fc.createLinearGradient(0,0,0,off.height);
  fg.addColorStop(0,'#000'); fg.addColorStop(.84,'#000'); fg.addColorStop(1,'rgba(0,0,0,0)');
  fc.fillStyle=fg; fc.fillRect(0,0,off.width,off.height);
  portrait.canvas = fadeC;

  const T = [];                                 // portrait targets
  const rowH = g*0.866; const iw = off.width, ih = off.height;
  for(let row=0, y=g*.5; y<ih; row++, y=g*.5+row*rowH){
    for(let x=(row&1)?g*.5:0; x<iw; x+=g){
      const p = ((y|0)*iw + (x|0))*4;
      const fadeB = clamp((ih - y)/(ih*0.14));      // soft fade-out at the bottom edge
      const a = d[p+3]*fadeB; if(a<110) continue;
      let r=d[p], gg=d[p+1], b=d[p+2];
      const lum = (.3*r+.59*gg+.11*b)/255;
      // drone-light colours: brighten, keep hue, warm them a little
      const boost = 1.12, lift = 14;
      r = clamp(r*boost+lift+10,0,255); gg = clamp(gg*boost+lift,0,255); b = clamp(b*boost+lift+4,0,255);
      const key = ((r>>4)<<8)|((gg>>4)<<4)|(b>>4);
      T.push({ x:cx0+x, y:cy0+y, r:g*(0.15+0.23*Math.pow(lum,.55))*(.5+.5*fadeB), a:(.55+.45*Math.pow(lum,.4))*fadeB, k:key });
    }
  }
  T.sort((p,q)=>p.k-q.k);                       // fewer colour switches while drawing

  // ---- sample the name (dotted outline letters, tilted)
  const tc = document.createElement('canvas'); const fs = Math.round(W*0.125);
  tc.width = Math.round(W*0.92); tc.height = Math.round(fs*1.6);
  const t2 = tc.getContext('2d', {willReadFrequently:true});
  t2.font = `700 ${fs}px Orbitron, "Arial Black", Arial, sans-serif`;
  t2.textBaseline='middle'; t2.strokeStyle='#fff'; t2.lineWidth = Math.max(1.6, fs*0.07);
  const spacing = fs*0.22; let tw=0; const chars=[...CONFIG.name];
  const widths = chars.map(c=>t2.measureText(c).width); widths.forEach(w=>tw+=w+spacing); tw-=spacing;
  let sx = (tc.width-tw)/2;
  chars.forEach((c,i)=>{ t2.strokeText(c,sx,tc.height/2); sx += widths[i]+spacing; });
  const td = t2.getImageData(0,0,tc.width,tc.height).data;
  const step = Math.max(1.8, g*0.34), ang = -0.33, ca=Math.cos(ang), sa=Math.sin(ang);
  const lx = W*0.36, ly = H*0.885;
  const TT = [];
  for(let y=0;y<tc.height;y+=step) for(let x=0;x<tc.width;x+=step){
    if(td[((y|0)*tc.width+(x|0))*4+3] > 110){
      const dx=x-tc.width/2, dy=y-tc.height/2;
      TT.push({ x:lx+dx*ca-dy*sa, y:ly+dx*sa+dy*ca, r:g*.17, a:.95, k:0xfbc });
    }
  }

  const nT = T.length + TT.length;
  const N = Math.max(2800, nT+250);
  const Pn = { N, nP:T.length, nT,
    sx0:new Float32Array(N), sy0:new Float32Array(N), dA:new Float32Array(N), dB:new Float32Array(N),
    amp:new Float32Array(N), dx:new Float32Array(N), dy:new Float32Array(N), ex:new Float32Array(N), sd:new Float32Array(N),
    tx:new Float32Array(N), ty:new Float32Array(N), tr:new Float32Array(N), ta:new Float32Array(N), tk:new Uint16Array(N),
    bx:new Float32Array(N), by:new Float32Array(N), bz:new Float32Array(N), R: W*0.205 };

  // fibonacci sphere, shuffled so neighbours on the globe are not neighbours in the portrait
  const perm = Array.from({length:N},(_,i)=>i);
  for(let i=N-1;i>0;i--){ const j=(Math.random()*(i+1))|0; [perm[i],perm[j]]=[perm[j],perm[i]]; }
  const ga = Math.PI*(3-Math.sqrt(5));
  for(let i=0;i<N;i++){
    const si = perm[i], yy = 1-(si/(N-1))*2, rr = Math.sqrt(1-yy*yy), th = si*ga;
    Pn.bx[i]=Math.cos(th)*rr; Pn.by[i]=yy; Pn.bz[i]=Math.sin(th)*rr;
    Pn.sx0[i] = W*0.08 + gauss()*W*0.11; Pn.sy0[i] = H*0.70 + gauss()*H*0.07;
    Pn.dA[i]=Math.random()*0.95; Pn.dB[i]=Math.random()*1.0; Pn.amp[i]=rnd(-1,1);
    const an=Math.random()*TAU; Pn.dx[i]=Math.cos(an); Pn.dy[i]=Math.sin(an);
    Pn.ex[i]=rnd(1.1,2.5); Pn.sd[i]=Math.random()*TAU;
  }
  // shuffle which particle gets which target (random flight paths look organic)
  const ord = Array.from({length:N},(_,i)=>i);
  for(let i=N-1;i>0;i--){ const j=(Math.random()*(i+1))|0; [ord[i],ord[j]]=[ord[j],ord[i]]; }
  const all = T.concat(TT);
  all.forEach((t,n)=>{
    const i = ord[n]; Pn.tx[i]=t.x; Pn.ty[i]=t.y; Pn.tr[i]=t.r; Pn.ta[i]=t.a; Pn.tk[i]=t.k;
    if(n >= T.length) Pn.dB[i] = 1.0 + Math.random()*0.7;      // name arrives last
  });
  Pn.has = new Uint8Array(N); for(let n=0;n<all.length;n++) Pn.has[ord[n]] = 1;
  Pn.isText = new Uint8Array(N); for(let n=T.length;n<all.length;n++) Pn.isText[ord[n]] = 1;
  P = Pn;
  FW.length = 0; nextFw = 7;
}

function sphereAt(i, c, s, ct, st){
  const x1 = P.bx[i]*c + P.bz[i]*s, z1 = -P.bx[i]*s + P.bz[i]*c;
  const y2 = P.by[i]*ct - z1*st,    z2 = P.by[i]*st + z1*ct;
  const pe = 1/(1 - z2*0.22);
  SPH.x = W*0.5 + P.R*x1*pe; SPH.y = H*0.5 + P.R*y2*pe; SPH.z = z2;
}
const SPH = {x:0,y:0,z:0};

/* ---- fireworks ---- */
const FW_COLORS = ['#ff4d6d','#ffd166','#4cc9f0','#80ed99','#c77dff','#ff9f1c','#f72585'];
function burst(x,y,type){
  const n = type==='ring' ? 52 : 70, sp = (55+Math.random()*70)*W/430;
  const c1 = FW_COLORS[(Math.random()*FW_COLORS.length)|0], c2 = FW_COLORS[(Math.random()*FW_COLORS.length)|0];
  for(let k=0;k<n && FW.length<900;k++){
    const a = type==='ring' ? k/n*TAU : Math.random()*TAU;
    const v = type==='ring' ? sp : sp*Math.sqrt(Math.random());
    FW.push({ x, y, vx:Math.cos(a)*v, vy:Math.sin(a)*v, t:0, max:rnd(1.0,1.8), c:(k%3? c1:c2), r:rnd(.9,1.7)*W/430 });
  }
}
function stepFireworks(d, dt){
  if (d >= 6.8 && d < 13.3 && d >= nextFw){
    const left = Math.random()<.5;
    const x = left ? rnd(.05,.24)*W : rnd(.76,.95)*W, y = rnd(.30,.78)*H;
    burst(x,y, Math.random()<.45 ? 'ring':'burst');
    if (Math.random()<.35) burst(rnd(.08,.92)*W, rnd(.18,.34)*H, 'burst');
    nextFw = d + rnd(.55,1.1);
  }
  for(let i=FW.length-1;i>=0;i--){
    const f=FW[i]; f.t+=dt; if(f.t>f.max){ FW.splice(i,1); continue; }
    f.vx*=Math.pow(.18,dt); f.vy=f.vy*Math.pow(.18,dt)+ 34*dt*W/430; f.x+=f.vx*dt; f.y+=f.vy*dt;
  }
}
function drawFireworks(){
  for(const f of FW){
    const a = 1-f.t/f.max; ctx.globalAlpha = a*a; ctx.fillStyle = f.c;
    ctx.beginPath(); ctx.arc(f.x,f.y,f.r*(.6+.6*a),0,TAU); ctx.fill();
  }
}

/* ---- scene render ---- */
const SPHERE_COL = 'rgb(255,176,150)';
function renderDrone(d, dt){
  ctx.setTransform(DPR,0,0,DPR,0,0);
  ctx.clearRect(0,0,W,H);
  $('glow2').style.opacity = (.75 + .25*Math.sin(d*1.7)).toFixed(3);

  // titles
  pop($('droneTitle'),d,.1,.55,.55);
  typed($('droneSub'),CONFIG.droneSub,d,.7,20);

  if(!P) return;

  // real photo slowly appears behind the dots, then everything dissolves
  const reveal = clamp((d-11.2)/2.0) * (1-clamp((d-DISS0)/1.5));
  ctx.globalCompositeOperation = 'source-over';
  if (reveal>0 && portrait.canvas){
    ctx.globalAlpha = reveal*.92;
    ctx.drawImage(portrait.canvas, portrait.x, portrait.y, portrait.w, portrait.h);
  }
  const dissolve = clamp((d-DISS0)/1.7);
  const dim = 1 - .45*clamp((d-11.2)/2.0);       // dots dim a little while photo shows

  ctx.globalCompositeOperation = 'lighter';
  const th = d*0.9 + .5, c=Math.cos(th), s=Math.sin(th);
  const tilt = .38, ct=Math.cos(tilt), st=Math.sin(tilt);
  const thF = ARR0*0.9 + .5, cF=Math.cos(thF), sF=Math.sin(thF);
  const R = P.R, sphR = W*0.0042;
  let lastCol = '';

  for(let i=0;i<P.N;i++){
    let x,y,a,r,col=SPHERE_COL;
    sphereAt(i,c,s,ct,st);
    const shade = .3 + .7*(SPH.z+1)/2;

    if (d < EXP0){
      /* ---- A: flock arrives, forms a rotating globe ---- */
      const u = clamp((d-P.dA[i])/1.5), e = ease(u);
      const fx = P.sx0[i], fy = P.sy0[i], vx = SPH.x-fx, vy = SPH.y-fy, arc = Math.sin(Math.PI*u)*P.amp[i]*.35;
      x = fx+vx*e - vy*arc; y = fy+vy*e + vx*arc;
      a = clamp((d-P.dA[i]*.4)/.35) * shade;
      r = sphR*(.65+.6*shade);
      if (u<1){ x += Math.sin(d*9+P.sd[i])*(1-u)*1.5; y += Math.cos(d*8+P.sd[i])*(1-u)*1.5; }
    } else if (d < ARR0){
      /* ---- B: globe bursts outward ---- */
      const k = easeOut(clamp((d-EXP0)/(ARR0-EXP0))), sw = Math.sin(k*Math.PI)*R*.45;
      x = SPH.x + P.dx[i]*R*P.ex[i]*k - P.dy[i]*sw;
      y = SPH.y + P.dy[i]*R*P.ex[i]*k + P.dx[i]*sw;
      a = shade*(1-.25*k); r = sphR*(.65+.6*shade);
    } else {
      /* ---- C: fly to the portrait / name ---- */
      sphereAt(i,cF,sF,ct,st);
      const fx = SPH.x + P.dx[i]*R*P.ex[i], fy = SPH.y + P.dy[i]*R*P.ex[i];
      if (P.has[i]){
        const u = clamp((d-ARR0-P.dB[i])/1.9), e = ease(u);
        const tx=P.tx[i], ty=P.ty[i], vx=tx-fx, vy=ty-fy, arc = Math.sin(Math.PI*u)*P.amp[i]*.28;
        x = fx+vx*e - vy*arc; y = fy+vy*e + vx*arc;
        r = lerp(sphR, P.tr[i], e);
        a = lerp(.7, P.ta[i], e);
        if (u>.4) col = colOf(P.tk[i]);
        if (u>=1){
          const tw = .8+.2*Math.sin(d*4+P.sd[i]*3);
          x += Math.sin(d*2+P.sd[i])*.5; y += Math.cos(d*1.7+P.sd[i]*2)*.5;
          a *= tw*dim;
        }
        if (P.isText[i] && u>=1) a *= .9 + .1*Math.sin(d*6+P.sd[i]);
      } else {
        x = fx; y = fy; a = .7*(1-clamp((d-ARR0)/.7)); r = sphR;
      }
    }
    if (dissolve>0){
      const k=ease(dissolve);
      y -= k*H*.18*(.4+.6*((P.sd[i]%1)));
      x += Math.sin(P.sd[i]*5)*k*W*.05;
      a *= 1-k;
    }
    if (a < .02) continue;
    if (col !== lastCol){ ctx.fillStyle = col; lastCol = col; }
    ctx.globalAlpha = a>1?1:a;
    ctx.beginPath(); ctx.arc(x,y,r,0,TAU); ctx.fill();
  }

  stepFireworks(d, dt);
  drawFireworks();
  ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
}

function resetDrone(){ FW.length = 0; nextFw = 7; }

/* =========================================================================
   SCENE 3 – moon, sign, bubble, following
   ========================================================================= */
const sign=$('sign'), faceA=$('faceA'), faceB=$('faceB'), bubble=$('bubble'), pill=$('pill'), sparks=$('sparks');
const dotsB = [...bubble.children];
const mix = (a,b,t) => a.map((v,i)=>Math.round(lerp(v,b[i],t)));

function renderOutro(o){
  // sign drops in from the top, sways gently
  const d1 = clamp(o/0.85);
  const ty = (1-easeBack(d1)) * -62 * U;
  const rot = (1-d1)*-9 + Math.sin(o*1.5)*.7;
  let sy = 1;
  if (o>3.45 && o<4.4){
    const k = (o-3.45)/.95;
    sy = k<.42 ? 1-ease(k/.42)*.93 : .07+ease((k-.42)/.58)*.93;
  }
  sign.style.opacity = clamp(o/.2);
  sign.style.transform = `translateY(${ty.toFixed(1)}px) rotate(${rot.toFixed(2)}deg) scaleY(${sy.toFixed(3)})`;

  const modeB = o >= 3.9;
  faceA.style.display = modeB ? 'none':'flex'; faceB.style.display = modeB ? 'flex':'none';

  // text A
  pop($('l1'),o,.55,.45,.6);
  pop($('l2'),o,1.0,.55,.2);
  $('l3').style.opacity = o>1.5 ? 1 : 0;
  typed($('l3'),CONFIG.signLine3,o,1.5,13);
  // text B
  pop($('f1'),o,4.35,.55,.2);
  $('f2').style.opacity = o>4.9 ? 1 : 0;
  typed($('f2'),CONFIG.followLine2,o,4.9,10);

  // chat bubble with typing dots
  const bIn = clamp((o-2.05)/.4), bOut = clamp((o-3.35)/.25);
  const bs = easeBack(bIn)*(1-bOut);
  bubble.style.opacity = bIn>0 && bOut<1 ? 1 : 0;
  bubble.style.transform = `scale(${bs.toFixed(3)})`;
  dotsB.forEach((dEl,i)=>{ dEl.style.transform = `translateY(${(-Math.max(0,Math.sin(o*8-i*.9))*1.3*U).toFixed(1)}px)`; });

  // red blob -> green "following"
  const pIn = clamp((o-4.55)/.4);
  const m = ease(clamp((o-5.75)/.5));
  const wP = lerp(14,34,m)*U, hP = lerp(4.6,11,m)*U;
  const col = mix([200,49,43],[76,175,80],m);
  pill.style.opacity = pIn>0 ? 1 : 0;
  pill.style.width = wP+'px'; pill.style.height = hP+'px';
  pill.style.background = `rgb(${col[0]},${col[1]},${col[2]})`;
  pill.style.transform = `translate(-50%,0) scale(${easeBack(pIn).toFixed(3)})`;
  $('pillTxt').style.opacity = clamp((m-.55)*3);
  $('pillTxt').style.fontSize = (lerp(3,5.2,m)*U)+'px';
  setCls(sparks,'burst',o>5.8);

  setCls($('replay'),'show',o>7.2);
}

/* =========================================================================
   MASTER CLOCK
   ========================================================================= */
let T = 0, last = performance.now(), paused = false, ended = false, cur = -1;

function enter(i){
  cur = i;
  scenes.forEach((s,k)=>setCls(s,'on',k===i));
  if (i===0){ lastChars=-1; }
  if (i===1){ resetDrone(); }
  if (i===2){ setCls(sparks,'burst',false); }
  if (i!==2) setCls($('replay'),'show',false);
}

function render(dt){
  let idx = T>=SC[2].s ? 2 : T>=SC[1].s ? 1 : 0;
  if (idx!==cur) enter(idx);
  const t = T - SC[idx].s;
  if (idx===0) renderIntro(t);
  else if (idx===1) renderDrone(t, dt);
  else renderOutro(t);
  for(let k=0;k<3;k++) barFills[k].style.width = (clamp((T-SC[k].s)/(SC[k].e-SC[k].s))*100).toFixed(1)+'%';
}

function frame(now){
  const dt = Math.min(.05,(now-last)/1000); last = now;
  if (!paused && !ended){
    T += dt;
    if (T >= TOTAL){ T = TOTAL; ended = true; }
  }
  render(paused||ended ? 0 : dt);
  requestAnimationFrame(frame);
}

function goTo(i){
  i = clamp(i,0,2); T = SC[i].s + .0001; ended = false; paused = false; setCls(stage,'paused',false);
  cur = -1; lastChars=-1; resetDrone();
}
function replay(){ goTo(0); }

/* ------------------------------ controls -------------------------------- */
stage.addEventListener('pointerup', e => {
  if (e.target.closest('#replay')) return;
  $('hint').classList.add('off');
  const x = (e.clientX - stage.getBoundingClientRect().left) / W;
  const idx = cur<0?0:cur;
  if (x < .28){ goTo( (T - SC[idx].s) > 1.2 ? idx : idx-1 ); }
  else if (x > .72){ if (idx<2) goTo(idx+1); else replay(); }
  else { paused = !paused; setCls(stage,'paused',paused); }
});
$('replay').addEventListener('click', e => { e.stopPropagation(); replay(); });
addEventListener('keydown', e => {
  if (e.code==='Space'){ e.preventDefault(); paused=!paused; setCls(stage,'paused',paused); }
  else if (e.code==='ArrowRight'){ goTo(Math.min(2,(cur<0?0:cur)+1)); }
  else if (e.code==='ArrowLeft'){ const idx=cur<0?0:cur; goTo((T-SC[idx].s)>1.2?idx:idx-1); }
  else if (e.key==='r' || e.key==='R'){ replay(); }
});
document.addEventListener('visibilitychange', () => { last = performance.now(); });
let rz; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(layout, 120); });
setTimeout(()=>$('hint').classList.add('off'), 6000);

/* ------------------------------ boot ------------------------------------ */
async function boot(){
  try { img = await loadImage(CONFIG.photo); }
  catch(e){ try { img = await loadImage(CONFIG.photoFallback); } catch(e2){ console.error('Photo not found', e2); } }
  imgReady = !!(img && img.naturalWidth);
  try { await Promise.race([ document.fonts.ready, new Promise(r=>setTimeout(r,2500)) ]); } catch(e){}
  layout();
  const t0 = parseFloat(qs.get('t')); if (!isNaN(t0)) T = clamp(t0,0,TOTAL-.01);
  last = performance.now();
  requestAnimationFrame(frame);
  $('loader').classList.add('off');
  setTimeout(()=>$('loader').remove(), 700);
  window.__bindu = { get T(){return T}, set T(v){T=v}, goTo, pause:()=>{paused=true}, play:()=>{paused=false} };
}
boot();

})();
