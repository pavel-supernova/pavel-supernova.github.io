(function(){
const cv=document.getElementById('city');if(!cv)return;const ctx=cv.getContext('2d');
let W=0,H=0,dpr=1,hits=[],hov=null,T0=performance.now();
function size(){const r=cv.parentElement.getBoundingClientRect();W=Math.floor(r.width);H=W<600?780:720;dpr=Math.min(2,window.devicePixelRatio||1);cv.width=W*dpr;cv.height=H*dpr;cv.style.width=W+'px';cv.style.height=H+'px'}
const hash=(a,b,c)=>{let h=(a*374761393+b*668265263+c*2147483647)|0;h=(h^(h>>>13))*1274126177;return((h^(h>>>16))>>>0)/4294967295};
const rgb=h=>[1,3,5].map(i=>parseInt(h.substr(i,2),16));
const mix=(h,k)=>{const[a,b,c]=rgb(h);return `rgb(${a*k|0},${b*k|0},${c*k|0})`};
const sgn=n=>(n>=0?'+':'-')+'$'+Math.abs(n).toLocaleString('en-US',{maximumFractionDigits:0});
function rr(x,y,w,h,r){ctx.beginPath();ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath()}
const WILD=[{n:'Degen Stocks',g:'v2',c:'#ff8a00',s:'COIN'},{n:'Degen Crypto',g:'v1',c:'#ff27b7',s:'AVAX'},{n:'Hail Mary',g:'v1',c:'#ffef00',s:'DOGE'}];WILD.forEach(w=>{COL[w.n]=w.c});
const V2=()=>typeof S!=='undefined'&&S.ver=='v2';
function sky(t){if(V2())return sky2(t);const g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,'#1a0b52');g.addColorStop(.5,'#2a1190');g.addColorStop(1,'#0b0630');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
 // far skyline
 for(let i=0;i<26;i++){const bw=W/26,bh=40+hash(i,1,7)*90,x=i*bw,y=H*.36;ctx.fillStyle='#1c0f5e';ctx.fillRect(x,y-bh,bw-3,bh+H*.12);
  for(let j=0;j<bh/9;j++)for(let k=0;k<3;k++)if(hash(i,j,k)>.7){ctx.fillStyle='rgba(120,160,255,.35)';ctx.fillRect(x+3+k*bw/3.4,y-bh+4+j*9,2,3)}}
 // floor grid
 const fy=H*.4;ctx.fillStyle='#0a0535';ctx.fillRect(0,fy,W,H-fy);ctx.strokeStyle='rgba(90,120,255,.28)';ctx.lineWidth=1;
 for(let i=-14;i<=14;i++){ctx.beginPath();ctx.moveTo(W/2+i*W*.02,fy);ctx.lineTo(W/2+i*W*.14,H);ctx.stroke()}
 for(let j=1;j<=12;j++){const y=fy+Math.pow(j/12,2)*(H-fy);ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(W,y);ctx.stroke()}}
function sky2(t){const g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,'#0a1f1a');g.addColorStop(.45,'#14342b');g.addColorStop(1,'#07100e');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
 for(let i=0;i<22;i++){const bw=W/22,bh=50+hash(i,3,9)*110,x=i*bw,y=H*.38;ctx.fillStyle='#0f2a23';ctx.fillRect(x,y-bh,bw-2,bh+H*.12);ctx.fillStyle='#1b4a3b';ctx.fillRect(x,y-bh,bw-2,3);
  for(let j=0;j<bh/10;j++)for(let k=0;k<3;k++)if(hash(i,j,k)>.62){ctx.fillStyle='rgba(230,195,92,.5)';ctx.fillRect(x+3+k*bw/3.4,y-bh+6+j*10,2,4)}}
 const fy=H*.4;ctx.fillStyle='#07120e';ctx.fillRect(0,fy,W,H-fy);ctx.strokeStyle='rgba(212,175,55,.22)';ctx.lineWidth=1;
 for(let i=-14;i<=14;i++){ctx.beginPath();ctx.moveTo(W/2+i*W*.02,fy);ctx.lineTo(W/2+i*W*.14,H);ctx.stroke()}
 for(let j=1;j<=12;j++){const y=fy+Math.pow(j/12,2)*(H-fy);ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(W,y);ctx.stroke()}
 // ticker tape
 ctx.fillStyle='rgba(212,175,55,.12)';ctx.fillRect(0,H-26,W,26);ctx.font='11px Georgia,serif';ctx.fillStyle='#d4af37';const tp=['SPY','QQQ','DIA','XLK','XLF','XLV','TLT','GLD'].join('   ▲   ')+'   ▲   ';const tw=ctx.measureText(tp).width;for(let x=-(t/40)%tw;x<W;x+=tw)ctx.fillText(tp,x,H-9)}
