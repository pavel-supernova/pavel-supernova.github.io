(function(){
// animated synthwave background: perspective grid + drifting stars
const c=document.createElement('canvas');c.id='fxbg';document.body.prepend(c);const x=c.getContext('2d');
let W,H,stars=[];function rs(){W=c.width=innerWidth;H=c.height=innerHeight;stars=Array.from({length:90},()=>({x:Math.random()*W,y:Math.random()*H*.6,r:Math.random()*1.4+.2,s:Math.random()*.25+.05,p:Math.random()*6}))}
addEventListener('resize',rs);rs();let t=0;
function draw(){t+=.016;x.clearRect(0,0,W,H);
 const hz=H*.62,g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,'#07040f');g.addColorStop(.6,'#1a0838');g.addColorStop(1,'#07040f');x.fillStyle=g;x.fillRect(0,0,W,H);
 stars.forEach(s=>{s.x-=s.s;if(s.x<0)s.x=W;x.globalAlpha=.4+.6*Math.abs(Math.sin(t*1.5+s.p));x.fillStyle='#fff';x.fillRect(s.x,s.y,s.r,s.r)});x.globalAlpha=1;
 const sg=x.createRadialGradient(W/2,hz,0,W/2,hz,H*.35);sg.addColorStop(0,'#ff3df255');sg.addColorStop(1,'transparent');x.fillStyle=sg;x.fillRect(0,hz-H*.35,W,H*.7);
 x.strokeStyle='#7a3dff';x.lineWidth=1;x.globalAlpha=.35;
 for(let i=-20;i<=20;i++){x.beginPath();x.moveTo(W/2+i*18,hz);x.lineTo(W/2+i*W*.09,H);x.stroke()}
 const off=(t*.6)%1;for(let k=0;k<14;k++){const z=(k+off)/14,y=hz+(H-hz)*z*z;x.beginPath();x.moveTo(0,y);x.lineTo(W,y);x.stroke()}
 x.globalAlpha=1;requestAnimationFrame(draw)}
if(!matchMedia('(prefers-reduced-motion:reduce)').matches)draw();else{x.fillStyle='#07040f';x.fillRect(0,0,W,H)}
// hero + ticker from data.json
const f=n=>Number(n).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2});
function count(el,to,fmt){const from=0,d=1200,t0=performance.now();(function s(n){const p=Math.min(1,(n-t0)/d),e=1-Math.pow(1-p,3);el.textContent=fmt(from+(to-from)*e);if(p<1)requestAnimationFrame(s)})(t0)}
fetch('data.json?'+Date.now()).then(r=>r.json()).then(D=>{
 const a=D.alpaca||{},ac=a.account||{},eq=parseFloat(ac.equity),gain=eq-100000,pct=gain/1000;
 const top=document.querySelector('.top');
 const tk=document.createElement('div');tk.id='ticker';
 const items=(D.bots||[]).map(b=>`<span>${b.name} <b class="${b.ret>=0?'up':'dn'}">${b.ret>=0?'+':''}${Number(b.ret).toFixed(2)}%</b></span>`).concat((D.scout||[]).map(s=>`<span>${s.pair.replace('-USD','')} $${f(s.price)} <b class="${s.chg24h>=0?'up':'dn'}">${s.chg24h>=0?'+':''}${s.chg24h}%</b></span>`));
 tk.innerHTML='<div>'+items.join('')+items.join('')+'</div>';top&&top.after(tk);
 if(!isFinite(eq))return;
 const h=document.createElement('div');h.id='hero';
 h.innerHTML=`<div class="lbl">SHARED ALPACA PAPER EQUITY</div><div class="big ${gain>=0?'up':'dn'}" id="heq">$0.00</div><div class="sub">baseline $100,000 on Nov 29 &middot; <b class="${gain>=0?'up':'dn'}">${gain>=0?'+':'-'}$${f(Math.abs(gain))} (${pct>=0?'+':''}${pct.toFixed(2)}%)</b> &middot; paper money only</div><div class="chips"><div class="chip"><span class="lbl">CASH</span><b>$${f(ac.cash)}</b></div><div class="chip"><span class="lbl">POSITIONS</span><b>${(a.positions||[]).length}</b></div><div class="chip"><span class="lbl">BOTS</span><b>${(D.bots||[]).length}</b></div><div class="chip"><span class="lbl">TEST ENDS</span><b>DEC 6 4:29PM PT</b></div></div>`;
 (tk||top).after(h);count(h.querySelector('#heq'),eq,v=>'$'+f(v));
}).catch(()=>{});
})();
