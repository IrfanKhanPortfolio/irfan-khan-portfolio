"use client";

import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import type { SiteConfig } from "@/lib/types";

/** Interactive 3.5" floppy disk. Built in CSS so colour, size, label and tilt are all configurable. */
export default function Floppy({ config, onOpen, disabled }: { config: SiteConfig; onOpen: () => void; disabled?: boolean }) {
  const f = config.floppy;
  const strength = config.animation.enabled && f.tilt ? config.animation.tilt : 0;
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 150, damping: 16 });
  const sy = useSpring(my, { stiffness: 150, damping: 16 });
  const rotY = useTransform(sx, [-0.5, 0.5], [-strength * 1.6, strength * 1.6]);
  const rotX = useTransform(sy, [-0.5, 0.5], [strength * 1.6, -strength * 1.6]);
  const shineX = useTransform(sx, [-0.5, 0.5], ["10%", "90%"]);

  const onMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    mx.set((e.clientX - r.left) / r.width - 0.5);
    my.set((e.clientY - r.top) / r.height - 0.5);
  };
  const reset = () => {
    mx.set(0);
    my.set(0);
  };

  const float = config.animation.enabled && f.hoverFloat;

  return (
    <div style={{ width: `min(${f.size}px, 44vw)`, containerType: "inline-size", transform: `translate(${f.offsetX}px, ${f.offsetY}px) rotate(${f.rotate}deg)`, perspective: 900 }} className="relative select-none">
      <motion.button
        type="button"
        onClick={onOpen}
        disabled={disabled}
        onPointerMove={onMove}
        onPointerLeave={reset}
        aria-label={`${f.title} — ${f.hint}`}
        title={f.hint}
        whileHover={float ? { y: -8, scale: 1.04 } : undefined}
        whileTap={{ scale: 0.97 }}
        transition={{ type: "spring", stiffness: 260, damping: 18 }}
        style={{ rotateX: rotX, rotateY: rotY, transformStyle: "preserve-3d", width: "100%", aspectRatio: "1 / 1" }}
        className="group relative block cursor-pointer rounded-[7%] focus-visible:outline-2"
      >
        {f.coverImage ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={f.coverImage} alt={`${f.title} floppy disk`} className="h-full w-full object-contain drop-shadow-[0_18px_28px_rgba(0,0,0,0.6)]" />
        ) : (
          <div
            className="absolute inset-0 overflow-hidden"
            style={{
              background: `linear-gradient(145deg, color-mix(in srgb, ${f.color} 80%, #fff) 0%, ${f.color} 40%, color-mix(in srgb, ${f.color} 70%, #000) 100%)`,
              borderRadius: "5% 12% 5% 5%",
              clipPath: "polygon(0 0, 88% 0, 100% 12%, 100% 100%, 0 100%)",
              boxShadow: "0 24px 40px rgba(0,0,0,.55), inset 0 0 0 2px rgba(255,255,255,.08), inset 0 -10px 24px rgba(0,0,0,.25)",
            }}
          >
            {/* write-protect + corner notch details */}
            <div className="absolute left-[4%] top-[4%] h-[3.5%] w-[3.5%] rounded-full bg-black/35" />
            <div className="absolute bottom-[4%] right-[4%] h-[6%] w-[6%] rounded-sm bg-black/30" />
            {/* hub ring */}
            <div className="absolute left-1/2 top-[40%] h-[46%] w-[46%] -translate-x-1/2 rounded-full border border-white/10" />

            {/* metal shutter */}
            <div
              className="absolute left-[19%] top-0 h-[31%] w-[56%] transition-transform duration-500 group-hover:translate-x-[6%]"
              style={{
                background: "linear-gradient(120deg,#cfd3da 0%,#8e949e 35%,#b9bec6 55%,#6f757f 100%)",
                borderRadius: "0 0 4% 4%",
                boxShadow: "0 3px 8px rgba(0,0,0,.45), inset 0 1px 0 rgba(255,255,255,.55)",
              }}
            >
              <div className="absolute right-[16%] top-[14%] h-[62%] w-[22%] rounded-[3px] bg-[#1a2b55]/90 shadow-[inset_0_2px_5px_rgba(0,0,0,.8)]" />
              <div className="absolute left-[10%] top-[40%] h-[22%] w-[10%] rounded-full bg-[#4c525c] shadow-inner" />
            </div>

            {/* label */}
            <div
              className="absolute bottom-[4%] left-[11%] flex h-[46%] w-[78%] flex-col items-center justify-center overflow-hidden"
              style={{
                background: "linear-gradient(135deg,#ffffff 0%,#eceef2 55%,#d9dce3 100%)",
                borderRadius: "3%",
                boxShadow: "0 2px 6px rgba(0,0,0,.3)",
              }}
            >
              <span className="font-script absolute left-[8%] top-[6%] -rotate-6 text-[#111]" style={{ fontSize: "13cqw", lineHeight: 1 }}>
                {f.scriptName}
              </span>
              <span className="font-display mt-[14%] text-[#0b0b0b]" style={{ fontSize: "17cqw", lineHeight: 1, letterSpacing: "0.01em" }}>
                {f.title}
              </span>
              <span className="absolute bottom-[8%] right-[7%] font-semibold text-[#222]" style={{ fontSize: "5cqw" }}>
                {f.year}
              </span>
            </div>
          </div>
        )}

        {/* glass reflection */}
        <motion.div
          aria-hidden
          className="pointer-events-none absolute inset-0"
          style={{
            borderRadius: "5% 12% 5% 5%",
            background: useTransform(shineX, (x) => `linear-gradient(115deg, transparent calc(${x} - 18%), rgba(255,255,255,.28) ${x}, transparent calc(${x} + 18%))`),
            mixBlendMode: "screen",
          }}
        />
      </motion.button>
      {f.hint && (
        <p className="mt-3 text-center text-xs text-[var(--c-muted)]" style={{ transform: `rotate(${-f.rotate}deg)` }}>
          {f.hint}
        </p>
      )}
    </div>
  );
}
