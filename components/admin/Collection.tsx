"use client";

import { useCallback, useEffect, useState } from "react";
import Icon from "@/components/Icon";
import { ICON_CHOICES, SOCIAL_PLATFORMS, type ColField } from "@/lib/adminSchemas";
import { btnCls, btnDanger, btnGhost, Card, ImageInput, inputCls, Label, PageHead, Toggle, useAdmin } from "./ui";

type Row = { id: string; sort: number } & Record<string, unknown>;

/** Generic CRUD manager for a simple table: list, add, edit, reorder, show/hide, delete. */
export default function Collection({
  table, title, desc, fields, blank, summary, visibleKey = "visible", iconPicker,
}: {
  table: string; title: string; desc?: string; fields: ColField[]; blank: Record<string, unknown> | (() => Record<string, unknown>);
  summary: (r: Row) => string; visibleKey?: string; iconPicker?: "service" | "social";
}) {
  const { sb, toast } = useAdmin();
  const [rows, setRows] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);
  const [openId, setOpenId] = useState<string | null>(null);

  const load = useCallback(async () => {
    const { data, error } = await sb.from(table).select("*").order("sort", { ascending: true });
    if (error) toast(error.message, "err");
    setRows((data ?? []) as Row[]);
    setLoading(false);
  }, [sb, table, toast]);
  useEffect(() => void load(), [load]);

  async function add() {
    const sort = rows.length ? Math.max(...rows.map((r) => r.sort)) + 1 : 1;
    const { data, error } = await sb.from(table).insert({ ...(typeof blank === "function" ? blank() : blank), sort }).select().single();
    if (error) return toast(error.message, "err");
    setRows((r) => [...r, data as Row]);
    setOpenId((data as Row).id);
    toast("Added");
  }
  async function remove(id: string) {
    if (!confirm("Delete this item permanently?")) return;
    const { error } = await sb.from(table).delete().eq("id", id);
    if (error) return toast(error.message, "err");
    setRows((r) => r.filter((x) => x.id !== id));
    toast("Deleted");
  }
  async function move(i: number, d: -1 | 1) {
    const j = i + d;
    if (j < 0 || j >= rows.length) return;
    const a = rows[i], b = rows[j];
    const next = [...rows];
    next[i] = { ...b, sort: a.sort };
    next[j] = { ...a, sort: b.sort };
    setRows(next);
    const r1 = await sb.from(table).update({ sort: b.sort }).eq("id", a.id);
    const r2 = await sb.from(table).update({ sort: a.sort }).eq("id", b.id);
    if (r1.error || r2.error) { toast("Could not reorder", "err"); load(); }
  }
  async function patch(id: string, values: Record<string, unknown>) {
    const { error } = await sb.from(table).update(values).eq("id", id);
    if (error) return toast(error.message, "err"), false;
    setRows((r) => r.map((x) => (x.id === id ? { ...x, ...values } : x)));
    return true;
  }

  return (
    <>
      <PageHead title={title} desc={desc} />
      <div className="mb-4"><button className={btnCls} onClick={add}>+ Add new</button></div>
      {loading ? <p className="text-white/50">Loading…</p> : rows.length === 0 ? <Card><p className="text-sm text-white/50">Nothing here yet. Click “Add new”.</p></Card> : (
        <ul className="space-y-3">
          {rows.map((r, i) => (
            <li key={r.id} className="rounded-2xl border border-white/10 bg-white/[0.04]">
              <div className="flex flex-wrap items-center gap-2 p-3">
                <button className="min-w-0 flex-1 truncate text-left text-sm font-medium" onClick={() => setOpenId(openId === r.id ? null : r.id)} aria-expanded={openId === r.id}>
                  {summary(r) || "(untitled)"} {r[visibleKey] === false && <span className="ml-2 rounded bg-white/10 px-1.5 py-0.5 text-[0.65rem] text-white/60">hidden</span>}
                </button>
                <button className={btnGhost} onClick={() => move(i, -1)} disabled={i === 0} aria-label="Move up">↑</button>
                <button className={btnGhost} onClick={() => move(i, 1)} disabled={i === rows.length - 1} aria-label="Move down">↓</button>
                <button className={btnGhost} onClick={() => patch(r.id, { [visibleKey]: !(r[visibleKey] !== false) })}>{r[visibleKey] !== false ? "Hide" : "Show"}</button>
                <button className={btnDanger} onClick={() => remove(r.id)}>Delete</button>
              </div>
              {openId === r.id && <RowEditor row={r} fields={fields} iconPicker={iconPicker} onSave={(v) => patch(r.id, v).then((ok) => ok && toast("Saved"))} />}
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

function RowEditor({ row, fields, iconPicker, onSave }: { row: Row; fields: ColField[]; iconPicker?: "service" | "social"; onSave: (v: Record<string, unknown>) => void }) {
  const [draft, setDraft] = useState<Record<string, unknown>>(() => Object.fromEntries(fields.map((f) => [f.key, row[f.key]])));
  const set = (k: string, v: unknown) => setDraft((d) => ({ ...d, [k]: v }));
  const iconKey = iconPicker === "service" ? "icon" : iconPicker === "social" ? "platform" : null;
  const iconChoices = iconPicker === "service" ? ICON_CHOICES : SOCIAL_PLATFORMS;

  return (
    <div className="space-y-4 border-t border-white/10 p-4">
      <div className="grid gap-4 md:grid-cols-2">
        {fields.map((f) => {
          if (iconKey && f.key === iconKey) {
            return (
              <div key={f.key} className="md:col-span-2">
                <span className="mb-1 block text-xs font-medium text-white/70">{f.label}</span>
                <div className="flex flex-wrap gap-2">
                  {iconChoices.map((n) => (
                    <button key={n} type="button" onClick={() => set(f.key, n)} aria-label={n} aria-pressed={draft[f.key] === n} title={n} className={`flex h-10 w-10 items-center justify-center rounded-lg border ${draft[f.key] === n ? "border-[#168BFF] bg-[#075BFF]/30" : "border-white/15 bg-white/5"}`}>
                      <Icon name={n} size={18} />
                    </button>
                  ))}
                </div>
              </div>
            );
          }
          const v = draft[f.key];
          switch (f.type) {
            case "text": return <Label key={f.key} label={f.label} help={f.help}><input className={inputCls} value={String(v ?? "")} placeholder={f.placeholder} onChange={(e) => set(f.key, e.target.value)} /></Label>;
            case "textarea": return <div key={f.key} className="md:col-span-2"><Label label={f.label} help={f.help}><textarea rows={4} className={inputCls} value={String(v ?? "")} placeholder={f.placeholder} onChange={(e) => set(f.key, e.target.value)} /></Label></div>;
            case "number": return <Label key={f.key} label={`${f.label} — ${Number(v ?? 0)}`}><input type="range" min={f.min} max={f.max} className="w-full accent-[#168BFF]" value={Number(v ?? 0)} onChange={(e) => set(f.key, Number(e.target.value))} /></Label>;
            case "toggle": return <Toggle key={f.key} label={f.label} checked={Boolean(v)} onChange={(x) => set(f.key, x)} />;
            case "image": return <div key={f.key}><Label label={f.label} help={f.help}><ImageInput value={String(v ?? "")} onChange={(u) => set(f.key, u)} folder="icons" label={f.label} /></Label></div>;
            case "select": return <Label key={f.key} label={f.label}><select className={inputCls} value={String(v ?? "")} onChange={(e) => set(f.key, e.target.value)}>{f.options.map((o) => <option key={o.value} value={o.value} className="bg-[#0d1220]">{o.label}</option>)}</select></Label>;
          }
        })}
      </div>
      <button className={btnCls} onClick={() => onSave(draft)}>Save changes</button>
    </div>
  );
}
