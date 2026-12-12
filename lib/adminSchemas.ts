import { BODY_FONTS, DISPLAY_FONTS, SCRIPT_FONTS } from "./theme";

export type Opt = { value: string; label: string };
export type FieldDef =
  | { type: "heading"; path: string; label: string; help?: string }
  | { type: "image"; path: string; label: string; help?: string; preset?: string }
  | { type: "text" | "textarea" | "color" | "toggle"; path: string; label: string; help?: string; placeholder?: string }
  | { type: "number" | "range"; path: string; label: string; min: number; max: number; step?: number; unit?: string; help?: string }
  | { type: "select"; path: string; label: string; options: Opt[]; help?: string };

const opts = (a: string[]): Opt[] => a.map((v) => ({ value: v, label: v }));

export const HERO_FIELDS: FieldDef[] = [
  { type: "text", path: "hero.brand", label: "Brand name (top-left)" },
  { type: "text", path: "hero.designation", label: "Professional designation (top-right)" },
  { type: "text", path: "hero.title", label: "Giant headline", help: "Usually PORTFOLIO." },
  { type: "text", path: "hero.logoMark", label: "Logo mark / monogram (bottom-left)" },
  { type: "text", path: "hero.edition", label: "Edition / year indicator", placeholder: "2021 – 2026" },
  { type: "image", path: "hero.image", label: "Floating cut-out photo", help: "A transparent PNG works best. It is shown in black & white overlapping the headline." },
  { type: "toggle", path: "hero.imageGrayscale", label: "Force black & white" },
  { type: "range", path: "hero.imageX", label: "Photo position — horizontal", min: 0, max: 100, unit: "%" },
  { type: "range", path: "hero.imageY", label: "Photo position — vertical", min: 0, max: 100, unit: "%" },
  { type: "range", path: "hero.imageScale", label: "Photo size", min: 10, max: 130, unit: "%" },
  { type: "range", path: "hero.imageRotate", label: "Photo rotation", min: -45, max: 45, unit: "°" },
  { type: "range", path: "hero.titleSize", label: "Headline size", min: 6, max: 30, unit: "vw" },
  { type: "range", path: "hero.height", label: "Minimum hero height (0 = compact, fits content)", min: 0, max: 140, unit: "vh" },
  { type: "image", path: "hero.bgImage", label: "Hero background image", preset: "/defaults/hero-background.jpg", help: "More controls (position, zoom, overlay, phone settings) are in Profile & images." },
  { type: "toggle", path: "hero.showChecker", label: "Show checkerboard corner" },
];

export const PHONE_FIELDS: FieldDef[] = [
  { type: "toggle", path: "phone.enabled", label: "Show the 3D smartphone in the hero" },
  { type: "image", path: "phone.image", label: "Phone screen image (screenshot)", help: "Portrait screenshots work best (e.g. an Instagram profile, a design, a campaign). Use Replace to swap it any time, Remove to clear it. Up to 50 MB." },
  { type: "select", path: "phone.fit", label: "How the image fits the screen", options: [{ value: "cover", label: "Fill screen (crop edges)" }, { value: "contain", label: "Fit whole image (no crop)" }, { value: "width", label: "Full width, top-aligned (tall screenshots)" }] },
  { type: "range", path: "phone.scale", label: "Image zoom", min: 50, max: 250, unit: "%" },
  { type: "range", path: "phone.x", label: "Image position — horizontal", min: -100, max: 100, unit: "%" },
  { type: "range", path: "phone.y", label: "Image position — vertical", min: -100, max: 100, unit: "%", help: "With 'Full width, top-aligned', move this to scroll down a tall screenshot." },
  { type: "range", path: "phone.size", label: "Phone size", min: 180, max: 420, unit: "px" },
  { type: "range", path: "phone.rotateY", label: "Resting angle — turn left/right", min: -45, max: 45, unit: "°" },
  { type: "range", path: "phone.rotateX", label: "Resting angle — tip forward/back", min: -25, max: 25, unit: "°" },
  { type: "range", path: "phone.rotateZ", label: "Resting angle — lean", min: -15, max: 15, unit: "°" },
  { type: "range", path: "phone.thickness", label: "Phone thickness (side edge)", min: 4, max: 30, unit: "px" },
  { type: "color", path: "phone.frameColor", label: "Front bezel colour" },
  { type: "color", path: "phone.edgeColor", label: "Side edge colour" },
  { type: "toggle", path: "phone.interactive", label: "Tilt toward the cursor / finger" },
  { type: "range", path: "phone.strength", label: "Tilt strength", min: 0, max: 30, unit: "°" },
  { type: "toggle", path: "phone.reflections", label: "Glass reflections" },
  { type: "toggle", path: "phone.float", label: "Gentle floating motion" },
];

