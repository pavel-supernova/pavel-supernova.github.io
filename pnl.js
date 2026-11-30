(function(){
const el=document.getElementById('pnl');if(!el)return;
const m=n=>(n>=0?'+':'-')+'$'+Math.abs(n).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2});
const p=n=>(n>=0?'+':'')+n.toFixed(2)+'%';const c=n=>n>=0?'up':'dn';
function render(){const D=(typeof S!=='undefined')&&S.D;if(!D)return;
 const B=D.bots.filter(b=>b.group==S.ver);const allT=D.bots.reduce((s,b)=>s+(b.final-10000),0),oth=D.bots.filter(b=>b.group!=S.ver).reduce((s,b)=>s+(b.final-10000),0);let live=0,gp=0,gl=0,rep=0,repn=0,w=0,l=0;
 const rows=B.map(b=>{const lv=b.final-10000;live+=lv;let g=0,ls=0;(b.trades||[]).forEach(t=>{if(t.pnl>=0){g+=t.pnl;w++}else{ls+=t.pnl;l++}});gp+=g;gl+=ls;
  const rc=b.replay_curve||[];const has=rc.length>1;const rp=has?rc[rc.length-1][1]-10000:null;if(has){rep+=rp;repn++}
  return{n:b.name,lv,lp:lv/100,rp,rpp:has?rp/100:null,g,ls}});
 const a=D.alpaca&&D.alpaca.account;const ap=a?(+a.equity-100000):null;
 const tile=(k,v,s,cls)=>`<div class="pt"><small>${k}</small><b class="${cls||''}">${v}</b><span>${s||''}</span></div>`;
 let h=`<div class="pgrid">`+tile('TOTAL LIVE PAPER P/L',m(live),p(live/(B.length*100))+' on $'+(B.length*10000).toLocaleString('en-US')+' across '+B.length+' bots',c(live))
  +tile('PROFIT TO DATE',m(gp),w+' winning closed trades','up')+tile('LOSS TO DATE',m(gl),l+' losing closed trades','dn')
  +(ap!=null?tile('ALPACA ACCOUNT (V1+V2 SHARE IT)',m(ap),p(ap/1000)+' vs $100,000 start',c(ap)):'')
  +(S.ver=='v1'?tile('REPLAY BEFORE LIVE',m(rep),'past-price test, '+repn+' bots, not real trades',c(rep)):tile('SUPERNOVA V1 + V2 TOGETHER',m(allT),'v1 crypto '+m(oth)+' (other version)',c(allT)))+`</div>`;
 h+=`<div class="tw"><table><tr><th>Bot</th><th>Live $</th><th>Live %</th><th>Profit</th><th>Loss</th><th>Replay $</th><th>Replay %</th></tr>`
  +rows.map(r=>`<tr><td style="color:${COL[r.n]}">${r.n}</td><td class="${c(r.lv)}">${m(r.lv)}</td><td class="${c(r.lp)}">${p(r.lp)}</td><td class="up">${m(r.g)}</td><td class="dn">${m(r.ls)}</td><td class="${r.rp==null?'':c(r.rp)}">${r.rp==null?'n/a':m(r.rp)}</td><td class="${r.rp==null?'':c(r.rp)}">${r.rp==null?'n/a':p(r.rpp)}</td></tr>`).join('')
  +`<tr><td><b>TOTAL</b></td><td class="${c(live)}"><b>${m(live)}</b></td><td class="${c(live)}"><b>${p(live/(B.length*100))}</b></td><td class="up">${m(gp)}</td><td class="dn">${m(gl)}</td><td class="${c(rep)}">${m(rep)}</td><td></td></tr></table></div>`;
 h+=`<div class="note">Live = fake-money results since the live start this afternoon, including open positions at current prices. Profit and Loss columns are closed trades only. Replay = the same rules run on past prices before going live (a test, not live trading). Each bot started with $10,000. Percentages are on that $10,000.</div>`;
 el.innerHTML=h}
setInterval(render,1000);render();
})();
