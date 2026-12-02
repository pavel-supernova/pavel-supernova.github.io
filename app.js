const $=s=>document.querySelector(s);
var COL={'LINK Dip':'#7aa2ff','Scalper':'#ff3df2','Day Trader':'#00e5ff','Breakout Hunter':'#ffe14d','Dip Buyer':'#4dff9a','Swing Trader':'#ff8a3d','Ensemble':'#f4f1e6','Core+Sleeve':'#e6c35c','Trend Rider':'#2ecc71','Momentum Rotator':'#c98b3c','Dip Catcher':'#6ee7b7'};
const RULES={'Scalper':'5-minute bars. Buys extreme dips (RSI under 12) while the trend is up. Stop 1%, target 1.2%, exits after 12 bars.',
'Day Trader':'1-hour bars. Buys when the fast average crosses above the slow one in an uptrend. Stop 2%, target 4%, closes within a day.',
'Breakout Hunter':'1-hour bars. Buys a new 24-hour high. Stop 2%, target 5%.',
'Dip Buyer':'1-hour bars. Buys when price drops under the lower Bollinger band and RSI is below 30. Stop 2.5%, target 3%.',
'LINK Dip':'EXPERIMENTAL, unproven. Hourly LINK bars. Buys an RSI dip under 30, stop 8%, target 8%, holds up to 72 hours. Picked from past-data tests at real Alpaca fees; one coin, 18 months, so it may be luck.',
'Swing Trader':'Daily bars. Buys the 20/50 day trend cross and holds up to 30 days. Stop 6%, target 15%.',
'Ensemble':'Candidate, not proven. Daily bars. 40% ETF breakout, 30% crypto breakout, 30% ETF trend. Trades on the Alpaca paper account during US market hours.',
'Core+Sleeve':'Candidate, not proven. 80% SPY/QQQ hold plus a 20% crypto breakout sleeve. Looked best in a backtest, but that window was a rally. Trades on the Alpaca paper account.'};
const COINS=['BTC-USD','ETH-USD','SOL-USD'];const TF={'5M':300,'1H':3600,'1D':86400};
const WIN=[['DAY',86400],['WEEK',604800],['MONTH',2592000],['ALL',0]];
var S={ver:(localStorage.getItem('sv')||(location.hash=='#v2'?'v2':'v1')),D:null,px:{},coin:'BTC-USD',tf:'1H',cand:{},bot:null,win:'WEEK',off:new Set(),node:'markets'};
const f$=(n,d=2)=>Number(n).toLocaleString('en-US',{minimumFractionDigits:d,maximumFractionDigits:d});
const pc=n=>(n>=0?'+':'')+Number(n).toFixed(2)+'%';const cl=n=>n>=0?'up':'dn';
const tm=t=>{const d=new Date(typeof t==='number'?t*1000:t);return Number.isNaN(d.getTime())?'Date unavailable':d.toLocaleString('en-US',{timeZone:'America/Los_Angeles',month:'short',day:'numeric',hour:'numeric',minute:'2-digit'});};
const short=p=>p.replace('-USD','').replace('/USD','');
function chart(el,lines,o={}){
 const W=Math.max(300,el.clientWidth||900),H=Math.max(160,el.clientHeight||300),m={l:W<500?64:74,r:10,t:10,b:24};let pts=lines.flatMap(l=>l.pts);
 if(o.hl)pts=pts.concat(o.hl.map(h=>[0,h.y]).filter(p=>p[1]));
 const ts=lines.flatMap(l=>l.pts.map(p=>p[0]));if(!ts.length){el.innerHTML='<div class="note" style="padding:30px">No data yet.</div>';return}
 const t0=Math.min(...ts),t1=Math.max(...ts)||t0+1;let ys=lines.flatMap(l=>l.pts.map(p=>p[1]));if(o.hl)ys=ys.concat(o.hl.map(h=>h.y));
 let y0=Math.min(...ys),y1=Math.max(...ys);if(y0===y1){y0-=1;y1+=1}const pad=(y1-y0)*.08;y0-=pad;y1+=pad;
 const X=t=>m.l+(W-m.l-m.r)*(t-t0)/Math.max(1,t1-t0),Y=v=>m.t+(H-m.t-m.b)*(1-(v-y0)/(y1-y0));
 let g='';for(let i=0;i<=4;i++){const v=y0+(y1-y0)*i/4,y=Y(v);g+=`<line x1="${m.l}" x2="${W-m.r}" y1="${y}" y2="${y}" stroke="#2a1b4d"/><text x="${m.l-6}" y="${y+4}" fill="#8e84b5" font-size="11" text-anchor="end">${o.fmt?o.fmt(v):f$(v)}</text>`}
 const nt=W<500?1:3;for(let i=0;i<=nt;i++){const t=t0+(t1-t0)*i/nt;g+=`<text x="${X(t)}" y="${H-6}" fill="#8e84b5" font-size="11" text-anchor="${i==0?'start':i==nt?'end':'middle'}">${tm(t)}</text>`}
 (o.hl||[]).forEach(h=>{if(h.y>=y0&&h.y<=y1)g+=`<line x1="${m.l}" x2="${W-m.r}" y1="${Y(h.y)}" y2="${Y(h.y)}" stroke="${h.c}" stroke-dasharray="5 4"/><text x="${W-m.r-2}" y="${Y(h.y)-3}" fill="${h.c}" font-size="10" text-anchor="end">${h.l}</text>`});
 lines.forEach(l=>{if(!l.pts.length)return;const d=l.pts.map((p,i)=>(i?'L':'M')+X(p[0]).toFixed(1)+' '+Y(p[1]).toFixed(1)).join('');
  if(o.area&&lines.length==1)g+=`<path d="${d}L${X(l.pts.at(-1)[0])} ${H-m.b}L${X(l.pts[0][0])} ${H-m.b}Z" fill="${l.c}" opacity=".12"/>`;
  g+=`<path d="${d}" fill="none" stroke="${l.c}" stroke-width="${l.w||2}"/>`});
 (o.mk||[]).forEach(k=>{if(k.t<t0||k.t>t1||k.y<y0||k.y>y1)return;g+=`<circle cx="${X(k.t)}" cy="${Y(k.y)}" r="5" fill="${k.win?'#4dff9a':'#ff4d6a'}" stroke="${k.c}" stroke-width="2"><title>${k.tip}</title></circle>`});
 el.innerHTML=`<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">${g}</svg>`}
