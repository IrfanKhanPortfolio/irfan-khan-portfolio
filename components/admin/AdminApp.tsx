"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import type { Session } from "@supabase/supabase-js";
import { ABOUT_FIELDS, ANIM_FIELDS, CONTACT_FIELDS, GLASS_FIELDS, HEADING_FIELDS, HERO_FIELDS, PHONE_FIELDS, IMAGE_FIELDS, LAYOUT_FIELDS, SEO_FIELDS, THEME_FIELDS, TYPO_FIELDS } from "@/lib/adminSchemas";
import { DEFAULT_CONFIG, mergeConfig } from "@/lib/defaults";
import { getBrowserClient } from "@/lib/supabase";
import type { SiteConfig } from "@/lib/types";
import Collection from "./Collection";
import { Backup, Overview, SectionsManager } from "./Misc";
import ProjectManager from "./Projects";
import ResumeManager from "./Resume";
import { AdminCtx, btnCls, btnGhost, Card, ConfigPage, inputCls, Label, PageHead, setPathImmutable, Toggle } from "./ui";

type ModuleId =
  | "overview" | "hero" | "phone" | "about" | "images" | "resume" | "projects" | "categories" | "experience" | "skills" | "services"
  | "contact" | "socials" | "headings" | "typography" | "theme" | "glass" | "layout" | "animation" | "seo" | "visibility" | "backup";

const NAV: { group: string; items: { id: ModuleId; label: string }[] }[] = [
  { group: "Overview", items: [{ id: "overview", label: "1. Dashboard overview" }] },
  {
    group: "Content",
    items: [
      { id: "hero", label: "2. Hero section" },
      { id: "phone", label: "2b. Phone mockup" },
      { id: "about", label: "3. About me" },
      { id: "images", label: "4. Profile & images" },
      { id: "resume", label: "5. Resume / floppy disk" },
      { id: "projects", label: "6. Portfolio projects" },
      { id: "categories", label: "7. Gallery categories" },
      { id: "experience", label: "8. Experience" },
      { id: "skills", label: "9. Skills & software" },
      { id: "services", label: "10. Services" },
      { id: "contact", label: "11. Contact information" },
      { id: "socials", label: "12. Social media" },
      { id: "headings", label: "Headings & footer" },
    ],
  },
  {
    group: "Design",
    items: [
      { id: "typography", label: "13. Typography" },
      { id: "theme", label: "14. Colour & theme" },
      { id: "glass", label: "15. Glassmorphism" },
      { id: "layout", label: "16. Layout & spacing" },
      { id: "animation", label: "17. Animation" },
    ],
  },
  {
    group: "Site",
    items: [
      { id: "seo", label: "18. SEO" },
      { id: "visibility", label: "19. Visibility & sections" },
      { id: "backup", label: "20. Backup & content" },
    ],
  },
];

const json = (c: unknown) => JSON.stringify(c);

export default function AdminApp() {
  const sb = useMemo(() => getBrowserClient(), []);
  const [session, setSession] = useState<Session | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);

  useEffect(() => {
    if (!sb) return setAuthReady(true);
    sb.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setAuthReady(true);
    });
    const { data } = sb.auth.onAuthStateChange((_e, s) => setSession(s));
    return () => data.subscription.unsubscribe();
  }, [sb]);

  useEffect(() => {
    if (!sb || !session) return setIsAdmin(null);
    sb.from("admins").select("email").then(({ data, error }) => setIsAdmin(!error && (data?.length ?? 0) > 0));
  }, [sb, session]);

  if (!sb)
    return (
      <Shell>
        <Card title="Supabase is not configured">
          <p className="text-sm text-white/70">Create <code>.env.local</code> with <code>NEXT_PUBLIC_SUPABASE_URL</code> and <code>NEXT_PUBLIC_SUPABASE_ANON_KEY</code>, then restart the server. See README.md.</p>
        </Card>
      </Shell>
    );
  if (!authReady) return <Shell><p className="text-white/50">Loading…</p></Shell>;
  if (!session) return <Login onDone={setSession} />;
  if (isAdmin === null) return <Shell><p className="text-white/50">Checking permissions…</p></Shell>;
  if (!isAdmin)
    return (
      <Shell>
        <Card title="Not authorised">
          <p className="mb-4 text-sm text-white/70">You are signed in as <strong>{session.user.email}</strong>, but this email is not in the <code>admins</code> table. In Supabase → SQL Editor run: <code className="block mt-2 rounded bg-black/40 p-2">insert into public.admins(email) values (&apos;{session.user.email}&apos;);</code></p>
          <button className={btnGhost} onClick={() => sb.auth.signOut()}>Sign out</button>
        </Card>
      </Shell>
    );
  return <Dashboard email={session.user.email ?? ""} />;
}

