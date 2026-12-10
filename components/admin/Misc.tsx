"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { DEFAULT_CONFIG } from "@/lib/defaults";
import type { Message, SectionCfg } from "@/lib/types";
import { btnCls, btnDanger, btnGhost, Card, ImageInput, inputCls, Label, PageHead, Toggle, useAdmin } from "./ui";

/* ------------------------------------------------------------ sections manager */
export function SectionsManager({ mode }: { mode: "order" | "style" }) {
  const { config, setPath } = useAdmin();
  const list = config.sections;
  const update = (i: number, patch: Partial<SectionCfg>) => setPath("sections", list.map((s, k) => (k === i ? { ...s, ...patch } : s)));
  const move = (i: number, d: -1 | 1) => {
    const j = i + d;
    if (j < 0 || j >= list.length) return;
    const next = [...list];
    [next[i], next[j]] = [next[j], next[i]];
    setPath("sections", next);
  };

  return (
    <Card title={mode === "order" ? "Sections: show / hide, order and names" : "Section backgrounds & padding"}>
      <ul className="space-y-3">
        {list.map((s, i) => (
          <li key={s.id} className="rounded-xl border border-white/10 bg-white/[0.03] p-3">
            {mode === "order" ? (
              <div className="flex flex-wrap items-center gap-3">
                <span className="w-6 text-center text-xs text-white/40">{i + 1}</span>
                <input aria-label={`${s.id} menu label`} className={`${inputCls} !w-auto min-w-0 flex-1`} value={s.label} onChange={(e) => update(i, { label: e.target.value })} />
                <div className="w-40"><Toggle label={s.enabled ? "Visible" : "Hidden"} checked={s.enabled} onChange={(v) => update(i, { enabled: v })} /></div>
                <button className={btnGhost} onClick={() => move(i, -1)} disabled={i === 0} aria-label={`Move ${s.label} up`}>↑</button>
                <button className={btnGhost} onClick={() => move(i, 1)} disabled={i === list.length - 1} aria-label={`Move ${s.label} down`}>↓</button>
              </div>
            ) : (
              <div className="grid gap-4 md:grid-cols-2">
                <p className="text-sm font-semibold md:col-span-2">{s.label}</p>
                <Label label="Background colour or CSS gradient" help="e.g. #101828 or linear-gradient(180deg,#075BFF,#080B12). Empty = transparent.">
                  <div className="flex gap-2">
                    <input type="color" aria-label={`${s.label} background colour`} className="h-9 w-12 shrink-0 cursor-pointer rounded border border-white/15 bg-transparent" value={/^#[0-9a-f]{6}$/i.test(s.bgColor) ? s.bgColor : "#080B12"} onChange={(e) => update(i, { bgColor: e.target.value })} />
                    <input className={inputCls} value={s.bgColor} onChange={(e) => update(i, { bgColor: e.target.value })} placeholder="transparent" />
                  </div>
                  <button type="button" className="mt-2 text-xs text-[#168BFF] underline" onClick={() => update(i, { bgColor: `linear-gradient(180deg, ${config.theme.primary}33, ${config.theme.bg})` })}>Insert blue gradient</button>
                </Label>
                <Label label={`Vertical padding — ${s.padY || config.layout.sectionPadY}px ${s.padY ? "" : "(global default)"}`}>
                  <div className="flex items-center gap-2">
                    <input type="range" min={0} max={260} className="w-full accent-[#168BFF]" value={s.padY || config.layout.sectionPadY} onChange={(e) => update(i, { padY: Number(e.target.value) })} />
                    <button className={btnGhost} onClick={() => update(i, { padY: 0 })}>Default</button>
                  </div>
                </Label>
                <div className="md:col-span-2">
                  <Label label="Background image (optional)"><ImageInput value={s.bgImage} onChange={(u) => update(i, { bgImage: u })} folder="site" label={`${s.id} background`} /></Label>
                </div>
              </div>
            )}
          </li>
        ))}
      </ul>
    </Card>
  );
}

/* ------------------------------------------------------------ overview + inbox */
export function Overview({ hasUnpublished, hasUnsaved, onGo }: { hasUnpublished: boolean; hasUnsaved: boolean; onGo: (id: string) => void }) {
  const { sb, toast } = useAdmin();
  const [counts, setCounts] = useState<Record<string, number>>({});
  const [msgs, setMsgs] = useState<Message[]>([]);
  const [publicResume, setPublicResume] = useState<string>("");

  const load = useCallback(async () => {
    const count = async (t: string, f?: (q: any) => any) => {
      let q: any = sb.from(t).select("id", { count: "exact", head: true });
      if (f) q = f(q);
      const { count: c } = await q;
      return c ?? 0;
    };
    const [projects, published, resumes, unread] = await Promise.all([
      count("projects"), count("projects", (q) => q.eq("published", true)), count("resumes"), count("messages", (q) => q.eq("is_read", false)),
    ]);
    setCounts({ projects, published, resumes, unread });
    const m = await sb.from("messages").select("*").order("created_at", { ascending: false }).limit(30);
    setMsgs((m.data ?? []) as Message[]);
    const r = await sb.from("resumes").select("title").eq("is_public", true).limit(1);
    setPublicResume((r.data?.[0] as { title: string } | undefined)?.title ?? "");
  }, [sb]);
  useEffect(() => void load(), [load]);

  const toggleRead = async (m: Message) => {
    const { error } = await sb.from("messages").update({ is_read: !m.is_read }).eq("id", m.id);
    if (error) return toast(error.message, "err");
    load();
  };
  const del = async (m: Message) => {
    if (!confirm("Delete this message?")) return;
    const { error } = await sb.from("messages").delete().eq("id", m.id);
    if (error) return toast(error.message, "err");
    load();
  };

  const stat = (label: string, value: number | string, go?: string) => (
    <button key={label} onClick={() => go && onGo(go)} className="rounded-2xl border border-white/10 bg-white/[0.04] p-4 text-left transition hover:border-[#168BFF]/60">
      <p className="text-3xl font-bold">{value}</p>
      <p className="text-xs text-white/50">{label}</p>
    </button>
  );

  return (
    <>
      <PageHead title="Dashboard overview" />
      <div className="mb-6 rounded-2xl border border-white/10 bg-white/[0.04] p-4 text-sm">
        {hasUnsaved ? <p className="text-amber-300">● You have unsaved edits. Press “Save draft” (top bar).</p> : hasUnpublished ? <p className="text-amber-300">● Your saved draft differs from the live website. Check the preview, then press “Publish”.</p> : <p className="text-emerald-300">● The live website matches your latest draft.</p>}
      </div>
      <div className="mb-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {stat("Projects (total)", counts.projects ?? 0, "projects")}
        {stat("Projects published", counts.published ?? 0, "projects")}
        {stat("Resume versions", counts.resumes ?? 0, "resume")}
        {stat("Unread messages", counts.unread ?? 0)}
      </div>
      <Card title="Public resume"><p className="text-sm text-white/70">{publicResume ? `Visitors currently get: ${publicResume}` : "No resume is public yet — upload one in Resume & Floppy Disk."}</p></Card>
      <div className="mt-6" />
      <Card title="Contact form inbox">
        {msgs.length === 0 ? <p className="text-sm text-white/50">No messages yet.</p> : (
          <ul className="space-y-3">
            {msgs.map((m) => (
              <li key={m.id} className={`rounded-xl border p-3 ${m.is_read ? "border-white/10" : "border-[#168BFF]/60 bg-[#075BFF]/10"}`}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-sm font-semibold">{m.subject}</p>
                  <p className="text-xs text-white/40">{new Date(m.created_at).toLocaleString()}</p>
                </div>
                <p className="text-xs text-white/60">{m.name} · <a className="underline" href={`mailto:${m.email}?subject=Re: ${encodeURIComponent(m.subject)}`}>{m.email}</a></p>
                <p className="mt-2 whitespace-pre-line text-sm text-white/80">{m.message}</p>
                <div className="mt-3 flex gap-2">
                  <button className={btnGhost} onClick={() => toggleRead(m)}>{m.is_read ? "Mark unread" : "Mark read"}</button>
                  <button className={btnDanger} onClick={() => del(m)}>Delete</button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </>
  );
}

/* ------------------------------------------------------------ backup */
const TABLES = ["categories", "projects", "experiences", "skills", "services", "socials", "resumes"] as const;

export function Backup({ onImported }: { onImported: () => void }) {
  const { sb, toast, config } = useAdmin();
  const ref = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);

  async function exportAll() {
    setBusy(true);
    try {
      const out: Record<string, unknown> = { app: "glass-portfolio", version: 1, exported_at: new Date().toISOString() };
      const cfg = await sb.from("site_config").select("id,data");
      out.site_config = cfg.data ?? [];
      for (const t of TABLES) {
        const { data, error } = await sb.from(t).select("*");
        if (error) throw new Error(`${t}: ${error.message}`);
        out[t] = data;
      }
      const blob = new Blob([JSON.stringify(out, null, 2)], { type: "application/json" });
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = `portfolio-backup-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(a.href);
      toast("Backup downloaded");
    } catch (e) {
      toast((e as Error).message, "err");
    } finally {
      setBusy(false);
    }
  }

  async function importAll(file?: File) {
    if (!file) return;
    if (!confirm("Import this backup? Items with the same ID are overwritten; nothing is deleted.")) return;
    setBusy(true);
    try {
      const json = JSON.parse(await file.text());
      if (json.app !== "glass-portfolio") throw new Error("This is not a backup file from this website.");
      for (const t of TABLES) {
        const rows = json[t];
        if (Array.isArray(rows) && rows.length) {
          if (t === "resumes") {
            // avoid violating the one-public-resume index
            await sb.from("resumes").update({ is_public: false }).eq("is_public", true);
          }
          const { error } = await sb.from(t).upsert(rows);
          if (error) throw new Error(`${t}: ${error.message}`);
        }
      }
      if (Array.isArray(json.site_config) && json.site_config.length) {
        const { error } = await sb.from("site_config").upsert(json.site_config.map((r: { id: string; data: unknown }) => ({ id: r.id, data: r.data, updated_at: new Date().toISOString() })));
        if (error) throw new Error(`site_config: ${error.message}`);
      }
      toast("Backup imported");
      onImported();
    } catch (e) {
      toast((e as Error).message, "err");
    } finally {
      setBusy(false);
      if (ref.current) ref.current.value = "";
    }
  }

  return (
    <>
      <PageHead title="Backup & content management" desc="Download everything (settings, projects, experience, skills, services, socials, resume list) as one JSON file, or restore from one. Uploaded files stay in Supabase Storage; the backup keeps their links." />
      <div className="grid gap-6 md:grid-cols-2">
        <Card title="Export">
          <p className="mb-4 text-sm text-white/60">Saves a complete copy of your content.</p>
          <button className={btnCls} disabled={busy} onClick={exportAll}>Download backup (.json)</button>
        </Card>
        <Card title="Import">
          <p className="mb-4 text-sm text-white/60">Restores content from a backup file. Settings are restored to both draft and live.</p>
          <input ref={ref} type="file" accept="application/json,.json" className="sr-only" onChange={(e) => importAll(e.target.files?.[0])} />
          <button className={btnGhost} disabled={busy} onClick={() => ref.current?.click()}>Choose backup file…</button>
        </Card>
        <Card title="Export only the design settings">
          <p className="mb-4 text-sm text-white/60">Current (unsaved + saved) settings as a small JSON file.</p>
          <button className={btnGhost} onClick={() => {
            const blob = new Blob([JSON.stringify(config, null, 2)], { type: "application/json" });
            const a = document.createElement("a");
            a.href = URL.createObjectURL(blob);
            a.download = "portfolio-settings.json";
            a.click();
            URL.revokeObjectURL(a.href);
          }}>Download settings</button>
        </Card>
        <Card title="Defaults">
          <p className="text-sm text-white/60">To return every design setting to the original look use <strong>Reset</strong> in the top bar (it only changes your draft until you Save and Publish). Default accent colours: {DEFAULT_CONFIG.theme.primary} / {DEFAULT_CONFIG.theme.accent}.</p>
        </Card>
      </div>
    </>
  );
}