export const ABOUT_FIELDS: FieldDef[] = [
  { type: "text", path: "about.stripText", label: "Strip heading", placeholder: "about me" },
  { type: "text", path: "about.name", label: "Full name" },
  { type: "text", path: "about.title", label: "Professional title" },
  { type: "textarea", path: "about.intro", label: "Introduction", help: "Wrap text in **double asterisks** to make it bold." },
  { type: "textarea", path: "about.intro2", label: "Second paragraph" },
  { type: "text", path: "about.years", label: "Years of experience" },
  { type: "text", path: "about.location", label: "Location" },
  { type: "text", path: "about.languages", label: "Languages" },
  { type: "text", path: "about.nickname", label: "Nickname" },
  { type: "text", path: "about.hobbies", label: "Hobbies" },
  { type: "textarea", path: "about.philosophy", label: "Personal philosophy" },
  { type: "text", path: "about.sticker", label: "Photo sticker text", help: "Leave empty to hide." },
  { type: "text", path: "about.labels.location", label: "Label: location" },
  { type: "text", path: "about.labels.languages", label: "Label: languages" },
  { type: "text", path: "about.labels.nickname", label: "Label: nickname" },
  { type: "text", path: "about.labels.hobbies", label: "Label: hobbies" },
  { type: "text", path: "about.labels.years", label: "Label: experience" },
  { type: "text", path: "about.labels.philosophy", label: "Label: philosophy" },
];

export const HERO_BG_PRESET = "/defaults/hero-background.jpg";
export const PORTRAIT_PRESET = "/defaults/profile-portrait.png";

export const IMAGE_FIELDS: FieldDef[] = [
  { type: "heading", path: "", label: "Hero background image (landscape)", help: "Shown behind the whole hero. Upload to add, Replace to swap, Remove to clear. Changes appear in the live preview; the public site updates only after Publish." },
  { type: "image", path: "hero.bgImage", label: "Hero background", preset: HERO_BG_PRESET, help: "Landscape photo, up to 50 MB. 'Use original supplied photo' restores the bundled original." },
  { type: "range", path: "hero.bgOverlay", label: "Readability overlay (darkness)", min: 0, max: 90, unit: "%", help: "Raise it if text is hard to read over the photo." },
  { type: "range", path: "hero.bgX", label: "Desktop & tablet — focus horizontal", min: 0, max: 100, unit: "%" },
  { type: "range", path: "hero.bgY", label: "Desktop & tablet — focus vertical", min: 0, max: 100, unit: "%" },
  { type: "range", path: "hero.bgZoom", label: "Desktop & tablet — zoom", min: 100, max: 250, unit: "%" },
  { type: "range", path: "hero.bgMobileX", label: "Phone — focus horizontal", min: 0, max: 100, unit: "%" },
  { type: "range", path: "hero.bgMobileY", label: "Phone — focus vertical", min: 0, max: 100, unit: "%" },
  { type: "range", path: "hero.bgMobileZoom", label: "Phone — zoom", min: 100, max: 250, unit: "%" },
  { type: "heading", path: "", label: "Profile portrait (About me + hero card)", help: "Your front-facing photo. Zoom and move it until your face is centred in the frame." },
  { type: "image", path: "about.photo", label: "Profile portrait", preset: PORTRAIT_PRESET, help: "Use original supplied photo restores the bundled original." },
  { type: "select", path: "about.photoFit", label: "Fit", options: [{ value: "cover", label: "Fill frame (crop edges)" }, { value: "contain", label: "Show whole photo (no crop)" }] },
  { type: "select", path: "about.photoRatio", label: "Frame shape", options: [{ value: "4/5", label: "Portrait 4:5" }, { value: "3/4", label: "Portrait 3:4" }, { value: "1/1", label: "Square" }] },
  { type: "range", path: "about.photoZoom", label: "Portrait zoom", min: 100, max: 300, unit: "%" },
  { type: "range", path: "about.photoX", label: "Portrait position — horizontal", min: 0, max: 100, unit: "%" },
  { type: "range", path: "about.photoY", label: "Portrait position — vertical", min: 0, max: 100, unit: "%" },
  { type: "heading", path: "", label: "Other images" },
  { type: "image", path: "hero.image", label: "Hero floating cut-out photo" },
  { type: "image", path: "phone.image", label: "Smartphone screen screenshot" },
  { type: "image", path: "floppy.coverImage", label: "Floppy disk cover image (replaces the drawn disk)" },
  { type: "image", path: "seo.ogImage", label: "Social share image (Open Graph)" },
];

