/* ==========================================================================
   J.A.R.V.I.S. BRIEFING ASSISTANT
   Prebuilt Q&A + lightweight keyword matching sourced directly from data.js
   Zero external API calls — instant, private, works offline & on GitHub Pages.
   ========================================================================== */

import { PROFILE, PROJECTS } from "./data.js";

const QA_BANK = [
  {
    id: "about",
    label: "Who is Saifulhaq?",
    keywords: ["who", "about", "bio", "intro", "summary", "saiful", "pilot", "hello", "hi"],
    answer:
      `Saifulhaq S is a B.Tech Computer Science & Business Systems undergraduate (KPRIET ’28, CGPA 8.7) based in ${PROFILE.location}.\n\nHe specializes in Java, C++, Python, and full-stack cloud engineering—building scalable systems that eliminate manual friction.`,
    links: [
      { label: "Jump to About", href: "#about" },
      { label: "Resume PDF", href: PROFILE.resumeUrl, external: true }
    ]
  },
  {
    id: "projects",
    label: "Top projects & impact?",
    keywords: ["project", "elite", "gymzy", "clinic", "rps", "portfolio", "built", "work"],
    answer: PROJECTS.map(
      (p) => `• ${p.title} (${p.metricValue}) — ${p.metricLabel}.`
    ).join("\n"),
    links: [
      { label: "View Projects", href: "#projects" },
      { label: "GitHub ↗", href: PROFILE.links.github, external: true }
    ]
  },
  {
    id: "experience",
    label: "Work experience?",
    keywords: ["experience", "intern", "reccsar", "launched", "job", "company"],
    answer:
      "• Full Stack Web Developer Intern — Reccsar Private Limited (2025, Remote): Built responsive MERN web apps, API integrations, and database workflows.\n• Full Stack Web Developer Mentee — LaunchED / Launched Global (2024, Remote): 3-month App Development Mentorship covering UI/UX, testing, and debugging.",
    links: [{ label: "Jump to Experience", href: "#experience" }]
  },
  {
    id: "skills",
    label: "Tech stack & skills?",
    keywords: ["skill", "stack", "language", "java", "python", "react", "node", "sql", "docker", "c++"],
    answer:
      "Core strengths: Java, C++, Python, JavaScript, OOP, DSA.\nWeb & Mobile: React, Next.js, Vite, Tailwind CSS, React Native, Flutter, Node.js, Express.\nData & Cloud: MongoDB, MySQL, Firebase, AWS, Oracle Cloud, Salesforce, Docker, Kubernetes.",
    links: [{ label: "Jump to Skills", href: "#skills" }]
  },
  {
    id: "certs",
    label: "Certifications?",
    keywords: ["cert", "aws", "salesforce", "oracle", "mongo", "github", "ai", "cloud", "badge"],
    answer:
      "Verified credentials include:\n• AWS Certified AI Practitioner\n• AWS Certified Cloud Practitioner\n• Salesforce Platform Developer 1\n• Oracle Cloud Infrastructure Foundations\n• MongoDB Associate Developer\n• GitHub Foundations",
    links: [{ label: "View Credentials", href: "#credentials" }]
  },
  {
    id: "education",
    label: "Education & leadership?",
    keywords: ["education", "college", "degree", "kpr", "kpriet", "cgpa", "grade", "joint", "secretary", "leader"],
    answer:
      "• B.Tech in Computer Science & Business Systems — KPR Institute of Engineering and Technology, Coimbatore (2024–2028).\n• Honours in Cloud Computing · CGPA: 8.7.\n• Joint Secretary — CSBS Department (Vyabha Tech), organizing technical and cultural events.",
    links: [{ label: "View Education", href: "#credentials" }]
  },
  {
    id: "contact",
    label: "How to hire / contact?",
    keywords: ["contact", "hire", "email", "phone", "call", "reach", "linkedin", "leetcode", "figma", "resume"],
    answer:
      `You can reach Saifulhaq directly at:\n• Email: ${PROFILE.email}\n• Phone: ${PROFILE.phone}\n• Location: ${PROFILE.location} (open to remote & hybrid roles).`,
    links: [
      { label: "Open Contact", href: "#contact" },
      { label: "LinkedIn ↗", href: PROFILE.links.linkedin, external: true },
      { label: "LeetCode ↗", href: PROFILE.links.leetcode, external: true },
      { label: "Resume PDF", href: PROFILE.resumeUrl, external: true }
    ]
  }
];

