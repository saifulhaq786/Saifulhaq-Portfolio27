/* ==========================================================================
   MAIN APP CONTROLLER (Single-Page MK-S Portfolio)
   - Static depth hero 3D tilt on hover
   - Iron Man spark cursor canvas effect
   - Autoplay background music (.m4a) with gesture unlock & mute toggle
   - Mobile <dialog> drawer, closedby fallback, scroll progress fallback
   - Pilot portrait switcher, project filters, dossier modal, copy-to-clipboard
   ========================================================================== */

import { PROJECTS } from "./data.js";
import { initAmbientEmbers } from "./embers.js";
import { initHeroTilt } from "./hero-tilt.js";
import { initIronManScrollBg } from "./ironman-bg.js";
import { initJarvis } from "./jarvis.js";
import { initSparkCursor } from "./sparks.js";

function showToast(message) {
  let toast = document.getElementById("app-toast");
  if (!toast) {
    toast = document.createElement("div");
    toast.id = "app-toast";
    toast.className = "toast";
    toast.setAttribute("role", "status");
    toast.setAttribute("aria-live", "polite");
    document.body.append(toast);
  }
  toast.textContent = message;
  toast.classList.add("is-shown");
  clearTimeout(toast._timer);
  toast._timer = setTimeout(() => toast.classList.remove("is-shown"), 2400);
}

// Fallback light-dismiss for <dialog closedby="any"> where unsupported (e.g. Safari)
function installDialogLightDismissFallback() {
  if ("closedBy" in HTMLDialogElement.prototype) return;
  const outside = (e, dialog) => {
    const r = dialog.getBoundingClientRect();
    return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
  };
  document.querySelectorAll('dialog[closedby="any"]').forEach((dialog) => {
    let pressedOutside = false;
    dialog.addEventListener("pointerdown", (e) => {
      pressedOutside = outside(e, dialog);
    });
    dialog.addEventListener("pointerup", (e) => {
      if (pressedOutside && outside(e, dialog)) dialog.close();
    });
  });
}

function initHeaderAndDrawer() {
  const header = document.querySelector(".site-header");
  if (header) {
    const update = () => header.classList.toggle("is-scrolled", window.scrollY > 32);
    update();
    window.addEventListener("scroll", update, { passive: true });
  }

  const menuBtn = document.getElementById("menu-toggle");
  const drawer = document.getElementById("mobile-nav-dialog");
  if (menuBtn && drawer) {
    menuBtn.addEventListener("click", () => drawer.showModal());
    drawer.querySelectorAll("a").forEach((a) => {
      a.addEventListener("click", () => drawer.close());
    });
  }
}

function initScrollProgressFallback() {
  const progress = document.getElementById("scroll-progress");
  if (progress && !CSS.supports("animation-timeline", "scroll()")) {
    const update = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const pct = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      progress.style.transform = `scaleX(${pct})`;
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
  }
}

function initBackgroundMusic() {
  const btn = document.getElementById("hud-audio-toggle");
  const audio = document.getElementById("suitup-audio");
  if (!btn || !audio) return { play: async () => false };

  const label = btn.querySelector(".audio-label");
  audio.volume = 0.45;
  audio.loop = true;

  function setState(playing) {
    btn.setAttribute("aria-pressed", playing ? "true" : "false");
    btn.setAttribute("aria-label", playing ? "Mute background music" : "Play background music");
    if (label) label.textContent = playing ? "BGM ON" : "BGM OFF";
  }

  async function play() {
    try {
      await audio.play();
      setState(true);
      return true;
    } catch {
      setState(false);
      return false;
    }
  }

  btn.addEventListener("click", async () => {
    if (audio.paused) {
      const ok = await play();
      if (!ok) showToast("Click again to start audio");
    } else {
      audio.pause();
      setState(false);
    }
  });

  audio.addEventListener("play", () => setState(true));
  audio.addEventListener("pause", () => setState(false));

  return { play };
}

