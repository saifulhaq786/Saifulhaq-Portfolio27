/* ==========================================================================
   OPTIMIZED AMBIENT WARM GOLDEN EMBERS
   - Pre-baked offscreen glow sprites (NO per-frame shadowBlur, 50x faster!)
   - NO getComputedStyle inside rAF (aura updated via direct setter)
   - Deferred start() so it doesn't compete with initial WebGL model load
   - Respects prefers-reduced-motion & pauses when tab is hidden
   ========================================================================== */

function createGlowSprite(rgb) {
  const s = 32;
  const c = document.createElement("canvas");
  c.width = s;
  c.height = s;
  const g = c.getContext("2d");
  const grad = g.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
  grad.addColorStop(0, `rgba(255, 252, 240, 1)`);
  grad.addColorStop(0.28, `rgba(${rgb}, 0.85)`);
  grad.addColorStop(0.65, `rgba(${rgb}, 0.25)`);
  grad.addColorStop(1, `rgba(${rgb}, 0)`);
  g.fillStyle = grad;
  g.fillRect(0, 0, s, s);
  return c;
}

export function initAmbientEmbers() {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
    return { start() {}, setAura() {} };
  }

  const canvas = document.createElement("canvas");
  canvas.id = "ambient-embers";
  canvas.setAttribute("aria-hidden", "true");
  Object.assign(canvas.style, {
    position: "fixed",
    inset: "0",
    width: "100%",
    height: "100%",
    pointerEvents: "none",
    zIndex: "1"
  });
  document.body.append(canvas);

  const ctx = canvas.getContext("2d");
  if (!ctx) {
    canvas.remove();
    return { start() {}, setAura() {} };
  }

  const sprites = [
    createGlowSprite("255, 224, 130"), // Warm gold
    createGlowSprite("255, 159, 67"),  // Molten amber
    createGlowSprite("255, 108, 72"),  // Warm crimson
    createGlowSprite("217, 242, 247")  // Subtle arc ice
  ];

  let w = 0;
  let h = 0;
  let dpr = 1;
  let rafId = 0;
  let started = false;
  let aura = 0.62;
  const COUNT = 28;
  const motes = [];

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    w = window.innerWidth;
    h = window.innerHeight;
    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function makeMote(randomY = true) {
    return {
      x: Math.random() * w,
      y: randomY ? Math.random() * h : h + 20,
      size: 7 + Math.random() * 11,
      vy: 0.25 + Math.random() * 0.55,
      vx: (Math.random() - 0.5) * 0.22,
      phase: Math.random() * Math.PI * 2,
      speed: 0.01 + Math.random() * 0.018,
      sprite: sprites[Math.floor(Math.random() * sprites.length)]
    };
  }

  function seed() {
    resize();
    motes.length = 0;
    for (let i = 0; i < COUNT; i++) motes.push(makeMote(true));
  }

  function draw() {
    if (!started) {
      rafId = 0;
      return;
    }
    ctx.clearRect(0, 0, w, h);
    ctx.globalCompositeOperation = "lighter";

    const boost = 0.35 + aura * 0.52;
    for (let i = 0; i < motes.length; i++) {
      const m = motes[i];
      m.y -= m.vy * (0.85 + aura * 0.3);
      m.phase += m.speed;
      m.x += m.vx + Math.sin(m.phase) * 0.24;

      if (m.y < -24) {
        motes[i] = makeMote(false);
        continue;
      }
      if (m.x < -24) m.x = w + 18;
      if (m.x > w + 24) m.x = -18;

      const twinkle = 0.45 + 0.55 * Math.sin(m.phase * 1.7);
      ctx.globalAlpha = twinkle * boost;
      ctx.drawImage(m.sprite, m.x - m.size / 2, m.y - m.size / 2, m.size, m.size);
    }

    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = "source-over";
    rafId = requestAnimationFrame(draw);
  }

  window.addEventListener("resize", resize, { passive: true });
  document.addEventListener("visibilitychange", () => {
    if (!started) return;
    if (document.hidden) {
      if (rafId) cancelAnimationFrame(rafId);
      rafId = 0;
    } else if (!rafId) {
      rafId = requestAnimationFrame(draw);
    }
  });

  return {
    start() {
      if (started) return;
      started = true;
      seed();
      if (!rafId) rafId = requestAnimationFrame(draw);
    },
    setAura(value) {
      aura = value;
    }
  };
}
