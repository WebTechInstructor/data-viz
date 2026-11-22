"""Builds the aggregate JSON embedded in the AIID risk-composition prototype.

Usage:  python prep.py [workbook.xlsx] [data.json]

Checks: every classified incident has one domain and one subdomain; subdomains sum
to their domain each year; domains sum to the yearly classified total;
totals are 1,234 classified and 55 unclassified (2018-2025).
"""
import sys, json
import pandas as pd

SRC = sys.argv[1] if len(sys.argv) > 1 else "AIID_2018-2025_visualization_ready_with_samples.xlsx"
OUT = sys.argv[2] if len(sys.argv) > 2 else "data.json"

d = pd.read_excel(SRC, "Incidents_2018_2025")
YRS = list(range(2018, 2026))
c = d[d.mit_classified == True]
u = d[d.mit_classified != True]

# key, source name, display name, short label (order = stacking order, baseline first)
DOM = [("mal", "Malicious Actors & Misuse", "Malicious actors & misuse", "Malicious actors"),
       ("mis", "Misinformation", "Misinformation", "Misinformation"),
       ("hci", "Human-Computer Interaction", "Human–computer interaction", "Human–computer"),
       ("soc", "Socioeconomic & Environmental Harms", "Socioeconomic & environmental harms", "Socioeconomic"),
       ("pri", "Privacy & Security", "Privacy & security", "Privacy & security"),
       ("dis", "Discrimination and Toxicity", "Discrimination & toxicity", "Discrimination"),
       ("saf", "AI system safety, failures, and limitations", "AI system safety, failures & limitations", "AI system safety")]
SHORT = {"Compromise of privacy by obtaining, leaking or correctly inferring sensitive information": "Compromise of privacy",
         "Pollution of information ecosystem and loss of consensus reality": "Pollution of information ecosystem",
         "Cyberattacks, weapon development or use, and mass harm": "Cyberattacks, weapons & mass harm",
         "Disinformation, surveillance, and influence at scale": "Disinformation, surveillance & influence at scale",
         "Power centralization and unfair distribution of benefits": "Power centralization & unfair distribution",
         "Increased inequality and decline in employment quality": "Inequality & decline in job quality",
         "Economic and cultural devaluation of human effort": "Devaluation of human effort",
         "Fraud, scams, and targeted manipulation": "Fraud, scams & targeted manipulation",
         "Unfair discrimination and misrepresentation": "Unfair discrimination & misrepresentation",
         "AI system security vulnerabilities and attacks": "AI system security vulnerabilities & attacks"}

assert c.risk_domain.notna().all() and c.risk_subdomain.notna().all(), "unclassified rows leaked in"
assert c.incident_id.is_unique, "duplicate incidents (multi-label rows?)"

totals = [int((c.year == y).sum()) for y in YRS]
unc = [int((u.year == y).sum()) for y in YRS]
out = {"years": YRS, "totals": totals, "unclassified": unc, "domains": [], "evidence": {}}

for key, raw, name, short in DOM:
    g = c[c.risk_domain == raw]
    assert len(g) > 0, raw
    subs = []
    for s, gs in g.groupby("risk_subdomain"):
        sid = f"{key}-{len(subs)}"
        subs.append({"id": sid, "name": SHORT.get(s, s), "full": s,
                     "counts": [int((gs.year == y).sum()) for y in YRS]})
        top = gs.sort_values(["report_count", "year"], ascending=[False, False]).head(5)
        out["evidence"][sid] = [{"id": int(r.incident_id), "year": int(r.year), "title": str(r.title),
                                 "reports": int(r.report_count)} for r in top.itertuples()]
    dc = [int((g.year == y).sum()) for y in YRS]
    assert [sum(s["counts"][i] for s in subs) for i in range(8)] == dc, f"subdomains != domain for {raw}"
    out["domains"].append({"key": key, "name": name, "short": short, "subs": subs,
                           "intent": {k: int(v) for k, v in g.intent.value_counts().items()}})

assert [sum(sum(s["counts"][i] for s in dm["subs"]) for dm in out["domains"]) for i in range(8)] == totals
assert sum(totals) == 1234 and sum(unc) == 55, (sum(totals), sum(unc))

with open(OUT, "w", encoding="utf-8") as f:
    json.dump(out, f, ensure_ascii=False, separators=(",", ":"))
print("classified per year:", totals, "| unclassified:", unc, "| subdomains:", sum(len(dm["subs"]) for dm in out["domains"]))
