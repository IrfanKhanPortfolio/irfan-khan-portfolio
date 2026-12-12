import type { SiteConfig, SiteData } from "./types";

export const DEFAULT_CONFIG: SiteConfig = {
  siteOnline: true,
  theme: { bg: "#080B12", primary: "#075BFF", accent: "#168BFF", text: "#FFFFFF", muted: "#9AA4B8", texture: 40, glowHero: 60 },
  fonts: { display: "Anton", body: "Inter", script: "Mrs Saint Delafield", baseSize: 16, displayTracking: -1 },
  glass: { opacity: 8, blur: 18, borderOpacity: 22, glow: 35, shadow: 50, radius: 22, tint: "blue", highlight: true },
  layout: { container: 1180, gap: 28, sectionPadY: 96, buttonStyle: "pill", buttonHover: "glow" },
  animation: { enabled: true, speed: 1, tilt: 10, hover: true },
  sections: [
    { id: "hero", label: "Hero", enabled: true, bgColor: "", bgImage: "", padY: 0 },
    { id: "about", label: "About Me", enabled: true, bgColor: "", bgImage: "", padY: 0 },
    { id: "gallery", label: "My Design", enabled: true, bgColor: "", bgImage: "", padY: 0 },
    { id: "experience", label: "Experience", enabled: true, bgColor: "", bgImage: "", padY: 0 },
    { id: "skills", label: "Software & Skills", enabled: true, bgColor: "", bgImage: "", padY: 0 },
    { id: "services", label: "Services", enabled: true, bgColor: "", bgImage: "", padY: 0 },
    { id: "contact", label: "Contact", enabled: true, bgColor: "", bgImage: "", padY: 0 },
  ],
  hero: {
    brand: "YOUR BRAND",
    designation: "DIGITAL MARKETER & GRAPHIC DESIGNER",
    title: "PORTFOLIO",
    logoMark: "B",
    edition: "2021 – 2026",
    image: "",
    imageX: 50,
    imageY: 62,
    imageScale: 70,
    imageRotate: -8,
    imageGrayscale: true,
    bgImage: "/defaults/hero-background.jpg", // bundled original; replace or remove in Admin → Profile & images
    bgOverlay: 55,
    bgX: 50, bgY: 35, bgZoom: 100,
    bgMobileX: 48, bgMobileY: 30, bgMobileZoom: 100,
    titleSize: 12,
    height: 0,
    showChecker: true,
  },
  phone: {
    enabled: true,
    image: "",
    fit: "cover",
    scale: 100,
    x: 0,
    y: 0,
    size: 250,
    rotateY: -24,
    rotateX: 8,
    rotateZ: 3,
    thickness: 16,
    frameColor: "#0a0c12",
    edgeColor: "#e9eef7",
    interactive: true,
    strength: 14,
    reflections: true,
    float: true,
  },
  about: {
    stripText: "about me",
    name: "YOUR NAME",
    title: "Digital Marketing & Graphic Designer",
    intro: "Hi, I am a **digital marketer and graphic designer**. I help brands look sharp and grow with campaigns that connect creative craft to real results.",
    intro2: "I believe in honest work, clear thinking and a little obsession with perfection. I always set goals to move forward.",
    years: "3+ years",
    location: "Your City",
    languages: "English",
    nickname: "Your Nickname",
    hobbies: "Photography · Podcasts",
    philosophy: "Good design is clear, honest and built to be remembered.",
    photo: "/defaults/profile-portrait.png", // bundled original; replace or remove in Admin → Profile & images
    photoFit: "cover",
    photoRatio: "4/5",
    photoZoom: 100,
    photoX: 50,
    photoY: 40,
    sticker: "HELLO",
    labels: { location: "Live in", languages: "Language", nickname: "Nickname", hobbies: "Hobbies", years: "Experience", philosophy: "Philosophy" },
  },
  floppy: {
    color: "#3F63C8",
    scriptName: "Your Name",
    title: "RESUME",
    year: "2026",
    coverImage: "",
    size: 220,
    rotate: -12,
    offsetX: 0,
    offsetY: 0,
    tilt: true,
    hoverFloat: true,
    hint: "Click to open my resume",
    modalTitle: "Resume",
    modalText: "My latest CV — preview it here, or download a copy.",
  },
  headings: {
    galleryEyebrow: "Selected work",
    gallery: "my design",
    experience: "EXPERIENCES",
    skills: "SKILLS",
    software: "SOFTWARE",
    services: "SERVICES",
    servicesIntro: "What I can do for your brand.",
    contact: "CONTACT",
    contactIntro: "Have a project in mind? Let's talk.",
  },
  gallery: { layout: "carousel", cardWidth: 260, cardHeight: 360, depth: 140, angle: 28, spacing: 150, showSearch: true },
  contact: { email: "", phone: "", whatsapp: "", formEnabled: true, successMessage: "Thanks! Your message has been sent." },
  seo: { title: "Portfolio — Digital Marketer & Graphic Designer", description: "Portfolio of a digital marketer and graphic designer: branding, social media, campaigns and video.", keywords: "graphic design, digital marketing, branding, portfolio", ogImage: "", index: true, canonical: "" },
  footer: { text: "© All rights reserved.", showAdminLink: true },
};

export function emptyData(config: SiteConfig = DEFAULT_CONFIG): SiteData {
  return { config, categories: [], projects: [], experiences: [], skills: [], services: [], socials: [], resume: null };
}

/** Deep-merge stored config over defaults so new settings always have a value. */
export function mergeConfig(stored: unknown, base: SiteConfig = DEFAULT_CONFIG): SiteConfig {
  const merge = (d: any, s: any): any => {
    if (Array.isArray(d)) return Array.isArray(s) ? s : d;
    if (d && typeof d === "object") {
      const out: any = { ...d };
      if (s && typeof s === "object") for (const k of Object.keys(d)) out[k] = merge(d[k], s[k]);
      return out;
    }
    return s === undefined || s === null ? d : s;
  };
  const merged = merge(base, stored) as SiteConfig;
  // make sure every known section exists exactly once
  const known = base.sections;
  const seen = new Set<string>();
  const sections = merged.sections.filter((s) => known.some((k) => k.id === s.id) && !seen.has(s.id) && seen.add(s.id));
  for (const k of known) if (!seen.has(k.id)) sections.push(k);
  merged.sections = sections.map((s) => ({ ...known.find((k) => k.id === s.id)!, ...s }));
  return merged;
}
