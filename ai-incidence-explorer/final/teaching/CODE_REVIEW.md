# Code review guide: AIID risk composition (teaching edition)

A complete, working data visualization split into readable, commented files. It behaves identically to the single-file version submitted for IFSC 54503; that was verified by comparing rendered text, SVG output and accessibility attributes across 8 interaction states at desktop and phone widths.

## Run it

Double-click `index.html`. No server, build step or internet connection needed.

## Files

| File | Lines | Role |
|---|---|---|
| `index.html` | ~220 | Structure: landmarks, headings, figures, form controls, live region |
| `css/styles.css` | ~840 | Presentation: design tokens, light/dark themes, layout, accessibility media queries |
| `js/app.js` | ~1,340 | Behavior: state, statistics, D3 charts, interaction, screen-reader output |
| `js/data.js` | generated | Output of `pipeline/prep.py` (`data.json`) wrapped as `const DATA = …;` so it loads from disk |
| `js/vendor/d3-7.8.5.min.js` | vendor | D3 library (ISC License), local copy |
| `pipeline/prep.py` | ~70 | Python: workbook → aggregates, with validation checks |

## Suggested review path (about 60 minutes)

| Step | Where | Discussion focus |
|---|---|---|
| 1 | `index.html` top comment | Separation of concerns; why classic scripts instead of ES modules here |
| 2 | `styles.css` §1 | Design tokens; how dark mode changes no rule except the tokens |
| 3 | `app.js` header, §1 | The single `state` object; "render from state" architecture |
| 4 | `app.js` §2 | Pooled shares; Wilson vs Wald intervals; why pp uses unrounded values |
| 5 | `app.js` §4 | WAI-ARIA radio group with roving tabindex |
| 6 | `app.js` §5 | D3 scales, `d3.stack`, keyed data joins; moving the selection to the baseline |
| 7 | `app.js` §9 | Turning numbers into a plain-language verdict; guarding against an endpoint effect |
| 8 | `app.js` §11 | Fixed scale across selections; additive contributions; focus restoration after `innerHTML` |
| 9 | `app.js` §13, `index.html` live region | Announcing changes to screen-reader users |
| 10 | `pipeline/prep.py` | Validation as code: assertions that make bad data fail loudly |

Search `app.js` for **A11Y** to find every accessibility decision, and **SECURITY** for output escaping.

## Questions for students

1. `renderAll()` redraws every view on each change. When would this approach stop being acceptable, and what would you change?
2. The Explain rows are rebuilt with `innerHTML`, while the charts use D3 data joins. Compare the two approaches for performance, animation and focus management.
3. Why is the selected domain moved to the bottom of the stacked area chart? What perceptual principle supports it?
4. Find three places where the same information is given visually and in text for assistive technology. Are the two versions equivalent?
5. The verdict uses a ±15% threshold for "held steady." How would you justify or test that threshold?
6. `DATA` is a global constant shared between two script files. What are the risks, and how would ES modules change this if the page were served over HTTP?
7. The page has no automated tests. Which three functions would you test first, and why?

## Known trade-offs (left in on purpose for discussion)

- Some SVG is built as strings (`barSvg`, `sparkSvg`, `renderDetail`) instead of with D3, for speed and brevity.
- `renderAll()` favors simplicity over minimal updates; the data has 7 domains and 8 years.
- Magic numbers for layout (margins, row heights) are local to each chart rather than centralized.

## Accessibility audit

axe-core 4.14.1 (WCAG 2.2 AA + best practice): 0 violations in light mode, dark mode and at 390 px width. Keyboard paths tested by script. Not tested with a screen reader.
