import type { ReactNode } from "react";

const P = (d: string) => <path d={d} />;

export const ICONS: Record<string, ReactNode> = {
  palette: <><circle cx="13.5" cy="6.5" r="1" /><circle cx="17.5" cy="10.5" r="1" /><circle cx="8.5" cy="7.5" r="1" /><circle cx="6.5" cy="12.5" r="1" />{P("M12 2a10 10 0 1 0 0 20c1.1 0 2-.9 2-2 0-.5-.2-1-.5-1.3-.3-.4-.5-.8-.5-1.3 0-1.1.9-2 2-2H17a5 5 0 0 0 5-5c0-4.4-4.5-8-10-8z")}</>,
  layers: <>{P("m12 2 10 5-10 5L2 7z")}{P("m2 17 10 5 10-5")}{P("m2 12 10 5 10-5")}</>,
  pen: <>{P("m12 19 7-7 3 3-7 7z")}{P("m18 13-1.5-7.5L2 2l3.5 14.5L13 18z")}{P("m2 2 7.6 7.6")}<circle cx="11" cy="11" r="2" /></>,
  megaphone: <>{P("m3 11 18-5v12L3 14z")}{P("M11.6 16.8a3 3 0 1 1-5.8-1.6")}</>,
  globe: <><circle cx="12" cy="12" r="10" />{P("M2 12h20")}{P("M12 2a15 15 0 0 1 0 20 15 15 0 0 1 0-20z")}</>,
  target: <><circle cx="12" cy="12" r="10" /><circle cx="12" cy="12" r="6" /><circle cx="12" cy="12" r="2" /></>,
  chart: <>{P("M3 3v18h18")}{P("M7 14l4-4 4 4 5-6")}</>,
  film: <><rect x="2" y="2" width="20" height="20" rx="2.2" />{P("M7 2v20M17 2v20M2 12h20M2 7h5M2 17h5M17 17h5M17 7h5")}</>,
  camera: <>{P("M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3z")}<circle cx="12" cy="13" r="3.5" /></>,
  sparkles: <>{P("m12 3 1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z")}{P("M19 3v4M21 5h-4")}</>,
  code: <>{P("m16 18 6-6-6-6")}{P("m8 6-6 6 6 6")}</>,
  mail: <><rect x="2" y="4" width="20" height="16" rx="2" />{P("m22 7-10 6L2 7")}</>,
  phone: <>{P("M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z")}</>,
  link: <>{P("M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7")}{P("M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7")}</>,
  whatsapp: <>{P("M3 21l1.7-5A9 9 0 1 1 8 19.3z")}{P("M9 10a5 5 0 0 0 5 5l1.2-1.2-2-1-.8.8a3 3 0 0 1-1.8-1.8l.8-.8-1-2z")}</>,
  facebook: P("M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"),
  instagram: <><rect x="2" y="2" width="20" height="20" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.5" cy="6.5" r=".6" /></>,
  linkedin: <>{P("M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-4 0v7h-4v-7a6 6 0 0 1 6-6z")}<rect x="2" y="9" width="4" height="12" /><circle cx="4" cy="4" r="2" /></>,
  behance: <>{P("M3 6h6a3 3 0 0 1 0 6H3zM3 12h7a3 3 0 0 1 0 6H3z")}{P("M15 7h6M15 15a3 3 0 0 0 6 0 3 3 0 0 0-6 0zm0 0v-1.5")}</>,
  dribbble: <><circle cx="12" cy="12" r="10" />{P("M19.1 4.9C15 8.5 9 8.8 2.5 8.4M8.6 2.3C14.6 9.3 17 14 18 21.5M2.2 14.5c6.4-1.2 12.4-.3 17.9 4.5")}</>,
  youtube: <><rect x="2" y="5" width="20" height="14" rx="4" />{P("m10 9 5 3-5 3z")}</>,
  tiktok: P("M16 3a5 5 0 0 0 5 5v3a8 8 0 0 1-5-1.6V15a6 6 0 1 1-6-6v3.2A2.8 2.8 0 1 0 13 15V3z"),
  twitter: P("M22 5.8a8 8 0 0 1-2.4.7 4 4 0 0 0 1.8-2.3 8 8 0 0 1-2.6 1 4.1 4.1 0 0 0-7 3.7A11.6 11.6 0 0 1 3.4 4.600a4.100 4.100 0 0 0 1.300 5.500 4 4 0 0 1-1.900-.5v.1a4.100 4.100 0 0 0 3.300 4 4 4 0 0 1-1.900.1 4.100 4.100 0 0 0 3.800 2.800A8.200 8.200 0 0 1 2 18.200 11.600 11.600 0 0 0 8.300 20c7.500 0 11.700-6.300 11.700-11.700v-.5A8.300 8.300 0 0 0 22 5.800z"),
  download: <>{P("M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4")}{P("m7 10 5 5 5-5M12 15V3")}</>,
  external: <>{P("M15 3h6v6M10 14 21 3")}{P("M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6")}</>,
  close: P("M18 6 6 18M6 6l12 12"),
  left: P("m15 18-6-6 6-6"),
  right: P("m9 18 6-6-6-6"),
  search: <><circle cx="11" cy="11" r="8" />{P("m21 21-4.3-4.3")}</>,
  play: P("m6 3 14 9-14 9z"),
};

export const ICON_NAMES = Object.keys(ICONS);

export default function Icon({ name, size = 22, className = "" }: { name: string; size?: number; className?: string }) {
  const node = ICONS[name] ?? ICONS.link;
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      {node}
    </svg>
  );
}