function tabs(el,items,cur,fn){el.innerHTML=items.map(i=>`<button class="tab ${i==cur?'on':''}" data-v="${i}">${i}</button>`).join('');el.querySelectorAll('button').forEach(b=>b.onclick=()=>fn(b.dataset.v))}
const bots=()=>S.D?S.D.bots.filter(b=>b.group==S.ver):[];
function chain(b){const rep=b.replay_curve||[],live=b.curve||[];const sc=rep.length?rep.at(-1)[1]/10000:1;return[...rep,...live.map(p=>[p[0],p[1]*sc])]}
function at(c,t){let v=null;for(const p of c){if(p[0]<=t)v=p[1];else break}return v}
function posOf(b){const a=S.D.alpaca.bots&&S.D.alpaca.bots[b.name];return b.openpos||null}
function botState(b){if(b.openpos)return 'HOLDING '+short(b.openpos.pair);if(typeof b.open==='string'&&b.open)return b.open;return 'SCANNING'}
/* ---- ecosystem flow ---- */
const NODES={markets:['MARKETS','BTC · ETH · SOL prices, live'],scout:['SCOUT','Reads trend and RSI for each coin'],bots:['11 BOTS','6 crypto, 5 stock/ETF'],risk:['RISK OFFICER','One position per bot, capped size'],exec:['EXECUTION','Alpaca paper orders'],score:['SCOREBOARD','Who is winning, honestly']};
function renderFlow(){const el=$('#flow');el.innerHTML=Object.entries(NODES).map(([k,v])=>`<div class="node ${S.node==k?'on':''}" data-k="${k}"><b>${v[0]}</b><span>${v[1]}</span></div>`).join('');
 el.querySelectorAll('.node').forEach(n=>n.onclick=()=>{S.node=n.dataset.k;renderFlow();const t={markets:'#markets',scout:'#markets',bots:'#bots',risk:'#eco',exec:'#acct',score:'#perf'}[S.node];if(S.node!='risk')document.querySelector(t).scrollIntoView({behavior:'smooth'})});
 const D=S.D,n=S.node;let h='';
 if(n=='markets')h='Prices come straight from Coinbase every few seconds. Tap a coin below to see the live chart.';
 if(n=='scout'&&D)h=D.scout.map(s=>`<b>${short(s.pair)}</b>: ${f$(s.price)} · 24h ${pc(s.chg24h)} · RSI ${s.rsi} · trend ${s.trend}`).join('<br>');
 if(n=='bots')h='Eleven bots: six crypto (v1) and five stock/ETF (v2), all in one shared Alpaca paper account. Crypto bots place $2,500 paper orders. Each stock bot manages a $10,000 paper budget. Results shown on the page come from Alpaca fills, not the old simulation.';
 if(n=='risk')h='Paper money only, no leverage, no shorting. Each trading bot holds one position at a time, with a stop, a target and a time limit that this system checks each bar, so a stop can slip in a gap or an outage. Orders are capped at $2,500 each. Portfolio bots (Ensemble, Core+Sleeve, Trend Rider, Momentum Rotator) hold ETFs or coins and do not use per-trade stops. The three wild bots are unproven and capped at $5,000 each with their own halt rules. There is no account-wide halt. A kill switch stops all ordering.';
 if(n=='exec'&&D&&D.alpaca.account)h=`Orders go to Alpaca\'s paper account ${D.alpaca.account.number}: equity $${f$(D.alpaca.account.equity)}. The code refuses any non-paper endpoint.`;
 if(n=='score')h='Ranking by return since the live start. Before that the page shows a replay on past prices, labelled as such.';
 $('#nodeinfo').innerHTML=h||'';}