function matchQuery(raw) {
  const q = raw.toLowerCase().trim();
  if (!q) return null;

  if (q.includes("iron man") || q.includes("tony") || q.includes("stark") || q.includes("jarvis")) {
    return {
      answer:
        "Right you are, sir. While Mr. Stark built his first armor in a cave, Saifulhaq built this MK-S portfolio with a live 3D suit, scroll-driven telemetry, and production full-stack engineering. Shall I pull up his projects?",
      links: [{ label: "View Projects", href: "#projects" }]
    };
  }

  let best = null;
  let bestScore = 0;
  for (const item of QA_BANK) {
    let score = 0;
    for (const kw of item.keywords) {
      if (q.includes(kw)) score += 1;
    }
    if (score > bestScore) {
      bestScore = score;
      best = item;
    }
  }
  if (best) return best;

  return {
    answer:
      "I don't have telemetry on that specific query yet, sir. Try one of the quick-brief buttons below—or ask about Saifulhaq's projects, experience, skills, certifications, education, or contact details.",
    links: [{ label: "Open Contact", href: "#contact" }]
  };
}

export function initJarvis() {
  const launcher = document.getElementById("jarvis-launcher");
  const panel = document.getElementById("jarvis-panel");
  const closeBtn = document.getElementById("jarvis-close");
  const messagesEl = document.getElementById("jarvis-messages");
  const chipsEl = document.getElementById("jarvis-chips");
  const form = document.getElementById("jarvis-form");
  const input = document.getElementById("jarvis-input");

  if (!launcher || !panel || !messagesEl || !chipsEl || !form || !input) return;

  let isOpen = false;
  let seeded = false;

  function scrollToBottom() {
    messagesEl.scrollTop = messagesEl.scrollHeight;
  }

  function appendMessage(role, text, links = []) {
    const bubble = document.createElement("div");
    bubble.className = `jarvis-msg ${role}`;
    bubble.textContent = text;

    if (links.length) {
      const row = document.createElement("div");
      row.className = "jarvis-msg-links";
      for (const link of links) {
        const a = document.createElement("a");
        a.className = "jarvis-link-chip";
        a.href = link.href;
        a.textContent = link.label;
        if (link.external) {
          a.target = "_blank";
          a.rel = "noopener noreferrer";
        } else {
          a.addEventListener("click", () => setOpen(false));
        }
        row.append(a);
      }
      bubble.append(row);
    }

    messagesEl.append(bubble);
    scrollToBottom();
  }

  function reply(userText, presetItem = null) {
    appendMessage("user", userText);

    const typing = document.createElement("div");
    typing.className = "jarvis-msg bot jarvis-typing";
    typing.textContent = "J.A.R.V.I.S. // Processing…";
    messagesEl.append(typing);
    scrollToBottom();

    const result = presetItem || matchQuery(userText);
    setTimeout(() => {
      typing.remove();
      if (result) {
        appendMessage("bot", result.answer, result.links || []);
      }
    }, 320);
  }

  function seedUI() {
    if (seeded) return;
    seeded = true;

    appendMessage(
      "bot",
      "Good day. I am J.A.R.V.I.S., briefing assistant for Saifulhaq S. Select a prebuilt question below—or type a topic—to inspect his dossier."
    );

    for (const item of QA_BANK) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "jarvis-chip";
      btn.textContent = item.label;
      btn.addEventListener("click", () => reply(item.label, item));
      chipsEl.append(btn);
    }
  }

  function setOpen(next) {
    isOpen = Boolean(next);
    panel.hidden = !isOpen;
    launcher.setAttribute("aria-expanded", isOpen ? "true" : "false");
    if (isOpen) {
      seedUI();
      setTimeout(() => input.focus(), 60);
    }
  }

  launcher.addEventListener("click", () => setOpen(!isOpen));
  if (closeBtn) closeBtn.addEventListener("click", () => setOpen(false));

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const val = input.value.trim();
    if (!val) return;
    input.value = "";
    reply(val);
  });

  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && isOpen) setOpen(false);
  });
}
