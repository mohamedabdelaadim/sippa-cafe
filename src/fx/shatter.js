/* Glass-shatter page transition. Original code, no dependencies.
   fxShatter(links, { color: "#cfdde4", rays: 11, rings: 4, duration: 900 })
   On click the view cracks into glass from the pointer, the page changes underneath, the pieces fall away.
   Works for #anchors and same-site pages (call fxShatter on the next page too). Reduced motion or no JS: normal links. */
function fxShatter(links, opts) {
  const o = Object.assign({ color: "#cfdde4", rays: 11, rings: 4, duration: 900 }, opts);
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  let busy = false;
  const run = (cx, cy, from, middle) => {
    busy = true;
    const cv = document.createElement("canvas"), g = cv.getContext("2d"), W = innerWidth, H = innerHeight, dpr = Math.min(devicePixelRatio || 1, 1.5);
    cv.width = W * dpr; cv.height = H * dpr; g.scale(dpr, dpr);
    cv.setAttribute("aria-hidden", "true");
    cv.style.cssText = "position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:2147483000";
    document.body.append(cv);
    const R = Math.hypot(Math.max(cx, W - cx), Math.max(cy, H - cy)) * 1.25;
    const ang = Array.from({ length: o.rays }, (_, i) => ((i + (Math.random() - 0.5) * 0.6) / o.rays) * Math.PI * 2);
    const pts = Array.from({ length: o.rings + 1 }, (_, k) => ang.map((a) => { const r = k === o.rings ? R : R * (k / o.rings) ** 1.6 * (k ? 0.8 + Math.random() * 0.4 : 0); return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]; }));
    const shards = [];
    for (let k = 0; k < o.rings; k++) for (let i = 0; i < o.rays; i++) {
      const j = (i + 1) % o.rays, v = k ? [pts[k][i], pts[k + 1][i], pts[k + 1][j], pts[k][j]] : [pts[0][i], pts[1][i], pts[1][j]];
      const mx = v.reduce((s, p) => s + p[0], 0) / v.length, my = v.reduce((s, p) => s + p[1], 0) / v.length;
      shards.push({ v, mx, my, k, shade: Math.random(), spin: (Math.random() - 0.5) * 2.4 });
    }
    let t0 = null, done = false;
    const frame = (t) => {
      t0 ??= t - from * o.duration;
      const p = Math.min(1, (t - t0) / o.duration);
      g.clearRect(0, 0, W, H);
      for (const s of shards) {
        const inn = Math.max(0, Math.min(1, (p - s.k * 0.045) / 0.2)), out = Math.max(0, (p - 0.52 - s.k * 0.02) / 0.4), e = out * out;
        if (!inn || out >= 1) continue;
        const dx = (s.mx - cx) * e * 0.7, dy = (s.my - cy) * e * 0.5 + e * H * 0.45;
        g.save(); g.translate(s.mx + dx, s.my + dy); g.rotate(s.spin * e); g.translate(-s.mx, -s.my);
        g.beginPath(); s.v.forEach((q, i) => (i ? g.lineTo(...q) : g.moveTo(...q))); g.closePath();
        const fill = g.createLinearGradient(s.v[0][0], s.v[0][1], s.v[2][0], s.v[2][1]);
        fill.addColorStop(0, o.color); fill.addColorStop(0.5 + s.shade * 0.3, "#fff"); fill.addColorStop(1, o.color);
        g.globalAlpha = inn * (1 - out * out); g.fillStyle = fill; g.fill();
        g.lineWidth = 1.4; g.strokeStyle = "rgba(255,255,255,.95)"; g.stroke();
        g.lineWidth = 0.6; g.strokeStyle = "rgba(20,40,55,.35)"; g.stroke();
        g.restore();
      }
      if (!done && p >= 0.46) { done = true; middle?.(); }
      if (p < 1) requestAnimationFrame(frame); else { cv.remove(); busy = false; }
    };
    requestAnimationFrame(frame);
  };
  try { if (sessionStorage.getItem("fx-shatter")) { sessionStorage.removeItem("fx-shatter"); run(innerWidth / 2, innerHeight / 2, 0.48); } } catch {}
  for (const a of typeof links === "string" ? document.querySelectorAll(links) : links) a.addEventListener("click", (e) => {
    if (e.button || e.metaKey || e.ctrlKey || e.shiftKey || a.target === "_blank" || a.origin !== location.origin || busy) return;
    const same = a.pathname === location.pathname, target = same && a.hash && document.getElementById(a.hash.slice(1));
    if (same && !target) return;
    e.preventDefault();
    const b = a.getBoundingClientRect();
    run(e.clientX || b.left + b.width / 2, e.clientY || b.top + b.height / 2, 0, () => {
      if (!target) { try { sessionStorage.setItem("fx-shatter", "1"); } catch {} location.href = a.href; return; }
      history.pushState(null, "", a.hash);
      scrollTo({ top: target.getBoundingClientRect().top + scrollY, behavior: "instant" });
      target.tabIndex = -1; target.focus({ preventScroll: true });
    });
  });
}

export default fxShatter;
