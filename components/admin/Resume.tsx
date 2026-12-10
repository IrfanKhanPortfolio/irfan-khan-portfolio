"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { FLOPPY_FIELDS } from "@/lib/adminSchemas";
import type { Resume } from "@/lib/types";
import { removeFile, uploadFile } from "@/lib/upload";
import { btnCls, btnDanger, btnGhost, Card, FieldRenderer, inputCls, Label, PageHead, Toggle, useAdmin } from "./ui";

const MAX_MB = 25;

export default function ResumeManager() {
  const { sb, toast } = useAdmin();
  const [rows, setRows] = useState<Resume[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [title, setTitle] = useState("");
  const [publishNow, setPublishNow] = useState(true);
  const [preview, setPreview] = useState<Resume | null>(null);
  const newRef = useRef<HTMLInputElement>(null);
  const replaceRef = useRef<HTMLInputElement>(null);
  const [replaceId, setReplaceId] = useState<string | null>(null);

  const load = useCallback(async () => {
    const { data, error } = await sb.from("resumes").select("*").order("created_at", { ascending: false });
    if (error) toast(error.message, "err");
    setRows((data ?? []) as Resume[]);
    setLoading(false);
  }, [sb, toast]);
  useEffect(() => void load(), [load]);

  const validate = (f: File) => {
    if (f.type !== "application/pdf" && !f.name.toLowerCase().endsWith(".pdf")) return "Please choose a PDF file.";
    if (f.size > MAX_MB * 1024 * 1024) return `PDF is larger than ${MAX_MB} MB.`;
    return "";
  };

  async function makePublic(id: string) {
    // only one resume may be public (unique index) so clear the old one first
    const a = await sb.from("resumes").update({ is_public: false }).eq("is_public", true);
    if (a.error) return toast(a.error.message, "err");
    const b = await sb.from("resumes").update({ is_public: true }).eq("id", id);
    if (b.error) return toast(b.error.message, "err");
    toast("This resume is now public");
    load();
  }

  async function upload(file?: File) {
    if (!file) return;
    const bad = validate(file);
    if (bad) return toast(bad, "err");
    setBusy(true);
    try {
      const { url, path } = await uploadFile(file, "resumes");
      const { data, error } = await sb.from("resumes").insert({ title: title.trim() || file.name.replace(/\.pdf$/i, ""), file_path: path, file_url: url, is_public: false }).select().single();
      if (error) {
        await removeFile(path).catch(() => undefined);
        throw new Error(error.message);
      }
      setTitle("");
      if (publishNow || rows.length === 0) await makePublic((data as Resume).id);
      else load();
      toast("Resume uploaded");
    } catch (e) {
      toast((e as Error).message, "err");
    } finally {
      setBusy(false);
      if (newRef.current) newRef.current.value = "";
    }
  }

  async function replace(file?: File) {
    const row = rows.find((r) => r.id === replaceId);
    if (!file || !row) return;
    const bad = validate(file);
    if (bad) return toast(bad, "err");
    setBusy(true);
    try {
      const { url, path } = await uploadFile(file, "resumes");
      const { error } = await sb.from("resumes").update({ file_path: path, file_url: url }).eq("id", row.id);
      if (error) {
        await removeFile(path).catch(() => undefined);
        throw new Error(error.message);
      }
      await removeFile(row.file_path).catch(() => undefined);
      toast("PDF replaced");
      load();
    } catch (e) {
      toast((e as Error).message, "err");
    } finally {
      setBusy(false);
      setReplaceId(null);
      if (replaceRef.current) replaceRef.current.value = "";
    }
  }

  async function remove(r: Resume) {
    if (!confirm(`Delete “${r.title}”? The PDF file will be removed permanently.`)) return;
    const { error } = await sb.from("resumes").delete().eq("id", r.id);
    if (error) return toast(error.message, "err");
    await removeFile(r.file_path).catch(() => undefined);
    toast("Resume deleted");
    load();
  }

  async function rename(r: Resume, t: string) {
    const { error } = await sb.from("resumes").update({ title: t }).eq("id", r.id);
    if (error) toast(error.message, "err");
  }

  return (
    <>
      <PageHead title="Resume & Floppy Disk" desc="Upload PDF versions of your CV and choose which one visitors get when they click the floppy disk. Resume files go live immediately; floppy appearance settings follow the Save / Publish flow." />

      <div className="space-y-6">
        <Card title="Upload a new resume (PDF)">
          <div className="grid gap-4 md:grid-cols-[1fr_auto] md:items-end">
            <Label label="Version name" help="Example: “Resume 2026 — Design focus”">
              <input className={inputCls} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Resume 2026" />
            </Label>
            <div>
              <input ref={newRef} type="file" accept="application/pdf,.pdf" className="sr-only" onChange={(e) => upload(e.target.files?.[0])} />
              <button className={btnCls} disabled={busy} onClick={() => newRef.current?.click()}>{busy ? "Working…" : "Choose PDF & upload"}</button>
            </div>
          </div>
          <div className="mt-4 max-w-sm"><Toggle label="Make it the public resume immediately" checked={publishNow} onChange={setPublishNow} /></div>
        </Card>

        <Card title={`Resume versions (${rows.length})`}>
          <input ref={replaceRef} type="file" accept="application/pdf,.pdf" className="sr-only" onChange={(e) => replace(e.target.files?.[0])} />
          {loading ? <p className="text-white/50">Loading…</p> : rows.length === 0 ? <p className="text-sm text-white/50">No resume uploaded yet. Visitors will see a “no resume published” message until you upload one.</p> : (
            <ul className="space-y-3">
              {rows.map((r) => (
                <li key={r.id} className={`rounded-xl border p-3 ${r.is_public ? "border-[#168BFF] bg-[#075BFF]/10" : "border-white/10"}`}>
                  <div className="flex flex-wrap items-center gap-2">
                    <input aria-label="Version name" className={`${inputCls} !w-auto min-w-0 flex-1`} defaultValue={r.title} onBlur={(e) => e.target.value !== r.title && rename(r, e.target.value)} />
                    {r.is_public && <span className="rounded-full bg-[#168BFF] px-2.5 py-0.5 text-xs font-semibold">PUBLIC</span>}
                  </div>
                  <p className="mt-1 text-xs text-white/40">Uploaded {new Date(r.created_at).toLocaleString()}</p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {!r.is_public && <button className={btnCls} onClick={() => makePublic(r.id)}>Make public</button>}
                    <button className={btnGhost} onClick={() => setPreview(r)}>Preview</button>
                    <a className={btnGhost} href={r.file_url} target="_blank" rel="noopener noreferrer" download>Download</a>
                    <button className={btnGhost} disabled={busy} onClick={() => { setReplaceId(r.id); replaceRef.current?.click(); }}>Replace PDF</button>
                    <button className={btnDanger} onClick={() => remove(r)}>Delete</button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card title="Floppy disk appearance & text">
          <FieldRenderer fields={FLOPPY_FIELDS} />
        </Card>
      </div>

      {preview && (
        <div className="fixed inset-0 z-[400] flex items-center justify-center bg-black/80 p-4" onClick={() => setPreview(null)} role="dialog" aria-modal="true" aria-label="Resume preview">
          <div className="flex h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-white/15 bg-[#0d1220]" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between border-b border-white/10 p-3">
              <p className="truncate text-sm font-medium">{preview.title}</p>
              <button className={btnGhost} onClick={() => setPreview(null)}>Close</button>
            </div>
            <object data={preview.file_url} type="application/pdf" className="min-h-0 flex-1" aria-label="PDF preview">
              <p className="p-6 text-sm text-white/60">Your browser can’t show PDFs inline. <a className="underline" href={preview.file_url} target="_blank" rel="noopener noreferrer">Open it in a new tab</a>.</p>
            </object>
          </div>
        </div>
      )}
    </>
  );
}
