(function(){
const cv=document.getElementById('wildcity');if(!cv)return;const g=cv.getContext('2d');let hits=[];
const defs=[['Degen Stocks','COIN','#ff8a00'],['Degen Crypto','AVAX/USD','#ff27b7'],['Hail Mary','DOGE/USD','#ffef00']];
function draw(t){const w=cv.clientWidth,h=w<600?390:340,d=Math.min(devicePixelRatio||1,2);if(cv.width!==w*d||cv.height!==h*d){cv.width=w*d;cv.height=h*d;cv.style.height=h+'px'}g.setTransform(d,0,0,d,0,0);g.fillStyle='#100519';g.fillRect(0,0,w,h);hits=[];
 g.strokeStyle='#3f164c';for(let x=0;x<w;x+=30){g.beginPath();g.moveTo(w/2,100);g.lineTo(x,h);g.stroke()}
 const X=typeof S!=='undefined'&&S.D&&S.D.experiments||{};
 defs.forEach(([n,sy,col],i)=>{const x=w*(i+.5)/3,y=h-75,bw=Math.min(55,w/7),ht=105+i*22;g.save();g.strokeStyle=col;g.fillStyle='#210b31';g.lineWidth=2;g.shadowColor=col;g.shadowBlur=15+4*Math.sin(t/400+i);
 g.beginPath();g.moveTo(x-bw/2,y);g.lineTo(x-bw/2,y-ht);g.lineTo(x-8,y-ht-18);g.lineTo(x,y-ht-48);g.lineTo(x+8,y-ht-18);g.lineTo(x+bw/2,y-ht);g.lineTo(x+bw/2,y);g.closePath();g.fill();g.stroke();
 for(let k=0;k<4;k++)for(let j=0;j<6;j++){g.fillStyle=(j+k+i)%3?'#351445':col;g.fillRect(x-bw*.35+k*bw*.19,y-15-j*15,4,7)}
 g.beginPath();for(let k=0;k<8;k++){let xx=x+(k%2?7:-7);let yy=y-ht-50-k*7;if(k===0)g.moveTo(xx,yy);else g.lineTo(xx,yy)}g.stroke();
 g.shadowBlur=0;g.fillStyle=col;g.font='bold '+(w<600?11:15)+'px monospace';g.textAlign='center';g.fillText(n,x,26);g.font='11px monospace';g.fillText(sy+' · HIGH RISK',x,45);const s=X[n];g.fillText(s?(s.pos?'HOLDING':'WAITING'):'STARTING',x,y+24);g.fillText(s?((s.equity-5000)>=0?'+':'')+'$'+(s.equity-5000).toFixed(2):'$0.00',x,y+43);g.restore();hits.push({x0:w*i/3,x1:w*(i+1)/3,n});});requestAnimationFrame(draw)}
cv.onclick=e=>{const r=cv.getBoundingClientRect(),x=e.clientX-r.left;const b=hits.find(b=>x>=b.x0&&x<b.x1);if(b){document.getElementById('experiments').scrollIntoView({behavior:'smooth',block:'center'});}};requestAnimationFrame(draw);
})();
