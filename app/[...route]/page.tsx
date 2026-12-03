import { notFound } from "next/navigation";
import KasAafApp from "@/components/kasaaf-app";
import { routeMetadata } from "@/lib/page-metadata";
import { resolveRoute } from "@/lib/routes";
import { listings } from "@/lib/listings";

type Props = { params: Promise<{ route: string[] }>; searchParams: Promise<Record<string, string | string[] | undefined>> };
export async function generateMetadata({ params }: Props) {
  const route = resolveRoute(`/${(await params).route.join("/")}`);
  return route ? routeMetadata(route.view, route.listing, route.event) : { title: "Page introuvable", robots: { index: false } };
}
export default async function RoutedPage({ params, searchParams }: Props) {
  const route = resolveRoute(`/${(await params).route.join("/")}`);
  if (!route) notFound();
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(await searchParams || {})) if (typeof value === "string") query.set(key, value);
  if (["hostDash", "agentDash", "adminDash"].includes(route.view) && !query.has("demo")) notFound();
  const selected = route.listing || listings.find((x) => String(x.id) === query.get("bien"));
  return <KasAafApp initialView={route.view} initialListingId={selected?.id} initialEvent={route.event} initialQuery={query.toString()} />;
}
