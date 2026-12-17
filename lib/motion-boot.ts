import { SEEN_KEY } from "@/lib/preloader";

/**
 * Runs inline in <head>, before first paint.
 * `anim` switches on the pinned-scene CSS; `pre` holds the hero intro's starting frame until
 * GSAP takes over. `preload` shows the preloader: first homepage load of the session only, and
 * not for links to a section further down. If the bundle never arrives, all three are dropped after
 * 4.5 seconds so every section stays readable.
 */
export const motionBoot = `(function(){
var h=document.documentElement,m=matchMedia("(prefers-reduced-motion: no-preference)");
function s(){h.classList.toggle("anim",m.matches)}
s();if(m.matches){h.classList.add("pre");
try{if(location.pathname==="/"&&location.hash.length<2&&!sessionStorage.getItem("${SEEN_KEY}"))h.classList.add("preload")}catch(e){}}
m.addEventListener("change",s);
setTimeout(function(){if(h.classList.contains("pre"))h.classList.remove("pre","anim","preload")},4500);
})()`;