function Shell({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#080B12] p-5 text-white">
      <div className="w-full max-w-md">{children}</div>
    </div>
  );
}

function Login({ onDone }: { onDone: (s: Session | null) => void }) {
  const sb = getBrowserClient()!;
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setErr("");
    const { data, error } = await sb.auth.signInWithPassword({ email: email.trim(), password });
    setBusy(false);
    if (error) return setErr(error.message);
    onDone(data.session);
  }

  return (
    <Shell>
      <form onSubmit={submit} className="space-y-4 rounded-2xl border border-white/10 bg-white/[0.04] p-6 backdrop-blur-xl">
        <h1 className="text-2xl font-bold">Admin sign in</h1>
        <Label label="Email"><input className={inputCls} type="email" autoComplete="username" required value={email} onChange={(e) => setEmail(e.target.value)} /></Label>
        <Label label="Password"><input className={inputCls} type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} /></Label>
        {err && <p role="alert" className="text-sm text-red-400">{err}</p>}
        <button className={`${btnCls} w-full`} disabled={busy}>{busy ? "Signing in…" : "Sign in"}</button>
        <a href="/" className="block text-center text-xs text-white/40 hover:text-white">← Back to website</a>
      </form>
    </Shell>
  );
}

/* ================================================================= dashboard */
function Dashboard({ email }: { email: string }) {
  const sb = getBrowserClient()!;
  const [mod, setMod] = useState<ModuleId>("overview");
  const [config, setConfig] = useState<SiteConfig>(DEFAULT_CONFIG);
  const [savedDraft, setSavedDraft] = useState<string>(json(DEFAULT_CONFIG));
  const [published, setPublished] = useState<string>("");
  const [loaded, setLoaded] = useState(false);
  const [busy, setBusy] = useState<"" | "save" | "publish">("");
  const [toastMsg, setToastMsg] = useState<{ msg: string; kind: "ok" | "err" } | null>(null);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [device, setDevice] = useState<"desktop" | "tablet" | "mobile">("desktop");
  const [menu, setMenu] = useState(false);
  const iframe = useRef<HTMLIFrameElement>(null);
  const [previewKey, setPreviewKey] = useState(0);

  const toast = useCallback((msg: string, kind: "ok" | "err" = "ok") => {
    setToastMsg({ msg, kind });
    window.setTimeout(() => setToastMsg((t) => (t?.msg === msg ? null : t)), 4500);
  }, []);

  const load = useCallback(async () => {
    const { data, error } = await sb.from("site_config").select("id,data");
    if (error) toast(error.message, "err");
    const rows = (data ?? []) as { id: string; data: unknown }[];
    const pub = rows.find((r) => r.id === "published")?.data;
    const dr = rows.find((r) => r.id === "draft")?.data;
    const merged = mergeConfig(dr ?? pub ?? {});
    setConfig(merged);
    setSavedDraft(json(merged));
    setPublished(pub ? json(mergeConfig(pub)) : "");
    setLoaded(true);
  }, [sb, toast]);
  useEffect(() => void load(), [load]);

  const setPath = useCallback((path: string, value: unknown) => setConfig((c) => setPathImmutable(c, path, value)), []);

  const dirty = json(config) !== savedDraft;
  const unpublished = published !== savedDraft;

  // warn before leaving with unsaved edits
  useEffect(() => {
    const h = (e: BeforeUnloadEvent) => {
      if (dirty) {
        e.preventDefault();
        e.returnValue = "";
      }
    };
    window.addEventListener("beforeunload", h);
    return () => window.removeEventListener("beforeunload", h);
  }, [dirty]);

  // push unsaved edits into the live preview frame
  const send = useCallback(() => iframe.current?.contentWindow?.postMessage({ type: "draft-config", config }, window.location.origin), [config]);
  useEffect(() => {
    if (previewOpen) send();
  }, [previewOpen, send]);
  useEffect(() => {
    const onMsg = (e: MessageEvent) => {
      if (e.origin === window.location.origin && e.data?.type === "preview-ready") send();
    };
    window.addEventListener("message", onMsg);
    return () => window.removeEventListener("message", onMsg);
  }, [send]);

  async function saveDraft(): Promise<boolean> {
    setBusy("save");
    const { error } = await sb.from("site_config").upsert({ id: "draft", data: config, updated_at: new Date().toISOString() });
    setBusy("");
    if (error) return toast(error.message, "err"), false;
    setSavedDraft(json(config));
    toast("Draft saved (not public yet)");
    return true;
  }
  async function publish() {
    if (!confirm("Publish these changes to the live website?")) return;
    setBusy("publish");
    const now = new Date().toISOString();
    const { error } = await sb.from("site_config").upsert([{ id: "draft", data: config, updated_at: now }, { id: "published", data: config, updated_at: now }]);
    setBusy("");
    if (error) return toast(error.message, "err");
    setSavedDraft(json(config));
    setPublished(json(config));
    toast("Published — the live website is updated");
  }
  function reset() {
    if (!confirm("Reset ALL design settings and text to the original defaults? This only changes your draft until you Save and Publish.")) return;
    setConfig(DEFAULT_CONFIG);
    toast("Defaults loaded into your draft — Save / Publish to keep them");
  }
  function discard() {
    if (!confirm("Discard unsaved edits and reload the last saved draft?")) return;
    load();
  }

  const ctx = useMemo(() => ({ sb, config, setPath, toast }), [sb, config, setPath, toast]);

  const page = (() => {
    switch (mod) {
      case "overview": return <Overview hasUnpublished={unpublished} hasUnsaved={dirty} onGo={(id) => setMod(id as ModuleId)} />;
      case "hero": return <ConfigPage title="Hero section" desc="Everything on the cover: texts, floating photo and its position, size and rotation." fields={HERO_FIELDS} />;
      case "phone": return <ConfigPage title="3D smartphone mockup" desc="Upload your own screenshot, then position, zoom and angle it. The live preview on the right shows changes before you publish." fields={PHONE_FIELDS} />;
      case "about": return <ConfigPage title="About me" desc="Name, introduction, facts and philosophy." fields={ABOUT_FIELDS} />;
      case "images": return <ConfigPage title="Profile & image manager" desc="Upload or replace every key image. Files are stored permanently in Supabase Storage." fields={IMAGE_FIELDS} />;
      case "resume": return <ResumeManager />;
      case "projects": return <ProjectManager />;
      case "categories":
        return (
          <Collection table="categories" title="Gallery categories" desc="Categories appear as filter buttons once they contain at least one published project." summary={(r) => String(r.name)}
            blank={() => ({ name: "New category", slug: `category-${Date.now().toString(36)}` })}
            fields={[{ key: "name", label: "Name", type: "text" }, { key: "slug", label: "Slug (unique, lowercase)", type: "text" }]} />
        );
      case "experience":
        return (
          <Collection table="experiences" title="Experience" desc="Jobs, freelance work and client projects. Put one bullet per line in responsibilities and achievements." summary={(r) => `${r.period || ""} ${r.position || ""} ${r.company ? "— " + r.company : ""}`}
            blank={{ company: "Company", position: "Position", period: "2024 – Present", kind: "job" }}
            fields={[
              { key: "company", label: "Company / client", type: "text" }, { key: "position", label: "Position", type: "text" },
              { key: "period", label: "Employment period", type: "text" },
              { key: "kind", label: "Type", type: "select", options: [{ value: "job", label: "Full-time job" }, { value: "freelance", label: "Freelance" }, { value: "client", label: "Client project" }] },
              { key: "responsibilities", label: "Responsibilities (one per line)", type: "textarea" }, { key: "achievements", label: "Achievements (one per line)", type: "textarea" },
            ]} />
        );
      case "skills":
        return (
          <Collection table="skills" title="Skills & software" desc="Software shows as icon tiles; skills show with a level bar." summary={(r) => `${r.kind === "software" ? "🛠" : "★"} ${r.name} ${r.kind === "skill" ? `(${r.level}%)` : ""}`}
            blank={{ kind: "skill", name: "New skill", level: 80 }}
            fields={[
              { key: "kind", label: "Type", type: "select", options: [{ value: "software", label: "Software (icon tile)" }, { value: "skill", label: "Skill (level bar)" }] },
              { key: "name", label: "Name", type: "text" }, { key: "level", label: "Skill level", type: "number", min: 0, max: 100 },
              { key: "icon_text", label: "Icon letters (e.g. Ps)", type: "text" },
              { key: "icon_url", label: "Custom icon image (optional)", type: "image" },
            ]} />
        );
      case "services":
        return (
          <Collection table="services" title="Services" summary={(r) => String(r.title)} iconPicker="service" blank={{ title: "New service", description: "", icon: "sparkles" }}
            fields={[{ key: "title", label: "Title", type: "text" }, { key: "description", label: "Short description", type: "textarea" }, { key: "icon", label: "Icon", type: "text" }]} />
        );
      case "contact": return <ConfigPage title="Contact information" desc="Email, phone and WhatsApp shown in the contact section. Messages sent through the form arrive in the Overview inbox." fields={CONTACT_FIELDS} />;
      case "socials":
        return (
          <Collection table="socials" title="Social media links" summary={(r) => `${r.label} — ${r.url}`} iconPicker="social" blank={{ platform: "link", label: "New link", url: "https://" }}
            fields={[{ key: "platform", label: "Icon / platform", type: "text" }, { key: "label", label: "Label", type: "text" }, { key: "url", label: "URL (https://…)", type: "text" }]} />
        );
      case "headings": return <ConfigPage title="Headings & footer" desc="Section headings, intro lines and footer text." fields={HEADING_FIELDS} />;
      case "typography": return <ConfigPage title="Typography" desc="Fonts load from Google Fonts. Sizes apply across the whole site." fields={TYPO_FIELDS} />;
      case "theme": return <ConfigPage title="Colour & theme" fields={THEME_FIELDS} />;
      case "glass": return <ConfigPage title="Glassmorphism" desc="Applies to every glass card, panel, button and the navigation bar." fields={GLASS_FIELDS} />;
      case "layout":
        return (
          <>
            <ConfigPage title="Layout & spacing" desc="Content width, spacing, button style and portfolio gallery layout." fields={LAYOUT_FIELDS} />
            <div className="mt-6"><SectionsManager mode="style" /></div>
          </>
        );
      case "animation": return <ConfigPage title="Animation" fields={ANIM_FIELDS} />;
      case "seo": return <ConfigPage title="SEO" desc="Title, description and social-share image used by search engines and link previews." fields={SEO_FIELDS} />;
      case "visibility":
        return (
          <>
            <PageHead title="Website visibility & sections" desc="Show or hide whole sections, change their order and menu names, or put the site in maintenance mode." />
            <div className="mb-6 max-w-md"><Toggle label="Website is online (off = “Back soon” page for visitors)" checked={config.siteOnline} onChange={(v) => setPath("siteOnline", v)} /></div>
            <SectionsManager mode="order" />
          </>
        );
      case "backup": return <Backup onImported={() => { load(); setPreviewKey((k) => k + 1); }} />;
    }
  })();

  const frameW = device === "desktop" ? "100%" : device === "tablet" ? "820px" : "390px";
  const allItems = NAV.flatMap((g) => g.items);

  return (
    <AdminCtx.Provider value={ctx}>
      <div className="min-h-screen bg-[#080B12] text-white" style={{ fontFamily: "Inter, system-ui, sans-serif" }}>
        {/* top bar */}
        <header className="sticky top-0 z-[60] flex flex-wrap items-center gap-2 border-b border-white/10 bg-[#0b101c]/95 px-4 py-3 backdrop-blur">
          <button className={`${btnGhost} lg:hidden`} onClick={() => setMenu((m) => !m)} aria-label="Toggle menu">☰</button>
          <h1 className="mr-auto text-base font-bold">Portfolio Admin</h1>
          <span className={`hidden rounded-full px-3 py-1 text-xs sm:inline ${dirty ? "bg-amber-400/20 text-amber-300" : unpublished ? "bg-sky-400/20 text-sky-300" : "bg-emerald-400/20 text-emerald-300"}`}>
            {dirty ? "Unsaved changes" : unpublished ? "Saved · not published" : "Live = draft"}
          </span>
          <button className={btnGhost} onClick={() => setPreviewOpen((o) => !o)}>{previewOpen ? "Close preview" : "Live preview"}</button>
          <button className={btnGhost} onClick={discard} disabled={!dirty}>Discard</button>
          <button className={btnGhost} onClick={reset}>Reset</button>
          <button className={btnGhost} onClick={saveDraft} disabled={!dirty || busy !== ""}>{busy === "save" ? "Saving…" : "Save draft"}</button>
          <button className={btnCls} onClick={async () => { if (dirty && !(await saveDraft())) return; await publish(); }} disabled={(!dirty && !unpublished) || busy !== ""}>{busy === "publish" ? "Publishing…" : "Publish"}</button>
          <a className={btnGhost} href="/" target="_blank" rel="noopener noreferrer">View site</a>
          <button className={btnGhost} onClick={() => sb.auth.signOut()} title={email}>Sign out</button>
        </header>

        <div className="flex">
          {/* sidebar */}
          <nav aria-label="Dashboard modules" className={`${menu ? "block" : "hidden"} fixed inset-y-0 left-0 top-[60px] z-50 w-64 shrink-0 overflow-y-auto border-r border-white/10 bg-[#0b101c] p-3 lg:sticky lg:top-[61px] lg:block lg:h-[calc(100vh-61px)] ${previewOpen ? "xl:hidden" : ""}`}>
            {NAV.map((g) => (
              <div key={g.group} className="mb-4">
                <p className="mb-1 px-2 text-[0.65rem] font-semibold uppercase tracking-widest text-white/30">{g.group}</p>
                {g.items.map((i) => (
                  <button key={i.id} onClick={() => { setMod(i.id); setMenu(false); }} aria-current={mod === i.id ? "page" : undefined}
                    className={`block w-full rounded-lg px-3 py-2 text-left text-sm transition ${mod === i.id ? "bg-[#075BFF] text-white" : "text-white/70 hover:bg-white/5"}`}>
                    {i.label}
                  </button>
                ))}
              </div>
            ))}
          </nav>

          <main className={`min-w-0 flex-1 p-4 sm:p-6 lg:p-8 ${previewOpen ? "xl:mr-[50%]" : ""}`} onClick={() => menu && setMenu(false)}>
            <label className={`mb-4 block lg:hidden ${previewOpen ? "xl:block" : ""}`}>
              <span className="sr-only">Module</span>
              <select className={inputCls} value={mod} onChange={(e) => setMod(e.target.value as ModuleId)}>
                {allItems.map((i) => <option key={i.id} value={i.id} className="bg-[#0d1220]">{i.label}</option>)}
              </select>
            </label>
            {!loaded ? <p className="text-white/50">Loading your settings…</p> : <div className="mx-auto max-w-4xl">{page}</div>}
          </main>
        </div>

        {/* live preview */}
        {previewOpen && (
          <aside className="fixed bottom-0 right-0 top-[61px] z-[55] flex w-full flex-col border-l border-white/15 bg-[#05070c] shadow-2xl lg:w-[58%] xl:w-1/2" aria-label="Live preview">
            <div className="flex flex-wrap items-center gap-2 border-b border-white/10 p-2">
              <span className="px-2 text-xs text-white/50">Preview of your draft (not public)</span>
              {(["desktop", "tablet", "mobile"] as const).map((d) => (
                <button key={d} className={`${d === device ? btnCls : btnGhost} !py-1 text-xs capitalize`} onClick={() => setDevice(d)}>{d}</button>
              ))}
              <button className={`${btnGhost} !py-1 text-xs`} onClick={() => setPreviewKey((k) => k + 1)}>Reload</button>
              <a className={`${btnGhost} !py-1 text-xs`} href="/preview" target="_blank" rel="noopener noreferrer">New tab</a>
              <button className={`${btnGhost} ml-auto !py-1 text-xs`} onClick={() => setPreviewOpen(false)}>Close</button>
            </div>
            <div className="flex min-h-0 flex-1 justify-center overflow-auto bg-[#10131c] p-0 sm:p-3">
              <iframe key={previewKey} ref={iframe} src="/preview" title="Website preview" onLoad={send} className="h-full border-0 bg-[#080B12]" style={{ width: frameW, maxWidth: "100%" }} />
            </div>
          </aside>
        )}

        {toastMsg && (
          <div role="status" className={`fixed bottom-5 left-1/2 z-[500] max-w-[90vw] -translate-x-1/2 rounded-xl px-4 py-3 text-sm font-medium shadow-xl ${toastMsg.kind === "err" ? "bg-red-600" : "bg-emerald-600"}`}>
            {toastMsg.msg}
          </div>
        )}
      </div>
    </AdminCtx.Provider>
  );
}
