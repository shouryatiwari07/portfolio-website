import * as THREE from "three";

export interface ExperienceMilestone {
  point: THREE.Vector3;
  year: string;
  title: string;
  subtitle: string;
  position: "left" | "right";
}

export interface ProjectItem {
  title: string;
  date: string;
  subtext: string;
  slug: string;
  url: string;
  stack: string[];
  highlights: string[];
  repoUrl?: string;
  /** The deployed site, when there is one. Vercel links win over the rest. */
  liveUrl?: string;
  isVercel?: boolean;
  /** Preview image for projects that come straight from GitHub. */
  image?: string;
  /** True when this card was built from a GitHub repository. */
  fromRepo?: boolean;
}

/** How many project slots the Systems Lab arc shows; unused ones stay empty. */
export const PROJECT_SLOTS = 6;

/**
 * Optional fixes for the automatic repo sync, keyed by repository name:
 * a live URL GitHub can't see, or a repository to leave off the site.
 */
export const REPO_OVERRIDES: Record<string, { liveUrl?: string; hide?: boolean }> = {};

export interface SocialLinkItem {
  name: string;
  hoverText: string;
  icon: string;
  url: string;
}

export const DEVELOPER_PROFILE = {
  name: "Shourya Tiwari",
  heroSubtitle: "SYSTEMS · C & C++ · AI CODING",
  email: "shourya.tiwari.systems@gmail.com",
  github: "shouryatiwari07",
  location: "India",
  bio: "Developer passionate about C, C++, and exploring AI coding. I started programming in C and C++ back in 8th grade, building an early curiosity for pointers, memory mechanics, and how software works under the hood.",
};

export const TUNNEL_COPY = {
  frontWallPrimary: "SYSTEMS & AI",
  frontWallSecondary: "C & C++ DEVELOPER",
  leftWallTop: "LOW-LEVEL. CURIOUS.",
  leftWallBottom: "AI CODING. AGENTS.",
  rightWallTop: "3D WEB. MECHANICS.",
  rightWallBottom: "OPEN TO LEARNING.",
};

export const EXPERIENCE_MILESTONES: ExperienceMilestone[] = [
  {
    point: new THREE.Vector3(0, 0, 0),
    year: "8TH GRADE",
    title: "C & C++ Core",
    subtitle: "Pointers, Memory & OOP",
    position: "right",
  },
  {
    point: new THREE.Vector3(-4, -4, -3),
    year: "STACK",
    title: "Python & TS",
    subtitle: "Next.js, Automation & REA",
    position: "left",
  },
  {
    point: new THREE.Vector3(-3, -1, -6),
    year: "DEVOS",
    title: "AI Browser",
    subtitle: "Chromium Sandbox & Jarvis",
    position: "left",
  },
  {
    point: new THREE.Vector3(0, -1, -10),
    year: "MOTION",
    title: "AI & 3D Web",
    subtitle: "Master Blaster & Three.js",
    position: "left",
  },
  {
    point: new THREE.Vector3(1, 1, -12),
    year: new Date().toLocaleDateString("en-US", { year: "numeric" }),
    title: "Open to Learn",
    subtitle: "AI Agents, WASM & CUDA",
    position: "right",
  },
];

