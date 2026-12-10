"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { Category, Project } from "@/lib/types";
import { pathFromUrl, removeFile, uploadFile } from "@/lib/upload";
import { btnCls, btnDanger, btnGhost, Card, ImageInput, inputCls, Label, PageHead, Toggle, useAdmin } from "./ui";

export default function ProjectManager() {
  const { sb, toast } = useAdmin();
  const [rows, setRows] = useState<Project[]>([]);
  const [cats, setCats] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [openId, setOpenId] = useState<string | null>(null);
  const [filter, setFilter] = useState("all");

  const load = useCallback(async () => {
    const [p, c] = await Promise.all([sb.from("projects").select("*").order("sort", { ascending: true }), sb.from("categories").select("*").order("sort", { ascending: true })]);
    if (p.error) toast(p.error.message, "err");
    setRows((p.data ?? []) as Project[]);
    setCats((c.data ?? []) as Category[]);
    setLoading(false);
  }, [sb, toast]);
  useEffect(() => void load(), [load]);

  async function add() {
    const sort = rows.length ? Math.max(...rows.map((r) => r.sort)) + 1 : 1;
    const { data, error } = await sb.from("projects").insert({ title: "New project", sort, published: false, category_id: cats[0]?.id ?? null }).select().single();
    if (error) return toast(error.message, "err");
    setRows((r) => [...r, data as Project]);
    setOpenId((data as Project).id);
    toast("Project created as a hidden draft — fill it in, then publish");
  }
  async function patch(id: string, v: Partial<Project>) {
    const { error } = await sb.from("projects").update(v).eq("id", id);
    if (error) return toast(error.message, "err"), false;
    setRows((r) => r.map((x) => (x.id === id ? { ...x, ...v } : x)));
    return true;
  }
  async function remove(p: Project) {
    if (!confirm(`Delete “${p.title}” and its uploaded files permanently?`)) return;
    const { error } = await sb.from("projects").delete().eq("id", p.id);
    if (error) return toast(error.message, "err");
    const files = [p.thumbnail, p.video_url, ...p.images].map(pathFromUrl).filter(Boolean);
    await Promise.all(files.map((f) => removeFile(f).catch(() => undefined)));
    setRows((r) => r.filter((x) => x.id !== p.id));
    toast("Project deleted");
  }
  async function move(id: string, d: -1 | 1) {
    const i = rows.findIndex((r) => r.id === id);
    const j = i + d;
    if (i < 0 || j < 0 || j >= rows.length) return;
    const a = rows[i], b = rows[j];
    const next = [...rows];
    next[i] = { ...b, sort: a.sort };
    next[j] = { ...a, sort: b.sort };
    setRows(next);
    const r1 = await sb.from("projects").update({ sort: b.sort }).eq("id", a.id);
    const r2 = await sb.from("projects").update({ sort: a.sort }).eq("id", b.id);
    if (r1.error || r2.error) { toast("Could not reorder", "err"); load(); }
  }

  const shown = rows.filter((r) => filter === "all" || (filter === "none" ? !r.category_id : r.category_id === filter));
  const catName = (id: string | null) => cats.find((c) => c.id === id)?.name ?? "No category";

  return (
    <>
      <PageHead title="Portfolio Projects" desc="Changes here go live on the public gallery immediately: published projects appear, hidden ones don’t." />
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <button className={btnCls} onClick={add}>+ Add project</button>
        <select className={`${inputCls} !w-auto`} value={filter} onChange={(e) => setFilter(e.target.value)} aria-label="Filter by category">
          <option value="all" className="bg-[#0d1220]">All categories</option>
          {cats.map((c) => <option key={c.id} value={c.id} className="bg-[#0d1220]">{c.name}</option>)}
          <option value="none" className="bg-[#0d1220]">No category</option>
        </select>
        <span className="text-xs text-white/40">Order shown here = order on the site (featured projects come first).</span>
      </div>

      {loading ? <p className="text-white/50">Loading…</p> : shown.length === 0 ? <Card><p className="text-sm text-white/50">No projects here yet.</p></Card> : (
        <ul className="space-y-3">
          {shown.map((p) => (
            <li key={p.id} className="rounded-2xl border border-white/10 bg-white/[0.04]">
              <div className="flex flex-wrap items-center gap-3 p-3">
                <div className="h-14 w-14 shrink-0 overflow-hidden rounded-lg bg-black/40">
                  {(p.thumbnail || p.images[0]) && /* eslint-disable-next-line @next/next/no-img-element */ <img src={p.thumbnail || p.images[0]} alt="" className="h-full w-full object-cover" />}
                </div>
                <button className="min-w-0 flex-1 text-left" onClick={() => setOpenId(openId === p.id ? null : p.id)} aria-expanded={openId === p.id}>
                  <span className="block truncate text-sm font-semibold">{p.title}</span>
                  <span className="block truncate text-xs text-white/50">{catName(p.category_id)}</span>
                </button>
                {p.featured && <span className="rounded bg-yellow-400/20 px-2 py-0.5 text-xs text-yellow-300">Featured</span>}
                <span className={`rounded px-2 py-0.5 text-xs ${p.published ? "bg-emerald-400/20 text-emerald-300" : "bg-white/10 text-white/60"}`}>{p.published ? "Published" : "Hidden"}</span>
                <button className={btnGhost} onClick={() => move(p.id, -1)} aria-label="Move up">↑</button>
                <button className={btnGhost} onClick={() => move(p.id, 1)} aria-label="Move down">↓</button>
                <button className={btnGhost} onClick={() => patch(p.id, { published: !p.published })}>{p.published ? "Hide" : "Publish"}</button>
                <button className={btnDanger} onClick={() => remove(p)}>Delete</button>
              </div>
              {openId === p.id && <ProjectEditor key={p.id} project={p} cats={cats} onSave={async (v) => { if (await patch(p.id, v)) toast("Project saved"); }} />}
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

function ProjectEditor({ project, cats, onSave }: { project: Project; cats: Category[]; onSave: (v: Partial<Project>) => void }) {
  const { toast } = useAdmin();
  const [d, setD] = useState({ ...project, tagsText: project.tags.join(", ") });
  const set = <K extends keyof typeof d>(k: K, v: (typeof d)[K]) => setD((x) => ({ ...x, [k]: v }));
  const fileRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);

  async function addImages(files: FileList | null) {
    if (!files?.length) return;
    setBusy(true);
    try {
      const urls: string[] = [];
      for (const f of Array.from(files)) {
        if (!f.type.startsWith("image/")) { toast(`${f.name} is not an image`, "err"); continue; }
        urls.push((await uploadFile(f, "projects")).url);
      }
      setD((x) => ({ ...x, images: [...x.images, ...urls], thumbnail: x.thumbnail || urls[0] || "" }));
      if (urls.length) toast(`${urls.length} image(s) uploaded — remember to press Save project`);
    } catch (e) {
      toast((e as Error).message, "err");
    } finally {
      setBusy(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  }
  const dropImage = (url: string) => {
    setD((x) => ({ ...x, images: x.images.filter((i) => i !== url), thumbnail: x.thumbnail === url ? "" : x.thumbnail }));
    const p = pathFromUrl(url);
    if (p) removeFile(p).catch(() => undefined);
  };
  const moveImage = (i: number, dir: -1 | 1) =>
    setD((x) => {
      const arr = [...x.images];
      const j = i + dir;
      if (j < 0 || j >= arr.length) return x;
      [arr[i], arr[j]] = [arr[j], arr[i]];
      return { ...x, images: arr };
    });

  function save() {
    if (!d.title.trim()) return toast("Title is required", "err");
    if (d.external_url && !/^https?:\/\//i.test(d.external_url)) return toast("External link must start with http:// or https://", "err");
    onSave({
      title: d.title.trim(), description: d.description, category_id: d.category_id || null,
      tags: d.tagsText.split(",").map((t) => t.trim().replace(/^#/, "")).filter(Boolean),
      client: d.client, project_date: d.project_date || null, external_url: d.external_url,
      thumbnail: d.thumbnail, images: d.images, video_url: d.video_url, featured: d.featured, published: d.published,
    });
  }

  return (
    <div className="space-y-5 border-t border-white/10 p-4">
      <div className="grid gap-4 md:grid-cols-2">
        <Label label="Title"><input className={inputCls} value={d.title} onChange={(e) => set("title", e.target.value)} /></Label>
        <Label label="Category">
          <select className={inputCls} value={d.category_id ?? ""} onChange={(e) => set("category_id", e.target.value || null)}>
            <option value="" className="bg-[#0d1220]">No category</option>
            {cats.map((c) => <option key={c.id} value={c.id} className="bg-[#0d1220]">{c.name}</option>)}
          </select>
        </Label>
        <Label label="Client name"><input className={inputCls} value={d.client} onChange={(e) => set("client", e.target.value)} /></Label>
        <Label label="Project date"><input type="date" className={inputCls} value={d.project_date ?? ""} onChange={(e) => set("project_date", e.target.value || null)} /></Label>
        <Label label="Tags" help="Comma separated"><input className={inputCls} value={d.tagsText} onChange={(e) => set("tagsText", e.target.value)} placeholder="poster, branding, print" /></Label>
        <Label label="External project link"><input className={inputCls} value={d.external_url} onChange={(e) => set("external_url", e.target.value)} placeholder="https://behance.net/…" /></Label>
        <div className="md:col-span-2"><Label label="Description"><textarea rows={4} className={inputCls} value={d.description} onChange={(e) => set("description", e.target.value)} /></Label></div>
      </div>

      <div>
        <span className="mb-2 block text-xs font-medium text-white/70">Thumbnail (shown on the carousel card)</span>
        <ImageInput value={d.thumbnail} onChange={(u) => set("thumbnail", u)} folder="projects" label="thumbnail" />
      </div>

      <div>
        <div className="mb-2 flex items-center justify-between">
          <span className="text-xs font-medium text-white/70">Gallery images ({d.images.length}) — click “Use as thumbnail” to choose the cover</span>
          <input ref={fileRef} type="file" accept="image/*" multiple className="sr-only" onChange={(e) => addImages(e.target.files)} />
          <button className={btnGhost} disabled={busy} onClick={() => fileRef.current?.click()}>{busy ? "Uploading…" : "+ Upload images"}</button>
        </div>
        {d.images.length > 0 && (
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {d.images.map((u, i) => (
              <li key={u} className="overflow-hidden rounded-xl border border-white/10 bg-black/30">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={u} alt={`Project image ${i + 1}`} loading="lazy" className="aspect-square w-full object-cover" />
                <div className="flex flex-wrap gap-1 p-2">
                  <button className={`${btnGhost} !px-2 !py-1 text-xs`} onClick={() => moveImage(i, -1)} aria-label="Move image earlier">←</button>
                  <button className={`${btnGhost} !px-2 !py-1 text-xs`} onClick={() => moveImage(i, 1)} aria-label="Move image later">→</button>
                  <button className={`${btnGhost} !px-2 !py-1 text-xs`} onClick={() => set("thumbnail", u)}>{d.thumbnail === u ? "✓ Cover" : "Use as thumbnail"}</button>
                  <button className={`${btnDanger} !px-2 !py-1 text-xs`} onClick={() => dropImage(u)}>Remove</button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div>
        <span className="mb-2 block text-xs font-medium text-white/70">Video (optional, MP4/WebM, up to 50 MB — compress longer videos or paste a YouTube/Vimeo link in “External project link”)</span>
        <ImageInput value={d.video_url} onChange={(u) => set("video_url", u)} folder="videos" accept="video/*" label="video" />
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <Toggle label="Featured (shown first)" checked={d.featured} onChange={(v) => set("featured", v)} />
        <Toggle label="Published (visible on the website)" checked={d.published} onChange={(v) => set("published", v)} />
      </div>
      <button className={btnCls} onClick={save}>Save project</button>
    </div>
  );
}