export const FLOPPY_FIELDS: FieldDef[] = [
  { type: "text", path: "floppy.scriptName", label: "Handwritten name on label" },
  { type: "text", path: "floppy.title", label: "Label title", placeholder: "RESUME" },
  { type: "text", path: "floppy.year", label: "Label year" },
  { type: "color", path: "floppy.color", label: "Disk colour" },
  { type: "image", path: "floppy.coverImage", label: "Custom floppy cover image (optional)", help: "Replaces the drawn disk with your own artwork." },
  { type: "range", path: "floppy.size", label: "Size", min: 120, max: 400, unit: "px" },
  { type: "range", path: "floppy.rotate", label: "Rotation", min: -45, max: 45, unit: "°" },
  { type: "range", path: "floppy.offsetX", label: "Position — horizontal nudge", min: -200, max: 200, unit: "px" },
  { type: "range", path: "floppy.offsetY", label: "Position — vertical nudge", min: -120, max: 120, unit: "px" },
  { type: "toggle", path: "floppy.tilt", label: "3D tilt follows mouse" },
  { type: "toggle", path: "floppy.hoverFloat", label: "Float up on hover" },
  { type: "text", path: "floppy.hint", label: "Hint under the disk" },
  { type: "text", path: "floppy.modalTitle", label: "Resume window title" },
  { type: "text", path: "floppy.modalText", label: "Text shown when no resume is published" },
];

export const CONTACT_FIELDS: FieldDef[] = [
  { type: "text", path: "contact.email", label: "Email address" },
  { type: "text", path: "contact.phone", label: "Phone number" },
  { type: "text", path: "contact.whatsapp", label: "WhatsApp number", help: "International format, e.g. +8801XXXXXXXXX." },
  { type: "text", path: "headings.contact", label: "Section heading" },
  { type: "text", path: "headings.contactIntro", label: "Intro line" },
  { type: "toggle", path: "contact.formEnabled", label: "Show contact form" },
  { type: "text", path: "contact.successMessage", label: "Message shown after sending" },
];

export const HEADING_FIELDS: FieldDef[] = [
  { type: "text", path: "headings.galleryEyebrow", label: "Gallery eyebrow text" },
  { type: "text", path: "headings.gallery", label: "Gallery heading" },
  { type: "text", path: "headings.experience", label: "Experience heading" },
  { type: "text", path: "headings.software", label: "Software heading" },
  { type: "text", path: "headings.skills", label: "Skills heading" },
  { type: "text", path: "headings.services", label: "Services heading" },
  { type: "text", path: "headings.servicesIntro", label: "Services intro" },
  { type: "text", path: "footer.text", label: "Footer text" },
  { type: "toggle", path: "footer.showAdminLink", label: "Show small “Admin” link in the footer" },
];

export const TYPO_FIELDS: FieldDef[] = [
  { type: "select", path: "fonts.display", label: "Display font (headlines)", options: opts(DISPLAY_FONTS) },
  { type: "select", path: "fonts.body", label: "Body font", options: opts(BODY_FONTS) },
  { type: "select", path: "fonts.script", label: "Handwriting font (floppy label)", options: opts(SCRIPT_FONTS) },
  { type: "range", path: "fonts.baseSize", label: "Base font size", min: 13, max: 22, unit: "px" },
  { type: "range", path: "fonts.displayTracking", label: "Headline letter spacing", min: -5, max: 15, unit: "/100 em" },
  { type: "range", path: "hero.titleSize", label: "Hero headline size", min: 8, max: 30, unit: "vw" },
];

export const THEME_FIELDS: FieldDef[] = [
  { type: "color", path: "theme.bg", label: "Background" },
  { type: "color", path: "theme.primary", label: "Primary (electric blue)" },
  { type: "color", path: "theme.accent", label: "Accent (royal blue)" },
  { type: "color", path: "theme.text", label: "Text" },
  { type: "color", path: "theme.muted", label: "Soft grey text" },
  { type: "range", path: "theme.texture", label: "Grain / texture intensity", min: 0, max: 100, unit: "%" },
  { type: "range", path: "theme.glowHero", label: "Hero blue glow", min: 0, max: 100, unit: "%" },
];

