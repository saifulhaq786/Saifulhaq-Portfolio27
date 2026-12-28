/* ==========================================================================
   STATIC DEPTH HERO — 3D TILT & PARALLAX ON HOVER
   No idle loops or scroll animations — reacts cleanly to pointer hover.
   ========================================================================== */

export function initHeroTilt() {
  const hero = document.getElementById("top");
  if (!hero) return;
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  if (!matchMedia("(pointer: fine)").matches) return;

  let rafId = 0;
  let tx = 0;
  let ty = 0;
  let cx = 0;
  let cy = 0;

  function apply() {
    cx += (tx - cx) * 0.14;
    cy += (ty - cy) * 0.14;

    hero.style.setProperty("--tilt-x", cx.toFixed(4));
    hero.style.setProperty("--tilt-y", cy.toFixed(4));

    if (Math.abs(tx - cx) > 0.002 || Math.abs(ty - cy) > 0.002) {
      rafId = requestAnimationFrame(apply);
    } else {
      rafId = 0;
    }
  }

  function queue() {
    if (!rafId) rafId = requestAnimationFrame(apply);
  }

  hero.addEventListener("pointermove", (e) => {
    const r = hero.getBoundingClientRect();
    tx = ((e.clientX - r.left) / r.width) * 2 - 1;   // -1 .. 1
    ty = ((e.clientY - r.top) / r.height) * 2 - 1;   // -1 .. 1
    hero.classList.add("is-tilting");
    queue();
  }, { passive: true });

  hero.addEventListener("pointerleave", () => {
    tx = 0;
    ty = 0;
    hero.classList.remove("is-tilting");
    queue();
  });
}