/* ---- markets ---- */
async function getPx(){for(const c of COINS){try{const r=await fetch(`https://api.exchange.coinbase.com/products/${c}/ticker`);const j=await r.json();const st=await (await fetch(`https://api.exchange.coinbase.com/products/${c}/stats`)).json();S.px[c]={p:+j.price,o:+st.open}}catch(e){}}applyTick();renderMarkets();tickDom()}
async function getCand(){const c=S.coin,tf=S.tf;try{const r=await fetch(`https://api.exchange.coinbase.com/products/${c}/candles?granularity=${TF[tf]}`);const j=await r.json();if(Array.isArray(j)){j.sort((a,b)=>a[0]-b[0]);S.cand[c+tf]=j}}catch(e){}renderMarkets()}
function renderMarkets(){const _k=S.coin+S.tf;if(S._tk!==_k){S._tk=_k;tabs($('#coins'),COINS.map(short),short(S.coin),v=>{S.coin=v+'-USD';getCand();renderMarkets()});tabs($('#tfs'),Object.keys(TF),S.tf,v=>{S.tf=v;getCand();renderMarkets()})}
 const c=S.coin,p=S.px[c],cd=S.cand[c+S.tf]||[];const last=p?p.p:(cd.length?cd.at(-1)[4]:(S.D?S.D.scout.find(s=>s.pair==c)?.price:0));const chg=p&&p.o?(last/p.o-1)*100:(S.D?S.D.scout.find(s=>s.pair==c)?.chg24h:0);
 $('#mhead').innerHTML=`<span class="mu">${short(c)}/USD</span> <span class="big">$${f$(last)}</span> <span class="${cl(chg)}">${pc(chg||0)} 24h</span>`;
 const pts=cd.map(x=>[x[0],x[4]]);if(p&&pts.length)pts.push([Math.floor(Date.now()/1000),p.p]);const mk=[],hl=[];
 const sy=c.replace('-','/');((S.D.alpaca.real||{}).trips||[]).filter(t=>t.sym==sy).forEach(t=>{const ts=Math.floor(Date.parse(t.t)/1000);let y=null,bd=1e18;pts.forEach(q=>{const d=Math.abs(q[0]-ts);if(d<bd){bd=d;y=q[1]}});if(y!=null)mk.push({t:ts,y,c:COL[t.bot]||'#ccc',win:t.win,tip:`${t.bot} (Alpaca): ${t.win?'win':'loss'} ${t.net>0?'+':''}$${t.net}`})});
 const ab=S.D.alpaca.bots||{};Object.keys(ab).forEach(n=>{const q=ab[n];if(q&&q.p==c)hl.push({y:q.ep,c:COL[n],l:n+' entry'},{y:q.stop,c:'#ff4d6a',l:'stop'},{y:q.tp,c:'#4dff9a',l:'target'})});
 chart($('#mchart'),[{pts,c:'#00e5ff'}],{area:1,mk,hl:hl.length&&pts.length?hl:[]});
 $('#mnote').textContent='Dots are closed Alpaca paper trades (green win, red loss, ring color = bot). Dashed lines are open Alpaca paper positions on this coin. Prices from Coinbase, refreshed every few seconds.'}
