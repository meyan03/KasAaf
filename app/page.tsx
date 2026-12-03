import { permanentRedirect } from "next/navigation";
import KasAafApp from "@/components/kasaaf-app";
import { routeMetadata } from "@/lib/page-metadata";
import { legacyDestination } from "@/lib/routes";

export const metadata = routeMetadata("home");
export default async function HomePage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const values = await searchParams;
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(values || {})) if (typeof value === "string") params.set(key, value);
  const target = legacyDestination(params);
  if (target) permanentRedirect(target);
  return <KasAafApp initialQuery={params.toString()} />;
}
