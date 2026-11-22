/**
 * app.js — How the mix of documented AI incidents changed, 2018–2025
 * IFSC 54503 · Olayinka & Wallace · December 2026 · Teaching edition
 *
 * WHAT THIS FILE DOES
 *   Reads the pre-computed DATA object (js/data.js), keeps one shared selection
 *   state, and draws five linked views with D3 + hand-built SVG:
 *     1. Domain selector   (radio group in the sticky bar)
 *     2. Overview          (100% stacked share area, total bars, selected-domain bars, readout card)
 *     3. Summary           (dumbbell chart with 95% Wilson bands)
 *     4. Explain           (subdomain contribution bars + detail panel)
 *     5. Verify            (coverage notes) and accessible data tables
 *
 * ARCHITECTURE IN ONE SENTENCE
 *   Every user action changes `state`, then calls render functions that redraw
 *   from `state` + DATA. Views never talk to each other directly; they all read
 *   the same state. This is the "single source of truth" pattern that frameworks
 *   like React formalize, done here by hand.
 *
 * READING ORDER FOR A CODE REVIEW
 *   §1 Setup and state → §2 Math helpers → §3 Shared chart plumbing →
 *   §4 Domain selector → §5–7 Overview charts → §8 Year inspection →
 *   §9 Readout card → §10 Dumbbell → §11 Explain → §12 Tables →
 *   §13 Orchestration (event wiring and start-up)
 *
 * CONVENTIONS
 *   - Shares are fractions 0–1 internally; formatted only at display time.
 *   - Period indexes: 0 = 2018, so period [0,1] is 2018–19 and [6,7] is 2024–25.
 *   - Colors are CSS custom properties (var(--c-mal) …), so light/dark mode and
 *     high-contrast mode work without touching JavaScript.
 *   - Anything a screen reader hears is written deliberately (aria-label,
 *     .sr-only text, the live region). Search for "A11Y" to find those spots.
 */

/*
 * The whole app is wrapped in an IIFE (Immediately Invoked Function Expression).
 * It runs once and keeps every variable private, so nothing leaks into the
 * global scope except what we read from it: DATA (js/data.js) and d3 (vendor).
 * "use strict" turns silent mistakes (e.g., assigning to an undeclared
 * variable) into errors.
 */