function ring(x,y,rx,ry,col,a,lw){ctx.save();ctx.strokeStyle=col;ctx.globalAlpha=a;ctx.lineWidth=lw||2;ctx.shadowColor=col;ctx.shadowBlur=14;ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,7);ctx.stroke();ctx.restore()}
function box(x,y,w,h,col,seed,t,lit){const d=w*.5;
 const L=ctx.createLinearGradient(x-w,0,x,0);L.addColorStop(0,mix(col,.18));L.addColorStop(1,mix(col,.3));
 ctx.fillStyle=L;ctx.beginPath();ctx.moveTo(x-w,y);ctx.lineTo(x,y+d);ctx.lineTo(x,y+d-h);ctx.lineTo(x-w,y-h);ctx.closePath();ctx.fill();
 ctx.fillStyle=mix(col,.42);ctx.beginPath();ctx.moveTo(x+w,y);ctx.lineTo(x,y+d);ctx.lineTo(x,y+d-h);ctx.lineTo(x+w,y-h);ctx.closePath();ctx.fill();
 ctx.fillStyle=mix(col,.7);ctx.beginPath();ctx.moveTo(x,y-h-d);ctx.lineTo(x+w,y-h);ctx.lineTo(x,y-h+d);ctx.lineTo(x-w,y-h);ctx.closePath();ctx.fill();
 const cols=Math.max(3,Math.round(w/6)),rows=Math.max(3,Math.floor(h/9));
 for(const side of[0,1]){ctx.save();if(side==0)ctx.transform(1,d/w,0,1,x-w,y);else ctx.transform(1,-d/w,0,1,x,y+d);
  for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){const hh=hash(seed+side*50,r,c);if(hh<lit){const fl=hash(seed,r*7+c,Math.floor(t/1800))>.93;ctx.fillStyle=fl?'#fff':(hh<lit*.5?'#ffe9a8':mix(col,1.6));ctx.fillRect(c*(w/cols)+1.5,-h+4+r*((h-6)/rows),w/cols-3,((h-6)/rows)-3.2)}}ctx.restore()}
 ctx.save();ctx.strokeStyle=col;ctx.shadowColor=col;ctx.shadowBlur=8;ctx.lineWidth=1.4;ctx.beginPath();ctx.moveTo(x-w,y);ctx.lineTo(x-w,y-h);ctx.lineTo(x,y-h-d);ctx.lineTo(x+w,y-h);ctx.lineTo(x+w,y);ctx.moveTo(x,y+d);ctx.lineTo(x,y+d-h);ctx.moveTo(x-w,y-h);ctx.lineTo(x,y-h+d);ctx.lineTo(x+w,y-h);ctx.stroke();ctx.restore()}
function label(x,y,lines,col,w,on){ctx.save();ctx.font='bold '+(W<600?10:12)+'px '+(V2()?'Georgia,serif':'ui-monospace,Menlo,monospace');const lh=W<600?14:16,h=lines.length*lh+10;
 ctx.fillStyle=on?'rgba(30,20,80,.95)':'rgba(10,6,40,.9)';ctx.strokeStyle=col;ctx.shadowColor=col;ctx.shadowBlur=on?18:8;ctx.lineWidth=on?2:1.2;rr(x-w/2,y-h,w,h,5);ctx.fill();ctx.stroke();ctx.shadowBlur=0;
 ctx.textAlign='center';lines.forEach((l,i)=>{ctx.fillStyle=l.c||'#e9e4ff';ctx.fillText(l.t,x,y-h+6+lh*(i+1)-4)});ctx.restore();return{x:x-w/2,y:y-h,w,h}}
