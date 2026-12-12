"use client";

import { motion } from "framer-motion";
import { createContext, useContext, type ReactNode } from "react";
import type { SiteConfig } from "@/lib/types";
import { DEFAULT_CONFIG } from "@/lib/defaults";

export const ConfigCtx = createContext<SiteConfig>(DEFAULT_CONFIG);
export const useConfig = () => useContext(ConfigCtx);

/** Fade/slide in when scrolled into view. Does nothing when animations are disabled. */
export function Reveal({ children, delay = 0, y = 28, className = "", as = "div" }: { children: ReactNode; delay?: number; y?: number; className?: string; as?: "div" | "li" | "section" }) {
  const { animation } = useConfig();
  const Tag = motion[as];
  if (!animation.enabled) return <Tag className={className}>{children}</Tag>;
  return (
    <Tag
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.7 * (1 / Math.max(animation.speed, 0.1)), delay: delay / Math.max(animation.speed, 0.1), ease: [0.2, 0.8, 0.2, 1] }}
    >
      {children}
    </Tag>
  );
}

/** Renders **bold** segments inside a string. */
export function RichText({ text }: { text: string }) {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return (
    <>
      {parts.map((p, i) => (p.startsWith("**") && p.endsWith("**") ? <strong key={i} className="font-semibold text-white">{p.slice(2, -2)}</strong> : <span key={i}>{p}</span>))}
    </>
  );
}

export function SectionTitle({ children, eyebrow }: { children: ReactNode; eyebrow?: string }) {
  return (
    <div className="mb-10 flex items-end gap-5">
      <div className="shrink-0">
        {eyebrow && <p className="mb-2 text-xs uppercase tracking-[0.3em] text-[var(--c-accent)]">{eyebrow}</p>}
        <h2 className="font-display text-4xl uppercase sm:text-5xl">{children}</h2>
      </div>
      <div className="mb-3 h-px flex-1 bg-gradient-to-r from-white/50 to-transparent" />
    </div>
  );
}

/** Shared styling for the profile portrait (fit, zoom, focal point) used in About and the hero card. */
export function portraitStyle(a: SiteConfig["about"]): React.CSSProperties {
  const pos = `${a.photoX}% ${a.photoY}%`;
  return { objectFit: a.photoFit, objectPosition: pos, transform: a.photoZoom > 100 ? `scale(${a.photoZoom / 100})` : undefined, transformOrigin: pos };
}
