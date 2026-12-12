"use client";

import { createContext, useContext, useRef, useState, type ReactNode } from "react";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { SiteConfig } from "@/lib/types";
import type { FieldDef } from "@/lib/adminSchemas";
import { removeFile, pathFromUrl, uploadFile } from "@/lib/upload";

/* ------------------------------------------------------------------ context */
export interface AdminCtxValue {
  sb: SupabaseClient;
  config: SiteConfig;
  setPath: (path: string, value: unknown) => void;
  toast: (msg: string, kind?: "ok" | "err") => void;
}
export const AdminCtx = createContext<AdminCtxValue | null>(null);
export const useAdmin = () => {
  const v = useContext(AdminCtx);
  if (!v) throw new Error("AdminCtx missing");
  return v;
};

export function getPath(obj: unknown, path: string): unknown {
  return path.split(".").reduce<unknown>((o, k) => (o && typeof o === "object" ? (o as Record<string, unknown>)[k] : undefined), obj);
}
export function setPathImmutable<T>(obj: T, path: string, value: unknown): T {
  const keys = path.split(".");
  const clone: Record<string, unknown> = { ...(obj as Record<string, unknown>) };
  let cur = clone;
  for (let i = 0; i < keys.length - 1; i++) {
    cur[keys[i]] = { ...(cur[keys[i]] as Record<string, unknown>) };
    cur = cur[keys[i]] as Record<string, unknown>;
  }
  cur[keys[keys.length - 1]] = value;
  return clone as T;
}

/* ------------------------------------------------------------------ primitives */
export const inputCls = "w-full rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-sm text-white placeholder:text-white/30 focus:border-[#168BFF] focus:outline-none";
export const btnCls = "inline-flex items-center justify-center gap-2 rounded-lg bg-[#075BFF] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#168BFF] disabled:cursor-not-allowed disabled:opacity-50";
export const btnGhost = "inline-flex items-center justify-center gap-2 rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-sm font-medium text-white transition hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-50";
export const btnDanger = "inline-flex items-center justify-center gap-2 rounded-lg border border-red-500/40 bg-red-500/10 px-3 py-2 text-sm font-medium text-red-300 transition hover:bg-red-500/20 disabled:opacity-50";

export function Card({ title, children, actions }: { title?: string; children: ReactNode; actions?: ReactNode }) {
  return (
    <section className="rounded-2xl border border-white/10 bg-white/[0.04] p-5">
      {(title || actions) && (
        <div className="mb-4 flex items-center justify-between gap-3">
          {title && <h3 className="text-base font-semibold">{title}</h3>}
          {actions}
        </div>
      )}
      {children}
    </section>
  );
}

export function Label({ label, help, children }: { label: string; help?: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1 block text-xs font-medium text-white/70">{label}</span>
      {children}
      {help && <span className="mt-1 block text-[0.7rem] text-white/40">{help}</span>}
    </label>
  );
}