function draw(now){try{drawI(now)}catch(e){ctx.setTransform(1,0,0,1,0,0);ctx.fillStyle='#0a0535';ctx.fillRect(0,0,cv.width,cv.height);ctx.fillStyle='#e9e4ff';ctx.font='14px monospace';ctx.fillText('City view failed: '+e.message+'. Bot cards below still work.',12,30);console.error(e);setTimeout(()=>requestAnimationFrame(draw),3000)}}
function drawI(now){const t=now-T0;ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,W,H);sky(t);hits=[];
 const D=(typeof S!=='undefined')&&S.D;const cx=W/2,cy=H*.6,rx=W*(W<600?.33:.36),ry=H*(W<600?.23:.2);
 ring(cx,cy,rx*1.12,ry*1.18,V2()?'#d4af37':'#6a7bff',.5,2);ring(cx,cy,rx*.62,ry*.62,V2()?'#2e8b66':'#3d4fe0',.4,1.5);
 if(!D){ctx.fillStyle='#8e84b5';ctx.textAlign='center';ctx.font='14px monospace';ctx.fillText('loading bots...',cx,cy);requestAnimationFrame(draw);return}
 const bots=D.bots.filter(b=>b.group==S.ver).sort((a,b)=>(((S.D.alpaca.real.bybot||{})[b.name]||{net:0}).net)-(((S.D.alpaca.real.bybot||{})[a.name]||{net:0}).net)||a.name.localeCompare(b.name));const X=D.experiments||{};const calm0=bots[0];WILD.filter(w=>w.g==S.ver).reverse().forEach(w=>bots.unshift({name:w.n,group:S.ver,wild:1,sym:w.s}));const n=bots.length;
 const pos=bots.map((b,i)=>{const a=(-90+i*360/n)*Math.PI/180;return{b,i,x:cx+rx*Math.cos(a),y:cy+ry*Math.sin(a)}}).sort((p,q)=>p.y-q.y);
 const total=bots.reduce((s,b)=>s+((((S.D.alpaca.real||{}).bybot||{})[b.name]||{net:0}).net),0);
 // energy lines
 pos.forEach(p=>{const col=COL[p.b.name];ctx.save();ctx.strokeStyle=col;ctx.globalAlpha=.55;ctx.lineWidth=1.6;ctx.shadowColor=col;ctx.shadowBlur=8;ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(cx,cy);ctx.stroke();
  const u=((t/2200)+p.i*.31)%1;ctx.globalAlpha=1;ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(p.x+(cx-p.x)*u,p.y+(cy-p.y)*u,2.6,0,7);ctx.fill();ctx.restore()});
 const k=W<600?.78:1;
 const bank=()=>{const k=W<600?.8:1;ring(cx,cy+8,70*k,24*k,'#d4af37',.8,2.5);
  ctx.save();ctx.shadowColor='#d4af37';ctx.shadowBlur=24;ctx.fillStyle='#e8dcb0';ctx.fillRect(cx-46*k,cy-4,92*k,8);ctx.fillRect(cx-40*k,cy-12,80*k,8);
  for(let i=-3;i<=3;i++){ctx.fillStyle='#f4efdc';ctx.fillRect(cx+i*12*k-3,cy-48*k,6,38*k)}
  ctx.fillStyle='#d4af37';ctx.beginPath();ctx.moveTo(cx-48*k,cy-48*k);ctx.lineTo(cx,cy-74*k);ctx.lineTo(cx+48*k,cy-48*k);ctx.closePath();ctx.fill();ctx.restore();
  const lines=[{t:'THE BANK',c:'#d4af37'},{t:sgn(total),c:total>=0?'#3ddc97':'#ff6b57'},{t:'Alpaca closed trades, v2',c:'#9aa892'}];
  const r=label(cx,W<600?H-40:cy-82*k,W<600?[lines[0],lines[1]]:lines,'#d4af37',W<600?112:158,hov=='vault');hits.push({r,k:'vault'})};
 const vault=()=>{if(V2())return bank();ring(cx,cy+6,46*k,16*k,'#ffd166',.9,2.5);ring(cx,cy+6,64*k,22*k,'#ff8a3d',.55,1.5);
  const g=ctx.createRadialGradient(cx,cy-14*k,4,cx,cy-14*k,44*k);g.addColorStop(0,'#fff');g.addColorStop(.5,'#ffd9a0');g.addColorStop(1,'rgba(255,138,61,.1)');
  ctx.save();ctx.shadowColor='#ffd166';ctx.shadowBlur=30;ctx.fillStyle=g;ctx.beginPath();ctx.ellipse(cx,cy,34*k,34*k*.45,0,0,7);ctx.fill();ctx.beginPath();ctx.arc(cx,cy,34*k,Math.PI,0);ctx.fill();ctx.restore();
  for(let i=-3;i<=3;i++){ctx.fillStyle='#b45a3c';ctx.fillRect(cx+i*10*k-2,cy-2,4,13*k)}
  const lines=[{t:'THE VAULT',c:'#ffd166'},{t:sgn(total)+' Alpaca closed',c:total>=0?'#4dff9a':'#ff4d6a'}];
  const r=label(cx,H-14,lines,'#ffd166',W<600?124:158,hov=='vault');hits.push({r,k:'vault'})};
 let vdone=false;
 pos.forEach(p=>{if(!vdone&&p.y>cy){vault();vdone=true}
  const b=p.b,col=COL[b.name],pnl=b.wild?(((X[b.name]||{}).equity||5000)-5000):(S.D&&S.D.alpaca&&S.D.alpaca.real&&S.D.alpaca.real.bybot&&S.D.alpaca.real.bybot[b.name]?S.D.alpaca.real.bybot[b.name].net:0);const w=(W<600?20:28)*(b.name=='Core+Sleeve'||b.name=='Ensemble'?.9:1)+(p.i==0?4:0);
  const h=(b.wild?Math.max(70,Math.min(130,95+pnl/8)):Math.max(50,Math.min(160,84+pnl/10)))*(W<600?.85:1);const on=S.bot==b.name||hov==b.name;
  ring(p.x,p.y+4,w*1.7,w*.85,col,on?1:.6,on?3:1.8);
  box(p.x,p.y,w,h,col,p.i*13+3,t,.55);box(p.x,p.y-h+4,w*.62,h*.4,col,p.i*13+9,t,.6);
  ctx.save();ctx.strokeStyle=col;ctx.shadowColor=col;ctx.shadowBlur=10;ctx.lineWidth=2;const ty=p.y-h*1.4-w*.6;ctx.beginPath();ctx.moveTo(p.x,ty+h*.04);ctx.lineTo(p.x,ty-14);ctx.stroke();ctx.restore();
  const ah=b.wild?((X[b.name]||{}).pos?b.sym:null):aholding(b);if(b.wild)wildFx(p,w,h,ty,col,t,b.name,cx,cy);const hold=b.wild?(ah?'HOLDING '+ah:'WAITING'):ah?'HOLDING '+(ah.includes(',')?'ETFs':short(ah)):((S.D.alpaca.paused||[]).includes(b.name)?'PAUSED':(b.group=='v2'?'FLAT, NO SIGNAL':'FLAT'));
  if(ah){const beam=ctx.createLinearGradient(0,ty-70,0,ty);beam.addColorStop(0,'rgba(255,255,255,0)');beam.addColorStop(1,col);ctx.save();ctx.globalAlpha=.55+.25*Math.sin(t/300);ctx.fillStyle=beam;ctx.fillRect(p.x-3,ty-70,6,70);ctx.restore()}
  const star=(b===calm0&&pnl>0)?'★ ':'';
  const lw=W<600?96:124;const r=label(p.x,ty-(ah?66:18)-(b.wild?34:0),b.wild?[{t:b.name+' ⚡',c:col},{t:'HIGH RISK · UNPROVEN',c:'#ff4d6a'},{t:hold,c:'#8e84b5'},{t:sgn(pnl),c:pnl>=0?'#4dff9a':'#ff4d6a'}]:(W<600&&!ah?[{t:star+b.name,c:col},{t:sgn(pnl),c:pnl>=0?'#4dff9a':'#ff4d6a'}]:[{t:star+b.name,c:col},{t:hold,c:'#8e84b5'},{t:sgn(pnl),c:pnl>=0?'#4dff9a':'#ff4d6a'}]),col,b.wild?Math.max(lw,150):lw,on);
  hits.push({r:{x:Math.min(r.x,p.x-w),y:r.y,w:Math.max(r.w,w*2),h:p.y-r.y+10},k:b.name})});
 if(!vdone)vault();
 flyers(t);
 requestAnimationFrame(draw)}
