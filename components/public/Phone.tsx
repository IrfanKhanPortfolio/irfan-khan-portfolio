"use client";

import { motion, useMotionTemplate, useMotionValue, useSpring, useTransform } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import type { SiteConfig } from "@/lib/types";

/**
 * Realistic 3D smartphone built from CSS 3D layers (no external model, no hardcoded screenshot).
 * The screen image comes from config.phone.image and is clipped by the screen's rounded corners,
 * so it follows the phone's perspective automatically.
 */
export default function Phone({ config }: { config: SiteConfig }) {
  const p = config.phone;
  const animOn = config.animation.enabled;
  const [reduced, setReduced] = useState(false);
  const stageRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const m = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(m.matches);
    const on = () => setReduced(m.matches);
    m.addEventListener?.("change", on);
    return () => m.removeEventListener?.("change", on);
  }, []);

  const live = animOn && !reduced;
  const interactive = live && p.interactive && p.strength > 0;

  // pointer position, -0.5 … 0.5 (0 = resting)
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 90, damping: 16, mass: 0.7 });
  const sy = useSpring(my, { stiffness: 90, damping: 16, mass: 0.7 });

  useEffect(() => {
    if (!interactive) {
      mx.set(0);
      my.set(0);
      return;
    }
    const move = (e: PointerEvent) => {
      // mouse: follow the cursor over the whole window; touch/pen: only while dragging on the phone
      if (e.pointerType !== "mouse" && !(e.target instanceof Node && stageRef.current?.contains(e.target))) return;
      const r = stageRef.current?.getBoundingClientRect();
      if (!r) return;
      const cx = r.left + r.width / 2;
      const cy = r.top + r.height / 2;
      mx.set(Math.max(-0.5, Math.min(0.5, (e.clientX - cx) / Math.max(window.innerWidth, 1))));
      my.set(Math.max(-0.5, Math.min(0.5, (e.clientY - cy) / Math.max(window.innerHeight, 1))));
    };
    const rest = () => {
      mx.set(0);
      my.set(0);
    };
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("pointerup", rest);
    window.addEventListener("pointercancel", rest);
    document.documentElement.addEventListener("mouseleave", rest);
    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", rest);
      window.removeEventListener("pointercancel", rest);
      document.documentElement.removeEventListener("mouseleave", rest);
    };
  }, [interactive, mx, my]);

  const k = p.strength * 2; // degrees per full range
  const rotY = useTransform(sx, (v) => p.rotateY + v * k);
  const rotX = useTransform(sy, (v) => p.rotateX - v * k);
  const px = useTransform(sx, (v) => v * 26); // parallax
  const py = useTransform(sy, (v) => v * 18);
  const shX = useTransform(sx, (v) => -v * 60);
  const glareA = useTransform(sx, [-0.5, 0.5], [30, 90]);
  const glareP = useTransform(sy, [-0.5, 0.5], [15, 85]);
  const glare = useMotionTemplate`linear-gradient(${glareA}deg, rgba(255,255,255,0) ${glareP}%, rgba(255,255,255,.16) calc(${glareP}% + 12%), rgba(255,255,255,0) calc(${glareP}% + 26%))`;

  const t = Math.max(2, Math.round(p.thickness));
  const W = `min(${p.size}px, 62vw)`;
  const radius = "15% / 7.2%";
  const bezel = "3.6%";

  const shot = p.image ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={p.image}
      alt="Portfolio screenshot on phone"
      draggable={false}
      className="absolute left-0 top-0 select-none"
      style={{
        width: "100%",
        height: p.fit === "width" ? "auto" : "100%",
        objectFit: p.fit === "contain" ? "contain" : "cover",
        transform: `translate(${p.x}%, ${p.y}%) scale(${p.scale / 100})`,
        transformOrigin: p.fit === "width" ? "50% 0%" : "center",
        background: p.fit === "contain" ? "#000" : undefined,
      }}
    />
  ) : (
    <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-b from-[#0d1b3d] via-[#08101f] to-black p-4 text-center text-[0.65rem] leading-snug text-white/60">
      <span className="h-8 w-8 rounded-full bg-[var(--c-primary)]/50 blur-[1px]" />
      Upload your screenshot in
      <br />
      Admin → Phone mockup
    </div>
  );

  return (
    <div ref={stageRef} className="relative mx-auto select-none" style={{ width: W, aspectRatio: "9 / 18.6", perspective: 1500, touchAction: "pan-y" }} aria-label="3D smartphone showing portfolio work" role="img">
      {/* ground shadow */}
      <motion.div
        aria-hidden
        className="absolute left-[8%] right-[-6%] bottom-[-4%] h-[8%] rounded-[50%] bg-black/70 blur-2xl"
        style={{ x: live ? shX : 0 }}
      />
      <motion.div
        className="absolute inset-0"
        style={{ transformStyle: "preserve-3d", rotateY: rotY, rotateX: rotX, rotateZ: p.rotateZ, x: live ? px : 0, y: live ? py : 0 }}
      >
        <motion.div
          className="absolute inset-0"
          style={{ transformStyle: "preserve-3d" }}
          animate={live && p.float ? { y: [0, -10, 0] } : undefined}
          transition={{ duration: 6 / Math.max(config.animation.speed, 0.1), repeat: Infinity, ease: "easeInOut" }}
        >
          {/* side thickness: stacked layers going backwards */}
          {Array.from({ length: t }, (_, i) => (
            <div
              key={i}
              aria-hidden
              className="absolute inset-0"
              style={{
                borderRadius: radius,
                transform: `translateZ(${-(i + 1)}px)`,
                background: `linear-gradient(135deg, ${p.edgeColor}, color-mix(in srgb, ${p.edgeColor} 55%, #000))`,
                filter: i === t - 1 ? "brightness(.55)" : undefined,
              }}
            />
          ))}
          {/* hardware buttons on the visible edge */}
          <div aria-hidden className="absolute rounded-sm" style={{ left: "-1.2%", top: "24%", width: "1.6%", height: "10%", background: p.edgeColor, transform: `translateZ(${-t / 2}px)` }} />
          <div aria-hidden className="absolute rounded-sm" style={{ right: "-1.2%", top: "30%", width: "1.6%", height: "14%", background: p.edgeColor, transform: `translateZ(${-t / 2}px)` }} />

          {/* front face */}
          <div
            className="absolute inset-0 overflow-hidden"
            style={{
              borderRadius: radius,
              background: p.frameColor,
              boxShadow: `inset 0 0 0 1.5px rgba(255,255,255,.18), inset 0 0 0 4px ${p.edgeColor}, 0 30px 60px -20px rgba(0,0,0,.8), 0 0 60px -10px color-mix(in srgb, var(--c-primary) 55%, transparent)`,
              transform: "translateZ(1px)",
            }}
          >
            <div className="absolute overflow-hidden bg-black" style={{ inset: bezel, borderRadius: "11.5% / 5.5%" }}>
              {shot}
              {/* status bar pill / camera */}
              <span aria-hidden className="absolute left-1/2 top-[1.6%] h-[2.6%] w-[26%] -translate-x-1/2 rounded-full bg-black shadow-[0_0_0_1px_rgba(255,255,255,.06)]" />
              <span aria-hidden className="absolute bottom-[1.4%] left-1/2 h-[0.7%] w-[34%] -translate-x-1/2 rounded-full bg-white/70" />
              {p.reflections && <motion.span aria-hidden className="pointer-events-none absolute inset-0" style={{ backgroundImage: live ? glare : "linear-gradient(120deg, rgba(255,255,255,0) 30%, rgba(255,255,255,.14) 42%, rgba(255,255,255,0) 56%)" }} />}
              {p.reflections && <span aria-hidden className="pointer-events-none absolute inset-0 bg-gradient-to-b from-white/[.06] via-transparent to-black/20" />}
            </div>
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
}
