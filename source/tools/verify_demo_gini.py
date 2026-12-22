"""Recompute every candidate split from the demonstrations from the raw points and check
counts, weighted Gini and the choice of the best candidate. Run:
node source/tools/verify_demo_gini.js | python3 source/tools/verify_demo_gini.py"""
import json, sys
d = json.load(sys.stdin); X = d["data"]
def gini(c):
    n = sum(c); return 0.0 if n == 0 else 1 - sum((v / n) ** 2 for v in c)
bad = 0
for c in d["cands"]:
    L = [0, 0]; R = [0, 0]
    for i in c["idx"]:                       # idx holds bootstrap duplicates, so repeats count each time
        (L if X[i][c["f"]] <= c["t"] else R)[X[i][2]] += 1
    n = sum(L) + sum(R)
    wg = sum(L) / n * gini(L) + sum(R) / n * gini(R)
    ok = L == c["cl"] and R == c["cr"] and abs(wg - c["wg"]) < 1e-12 and sum(L) > 0 and sum(R) > 0
    ok = ok and (not c["isBest"] or abs(wg - c["nodeBest"]) < 1e-12) and wg >= c["nodeBest"] - 1e-12
    bad += not ok
print(f"{len(d['cands'])} candidate splits checked, {bad} mismatches")
sys.exit(1 if bad else 0)