/* ---- bots ---- */
const APB=n=>{const r=S.D&&S.D.alpaca&&S.D.alpaca.real;return r&&r.bybot&&r.bybot[n]?r.bybot[n]:null};const msg=n=>(n>=0?'+$':'-$')+Math.abs(n).toFixed(2);
const astate=b=>{const A_=(S.D&&S.D.alpaca)||{};if((A_.paused||[]).includes(b.name))return 'PAUSED, flat on Alpaca';const p=(A_.bots||{})[b.name];if(p)return 'HOLDING '+short(p.p);const hd=(A_.hold||{})[b.name];if(hd&&Object.keys(hd).length)return 'HOLDING '+Object.keys(hd).map(short).join(', ');if(b.group=='v2')return 'FLAT, waiting for a signal';return 'FLAT, waiting for a signal'};
const aholding=b=>{const A_=(S.D&&S.D.alpaca)||{};const p=(A_.bots||{})[b.name];const h=(A_.hold||{})[b.name];return p?p.p:(h&&Object.keys(h).length?Object.keys(h).join(", "):null)};
function renderBots(){if(!S.D)return;const g=$('#botgrid');const ranked=[...bots()].sort((a,b)=>((APB(b.name)||{net:0}).net-(APB(a.name)||{net:0}).net)||(b.ret-a.ret));
 g.innerHTML=ranked.map((b,i)=>`<div class="bot ${S.bot==b.name?'on':''}" style="--col:${COL[b.name]}" data-n="${b.name}"><small>#${i+1}</small><h3>${b.name}</h3>${(()=>{const x=APB(b.name);return x?`<div class="r ${cl(x.net)}">${msg(x.net)}</div><small>Alpaca: ${x.n} closed · ${x.w} won</small>`:`<div class="r" style="font-size:15px;opacity:.7">no closed Alpaca trades yet</div><small>Alpaca: 0 trades</small>`})()}<small>${astate(b)}</small></div>`).join('');
 g.querySelectorAll('.bot').forEach(e=>e.onclick=()=>{S.bot=e.dataset.n;renderBots();$('#botdetail').scrollIntoView({behavior:'smooth',block:'nearest'})});
 if(!S.bot)S.bot=ranked[0].name;const b=bots().find(x=>x.name==S.bot);const col=COL[b.name];
 const ap=(S.D.alpaca.bots||{})[b.name];const R_=S.D.alpaca.real||{trips:[]};
 const curve=(b.curve||[]).map(p=>[p[0],p[1]]);
 const x=APB(b.name);
 let h=`<h3 style="margin:0 0 4px;color:${col}">${b.name}</h3><div class="note" style="margin:0 0 10px">${RULES[b.name]||b.desc}</div>
 <div class="kv"><div><small>Alpaca paper result</small><b>${x?msg(x.net)+' · '+x.n+' closed, '+x.w+' won':'no closed Alpaca trades yet'}</b></div><div><small>Alpaca status</small><b>${astate(b)}</b></div></div>`;
 if(ap)h+=`<div class="note">Open on Alpaca paper: ${short(ap.p)} qty ${ap.qty} · entry $${f$(ap.ep)} · stop $${f$(ap.stop)} · target $${f$(ap.tp)}</div>`;
 const hd=(S.D.alpaca.hold||{})[b.name];if(hd&&Object.keys(hd).length)h+=`<div class="note">Held on Alpaca paper: ${Object.entries(hd).map(([k,q])=>short(k)+' '+q).join(', ')}</div>`;
 if(b.group=='v2'&&!(hd&&Object.keys(hd).length))h+=`<div class="note">Nothing held on Alpaca. This bot waits for a qualifying signal during market hours.</div>`;
 const tt=(R_.trips||[]).filter(t=>t.bot==b.name).reverse().slice(0,15);
 h+=`<div style="margin-top:10px"><b>Alpaca paper trades (after fees)</b></div>`+(tt.length?`<div class="tcards2">${tt.map(t=>`<div class="tc ${t.win?'w':'l'}"><div class="tr1"><span>${tm(t.t)}</span><b class="${cl(t.net)}">${msg(t.net)}</b></div><div class="tr2">${t.sym} · ${t.win?'WIN':'LOSS'} · $${f$(t.cost)} in, $${f$(t.proceeds)} out</div></div>`).join('')}</div>`:'<div class="note">No closed Alpaca trades yet.</div>');
 h+=`<details id="simref" style="margin-top:12px"><summary style="cursor:pointer;opacity:.7">Simulation reference (separate practice ledger, NOT Alpaca)</summary><div class="kv"><div><small>Simulation return</small><b id="dret" class="${cl(b.ret)}">${pc(b.ret)}</b></div><div><small>Simulation value</small><b id="dval">$${f$(b.final)}</b></div><div><small>Simulation trades</small><b>${b.ntrades}</b></div><div><small>Simulation win rate</small><b>${b.winrate}%</b></div></div><div class="chart" id="bchart" style="height:220px;margin-top:10px"></div><div class="note">Simulated $10,000 ledger since Nov 29 about 1:29 AM PT. Not the Alpaca account.</div></details>`;
 $('#botdetail').innerHTML=h;const sr=$('#simref');if(sr)sr.addEventListener('toggle',()=>{if(sr.open)chart($('#bchart'),[{pts:curve,c:col}],{area:1,fmt:v=>'$'+f$(v,0)})})}
