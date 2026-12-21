/* ==========================================================
   charts.js — dependency-free SVG/HTML charts
   Colours come from CSS variables so light/dark both work.
   ========================================================== */
(function () {
  const RF = window.RF, esc = RF.esc;
  const COLORS = ['var(--c1)', 'var(--c2)', 'var(--c3)', 'var(--c4)', 'var(--c5)', 'var(--c6)', 'var(--c7)'];
  RF.chartColor = i => COLORS[i % COLORS.length];
  const nice = max => { if (max <= 5) return 5; const p = Math.pow(10, Math.floor(Math.log10(max))); const n = max / p; return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 5 ? 5 : 10) * p; };
  const fmtK = v => v >= 1e6 ? (v / 1e6).toFixed(v % 1e6 ? 1 : 0) + 'M' : v >= 1e3 ? (v / 1e3).toFixed(v % 1e3 ? 1 : 0) + 'k' : String(v);

  function axes(W, H, pad, max, labels, fmt) {
    const ticks = 4, ih = H - pad.t - pad.b; let g = '';
    for (let i = 0; i <= ticks; i++) {
      const y = pad.t + ih - (ih * i / ticks), v = max * i / ticks;
      g += `<line class="grid-line" x1="${pad.l}" x2="${W - pad.r}" y1="${y}" y2="${y}"/><text x="${pad.l - 8}" y="${y + 4}" text-anchor="end">${(fmt || fmtK)(Math.round(v * 10) / 10)}</text>`;
    }
    return g;
  }

  /** Line/area chart. series:[{name,values}] — hover shows all series for that x. */
  RF.charts = {
    line(o) {
      const W = 640, H = o.height || 250, pad = { l: 40, r: 14, t: 14, b: 28 }, n = o.labels.length;
      const max = nice(Math.max(1, ...o.series.map(s => Math.max(...s.values)))), iw = W - pad.l - pad.r, ih = H - pad.t - pad.b;
      const x = i => pad.l + (n === 1 ? iw / 2 : iw * i / (n - 1)), y = v => pad.t + ih - ih * v / max;
      let svg = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(o.title || 'Line chart')}">${axes(W, H, pad, max, o.labels, o.fmt)}`;
      o.series.forEach((s, si) => {
        const pts = s.values.map((v, i) => [x(i), y(v)]);
        const d = pts.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' ');
        const col = COLORS[si];
        if (o.area !== false && o.series.length === 1) svg += `<defs><linearGradient id="ga${o.id || 0}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${col}" stop-opacity=".22"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></linearGradient></defs><path d="${d} L${pts[n - 1][0]} ${pad.t + ih} L${pts[0][0]} ${pad.t + ih}Z" fill="url(#ga${o.id || 0})"/>`;
        svg += `<path d="${d}" fill="none" stroke="${col}" stroke-width="2.25" stroke-linejoin="round" stroke-linecap="round"/>`;
        pts.forEach(p => { svg += `<circle cx="${p[0]}" cy="${p[1]}" r="3.5" fill="var(--surface)" stroke="${col}" stroke-width="2"/>`; });
      });
      o.labels.forEach((l, i) => {
        const bw = iw / Math.max(1, n - 1);
        const tipHtml = `<div class="tl">${esc(l)}</div>` + o.series.map((s, si) => `<div><i style="background:${COLORS[si]}"></i>${esc(s.name)}: <b>${(o.tipFmt || RF.num)(s.values[i])}</b></div>`).join('');
        svg += `<text x="${x(i)}" y="${H - 8}" text-anchor="middle">${esc(l)}</text><rect class="hit" x="${x(i) - bw / 2}" y="${pad.t}" width="${bw}" height="${ih}" data-tip="${esc(tipHtml)}"/>`;
      });
      return `<div class="chart">${svg}</svg></div>${o.series.length > 1 ? RF.charts.legend(o.series.map(s => s.name)) : ''}`;
    },
    /** Vertical bars. series:[{name,values}]; stacked optional. */
    bar(o) {
      const W = 640, H = o.height || 250, pad = { l: 40, r: 10, t: 14, b: 28 }, n = o.labels.length, S = o.series.length;
      const tot = i => o.series.reduce((a, s) => a + s.values[i], 0);
      const max = nice(Math.max(1, ...(o.stacked ? o.labels.map((_, i) => tot(i)) : o.series.map(s => Math.max(...s.values)))));
      const iw = W - pad.l - pad.r, ih = H - pad.t - pad.b, slot = iw / n, bw = Math.min(o.stacked ? 34 : 26, (slot * .62) / (o.stacked ? 1 : S));
      let svg = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(o.title || 'Bar chart')}">${axes(W, H, pad, max, o.labels, o.fmt)}<g class="bars">`;
      o.labels.forEach((l, i) => {
        const cx = pad.l + slot * i + slot / 2;
        const tipHtml = `<div class="tl">${esc(l)}</div>` + o.series.map((s, si) => `<div><i style="background:${COLORS[(o.colorOffset || 0) + si]}"></i>${esc(s.name)}: <b>${(o.tipFmt || RF.num)(s.values[i])}</b></div>`).join('');
        let acc = 0;
        o.series.forEach((s, si) => {
          const h = ih * s.values[i] / max; if (!h) return;
          const bx = o.stacked ? cx - bw / 2 : cx - (bw * S) / 2 + si * bw, by = o.stacked ? pad.t + ih - acc - h : pad.t + ih - h;
          svg += `<rect class="bar" x="${bx + (o.stacked ? 0 : 1)}" y="${by}" width="${bw - (o.stacked ? 0 : 2)}" height="${Math.max(h - (o.stacked ? 2 : 0), 1)}" rx="4" fill="${COLORS[(o.colorOffset || 0) + si]}"/>`;
          acc += h;
        });
        svg += `<text x="${cx}" y="${H - 8}" text-anchor="middle">${esc(l)}</text><rect class="hit" x="${pad.l + slot * i}" y="${pad.t}" width="${slot}" height="${ih}" data-tip="${esc(tipHtml)}"/>`;
      });
      return `<div class="chart">${svg}</g></svg></div>${S > 1 ? RF.charts.legend(o.series.map(s => s.name), o.colorOffset) : ''}`;
    },
    /** Horizontal bar list (HTML) — items:[{label,value,href?,color?}] */
    hbar(o) {
      const max = Math.max(1, ...o.items.map(i => i.value));
      if (!o.items.length) return RF.empty('chart', 'No data', 'There is nothing to show for this period.');
      return `<div class="hbar-list">${o.items.map((it, i) => `<div class="hbar" data-tip="${esc(`<div class="tl">${it.label}</div><b>${(o.tipFmt || RF.num)(it.value)}</b>`)}">
        <span class="lb" title="${esc(it.label)}">${esc(it.label)}</span><span class="tr"><i style="width:${Math.max(2, it.value / max * 100)}%;background:${it.color || o.color || 'var(--c1)'}"></i></span>
        <span class="vl">${o.valFmt ? o.valFmt(it.value) : RF.num(it.value)}</span></div>`).join('')}</div>`;
    },
    donut(o) {
      const total = o.items.reduce((a, i) => a + i.value, 0), R = 70, r = 46, C = 90;
      if (!total) return RF.empty('chart', 'No data', 'There is nothing to show yet.');
      let ang = -Math.PI / 2, paths = '';
      o.items.forEach((it, i) => {
        const frac = it.value / total, a2 = ang + frac * Math.PI * 2 - (o.items.length > 1 ? 0.025 : 0), large = (a2 - ang) > Math.PI ? 1 : 0;
        const P = (rad, a) => `${(C + rad * Math.cos(a)).toFixed(2)} ${(C + rad * Math.sin(a)).toFixed(2)}`;
        const tipHtml = `<div class="tl">${esc(it.label)}</div><b>${RF.num(it.value)}</b> (${Math.round(frac * 100)}%)`;
        paths += frac >= .9999
          ? `<circle cx="${C}" cy="${C}" r="${(R + r) / 2}" fill="none" stroke="${COLORS[i]}" stroke-width="${R - r}" data-tip="${esc(tipHtml)}"/>`
          : `<path d="M${P(R, ang)} A${R} ${R} 0 ${large} 1 ${P(R, a2)} L${P(r, a2)} A${r} ${r} 0 ${large} 0 ${P(r, ang)}Z" fill="${COLORS[i]}" data-tip="${esc(tipHtml)}"/>`;
        ang += frac * Math.PI * 2;
      });
      return `<div class="donut-wrap chart"><svg viewBox="0 0 180 180" role="img" aria-label="${esc(o.title || 'Donut chart')}">${paths}
        <text class="donut-center" x="${C}" y="${C + 4}" text-anchor="middle" style="font-size:24px;font-weight:700">${o.center != null ? o.center : RF.num(total)}</text>
        <text class="donut-sub" x="${C}" y="${C + 20}" text-anchor="middle">${esc(o.centerLabel || 'Total')}</text></svg>
        <div class="donut-legend">${o.items.map((it, i) => `<div><i style="background:${COLORS[i]}"></i><span>${esc(it.label)}</span><b>${RF.num(it.value)}</b></div>`).join('')}</div></div>`;
    },
    legend: (names, off) => `<div class="legend">${names.map((n, i) => `<span><i style="background:${COLORS[(off || 0) + i]}"></i>${esc(n)}</span>`).join('')}</div>`
  };
})();
