/* ==========================================================================
   IRON MAN SPARK CURSOR EFFECT
   Lightweight pointer-driven sparks (white-gold hot core, #D5BF61 armor gold,
   #D1282C crimson embers, rare #CDE7EE arc flashes).
   - Zero idle CPU: rAF stops when all sparks fade out.
   - Respects prefers-reduced-motion and skips coarse touch pointers.
   ========================================================================== */

export function initSparkCursor() {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  if (!matchMedia("(pointer: fine)").matches) return;

  const canvas = document.createElement("canvas");
  canvas.id = "spark-canvas";
  canvas.setAttribute("aria-hidden", "true");
  Object.assign(canvas.style, {
    position: "fixed",
    inset: "0",
    width: "100%",
    height: "100%",
    pointerEvents: "none",
    zIndex: "80"
  });
  document.body.append(canvas);

  const ctx = canvas.getContext("2d");
  if (!ctx) {
    canvas.remove();
    return;
  }

  let w = 0;
  let h = 0;
  let dpr = 1;
  let rafId = 0;
  let lastX = null;
  let lastY = null;
  let lastEmit = 0;
  const particles = [];
  const MAX_PARTICLES = 120;

  const COLORS = [
    { core: "#FFF9E6", glow: "#D5BF61" }, // Champagne gold spark
    { core: "#FFF3CC", glow: "#F2B84B" }, // Molten amber spark
    { core: "#FFE2E2", glow: "#D1282C" }, // Crimson ember
    { core: "#EAF8FC", glow: "#CDE7EE" }  // Rare arc-reactor blue spark
  ];

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = window.innerWidth;
    h = window.innerHeight;
    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function spawn(x, y, vxBase, vyBase, count, burst = false) {
    for (let i = 0; i < count; i++) {
      if (particles.length >= MAX_PARTICLES) particles.shift();
      const angle = burst
        ? Math.random() * Math.PI * 2
        : Math.atan2(vyBase, vxBase) + Math.PI + (Math.random() - 0.5) * 1.9;
      const speed = burst
        ? 1.4 + Math.random() * 4.8
        : 0.7 + Math.random() * 2.6;
      const roll = Math.random();
      const palette =
        roll < 0.5 ? COLORS[0] : roll < 0.78 ? COLORS[1] : roll < 0.91 ? COLORS[2] : COLORS[3];

      particles.push({
        x,
        y,
        px: x,
        py: y,
        vx: Math.cos(angle) * speed + (Math.random() - 0.5) * 0.7,
        vy: Math.sin(angle) * speed - (burst ? 0.6 : 0.35),
        life: 1,
        decay: burst ? 0.022 + Math.random() * 0.022 : 0.032 + Math.random() * 0.034,
        size: burst ? 1.5 + Math.random() * 1.8 : 1.0 + Math.random() * 1.4,
        palette
      });
    }
    if (!rafId) rafId = requestAnimationFrame(tick);
  }

  function tick() {
    ctx.clearRect(0, 0, w, h);
    ctx.globalCompositeOperation = "lighter";

    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.px = p.x;
      p.py = p.y;
      p.x += p.vx;
      p.y += p.vy;
      p.vx *= 0.965;
      p.vy = p.vy * 0.965 + 0.095; // subtle gravity arc
      p.life -= p.decay;

      if (p.life <= 0) {
        particles.splice(i, 1);
        continue;
      }

      const alpha = Math.max(0, p.life);
      // Streak trail
      ctx.beginPath();
      ctx.moveTo(p.px, p.py);
      ctx.lineTo(p.x, p.y);
      ctx.strokeStyle = p.palette.glow;
      ctx.globalAlpha = alpha * 0.85;
      ctx.lineWidth = p.size * 1.15;
      ctx.lineCap = "round";
      ctx.stroke();

      // Hot center tip
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size * 0.72, 0, Math.PI * 2);
      ctx.fillStyle = p.palette.core;
      ctx.globalAlpha = alpha;
      ctx.fill();
    }

    ctx.globalCompositeOperation = "source-over";
    ctx.globalAlpha = 1;

    if (particles.length > 0) {
      rafId = requestAnimationFrame(tick);
    } else {
      rafId = 0;
    }
  }

  function onMove(e) {
    const now = performance.now();
    if (lastX === null) {
      lastX = e.clientX;
      lastY = e.clientY;
      return;
    }
    const dx = e.clientX - lastX;
    const dy = e.clientY - lastY;
    const dist = Math.hypot(dx, dy);

    if (dist > 4 && now - lastEmit > 14) {
      const count = dist > 26 ? 4 : 2;
      spawn(e.clientX, e.clientY, dx, dy, count, false);
      lastEmit = now;
    }
    lastX = e.clientX;
    lastY = e.clientY;
  }

  function onDown(e) {
    spawn(e.clientX, e.clientY, 0, 0, 14, true);
  }

  resize();
  window.addEventListener("resize", resize, { passive: true });
  window.addEventListener("pointermove", onMove, { passive: true });
  window.addEventListener("pointerdown", onDown, { passive: true });
}
