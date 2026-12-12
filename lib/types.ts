export type SectionId = "hero" | "about" | "gallery" | "experience" | "skills" | "services" | "contact";

export interface SectionCfg {
  id: SectionId;
  label: string;
  enabled: boolean;
  bgColor: string; // "" = transparent
  bgImage: string; // "" = none
  padY: number; // px, 0 = use global
}

export interface SiteConfig {
  siteOnline: boolean;
  theme: { bg: string; primary: string; accent: string; text: string; muted: string; texture: number; glowHero: number };
  fonts: { display: string; body: string; script: string; baseSize: number; displayTracking: number };
  glass: {
    opacity: number; // 0-40 (%)
    blur: number; // px
    borderOpacity: number; // 0-60 (%)
    glow: number; // 0-100
    shadow: number; // 0-100
    radius: number; // px
    tint: "blue" | "white" | "black";
    highlight: boolean;
  };
  layout: {
    container: number;
    gap: number;
    sectionPadY: number;
    buttonStyle: "pill" | "rounded" | "square";
    buttonHover: "glow" | "lift" | "fill";
  };
  animation: { enabled: boolean; speed: number; tilt: number; hover: boolean };
  sections: SectionCfg[];
  hero: {
    brand: string;
    designation: string;
    title: string;
    logoMark: string;
    edition: string;
    image: string;
    imageX: number;
    imageY: number;
    imageScale: number;
    imageRotate: number;
    imageGrayscale: boolean;
    bgImage: string;
    bgOverlay: number; // % dark overlay for readability
    bgX: number; bgY: number; bgZoom: number; // desktop/tablet focal point (%) and zoom (%)
    bgMobileX: number; bgMobileY: number; bgMobileZoom: number; // phones
    titleSize: number;
    height: number;
    showChecker: boolean;
  };
  phone: {
    enabled: boolean;
    image: string; // screenshot shown on the phone screen ("" = placeholder)
    fit: "cover" | "contain" | "width"; // width = full width, top-aligned (tall screenshots)
    scale: number; // % zoom of the screenshot
    x: number; // % horizontal shift of the screenshot
    y: number; // % vertical shift of the screenshot
    size: number; // phone width in px (desktop)
    rotateY: number; // resting angle, deg
    rotateX: number;
    rotateZ: number;
    thickness: number; // side thickness px
    frameColor: string;
    edgeColor: string;
    interactive: boolean; // follow cursor / finger
    strength: number; // 0-30 deg of cursor-driven tilt
    reflections: boolean;
    float: boolean;
  };
  about: {
    stripText: string;
    name: string;
    title: string;
    intro: string;
    intro2: string;
    years: string;
    location: string;
    languages: string;
    nickname: string;
    hobbies: string;
    philosophy: string;
    photo: string;
    photoFit: "cover" | "contain";
    photoRatio: "4/5" | "1/1" | "3/4";
    photoZoom: number; // %
    photoX: number; // focal point %
    photoY: number;
    sticker: string;
    labels: { location: string; languages: string; nickname: string; hobbies: string; years: string; philosophy: string };
  };
  floppy: {
    color: string;
    scriptName: string;
    title: string;
    year: string;
    coverImage: string;
    size: number;
    rotate: number;
    offsetX: number;
    offsetY: number;
    tilt: boolean;
    hoverFloat: boolean;
    hint: string;
    modalTitle: string;
    modalText: string;
  };
  headings: {
    galleryEyebrow: string;
    gallery: string;
    experience: string;
    skills: string;
    software: string;
    services: string;
    servicesIntro: string;
    contact: string;
    contactIntro: string;
  };
  gallery: { layout: "carousel" | "grid"; cardWidth: number; cardHeight: number; depth: number; angle: number; spacing: number; showSearch: boolean };
  contact: { email: string; phone: string; whatsapp: string; formEnabled: boolean; successMessage: string };
  seo: { title: string; description: string; keywords: string; ogImage: string; index: boolean; canonical: string };
  footer: { text: string; showAdminLink: boolean };
}

export interface Category { id: string; name: string; slug: string; sort: number; visible: boolean }
export interface Project {
  id: string; title: string; description: string; category_id: string | null; tags: string[]; client: string;
  project_date: string | null; external_url: string; thumbnail: string; images: string[]; video_url: string;
  featured: boolean; published: boolean; sort: number; created_at: string;
}
export interface Experience {
  id: string; company: string; position: string; period: string; kind: "job" | "freelance" | "client";
  responsibilities: string; achievements: string; sort: number; visible: boolean;
}
export interface Skill { id: string; kind: "software" | "skill"; name: string; level: number; icon_text: string; icon_url: string; sort: number; visible: boolean }
export interface Service { id: string; title: string; description: string; icon: string; sort: number; visible: boolean }
export interface Social { id: string; platform: string; label: string; url: string; sort: number; visible: boolean }
export interface Resume { id: string; title: string; file_path: string; file_url: string; is_public: boolean; created_at: string }
export interface Message { id: string; name: string; email: string; subject: string; message: string; is_read: boolean; created_at: string }

export interface SiteData {
  config: SiteConfig;
  categories: Category[];
  projects: Project[];
  experiences: Experience[];
  skills: Skill[];
  services: Service[];
  socials: Social[];
  resume: Resume | null;
}
