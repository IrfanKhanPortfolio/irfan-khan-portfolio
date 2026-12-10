import SiteView from "@/components/public/SiteView";
import { fetchSiteData } from "@/lib/data";
import { getServerClient, hasSupabase } from "@/lib/supabase";

export const dynamic = "force-dynamic";

export default async function Home() {
  const data = await fetchSiteData(getServerClient());
  return (
    <>
      {!hasSupabase && (
        <div className="fixed inset-x-0 bottom-0 z-[200] bg-amber-500 px-4 py-2 text-center text-sm font-medium text-black">
          Supabase is not configured yet — add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to .env.local (see README).
        </div>
      )}
      <SiteView data={data} />
    </>
  );
}