(function () {
  "use strict";
  /* ═══════════════════════════════════════════════════════════════════
     §1  SETUP AND STATE
     ═══════════════════════════════════════════════════════════════════ */

  // Short aliases for the arrays we use everywhere (all have 8 entries, 2018–2025).
  // TOT = classified incidents per year (the denominator for every share).
  // UNC = unclassified incidents per year (shown in totals, never in shares).
  const YRS = DATA.years,
    TOT = DATA.totals,
    UNC = DATA.unclassified;
  const DOMS = DATA.domains;
  // Lookup table: BY.mal → the Malicious actors domain object. O(1) access by key.
  const BY = Object.fromEntries(DOMS.map((d) => [d.key, d]));
  // Fixed domain order (also the keyboard order of the selector).
  const BASE = DOMS.map((d) => d.key);
  // Derive each domain's yearly count by summing its subdomains. Because every
  // incident has exactly one subdomain (checked in prep.py), this sum is exact.
  DOMS.forEach((d) => {
    d.counts = YRS.map((_, i) => d.subs.reduce((s, x) => s + x.counts[i], 0));
  });
  // Transition length in ms. Set to 0 everywhere when the user prefers reduced motion.
  const DUR = 400;
  // THE single source of truth. Every view is drawn from these fields.
  //   dom      selected domain key ("mal", "saf", …)
  //   early    index of the first year of the earlier period (0 → 2018–19)
  //   late     index of the first year of the later period  (6 → 2024–25)
  //   sub      selected subdomain id in the Explain view
  //   year     year marked by the "Inspect a year" rule
  //   yearUsed false until the user moves the slider or hovers a chart,
  //            so the rule is not drawn through the bars on first load
  const state = { dom: "mal", early: 0, late: 6, sub: null, year: 2025, yearUsed: false };
  // A11Y: honor the operating-system "reduce motion" setting. Read once at start-up;
  // every transition below uses `reduce ? 0 : DUR`.
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  /* ═══════════════════════════════════════════════════════════════════
     §2  SMALL HELPERS AND STATISTICS
     ═══════════════════════════════════════════════════════════════════ */

  // Color for a domain key. Returns a CSS variable, not a hex value, so the
  // stylesheet decides the actual color for light, dark and high-contrast modes.
  const col = (k) => `var(--c-${k})`;
  // Sum array values at the given indexes: sum(TOT, [0, 1]) → incidents in 2018–19.
  const sum = (a, idx) => idx.reduce((s, i) => s + a[i], 0);
  // Year indexes of the earlier and later comparison periods (always two years each).
  const eIdx = () => [state.early, state.early + 1];
  const lIdx = () => [state.late, state.late + 1];
  // Is this year inside either compared period? Used to bold axis labels.
  const inCmp = (yr) => [...eIdx(), ...lIdx()].includes(YRS.indexOf(yr));
  // [0, 1] → "2018–19"
  const pLabel = (idx) => `${YRS[idx[0]]}–${String(YRS[idx[1]]).slice(2)}`;
  // Number of classified incidents in a period (the denominator n).
  const nOf = (idx) => sum(TOT, idx);
  // Formatting: 0.404 → "40.4%".
  const pct = (x) => (x * 100).toFixed(1) + "%";
  // Typography: swap the hyphen-minus for a true minus sign (−) in displayed numbers.
  const minus = (s) => s.replace("-", "−");
  // A11Y: screen readers say "pp" as "p p" and "→" as "right arrow".
  // ppSpoken() gives the spoken form ("down 25.9 percentage points").
  // ppH() and TO pair a visible version (aria-hidden) with a spoken version (.sr-only),
  // so sighted and non-sighted users get the same information in a natural form.
  const ppSpoken = (x) =>
    `${x >= 0 ? "up" : "down"} ${Math.abs(x * 100).toFixed(1)} percentage points`;
  const ppH = (x) =>
    `<span aria-hidden="true">${pp(x)}</span><span class="sr-only">${ppSpoken(x)}</span>`;
  const TO = `<span aria-hidden="true"> → </span><span class="sr-only"> to </span>`;
  // Change in share, in percentage points: 0.491 → "+49.1 pp".
  // Note: computed from UNROUNDED shares, so it can differ by 0.1 from subtracting
  // two rounded percentages (Misinformation: 16.7 − 2.2 = 14.5, but the true change is 14.4).
  const pp = (x) => minus((x >= 0 ? "+" : "") + (x * 100).toFixed(1)) + " pp";
  /**
   * 95% Wilson score interval for a proportion k/n.
   * Why Wilson and not the textbook p ± 1.96·√(p(1−p)/n)? The textbook ("Wald")
   * interval breaks down for small n or for p near 0 — exactly our 2018–19 case
   * (n = 89, some domains with 2 incidents). Wald can even go below 0%.
   * Wilson stays inside [0, 1] and is well-behaved for small samples.
   * @param {number} k  incidents in the domain
   * @param {number} n  incidents in the period
   * @returns {[number, number]} lower and upper bound as fractions
   */
  function wilson(k, n, z = 1.96) {
    const p = k / n,
      d = 1 + (z * z) / n,
      c = (p + (z * z) / (2 * n)) / d;
    const h = (z * Math.sqrt((p * (1 - p)) / n + (z * z) / (4 * n * n))) / d;
    return [Math.max(0, c - h), Math.min(1, c + h)];
  }
  /**
   * Compare a yearly count array across the two selected periods.
   * Periods are POOLED: share = (sum of counts) / (sum of totals), not the
   * average of two yearly shares. Pooling weights each incident equally.
   * @param {number[]} arr  8 yearly counts for a domain or subdomain
   * @returns {{ce, cl, se, sl, d, ne, nl}}  counts, shares, change d (fraction), and ns
   */
  function stats(arr) {
    const e = eIdx(),
      ne = nOf(e),
      nl = nOf(lIdx());
    const ce = sum(arr, e),
      cl = sum(arr, lIdx());
    return { ce, cl, se: ce / ne, sl: cl / nl, d: cl / nl - ce / ne, ne, nl };
  }
  // Shorthand for document.getElementById.
  const el = (id) => document.getElementById(id);
  // SECURITY: escape text before putting it inside innerHTML. Incident titles come
  // from an external database; never insert outside text as raw HTML.
  const esc = (s) =>
    String(s).replace(
      /[&<>"']/g,
      (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c],
    );

  /* ═══════════════════════════════════════════════════════════════════
     §3  SHARED CHART PLUMBING
     The three Overview charts share an x scale and margins so that the
     years line up vertically, letting the eye move from share to count.
     ═══════════════════════════════════════════════════════════════════ */

  /**
   * Measure the container and return width, a "narrow" flag and margins.
   * The right margin is wide on desktop to fit direct labels (domain names next
   * to the 2025 edge), which replaces a separate legend: the eye does not have
   * to travel back and forth between legend and data.
   */
  function geom(id) {
    const W = Math.max(el(id).clientWidth || 860, 340);
    const narrow = W < 600;
    return { W, narrow, m: { l: 44, r: narrow ? 118 : 196 } };
  }
  // Remember each chart's x scale so the year rule can be moved without a full redraw.
  const xs = {};
  /**
   * D3 scales map data values to pixels. scaleLinear([2018, 2025], [left, right])
   * returns a function: x(2018) → left pixel, x(2025) → right pixel.
   */
  function xScale(g) {
    return d3.scaleLinear([2018, 2025], [g.m.l + 14, g.W - g.m.r - 14]);
  }
  /**
   * Shade the two compared periods behind (or over) a chart.
   * Pre-attentive cue: a light gray column is noticed without effort, so the
   * user sees WHICH years the numbers in the readout and dumbbell refer to.
   * Uses D3's data join with a key (b.j) so the bands slide, not flicker,
   * when the periods change.
   */
  function periodBands(svg, x, top, bottom, onTop) {
    const P = layer(svg, onTop ? "periodsTop" : "periods").attr("pointer-events", "none");
    const step = x(2019) - x(2018);
    const pad = onTop ? 0 : Math.min(46, step * 0.62) / 2 + 3;
    const lo = x(2018) - pad,
      hi = x(2025) + pad;
    const bands = [eIdx(), lIdx()].map((idx, j) => {
      const a = Math.max(lo, x(YRS[idx[0]]) - step / 2),
        b = Math.min(hi, x(YRS[idx[1]]) + step / 2);
      return { j, x0: a, w: b - a };
    });
    P.selectAll("rect")
      .data(bands, (b) => b.j)
      .join((en) =>
        en
          .append("rect")
          .attr("x", (b) => b.x0)
          .attr("width", (b) => b.w),
      )
      .attr("y", top)
      .attr("height", bottom - top)
      .attr("fill", "var(--ink)")
      .attr("fill-opacity", onTop ? 0.08 : 0.06)
      .transition()
      .duration(reduce ? 0 : DUR)
      .attr("x", (b) => b.x0)
      .attr("width", (b) => b.w);
  }
  /**
   * Create (once) or reuse (on every redraw) the chart's <svg>.
   * `.data([0]).join("svg")` is the D3 idiom for "exactly one element":
   * first call appends it, later calls return the existing one.
   * A11Y: role="img" + aria-label gives the chart a text alternative.
   * The label is rebuilt on every render, so it always describes what is shown.
   */
  function setupSvg(id, H, label) {
    const g = geom(id);
    const svg = d3
      .select("#" + id)
      .selectAll("svg")
      .data([0])
      .join("svg")
      .attr("width", g.W)
      .attr("height", H)
      .attr("viewBox", `0 0 ${g.W} ${H}`)
      .attr("role", "img")
      .attr("aria-label", label);
    return { svg, g };
  }
  /**
   * Get or create a named <g> group inside an svg. Layers control drawing order
   * (SVG has no z-index: later elements paint on top of earlier ones).
   */
  function layer(svg, name) {
    return svg
      .selectAll("g." + name)
      .data([0])
      .join("g")
      .attr("class", name);
  }

  /* ═══════════════════════════════════════════════════════════════════
     §4  DOMAIN SELECTOR (WAI-ARIA radio group)
     ═══════════════════════════════════════════════════════════════════ */

  /**
   * Builds the pill buttons once, then updates their checked state.
   * A11Y pattern: "radio group with roving tabindex" (WAI-ARIA Authoring Practices).
   *   - The container has role="radiogroup"; each button has role="radio".
   *   - Only the checked button has tabIndex 0, so Tab enters the group once
   *     and leaves it on the next Tab (instead of stopping on all 7 buttons).
   *   - Arrow keys move the selection; Home/End jump to first/last.
   *   - aria-checked tells assistive tech which one is selected.
   * Color swatches are aria-hidden: the text label carries the meaning.
   */
  function renderKey() {
    const k = el("key");
    if (!k.children.length) {
      DOMS.forEach((d) => {
        const b = document.createElement("button");
        b.type = "button";
        b.setAttribute("role", "radio");
        b.dataset.k = d.key;
        b.innerHTML = `<span class="sw" style="background:${col(d.key)}" aria-hidden="true"></span>${esc(d.short)}`;
        b.addEventListener("click", () => select(d.key, true));
        k.appendChild(b);
      });
      // Keyboard handling. preventDefault() stops arrow keys from scrolling the page.
      k.addEventListener("keydown", (ev) => {
        const keys = ["ArrowRight", "ArrowDown", "ArrowLeft", "ArrowUp", "Home", "End"];
        if (!keys.includes(ev.key)) return;
        ev.preventDefault();
        let i = BASE.indexOf(state.dom);
        if (ev.key === "ArrowRight" || ev.key === "ArrowDown") i = (i + 1) % BASE.length;
        else if (ev.key === "ArrowLeft" || ev.key === "ArrowUp")
          i = (i - 1 + BASE.length) % BASE.length;
        else if (ev.key === "Home") i = 0;
        else i = BASE.length - 1;
        select(BASE[i], true);
        k.querySelector(`[data-k="${BASE[i]}"]`).focus();
      });
    }
    k.querySelectorAll("button").forEach((b) => {
      const on = b.dataset.k === state.dom;
      b.setAttribute("aria-checked", on);
      b.tabIndex = on ? 0 : -1;
    });
  }

  /* ═══════════════════════════════════════════════════════════════════
     §5  OVERVIEW: 100% STACKED SHARE AREA
     Shows the MIX. Every year sums to 100%, so a band can shrink only
     if another grows. That is exactly why share alone can mislead.
     ═══════════════════════════════════════════════════════════════════ */

  /**
   * Key design decision: the SELECTED domain is moved to the baseline (bottom).
   * In a stacked chart only the bottom band has a common, flat baseline, and
   * position on a common scale is the most accurate visual judgment people make
   * (Cleveland & McGill). Every other band floats on the ones below it, so its
   * size is hard to read. Moving the selection to the bottom makes the one band
   * the user cares about the readable one; the others are faded to 28% opacity.
   */
  function renderShare(animate) {
    const H = 330;
    const d = BY[state.dom];
    const { svg, g } = setupSvg(
      "share",
      H,
      `Stacked area chart of each risk domain's share of classified incidents, 2018 to 2025. ${d.name} is on the baseline: ${pct(d.counts[0] / TOT[0])} in 2018 and ${pct(d.counts[7] / TOT[7])} in 2025.`,
    );
    const m = { ...g.m, t: 34, b: 26 };
    const x = xScale(g);
    xs.share = x;
    const y = d3.scaleLinear([0, 1], [H - m.b, m.t]);
    // Stacking order: selected domain first (baseline), the rest in fixed order.
    const order = [state.dom, ...BASE.filter((k) => k !== state.dom)];
    // Reshape to one object per year: { year: 2018, mal: 0.13, saf: 0.49, … } (shares, not counts).
    const rows = YRS.map((yr, i) => {
      const o = { year: yr };
      DOMS.forEach((dm) => (o[dm.key] = dm.counts[i] / TOT[i]));
      return o;
    });
    // d3.stack() computes, for every year and domain, the lower and upper edge
    // [y0, y1] of that band. d3.area() then turns those edges into an SVG path.
    const series = d3.stack().keys(order)(rows);
    const area = d3
      .area()
      .x((p) => x(p.data.year))
      .y0((p) => y(p[0]))
      .y1((p) => y(p[1]));

    const grid = layer(svg, "grid");
    grid
      .selectAll("line")
      .data([0, 0.25, 0.5, 0.75, 1])
      .join("line")
      .attr("x1", x(2018))
      .attr("x2", x(2025))
      .attr("y1", (v) => y(v))
      .attr("y2", (v) => y(v))
      .attr("stroke", "var(--rule)");
    grid
      .selectAll("text.yt")
      .data([0, 0.25, 0.5, 0.75, 1])
      .join("text")
      .attr("class", "yt")
      .attr("x", m.l - 4)
      .attr("y", (v) => y(v) + 4)
      .attr("text-anchor", "end")
      .attr("font-size", 11)
      .attr("fill", "var(--muted)")
      .text((v) => v * 100 + "%");

    const areas = layer(svg, "areas");
    // Data join keyed by domain (s.key): when the order changes, each path keeps its
    // identity, so the transition morphs bands into their new positions.
    const paths = areas
      .selectAll("path")
      .data(series, (s) => s.key)
      .join("path")
      .attr("fill", (s) => col(s.key))
      .attr("fill-opacity", (s) => (s.key === state.dom ? 1 : 0.28))
      .attr("stroke", "var(--bg)")
      .attr("stroke-width", 1)
      .style("cursor", "pointer")
      .on("click", (ev, s) => select(s.key, true));
    paths.select("title").remove();
    paths.append("title").text((s) => BY[s.key].name);
    if (animate && !reduce) paths.transition().duration(DUR).attr("d", area);
    else paths.interrupt().attr("d", area);
    periodBands(svg, x, m.t - 4, H - m.b, true);

    // Annotation: a dashed line and bracket marking 2018–19 as a small base (89
    // incidents). Prevents a "visualization mirage": large early percentages that
    // rest on very few incidents.
    // small-base marker
    const anno = layer(svg, "anno");
    anno.selectAll("*").remove();
    const xb = (x(2019) + x(2020)) / 2;
    anno
      .append("line")
      .attr("x1", xb)
      .attr("x2", xb)
      .attr("y1", m.t - 4)
      .attr("y2", H - m.b)
      .attr("stroke", "var(--ink)")
      .attr("stroke-dasharray", "3 3")
      .attr("stroke-opacity", 0.55);
    anno
      .append("path")
      .attr("d", `M${x(2018)},${m.t - 10} V${m.t - 14} H${xb - 4} V${m.t - 10}`)
      .attr("fill", "none")
      .attr("stroke", "var(--muted)");
    anno
      .append("text")
      .attr("x", x(2018))
      .attr("y", m.t - 19)
      .attr("font-size", 11)
      .attr("fill", "var(--muted)")
      .text(`Small base: ${TOT[0] + TOT[1]} incidents`);

    // x axis
    layer(svg, "xax")
      .selectAll("text")
      .data(YRS)
      .join("text")
      .attr("x", (v) => x(v))
      .attr("y", H - 6)
      .attr("text-anchor", "middle")
      .attr("font-size", 11)
      .attr("fill", (v) => (inCmp(v) ? "var(--ink)" : "var(--muted)"))
      .attr("font-weight", (v) => (inCmp(v) ? 600 : 400))
      .text((v) => (g.narrow && v % 2 ? "" : v));

    // Direct labels at the 2025 edge, with a simple collision-avoidance pass:
    // sort labels by y, push each one down until it is `gap` px below the previous,
    // then shift the whole stack up if it runs past the bottom.
    // direct labels at the 2025 edge
    const lab = series
      .map((s) => {
        const p = s[7];
        return { k: s.key, y: y((p[0] + p[1]) / 2), v: p[1] - p[0] };
      })
      .sort((a, b) => a.y - b.y);
    const gap = 15;
    for (let i = 1; i < lab.length; i++)
      lab[i].ly = Math.max(lab[i].y, (lab[i - 1].ly ?? lab[i - 1].y) + gap);
    lab[0].ly = lab[0].y;
    for (let i = 1; i < lab.length; i++) lab[i].ly = Math.max(lab[i].y, lab[i - 1].ly + gap);
    const over = lab[lab.length - 1].ly - (H - m.b - 4);
    if (over > 0) {
      for (let i = lab.length - 1; i >= 0; i--) {
        lab[i].ly -= over;
        if (i && lab[i - 1].ly > lab[i].ly - gap) lab[i - 1].ly = lab[i].ly - gap;
      }
    }
    const lx = x(2025) + 14;
    const L = layer(svg, "labels");
    L.selectAll("*").remove();
    lab.forEach((l) => {
      const on = l.k === state.dom;
      L.append("line")
        .attr("x1", x(2025) + 2)
        .attr("x2", lx - 3)
        .attr("y1", l.y)
        .attr("y2", l.ly)
        .attr("stroke", "var(--rule)");
      L.append("text")
        .attr("x", lx)
        .attr("y", l.ly + 4)
        .attr("font-size", 12)
        .attr("font-weight", on ? 600 : 400)
        .attr("fill", on ? "var(--ink)" : "var(--ink2)")
        .text(`${g.narrow ? "" : BY[l.k].short + " "}${(l.v * 100).toFixed(0)}%`)
        .style("cursor", "pointer")
        .on("click", () => select(l.k, true));
      if (g.narrow)
        L.append("rect")
          .attr("x", lx + 30)
          .attr("y", l.ly - 5)
          .attr("width", 10)
          .attr("height", 10)
          .attr("rx", 2)
          .attr("fill", col(l.k));
    });
    hoverLayer(svg, x, m.t, H - m.b);
  }

  /* ═══════════════════════════════════════════════════════════════════
     §6  OVERVIEW: TOTAL INCIDENTS PER YEAR
     The denominator made visible. Without this chart the 9× growth in
     documented incidents would be invisible, and shrinking shares would
     look like shrinking problems.
     ═══════════════════════════════════════════════════════════════════ */

  /**
   * Bars for classified incidents, with an outlined segment on top for
   * unclassified incidents (solid vs outline: distinguishable without color).
   */
  function renderTotals() {
    const H = 132;
    const { svg, g } = setupSvg(
      "totals",
      H,
      `Bar chart of classified incidents per year: ${TOT.join(", ")}. Unclassified: ${UNC.join(", ")}.`,
    );
    const m = { ...g.m, t: 18, b: 22 };
    const x = xScale(g);
    xs.totals = x;
    const mx = d3.max(TOT.map((t, i) => t + UNC[i]));
    const y = d3.scaleLinear([0, mx], [H - m.b, m.t]);
    const bw = Math.min(46, (x(2019) - x(2018)) * 0.62);
    periodBands(svg, x, m.t - 6, H - m.b, false);
    const B = layer(svg, "bars");
    B.selectAll("*").remove();
    YRS.forEach((yr, i) => {
      B.append("rect")
        .attr("x", x(yr) - bw / 2)
        .attr("y", y(TOT[i]))
        .attr("width", bw)
        .attr("height", y(0) - y(TOT[i]))
        .attr("fill", "var(--bar)");
      if (UNC[i])
        B.append("rect")
          .attr("x", x(yr) - bw / 2 + 0.5)
          .attr("y", y(TOT[i] + UNC[i]))
          .attr("width", bw - 1)
          .attr("height", y(TOT[i]) - y(TOT[i] + UNC[i]))
          .attr("fill", "var(--bg)")
          .attr("stroke", "var(--bar)");
      B.append("text")
        .attr("x", x(yr))
        .attr("y", y(TOT[i] + UNC[i]) - 4)
        .attr("text-anchor", "middle")
        .attr("font-size", 11)
        .attr("font-weight", 600)
        .attr("fill", "var(--ink)")
        .text(TOT[i] + (UNC[i] >= 5 && !g.narrow ? ` +${UNC[i]}` : ""));
      B.append("text")
        .attr("x", x(yr))
        .attr("y", H - 6)
        .attr("text-anchor", "middle")
        .attr("font-size", 11)
        .attr("fill", inCmp(yr) ? "var(--ink)" : "var(--muted)")
        .attr("font-weight", inCmp(yr) ? 600 : 400)
        .text(g.narrow && yr % 2 ? "" : yr);
    });
    B.append("line")
      .attr("x1", x(2018) - bw)
      .attr("x2", x(2025) + bw)
      .attr("y1", y(0))
      .attr("y2", y(0))
      .attr("stroke", "var(--rule)");
    if (!g.narrow) {
      B.append("text")
        .attr("x", x(2025) + 30)
        .attr("y", y(TOT[7]) + 4)
        .attr("font-size", 12)
        .attr("fill", "var(--ink2)")
        .text("9× more incidents");
      B.append("text")
        .attr("x", x(2025) + 30)
        .attr("y", y(TOT[7]) + 20)
        .attr("font-size", 12)
        .attr("fill", "var(--ink2)")
        .text("in 2025 than 2018");
    }
    hoverLayer(svg, x, m.t, H - m.b, true);
  }

  /* ═══════════════════════════════════════════════════════════════════
     §7  OVERVIEW: SELECTED DOMAIN COUNT PER YEAR
     The other half of the story: absolute counts on the domain's own scale.
     Read together with §5: "share fell" + "count steady" = dilution, not decline.
     ═══════════════════════════════════════════════════════════════════ */

  /**
   * Bars enter from height 0 and grow to their value (only when animating).
   * Value labels sit above each bar, so no y axis is needed: every number is
   * printed, which also means nothing depends on judging bar height alone.
   */
  function renderCount(animate) {
    const H = 150,
      d = BY[state.dom];
    el("capCount").innerHTML = `${esc(d.name)}: incidents per year <span>(own scale)</span>`;
    const { svg, g } = setupSvg(
      "count",
      H,
      `Bar chart of ${d.name} incidents per year: ${d.counts.join(", ")}.`,
    );
    const m = { ...g.m, t: 18, b: 22 };
    const x = xScale(g);
    xs.count = x;
    const y = d3.scaleLinear([0, Math.max(5, d3.max(d.counts))], [H - m.b, m.t]);
    const bw = Math.min(46, (x(2019) - x(2018)) * 0.62);
    periodBands(svg, x, m.t - 6, H - m.b, false);
    const dur = animate && !reduce ? DUR : 0;
    const data = YRS.map((yr, i) => ({ yr, v: d.counts[i] }));
    layer(svg, "cbars")
      .selectAll("rect")
      .data(data, (p) => p.yr)
      .join((en) => en.append("rect").attr("y", y(0)).attr("height", 0))
      .attr("x", (p) => x(p.yr) - bw / 2)
      .attr("width", bw)
      .attr("fill", col(d.key))
      .transition()
      .duration(dur)
      .attr("y", (p) => y(p.v))
      .attr("height", (p) => Math.max(0, y(0) - y(p.v)));
    layer(svg, "cvals")
      .selectAll("text")
      .data(data, (p) => p.yr)
      .join((en) => en.append("text").attr("y", y(0) - 4))
      .attr("x", (p) => x(p.yr))
      .attr("text-anchor", "middle")
      .attr("font-size", 12)
      .attr("font-weight", 600)
      .attr("fill", "var(--ink)")
      .text((p) => p.v)
      .transition()
      .duration(dur)
      .attr("y", (p) => y(p.v) - 4);
    const A = layer(svg, "caxis");
    A.selectAll("*").remove();
    YRS.forEach((yr) =>
      A.append("text")
        .attr("x", x(yr))
        .attr("y", H - 6)
        .attr("text-anchor", "middle")
        .attr("font-size", 11)
        .attr("fill", inCmp(yr) ? "var(--ink)" : "var(--muted)")
        .attr("font-weight", inCmp(yr) ? 600 : 400)
        .text(g.narrow && yr % 2 ? "" : yr),
    );
    A.append("line")
      .attr("x1", x(2018) - bw)
      .attr("x2", x(2025) + bw)
      .attr("y1", y(0))
      .attr("y2", y(0))
      .attr("stroke", "var(--rule)");
    if (!g.narrow) {
      A.append("text")
        .attr("x", x(2025) + 30)
        .attr("y", m.t + 10)
        .attr("font-size", 12)
        .attr("fill", "var(--ink2)")
        .text(`${d3.sum(d.counts)} incidents`);
      A.append("text")
        .attr("x", x(2025) + 30)
        .attr("y", m.t + 26)
        .attr("font-size", 12)
        .attr("fill", "var(--ink2)")
        .text("in 2018–2025");
    }
    hoverLayer(svg, x, m.t, H - m.b, true);
  }

  /* ═══════════════════════════════════════════════════════════════════
     §8  YEAR INSPECTION (pointer hover + slider)
     ═══════════════════════════════════════════════════════════════════ */

  /**
   * Adds a vertical rule at state.year and a pointer listener.
   * Two inputs, one behavior: hovering any Overview chart and moving the
   * <input type="range"> both call setYear(). The slider is the keyboard
   * and touch equivalent of hovering (A11Y: no mouse-only features).
   * @param {boolean} behind  draw the rule behind the bars (bar charts) instead of on top
   */
  function hoverLayer(svg, x, top, bottom, behind) {
    const R = layer(svg, "rule");
    R.selectAll("line")
      .data([0])
      .join("line")
      .attr("y1", top - 2)
      .attr("y2", bottom)
      .attr("stroke", "var(--ink)")
      .attr("stroke-width", 1)
      .attr("pointer-events", "none")
      .attr("x1", x(state.year))
      .attr("x2", x(state.year))
      .attr("stroke-opacity", state.yearUsed ? 0.5 : 0);
    if (behind) R.lower();
    svg.on("pointermove", (ev) => {
      const [px] = d3.pointer(ev);
      if (px < x(2018) - 20 || px > x(2025) + 20) return;
      setYear(Math.max(2018, Math.min(2025, Math.round(x.invert(px)))));
    });
  }
  /**
   * Update the inspected year everywhere. Moves the existing rule lines
   * instead of redrawing charts: a cheap update for a frequent event.
   * aria-valuetext makes the slider announce "2023" rather than a raw number.
   */
  function setYear(yr) {
    if (yr === state.year && state.yearUsed) return;
    state.yearUsed = true;
    state.year = yr;
    el("year").value = yr;
    el("yearOut").textContent = yr;
    el("year").setAttribute("aria-valuetext", String(yr));
    ["share", "totals", "count"].forEach((id) => {
      const x = xs[id];
      if (!x) return;
      d3.select("#" + id + " g.rule line")
        .attr("x1", x(yr))
        .attr("x2", x(yr))
        .attr("stroke-opacity", 0.5);
    });
    renderYearLine();
  }
  // The one-line "2025: 37 of 410 classified incidents (9.0%)" box in the readout card.
  function renderYearLine() {
    const d = BY[state.dom],
      i = YRS.indexOf(state.year);
    const t = el("yearLine");
    if (t)
      t.innerHTML = `<b>${state.year}:</b> ${d.counts[i]} of ${TOT[i]} classified incidents (${pct(d.counts[i] / TOT[i])})`;
  }

  /* ═══════════════════════════════════════════════════════════════════
     §9  READOUT CARD (plain-language verdict)
     ═══════════════════════════════════════════════════════════════════ */

  /**
   * Guard against an endpoint effect. 2018–19 has only 89 incidents, so a count
   * that "doubled" since then may simply have been unusually low in 2018–19.
   * If the later count is within ±15% of 2020–21, we call it steady.
   * Example: AI system safety 36 → 69 looks like growth, but 2020–21 was 68.
   * @returns {number|null} the 2020–21 count if the count is steady, else null
   */
  function steadyCount(d, s) {
    // 2018-19 base is small; check the later count against 2020-21 before calling it a rise (Stage 24 / D26)
    if (state.early !== 0 || state.late <= 2) return null;
    const mid = d.counts[2] + d.counts[3];
    return mid > 0 && Math.abs(s.cl - mid) / mid <= 0.15 ? mid : null;
  }
  /**
   * One sentence that states the relationship between share and count.
   * Order matters: the most specific rule is checked first.
   * The same text appears in the card and is announced to screen readers.
   */
  function verdict(s, d) {
    const mid = d ? steadyCount(d, s) : null;
    if (s.d < 0 && mid !== null)
      return "Share fell while the count held steady since 2020. Other domains grew faster.";
    if (s.d < 0 && s.ce >= 20 && Math.abs(s.cl - s.ce) / s.ce <= 0.15)
      return "Share fell while the count held steady. Other domains grew faster.";
    if (s.d < 0 && s.cl > s.ce)
      return "Share fell while the count rose. Other domains grew faster.";
    if (s.d < 0) return "Share and count both fell.";
    if (s.cl >= s.ce) return "Share and count both rose.";
    return "Share rose while the count fell.";
  }
  /**
   * Fills the sticky card beside the Overview.
   * Uses a <dl> (description list): each label/value pair (Share, Count, Per year)
   * is semantically tied together for assistive tech.
   * The "Unclassified check" bounds the 2025 share: assigning none or all 39
   * unclassified incidents to this domain gives the lowest and highest possible share.
   */
  function renderReadout() {
    const d = BY[state.dom],
      s = stats(d.counts),
      e = eIdx();
    const recent = d.counts.slice(2);
    const it = d.intent,
      itot = d3.sum(Object.values(it));
    const top = Object.entries(it).sort((a, b) => b[1] - a[1])[0];
    const lo = d.counts[7] / (TOT[7] + UNC[7]),
      hi = (d.counts[7] + UNC[7]) / (TOT[7] + UNC[7]);
    el("readout").innerHTML = `
    <h3 id="roTitle"><span class="sw" style="background:${col(d.key)}" aria-hidden="true"></span>${esc(d.name)}</h3>
    <p class="verdict">${verdict(s, d)}</p>
    <p class="cmpline">Comparing ${pLabel(e)} (n = ${s.ne}) with ${pLabel(lIdx())} (n = ${s.nl}). <a href="#hS" id="toPeriods">Change periods</a></p>
    <dl class="stats">
      <dt>Share</dt><dd>${pct(s.se)}${TO}${pct(s.sl)} <small>(${ppH(s.d)})</small></dd>
      <dt>Count</dt><dd>${s.ce}${TO}${s.cl} <small>incidents${steadyCount(d, s) !== null ? ` (2020–21: ${steadyCount(d, s)})` : ""}</small></dd>
      <dt>Per year</dt><dd>${d.counts[2]}${TO}${d.counts[7]} <small>incidents, 2020${TO}2025 (range ${d3.min(recent)}<span aria-hidden="true">–</span><span class="sr-only"> to </span>${d3.max(recent)})</small></dd>
    </dl>
    <p class="yearline" id="yearLine"></p>
    <p class="note"><b>Intent:</b> ${Math.round((top[1] / itot) * 100)}% ${esc(top[0].toLowerCase())} across all years.</p>
    <p class="note"><b>Unclassified check:</b> 2025 has ${UNC[7]} unclassified incidents. Assigning none or all of them here gives a 2025 share between ${pct(lo)} and ${pct(hi)}.</p>`;
    el("toPeriods").addEventListener("click", (ev) => {
      ev.preventDefault();
      el("hS").scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
      el("early").focus({ preventScroll: true });
    });
    renderYearLine();
  }

  /* ═══════════════════════════════════════════════════════════════════
     §10  SUMMARY: DUMBBELL CHART WITH 95% WILSON BANDS
     All seven domains on one common scale, ranked by change.
     Hollow dot = earlier period, filled dot = later period (shape, not
     just color, distinguishes them). Shaded bands show uncertainty: the
     wide early bands are the small 2018–19 sample made visible.
     ═══════════════════════════════════════════════════════════════════ */
  function renderDumbbell(animate) {
    const e = eIdx(),
      l = lIdx(),
      ne = nOf(e),
      nl = nOf(l);
    el("ledeS").textContent =
      `Each row compares a domain’s share in ${pLabel(e)} (n = ${ne}) with ${pLabel(l)} (n = ${nl}). The shaded band around each dot is the 95% range of plausible values; a wide band means the share rests on few incidents.`;
    const W = Math.max(el("dumbbell").clientWidth || 860, 340),
      narrow = W < 640;
    // Sort by change so the ranking itself carries information (largest gain on top).
    const rows = DOMS.map((d) => ({ d, s: stats(d.counts) })).sort((a, b) => b.s.d - a.s.d);
    rows.forEach((r, i) => {
      r.i = i;
      r.ea = wilson(r.s.ce, ne);
      r.la = wilson(r.s.cl, nl);
    });
    const rh = 44,
      top = 26,
      H = top + rows.length * rh + 8;
    const lab = narrow ? 128 : 250,
      right = narrow ? 70 : 170;
    // Round the axis maximum up to the next 10% so gridlines fall on round numbers.
    const mx = Math.min(1, Math.ceil(d3.max(rows, (r) => Math.max(r.ea[1], r.la[1])) * 10) / 10);
    const x = d3.scaleLinear([0, mx], [lab, W - right]);
    const dur = animate && !reduce ? DUR : 0;
    const svg = d3
      .select("#dumbbell")
      .selectAll("svg")
      .data([0])
      .join("svg")
      .attr("width", W)
      .attr("height", H)
      .attr("viewBox", `0 0 ${W} ${H}`)
      .attr("role", "img")
      .attr(
        "aria-label",
        `Dumbbell chart of each domain's share in ${pLabel(e)} and ${pLabel(l)} with 95% ranges. ` +
          rows.map((r) => `${r.d.name}: ${pct(r.s.se)} to ${pct(r.s.sl)}`).join("; ") +
          ".",
      );
    const G = layer(svg, "dgrid");
    G.selectAll("*").remove();
    d3.range(0, mx + 0.0001, mx > 0.5 ? 0.1 : 0.05).forEach((v) => {
      G.append("line")
        .attr("x1", x(v))
        .attr("x2", x(v))
        .attr("y1", top - 6)
        .attr("y2", H - 6)
        .attr("stroke", "var(--rule)");
      G.append("text")
        .attr("x", x(v))
        .attr("y", top - 12)
        .attr("text-anchor", "middle")
        .attr("font-size", 11)
        .attr("fill", "var(--muted)")
        .text(Math.round(v * 100) + "%");
    });
    if (!narrow)
      G.append("text")
        .attr("x", W - right + 16)
        .attr("y", top - 12)
        .attr("font-size", 11)
        .attr("font-weight", 600)
        .attr("fill", "var(--ink2)")
        .text("Count");
    G.append("text")
      .attr("x", W - 6)
      .attr("y", top - 12)
      .attr("text-anchor", "end")
      .attr("font-size", 11)
      .attr("font-weight", 600)
      .attr("fill", "var(--ink2)")
      .text("Change");
    const g = layer(svg, "drows")
      .selectAll("g.row")
      .data(rows, (r) => r.d.key)
      .join((en) => {
        const n = en
          .append("g")
          .attr("class", "row")
          .attr("transform", (r) => `translate(0,${top + r.i * rh})`)
          .style("cursor", "pointer");
        n.append("rect").attr("class", "bg").attr("x", 0).attr("height", rh);
        n.append("text")
          .attr("class", "name")
          .attr("x", 8)
          .attr("y", rh / 2 + 4)
          .attr("font-size", 13)
          .attr("fill", "var(--ink)");
        n.append("rect")
          .attr("class", "eb")
          .attr("y", rh / 2 - 7)
          .attr("height", 14)
          .attr("rx", 3)
          .attr("fill", "var(--muted)")
          .attr("fill-opacity", 0.22);
        n.append("rect")
          .attr("class", "lb")
          .attr("y", rh / 2 - 7)
          .attr("height", 14)
          .attr("rx", 3)
          .attr("fill-opacity", 0.3);
        n.append("line")
          .attr("class", "cn")
          .attr("y1", rh / 2)
          .attr("y2", rh / 2)
          .attr("stroke-width", 1.5)
          .attr("stroke-opacity", 0.35);
        n.append("circle")
          .attr("class", "ed")
          .attr("cy", rh / 2)
          .attr("r", 6)
          .attr("fill", "var(--bg)")
          .attr("stroke-width", 2);
        n.append("circle")
          .attr("class", "ld")
          .attr("cy", rh / 2)
          .attr("r", 6);
        n.append("text")
          .attr("class", "cnt")
          .attr("y", rh / 2 + 4)
          .attr("font-size", 13)
          .attr("fill", "var(--ink)");
        n.append("text")
          .attr("class", "chg")
          .attr("y", rh / 2 + 4)
          .attr("text-anchor", "end")
          .attr("font-size", 13)
          .attr("font-weight", 600)
          .attr("fill", "var(--ink)");
        n.append("text")
          .attr("class", "note")
          .attr("y", rh / 2 - 10)
          .attr("font-size", 10)
          .attr("fill", "var(--muted)");
        return n;
      });
    g.on("click", (ev, r) => select(r.d.key, true));
    g.transition()
      .duration(dur)
      .attr("transform", (r) => `translate(0,${top + r.i * rh})`);
    g.select("rect.bg")
      .attr("width", W)
      .attr("fill", (r) => (r.d.key === state.dom ? "var(--sel)" : "transparent"));
    g.select("text.name")
      .attr("font-weight", (r) => (r.d.key === state.dom ? 600 : 400))
      .text((r) => (narrow ? r.d.short : r.d.name));
    g.select("rect.eb")
      .transition()
      .duration(dur)
      .attr("x", (r) => x(r.ea[0]))
      .attr("width", (r) => Math.max(2, x(r.ea[1]) - x(r.ea[0])));
    g.select("rect.lb")
      .attr("fill", (r) => col(r.d.key))
      .transition()
      .duration(dur)
      .attr("x", (r) => x(r.la[0]))
      .attr("width", (r) => Math.max(2, x(r.la[1]) - x(r.la[0])));
    g.select("line.cn")
      .attr("stroke", (r) => col(r.d.key))
      .transition()
      .duration(dur)
      .attr("x1", (r) => x(r.s.se))
      .attr("x2", (r) => x(r.s.sl));
    g.select("circle.ed")
      .attr("stroke", (r) => col(r.d.key))
      .transition()
      .duration(dur)
      .attr("cx", (r) => x(r.s.se));
    g.select("circle.ld")
      .attr("fill", (r) => col(r.d.key))
      .transition()
      .duration(dur)
      .attr("cx", (r) => x(r.s.sl));
    g.select("text.cnt")
      .attr("x", W - right + 16)
      .attr("display", narrow ? "none" : null)
      .text((r) => `${r.s.ce} → ${r.s.cl}`);
    g.select("text.chg")
      .attr("x", W - 6)
      .text((r) => pp(r.s.d));
    g.select("text.note")
      .text((r) => (r.i === 0 ? "95% range" : ""))
      .transition()
      .duration(dur)
      .attr("x", (r) => x(r.la[0]));
  }

  /* ═══════════════════════════════════════════════════════════════════
     §11  EXPLAIN: WHICH SUBDOMAINS DROVE THE CHANGE
     Each incident has one subdomain, so subdomain changes ADD UP to the
     domain change. That property is what makes a bar chart of contributions
     honest here: the parts sum to the whole.
     ═══════════════════════════════════════════════════════════════════ */

  // One fixed scale for EVERY domain (computed in fixedScale). A per-domain
  // scale would make a −2 pp bar in one domain look as long as a −30 pp bar in
  // another. A fixed scale keeps lengths comparable across selections.
  let PPMIN = -0.35,
    PPMAX = 0.4;
  // Find the most negative and most positive change across all domains and subdomains, rounded to 5 pp.
  function fixedScale() {
    const all = [];
    DOMS.forEach((d) => {
      all.push(stats(d.counts).d);
      d.subs.forEach((s) => all.push(stats(s.counts).d));
    });
    PPMIN = Math.floor(d3.min(all) * 20) / 20;
    PPMAX = Math.ceil(d3.max(all) * 20) / 20;
  }
  /**
   * Tiny inline SVG bar for one row, drawn as a string (fast for many rows).
   * A vertical line marks zero; bars grow left (loss) or right (gain).
   * aria-hidden: the numeric value next to it carries the meaning.
   */
  function barSvg(v, color, heavy) {
    const W = 200,
      z = (W * -PPMIN) / (PPMAX - PPMIN),
      px = (v / (PPMAX - PPMIN)) * W;
    const x0 = Math.min(z, z + px),
      w = Math.max(Math.abs(px), 1);
    return `<svg viewBox="0 0 200 22" preserveAspectRatio="none" aria-hidden="true">
    <line x1="${z}" x2="${z}" y1="0" y2="22" stroke="var(--muted)" vector-effect="non-scaling-stroke"/>
    <rect x="${x0}" y="${heavy ? 5 : 4}" width="${w}" height="${heavy ? 12 : 14}" fill="${color}" ${heavy ? 'fill-opacity="0.45"' : ""}/></svg>`;
  }
  // Inline sparkline of yearly counts (shape only, each on its own scale).
  function sparkSvg(a, color) {
    const m = Math.max(1, d3.max(a));
    const pts = a
      .map((v, i) => `${((i / 7) * 100).toFixed(1)},${(21 - (v / m) * 18).toFixed(1)}`)
      .join(" ");
    return `<svg viewBox="0 0 100 24" preserveAspectRatio="none" aria-hidden="true"><polyline points="${pts}" fill="none" stroke="${color}" stroke-width="1.8" vector-effect="non-scaling-stroke" stroke-linejoin="round"/></svg>`;
  }
  /**
   * Builds the subdomain list and the detail panel.
   * A11Y: each row is a real <button> with aria-pressed (a toggle button),
   * so it works with Enter/Space and is announced as "pressed". Each button
   * also gets an aria-label that reads naturally, replacing the visual
   * shorthand ("−2.5 pp 7 → 38 3…21") with words.
   */
  function renderLevelB() {
    const d = BY[state.dom],
      ds = stats(d.counts),
      e = eIdx();
    fixedScale();
    el("cntHead").textContent = `${pLabel(e)} → ${pLabel(lIdx())}`;
    // Rows sorted by change in share, largest gain first.
    const subs = d.subs
      .map((s) => ({ s, st: stats(s.counts), n: d3.sum(s.counts) }))
      .sort((a, b) => b.st.d - a.st.d);
    if (!state.sub || !d.subs.some((s) => s.id === state.sub))
      state.sub = subs.slice().sort((a, b) => Math.abs(b.st.d) - Math.abs(a.st.d))[0].s.id;
    const c = col(d.key);
    let html = `<li><div class="subrow dom"><span class="n">${esc(d.name)} <small style="font-weight:400;color:var(--muted)">(domain total)</small></span><span class="b">${barSvg(ds.d, c, true)}</span><span class="pp">${ppH(ds.d)}</span><span class="cnt">${ds.ce}${TO}${ds.cl}</span><span class="spark">${sparkSvg(d.counts, c)}<span aria-hidden="true">${d.counts[0]}…${d.counts[7]}</span></span></div></li>`;
    subs.forEach(({ s, st, n }) => {
      // Row flags:
      //   minor: fewer than 10 incidents in all years → grayed out, too few to interpret
      //   fell:  count is lower in the later period
      //   rose:  count grew at least 1.5× while share fell. This is the project's core
      //          count-versus-share mismatch, made visible at subdomain level.
      const minor = n < 10,
        fell = st.cl < st.ce && !minor,
        rose = st.cl >= st.ce * 1.5 && st.d < 0 && !minor; // meaningful rise only (≥1.5×)
      const fc = minor ? "var(--rule)" : c;
      html += `<li><button type="button" class="subrow${minor ? " minor" : ""}" data-sub="${s.id}" aria-pressed="${s.id === state.sub}" aria-label="${esc(s.name)}: share ${ppSpoken(st.d)}, ${st.ce} to ${st.cl} incidents${fell ? ". Count fell" : ""}${rose ? ". Count rose while share fell" : ""}.">
      <span class="n">${esc(s.name)}</span>
      <span class="b">${barSvg(st.d, fc, false)}</span>
      <span class="pp">${pp(st.d)}</span>
      <span class="cnt">${st.ce} → ${st.cl}${fell ? '<span class="flag"><span aria-hidden="true">▼</span> count fell</span>' : ""}${rose ? '<span class="flag"><span aria-hidden="true">▲</span> count rose, share fell</span>' : ""}</span>
      <span class="spark">${sparkSvg(s.counts, minor ? "var(--muted)" : c)}<span>${s.counts[0]}…${s.counts[7]}</span></span>
    </button></li>`;
    });
    // CSS reads --rows to reserve height for this many rows, reducing layout jumps.
    el("subs").style.setProperty("--rows", d.subs.length + 1);
    // Replacing innerHTML destroys the old buttons, including the focused one.
    // The click handler below therefore puts focus back on the new copy (A11Y).
    el("subs").innerHTML = html;
    el("subs")
      .querySelectorAll("button.subrow")
      .forEach((b) =>
        b.addEventListener("click", () => {
          if (state.sub === b.dataset.sub) return;
          state.sub = b.dataset.sub;
          renderLevelB();
          // A11Y: restore focus to the row the user just pressed, then announce the new detail.
          const nb = el("subs").querySelector(`button.subrow[data-sub="${state.sub}"]`);
          if (nb) nb.focus();
          const r = subs.find((x) => x.s.id === state.sub);
          el("live").textContent =
            `Showing ${r.s.name}: ${r.st.ce} to ${r.st.cl} incidents, share ${ppSpoken(r.st.d)}. Details and most-reported incidents are next to the list.`;
        }),
      );
    el("sumline").textContent =
      `Rows add up to the domain’s ${pp(ds.d)}. Bar scale runs from ${pp(PPMIN)} to ${pp(PPMAX)} for every domain. Flags mark counts that fell, or rose by half or more while share fell. Grey rows: fewer than 10 incidents in total. Sparklines show shape only.`;
    renderDetail(
      d,
      subs.find((r) => r.s.id === state.sub),
    );
    renderTableB(d);
  }
  /**
   * Detail panel for the selected subdomain: yearly count bars and the five
   * most-reported incidents (concrete evidence behind an abstract category).
   * Links open in a new tab; .sr-only text warns screen-reader users.
   */
  function renderDetail(d, r) {
    const { s, st } = r,
      ev = DATA.evidence[s.id] || [],
      c = col(d.key);
    const de = stats(d.counts);
    const W = 360,
      H = 120,
      mx = Math.max(5, d3.max(s.counts)),
      bw = 30;
    const X = (i) => 22 + (i * (W - 44)) / 7;
    let bars = "";
    s.counts.forEach((v, i) => {
      const h = (v / mx) * (H - 44);
      bars += `<rect x="${X(i) - bw / 2}" y="${H - 22 - h}" width="${bw}" height="${h}" fill="${c}"/><text x="${X(i)}" y="${H - 26 - h}" text-anchor="middle" font-size="11" font-weight="600" fill="var(--ink)">${v}</text><text x="${X(i)}" y="${H - 6}" text-anchor="middle" font-size="10" fill="var(--muted)">${String(YRS[i]).slice(2)}</text>`;
    });
    el("detail").innerHTML = `
    <h3>${esc(s.name)}</h3>
    <p>${pp(st.d)} of all classified incidents. ${st.ce} → ${st.cl} incidents, which is ${de.ce ? Math.round((st.ce / de.ce) * 100) : 0}% → ${de.cl ? Math.round((st.cl / de.cl) * 100) : 0}% of ${esc(d.short)}.</p>
    <svg width="100%" viewBox="0 0 ${W} ${H}" role="img" aria-label="Incidents per year for ${esc(s.name)}: ${s.counts.join(", ")}.">${bars}<line x1="4" x2="${W - 4}" y1="${H - 22}" y2="${H - 22}" stroke="var(--rule)"/></svg>
    <p style="margin-top:12px"><b>Most-reported incidents</b></p>
    <ol class="evidence">${ev.map((x) => `<li><a href="https://incidentdatabase.ai/cite/${x.id}/" target="_blank" rel="noopener">${esc(x.title)}<span class="sr-only"> (opens in new tab)</span></a><br><span class="meta">${x.year} · ${x.reports} reports · incident ${x.id}</span></li>`).join("")}</ol>`;
  }

  /* ═══════════════════════════════════════════════════════════════════
     §12  DATA TABLES (text alternative for every chart)
     Each chart has an equivalent <table> inside a <details> element.
     Tables use <caption>, and <th scope="col"/"row"> so screen readers
     announce the right headers for every cell.
     ═══════════════════════════════════════════════════════════════════ */

  /**
   * A11Y: a wide table scrolls sideways inside its wrapper. Keyboard users can
   * only scroll a region that can receive focus, so the wrapper gets
   * tabIndex 0, role="region" and a label copied from the table caption.
   */
  function labelWrap(id) {
    const w = el(id),
      cap = w.querySelector("caption");
    w.tabIndex = 0;
    w.setAttribute("role", "region");
    w.setAttribute("aria-label", cap ? cap.textContent : "Data table");
  }
  function renderTableA() {
    let h = `<table><caption>Count and share of classified incidents by domain and year</caption><thead><tr><th scope="col">Domain</th>${YRS.map((y) => `<th scope="col">${y}</th>`).join("")}</tr></thead><tbody>`;
    DOMS.forEach((d) => {
      h += `<tr><th scope="row">${esc(d.name)}</th>${d.counts.map((v, i) => `<td>${v} (${pct(v / TOT[i])})</td>`).join("")}</tr>`;
    });
    h += `<tr><th scope="row">All classified</th>${TOT.map((v) => `<td>${v}</td>`).join("")}</tr><tr><th scope="row">Unclassified</th>${UNC.map((v) => `<td>${v}</td>`).join("")}</tr></tbody></table>`;
    el("tableA").innerHTML = h;
    labelWrap("tableA");
  }
  function renderTableS() {
    const e = eIdx(),
      ne = nOf(e),
      nl = nOf(lIdx());
    let h = `<table><caption>Share by period with 95% Wilson intervals</caption><thead><tr><th scope="col">Domain</th><th scope="col">${pLabel(e)} share</th><th scope="col">95% interval</th><th scope="col">${pLabel(lIdx())} share</th><th scope="col">95% interval</th><th scope="col">Change</th><th scope="col">Count</th></tr></thead><tbody>`;
    DOMS.forEach((d) => {
      const s = stats(d.counts),
        a = wilson(s.ce, ne),
        b = wilson(s.cl, nl);
      h += `<tr><th scope="row">${esc(d.name)}</th><td>${pct(s.se)}</td><td>${pct(a[0])}–${pct(a[1])}</td><td>${pct(s.sl)}</td><td>${pct(b[0])}–${pct(b[1])}</td><td>${pp(s.d)}</td><td>${s.ce} → ${s.cl}</td></tr>`;
    });
    el("tableS").innerHTML = h + "</tbody></table>";
    labelWrap("tableS");
  }
  function renderTableB(d) {
    let h = `<table><caption>${esc(d.name)}: incidents per year by subdomain</caption><thead><tr><th scope="col">Subdomain</th>${YRS.map((y) => `<th scope="col">${y}</th>`).join("")}<th scope="col">Change in share</th></tr></thead><tbody>`;
    d.subs.forEach((s) => {
      h += `<tr><th scope="row">${esc(s.name)}</th>${s.counts.map((v) => `<td>${v}</td>`).join("")}<td>${pp(stats(s.counts).d)}</td></tr>`;
    });
    el("tableB").innerHTML = h + "</tbody></table>";
    labelWrap("tableB");
  }
  // The "Verify" section: method notes generated from the data, so the numbers can never go stale.
  function renderCoverage() {
    const items = [
      [
        "One label per incident",
        "Every classified incident has exactly one risk domain and one subdomain, so yearly shares add to 100% and subdomain changes add up to their domain’s change.",
      ],
      [
        "Shares use classified incidents",
        `Denominators are the ${d3.sum(TOT)} MIT-classified incidents. The ${d3.sum(UNC)} unclassified incidents are shown in the yearly totals; ${UNC[7]} of them fall in 2025.`,
      ],
      [
        "Periods are pooled, not averaged",
        "Two-year shares divide the summed domain count by the summed total. Intervals are 95% Wilson intervals.",
      ],
      [
        "Small early base",
        `2018 and 2019 together have ${TOT[0] + TOT[1]} classified incidents, so early shares move a lot with a few incidents. Compare against 2020–21 to check a pattern.`,
      ],
      [
        "Documented, not prevalent",
        "Counts reflect what was reported and catalogued. Growth can come from more reporting, discovery or classification, not only more harm.",
      ],
    ];
    el("coverage").innerHTML = items.map(([a, b]) => `<li><b>${a}</b>${b}</li>`).join("");
  }

  /* ═══════════════════════════════════════════════════════════════════
     §13  ORCHESTRATION: EVENTS, RENDERING, START-UP
     ═══════════════════════════════════════════════════════════════════ */

  /**
   * A11Y: write a summary into the aria-live="polite" region. Screen readers
   * read changes to that region aloud after the current speech, so users hear
   * the result of an action that happened elsewhere on the page.
   */
  function announce() {
    const d = BY[state.dom],
      s = stats(d.counts);
    el("live").textContent =
      `${d.name} selected. Share ${pct(s.se)} to ${pct(s.sl)}, ${pp(s.d)}. Count ${s.ce} to ${s.cl}. ${verdict(s, d)}`;
  }
  /**
   * Central action: select a domain. Called from the radio buttons, the share
   * chart, its direct labels and the dumbbell rows; every path leads here.
   * @param {string}  k     domain key
   * @param {boolean} user  true if a person did it (announce and animate)
   */
  function select(k, user) {
    if (k === state.dom && user) return;
    state.dom = k;
    state.sub = null;
    renderAll(true);
    if (user) {
      announce();
      const b = el("key").querySelector(`[data-k="${k}"]`);
      if (b && b.scrollIntoView)
        b.scrollIntoView({
          block: "nearest",
          inline: "center",
          behavior: reduce ? "auto" : "smooth",
        });
    }
  }
  // Redraw every view from state. Simple and predictable; the data is small, so this is fast.
  function renderAll(animate) {
    renderKey();
    renderShare(animate);
    renderTotals();
    renderCount(animate);
    renderReadout();
    renderDumbbell(animate);
    renderLevelB();
    renderTableS();
    renderCmp();
  }
  // Period selector status. Disabling invalid options (an "earlier" period that is
  // not earlier) prevents impossible states instead of handling them afterward.
  function renderCmp() {
    const e = eIdx(),
      l = lIdx();
    el("cmpStatus").textContent =
      `Now comparing ${pLabel(e)} (n = ${nOf(e)}) with ${pLabel(l)} (n = ${nOf(l)}). This updates the readout card, this chart, the subdomain view and the shaded columns in the overview charts.`;
    el("early")
      .querySelectorAll("option")
      .forEach((o) => (o.disabled = +o.value >= state.late));
    el("late")
      .querySelectorAll("option")
      .forEach((o) => (o.disabled = +o.value <= state.early));
  }
  // Briefly highlight values that just changed, so the user notices which numbers
  // a period change affected. `void n.offsetWidth` forces the browser to restart
  // the CSS animation. Under reduced motion the CSS shows a static highlight instead.
  function flash() {
    const els = document.querySelectorAll(
      ".stats dd, .cmpline, .subrow .pp, .subrow .cnt, #cmpStatus",
    );
    els.forEach((n) => {
      n.classList.remove("flash");
      void n.offsetWidth;
      n.classList.add("flash");
    });
    clearTimeout(flash.t);
    flash.t = setTimeout(() => els.forEach((n) => n.classList.remove("flash")), 1500);
  }
  /**
   * Period change handler. If the user picks an earlier period that overlaps the
   * later one, the OTHER select is moved so the two periods stay in order.
   */
  function onPeriod(ev) {
    let e = +el("early").value,
      l = +el("late").value;
    if (l <= e) {
      if (ev.target.id === "early") l = Math.min(6, e + 2);
      else e = Math.max(0, l - 2);
    }
    el("early").value = e;
    el("late").value = l;
    state.early = e;
    state.late = l;
    renderShare(false);
    renderTotals();
    renderCount(false);
    renderReadout();
    renderDumbbell(true);
    renderLevelB();
    renderTableS();
    renderCmp();
    flash();
    const d = BY[state.dom],
      s = stats(d.counts);
    el("live").textContent =
      `Comparing ${pLabel(eIdx())} with ${pLabel(lIdx())}. ${d.name}: share ${pct(s.se)} to ${pct(s.sl)}, count ${s.ce} to ${s.cl}. ${verdict(s, d)}`;
  }
  // ── Event wiring ──
  el("early").addEventListener("change", onPeriod);
  el("late").addEventListener("change", onPeriod);
  el("year").addEventListener("input", (ev) => setYear(+ev.target.value));

  // The domain bar is position: sticky. Its height changes when buttons wrap, so a
  // ResizeObserver writes it into --hdr, which the readout card uses to stick below it.
  const ctl = document.querySelector(".controls");
  const setHdr = () => document.documentElement.style.setProperty("--hdr", ctl.offsetHeight + "px");
  setHdr();
  new ResizeObserver(setHdr).observe(ctl);
  document
    .querySelector(".gridA details")
    .addEventListener("toggle", (ev) =>
      document.querySelector(".gridA").classList.toggle("unstick", ev.target.open),
    );
  // ── Start-up: draw everything once, without animation ──
  renderTableA();
  renderCoverage();
  renderAll(false);
  // Redraw charts when the layout width changes (window resize, rotation).
  // "Debounced": wait until resizing pauses for 120 ms, instead of redrawing on every pixel.
  let rt;
  new ResizeObserver(() => {
    clearTimeout(rt);
    rt = setTimeout(() => {
      renderShare(false);
      renderTotals();
      renderCount(false);
      renderDumbbell(false);
    }, 120);
  }).observe(document.querySelector("main"));
})();
