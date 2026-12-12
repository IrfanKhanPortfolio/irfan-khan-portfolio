"use client";

import { motion } from "framer-motion";
import Phone from "./Phone";
import { portraitStyle, RichText, useConfig } from "./ctx";

export default function Hero() {
  const c = useConfig();
  const h = c.hero;
  const a = c.about;
  const on = c.animation.enabled;
  const sp = 1 / Math.max(c.animation.speed, 0.1);

  const fade = (delay: number, y = 20) =>
    on ? { initial: { opacity: 0, y }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.8 * sp, delay: delay * sp, ease: [0.2, 0.8, 0.2, 1] as const } } : {};

  return (
    <div className="grain texture-bg relative flex w-full flex-col overflow-hidden" style={{ minHeight: h.height ? `${h.height}vh` : undefined }}>
      {h.bgImage && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={h.bgImage}
          alt=""
          fetchPriority="high"
          className="hero-bg"
          style={{ "--bgx": `${h.bgX}%`, "--bgy": `${h.bgY}%`, "--bgz": h.bgZoom / 100, "--bgxm": `${h.bgMobileX}%`, "--bgym": `${h.bgMobileY}%`, "--bgzm": h.bgMobileZoom / 100 } as React.CSSProperties}
        />
      )}
      {/* readability overlay (strength set in admin) */}
      <div aria-hidden className="absolute inset-0" style={{ background: `linear-gradient(180deg, rgba(8,11,18,${(h.bgOverlay / 100) * 0.9}) 0%, rgba(8,11,18,${(h.bgOverlay / 100) * 0.7}) 45%, rgba(8,11,18,${Math.min(1, (h.bgOverlay / 100) * 1.1)}) 100%)` }} />
      <div className="absolute inset-0" style={{ background: `radial-gradient(70% 55% at 50% 45%, transparent, rgba(8,11,18,${0.15 + (100 - c.theme.glowHero) / 200}))` }} />
      {h.showChecker && <div className="checker absolute -right-6 -top-6 hidden h-40 w-40 rotate-12 opacity-70 [mask-image:radial-gradient(circle_at_100%_0,#000,transparent_72%)] sm:block md:h-56 md:w-56" aria-hidden />}

      <div className="relative z-10 mx-auto flex w-full max-w-[var(--container)] flex-1 flex-col px-5 pb-6 pt-[4.5rem] sm:px-8 sm:pt-20">
        {/* top rail */}
        <motion.div {...fade(0.1, -10)} className="flex items-center gap-4 text-[0.7rem] uppercase sm:text-sm">
          <span className="font-semibold tracking-[0.5em]">{h.brand}</span>
          <span className="h-px flex-1 bg-white/60" />
          <span className="font-display text-right tracking-[0.12em] sm:text-lg">{h.designation}</span>
        </motion.div>

        {/* compact headline + optional floating cut-out photo */}
        <div className="relative flex items-center justify-center py-3 sm:py-4">
          <motion.h1
            {...fade(0.25, 40)}
            className="font-display relative select-none whitespace-nowrap uppercase leading-[0.9]"
            style={{ fontSize: `clamp(2.4rem, ${h.titleSize}vw, ${h.titleSize * 14}px)`, textShadow: "0 0 70px color-mix(in srgb, var(--c-accent) 45%, transparent)" }}
          >
            {h.title}
          </motion.h1>
          {h.image && (
            <motion.div
              className="pointer-events-none absolute z-20"
              style={{ left: `${h.imageX}%`, top: `${h.imageY}%`, width: `${h.imageScale}%`, x: "-50%", y: "-50%", rotate: h.imageRotate }}
              {...(on
                ? { initial: { opacity: 0, scale: 0.85 }, animate: { opacity: 1, scale: 1 }, transition: { duration: 1 * sp, delay: 0.6 * sp } }
                : {})}
            >
              <motion.div animate={on ? { y: [0, -10, 0], rotate: [0, 1.5, 0] } : undefined} transition={{ duration: 7 * sp, repeat: Infinity, ease: "easeInOut" }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={h.image} alt="" className="h-auto w-full object-contain drop-shadow-[0_20px_30px_rgba(0,0,0,.6)]" style={{ filter: h.imageGrayscale ? "grayscale(1) contrast(1.1)" : undefined }} />
              </motion.div>
            </motion.div>
          )}
        </div>

        {/* profile + about, then the 3D phone */}
        <div className={`grid flex-1 items-center gap-8 py-4 sm:gap-10 ${c.phone.enabled ? "lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]" : ""}`}>
          <motion.div {...fade(0.4, 24)} className="glass flex flex-col gap-5 !bg-[rgba(8,11,18,0.58)] p-5 sm:flex-row sm:items-center sm:gap-7 sm:p-7">
            <div className="mx-auto w-36 shrink-0 sm:mx-0 sm:w-44">
              {a.photo ? (
                // eslint-disable-next-line @next/next/no-img-element
                <div className="w-full overflow-hidden rounded-[calc(var(--glass-radius)-6px)] bg-white/5 ring-1 ring-white/20" style={{ aspectRatio: a.photoRatio }}>
                  <img src={a.photo} alt={a.name} className="h-full w-full" style={portraitStyle(a)} />
                </div>
              ) : (
                <div style={{ aspectRatio: a.photoRatio }} className="flex w-full items-center justify-center rounded-[calc(var(--glass-radius)-6px)] bg-gradient-to-br from-[var(--c-primary)]/30 to-transparent p-2 text-center text-[0.65rem] text-[var(--c-muted)]">Upload photo in Admin → Profile &amp; images</div>
              )}
            </div>
            <div className="min-w-0 text-center sm:text-left">
              <h2 className="font-display text-4xl uppercase leading-none sm:text-5xl">{a.name}</h2>
              <p className="mt-2 text-sm font-medium uppercase tracking-wide text-[var(--c-accent)]">{a.title}</p>
              <p className="mt-3 text-[0.92rem] leading-relaxed text-white/75">
                <RichText text={a.intro} />
              </p>
              <div className="mt-4 flex flex-wrap justify-center gap-2 sm:justify-start">
                <a href="#gallery" className="btn">View my work</a>
                <a href="#contact" className="btn btn-ghost">Contact me</a>
              </div>
            </div>
          </motion.div>
          {c.phone.enabled && (
            <motion.div {...fade(0.55, 30)} className="py-2 lg:py-0">
              <Phone config={c} />
            </motion.div>
          )}
        </div>

        {/* bottom rail */}
        <motion.div {...fade(0.5, 10)} className="mt-2 flex items-center gap-4">
          <span className="font-display text-3xl leading-none sm:text-4xl" aria-hidden>
            {h.logoMark}
          </span>
          <span className="h-px flex-1 bg-white/60" />
          <span className="font-display text-base tracking-[0.15em] sm:text-xl">{h.edition}</span>
        </motion.div>
      </div>
    </div>
  );
}
