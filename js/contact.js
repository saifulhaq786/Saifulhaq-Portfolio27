/* ==========================================================================
   CONTACT PAGE FORM CONTROLLER (Modern Web Guidance compliant)
   - Syncs aria-invalid with :user-invalid
   - Links error message in aria-describedby ONLY while invalid
   - Single centralized polite live region announces blur/change errors
   - Provides :user-invalid WeakMap fallback for older browsers
   - Honest mailto transmission handoff (static site, zero fake API calls)
   ========================================================================== */

const OWNER_EMAIL = "itsaifulhaq@gmail.com";

function initContactValidation() {
  const form = document.getElementById("comms-form");
  if (!form) return;

  const statusBox = document.getElementById("form-status");
  const mailtoBtn = document.getElementById("form-mailto-link");
  const submitBtn = document.getElementById("comms-submit");

  // Single polite live region for the page
  const announcer = document.createElement("div");
  announcer.setAttribute("aria-live", "polite");
  announcer.classList.add("visually-hidden");
  document.body.append(announcer);
  let announceTimer;
  let announcedField;

  const linkError = (el, shown) => {
    const errorId = el.dataset.error;
    if (!errorId) return;
    const ids = (el.getAttribute("aria-describedby") || "")
      .split(/\s+/)
      .filter((id) => id && id !== errorId);
    if (shown) ids.push(errorId);
    if (ids.length) el.setAttribute("aria-describedby", ids.join(" "));
    else el.removeAttribute("aria-describedby");
  };

  const spokenText = (node) => {
    const copy = node.cloneNode(true);
    copy.querySelectorAll('[aria-hidden="true"]').forEach((n) => n.remove());
    copy.querySelectorAll('[role="img"][aria-label]').forEach((n) =>
      n.replaceWith(`${n.getAttribute("aria-label")}: `)
    );
    return copy.textContent.replace(/\s+/g, " ").trim();
  };

  const announceError = (el) => {
    const error = document.getElementById(el.dataset.error);
    if (!error) return;
    const label = el.labels?.[0] ? `${spokenText(el.labels[0])}: ` : "";
    clearTimeout(announceTimer);
    announcer.textContent = "";
    announcedField = el;
    announceTimer = setTimeout(() => {
      announcer.textContent = label + spokenText(error);
    }, 500);
  };

  const supportsUserInvalid = CSS.supports("selector(:user-invalid)");
  const dirtyState = new WeakMap();
  const flagged = new WeakSet();
  const announced = new WeakSet();

  const isFieldInvalid = (el) => {
    if (supportsUserInvalid) return el.matches(":user-invalid");
    return el.classList.contains("user-invalid-fallback");
  };

  const syncAria = (el, announce = false) => {
    if (!el.matches?.("input, select, textarea") || el.type === "radio") return;
    const invalid = isFieldInvalid(el);
    if (invalid) {
      if (announce && !announced.has(el)) {
        announceError(el);
        announced.add(el);
      }
      el.setAttribute("aria-invalid", "true");
      linkError(el, true);
      flagged.add(el);
    } else if (flagged.has(el) || el.getAttribute("aria-invalid") !== "true") {
      el.setAttribute("aria-invalid", "false");
      linkError(el, false);
      flagged.delete(el);
      announced.delete(el);
      if (announcedField === el) {
        clearTimeout(announceTimer);
        announcer.textContent = "";
      }
    }
  };

  // Start every field cleanly at aria-invalid="false"
  form.querySelectorAll("input, select, textarea").forEach((el) => syncAria(el));

  if (supportsUserInvalid) {
    form.addEventListener("blur", (e) => syncAria(e.target, true), true);
    form.addEventListener("input", (e) => {
      if (e.target.hasAttribute("aria-invalid")) syncAria(e.target);
    });
    form.addEventListener("change", (e) => syncAria(e.target, true), true);
    form.addEventListener(
      "invalid",
      (e) => {
        announced.add(e.target);
        syncAria(e.target);
      },
      true
    );
  } else {
    // WeakMap fallback when :user-invalid isn't supported
    const updateFallback = (el, announce = false) => {
      const valid = el.validity.valid;
      el.classList.toggle("user-invalid-fallback", !valid);
      el.classList.toggle("user-valid-fallback", valid);
      syncAria(el, announce);
    };
    form.addEventListener(
      "blur",
      (e) => {
        const el = e.target;
        if (!el.checkValidity) return;
        const st = dirtyState.get(el) || { hasInteracted: false, hasBlurred: false };
        st.hasBlurred = true;
        dirtyState.set(el, st);
        if (st.hasInteracted) updateFallback(el, true);
      },
      true
    );
    form.addEventListener("input", (e) => {
      const el = e.target;
      if (!el.checkValidity) return;
      const st = dirtyState.get(el) || { hasInteracted: false, hasBlurred: false };
      st.hasInteracted = true;
      dirtyState.set(el, st);
      if (st.hasBlurred) updateFallback(el, false);
    });
    form.addEventListener(
      "invalid",
      (e) => {
        const el = e.target;
        dirtyState.set(el, { hasInteracted: true, hasBlurred: true });
        announced.add(el);
        updateFallback(el, false);
      },
      true
    );
  }

  form.addEventListener(
    "reset",
    () => {
      setTimeout(() => {
        [...form.elements].forEach((el) => {
          dirtyState.delete(el);
          el.classList.remove("user-invalid-fallback", "user-valid-fallback");
          syncAria(el);
        });
        if (statusBox) statusBox.hidden = true;
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = "Prepare Message";
        }
      });
    },
    true
  );

  // Submission: validate, draft real mailto URI, announce confirmation & focus status
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    if (!form.checkValidity()) {
      const firstInvalid = form.querySelector(":invalid");
      if (firstInvalid) firstInvalid.focus();
      return;
    }

    const data = new FormData(form);
    const name = String(data.get("full_name") || "").trim();
    const email = String(data.get("email") || "").trim();
    const topic = String(data.get("topic") || "General Inquiry");
    const org = String(data.get("organization") || "").trim();
    const message = String(data.get("message") || "").trim();

    const subject = `[Portfolio // ${topic}] from ${name}`;
    const bodyLines = [
      `Hi Saifulhaq,`,
      ``,
      message,
      ``,
      `---`,
      `From: ${name}${org ? ` (${org})` : ""}`,
      `Reply-to: ${email}`,
      `Topic: ${topic}`
    ];
    const mailtoHref = `mailto:${OWNER_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(bodyLines.join("\n"))}`;

    if (mailtoBtn) {
      mailtoBtn.href = mailtoHref;
    }
    if (statusBox) {
      statusBox.hidden = false;
      const msgEl = document.getElementById("form-status-text");
      if (msgEl) {
        msgEl.textContent = `Message drafted for ${name} (${topic}). Click "Open Email Client" below to send directly to ${OWNER_EMAIL}, or copy the email address from the panel.`;
      }
      statusBox.focus?.();
    }
    if (submitBtn) {
      submitBtn.textContent = "Draft Prepared — Ready to Send";
    }
  });
}

document.addEventListener("DOMContentLoaded", initContactValidation);
