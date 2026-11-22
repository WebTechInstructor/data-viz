# Data notes

## Definitions

| Term | Definition |
|---|---|
| Incident | One AIID incident record dated 2018–2025 |
| Classified | Has an MIT AI Risk domain and subdomain (1,234). Unclassified incidents (55) appear in yearly totals only |
| Share | Domain or subdomain count ÷ classified incidents in the same year or period |
| Period | Two calendar years pooled: summed counts ÷ summed totals (not an average of yearly shares) |
| pp | Percentage points: later-period share minus earlier-period share, computed from unrounded shares |
| 95% band | Wilson score interval for a period share |

Because pp changes use unrounded shares, they can differ by 0.1 from subtracting the rounded percentages. Example: Misinformation 2.2% → 16.7% is **+14.4 pp** (2/89 = 2.25%, 117/702 = 16.67%).

## Display rules

| Rule | Value | Reason |
|---|---|---|
| Verdict "count held steady since 2020" | Earlier period 2018–19, and later-period count within ±15% of the 2020–21 count | The small 2018–19 base makes endpoint growth misleading (decision D26) |
| Verdict "count held steady" (any periods) | Count changes ≤ ±15% and earlier count ≥ 20 | Avoids calling a one-incident change a rise (D30) |
| Flag "▼ count fell" | Subdomain count lower in the later period | Shows a decline hidden inside a domain total |
| Flag "▲ count rose, share fell" | Count grows ≥ 1.5× while share falls | Shows the count/share mismatch at subdomain level (D27, D29) |
| Grey (minor) rows | Fewer than 10 incidents in 2018–2025 | Too few to interpret; shown for completeness |
| Most-reported incidents | Top 5 per subdomain by report count, ties broken by newer year | Concrete evidence behind each subdomain |
| Unclassified range | 2025 share recomputed with none or all 39 unclassified incidents assigned to the domain | Bounds the effect of missing classifications |

## Verified figures (2018–19, n = 89 vs 2024–25, n = 702)

| Domain | Share | Change | Count |
|---|---|---|---|
| Malicious actors & misuse | 6.7% → 55.8% | +49.1 pp | 6 → 392 |
| Misinformation | 2.2% → 16.7% | +14.4 pp | 2 → 117 |
| Human–computer interaction | 2.2% → 3.1% | +0.9 pp | 2 → 22 |
| Socioeconomic & environmental harms | 2.2% → 0.9% | −1.4 pp | 2 → 6 |
| Privacy & security | 12.4% → 5.8% | −6.5 pp | 11 → 41 |
| Discrimination & toxicity | 33.7% → 7.8% | −25.9 pp | 30 → 55 |
| AI system safety, failures & limitations | 40.4% → 9.8% | −30.6 pp | 36 → 69 |

Classified incidents per year 2018–2025: 45, 44, 90, 79, 105, 169, 292, 410 (about 9×). Unclassified: 1, 0, 1, 1, 1, 5, 7, 39.

| Finding | Figures |
|---|---|
| AI system safety count is flat, not rising | 22, 14, 31, 37, 32, 27, 32, 37 per year; 68 (2020–21) vs 69 (2024–25) |
| Fraud drives the Malicious shift | Fraud, scams & targeted manipulation: 4 → 293, +37.2 of +49.1 pp |
| Reversal inside Discrimination | Unfair discrimination 17 → 10; Exposure to toxic content 7 → 38 |
| Intent mirrors domain | Malicious 96% intentional; AI system safety 92% unintentional |

Note: the workbook's QA_Summary sheet lists yearly totals including unclassified incidents (for example, 46 in 2018 = 45 classified + 1 unclassified).

## Limitations

- Documented incidents are not prevalence; coverage depends on media reporting and AIID cataloguing.
- Early-period shares rest on 89 incidents.
- 39 of 55 unclassified incidents are from 2025.
- Each incident carries one MIT label; incidents spanning several risks are represented by their assigned domain only.
