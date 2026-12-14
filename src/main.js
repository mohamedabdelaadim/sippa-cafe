import "@fontsource/bricolage-grotesque/latin-400.css";
import "@fontsource/bricolage-grotesque/latin-800.css";
import "@fontsource/space-mono/latin-400.css";
import "@fontsource/alexandria/arabic-400.css";
import "@fontsource/alexandria/arabic-800.css";
import "./base.css";
import "./style.css";
import { boot } from "./core.js";
import fxTrail from "./fx/trail.js";
import fxShatter from "./fx/shatter.js";

boot();

// Signature 1: photos follow the pointer around the hero.
fxTrail(document.querySelector(".hero"), ["cups", "iced", "cheers", "croissant", "latte", "sun"].map((n) => `/img/${n}-s.webp`), { size: 210, gap: 110 });

// Signature 2: the hero buttons shatter the view. Keep the smooth scroller from also handling the click.
fxShatter("a.shatter", { color: "#8f9bff", rays: 12, rings: 4 });
if (!matchMedia("(prefers-reduced-motion: reduce)").matches)
  for (const a of document.querySelectorAll("a.shatter")) a.addEventListener("click", (e) => e.stopPropagation());

const ticker = document.querySelector(".ticker"), pause = ticker.querySelector("button");
pause.addEventListener("click", () => pause.setAttribute("aria-pressed", ticker.classList.toggle("paused")));