function wildFx(p,w,h,ty,col,t,name,cx,cy){ctx.save();const k=W<600?.8:1;
 ring(p.x,p.y+4,w*2.3,w*1.15,col,.5+.4*Math.sin(t/220),2.5);ring(p.x,p.y+4,w*3,w*1.5,col,.25+.25*Math.sin(t/330+1),1.5);
 ctx.strokeStyle='#fff';ctx.shadowColor=col;ctx.shadowBlur=18;ctx.lineWidth=2;ctx.beginPath();let zx=p.x,zy=ty-14;ctx.moveTo(zx,zy);for(let i=0;i<7;i++){zx=p.x+((i%2)?8:-8)*(.6+.4*Math.sin(t/90+i));zy-=6;ctx.lineTo(zx,zy)}ctx.stroke();
 if(name=='Hail Mary'){for(let i=0;i<9;i++){const fl=12+14*Math.abs(Math.sin(t/70+i*1.7));ctx.fillStyle=i%2?'#ff5a00':'#ffef00';ctx.globalAlpha=.85;ctx.beginPath();ctx.moveTo(p.x-14+i*3.5,ty-4);ctx.lineTo(p.x-12+i*3.5,ty-4-fl-8);ctx.lineTo(p.x-10+i*3.5,ty-4);ctx.fill()}ctx.globalAlpha=1}
 if(name=='Degen Stocks'){ctx.fillStyle=col;ctx.font='bold 13px monospace';ctx.textAlign='center';for(let i=0;i<3;i++){const q=(t/1300+i/3)%1;ctx.globalAlpha=1-q;ctx.fillText('$',p.x-18+i*18,ty-q*44)}ctx.globalAlpha=1}
 if(name=='Degen Crypto'&&Math.sin(t/230)>.82){ctx.strokeStyle='#fff';ctx.lineWidth=2.5;ctx.beginPath();ctx.moveTo(p.x,ty-10);let bx=p.x,by=ty-10;for(let i=1;i<=6;i++){bx+=(cx-p.x)/6+(Math.random()-.5)*18;by+=(cy-ty+10)/6+(Math.random()-.5)*10;ctx.lineTo(bx,by)}ctx.stroke()}
 for(let i=0;i<3;i++){const u=((t/700)+i/3+p.i*.17)%1;ctx.fillStyle=col;ctx.beginPath();ctx.arc(p.x+(cx-p.x)*u,p.y+(cy-p.y)*u,3.2,0,7);ctx.fill()}
 const a=t/600+p.i*2;const ox=p.x+Math.cos(a)*w*2.6,oy=p.y-h*.7+Math.sin(a)*w*.8;ctx.fillStyle=col;ctx.beginPath();ctx.ellipse(ox,oy,9,3.2,0,0,7);ctx.fill();ctx.beginPath();ctx.arc(ox,oy-2,4,Math.PI,0);ctx.stroke();
 ctx.restore()}
