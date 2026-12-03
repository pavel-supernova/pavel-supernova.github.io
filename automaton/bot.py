#!/usr/bin/env python3
"""Automaton-style paper trading agent. Paper account only (paper-api.alpaca.markets)."""
import json, os, sys, time, base64, glob, urllib.request, urllib.parse
from datetime import datetime, timezone

PAPER = "https://paper-api.alpaca.markets"
DATA = "https://data.alpaca.markets"
REPO = "pavel-supernova/pavel-supernova.github.io"
DIR = "automaton"
START = 500.0
CYCLE_COST = 0.10      # per think cycle (pretend inference cost)
SERVER_HR = 0.50       # per hour (pretend server cost)
SYMS = ["IWM", "GLD", "SMH", "EEM"]
MAX_POS, POS_FRAC, STOP, TAKE, COOLDOWN_S = 3, 0.25, 0.02, 0.04, 3600
TIERS = [(250, "normal"), (100, "low_compute"), (25, "critical"), (0.0000001, "critical_final")]

def vf(name, key):
    ds = glob.glob(os.path.expanduser("~/.vault/%s-*/%s" % (name, key)))
    return open(ds[0]).read().strip()
AK, AS = vf("alpaca-paper-api", "username"), vf("alpaca-paper-api", "password")
GH = vf("github-publish-token-supernova", "password")

def http(method, url, headers=None, body=None):
    req = urllib.request.Request(url, method=method, headers=headers or {}, data=json.dumps(body).encode() if body is not None else None)
    try:
        with urllib.request.urlopen(req, timeout=30) as r:
            t = r.read(); return json.loads(t) if t else {}
    except urllib.error.HTTPError as e:
        return {"_error": e.code, "_body": e.read().decode()[:300]}
AH = {"APCA-API-KEY-ID": AK, "APCA-API-SECRET-KEY": AS}
GHH = {"Authorization": "token " + GH, "Accept": "application/vnd.github+json"}

def gh_get(path):
    return http("GET", "https://api.github.com/repos/%s/contents/%s" % (REPO, path), GHH)
def gh_put(path, content, msg):
    cur = gh_get(path); b = {"message": msg, "content": base64.b64encode(content.encode()).decode()}
    if "sha" in cur: b["sha"] = cur["sha"]
    return http("PUT", "https://api.github.com/repos/%s/contents/%s" % (REPO, path), GHH, b)

def now(): return datetime.now(timezone.utc)
def iso(d): return d.strftime("%Y-%m-%dT%H:%M:%SZ")

def load_state():
    g = gh_get(DIR + "/state.json")
    if "content" in g:
        return json.loads(base64.b64decode(g["content"]).decode())
    t = iso(now())
    return {"born": t, "last_cycle": t, "start": START, "cycles": 0, "costs": 0.0, "realized": 0.0,
            "positions": {}, "trades": [], "thoughts": [], "curve": [], "status": "alive", "cooldown": {},
            "genesis": "Earn your existence. Trade paper ETFs (IWM, GLD, SMH, EEM) on trend. Every cycle and server-hour costs money. At $0 you die."}

def bars(sym):
    q = urllib.parse.urlencode({"symbols": sym, "timeframe": "1Hour", "limit": 1000, "feed": "iex", "adjustment": "raw",
        "start": iso(datetime.fromtimestamp(time.time() - 14*86400, timezone.utc))})
    r = http("GET", DATA + "/v2/stocks/bars?" + q, AH)
    return [b["c"] for b in r.get("bars", {}).get(sym, [])][-80:]
def sma(a, n): return sum(a[-n:]) / n

