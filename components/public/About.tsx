"use client";

import { useState } from "react";
import type { Resume } from "@/lib/types";
import Floppy from "./Floppy";
import ResumeModal from "./ResumeModal";
import { portraitStyle, Reveal, RichText, useConfig } from "./ctx";

export default function About({ resume }: { resume: Resume | null }) {
  const c = useConfig();
  const a = c.about;
  const [open, setOpen] = useState(false);

  const facts = [
    [a.labels.location, a.location],
    [a.labels.languages, a.languages],
    [a.labels.nickname, a.nickname],
    [a.labels.hobbies, a.hobbies],
    [a.labels.years, a.years],
  ].filter(([, v]) => v);

  return (
    <div>
      {/* torn paper strip with the floppy disk pinned on it */}
      <div className="relative mb-36 sm:mb-24">
        <div className="torn flex h-20 items-center justify-end px-5 sm:h-28 sm:px-12">
          <h2 className="font-display text-4xl lowercase text-black sm:text-6xl md:text-7xl" style={{ letterSpacing: "0.04em" }}>
            {a.stripText}
          </h2>
        </div>
        <div className="absolute left-3 top-[-1rem] z-20 sm:left-10 sm:top-[-2.2rem]">
          <Floppy config={c} onOpen={() => setOpen(true)} />
        </div>
      </div>

      <div className="mx-auto grid w-full max-w-[var(--container)] gap-10 px-5 sm:px-8 lg:grid-cols-[minmax(0,340px)_1fr]">
        {/* photo */}
        <Reveal className="order-2 lg:order-1">
          <div className="relative mx-auto w-full max-w-sm lg:mt-6">
            <div className="glass overflow-hidden !rounded-[var(--glass-radius)] p-2">
              {a.photo ? (
                // eslint-disable-next-line @next/next/no-img-element
                <div className="w-full overflow-hidden rounded-[calc(var(--glass-radius)-8px)] bg-white/5" style={{ aspectRatio: a.photoRatio }}>
                  <img src={a.photo} alt={a.name} loading="lazy" className="h-full w-full" style={portraitStyle(a)} />
                </div>
              ) : (
                <div style={{ aspectRatio: a.photoRatio }} className="flex w-full items-center justify-center rounded-[calc(var(--glass-radius)-8px)] bg-gradient-to-br from-[var(--c-primary)]/30 to-transparent text-center text-sm text-[var(--c-muted)]">
                  Upload your photo in
                  <br />
                  Admin → Profile Images
                </div>
              )}
            </div>
            {a.sticker && (
              <span className="font-display absolute -right-3 top-10 -rotate-6 bg-[var(--c-primary)] px-3 py-1 text-xl tracking-wide shadow-lg shadow-black/50">{a.sticker}</span>
            )}
          </div>
        </Reveal>

        {/* text */}
        <div className="order-1 min-w-0 lg:order-2">
          <Reveal>
            <div className="flex flex-wrap items-end gap-x-10 gap-y-5">
              <div>
                <h3 className="font-display text-6xl uppercase leading-[0.95] sm:text-7xl">{a.name}</h3>
                <p className="mt-2 text-lg font-medium uppercase tracking-wide">{a.title}</p>
              </div>
              <dl className="grid min-w-[260px] flex-1 grid-cols-2 gap-x-8 gap-y-3 text-sm sm:grid-cols-3">
                {facts.map(([k, v]) => (
                  <div key={k}>
                    <dt className="font-semibold">{k}</dt>
                    <dd className="text-[var(--c-muted)]">{v}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </Reveal>

          <Reveal delay={0.1}>
            <div className="glass mt-8 space-y-4 p-6 text-[0.98rem] leading-relaxed text-white/80 sm:p-8">
              <p><RichText text={a.intro} /></p>
              {a.intro2 && <p><RichText text={a.intro2} /></p>}
              {a.philosophy && (
                <blockquote className="border-l-2 border-[var(--c-accent)] pl-4 italic text-white/90">
                  <span className="not-italic text-xs uppercase tracking-widest text-[var(--c-accent)]">{a.labels.philosophy}</span>
                  <br />“{a.philosophy}”
                </blockquote>
              )}
            </div>
          </Reveal>
        </div>
      </div>

      <ResumeModal open={open} onClose={() => setOpen(false)} resume={resume} config={c} />
    </div>
  );
}
