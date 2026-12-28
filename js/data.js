/* ==========================================================================
   PORTFOLIO DATA — 100% sourced from CLG Resume.pdf & workspace assets
   ========================================================================== */

export const PROFILE = {
  name: "Saifulhaq S",
  shortMark: "SAIFULHAQ S",
  monogram: "MK-S",
  headline: "Computer Science & Business Systems Engineer",
  subline: "Full-Stack Developer · Distributed Systems · Cloud & AI Architect",
  email: "itsaifulhaq@gmail.com",
  phone: "+91 8072164214",
  phoneRaw: "8072164214",
  location: "Coimbatore, India",
  resumeUrl: "assets/Saifulhaq-S-Resume.pdf",
  links: {
    linkedin: "https://www.linkedin.com/in/saifulhaq-s",
    github: "https://github.com/saifulhaq786",
    figma: "https://tinyurl.com/saifulhaq-s-figma",
    leetcode: "https://leetcode.com/u/saifulhaq786/",
    portfolio: "https://saifulhaq-portfolio.vercel.app/"
  }
};

export const SUIT_PHASES = [
  {
    index: "01",
    short: "Scan",
    status: "BIO-SCAN INITIALIZED",
    armor: "12%",
    stageLabel: "PHASE 01 // UNARMORED",
    min: 0.0,
    max: 0.17
  },
  {
    index: "02",
    short: "Core",
    status: "ARC REACTOR IGNITION",
    armor: "34%",
    stageLabel: "PHASE 02 // TORSO LOCK",
    min: 0.17,
    max: 0.34
  },
  {
    index: "03",
    short: "Armor",
    status: "PAULDRONS & GAUNTLETS",
    armor: "58%",
    stageLabel: "PHASE 03 // GANTRY CLAMP",
    min: 0.34,
    max: 0.54
  },
  {
    index: "04",
    short: "Helmet",
    status: "HELMET SHELL ENGAGED",
    armor: "76%",
    stageLabel: "PHASE 04 // OPEN VISOR",
    min: 0.54,
    max: 0.72
  },
  {
    index: "05",
    short: "Visor",
    status: "FACEPLATE SEALING",
    armor: "91%",
    stageLabel: "PHASE 05 // HUD CALIBRATION",
    min: 0.72,
    max: 0.87
  },
  {
    index: "06",
    short: "Online",
    status: "MARK-S FULLY ONLINE",
    armor: "100%",
    stageLabel: "PHASE 06 // SYSTEM READY",
    min: 0.87,
    max: 1.01
  }
];

export const PROJECTS = [
  {
    id: "elite-x",
    code: "MK-01 // SYSTEMS & AI",
    title: "Elite-X — AI Powered Pre Ordering App",
    period: "Jul 2026 – Aug 2026",
    type: "Individual Project",
    categories: ["ai", "fullstack"],
    metricValue: "100K RPS",
    metricLabel: "peak backend capacity · 80% wait-time reduction",
    summary:
      "Campus innovation platform combining distributed microservices, AI demand forecasting, automated token queues, in-app digital wallet, and NFC smart-card authentication.",
    highlights: [
      "Built a distributed microservices backend designed to handle up to 100K requests/second during peak demand.",
      "Integrated AI-powered demand forecasting and recommendation systems to optimize food planning and personalize menu suggestions.",
      "Developed an automated token and queue management system for scheduled pickups, reducing physical waiting times.",
      "Implemented an in-app digital wallet for instant transactions and seamless payments.",
      "Integrated NFC smart card authentication for faster and secure user access.",
      "Built 3 role-based React dashboards for students, merchants, and admins, contributing to an 80% reduction in average wait times."
    ],
    tech: [
      "React", "Next.js", "Vite", "Node.js", "Express", "MongoDB",
      "Tailwind CSS", "Machine Learning", "Predictive Analytics",
      "Regression Models", "Angular.js", "NFC", "Digital Wallet",
      "Docker", "Kubernetes", "Vercel"
    ],
    github: "https://github.com/saifulhaq786/Elite-X-AI-food-preordering-app.git",
    live: "https://elite-x-ai-food-preordering-app.vercel.app/"
  },
  {
    id: "gymzy",
    code: "MK-02 // CONCURRENCY & MOBILE",
    title: "Gymzy — Gym Management App",
    period: "May 2026 – Jun 2026",
    type: "Individual Project",
    categories: ["fullstack", "mobile", "ai"],
    metricValue: "500+",
    metricLabel: "member records · 80% manual work reduced",
    summary:
      "Full-stack and React Native fitness platform for memberships, attendance, workouts, and trainers with pay-per-use gym access and concurrent Express.js execution on Linux.",
    highlights: [
      "Developed a Gym Management Application for membership, attendance, workout, and trainer management, reducing manual work by 80%.",
      "Integrated MongoDB and secure authentication to manage 500+ member records.",
      "Implemented a flexible pay-per-use gym access model.",
      "Applied multithreading and concurrency with Express.js in a Linux environment to improve backend performance."
    ],
    tech: [
      "React", "React Native", "Node.js", "Express",
      "MongoDB", "Tailwind CSS", "Artificial Intelligence", "Linux"
    ],
    github: "https://github.com/saifulhaq786/gymzy-aggregator.git",
    live: "https://gymzyfit.vercel.app/"
  },
  {
    id: "clinic-ms",
    code: "MK-03 // DATA & RBAC",
    title: "Clinic Management System",
    period: "Mar 2026 – Apr 2026",
    type: "Individual Project",
    categories: ["fullstack"],
    metricValue: "100+",
    metricLabel: "patient records · 80% less manual data entry",
    summary:
      "Secure healthcare operations system managing patients, appointments, and doctors with MySQL CRUD workflows, role-based access control, and video-based data visualization.",
    highlights: [
      "Developed a Clinic Management System to manage 100+ patient records, appointments, and doctor details.",
      "Integrated MySQL with CRUD operations, reducing manual data entry by 80%.",
      "Applied OOP, SQL, and role-based authentication for secure data management.",
      "Implemented video processing features to enhance patient data visualization."
    ],
    tech: [
      "React", "Node.js", "Express", "MySQL", "MongoDB",
      "Tailwind CSS", "Artificial Intelligence", "OOP", "RBAC"
    ],
    github: "https://github.com/saifulhaq786/clinic-management-system",
    live: "https://elite-clinic-management.vercel.app/"
  }
];

export const PALETTE_SWATCHES = [
  { hex: "#D1282C", name: "Crimson Armor", role: "Primary Action / Accents" },
  { hex: "#D5BF61", name: "Champagne Gold", role: "Alloy Trim / Display Highlights" },
  { hex: "#CDE7EE", name: "Arc Reactor Ice", role: "HUD Glow / Interactive Focus" },
  { hex: "#520606", name: "Obsidian Maroon", role: "Deep Chassis / Surface Base" }
];