export function Toggle({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <label className="flex cursor-pointer items-center justify-between gap-3 rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2.5">
      <span className="text-sm">{label}</span>
      <button type="button" role="switch" aria-checked={checked} aria-label={label} onClick={() => onChange(!checked)} className={`relative h-6 w-11 shrink-0 rounded-full transition ${checked ? "bg-[#075BFF]" : "bg-white/20"}`}>
        <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white transition-all ${checked ? "left-[22px]" : "left-0.5"}`} />
      </button>
    </label>
  );
}

/* ------------------------------------------------------------------ image upload input */
export function ImageInput({ value, onChange, folder = "images", accept = "image/*", label, preset }: { value: string; onChange: (url: string) => void; folder?: string; accept?: string; label?: string; preset?: string }) {
  const { toast } = useAdmin();
  const ref = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);

  async function pick(file?: File) {
    if (!file) return;
    setBusy(true);
    try {
      const { url } = await uploadFile(file, folder);
      onChange(url);
      toast("Uploaded");
    } catch (e) {
      toast((e as Error).message, "err");
    } finally {
      setBusy(false);
      if (ref.current) ref.current.value = "";
    }
  }

  return (
    <div className="flex items-center gap-3">
      <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-white/10 bg-black/40 text-[0.6rem] text-white/30">
        {value ? (
          accept.startsWith("video") ? <video src={value} className="h-full w-full object-cover" muted /> : /* eslint-disable-next-line @next/next/no-img-element */ <img src={value} alt={label ?? "preview"} className="h-full w-full object-cover" />
        ) : (
          "none"
        )}
      </div>
      <div className="flex flex-wrap gap-2">
        <input ref={ref} type="file" accept={accept} className="sr-only" id={`up-${folder}-${label}`} onChange={(e) => pick(e.target.files?.[0])} />
        <button type="button" className={btnGhost} disabled={busy} onClick={() => ref.current?.click()}>
          {busy ? "Uploading…" : value ? "Replace" : "Upload"}
        </button>
        {value && (
          <button
            type="button"
            className={btnDanger}
            onClick={async () => {
              const p = pathFromUrl(value);
              onChange("");
              if (p) removeFile(p).catch(() => undefined);
            }}
          >
            Remove
          </button>
        )}
        {preset && value !== preset && (
          <button type="button" className={btnGhost} onClick={() => onChange(preset)}>
            Use original supplied photo
          </button>
        )}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ config field renderer */
export function FieldRenderer({ fields }: { fields: FieldDef[] }) {
  const { config, setPath } = useAdmin();
  return (
    <div className="grid gap-4 md:grid-cols-2">
      {fields.map((f) => {
        if (f.type === "heading") {
          return (
            <div key={"h" + f.label} className="mt-3 border-t border-white/10 pt-4 md:col-span-2">
              <h3 className="font-semibold text-white">{f.label}</h3>
              {f.help && <p className="mt-1 text-xs text-white/50">{f.help}</p>}
            </div>
          );
        }
        const v = getPath(config, f.path);
        const wide = f.type === "textarea" || f.type === "image";
        const wrap = (node: ReactNode) => (
          <div key={f.path + f.label} className={wide ? "md:col-span-2" : ""}>
            {node}
          </div>
        );
        switch (f.type) {
          case "text":
            return wrap(
              <Label label={f.label} help={f.help}>
                <input className={inputCls} value={String(v ?? "")} placeholder={f.placeholder} onChange={(e) => setPath(f.path, e.target.value)} />
              </Label>
            );
          case "textarea":
            return wrap(
              <Label label={f.label} help={f.help}>
                <textarea className={inputCls} rows={4} value={String(v ?? "")} onChange={(e) => setPath(f.path, e.target.value)} />
              </Label>
            );
          case "color":
            return wrap(
              <Label label={f.label} help={f.help}>
                <div className="flex items-center gap-2">
                  <input type="color" aria-label={f.label} className="h-9 w-12 cursor-pointer rounded border border-white/15 bg-transparent" value={/^#[0-9a-f]{6}$/i.test(String(v)) ? String(v) : "#000000"} onChange={(e) => setPath(f.path, e.target.value)} />
                  <input className={inputCls} value={String(v ?? "")} onChange={(e) => setPath(f.path, e.target.value)} />
                </div>
              </Label>
            );
          case "toggle":
            return wrap(<Toggle label={f.label} checked={Boolean(v)} onChange={(x) => setPath(f.path, x)} />);
          case "image":
            return wrap(
              <Label label={f.label} help={f.help}>
                <ImageInput value={String(v ?? "")} onChange={(u) => setPath(f.path, u)} folder="site" label={f.label} preset={f.preset} />
              </Label>
            );
          case "select":
            return wrap(
              <Label label={f.label} help={f.help}>
                <select className={inputCls} value={String(v ?? "")} onChange={(e) => setPath(f.path, e.target.value)}>
                  {f.options.map((o) => (
                    <option key={o.value} value={o.value} className="bg-[#0d1220]">
                      {o.label}
                    </option>
                  ))}
                </select>
              </Label>
            );
          case "number":
          case "range":
            return wrap(
              <Label label={`${f.label} — ${Number(v ?? 0)}${f.unit ? ` ${f.unit}` : ""}`} help={f.help}>
                <div className="flex items-center gap-3">
                  <input type="range" className="w-full accent-[#168BFF]" min={f.min} max={f.max} step={f.step ?? 1} value={Number(v ?? 0)} onChange={(e) => setPath(f.path, Number(e.target.value))} aria-label={f.label} />
                  <input type="number" className={`${inputCls} !w-24`} min={f.min} max={f.max} step={f.step ?? 1} value={Number(v ?? 0)} onChange={(e) => setPath(f.path, Number(e.target.value))} aria-label={`${f.label} value`} />
                </div>
              </Label>
            );
        }
      })}
    </div>
  );
}

export function PageHead({ title, desc }: { title: string; desc?: string }) {
  return (
    <header className="mb-6">
      <h2 className="text-2xl font-bold">{title}</h2>
      {desc && <p className="mt-1 text-sm text-white/50">{desc}</p>}
    </header>
  );
}

export function ConfigPage({ title, desc, fields }: { title: string; desc?: string; fields: FieldDef[] }) {
  return (
    <>
      <PageHead title={title} desc={desc} />
      <Card>
        <FieldRenderer fields={fields} />
      </Card>
    </>
  );
}