function initCaveLoader({ audioCtrl, ironManBg, embers }) {
  const loader = document.getElementById("cave-loader");
  const hammer = document.getElementById("mjolnir-trigger");
  const muteBtn = document.getElementById("loader-mute-enter");
  const prompt = document.getElementById("loader-prompt");
  const suitStatus = document.getElementById("loader-suit-status");
  const suitText = document.getElementById("loader-suit-text");
  const starkQuoteEl = document.getElementById("mjolnir-quote");

  if (!loader) {
    document.body.classList.remove("is-loading");
    embers.start();
    return { markReady: () => {} };
  }

  const STARK_LINES = [
    "“I am Iron Man.”",
    "“Genius, billionaire, playboy, philanthropist.”",
    "“J.A.R.V.I.S., drop my needle.”",
    "“Proof that Tony Stark has a heart.”"
  ];
  let quoteIndex = 0;
  const quoteTimer = starkQuoteEl
    ? setInterval(() => {
        if (launched) {
          clearInterval(quoteTimer);
          return;
        }
        quoteIndex = (quoteIndex + 1) % STARK_LINES.length;
        starkQuoteEl.style.opacity = "0";
        setTimeout(() => {
          if (!launched && starkQuoteEl) {
            starkQuoteEl.textContent = STARK_LINES[quoteIndex];
            starkQuoteEl.style.opacity = "1";
          }
        }, 220);
      }, 3000)
    : 0;

  const AUTO_ENTER_MS = 10000;
  let modelReady = false;
  let launched = false;
  let lastShownSec = 10;
  let labelTimer = 0;
  let autoLaunchTimer = 0;

  function startCountdown() {
    if (labelTimer || launched) return;
    const startTime = performance.now();
    if (prompt) {
      prompt.textContent = "Auto-entering silently in 10s…";
    }

    // Bar drains purely on GPU via CSS @keyframes countdownDrain 10s linear forwards;
    // JS only swaps integer label text once per second for rock-solid smoothness.
    labelTimer = setInterval(() => {
      if (launched) {
        clearInterval(labelTimer);
        return;
      }
      const remain = Math.max(0, AUTO_ENTER_MS - (performance.now() - startTime));
      const secs = Math.ceil(remain / 1000);
      if (secs !== lastShownSec) {
        lastShownSec = secs;
        if (prompt) {
          prompt.textContent = secs > 0 ? `Auto-entering silently in ${secs}s…` : "Launching…";
        }
      }
    }, 200);

    autoLaunchTimer = setTimeout(() => launch(false), AUTO_ENTER_MS);
  }

  function markReady(ok = true) {
    if (modelReady || launched) return;
    modelReady = true;
    loader.classList.add("is-model-ready");

    if (hammer) {
      hammer.disabled = false;
      hammer.removeAttribute("aria-disabled");
    }
    if (muteBtn) {
      muteBtn.disabled = false;
      muteBtn.removeAttribute("aria-disabled");
    }
    if (suitStatus) suitStatus.classList.add("is-online");
    if (suitText) {
      suitText.textContent = ok ? "3D SUIT: ONLINE ✓" : "3D SUIT: STANDBY READY";
    }

    startCountdown();
  }

  function launch(withSound) {
    if (!modelReady || launched) return;
    launched = true;
    clearInterval(labelTimer);
    clearInterval(quoteTimer);
    clearTimeout(autoLaunchTimer);

    if (withSound) {
      loader.classList.add("is-flash");
      audioCtrl.play();
    }

    loader.classList.add("is-launching");
    document.body.classList.remove("is-loading");
    ironManBg.snapToCurrentScroll();
    embers.start();

    setTimeout(() => {
      loader.remove();
    }, 640);
  }

  if (hammer) hammer.addEventListener("click", () => launch(true));
  if (muteBtn) muteBtn.addEventListener("click", () => launch(false));

  return { markReady };
}

function initPilotSwitcher() {
  const buttons = document.querySelectorAll(".pilot-switch-btn");
  const frames = document.querySelectorAll(".pilot-frame img");
  const caption = document.getElementById("pilot-frame-caption");
  const badge = document.getElementById("pilot-frame-badge");
  if (!buttons.length || !frames.length) return;

  const meta = {
    portrait: { badge: "PILOT // 01", caption: "IMG_2062 · Coimbatore" },
    mirror: { badge: "PILOT // 02", caption: "IMG_0933 · Daylight Ref" }
  };

  buttons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = btn.dataset.pilotView;
      buttons.forEach((b) => b.setAttribute("aria-pressed", b === btn ? "true" : "false"));
      frames.forEach((img) => img.classList.toggle("is-active", img.dataset.pilotImg === target));
      if (badge && meta[target]) badge.textContent = meta[target].badge;
      if (caption && meta[target]) caption.textContent = meta[target].caption;
    });
  });
}