/* ---- alpaca ---- */
function renderAcct(){const a=S.D&&S.D.alpaca;if(!a)return;if(a.error||!a.account){$('#acctbox').innerHTML='<div class="note">Account feed unavailable right now.</div>';return}
 const eq=+a.account.equity,le=+a.account.last_equity,d=eq-le;
 let h=`<div class="kv"><div><small>Equity <span class="lv">LIVE</span></small><b id="aeq">$${f$(eq)}</b></div><div><small>Cash</small><b>$${f$(a.account.cash)}</b></div><div><small>Since prior close</small><b id="adel" class="${cl(d)}">${d>=0?'+':''}$${f$(d)}</b></div><div><small>Account</small><b>${a.account.number} paper</b></div></div><div class="chart" id="achart" style="height:200px"></div><div class="note">Account value today, 5-minute points. Fees on crypto fills make a fresh account start a little under $100,000.</div>`;
 h+='<h3 class="mu" style="font-size:12px;margin:14px 0 4px">OPEN POSITIONS</h3>';
 h+=a.positions&&a.positions.length?`<div class="tw"><table><tr><th>Coin</th><th>Qty</th><th>Entry</th><th>Now</th><th>Value</th><th>P/L</th></tr>${a.positions.map(p=>`<tr data-sym="${p.symbol}"><td>${short(p.symbol)}</td><td>${(+p.qty).toFixed(5)}</td><td>$${f$(p.avg_entry_price)}</td><td class="pn">$${f$(p.current_price)}</td><td class="pv">$${f$(p.market_value)}</td><td class="pl ${cl(+p.unrealized_pl)}">${(+p.unrealized_pl>=0?'+':'')}$${f$(p.unrealized_pl)} (${pc(p.unrealized_plpc*100)})</td></tr>`).join('')}</table></div>`:'<div class="note">No open positions.</div>';
 h+='<h3 class="mu" style="font-size:12px;margin:14px 0 4px">RECENT ORDERS</h3>';
 h+=a.orders&&a.orders.length?`<div class="tw"><table><tr><th>Time</th><th>Bot</th><th>Side</th><th>Coin</th><th>Qty</th><th>Price</th><th>Status</th></tr>${a.orders.map(o=>`<tr><td>${o.t?tm(Date.parse(o.t)/1000):''}</td><td>${o.bot}</td><td class="${o.side=='buy'?'up':'dn'}">${o.side}</td><td>${short(o.symbol)}</td><td>${o.qty||''}</td><td>${o.price?'$'+f$(o.price):''}</td><td>${o.status}</td></tr>`).join('')}</table></div>`:'<div class="note">No orders yet.</div>';
 $('#acctbox').innerHTML=h;chart($('#achart'),[{pts:a.history||[],c:'#4dff9a'}],{area:1,fmt:v=>'$'+f$(v,0)})}
