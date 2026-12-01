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
 let h=`<div class="pgrid">`+tile('SIMULATION P/L',m(live),p(live/(B.length*100))+' on $'+(B.length*10000).toLocaleString('en-US')+' across '+B.length+' bots',c(live))
  +tile('PROFIT TO DATE',m(gp),w+' winning closed trades','up')+tile('LOSS TO DATE',m(gl),l+' losing closed trades','dn')
  +(ap!=null?tile('ALPACA PAPER ACCOUNT',m(ap),p(ap/1000)+' vs $100,000 start (see above)',c(ap)):'')
  +(S.ver=='v1'?tile('REPLAY BEFORE LIVE',m(rep),'past-price test, '+repn+' bots, not real trades',c(rep)):tile('SUPERNOVA V1 + V2 TOGETHER',m(allT),'v1 crypto '+m(oth)+' (other version)',c(allT)))+`</div>`;
 h+=`<div class="tw"><table><tr><th>Bot</th><th>Live $</th><th>Live %</th><th>Profit</th><th>Loss</th><th>Replay $</th><th>Replay %</th></tr>`
  +rows.map(r=>`<tr><td style="color:${COL[r.n]}">${r.n}</td><td class="${c(r.lv)}">${m(r.lv)}</td><td class="${c(r.lp)}">${p(r.lp)}</td><td class="up">${m(r.g)}</td><td class="dn">${m(r.ls)}</td><td class="${r.rp==null?'':c(r.rp)}">${r.rp==null?'n/a':m(r.rp)}</td><td class="${r.rp==null?'':c(r.rp)}">${r.rp==null?'n/a':p(r.rpp)}</td></tr>`).join('')
  +`<tr><td><b>TOTAL</b></td><td class="${c(live)}"><b>${m(live)}</b></td><td class="${c(live)}"><b>${p(live/(B.length*100))}</b></td><td class="up">${m(gp)}</td><td class="dn">${m(gl)}</td><td class="${c(rep)}">${m(rep)}</td><td></td></tr></table></div>`;
 h+=`<div class="note">This is a simulation ledger, not the Alpaca balance. It also counts simulated trades made before the Alpaca connection (4:29 PM) and sizes each bot at $10,000, so it will not match Alpaca. Live = fake-money results since the live start this afternoon, including open positions at current prices. Profit and Loss columns are closed trades only. Replay = the same rules run on past prices before going live (a test, not live trading). Each bot started with $10,000. Percentages are on that $10,000.</div>`;
 el.innerHTML=h}