function initProjectsAndDossier() {
  const filterBtns = document.querySelectorAll(".filter-btn");
  const cards = document.querySelectorAll(".project-card");
  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const filter = btn.dataset.filter;
      filterBtns.forEach((b) => b.setAttribute("aria-pressed", b === btn ? "true" : "false"));
      cards.forEach((card) => {
        const cats = (card.dataset.categories || "").split(" ");
        card.hidden = filter !== "all" && !cats.includes(filter);
      });
    });
  });

  const dossier = document.getElementById("project-dialog");
  const dossierTitle = document.getElementById("dossier-title");
  const dossierCode = document.getElementById("dossier-code");
  const dossierBody = document.getElementById("dossier-body");

  document.querySelectorAll("[data-project-open]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const proj = PROJECTS.find((p) => p.id === btn.dataset.projectOpen);
      if (!proj || !dossier || !dossierBody) return;

      dossierTitle.textContent = proj.title;
      dossierCode.textContent = `${proj.code} · ${proj.period}`;
      dossierBody.replaceChildren();

      const metric = document.createElement("div");
      metric.className = "project-metric";
      const mStrong = document.createElement("strong");
      mStrong.textContent = proj.metricValue;
      const mSpan = document.createElement("span");
      mSpan.textContent = proj.metricLabel;
      metric.append(mStrong, mSpan);

      const summary = document.createElement("p");
      summary.className = "section-lead";
      summary.textContent = proj.summary;

      const listHeading = document.createElement("h2");
      listHeading.className = "skill-group-title";
      listHeading.textContent = "Architecture & Impact";

      const ul = document.createElement("ul");
      ul.className = "timeline-points";
      proj.highlights.forEach((pt) => {
        const li = document.createElement("li");
        li.textContent = pt;
        ul.append(li);
      });

      const stackHeading = document.createElement("h2");
      stackHeading.className = "skill-group-title";
      stackHeading.textContent = "Systems Stack";

      const chips = document.createElement("div");
      chips.className = "chip-row";
      proj.tech.forEach((t) => {
        const span = document.createElement("span");
        span.className = "chip ice";
        span.textContent = t;
        chips.append(span);
      });

      const actions = document.createElement("div");
      actions.className = "project-actions";
      const liveA = document.createElement("a");
      liveA.className = "btn btn-primary btn-sm";
      liveA.href = proj.live;
      liveA.target = "_blank";
      liveA.rel = "noopener noreferrer";
      liveA.textContent = "Launch Live Demo ↗";

      const ghA = document.createElement("a");
      ghA.className = "btn btn-secondary btn-sm";
      ghA.href = proj.github;
      ghA.target = "_blank";
      ghA.rel = "noopener noreferrer";
      ghA.textContent = "Source Code (GitHub) ↗";
      actions.append(liveA, ghA);

      dossierBody.append(metric, summary, listHeading, ul, stackHeading, chips, actions);
      dossier.showModal();
    });
  });
}

function initCopyButtons() {
  document.querySelectorAll("[data-copy]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const value = btn.dataset.copy;
      if (!value) return;
      try {
        await navigator.clipboard.writeText(value);
        showToast(`Copied: ${value}`);
      } catch {
        const ta = document.createElement("textarea");
        ta.value = value;
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.append(ta);
        ta.select();
        document.execCommand("copy");
        ta.remove();
        showToast(`Copied: ${value}`);
      }
    });
  });
}

function initActiveSectionSpy() {
  const navLinks = Array.from(document.querySelectorAll('.nav-links a[href^="#"]'));
  if (!navLinks.length) return;
  const map = new Map();
  navLinks.forEach((a) => {
    const id = a.getAttribute("href").slice(1);
    const sec = document.getElementById(id);
    if (sec) map.set(sec, a);
  });
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        navLinks.forEach((l) => l.removeAttribute("aria-current"));
        const match = map.get(e.target);
        if (match) match.setAttribute("aria-current", "page");
      });
    },
    { rootMargin: "-40% 0px -50% 0px", threshold: 0 }
  );
  map.forEach((_, sec) => io.observe(sec));
}

function initOrbitToggle(ironManBg) {
  const btn = document.getElementById("hud-orbit-toggle");
  if (!btn || !ironManBg) return;
  const label = btn.querySelector(".orbit-label");
  let active = false;

  function setOrbit(next) {
    active = Boolean(next);
    document.body.classList.toggle("is-orbiting", active);
    btn.setAttribute("aria-pressed", active ? "true" : "false");
    btn.setAttribute("aria-label", active ? "Exit interactive 3D orbit mode" : "Toggle interactive 3D orbit mode");
    if (label) label.textContent = active ? "EXIT 3D" : "ORBIT 3D";
    ironManBg.setOrbiting(active);
    if (active) showToast("Drag to orbit · Scroll to zoom · Esc to exit");
  }

  btn.addEventListener("click", () => setOrbit(!active));
  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && active) setOrbit(false);
  });
}

document.addEventListener("DOMContentLoaded", () => {
  installDialogLightDismissFallback();
  initHeaderAndDrawer();
  initScrollProgressFallback();
  const audioCtrl = initBackgroundMusic();
  const embers = initAmbientEmbers();
  let loaderCtrl = { markReady: () => {} };
  const ironManBg = initIronManScrollBg({
    onReady: (ok) => loaderCtrl.markReady(ok),
    onAuraChange: (aura) => embers.setAura(aura)
  });
  loaderCtrl = initCaveLoader({ audioCtrl, ironManBg, embers });
  initOrbitToggle(ironManBg);
  initHeroTilt();
  initSparkCursor();
  initPilotSwitcher();
  initProjectsAndDossier();
  initCopyButtons();
  initActiveSectionSpy();
  initJarvis();
});
