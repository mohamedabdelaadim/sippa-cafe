/* Image trail. Original code, no dependencies.
   fxTrail(area, ["a.webp", ...], { gap: 90, size: 180, life: 900, style: "print" | "fade", front: false })
   Small photos drop along the cursor path inside `area`. Touch: a tap drops a fan of three. Reduced motion: nothing.
   Decoration only: show the same photos elsewhere on the page. */
function fxTrail(area, images, opts) {
  const o = Object.assign({ gap: 90, size: 180, life: 900, style: "print", front: false }, opts);
  if (!images.length || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const layer = document.createElement("div");
  layer.setAttribute("aria-hidden", "true");
  layer.style.cssText = `position:absolute;inset:0;overflow:hidden;pointer-events:none;z-index:${o.front ? 3 : 0}`;
  area.style.position ||= "relative";
  area.style.isolation = "isolate";
  if (!o.front) for (const c of area.children) { c.style.position ||= "relative"; c.style.zIndex ||= "1"; }
  area.prepend(layer);
  let n = 0, last = null, loaded = false;
  const drop = (x, y, turn) => {
    const el = new Image(), size = Math.min(o.size, area.clientWidth * 0.45);
    el.src = images[n++ % images.length]; el.alt = "";
    el.style.cssText = `position:absolute;left:${x - size / 2}px;top:${y - size * 0.6}px;width:${size}px;height:${size * 1.2}px;object-fit:cover;` +
      (o.style === "print" ? "border:6px solid #fff;border-bottom-width:22px;box-shadow:0 14px 30px -12px rgba(0,0,0,.45)" : "border-radius:10px");
    layer.append(el);
    const r = turn ?? (Math.random() - 0.5) * (o.style === "print" ? 18 : 4);
    el.animate([{ opacity: 0, transform: `rotate(${r * 2}deg) scale(.7)` }, { opacity: 1, transform: `rotate(${r}deg) scale(1)`, offset: 0.18 },
      { opacity: 1, transform: `rotate(${r}deg) translateY(0)`, offset: 0.65 }, { opacity: 0, transform: `rotate(${r}deg) translateY(40px) scale(.92)` }],
      { duration: o.life * 1.6, easing: "cubic-bezier(.2,.8,.2,1)" }).onfinish = () => el.remove();
    if (layer.children.length > 10) layer.firstChild.remove();
  };
  const at = (e) => { const b = area.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; };
  const load = () => { if (!loaded) { loaded = true; images.forEach((s) => (new Image().src = s)); } };
  area.addEventListener("pointermove", (e) => {
    if (e.pointerType === "touch") return;
    load();
    const p = at(e);
    if (!last || Math.hypot(p[0] - last[0], p[1] - last[1]) > o.gap) { last = p; drop(...p); }
  }, { passive: true });
  area.addEventListener("click", (e) => {
    if (e.pointerType === "mouse" || e.target.closest("a,button,input,select,textarea,label")) return;
    const [x, y] = at(e), s = Math.min(o.size, area.clientWidth * 0.45) * 0.55;
    [-1, 0, 1].forEach((k) => setTimeout(() => drop(x + k * s, y + Math.abs(k) * 16, k * 9), (k + 1) * 90));
  });
}

export default fxTrail;
