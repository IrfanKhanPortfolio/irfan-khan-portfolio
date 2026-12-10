"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useMemo, useRef, useState } from "react";
import Icon from "@/components/Icon";
import type { Category, Project } from "@/lib/types";
import { Reveal, SectionTitle, useConfig } from "./ctx";

function useWidth<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [w, setW] = useState(1100);
  useEffect(() => {
    if (!ref.current) return;
    const ro = new ResizeObserver(([e]) => setW(e.contentRect.width));
    ro.observe(ref.current);
    return () => ro.disconnect();
  }, []);
  return [ref, w] as const;
}

function Thumb({ p, className = "" }: { p: Project; className?: string }) {
  const src = p.thumbnail || p.images[0];
  return src ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt={p.title} loading="lazy" decoding="async" draggable={false} className={`h-full w-full object-cover ${className}`} />
  ) : (
    <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[var(--c-primary)]/40 to-black/40 p-4 text-center text-sm text-white/70">{p.title}</div>
  );
}

export default function Gallery({ projects, categories }: { projects: Project[]; categories: Category[] }) {
  const c = useConfig();
  const g = c.gallery;
  const [cat, setCat] = useState<string>("all");
  const [q, setQ] = useState("");
  const [active, setActive] = useState(0);
  const [openId, setOpenId] = useState<string | null>(null);
  const [wrapRef, width] = useWidth<HTMLDivElement>();

  const usedCats = useMemo(() => categories.filter((k) => projects.some((p) => p.category_id === k.id)), [categories, projects]);
  const list = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return projects
      .filter((p) => (cat === "all" ? true : p.category_id === cat))
      .filter((p) => !needle || [p.title, p.client, p.description, ...p.tags].join(" ").toLowerCase().includes(needle))
      .sort((a, b) => Number(b.featured) - Number(a.featured) || a.sort - b.sort);
  }, [projects, cat, q]);

  useEffect(() => setActive(0), [cat, q]);
  const idx = Math.min(active, Math.max(list.length - 1, 0));
  const go = (d: number) => setActive((i) => Math.max(0, Math.min(list.length - 1, i + d)));

  // responsive scale for the carousel
  const scale = Math.min(1, (width - 16) / (g.cardWidth + g.spacing * 2 + 60));
  const cw = g.cardWidth * Math.max(scale, 0.62);
  const ch = g.cardHeight * Math.max(scale, 0.62);
  const step = width < 640 ? Math.min(g.spacing * 0.55, 70) : g.spacing * Math.max(scale, 0.6);
  const reach = width < 640 ? 1 : width < 1000 ? 3 : 4;

  const open = list.find((p) => p.id === openId) ?? null;
  const catName = (id: string | null) => categories.find((k) => k.id === id)?.name ?? "";

  return (
    <div className="mx-auto w-full max-w-[var(--container)] px-5 sm:px-8">
      <Reveal>
        <SectionTitle eyebrow={c.headings.galleryEyebrow}>{c.headings.gallery}</SectionTitle>
      </Reveal>

      {/* filters + search */}
      <div className="mb-8 flex flex-col gap-4 lg:flex-row lg:items-center">
        <div className="no-scrollbar -mx-1 flex flex-1 gap-2 overflow-x-auto px-1 pb-1" role="tablist" aria-label="Project categories">
          {[{ id: "all", name: "All" }, ...usedCats].map((k) => (
            <button
              key={k.id}
              role="tab"
              aria-selected={cat === k.id}
              onClick={() => setCat(k.id)}
              className={`btn shrink-0 !px-4 !py-2 text-sm ${cat === k.id ? "" : "btn-ghost"}`}
              style={{ borderRadius: "var(--btn-radius)" }}
            >
              {k.name}
            </button>
          ))}
        </div>
        {g.showSearch && (
          <label className="relative block lg:w-72">
            <span className="sr-only">Search projects</span>
            <Icon name="search" size={16} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[var(--c-muted)]" />
            <input value={q} onChange={(e) => setQ(e.target.value)} type="search" placeholder="Search projects…" className="field !rounded-full !pl-10" />
          </label>
        )}
      </div>

      {list.length === 0 ? (
        <div className="glass p-10 text-center text-[var(--c-muted)]">{projects.length === 0 ? "Projects will appear here once you publish them from the dashboard." : "No projects match your search."}</div>
      ) : g.layout === "grid" ? (
        <ul className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
          {list.map((p, i) => (
            <Reveal as="li" key={p.id} delay={Math.min(i, 8) * 0.04}>
              <button onClick={() => setOpenId(p.id)} className="glass glass-hover group block w-full overflow-hidden text-left" style={{ borderRadius: "var(--card-radius)" }}>
                <div className="aspect-[3/4] overflow-hidden">
                  <Thumb p={p} className="transition-transform duration-500 group-hover:scale-105" />
                </div>
                <div className="p-3">
                  <p className="truncate font-semibold">{p.title}</p>
                  <p className="truncate text-xs text-[var(--c-muted)]">{catName(p.category_id)}</p>
                </div>
              </button>
            </Reveal>
          ))}
        </ul>
      ) : (
        <div>
          <div
            ref={wrapRef}
            className="relative mx-auto touch-pan-y select-none"
            style={{ height: ch + 70, perspective: 1400 }}
            onKeyDown={(e) => {
              if (e.key === "ArrowLeft") go(-1);
              if (e.key === "ArrowRight") go(1);
            }}
            tabIndex={0}
            aria-roledescription="carousel"
            aria-label="Portfolio projects"
          >
            <motion.div
              className="absolute inset-0"
              drag="x"
              dragConstraints={{ left: 0, right: 0 }}
              dragElastic={0.15}
              onDragEnd={(_, i) => {
                if (i.offset.x < -50) go(1);
                else if (i.offset.x > 50) go(-1);
              }}
              style={{ transformStyle: "preserve-3d" }}
            >
              {list.map((p, i) => {
                const d = i - idx;
                if (Math.abs(d) > reach + 1) return null;
                const visible = Math.abs(d) <= reach;
                const isCenter = d === 0;
                return (
                  <motion.div
                    key={p.id}
                    className="absolute left-1/2 top-4"
                    style={{ width: cw, height: ch, marginLeft: -cw / 2, zIndex: 100 - Math.abs(d), transformStyle: "preserve-3d" }}
                    animate={{
                      x: d * step,
                      z: -Math.abs(d) * g.depth * 0.6,
                      rotateY: -Math.sign(d) * Math.min(Math.abs(d), 3) * g.angle * (width < 640 ? 0.6 : 1),
                      scale: isCenter ? 1.12 : 1 - Math.min(Math.abs(d), 4) * 0.07,
                      opacity: visible ? 1 - Math.max(Math.abs(d) - 1, 0) * 0.18 : 0,
                    }}
                    transition={c.animation.enabled ? { type: "spring", stiffness: 140 * c.animation.speed, damping: 20 } : { duration: 0 }}
                  >
                    <button
                      onClick={() => (isCenter ? setOpenId(p.id) : setActive(i))}
                      aria-label={isCenter ? `Open project ${p.title}` : `Show project ${p.title}`}
                      className="glass glass-hover group relative block h-full w-full overflow-hidden p-0"
                      style={{ borderRadius: "var(--card-radius)", boxShadow: isCenter ? "0 30px 60px rgba(0,0,0,.6), 0 0 60px color-mix(in srgb, var(--c-accent) 40%, transparent)" : undefined, borderColor: isCenter ? "rgba(255,255,255,.85)" : undefined, borderWidth: isCenter ? 2 : 1 }}
                    >
                      <Thumb p={p} className="transition-transform duration-700 group-hover:scale-105" />
                      <span className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-white/15 via-transparent to-transparent" />
                      {isCenter && (
                        <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 to-transparent p-4 text-left">
                          <span className="block text-[0.65rem] uppercase tracking-widest text-[var(--c-accent)]">{catName(p.category_id)}</span>
                          <span className="block truncate font-semibold">{p.title}</span>
                        </span>
                      )}
                    </button>
                  </motion.div>
                );
              })}
            </motion.div>

            <button onClick={() => go(-1)} disabled={idx === 0} aria-label="Previous project" className="btn btn-ghost absolute left-0 top-1/2 z-[200] -translate-y-1/2 !p-3 !rounded-full">
              <Icon name="left" />
            </button>
            <button onClick={() => go(1)} disabled={idx >= list.length - 1} aria-label="Next project" className="btn btn-ghost absolute right-0 top-1/2 z-[200] -translate-y-1/2 !p-3 !rounded-full">
              <Icon name="right" />
            </button>
          </div>

          <div className="mt-2 flex justify-center">
            <span className="glass !rounded-full px-8 py-2 text-lg tracking-wide">
              {idx + 1} / {list.length}
            </span>
          </div>
        </div>
      )}

      <ProjectModal project={open} list={list} catName={catName} onClose={() => setOpenId(null)} onNav={(id) => setOpenId(id)} />
    </div>
  );
}

