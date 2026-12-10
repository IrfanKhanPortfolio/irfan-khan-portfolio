import type { SupabaseClient } from "@supabase/supabase-js";
import { DEFAULT_CONFIG, emptyData, mergeConfig } from "./defaults";
import type { SiteData } from "./types";

const bySort = <T extends { sort: number }>(a: T, b: T) => a.sort - b.sort;

/** Loads everything the public site needs. `draft` = admin preview (falls back to published). */
export async function fetchSiteData(client: SupabaseClient | null, draft = false): Promise<SiteData> {
  if (!client) return emptyData();
  try {
    const [cfg, cats, projs, exps, skills, services, socials, resume] = await Promise.all([
      client.from("site_config").select("id,data"),
      client.from("categories").select("*").eq("visible", true),
      client.from("projects").select("*").eq("published", true),
      client.from("experiences").select("*").eq("visible", true),
      client.from("skills").select("*").eq("visible", true),
      client.from("services").select("*").eq("visible", true),
      client.from("socials").select("*").eq("visible", true),
      client.from("resumes").select("*").eq("is_public", true).limit(1),
    ]);
    const rows = (cfg.data ?? []) as { id: string; data: unknown }[];
    const published = rows.find((r) => r.id === "published")?.data;
    const draftRow = rows.find((r) => r.id === "draft")?.data;
    const stored = draft ? draftRow ?? published : published;
    return {
      config: stored ? mergeConfig(stored) : DEFAULT_CONFIG,
      categories: ((cats.data ?? []) as SiteData["categories"]).sort(bySort),
      projects: ((projs.data ?? []) as SiteData["projects"]).sort(bySort),
      experiences: ((exps.data ?? []) as SiteData["experiences"]).sort(bySort),
      skills: ((skills.data ?? []) as SiteData["skills"]).sort(bySort),
      services: ((services.data ?? []) as SiteData["services"]).sort(bySort),
      socials: ((socials.data ?? []) as SiteData["socials"]).sort(bySort),
      resume: ((resume.data ?? [])[0] as SiteData["resume"]) ?? null,
    };
  } catch {
    return emptyData();
  }
}
