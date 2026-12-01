const picker = document.querySelector("#scene");
const layers = document.querySelectorAll(".parallax-layer");
const motion = matchMedia("(prefers-reduced-motion: reduce)");
const preference = "playground.background";

try {
  const saved = localStorage.getItem(preference);
  if (Array.from(picker.options).some(option => option.value === saved)) picker.value = saved;
} catch { /* Storage can be disabled. */ }
document.body.dataset.scene = picker.value;
picker.addEventListener("change", () => {
  document.body.dataset.scene = picker.value;
  try { localStorage.setItem(preference, picker.value); } catch { /* Session-only choice. */ }
});

let pointerX = 0;
let pointerY = 0;
let frame = 0;
function paint() {
  frame = 0;
  const phase = window.scrollY / Math.max(1, innerHeight);
  for (const layer of layers) {
    const depth = Number(layer.dataset.depth);
    const x = (pointerX * 180 + Math.sin(phase) * 130) * depth;
    const y = (pointerY * 130 + Math.sin(phase * 1.4) * 360) * depth;
    layer.style.transform = `translate3d(${x}px, ${y}px, 0)`;
  }
}
function schedule() {
  if (!motion.matches && !frame) frame = requestAnimationFrame(paint);
}
window.addEventListener("pointermove", event => {
  if (event.pointerType === "touch") return;
  pointerX = 2 * event.clientX / innerWidth - 1;
  pointerY = 2 * event.clientY / innerHeight - 1;
  schedule();
});
window.addEventListener("scroll", schedule, { passive: true });
window.addEventListener("resize", schedule);
motion.addEventListener("change", schedule);
schedule();