function flyers(t){const ws=WILD.filter(w=>w.g==S.ver);if(!ws.length)return;ctx.save();
 ws.forEach((wv,i)=>{const col=wv.c;ctx.fillStyle=col;ctx.strokeStyle=col;ctx.shadowColor=col;ctx.shadowBlur=14;
  const x=((t*.05*(1+i*.4)+i*W*.4)%(W+160))-80,y=H*.12+(i%2?H*.12:0)+Math.sin(t/400+i)*12;
  ctx.beginPath();ctx.ellipse(x,y,15,5,0,0,7);ctx.fill();ctx.beginPath();ctx.arc(x,y-3,7,Math.PI,0);ctx.stroke();ctx.globalAlpha=.14;ctx.beginPath();ctx.moveTo(x-5,y+4);ctx.lineTo(x+5,y+4);ctx.lineTo(x+18,y+55);ctx.lineTo(x-18,y+55);ctx.fill();ctx.globalAlpha=1;
  const rx=W-(((t*.09*(1+i*.3)+i*W*.33)%(W+120)))+40,ry=H*.28+i*22+Math.sin(t/500+i)*8;ctx.beginPath();ctx.moveTo(rx-9,ry);ctx.lineTo(rx+8,ry-4);ctx.lineTo(rx+8,ry+4);ctx.fill();ctx.fillStyle='#fff';ctx.globalAlpha=.8;ctx.beginPath();ctx.moveTo(rx+8,ry-3);ctx.lineTo(rx+22+Math.random()*10,ry);ctx.lineTo(rx+8,ry+3);ctx.fill();ctx.globalAlpha=1;
  const q=((t/1700+i*.37)%1);ctx.strokeStyle=col;ctx.lineWidth=2;ctx.beginPath();const sx=W*(.15+.3*i)+q*-120,sy=10+q*110;ctx.moveTo(sx,sy);ctx.lineTo(sx+26,sy-18);ctx.stroke()});
 ctx.restore()}
function pick(e){const b=cv.getBoundingClientRect(),x=e.clientX-b.left,y=e.clientY-b.top;for(let i=hits.length-1;i>=0;i--){const r=hits[i].r;if(x>=r.x&&x<=r.x+r.w&&y>=r.y&&y<=r.y+r.h)return hits[i].k}return null}
cv.addEventListener('mousemove',e=>{hov=pick(e);cv.style.cursor=hov?'pointer':'default'});
cv.addEventListener('click',e=>{const k=pick(e);if(!k)return;if(WILD.some(w=>w.n==k)){document.getElementById('experiments').scrollIntoView({behavior:'smooth',block:'center'});return}if(k=='vault'){document.getElementById('acct').scrollIntoView({behavior:'smooth'});return}S.bot=k;renderBots();document.getElementById('botdetail').scrollIntoView({behavior:'smooth',block:'start'})});
window.addEventListener('resize',size);size();requestAnimationFrame(draw);
})();