function renderReal(){const D=(typeof S!=='undefined')&&S.D;const e=document.getElementById('real');if(!e||!D||!D.alpaca||!D.alpaca.real)return;const R=D.alpaca.real;
 const tm=t=>new Date(t).toLocaleString('en-US',{timeZone:'America/Los_Angeles',month:'short',day:'numeric',hour:'numeric',minute:'2-digit'});
 const f=n=>'$'+n.toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2});
 const tile=(k,v,s,cls)=>`<div class="pt"><small>${k}</small><b class="${cls||''}">${v}</b><span>${s||''}</span></div>`;
 let h=`<div class="pgrid">`+tile('STARTED WITH',f(R.start),'baseline fixed. Test runs '+R.since+' to Sun Dec 6, 4:29 PM PT')+tile('BALANCE NOW',f(R.equity),'Alpaca equity, updates every 5 min')+tile('TOTAL GAIN / LOSS',m(R.gain),p(R.gain/R.start*100)+' since start',c(R.gain))+tile('CLOSED TRADES, AFTER FEES',m(R.realized),R.wins+' wins · '+R.losses+' losses ('+R.ntrips+' trades)',c(R.realized))+tile('OPEN POSITIONS NOW',m(R.unrealized),((D.alpaca.positions||[]).length)+' open',c(R.unrealized))+`</div>`;
 const bb=Object.keys(R.bybot);
 h+=`<div class="tw"><table><tr><th>Bot</th><th>Alpaca paper trades</th><th>Wins</th><th>Losses</th><th>Net P/L after fees</th></tr>`+(bb.length?bb.map(k=>{const x=R.bybot[k];return `<tr><td style="color:${COL[k]||'#ccc'}">${k||'?'}</td><td>${x.n}</td><td>${x.w}</td><td>${x.n-x.w}</td><td class="${c(x.net)}">${m(x.net)}</td></tr>`}).join(''):'<tr><td colspan="5">No Alpaca paper orders yet.</td></tr>')+`<tr><td><b>TOTAL</b></td><td>${R.ntrips}</td><td>${R.wins}</td><td>${R.losses}</td><td class="${c(R.realized)}"><b>${m(R.realized)}</b></td></tr></table></div>`;
 if(R.trips.length)h+=`<div class="tw tdesk"><table><tr><th>Closed</th><th>Bot</th><th>Coin</th><th>Bought for</th><th>Sold for (after fee)</th><th>Result</th><th>Net</th></tr>`+R.trips.slice().reverse().slice(0,12).map(t=>`<tr><td>${tm(t.t)}</td><td>${t.bot}</td><td>${t.sym}</td><td>${f(t.cost)}</td><td>${f(t.proceeds)}</td><td>${t.win?'WIN':'LOSS'}</td><td class="${c(t.net)}">${m(t.net)}</td></tr>`).join('')+`</table></div><div class="tcards">${R.trips.slice().reverse().slice(0,12).map(t=>`<div class="tc ${t.win?'w':'l'}"><div class="tr1"><span>${tm(t.t)}</span><b class="${c(t.net)}">${m(t.net)}</b></div><div class="tr2">${t.bot} · ${t.sym} · ${t.win?'WIN':'LOSS'} · ${f(t.cost)} in, ${f(t.proceeds)} out</div></div>`).join('')}</div>`;
 h+=`<div class="note"><b>How this adds up:</b> closed trades ${m(R.realized)} + open positions ${m(R.unrealized)} = ${m(R.realized+R.unrealized)}. Account change since start is ${m(R.gain)}. Unreconciled difference ${m(R.unexplained)} (cause not established). A trade is one buy closed by one sell on Alpaca; the 0.25% crypto fee is counted. Crypto and stock bots now have Alpaca paper fills. Closed-trade counts exclude positions still held. The simulation table below is a separate practice ledger and will not match.</div>`;
 e.innerHTML=h}
function experiments(){const D=typeof S!=='undefined'&&S.D,e=document.getElementById('experiments');if(!e||!D)return;const X=D.experiments||{};
 const total=Object.values(X).reduce((v,s)=>v+(s.equity||5000)-5000,0);const accountGain=D.alpaca?.real?.gain||0;
 let h='<div class="note">HIGH RISK / UNPROVEN. Three separate $5,000 paper allocations inside the same account, not three extra accounts. No leverage, shorting, martingale or borrowing. At most $2,500 in one position per experiment. Loss triggers: $250 per day and $1,000 from start; gaps, fees, rejected exits and outages can exceed these triggers. The whole allocation can be lost. Targets are aspirations, not forecasts. No options trading.</div>';
 h+='<div class="pgrid">'+tileX('Calm bots',accountGain-total,'Approximate contribution, $85,000 remaining budget; monthly aspiration +2-4%')+Object.entries(X).map(([n,s])=>tileX(n,(s.equity||5000)-5000,(n==='Degen Stocks'?'COIN':n==='Degen Crypto'?'AVAX/USD':'DOGE/USD')+' · '+s.status+' · '+((s.equity||5000)/50-100).toFixed(2)+'% since activation')).join('')+'</div>';
 h+='<div class="note">Degen stocks and crypto: 20-bar breakout with 8% stop and 16% target. Hail Mary: 12% stop and 40% target, highest-risk experiment. Degen aspiration: 10% weeks; Hail Mary aspiration: triple-digit cumulative upside, neither is expected or validated. Orders wait for signals. Weekly/monthly records begin at activation, not a backfilled result. Calm contribution is account gain less experimental ledger gains; small timing/fee reconciliation differences may remain. The original $100,000 total-account baseline above never moves.</div>';e.innerHTML=h;
}
function tileX(n,v,t){return '<div class="pt"><small>'+n+'</small><b class="'+c(v)+'">'+m(v)+'</b><span>'+t+'</span></div>'}
setInterval(()=>{render();renderReal();experiments()},1000);render();renderReal();
})();
