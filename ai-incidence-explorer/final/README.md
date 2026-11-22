# How the mix of documented AI incidents changed, 2018–2025

IFSC 54503 Final Project · Oluwakemi T. Olayinka & Thomas Wallace · December 2026

## Problem

Between 2018 and 2025, several AI risk domains lost most of their share of documented incidents even though their incident counts held steady or rose. Percentages alone suggest those risks faded; counts alone hide how sharply the mix changed. This visualization shows share and count together and lets users trace which subdomains drove the shift.

## Run it

1. Open `aiid-risk-composition.html` in a current browser (double-click works; no server needed).
2. No internet connection is required. D3 7.8.5 and all data are embedded in the file. The IBM Plex Sans web font loads if online; otherwise system fonts are used.

Tested in Chromium at 1440 px and 390 px widths, light and dark mode.

## How to use it

| Step | Where | What you see |
|---|---|---|
| 1. Pick a risk domain | Domain buttons (top bar) | Every view updates to that domain |
| 2. Compare share with count | **Overview** | 100% stacked share area (selected domain on the baseline), total incidents per year, selected domain's count per year, readout card with a plain-language verdict |
| 3. Check the size of each shift | **Summary** | Dumbbell chart of share in two periods with 95% Wilson bands; change the periods here |
| 4. Find the drivers | **Explain** | Subdomain contributions in percentage points on one fixed scale, counts, flags, sparklines, most-reported incidents |
| 5. Check the method | **Verify** | Coverage and method notes |

Periods are two-year windows (2018–19, 2020–21, 2022–23, 2024–25). Default: 2018–19 vs 2024–25.

## Files

| Path | Contents |
|---|---|
| `aiid-risk-composition.html` | The visualization (single self-contained file) |
| `README.md` | This file |
| `DATA_NOTES.md` | Definitions, rules, verified figures, limitations |
| `pipeline/prep.py` | Builds the aggregate data from the workbook, with validation checks |
| `pipeline/data.json` | Output of `prep.py`; identical to the data embedded in the HTML |
| `data/AIID_2018-2025_visualization_ready_with_samples.xlsx` | Visualization-ready workbook (1,289 incidents, data dictionary, QA summary, samples) |

## Data pipeline

```
AIID snapshot (2026-09-07, 1,663 records)
  → coverage audit: MIT AI Risk taxonomy covers ~90%; CSETv1 and GMF too sparse to use
  → window 2018–2025 (2026 incomplete): 1,289 incidents
  → split: 1,234 MIT-classified / 55 unclassified (39 in 2025)
  → workbook (one row per incident)
  → prep.py: yearly counts by domain and subdomain, intent, top-5 incidents per subdomain
  → data.json → embedded in the HTML as `const DATA`
```

`prep.py` stops with an error if any check fails:

| Check | Why it is necessary |
|---|---|
| Every classified incident has one domain and one subdomain | Shares must sum to 100% and subdomain changes must add to the domain change |
| Incident IDs are unique | Catches duplicated or multi-label rows |
| Subdomains sum to their domain every year | Guarantees additive contributions in the Explain view |
| Domains sum to the classified total every year | Guarantees the shares are a true part-of-whole |
| Totals are 1,234 classified and 55 unclassified | Locks the denominators used in every figure |

### Regenerate the data

```bash
pip install pandas openpyxl
cd pipeline
python prep.py ../data/AIID_2018-2025_visualization_ready_with_samples.xlsx data.json
```

Then replace the single line beginning `const DATA =` in the HTML with `const DATA = ` + the contents of `data.json` + `;`. The current HTML was checked against a fresh `prep.py` run: the embedded data is identical.

## Implementation

- D3 7.8.5 for scales, stacking and transitions; hand-built SVG for every mark; vanilla JavaScript.
- One shared selection state (`domain`, `periods`, `subdomain`, `year`) drives all linked views.
- Shares for periods are pooled (summed counts ÷ summed totals); intervals are 95% Wilson score intervals.
- Light and dark mode via CSS custom properties; layout adapts from phone to desktop.

## Accessibility

| Feature | Detail |
|---|---|
| Keyboard | Domain buttons form a radio group (arrow keys, Home, End). Subdomain rows are buttons; focus stays on the row after selection. Year slider, period selects and data tables are keyboard reachable. |
| Screen-reader output | Every chart has a text label; changes to domain, period and subdomain are announced in a live region; rows and readout values have spoken labels ("down 25.9 percentage points", "30 to 55 incidents"). |
| Not color-dependent | Every value is printed as text; flags use words plus ▲/▼. |
| Data tables | Each view has an equivalent table with caption and header scopes. |
| Motion and display | Respects reduced-motion, dark-mode and forced-colors (high-contrast) settings. |
| Contrast | All text ≥ 5.1:1 in both modes; chart marks ≥ 3:1. |

**Audit:** axe-core 4.14.1 (WCAG 2.2 AA + best practice): 0 violations in light mode, dark mode and at 390 px. Keyboard paths tested by script. Not tested with a screen reader.

## Limitations

- Usability round 1 (n = 7) measured perceived clarity, not comprehension; no second round.
- Counts are documented incidents, not real-world prevalence; growth can reflect more reporting or cataloguing.
- 2018–19 has only 89 classified incidents, so early shares are uncertain (wide bands).
- Unclassified incidents concentrate in 2025 (39 of 55); the readout shows the resulting share range.

## Credits

Data: AI Incident Database (incidentdatabase.ai), classified with the MIT AI Risk Repository taxonomy. Library: D3.js 7.8.5 (ISC License).