/* ---- performance ---- */
function renderPerf(){if(!S.D)return;tabs($('#wins'),WIN.map(w=>w[0]),S.win,v=>{S.win=v;renderPerf()});
 const cur=Object.fromEntries(bots().map(b=>[b.name,chain(b)]));const all=Object.values(cur).filter(c=>c.length);if(!all.length)return;
 const now=Math.max(...all.map(c=>c.at(-1)[0])),earl=Math.min(...all.map(c=>c[0][0]));const sec=WIN.find(w=>w[0]==S.win)[1];const t0=sec?Math.max(now-sec,earl):earl;
 const grid=Array.from({length:60},(_,i)=>t0+(now-t0)*i/59);const lines=[];
 const series=n=>{const c=cur[n];const base=at(c,t0)??c[0][1];return grid.map(t=>{const v=at(c,t);return v==null?null:[t,(v/base-1)*100]}).filter(Boolean)};
 const tot=grid.map((t,i)=>{let s=0,k=0;for(const n in cur){const sr=series(n);if(sr[i]){s+=sr[i][1];k++}}return k?[t,s/k]:null}).filter(Boolean);
 bots().forEach(b=>{if(!S.off.has(b.name))lines.push({pts:series(b.name),c:COL[b.name],w:1.5})});if(!S.off.has('TOTAL'))lines.push({pts:tot,c:'#fff',w:3});
 chart($('#pchart'),lines,{fmt:v=>v.toFixed(1)+'%'});
 const names=[...bots().map(b=>b.name),'TOTAL'];$('#plegend').innerHTML=names.map(n=>`<span class="chip ${S.off.has(n)?'off':''}" style="--col:${n=='TOTAL'?'#fff':COL[n]}" data-n="${n}">${n}${n=='TOTAL'&&tot.length?' '+pc(tot.at(-1)[1]):''}</span>`).join('');
 $('#plegend').querySelectorAll('.chip').forEach(c=>c.onclick=()=>{S.off.has(c.dataset.n)?S.off.delete(c.dataset.n):S.off.add(c.dataset.n);renderPerf()})}
function renderHonest(){$('#honesttxt').innerHTML='So far no bot has shown a reliable edge. Hourly crypto rules lose to trading fees at the real Alpaca 0.25% taker cost (see What-if fees), daily ETF rules did not beat buy-and-hold in walk-forward tests, and the Instagram-style 4h/30m/5m setup lost money across 120 days of 5-minute data. Core+Sleeve (80/20) looked best, but that test ran during a crypto rally. The Alpaca account is paper money, so wins and losses here are practice. Real money is a separate decision that needs your explicit yes, an amount and a loss limit.'}
function updLabel(){if(!S.D)return;const live=S.tick&&Date.now()-S.tick<15000;const age=Math.max(0,Math.round((Date.now()/1000-S.D.ts)/60));const a=S.D.alpaca&&S.D.alpaca.account;
 $('#upd').innerHTML=`<span class="lv">${live?'LIVE':'prices polling'}</span> equity ${a?'$'+f$(a.equity):''} · bot cycle synced ${age} min ago`}
async function load(){try{const r=await fetch('data.json?'+Date.now());S.D=await r.json();S.synced=Date.now();}catch(e){return}
 baseline();applyTick();
 updLabel();renderFlow();renderBots();renderAcct();renderPerf();renderMarkets();renderHonest()}
load();getPx();getCand();setInterval(load,30000);setInterval(()=>{if(!S.tick||Date.now()-S.tick>15000)getPx()},6000);setInterval(getCand,30000);

/* ---- live ticking ---- */
const PAIRSYM={BTCUSD:'BTC-USD',ETHUSD:'ETH-USD',SOLUSD:'SOL-USD'};
function baseline(){const D=S.D;if(!D)return;D.bots.forEach(b=>{b.f0=b.final});const a=D.alpaca;if(a&&a.account){a.eq0=+a.account.equity;(a.positions||[]).forEach(p=>{p.mv0=+p.market_value;p.pr0=+p.current_price})}}
function applyTick(){const D=S.D;if(!D)return;const px0=D.px0||{};
 D.bots.forEach(b=>{let adj=0;const o=b.openpos;if(o&&S.px[o.pair]&&px0[o.pair])adj=o.qty*(S.px[o.pair].p-px0[o.pair]);b.final=b.f0+adj;b.ret=(b.final/10000-1)*100;b.live=!!(o&&S.px[o.pair])});
 const a=D.alpaca;if(a&&a.account&&a.eq0!=null){let dv=0;(a.positions||[]).forEach(p=>{const pr=PAIRSYM[p.symbol];if(pr&&S.px[pr]){const np=S.px[pr].p,mv=+p.qty*np;dv+=mv-p.mv0;p.current_price=np;p.market_value=mv;p.unrealized_pl=mv-(+p.qty)*(+p.avg_entry_price);p.unrealized_plpc=p.unrealized_pl/((+p.qty)*(+p.avg_entry_price))}});a.account.equity=a.eq0+dv}}