export const PROJECT_SHOWCASES: ProjectItem[] = [
  {
    title: "DevOS",
    date: "AI Browser",
    subtext:
      "Chromium-based AI developer browser with Brave-style Shields, Slop Repair Engine & Jarvis loop.",
    slug: "devos",
    url: "/showcase/devos",
    stack: ["Electron", "Chromium", "TypeScript", "Permissions Broker"],
    highlights: [
      "Isolated WebContentsView tabs with contextIsolation & sandbox",
      "Brave-style ad/tracker Shields + URL telemetry stripping",
      "AI Slop Repair Studio & checkpointed Jarvis autonomous loop",
    ],
    repoUrl: "https://github.com/shouryatiwari07",
  },
  {
    title: "Master Blaster",
    date: "Motion AI",
    subtext:
      "Local AI video-production & frame-engine suite with 21 skills, neural TTS & timed captions.",
    slug: "master-blaster",
    url: "/showcase/master-blaster",
    stack: ["Python", "Playwright", "FFmpeg", "Neural TTS"],
    highlights: [
      "187 visual directions & deterministic frame-index motion engine",
      "Automated English & Hindi neural narration with word-level SRT",
      "Automated frame verification, contact sheets & loudness checks",
    ],
    repoUrl: "https://github.com/shouryatiwari07",
  },
  {
    title: "ReviewApp.ai",
    date: "SaaS Platform",
    subtext:
      "Full-stack AI reputation, automated Google reply workflows, WhatsApp bots & QR commerce.",
    slug: "reviewapp",
    url: "/showcase/reviewapp",
    stack: ["Next.js", "Prisma", "TypeScript", "Playwright"],
    highlights: [
      "Google Business Profile connection & AI review reply automation",
      "Smart NFC / QR physical standees & digital business pages",
      "WhatsApp auto-chatbots for instant booking & lead analytics",
    ],
    repoUrl: "https://github.com/shouryatiwari07",
  },
  {
    title: "3D & Game Worlds",
    date: "3D & Engines",
    subtext:
      "Godot 4.7, Unreal 5.8 open-world experiments & interactive Three.js WebGL scroll scenes.",
    slug: "worlds-3d",
    url: "/showcase/worlds-3d",
    stack: ["Three.js", "React Three Fiber", "Godot 4.7", "Unreal 5.8"],
    highlights: [
      "Interactive 3D scroll choreography, GLB portals & shaders",
      "GTACity250 open-world streaming & AAA crowd/terrain tooling",
      "Whisker Ops tactical WebGL scroll & custom geometry scenes",
    ],
    repoUrl: "https://github.com/shouryatiwari07",
  },
  {
    title: "MotionForge",
    date: "Media Tools",
    subtext:
      "Automated editorial video pipelines: Motion Editor, Lemo-Opuscar & NewsroomTools.",
    slug: "motionforge",
    url: "/showcase/motionforge",
    stack: ["React", "TypeScript", "Remotion", "FFmpeg"],
    highlights: [
      "Match-cut editorial timelines & map zoom motion templates",
      "Automated newsroom research-to-reel production pipelines",
      "Real-time canvas compositing & multi-aspect ratio rendering",
    ],
    repoUrl: "https://github.com/shouryatiwari07",
  },
  {
    title: "About & C++ Core",
    date: "Shourya Tiwari",
    subtext:
      "Started with C & C++ in 8th grade; low-level mechanics, reverse engineering & always learning.",
    slug: "systems-profile",
    url: "/showcase/systems-profile",
    stack: ["C", "C++", "Python", "REA / Reverse Engineering"],
    highlights: [
      "Strong foundations in pointers, memory alignment & algorithms",
      "Hands-on binary/web inspection via REA, Ghidra & JADX",
      "Curious builder exploring WASM, CUDA, PyTorch & agent systems",
    ],
    repoUrl: "https://github.com/shouryatiwari07",
  },
];

export const SOCIAL_LINKS: SocialLinkItem[] = [
  {
    name: "GitHub",
    hoverText: "@shouryatiwari07 · Projects",
    icon: "icons/github.svg",
    url: "https://github.com/shouryatiwari07",
  },
  {
    name: "Twitter",
    hoverText: "@shouryatiwari",
    icon: "icons/twitter.svg",
    url: "https://x.com/shouryatiwari",
  },
  {
    name: "LinkedIn",
    hoverText: "in/shouryatiwari",
    icon: "icons/linkedin.svg",
    url: "https://linkedin.com/in/shouryatiwari",
  },
  {
    name: "Email",
    hoverText: "shourya.tiwari.systems@gmail.com",
    icon: "icons/mail.svg",
    url: "mailto:shourya.tiwari.systems@gmail.com",
  },
];
