import type { CSSProperties } from "react";
import type { SiteConfig } from "./types";

export const DISPLAY_FONTS = ["Anton", "Bebas Neue", "Oswald", "League Gothic", "Archivo Narrow", "Big Shoulders Display", "Barlow Condensed", "Fjalla One"];
export const BODY_FONTS = ["Inter", "Manrope", "DM Sans", "Space Grotesk", "Plus Jakarta Sans", "Poppins", "Outfit", "Sora"];
export const SCRIPT_FONTS = ["Mrs Saint Delafield", "Caveat", "Homemade Apple", "Reenie Beanie", "Nothing You Could Do", "Over the Rainbow"];

export function hexToRgb(hex: string): [number, number, number] {
  const h = hex.replace("#", "");
  const full = h.length === 3 ? h.split("").map((c) => c + c).join("") : h.padEnd(6, "0");
  const n = parseInt(full.slice(0, 6), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
const rgba = (hex: string, a: number) => {
  const [r, g, b] = hexToRgb(hex);
  return `rgba(${r},${g},${b},${a})`;
};

export function fontsHref(c: SiteConfig): string {
  const fams = Array.from(new Set([c.fonts.display, c.fonts.body, c.fonts.script]));
  const q = fams.map((f) => `family=${f.replace(/ /g, "+")}${f === c.fonts.body ? ":wght@300;400;500;600;700" : ""}`).join("&");
  return `https://fonts.googleapis.com/css2?${q}&display=swap`;
}

/** Turns the config into CSS custom properties used by every component. */
export function themeVars(c: SiteConfig): CSSProperties {
  const g = c.glass;
  const tint = g.tint === "white" ? "#FFFFFF" : g.tint === "black" ? "#000000" : c.theme.accent;
  const o = g.opacity / 100;
  return {
    "--c-bg": c.theme.bg,
    "--c-primary": c.theme.primary,
    "--c-accent": c.theme.accent,
    "--c-text": c.theme.text,
    "--c-muted": c.theme.muted,
    "--c-primary-a": rgba(c.theme.primary, 0.35),
    "--f-display": `"${c.fonts.display}"`,
    "--f-body": `"${c.fonts.body}"`,
    "--f-script": `"${c.fonts.script}"`,
    "--track": `${c.fonts.displayTracking / 100}em`,
    "--glass-bg": rgba(tint, o),
    "--glass-bg-strong": rgba(tint, Math.min(o * 1.8, 0.5)),
    "--glass-blur": `${g.blur}px`,
    "--glass-border": rgba(g.tint === "black" ? "#FFFFFF" : tint, g.borderOpacity / 100),
    "--glass-radius": `${g.radius}px`,
    "--glass-glow": `0 0 ${Math.round(g.glow * 0.7)}px ${rgba(c.theme.accent, g.glow / 220)}`,
    "--glass-shadow": `0 ${Math.round(g.shadow * 0.3)}px ${Math.round(g.shadow * 0.9)}px rgba(0,0,0,${0.25 + g.shadow / 200})`,
    "--glass-highlight": g.highlight ? "inset 0 1px 0 rgba(255,255,255,0.18), inset 0 0 24px rgba(255,255,255,0.03)" : "none",
    "--card-radius": `${g.radius}px`,
    "--btn-radius": c.layout.buttonStyle === "pill" ? "999px" : c.layout.buttonStyle === "rounded" ? "12px" : "2px",
    "--container": `${c.layout.container}px`,
    "--gap": `${c.layout.gap}px`,
    "--pad-y": `${c.layout.sectionPadY}px`,
    "--speed": String(c.animation.enabled ? 1 / Math.max(c.animation.speed, 0.1) : 0),
    "--texture": String(c.theme.texture / 100),
    fontSize: `${c.fonts.baseSize}px`,
  } as CSSProperties;
}

export const btnRadius = (c: SiteConfig) => (c.layout.buttonStyle === "pill" ? "999px" : c.layout.buttonStyle === "rounded" ? "12px" : "2px");
