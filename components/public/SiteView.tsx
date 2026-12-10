"use client";

import Link from "next/link";
import { useMemo } from "react";
import type { SectionId, SiteData } from "@/lib/types";
import { fontsHref, themeVars } from "@/lib/theme";
import About from "./About";
import { ConfigCtx } from "./ctx";
import Gallery from "./Gallery";
import Hero from "./Hero";
import { ContactSection, ExperienceSection, ServicesSection, SkillsSection } from "./Sections";

/** The whole public site, rendered from data. Used by the live site and by the admin live preview. */
export default function SiteView({ data, preview = false }: { data: SiteData; preview?: boolean }) {
  const c = data.config;
  const vars = useMemo(() => themeVars(c), [c]);

  if (!c.siteOnline && !preview) {
    return (
      <main className="flex min-h-screen items-center justify-center p-8 text-center" style={vars}>
        <div className="glass max-w-md p-10">
          <h1 className="font-display text-4xl uppercase">Back soon</h1>
          <p className="mt-3 text-[var(--c-muted)]">This portfolio is being updated. Please check back shortly.</p>
        </div>
      </main>
    );
  }

  const render: Record<SectionId, React.ReactNode> = {
    hero: <Hero />,
    about: <About resume={data.resume} />,
    gallery: <Gallery projects={data.projects} categories={data.categories} />,
    experience: <ExperienceSection items={data.experiences} />,
    skills: <SkillsSection items={data.skills} />,
    services: <ServicesSection items={data.services} />,
    contact: <ContactSection socials={data.socials} />,
  };

  const enabled = c.sections.filter((s) => s.enabled);
  const nav = enabled.filter((s) => s.id !== "hero");

  return (
    <ConfigCtx.Provider value={c}>
      {/* eslint-disable-next-line @next/next/no-page-custom-font */}
      <link rel="stylesheet" href={fontsHref(c)} />
      <div
        style={vars}
        className={`relative min-h-screen ${c.animation.hover ? "hover-on" : ""} hover-${c.layout.buttonHover}`}
      >
        {nav.length > 0 && (
          <header className="pointer-events-none fixed inset-x-0 top-0 z-50 flex justify-center px-3 pt-3">
            <nav aria-label="Sections" className="glass pointer-events-auto no-scrollbar flex max-w-full gap-1 overflow-x-auto !rounded-full px-2 py-1.5">
              {nav.map((s) => (
                <a key={s.id} href={`#${s.id}`} className="shrink-0 rounded-full px-3 py-1.5 text-xs font-medium text-white/80 transition hover:bg-white/10 hover:text-white sm:text-sm">
                  {s.label}
                </a>
              ))}
            </nav>
          </header>
        )}

        <main>
          {enabled.map((s) => (
            <section
              key={s.id}
              id={s.id}
              aria-label={s.label}
              className="relative overflow-x-clip"
              style={{
                backgroundColor: s.bgColor && !s.bgColor.includes("gradient") ? s.bgColor : undefined,
                backgroundImage: s.bgImage
                  ? `linear-gradient(rgba(8,11,18,.6),rgba(8,11,18,.6)), url(${s.bgImage})`
                  : s.bgColor.includes("gradient")
                    ? s.bgColor
                    : undefined,
                backgroundSize: "cover",
                backgroundPosition: "center",
                paddingTop: s.id === "hero" ? 0 : s.id === "about" ? 0 : s.padY || c.layout.sectionPadY,
                paddingBottom: s.id === "hero" ? 0 : s.padY || c.layout.sectionPadY,
              }}
            >
              {s.id === "about" && <div style={{ height: "calc(var(--pad-y) * 0.2)" }} />}
              {render[s.id]}
            </section>
          ))}
        </main>

        <footer className="border-t border-[var(--glass-border)] px-5 py-8 text-center text-sm text-[var(--c-muted)]">
          <p>{c.footer.text}</p>
          {c.footer.showAdminLink && !preview && (
            <Link href="/admin" className="mt-2 inline-block text-xs opacity-60 hover:opacity-100">
              Admin
            </Link>
          )}
        </footer>
      </div>
    </ConfigCtx.Provider>
  );
}
