"use client";

import { useState } from "react";
import Icon from "@/components/Icon";
import type { Experience, Service, Skill, Social } from "@/lib/types";
import { Reveal, SectionTitle, useConfig } from "./ctx";

const lines = (t: string) => t.split("\n").map((l) => l.trim()).filter(Boolean);

/* ---------------------------------------------------------------- Experience */
const KIND: Record<Experience["kind"], string> = { job: "Full-time", freelance: "Freelance", client: "Client project" };

export function ExperienceSection({ items }: { items: Experience[] }) {
  const c = useConfig();
  return (
    <div className="mx-auto w-full max-w-[var(--container)] px-5 sm:px-8">
      <Reveal>
        <SectionTitle>{c.headings.experience}</SectionTitle>
      </Reveal>
      {items.length === 0 ? (
        <div className="glass p-8 text-center text-[var(--c-muted)]">Experience entries added in the dashboard will appear here.</div>
      ) : (
        <div className="grid gap-[var(--gap)] md:grid-cols-2 lg:grid-cols-3">
          {items.map((e, i) => (
            <Reveal key={e.id} delay={i * 0.08}>
              <article className="glass glass-hover h-full p-6">
                <div className="flex items-center gap-2 text-sm font-semibold">
                  <span className="inline-block h-2.5 w-2.5 bg-white" aria-hidden />
                  {e.period}
                </div>
                <h3 className="mt-1 text-[0.95rem] font-semibold leading-snug">
                  {e.position}
                  {e.position && e.company ? " — " : ""}
                  <span className="text-[var(--c-accent)]">{e.company}</span>
                </h3>
                <span className="mt-2 inline-block rounded-full border border-[var(--glass-border)] px-2.5 py-0.5 text-[0.65rem] uppercase tracking-widest text-[var(--c-muted)]">{KIND[e.kind]}</span>
                <div className="my-4 h-px bg-gradient-to-r from-white/40 to-transparent" />
                {lines(e.responsibilities).length > 0 && (
                  <ul className="space-y-1.5 text-sm text-white/75">
                    {lines(e.responsibilities).map((l, k) => (
                      <li key={k} className="flex gap-2"><span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-[var(--c-accent)]" />{l}</li>
                    ))}
                  </ul>
                )}
                {lines(e.achievements).length > 0 && (
                  <div className="mt-4">
                    <p className="mb-1.5 text-[0.65rem] font-semibold uppercase tracking-widest text-[var(--c-accent)]">Achievements</p>
                    <ul className="space-y-1.5 text-sm font-medium text-white">
                      {lines(e.achievements).map((l, k) => (
                        <li key={k} className="flex gap-2"><span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-white" />{l}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </article>
            </Reveal>
          ))}
        </div>
      )}
    </div>
  );
}

/* ---------------------------------------------------------------- Skills */
export function SkillsSection({ items }: { items: Skill[] }) {
  const c = useConfig();
  const software = items.filter((s) => s.kind === "software");
  const skills = items.filter((s) => s.kind === "skill");
  return (
    <div className="mx-auto w-full max-w-[var(--container)] px-5 sm:px-8">
      <div className="grid gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <Reveal>
          <SectionTitle>{c.headings.software}</SectionTitle>
          <ul className="grid grid-cols-3 gap-4 sm:grid-cols-4">
            {software.map((s) => (
              <li key={s.id} className="glass glass-hover flex flex-col items-center gap-2 p-4 text-center">
                {s.icon_url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={s.icon_url} alt="" loading="lazy" className="h-12 w-12 rounded-xl object-contain" />
                ) : (
                  <span className="font-display flex h-12 w-12 items-center justify-center rounded-xl border border-[var(--c-accent)]/60 bg-[var(--c-primary)]/25 text-xl text-[var(--c-accent)] shadow-[0_0_18px_var(--c-primary-a)]">
                    {s.icon_text || s.name.slice(0, 2)}
                  </span>
                )}
                <span className="text-xs leading-tight text-white/80">{s.name}</span>
              </li>
            ))}
            {software.length === 0 && <li className="col-span-full text-sm text-[var(--c-muted)]">No software added yet.</li>}
          </ul>
        </Reveal>
        <Reveal delay={0.1}>
          <SectionTitle>{c.headings.skills}</SectionTitle>
          <ul className="grid gap-x-8 gap-y-5 sm:grid-cols-2">
            {skills.map((s) => (
              <li key={s.id}>
                <div className="mb-1.5 flex justify-between text-sm">
                  <span>{s.name}</span>
                  <span className="text-[var(--c-muted)]" aria-label={`${s.level} percent`}>{s.level}%</span>
                </div>
                <div className="h-1.5 overflow-hidden rounded-full bg-white/10" role="progressbar" aria-valuenow={s.level} aria-valuemin={0} aria-valuemax={100} aria-label={s.name}>
                  <div className="h-full rounded-full bg-gradient-to-r from-[var(--c-primary)] to-[var(--c-accent)] shadow-[0_0_10px_var(--c-accent)]" style={{ width: `${s.level}%` }} />
                </div>
              </li>
            ))}
            {skills.length === 0 && <li className="text-sm text-[var(--c-muted)]">No skills added yet.</li>}
          </ul>
        </Reveal>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- Services */
export function ServicesSection({ items }: { items: Service[] }) {
  const c = useConfig();
  return (
    <div className="mx-auto w-full max-w-[var(--container)] px-5 sm:px-8">
      <Reveal>
        <SectionTitle>{c.headings.services}</SectionTitle>
        {c.headings.servicesIntro && <p className="-mt-4 mb-8 max-w-xl text-[var(--c-muted)]">{c.headings.servicesIntro}</p>}
      </Reveal>
      <ul className="grid gap-[var(--gap)] sm:grid-cols-2 lg:grid-cols-3">
        {items.map((s, i) => (
          <Reveal as="li" key={s.id} delay={Math.min(i, 6) * 0.05}>
            <div className="glass glass-hover group h-full p-6">
              <span className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl border border-[var(--glass-border)] bg-[var(--c-primary)]/20 text-[var(--c-accent)] transition-transform duration-500 group-hover:rotate-[-8deg] group-hover:scale-110">
                <Icon name={s.icon} />
              </span>
              <h3 className="text-lg font-semibold">{s.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-[var(--c-muted)]">{s.description}</p>
            </div>
          </Reveal>
        ))}
      </ul>
    </div>
  );
}

/* ---------------------------------------------------------------- Contact */
export function ContactSection({ socials }: { socials: Social[] }) {
  const c = useConfig();
  const ct = c.contact;
  const [state, setState] = useState<"idle" | "sending" | "ok" | "error">("idle");
  const [err, setErr] = useState<Record<string, string>>({});
  const [msg, setMsg] = useState("");

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const fd = new FormData(form);
    const body = Object.fromEntries(fd.entries()) as Record<string, string>;
    setState("sending");
    setErr({});
    setMsg("");
    try {
      const res = await fetch("/api/contact", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        setErr(json.fields ?? {});
        setMsg(json.error ?? "Something went wrong. Please try again.");
        setState("error");
        return;
      }
      form.reset();
      setState("ok");
    } catch {
      setMsg("Network error. Please try again.");
      setState("error");
    }
  }

  const whatsappHref = ct.whatsapp ? `https://wa.me/${ct.whatsapp.replace(/[^\d]/g, "")}` : "";

  return (
    <div className="mx-auto w-full max-w-[var(--container)] px-5 sm:px-8">
      <Reveal>
        <SectionTitle>{c.headings.contact}</SectionTitle>
        {c.headings.contactIntro && <p className="-mt-4 mb-8 max-w-xl text-[var(--c-muted)]">{c.headings.contactIntro}</p>}
      </Reveal>
      <div className="grid gap-[var(--gap)] lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <Reveal>
          <div className="glass h-full space-y-5 p-6 sm:p-8">
            {ct.email && (
              <a href={`mailto:${ct.email}`} className="flex items-center gap-4 hover:text-[var(--c-accent)]">
                <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[var(--c-primary)]/25"><Icon name="mail" size={20} /></span>
                <span className="break-all">{ct.email}</span>
              </a>
            )}
            {ct.phone && (
              <a href={`tel:${ct.phone.replace(/\s/g, "")}`} className="flex items-center gap-4 hover:text-[var(--c-accent)]">
                <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[var(--c-primary)]/25"><Icon name="phone" size={20} /></span>
                {ct.phone}
              </a>
            )}
            {whatsappHref && (
              <a href={whatsappHref} target="_blank" rel="noopener noreferrer" className="btn w-full" style={{ borderRadius: "var(--btn-radius)" }}>
                <Icon name="whatsapp" size={18} /> Chat on WhatsApp
              </a>
            )}
            {!ct.email && !ct.phone && !whatsappHref && <p className="text-sm text-[var(--c-muted)]">Add your contact details in Admin → Contact Information.</p>}
            {socials.length > 0 && (
              <ul className="flex flex-wrap gap-3 border-t border-[var(--glass-border)] pt-5">
                {socials.map((s) => (
                  <li key={s.id}>
                    <a href={s.url} target="_blank" rel="noopener noreferrer" aria-label={s.label} title={s.label} className="glass glass-hover flex h-11 w-11 items-center justify-center !rounded-full">
                      <Icon name={s.platform} size={18} />
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </Reveal>

        {ct.formEnabled && (
          <Reveal delay={0.1}>
            <form onSubmit={submit} noValidate className="glass space-y-4 p-6 sm:p-8" aria-label="Contact form">
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Name" name="name" err={err.name} autoComplete="name" />
                <Field label="Email" name="email" type="email" err={err.email} autoComplete="email" />
              </div>
              <Field label="Subject" name="subject" err={err.subject} />
              <Field label="Message" name="message" area err={err.message} />
              {/* honeypot — real visitors never fill this */}
              <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden className="absolute left-[-9999px] h-0 w-0 opacity-0" />
              <button type="submit" className="btn w-full sm:w-auto" style={{ borderRadius: "var(--btn-radius)" }} disabled={state === "sending"}>
                {state === "sending" ? "Sending…" : "Send message"}
              </button>
              <p role="status" aria-live="polite" className={`text-sm ${state === "ok" ? "text-emerald-400" : "text-red-400"}`}>
                {state === "ok" ? ct.successMessage : state === "error" ? msg : ""}
              </p>
            </form>
          </Reveal>
        )}
      </div>
    </div>
  );
}

function Field({ label, name, type = "text", area, err, autoComplete }: { label: string; name: string; type?: string; area?: boolean; err?: string; autoComplete?: string }) {
  const id = `f-${name}`;
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm text-white/80">{label}</label>
      {area ? (
        <textarea id={id} name={name} rows={5} maxLength={5000} className="field resize-y" aria-invalid={!!err} aria-describedby={err ? `${id}-e` : undefined} />
      ) : (
        <input id={id} name={name} type={type} maxLength={200} autoComplete={autoComplete} className="field" aria-invalid={!!err} aria-describedby={err ? `${id}-e` : undefined} />
      )}
      {err && <p id={`${id}-e`} className="mt-1 text-xs text-red-400">{err}</p>}
    </div>
  );
}
