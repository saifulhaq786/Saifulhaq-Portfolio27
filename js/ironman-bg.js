/* ==========================================================================
   CONTAINED, SLOW SCROLL-ORBIT 3D IRON MAN CONTROLLER
   Sketchfab Viewer API 1.12.1
   - Displays the FULL Iron Man 3D model centered strictly INSIDE the viewport
     (never shifts past page edges, never clips, never overflows or disappears).
   - Locks distance & target to Sketchfab's verified initial full-body camera.
   - Slowly rotates the model strictly according to scroll progress (0 -> 360°)
     with smooth damped interpolation that stops completely when you stop scrolling.
   - Includes 5s API script timeout + 7s direct-embed fallback so it always loads.
   ========================================================================== */

const MODEL_UID = "69dde1ad49e94852984e3d83928efd65";
const API_URL = "https://static.sketchfab.com/api/sketchfab-viewer-1.12.1.js";

function loadSketchfabScript(timeoutMs = 5000) {
  if (window.Sketchfab) return Promise.resolve(true);
  return new Promise((resolve) => {
    let done = false;
    const finish = (ok) => {
      if (done) return;
      done = true;
      clearTimeout(timer);
      resolve(ok);
    };
    const timer = setTimeout(() => finish(Boolean(window.Sketchfab)), timeoutMs);

    const existing = document.querySelector(`script[src="${API_URL}"]`);
    if (existing) {
      existing.addEventListener("load", () => finish(Boolean(window.Sketchfab)), { once: true });
      existing.addEventListener("error", () => finish(false), { once: true });
      return;
    }
    const script = document.createElement("script");
    script.src = API_URL;
    script.async = true;
    script.onload = () => finish(Boolean(window.Sketchfab));
    script.onerror = () => finish(false);
    document.head.append(script);
  });
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

export function initIronManScrollBg({ onReady, onAuraChange } = {}) {
  const iframe = document.getElementById("saifulhaq-ironman-bg");
  if (!iframe) {
    if (onReady) onReady(false);
    return { setOrbiting: () => {}, snapToCurrentScroll: () => {} };
  }

  const fallbackSrc =
    iframe.dataset.fallbackSrc ||
    `https://sketchfab.com/models/${MODEL_UID}/embed?autostart=1&autospin=0&preload=1&transparent=1&ui_theme=dark&ui_infos=0&ui_controls=0&ui_inspector=0&ui_ar=0&ui_help=0&ui_settings=0&ui_vr=0&ui_annotations=0&ui_hint=0&dnt=1`;

  const stageLabel = document.getElementById("hud-stage-label");
  const warmAuraEl = document.querySelector(".ironman-warm-aura");
  const modelLoaderHud = document.getElementById("model-loader-hud");
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");

  let api = null;
  let ready = false;
  let orbiting = false;
  let readyFired = false;
  let fallbackTimer = 0;

  // Sketchfab Viewer API uses Z-up world coordinates
  let baseTarget = [0, 0, 0];
  let baseRadius = 3.5;
  let baseTheta = -Math.PI / 2;
  let baseZ = 1.0;

  let currentTheta = -Math.PI / 2;
  let targetTheta = -Math.PI / 2;
  let currentZ = 1.0;
  let targetZ = 1.0;
  let lastSentTheta = NaN;
  let lastSentTime = 0;
  let lastFrameTime = 0;
  let lastAura = -1;
  let rafId = 0;

  function fireReady(ok) {
    if (readyFired) return;
    readyFired = true;
    clearTimeout(fallbackTimer);
    if (modelLoaderHud) {
      modelLoaderHud.classList.add("is-hidden");
    }
    if (onReady) onReady(ok);
  }

  function applyFallback(reason) {
    console.warn("[MK-S 3D] Falling back to direct Sketchfab embed:", reason);
    if (!iframe.getAttribute("src") || iframe.getAttribute("src") === "about:blank") {
      iframe.addEventListener("load", () => fireReady(false), { once: true });
      iframe.src = fallbackSrc;
      return;
    }
    fireReady(false);
  }

  function getScrollProgress() {
    const scrollable = document.documentElement.scrollHeight - window.innerHeight;
    if (scrollable <= 0) return 0;
    return Math.max(0, Math.min(1, window.scrollY / scrollable));
  }

  function updateAtmosphere(p) {
    const aura = 0.56 + p * 0.44;
    if (Math.abs(aura - lastAura) > 0.01) {
      if (warmAuraEl) warmAuraEl.style.opacity = (0.4 + aura * 0.55).toFixed(3);
      if (onAuraChange) onAuraChange(aura);
      lastAura = aura;
    }
    if (stageLabel) {
      const deg = Math.round(p * 360);
      stageLabel.textContent = p > 0.92 ? "MK-S // FULL ARMOR · 360°" : `MK-S // ORBIT ${deg}°`;
    }
  }

  function updateTargetsFromScroll() {
    const p = getScrollProgress();
    // Keep strictly within the page: exact fixed radius & target, slow 360° rotation + tiny elevation arc
    targetTheta = baseTheta + p * Math.PI * 2;
    targetZ = baseZ + Math.sin(p * Math.PI * 2) * (baseRadius * 0.045);
    updateAtmosphere(p);
  }

  function pushCamera(now, force = false) {
    if (!api || !ready || orbiting) return;
    // Throttle bridge messages (~24Hz) so Sketchfab stays smooth and never queues up
    if (!force && now - lastSentTime < 42) return;
    if (!force && Math.abs(currentTheta - lastSentTheta) < 0.002) return;

    const px = baseTarget[0] + baseRadius * Math.cos(currentTheta);
    const py = baseTarget[1] + baseRadius * Math.sin(currentTheta);
    api.setCameraLookAt([px, py, currentZ], baseTarget, 0);
    lastSentTheta = currentTheta;
    lastSentTime = now;
  }

  function tick(now) {
    if (!ready || orbiting) {
      rafId = 0;
      lastFrameTime = 0;
      return;
    }

    const dt = lastFrameTime ? Math.min(0.05, (now - lastFrameTime) / 1000) : 0.016;
    lastFrameTime = now;

    // Gentle exponential damping: glides smoothly and stops cleanly once settled
    const alpha = reducedMotion.matches ? 1 : 1 - Math.exp(-5.0 * dt);
    currentTheta = lerp(currentTheta, targetTheta, alpha);
    currentZ = lerp(currentZ, targetZ, alpha);

    pushCamera(now, false);

    if (Math.abs(targetTheta - currentTheta) < 0.0012 && Math.abs(targetZ - currentZ) < 0.0012) {
      currentTheta = targetTheta;
      currentZ = targetZ;
      pushCamera(now, true);
      rafId = 0;
      lastFrameTime = 0;
      return;
    }

    rafId = requestAnimationFrame(tick);
  }

  function onScroll() {
    if (orbiting) return;
    updateTargetsFromScroll();
    if (ready && !rafId) {
      rafId = requestAnimationFrame(tick);
    }
  }

  function captureBaseline(cb) {
    if (!api) return;

    // Pause any built-in model animation so the suit never moves by itself
    if (typeof api.getAnimations === "function") {
      api.getAnimations((animErr, anims) => {
        if (!animErr && Array.isArray(anims) && anims.length > 0 && typeof api.pause === "function") {
          api.pause();
        }
      });
    }

    api.getCameraLookAt((err, cam) => {
      if (err || !cam || !cam.position || !cam.target) {
        console.warn("[MK-S 3D] getCameraLookAt failed; keeping Sketchfab default camera.", err);
        if (cb) cb(false);
        return;
      }
      baseTarget = [...cam.target];
      const dx = cam.position[0] - baseTarget[0];
      const dy = cam.position[1] - baseTarget[1];
      baseRadius = Math.max(0.5, Math.hypot(dx, dy));
      baseZ = cam.position[2];
      baseTheta = Math.atan2(dy, dx);

      const p = getScrollProgress();
      currentTheta = baseTheta + p * Math.PI * 2;
      targetTheta = currentTheta;
      currentZ = baseZ + Math.sin(p * Math.PI * 2) * (baseRadius * 0.045);
      targetZ = currentZ;

      console.info("[MK-S 3D] Ready (contained orbit)", { baseTarget, baseRadius, baseZ });
      if (cb) cb(true);
    });
  }

  // Always lock iframe cleanly centered inside the viewport — zero overflow
  iframe.style.transform = "translate3d(0, 0, 0)";
  updateAtmosphere(getScrollProgress());

  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", () => {
    if (ready && !orbiting) onScroll();
  }, { passive: true });

  // Only fall back if the iframe never even receives a src from the Sketchfab API.
  // Never cut off an in-progress Sketchfab load before viewerready fires.
  fallbackTimer = setTimeout(() => {
    const currentSrc = iframe.getAttribute("src");
    if (!ready && (!currentSrc || currentSrc === "about:blank")) {
      applyFallback("Sketchfab API did not start iframe");
    }
  }, 7000);

  loadSketchfabScript(5000).then((loaded) => {
    if (!loaded || !window.Sketchfab) {
      applyFallback("Sketchfab API script unavailable");
      return;
    }

    try {
      const client = new window.Sketchfab(iframe);
      client.init(MODEL_UID, {
        autostart: 1,
        preload: 1,
        autospin: 0,
        transparent: 1,
        ui_theme: "dark",
        ui_infos: 0,
        ui_controls: 0,
        ui_inspector: 0,
        ui_ar: 0,
        ui_help: 0,
        ui_settings: 0,
        ui_vr: 0,
        ui_annotations: 0,
        ui_hint: 0,
        scrollwheel: 1,
        camera: 0,
        dnt: 1,
        success: (viewerApi) => {
          api = viewerApi;
          api.addEventListener("viewerready", () => {
            ready = true;
            captureBaseline((ok) => {
              if (ok) {
                pushCamera(performance.now(), true);
              }
              requestAnimationFrame(() => fireReady(true));
            });
          });
          api.start();
        },
        error: (err) => {
          applyFallback(err || "client.init error");
        }
      });
    } catch (err) {
      applyFallback(err);
    }
  });

  return {
    setOrbiting(active) {
      orbiting = active;
      if (active) {
        if (rafId) {
          cancelAnimationFrame(rafId);
          rafId = 0;
          lastFrameTime = 0;
        }
      } else if (ready) {
        // Re-anchor smoothly to the angle where the user finished dragging
        api.getCameraLookAt((err, cam) => {
          if (!err && cam && cam.position && cam.target) {
            baseTarget = [...cam.target];
            const dx = cam.position[0] - baseTarget[0];
            const dy = cam.position[1] - baseTarget[1];
            baseRadius = Math.max(0.5, Math.hypot(dx, dy));
            baseZ = cam.position[2];
            const angleNow = Math.atan2(dy, dx);
            const p = getScrollProgress();
            baseTheta = angleNow - p * Math.PI * 2;
            currentTheta = angleNow;
            targetTheta = angleNow;
            currentZ = baseZ;
            targetZ = baseZ;
          }
        });
      }
    },
    snapToCurrentScroll() {
      updateTargetsFromScroll();
      currentTheta = targetTheta;
      currentZ = targetZ;
      lastSentTheta = NaN;
      pushCamera(performance.now(), true);
    }
  };
}