function ProjectModal({ project, list, catName, onClose, onNav }: { project: Project | null; list: Project[]; catName: (id: string | null) => string; onClose: () => void; onNav: (id: string) => void }) {
  const [img, setImg] = useState(0);
  useEffect(() => setImg(0), [project?.id]);
  useEffect(() => {
    if (!project) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      const i = list.findIndex((p) => p.id === project.id);
      if (e.key === "ArrowRight" && list[i + 1]) onNav(list[i + 1].id);
      if (e.key === "ArrowLeft" && list[i - 1]) onNav(list[i - 1].id);
    };
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [project, list, onClose, onNav]);

  const media = project ? [...(project.thumbnail && !project.images.includes(project.thumbnail) ? [project.thumbnail] : []), ...project.images] : [];
  const i = project ? list.findIndex((p) => p.id === project.id) : -1;

  return (
    <AnimatePresence>
      {project && (
        <motion.div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/75 p-3 backdrop-blur-sm sm:p-6" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} role="dialog" aria-modal="true" aria-label={project.title}>
          <motion.div
            className="glass grid max-h-[92vh] w-full max-w-5xl overflow-y-auto !bg-[rgba(8,11,18,0.85)] md:grid-cols-[1.3fr_1fr]"
            initial={{ y: 40, opacity: 0, scale: 0.97 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 30, opacity: 0 }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-black/30 p-3 sm:p-4">
              {project.video_url && img === -1 ? (
                <video src={project.video_url} controls autoPlay className="max-h-[70vh] w-full rounded-xl bg-black" />
              ) : media.length ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={media[Math.min(img, media.length - 1)]} alt={project.title} className="max-h-[70vh] w-full rounded-xl object-contain" />
              ) : project.video_url ? (
                <video src={project.video_url} controls className="max-h-[70vh] w-full rounded-xl bg-black" />
              ) : null}
              {(media.length > 1 || (project.video_url && media.length > 0)) && (
                <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
                  {media.map((m, k) => (
                    <button key={m} onClick={() => setImg(k)} aria-label={`Show image ${k + 1}`} className={`h-16 w-16 shrink-0 overflow-hidden rounded-lg border-2 ${img === k ? "border-[var(--c-accent)]" : "border-transparent opacity-60"}`}>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={m} alt="" loading="lazy" className="h-full w-full object-cover" />
                    </button>
                  ))}
                  {project.video_url && (
                    <button onClick={() => setImg(-1)} aria-label="Play video" className={`flex h-16 w-16 shrink-0 items-center justify-center rounded-lg border-2 bg-white/10 ${img === -1 ? "border-[var(--c-accent)]" : "border-transparent"}`}>
                      <Icon name="play" size={20} />
                    </button>
                  )}
                </div>
              )}
            </div>
            <div className="flex flex-col gap-4 p-5 sm:p-7">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs uppercase tracking-widest text-[var(--c-accent)]">{catName(project.category_id)}</p>
                  <h3 className="font-display mt-1 text-3xl uppercase">{project.title}</h3>
                </div>
                <button onClick={onClose} aria-label="Close project" className="btn btn-ghost !p-2.5 !rounded-full">
                  <Icon name="close" size={18} />
                </button>
              </div>
              <dl className="grid grid-cols-2 gap-3 text-sm">
                {project.client && (
                  <div>
                    <dt className="text-[var(--c-muted)]">Client</dt>
                    <dd>{project.client}</dd>
                  </div>
                )}
                {project.project_date && (
                  <div>
                    <dt className="text-[var(--c-muted)]">Date</dt>
                    <dd>{new Date(project.project_date).toLocaleDateString(undefined, { year: "numeric", month: "long" })}</dd>
                  </div>
                )}
              </dl>
              {project.description && <p className="whitespace-pre-line text-sm leading-relaxed text-white/80">{project.description}</p>}
              {project.tags.length > 0 && (
                <ul className="flex flex-wrap gap-2">
                  {project.tags.map((t) => (
                    <li key={t} className="rounded-full border border-[var(--glass-border)] bg-white/5 px-3 py-1 text-xs">#{t}</li>
                  ))}
                </ul>
              )}
              <div className="mt-auto flex flex-wrap items-center gap-3 pt-2">
                {project.external_url && (
                  <a href={project.external_url} target="_blank" rel="noopener noreferrer" className="btn" style={{ borderRadius: "var(--btn-radius)" }}>
                    <Icon name="external" size={16} /> View project
                  </a>
                )}
                <div className="ml-auto flex gap-2">
                  <button onClick={() => list[i - 1] && onNav(list[i - 1].id)} disabled={i <= 0} aria-label="Previous project" className="btn btn-ghost !p-2.5 !rounded-full"><Icon name="left" size={18} /></button>
                  <button onClick={() => list[i + 1] && onNav(list[i + 1].id)} disabled={i >= list.length - 1} aria-label="Next project" className="btn btn-ghost !p-2.5 !rounded-full"><Icon name="right" size={18} /></button>
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