function tickDom(){if(!S.D)return;
 document.querySelectorAll('[data-r]').forEach(e=>{const b=bots().find(x=>x.name==e.dataset.r);if(b){e.textContent=pc(b.ret);e.className='r '+cl(b.ret)}});
 const b=bots().find(x=>x.name==S.bot);const dr=$('#dret');if(b&&dr){dr.textContent=pc(b.ret);dr.className=cl(b.ret);$('#dval').textContent='$'+f$(b.final)}
 const a=S.D.alpaca;if(a&&a.account&&$('#aeq')){$('#aeq').textContent='$'+f$(a.account.equity);const d=+a.account.equity-(+a.account.last_equity);const ad=$('#adel');ad.textContent=(d>=0?'+':'')+'$'+f$(d);ad.className=cl(d);
  (a.positions||[]).forEach(p=>{const tr=document.querySelector(`tr[data-sym="${p.symbol}"]`);if(tr){tr.querySelector('.pn').textContent='$'+f$(p.current_price);tr.querySelector('.pv').textContent='$'+f$(p.market_value);const pl=tr.querySelector('.pl');pl.textContent=((+p.unrealized_pl>=0)?'+':'')+'$'+f$(p.unrealized_pl)+' ('+pc(p.unrealized_plpc*100)+')';pl.className='pl '+cl(+p.unrealized_pl)}})}
 updLabel()}
let dirty=false;function startWS(){try{const ws=new WebSocket('wss://ws-feed.exchange.coinbase.com');ws.onopen=()=>ws.send(JSON.stringify({type:'subscribe',product_ids:COINS,channels:['ticker']}));
 ws.onmessage=m=>{try{const j=JSON.parse(m.data);if(j.type==='ticker'&&j.price){const c=j.product_id,o=S.px[c]||{};S.px[c]={p:+j.price,o:j.open_24h?+j.open_24h:o.o};S.tick=Date.now();dirty=true}}catch(e){}};
 ws.onclose=()=>setTimeout(startWS,3000);ws.onerror=()=>{try{ws.close()}catch(e){}}}catch(e){}}
setInterval(()=>{if(dirty){dirty=false;applyTick();renderMarkets();tickDom()}else updLabel()},1000);
startWS();

/* ---- v1 / v2 switch ---- */
function setVer(v){S.ver=v;S.bot=null;try{localStorage.setItem('sv',v)}catch(e){}document.body.classList.toggle('v2',v=='v2');
 document.querySelectorAll('.only1').forEach(e=>e.style.display=v=='v1'?'':'none');document.querySelectorAll('.only2').forEach(e=>e.style.display=v=='v2'?'':'none');
 document.querySelectorAll('#vers button').forEach(b=>b.classList.toggle('on',b.dataset.v==v));
 document.querySelector('.logo').textContent=v=='v2'?'SUPERNOVA V2':'SUPERNOVA V1';
 if(S.D){renderBots();renderPerf();tickDom()}}
document.querySelectorAll('#vers button').forEach(b=>b.onclick=()=>{setVer(b.dataset.v);window.scrollTo({top:0,behavior:'smooth'})});
RULES['Trend Rider']='Daily bars. Holds each ETF whose 20-day average is above its 100-day average, equal weight. Picked on 2010-2019 data, checked on 2020-now: it lost to buy-and-hold SPY.';
RULES['Momentum Rotator']='Daily bars. Each month holds the 3 ETFs with the best 6-month return (if positive). Picked on 2010-2019, checked on 2020-now: lower return than SPY with smaller drops.';
RULES['Dip Catcher']='Daily bars. Buys an ETF after a 2-day RSI under 10 while above its 200-day average, sells above 70. Picked on 2010-2019, checked on 2020-now: barely positive.';
setVer(S.ver);

document.addEventListener('DOMContentLoaded',()=>{const d=document.getElementById('perfd');if(d)d.addEventListener('toggle',()=>{if(d.open&&S.D)renderPerf()})});