export const GLASS_FIELDS: FieldDef[] = [
  { type: "range", path: "glass.opacity", label: "Glass transparency (fill)", min: 0, max: 40, unit: "%" },
  { type: "range", path: "glass.blur", label: "Blur intensity", min: 0, max: 40, unit: "px" },
  { type: "range", path: "glass.borderOpacity", label: "Border opacity", min: 0, max: 60, unit: "%" },
  { type: "range", path: "glass.glow", label: "Blue glow", min: 0, max: 100 },
  { type: "range", path: "glass.shadow", label: "Shadow depth", min: 0, max: 100 },
  { type: "range", path: "glass.radius", label: "Corner radius", min: 0, max: 48, unit: "px" },
  { type: "select", path: "glass.tint", label: "Glass tint", options: [{ value: "blue", label: "Blue" }, { value: "white", label: "White" }, { value: "black", label: "Smoked black" }] },
  { type: "toggle", path: "glass.highlight", label: "Soft inner highlight" },
];

export const LAYOUT_FIELDS: FieldDef[] = [
  { type: "range", path: "layout.container", label: "Content width", min: 900, max: 1600, step: 10, unit: "px" },
  { type: "range", path: "layout.sectionPadY", label: "Default section padding (top/bottom)", min: 0, max: 220, unit: "px" },
  { type: "range", path: "layout.gap", label: "Gap between cards", min: 8, max: 64, unit: "px" },
  { type: "select", path: "layout.buttonStyle", label: "Button shape", options: [{ value: "pill", label: "Pill" }, { value: "rounded", label: "Rounded" }, { value: "square", label: "Square" }] },
  { type: "select", path: "layout.buttonHover", label: "Button hover effect", options: [{ value: "glow", label: "Blue glow" }, { value: "lift", label: "Lift" }, { value: "fill", label: "White fill" }] },
  { type: "select", path: "gallery.layout", label: "Portfolio gallery layout", options: [{ value: "carousel", label: "3D card carousel" }, { value: "grid", label: "Grid" }] },
  { type: "range", path: "gallery.cardWidth", label: "Carousel card width", min: 160, max: 420, unit: "px" },
  { type: "range", path: "gallery.cardHeight", label: "Carousel card height", min: 220, max: 560, unit: "px" },
  { type: "range", path: "gallery.spacing", label: "Carousel card spacing", min: 60, max: 260, unit: "px" },
  { type: "range", path: "gallery.depth", label: "Carousel depth", min: 0, max: 400, unit: "px" },
  { type: "range", path: "gallery.angle", label: "Carousel side-card angle", min: 0, max: 60, unit: "°" },
  { type: "toggle", path: "gallery.showSearch", label: "Show project search box" },
];

export const ANIM_FIELDS: FieldDef[] = [
  { type: "toggle", path: "animation.enabled", label: "Enable animations", help: "Turns entrance, scroll and carousel motion on or off." },
  { type: "range", path: "animation.speed", label: "Animation speed", min: 0.4, max: 2.5, step: 0.1, unit: "×" },
  { type: "range", path: "animation.tilt", label: "Floppy disk 3D tilt strength", min: 0, max: 25, unit: "°" },
  { type: "toggle", path: "animation.hover", label: "Card hover lift & glow" },
];

export const SEO_FIELDS: FieldDef[] = [
  { type: "text", path: "seo.title", label: "Page title" },
  { type: "textarea", path: "seo.description", label: "Meta description" },
  { type: "text", path: "seo.keywords", label: "Keywords (comma separated)" },
  { type: "image", path: "seo.ogImage", label: "Social share image" },
  { type: "text", path: "seo.canonical", label: "Canonical URL (optional)", placeholder: "https://yourname.com" },
  { type: "toggle", path: "seo.index", label: "Allow search engines to index the site" },
];

/* ---------- collection field schemas ---------- */
export type ColField =
  | { key: string; label: string; type: "text" | "textarea" | "toggle" | "image"; placeholder?: string; help?: string }
  | { key: string; label: string; type: "number"; min: number; max: number }
  | { key: string; label: string; type: "select"; options: Opt[] };

export const ICON_CHOICES = ["palette", "layers", "pen", "megaphone", "globe", "target", "chart", "film", "camera", "sparkles", "code", "mail"];
export const SOCIAL_PLATFORMS = ["facebook", "instagram", "linkedin", "behance", "dribbble", "youtube", "tiktok", "twitter", "whatsapp", "link"];
