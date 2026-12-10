"use client";

import { useEffect, useState } from "react";
import SiteView from "@/components/public/SiteView";
import { fetchSiteData } from "@/lib/data";
import { emptyData, mergeConfig } from "@/lib/defaults";
import { getBrowserClient } from "@/lib/supabase";
import type { SiteData } from "@/lib/types";

/**
 * Live preview. Loads the DRAFT config for the signed-in admin and, when embedded in the dashboard,
 * receives every unsaved edit through postMessage so changes show instantly.
 */
export default function PreviewPage() {
  const [data, setData] = useState<SiteData>(emptyData());
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let cancelled = false;
    fetchSiteData(getBrowserClient(), true).then((d) => {
      if (!cancelled) {
        setData(d);
        setReady(true);
      }
    });
    const onMsg = (e: MessageEvent) => {
      if (e.origin !== window.location.origin) return;
      if (e.data?.type === "draft-config") setData((d) => ({ ...d, config: mergeConfig(e.data.config) }));
    };
    window.addEventListener("message", onMsg);
    window.parent?.postMessage({ type: "preview-ready" }, window.location.origin);
    return () => {
      cancelled = true;
      window.removeEventListener("message", onMsg);
    };
  }, []);

  if (!ready) return <div className="flex min-h-screen items-center justify-center text-[var(--c-muted)]">Loading preview…</div>;
  return (
    <>
      <div className="fixed left-3 top-3 z-[300] rounded-full bg-amber-400 px-3 py-1 text-xs font-semibold text-black shadow-lg">PREVIEW — unpublished draft</div>
      <SiteView data={data} preview />
    </>
  );
}
