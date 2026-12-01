(function(){
const cv=document.getElementById('wildcity');if(!cv)return;const g=cv.getContext('2d');let hits=[];
const defs=[['Degen Stocks','COIN','#ff8a00'],['Degen Crypto','AVAX/USD','#ff27b7'],['Hail Mary','DOGE/USD','#ffef00']];
let sd=7;const rnd=()=>(sd=(sd*16807)%2147483647)/2147483647;
const NN=20,nodes=[];for(let i=0;i<NN;i++){const a=rnd()*6.283,r=Math.sqrt(rnd());nodes.push({u:Math.cos(a)*r,v:Math.sin(a)*r,p:rnd()*6})}
const edges=[];for(let i=0;i<NN;i++)for(let j=i+1;j<NN;j++){const d=Math.hypot(nodes[i].u-nodes[j].u,(nodes[i].v-nodes[j].v)*1.6);if(d<.62)edges.push([i,j])}
let pk=[];for(let i=0;i<26;i++)pk.push({e:Math.floor(rnd()*edges.length),t:rnd(),s:.004+rnd()*.008,c:i%3});
let fly=[],last=0,bolt=null,boltT=0;
function mk(w,h){const k=rnd();if(k<.4)return{k:'ufo',x:-40,y:70+rnd()*110,vx:.6+rnd()*.8,ph:rnd()*6,c:Math.floor(rnd()*3),dir:1};
 if(k<.7)return{k:'rocket',x:w+30,y:60+rnd()*140,vx:-(1.4+rnd()),vy:(rnd()-.5)*.5,c:Math.floor(rnd()*3)};
 return{k:'star',x:rnd()*w,y:40,vx:-3-rnd()*2,vy:2+rnd()*2,c:Math.floor(rnd()*3)}}
function draw(t){const w=cv.clientWidth,h=w<600?440:420,d=Math.min(devicePixelRatio||1,2);if(cv.width!==w*d||cv.height!==h*d){cv.width=w*d;cv.height=h*d;cv.style.height=h+'px'}g.setTransform(d,0,0,d,0,0);
 const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#0b0314');gr.addColorStop(1,'#26073a');g.fillStyle=gr;g.fillRect(0,0,w,h);
 for(let i=0;i<50;i++){g.fillStyle='rgba(255,255,255,'+(.25+.5*Math.abs(Math.sin(t/700+i)))+')';g.fillRect((i*137)%w,(i*53)%(h*.6),1.5,1.5)}
 const X=typeof S!=='undefined'&&S.D&&S.D.experiments||{};
 const v2=typeof S!=='undefined'&&S.ver==='v2';const A=defs.map((d,oi)=>{const a=d.slice();a.oi=oi;return a}).filter(a=>v2?a.oi===0:a.oi>0);hits=[];const y0=h-70,bw=Math.min(55,w/7),hts=[85,115,150];
 const tops=A.map((a,k)=>({x:w*(k+.5)/A.length,y:y0-hts[a.oi]-50}));
 g.strokeStyle='#3f164c';g.lineWidth=1;for(let x=0;x<w;x+=30){g.beginPath();g.moveTo(w/2,y0-40);g.lineTo(x,h);g.stroke()}
 // brain
 const cx=w/2,cy=118,rx=Math.min(w*.17,170),ry=42;
 const P=n=>({x:cx+n.u*rx,y:cy+n.v*ry+Math.sin(t/900+n.p)*3});
 const pos=nodes.map(P);
 g.save();g.shadowColor='#b66cff';g.shadowBlur=12;g.lineWidth=1;
 edges.forEach(([a,b])=>{g.strokeStyle='rgba(182,108,255,.35)';g.beginPath();g.moveTo(pos[a].x,pos[a].y);g.lineTo(pos[b].x,pos[b].y);g.stroke()});
 // tower links
 A.forEach(([n,s,col],i)=>{let best=0,bd=1e9;pos.forEach((p,j)=>{const dd=Math.hypot(p.x-tops[i].x,p.y-tops[i].y);if(dd<bd){bd=dd;best=j}});A[i].nb=best;
  g.strokeStyle=col;g.globalAlpha=.55+.25*Math.sin(t/300+i);g.lineWidth=1.6;g.beginPath();g.moveTo(tops[i].x,tops[i].y);g.lineTo(pos[best].x,pos[best].y);g.stroke();g.globalAlpha=1});
 pos.forEach((p,j)=>{g.fillStyle='#e6c8ff';g.beginPath();g.arc(p.x,p.y,2.5+1.5*Math.abs(Math.sin(t/500+j)),0,6.283);g.fill()});
 g.restore();
 g.fillStyle='#b66cff';g.font='10px monospace';g.textAlign='center';g.fillText('WILD BRAIN · '+(v2?'stock':'crypto')+' risk signal net',cx,cy+ry+22);
 // packets
 pk.forEach(p=>{p.t+=p.s;if(p.t>1){p.t=0;p.e=Math.floor(rnd()*edges.length)}const[a,b]=edges[p.e];const x=pos[a].x+(pos[b].x-pos[a].x)*p.t,y=pos[a].y+(pos[b].y-pos[a].y)*p.t;const pc=A[p.c%A.length][2];g.fillStyle=pc;g.shadowColor=pc;g.shadowBlur=10;g.beginPath();g.arc(x,y,2.4,0,6.283);g.fill();g.shadowBlur=0});
 A.forEach(([n,s,col],i)=>{const a=tops[i],b=pos[A[i].nb],q=((t/900+i*.33)%1);const x=a.x+(b.x-a.x)*q,y=a.y+(b.y-a.y)*q;g.fillStyle='#fff';g.shadowColor=col;g.shadowBlur=14;g.beginPath();g.arc(x,y,3.2,0,6.283);g.fill();g.shadowBlur=0});
 // lightning from Degen Crypto
 const bk=A.findIndex(a=>a.oi===1);if(!bolt&&bk>=0&&Math.random()<.012){bolt=[];const a=tops[bk],b=pos[A[bk].nb];let x=a.x,y=a.y;for(let k=0;k<=8;k++){bolt.push([x+(k&&k<8?(Math.random()-.5)*26:0),y]);x+=(b.x-a.x)/8;y+=(b.y-a.y)/8}boltT=t}
 if(bolt){if(t-boltT>260)bolt=null;else{g.save();g.strokeStyle='#fff';g.shadowColor='#ff27b7';g.shadowBlur=22;g.lineWidth=2.5;g.beginPath();bolt.forEach((p,k)=>k?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.stroke();g.restore()}}
 // towers
 A.forEach(([n,sy,col],k)=>{const i=A[k].oi,x=tops[k].x,y=y0,ht=hts[i];g.save();g.strokeStyle=col;g.fillStyle='#210b31';g.lineWidth=2;g.shadowColor=col;g.shadowBlur=15+8*Math.sin(t/300+i);
 g.beginPath();g.moveTo(x-bw/2,y);g.lineTo(x-bw/2,y-ht);g.lineTo(x-8,y-ht-18);g.lineTo(x,y-ht-48);g.lineTo(x+8,y-ht-18);g.lineTo(x+bw/2,y-ht);g.lineTo(x+bw/2,y);g.closePath();g.fill();g.stroke();
 for(let k=0;k<4;k++)for(let j=0;j<Math.floor(ht/15)-1;j++){g.fillStyle=((j*7+k*3+Math.floor(t/500))%5<2)?col:'#351445';g.fillRect(x-bw*.35+k*bw*.19,y-15-j*15,4,7)}
 g.shadowBlur=0;
 if(i===2){for(let k=0;k<7;k++){const fl=10+Math.random()*16;g.fillStyle=k%2?'#ff5a00':'#ffef00';g.globalAlpha=.85;g.beginPath();g.moveTo(x-10+k*3.4-2,y-ht-26);g.lineTo(x-10+k*3.4,y-ht-26-fl-12);g.lineTo(x-10+k*3.4+2,y-ht-26);g.fill();g.globalAlpha=1}}
 if(i===0){for(let k=0;k<3;k++){const q=((t/1200+k/3+i)%1);g.fillStyle=col;g.font='bold 12px monospace';g.globalAlpha=1-q;g.fillText('$',x-bw/2-10+k*bw/2.4+bw/4,y-ht-q*50);g.globalAlpha=1}}
 g.fillStyle=col;g.font='bold '+(w<600?11:15)+'px monospace';g.textAlign='center';g.fillText(n,x,26);g.font='11px monospace';g.fillText(sy+' · HIGH RISK',x,45);const s=X[n];g.fillText(s?(s.pos?'HOLDING':'WAITING'):'STARTING',x,y+24);g.fillText(s?((s.equity-5000)>=0?'+':'')+'$'+(s.equity-5000).toFixed(2):'$0.00',x,y+43);g.restore();hits.push({x0:w*k/A.length,x1:w*(k+1)/A.length,n})});
 // flyers
 if(t-last>1800&&fly.length<6){fly.push(mk(w,h));last=t}
 fly=fly.filter(f=>f.x>-80&&f.x<w+80&&f.y<h);
 fly.forEach(f=>{const col=defs[f.c][2];g.save();g.fillStyle=col;g.strokeStyle=col;g.shadowColor=col;g.shadowBlur=12;
  if(f.k==='ufo'){f.x+=f.vx;const y=f.y+Math.sin(t/300+f.ph)*10;g.beginPath();g.ellipse(f.x,y,16,5,0,0,6.283);g.fill();g.beginPath();g.arc(f.x,y-3,7,Math.PI,0);g.stroke();g.globalAlpha=.18;g.beginPath();g.moveTo(f.x-6,y+4);g.lineTo(f.x+6,y+4);g.lineTo(f.x+18,y+60);g.lineTo(f.x-18,y+60);g.fill()}
  else if(f.k==='rocket'){f.x+=f.vx;f.y+=f.vy;g.beginPath();g.moveTo(f.x-9,f.y);g.lineTo(f.x+8,f.y-4);g.lineTo(f.x+8,f.y+4);g.closePath();g.fill();g.fillStyle='#fff';g.globalAlpha=.8;g.beginPath();g.moveTo(f.x+8,f.y-3);g.lineTo(f.x+8+14+Math.random()*10,f.y);g.lineTo(f.x+8,f.y+3);g.fill()}
  else{f.x+=f.vx;f.y+=f.vy;g.lineWidth=2;g.beginPath();g.moveTo(f.x,f.y);g.lineTo(f.x-f.vx*8,f.y-f.vy*8);g.stroke()}
  g.restore()});
 requestAnimationFrame(draw)}
cv.onclick=e=>{const r=cv.getBoundingClientRect(),x=e.clientX-r.left;const b=hits.find(b=>x>=b.x0&&x<b.x1);if(b){document.getElementById('experiments').scrollIntoView({behavior:'smooth',block:'center'});}};requestAnimationFrame(draw);
})();