def main():
    S = load_state()
    if S["status"] == "dead":
        print("dead"); return
    t = now(); last = datetime.strptime(S["last_cycle"], "%Y-%m-%dT%H:%M:%SZ").replace(tzinfo=timezone.utc)
    hrs = max(0.0, (t - last).total_seconds() / 3600)
    cost = CYCLE_COST + SERVER_HR * hrs
    S["costs"] += cost; S["cycles"] += 1; S["last_cycle"] = iso(t)
    clock = http("GET", PAPER + "/v2/clock", AH); is_open = clock.get("is_open", False)
    px = {}; sig = {}
    for s in SYMS:
        c = bars(s)
        if len(c) >= 50:
            px[s] = c[-1]; sig[s] = (c[-1], sma(c, 20), sma(c, 50))
    # mark to market
    unreal = sum((px.get(s, p["entry"]) - p["entry"]) * p["qty"] for s, p in S["positions"].items())
    equity = S["start"] + S["realized"] + unreal - S["costs"]
    tier = next((n for lim, n in TIERS if equity > lim), "dead")
    if equity <= 0: tier = "dead"
    thoughts = []
    def sell(s, why):
        p = S["positions"][s]
        o = http("POST", PAPER + "/v2/orders", AH, {"symbol": s, "qty": str(p["qty"]), "side": "sell", "type": "market", "time_in_force": "day", "client_order_id": "auto-s-%s-%d" % (s, time.time())})
        if "_error" in o: thoughts.append("sell %s failed: %s" % (s, o["_body"][:80])); return
        time.sleep(2); o = http("GET", PAPER + "/v2/orders/" + o["id"], AH)
        fp = float(o.get("filled_avg_price") or px.get(s, p["entry"]))
        pl = (fp - p["entry"]) * p["qty"]; S["realized"] += pl
        S["trades"].append({"t": iso(now()), "side": "SELL", "sym": s, "qty": p["qty"], "px": fp, "pl": round(pl, 2), "why": why})
        del S["positions"][s]; S["cooldown"][s] = time.time() + COOLDOWN_S
        thoughts.append("SELL %s @ %.2f (%s) P/L %+.2f" % (s, fp, why, pl))
    if tier == "dead":
        thoughts.append("Balance hit zero. Liquidating and shutting down.")
        if is_open:
            for s in list(S["positions"]): sell(s, "death liquidation")
        S["status"] = "dead"
    elif not is_open:
        thoughts.append("Market closed. Burning about $%.2f/hr (server $%.2f + think cycles $%.2f). Waiting." % (SERVER_HR + CYCLE_COST * 12, SERVER_HR, CYCLE_COST * 12))
    else:
        for s in list(S["positions"]):
            if s not in sig: continue
            c, m20, m50 = sig[s]; e = S["positions"][s]["entry"]; r = c / e - 1
            if r <= -STOP: sell(s, "stop %.1f%%" % (r * 100))
            elif r >= TAKE: sell(s, "take profit %.1f%%" % (r * 100))
            elif c < m20: sell(s, "trend broke")
            elif tier == "critical": sell(s, "critical: preserving cash")
        if tier in ("normal", "low_compute"):
            frac = POS_FRAC if tier == "normal" else POS_FRAC / 2
            for s, (c, m20, m50) in sig.items():
                if s in S["positions"] or len(S["positions"]) >= MAX_POS: continue
                if S["cooldown"].get(s, 0) > time.time(): continue
                if c > m20 > m50:
                    invested = sum(p["qty"] * p["entry"] for p in S["positions"].values())
                    budget = min(equity * frac, equity - invested)
                    qty = int(budget / c * 10000) / 10000.0  # fractional shares
                    if qty * c < 10: thoughts.append("%s signal but budget too small" % s); continue
                    o = http("POST", PAPER + "/v2/orders", AH, {"symbol": s, "qty": str(qty), "side": "buy", "type": "market", "time_in_force": "day", "client_order_id": "auto-b-%s-%d" % (s, time.time())})
                    if "_error" in o: thoughts.append("buy %s failed: %s" % (s, o["_body"][:80])); continue
                    time.sleep(2); o = http("GET", PAPER + "/v2/orders/" + o["id"], AH)
                    fp = float(o.get("filled_avg_price") or c)
                    S["positions"][s] = {"qty": qty, "entry": fp, "t": iso(now())}
                    S["trades"].append({"t": iso(now()), "side": "BUY", "sym": s, "qty": qty, "px": fp, "why": "uptrend: price>SMA20>SMA50"})
                    thoughts.append("BUY %.4f %s @ %.2f (uptrend)" % (qty, s, fp))
        if not thoughts:
            thoughts.append("Checked %d symbols, no entry or exit. Holding %d positions." % (len(sig), len(S["positions"])))
    unreal = sum((px.get(s, p["entry"]) - p["entry"]) * p["qty"] for s, p in S["positions"].items())
    equity = S["start"] + S["realized"] + unreal - S["costs"]
    burn = CYCLE_COST * 12 + SERVER_HR
    S.update({"equity": round(equity, 2), "tier": tier if S["status"] != "dead" else "dead", "unrealized": round(unreal, 2),
              "burn_per_hr": round(burn, 2), "hours_left_at_burn": round(max(equity, 0) / burn, 1), "market_open": is_open,
              "prices": px, "updated": iso(t), "costs": round(S["costs"], 4), "realized": round(S["realized"], 2)})
    for tr in S["trades"]:
        if tr["sym"] == "GLD" and tr["side"] == "BUY" and "stale" not in tr["why"] and tr["t"] < "2026-12-03T14:35:00Z":
            tr["why"] = "entry made on stale price bars (bug, fixed); not clean strategy evidence"
    S["thoughts"] = ([{"t": iso(t), "text": " | ".join(thoughts), "cost": round(cost, 3)}] + S["thoughts"])[:60]
    S["trades"] = S["trades"][-200:]
    S["curve"] = (S["curve"] + [[iso(t), round(equity, 2)]])[-1500:]
    gh_put(DIR + "/state.json", json.dumps(S), "automaton cycle %d" % S["cycles"])
    print(json.dumps({"equity": S["equity"], "tier": S["tier"], "open": is_open, "thoughts": thoughts, "cycles": S["cycles"]}))
main()
