"use client";

import { HotelPartners } from "./hotel-partners";
import { useEffect, useMemo, useState, useId } from "react";
import { ConciergePage, IncludedAttentions, NeighborhoodGuide } from "./concierge";
import { emptyConcierge } from "@/lib/concierge";
import { BookingFlow, TravelerSpace, HostReservationPreview, useBookingSession } from "@/components/booking-flow";
import { hostProjection } from "@/lib/booking";
import { eventSegments, listingPath, pathForView, resolveRoute, pageMeta, type View, type EventSegment } from "@/lib/routes";
import { EventSegments } from "@/components/event-segments";
import { StayPathLinks } from "@/components/stay-path-links";
import {
  ClipboardList, ArrowLeft, ArrowRight, BadgeCheck, BedDouble, Building2, CalendarDays,
  BatteryCharging as Generator, Check, ChevronRight, CircleCheck, Droplets, Gauge, HandCoins,
  Box, CreditCard, FileLock2, House, ImagePlus, KeyRound, MapPin, Menu, MessageCircle,
  ScanLine, Scale, Share2, ShieldCheck, Smartphone, Snowflake, Users, WalletCards, Wifi, X, Zap,
} from "lucide-react";
import { Comparison, TrustFile, StayPlanner, ProWorkspace, Partners, HelpCenter, EconomicsSimulator } from "@/components/kasaaf-experience";
import { currencyFor, stayNights } from "@/lib/prototype";
import { FCFA_PER_EUR } from "@/lib/site";
import { listings, IMAGE, africanCities, type Listing } from "@/lib/listings";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

type Role = "voyageur" | "agent" | "hote" | "admin";
const fmt = (value: number) => new Intl.NumberFormat("fr-FR").format(value).replaceAll(" ", " ");
const euros = (value: number) => Math.round(value / FCFA_PER_EUR);
const nightsBetween = stayNights;
const navItems: { label: string; view: View }[] = [
  { label: "Séjours", view: "results" }, { label: "Groupes & événements", view: "events" },
  { label: "Pourquoi KasAaf ?", view: "security" }, { label: "Hôtes & Pro", view: "host" },
  { label: "Partners", view: "partners" }, { label: "Aide", view: "help" },
];

function Brand({ compact = false }: { compact?: boolean }) {
  return <span className={`brand ${compact ? "compact" : ""}`}><img src="/brand/kasaaf-logo-light.svg" alt={compact ? "" : "KasAaf"} aria-hidden={compact} /></span>;
}
function Eyebrow({ children }: { children: React.ReactNode }) { return <span className="eyebrow">{children}</span>; }
function PageTitle({ eyebrow, children, note }: { eyebrow: string; children: React.ReactNode; note?: string }) {
  return <div className="page-title"><Eyebrow>{eyebrow}</Eyebrow><h1>{children}</h1>{note && <p>{note}</p>}</div>;
}

export default function KasAafApp({ initialView = "home", initialListingId, initialQuery = "", initialEvent }: { initialView?: View; initialListingId?: number; initialQuery?: string; initialEvent?: EventSegment }) {
  const initialParams = new URLSearchParams(initialQuery);
  const searchId = useId();
  const [role, setRole] = useState<Role>("voyageur");
  const [city, setCity] = useState(initialParams.get("ville") || "all");
  const [view, setView] = useState<View>(initialView);
  const [selected, setSelected] = useState<Listing>(listings.find((x) => x.id === initialListingId) || listings[0]);
  const [arrival, setArrival] = useState(initialParams.get("arrivee") || "2026-12-18");
  const [departure, setDeparture] = useState(initialParams.get("depart") || "2026-12-24");
  const [guests, setGuests] = useState(initialParams.get("voyageurs") || "2");
  const [area, setArea] = useState(initialParams.get("quartier") || "all");
  const [maxPrice, setMaxPrice] = useState(140000);
  const [generatorOnly, setGeneratorOnly] = useState(false);
  const [waterOnly, setWaterOnly] = useState(false);
  const [airconOnly, setAirconOnly] = useState(false);
  const [sort, setSort] = useState("verified");
  const { session: bookingSession, setSession: setBookingSession } = useBookingSession();
  const [bookingRun, setBookingRun] = useState(0);
  const [comparisonIds, setComparisonIds] = useState<number[]>([...new Set((initialParams.get("comparer") || "").split(",").map(Number).filter((id) => listings.some((x) => x.id === id)))].slice(0,3));
  const [minBedrooms, setMinBedrooms] = useState("0");
  const [minWifi, setMinWifi] = useState("0");
  const [roadOnly, setRoadOnly] = useState(false);
  const [agentChecks, setAgentChecks] = useState<string[]>([]);
  const [photoCount, setPhotoCount] = useState(0);
  const [notice, setNotice] = useState<string | null>(null);
  // Les espaces Agent / Hote / Admin affichent des donnees et des flux financiers
  // simules : ils ne sont plus exposes aux visiteurs. Ajouter ?demo=1 a l'URL
  // pour les rendre visibles lors d'une demonstration.
  const [showWorkspaces, setShowWorkspaces] = useState(false);

  const nights = nightsBetween(arrival, departure);
  const subtotal = selected.price * nights;
  const service = Math.round(subtotal * 0.08);
  const processing = Math.round(subtotal * 0.02);
  const total = subtotal + service + processing;
  const filteredListings = useMemo(() => {
    const result = listings.filter((item) => (city === "all" || item.city === city) && (area === "all" || item.area === area) && item.price <= maxPrice && item.guests >= Number(guests) && (!generatorOnly || item.generator) && (!waterOnly || item.water) && (!airconOnly || item.aircon) && item.bedrooms >= Number(minBedrooms) && item.wifi >= Number(minWifi) && (!roadOnly || item.road === "Praticable"));
    return [...result].sort((a, b) => sort === "low" ? a.price - b.price : sort === "high" ? b.price - a.price : b.id - a.id);
  }, [city, area, maxPrice, guests, generatorOnly, waterOnly, airconOnly, sort, minBedrooms, minWifi, roadOnly]);

  const [urlReady, setUrlReady] = useState(false);
  const makeUrl = (next: View, item = selected, event?: EventSegment) => {
    const params = new URLSearchParams();
    if (showWorkspaces) params.set("demo", "1");
    if (["book", "reservations"].includes(next)) params.set("bien", String(item.id));
    if (city !== "all") params.set("ville", city);
    if (guests !== "2") params.set("voyageurs", guests);
    if (area !== "all") params.set("quartier", area);
    if (maxPrice !== 140000) params.set("prix", String(maxPrice));
    if (generatorOnly) params.set("groupe", "1");
    if (waterOnly) params.set("eau", "1");
    if (airconOnly) params.set("clim", "1");
    if (sort !== "verified") params.set("tri", sort);
    if (arrival !== "2026-12-18") params.set("arrivee", arrival);
    if (departure !== "2026-12-24") params.set("depart", departure);
    if (comparisonIds.length) params.set("comparer", comparisonIds.join(","));
    if (minBedrooms !== "0") params.set("chambres", minBedrooms);
    if (minWifi !== "0") params.set("debit", minWifi);
    if (roadOnly) params.set("acces", "1");
    const path = next === "events" && event ? `/evenements/${event}` : pathForView(next, item);
    return `${path}${params.size ? `?${params}` : ""}`;
  };
  useEffect(() => {
    const restore = () => {
      const params = new URLSearchParams(window.location.search);
      setShowWorkspaces(params.has("demo"));
      const route = resolveRoute(window.location.pathname);
      const item = route?.listing || listings.find((l) => String(l.id) === params.get("bien"));
      const next = route?.view || params.get("vue") || "home";
      const validViews = ["concierge", "hotels", "home", "results", "detail", "book", "reservations", "identity", "events", "security", "host", "application", "legal", "compare", "request", "pro", "partners", "help", ...(params.has("demo") ? ["hostDash", "agentDash", "adminDash"] : [])];
      setView(validViews.includes(next) ? (["detail", "book"].includes(next) && !item ? "results" : next as View) : "home");
      if (item) setSelected(item);
      const cityValue = params.get("ville") || "all";
      setCity(listings.some((l) => l.city === cityValue) ? cityValue : "all");
      const areaValue = params.get("quartier") || "all";
      setArea(listings.some((l) => l.area === areaValue && (cityValue === "all" || cityValue === l.city)) ? areaValue : "all");
      setGuests(["1","2","3","4","5","6","7","8","9","10"].includes(params.get("voyageurs") || "") ? params.get("voyageurs")! : "2");
      const price = Number(params.get("prix") || 140000);
      setMaxPrice(Number.isFinite(price) ? Math.max(18000, Math.min(140000, price)) : 140000);
      setGeneratorOnly(params.get("groupe") === "1"); setWaterOnly(params.get("eau") === "1"); setAirconOnly(params.get("clim") === "1");
      setSort(["low","high"].includes(params.get("tri") || "") ? params.get("tri")! : "verified");
      const dateValue = (name: string, fallback: string) => { const value = params.get(name); return value && /^\d{4}-\d{2}-\d{2}$/.test(value) && Number.isFinite(Date.parse(value)) ? value : fallback; };
      setArrival(dateValue("arrivee", "2026-12-18")); setDeparture(dateValue("depart", "2026-12-24"));
      setComparisonIds([...new Set((params.get("comparer") || "").split(",").map(Number).filter((id) => listings.some((l) => l.id === id)))].slice(0, 3));
      setMinBedrooms(["2", "3", "4", "5"].includes(params.get("chambres") || "") ? params.get("chambres")! : "0");
      setMinWifi(["10", "25", "40", "50"].includes(params.get("debit") || "") ? params.get("debit")! : "0");
      setRoadOnly(params.get("acces") === "1");
      setUrlReady(true);
    };
    const frame = window.requestAnimationFrame(restore);
    window.addEventListener("popstate", restore);
    return () => { window.cancelAnimationFrame(frame); window.removeEventListener("popstate", restore); };
  }, []);
  useEffect(() => {
    if (urlReady) window.history.replaceState(null, "", makeUrl(view, selected, initialEvent));
  }, [urlReady, view, selected, city, guests, area, maxPrice, generatorOnly, waterOnly, airconOnly, sort, showWorkspaces, arrival, departure, comparisonIds, minBedrooms, minWifi, roadOnly]);
  useEffect(() => {
    const meta = pageMeta(view, selected, view === "events" ? initialEvent : undefined);
    document.title = meta.title;
    const update = (selector: string, attribute: string, value: string) => document.head.querySelector(selector)?.setAttribute(attribute, value);
    update('meta[name="description"]', "content", meta.description);
    update('link[rel="canonical"]', "href", meta.canonical);
    update('meta[property="og:title"]', "content", meta.title);
    update('meta[property="og:description"]', "content", meta.description);
    update('meta[property="og:url"]', "content", meta.canonical);
    update('meta[name="twitter:title"]', "content", meta.title);
    update('meta[name="twitter:description"]', "content", meta.description);
  }, [view, selected, initialEvent]);
  const go = (next: View, item = selected) => {
    window.history.pushState(null, "", makeUrl(next, item));
    setView(next);
    window.scrollTo({ top: 0, behavior: "instant" });
    window.requestAnimationFrame(() => document.getElementById("contenu")?.focus({ preventScroll: true }));
  };
  const toggleCompare = (id: number) => {
    if (!comparisonIds.includes(id) && comparisonIds.length >= 3) { showNotice("Le comparatif accepte trois logements. Retirez-en un pour en ajouter un autre."); return; }
    setComparisonIds((ids) => ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id]);
  };
  const changeRole = (next: Role) => {
    setRole(next);
    go(next === "voyageur" ? "home" : next === "agent" ? "agentDash" : next === "hote" ? "hostDash" : "adminDash");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  const openListing = (listing: Listing) => { setSelected(listing); go("detail", listing); };
  const showNotice = (message: string) => { setNotice(message); window.setTimeout(() => setNotice(null), 3400); };
  const shareSite = (network: "whatsapp" | "facebook" | "instagram") => {
    const url = window.location.href;
    const message = "Découvrez le programme pilote KasAaf, la future plateforme de logements africains documentés.";
    if (network === "whatsapp") window.open(`https://wa.me/?text=${encodeURIComponent(`${message} ${url}`)}`, "_blank", "noopener,noreferrer");
    if (network === "facebook") window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`, "_blank", "noopener,noreferrer");
    if (network === "instagram") navigator.clipboard.writeText(url).then(() => showNotice("Lien KasAaf copié — vous pouvez le partager sur Instagram.")).catch(() => showNotice("La copie automatique n’est pas disponible. Copiez l’adresse depuis votre navigateur."));
  };

  const header = <>
    <div className="demo-bar"><div className="shell demo-inner"><span>Lancement pilote · prototype sans réservation ni paiement</span>{showWorkspaces && <div className="top-controls"><Tabs value={role} onValueChange={(value) => changeRole(value as Role)}><TabsList className="role-tabs"><TabsTrigger value="voyageur">Voyageur</TabsTrigger><TabsTrigger value="agent">Agent</TabsTrigger><TabsTrigger value="hote">Hôte</TabsTrigger><TabsTrigger value="admin">Admin</TabsTrigger></TabsList></Tabs></div>}</div></div>
    <header className="site-header"><div className="shell header-inner">
      <a className="brand-button" href={makeUrl("home")} aria-label="Accueil KasAaf"><Brand /></a>
      <nav className="desktop-nav" aria-label="Navigation principale">{role === "voyageur" ? navItems.map((item) => item.view === "host" ? <details className="hp-nav-menu" key={item.view}><summary className={["host", "hotels", "pro"].includes(view) ? "active" : ""}>Hôtes & Pro</summary><div><a href={makeUrl("host")}>Devenir hôte</a><a href={makeUrl("pro")}>Espace professionnel</a><a href="/hotels-partenaires" aria-current={view === "hotels" ? "page" : undefined}>Hôtels partenaires</a></div></details> : <a className={view === item.view ? "active" : ""} aria-current={view === item.view ? "page" : undefined} key={item.view} href={makeUrl(item.view)}>{item.label}</a>) : <><span className="workspace-label">{role === "agent" ? "Certification" : role === "hote" ? "Mes logements" : "Pilotage"}</span><a href="/">Voir le site public</a></>}<a href="/conciergerie" aria-current={view === "concierge" ? "page" : undefined}>Conciergerie</a><a className="traveler-link" href={makeUrl("reservations")}>Espace voyageur</a><a className="contact-link" href="/contact">Accès pilote</a></nav>
      <Sheet><SheetTrigger asChild><Button variant="ghost" size="icon" className="mobile-menu" aria-label="Ouvrir le menu"><Menu /></Button></SheetTrigger><SheetContent className="mobile-sheet"><SheetHeader><SheetTitle><Brand /></SheetTitle><SheetDescription className="sr-only">Navigation KasAaf</SheetDescription></SheetHeader><div className="mobile-links">{navItems.map((item) => item.view === "host" ? <details className="hp-mobile-menu" key={item.view}><summary>Hôtes & Pro</summary><SheetClose asChild><a href={makeUrl("host")}>Devenir hôte</a></SheetClose><SheetClose asChild><a href={makeUrl("pro")}>Espace professionnel</a></SheetClose><SheetClose asChild><a href="/hotels-partenaires">Hôtels partenaires</a></SheetClose></details> : <SheetClose asChild key={item.view}><a href={makeUrl(item.view)}>{item.label}<ChevronRight /></a></SheetClose>)}<SheetClose asChild><a href="/conciergerie">Conciergerie<ChevronRight /></a></SheetClose><SheetClose asChild><a href={makeUrl("reservations")}>Espace voyageur<ChevronRight /></a></SheetClose><SheetClose asChild><a href="/contact">Accès pilote<ChevronRight /></a></SheetClose></div></SheetContent></Sheet>
    </div></header>
  </>;

  const searchBox = <><form action="/logements" method="get" className="search-box v2-search" onSubmit={(event) => { event.preventDefault(); if (nights) go("results"); }}>
    <label htmlFor={`${searchId}-destination`}><span id={`${searchId}-destination-label`}>Destination</span><Select name="ville" value={city} onValueChange={(value) => { setCity(value); setArea("all"); }}><SelectTrigger id={`${searchId}-destination`} aria-labelledby={`${searchId}-destination-label`}><SelectValue /></SelectTrigger><SelectContent><SelectItem value="all">Toutes les destinations</SelectItem>{africanCities.filter(([name]) => listings.some((item) => item.city === name)).map(([name, country]) => <SelectItem key={name} value={name}>{name} · {country}</SelectItem>)}</SelectContent></Select></label>
    <label><span>Arrivée</span><Input name="arrivee" aria-label="Arrivée de recherche" type="date" required value={arrival} onInput={(e) => setArrival(e.currentTarget.value)} onChange={(e) => setArrival(e.target.value)} /></label>
    <label><span>Départ</span><Input name="depart" aria-label="Départ de recherche" type="date" required value={departure} min={arrival} onInput={(e) => setDeparture(e.currentTarget.value)} onChange={(e) => setDeparture(e.target.value)} /></label>
    <label htmlFor={`${searchId}-guests`}><span id={`${searchId}-guests-label`}>Voyageurs</span><Select name="voyageurs" value={guests} onValueChange={setGuests}><SelectTrigger id={`${searchId}-guests`} aria-labelledby={`${searchId}-guests-label`}><SelectValue /></SelectTrigger><SelectContent>{[1, 2, 3, 4, 6, 8, 10].map((n) => <SelectItem key={n} value={String(n)}>{n} personne{n > 1 ? "s" : ""}</SelectItem>)}</SelectContent></Select></label>
    <Button className="search-submit" type="submit" disabled={!nights}>Trouver un logement <ArrowRight /></Button>
  </form>{!nights && <p role="alert" className="v2-date-warning">Choisissez une arrivée et un départ ultérieur pour calculer le séjour.</p>}</>;

  const listingCard = (listing: Listing) => <article className="listing-card" key={listing.id}>
    <a className="v2-listing-cover" aria-label={`Ouvrir la fiche ${listing.title}`} href={makeUrl("detail", listing)}><div className="listing-image"><img src={listing.photos[0]} alt={`Illustration du scénario ${listing.area}, ${listing.city} — aucun bien réel attesté`} loading="lazy" width="800" height="600" /><span className="verified-badge demo-badge">Exemple fictif · Candidat</span><span className="demo-photo">Illustration non contrôlée</span></div></a>
    <div className="listing-content"><p className="location"><MapPin /> {listing.area} · {listing.city}</p><h3><a className="v2-card-title" href={makeUrl("detail", listing)}>{listing.title}</a></h3><div className="features"><span><BedDouble /> {listing.bedrooms} chambres</span><span><Users /> {listing.guests} personnes</span></div><div className="local-tech-grid"><span><Zap /><b>Énergie · déclaré</b><small>{listing.generator ? "Groupe · autonomie inconnue" : "Réseau public seul"}</small></span><span><Droplets /><b>Eau · déclaré</b><small>{listing.water ? "Cuve · volume inconnu" : "Sans réserve déclarée"}</small></span><span><Wifi /><b>Internet · déclaré</b><small>{listing.wifi} Mb/s · non mesurés</small></span><span><MapPin /><b>Accès · déclaré</b><small>{listing.road}</small></span></div><p className="demo-price-label">Tarif d’exemple / nuit</p><div className="price-line"><strong>{fmt(listing.price)} <small>{currencyFor(listing.city)}</small></strong><span>≈ {euros(listing.price)} €</span></div><p className="v2-card-total">{nights ? `${fmt(listing.price * nights)} ${currencyFor(listing.city)} pour ${nights} nuits · hors frais` : "Dates à compléter"}</p><p className="verified-date demo-status">Audit : non réalisé · aucun avis client</p><div className="v2-card-actions"><Button variant="outline" asChild><a href={makeUrl("detail", listing)}>Fiche & preuves</a></Button><label><Checkbox aria-label={`Comparer ${listing.city} ${listing.area}`} checked={comparisonIds.includes(listing.id)} onCheckedChange={() => toggleCompare(listing.id)} />Comparer</label></div></div>
  </article>;

  const homeView = <>
    <section className="hero v2-hero"><img className="hero-photo" fetchPriority="high" width="1536" height="1024" src={IMAGE.doualaVilla} alt="Illustration de villa contemporaine — aucun bien réel disponible" /><div className="hero-shade" /><div className="shell hero-content"><Eyebrow>KasAaf · logements africains · lancement pilote</Eyebrow><h1>Le logement africain,<br /><em>documenté avant le séjour.</em></h1><p>Eau, énergie, Internet, accès : découvrez les informations qui feront la différence pour votre séjour.</p><StayPathLinks active="stays" hero stayHref={makeUrl("results")} groupHref={makeUrl("events")} />{searchBox}<div className="v2-hero-secondary"><a href={makeUrl("request")}>Préparer un séjour sur mesure</a><span>Vacances, visite familiale ou déplacement professionnel.</span></div><div className="pilot-links"><a href="/contact#voyageurs">Voyageurs & diaspora · accès pilote</a><a href="/contact#hotes">Hôtes · signaler mon intérêt</a></div><p className="hero-caption">Prototype interactif · logements fictifs et visuels d’illustration. Aucune réservation ouverte.</p></div></section>
    <section className="shell v2-audiences" aria-label="Choisir mon parcours">{[{title:"Séjours", text:"Explorer et comparer les logements", view:"results", icon:House},{title:"Groupes & événements",text:"Loger les proches et les participants",view:"events",icon:Users},{title:"Hôte",text:"Préparer mon logement",view:"host",icon:Building2},{title:"Professionnel",text:"Découvrir KasAaf Partners",view:"partners",icon:ShieldCheck}].map((item) => <a key={item.title} href={pathForView(item.view as View)}><item.icon /><span><strong>{item.title}</strong><small>{item.text}</small></span><ArrowRight /></a>)}</section>
    <section className="shell v2-pillars"><div><span className="eyebrow">Notre standard en préparation</span><h2>Quatre repères pour choisir.</h2></div><div className="v2-four-columns">{[["Bien documenté","Médias, plan et caractéristiques reliés au logement."],["Hôte vérifié","Identité, mandat et bénéficiaire du paiement rapprochés."],["Contexte mesuré","Eau, énergie, connexion et accès contrôlés sur place."],["Transaction traçable","Prix, réservation, paiement et incidents suivis."]].map(([title, text], i) => <article key={title}><span>0{i+1}</span><h3>{title}</h3><p>{text}</p></article>)}</div><a className="text-link" href="/notre-standard">Comprendre le standard KasAaf <ArrowRight /></a></section>
    <section className="section shell inventory-section"><div className="section-heading"><div><Eyebrow>Douala · Yaoundé · Libreville · Abidjan · Dakar</Eyebrow><h2>Explorer les typologies locales.</h2></div><Button variant="outline" asChild><a href={makeUrl("results")}>Voir les exemples</a></Button></div><p className="v2-muted">Illustrations et données fictives. Chaque fiche permet de consulter son dossier de preuves à compléter et de comparer jusqu’à trois logements.</p><div className="listing-grid featured-cities">{listings.filter((x) => [3, 10, 12, 15, 18, 19].includes(x.id)).map(listingCard)}</div></section>
    <EventSegments />
    <section className="v2-groups-band"><div className="shell"><div><span className="eyebrow">Groupes & événements</span><h2>Plusieurs logements.<br />Les mêmes exigences.</h2><p>22 personnes à Yaoundé, une famille à Abidjan, une mission à Dakar : précisez les couchages, la proximité, le budget et les services souhaités.</p><Button asChild><a href={makeUrl("events")}>Préparer un séjour de groupe <ArrowRight /></a></Button></div><div className="v2-group-facts"><span><Users /> Adultes, enfants et chambres</span><span><MapPin /> Distance entre les logements</span><span><Zap /> Autonomie, eau et connexion</span><span><ClipboardList /> Brouillon téléchargeable, sans envoi</span></div></div></section>
    <section className="section shell v2-faq-intro"><div><Eyebrow>Avant de poursuivre</Eyebrow><h2>La clarté fait partie du service.</h2><p>Les illustrations ne prouvent pas l’existence d’un bien. Un contrôle devra être daté et attribué. Les tarifs du prototype restent des hypothèses.</p></div><div className="v2-actions"><Button variant="outline" asChild><a href={makeUrl("help")}>Consulter les questions fréquentes</a></Button><Button variant="outline" asChild><a href={makeUrl("security")}>Lire le protocole de contrôle</a></Button></div></section>
    <section className="social-share"><div className="shell social-share-inner"><div><Share2 /><div><strong>Faire découvrir KasAaf</strong><span>Partagez la plateforme avec votre famille, vos voyageurs et vos propriétaires partenaires.</span></div></div><div className="share-actions"><button onClick={() => shareSite("whatsapp")}><MessageCircle /> WhatsApp</button><button onClick={() => shareSite("facebook")}><span className="social-glyph">f</span> Facebook</button><button onClick={() => shareSite("instagram")}><span className="social-glyph">◎</span> Instagram</button></div></div></section>
  </>;

  const resultsView = <section className="section shell">
    <StayPathLinks active="stays" stayHref={makeUrl("results")} groupHref={makeUrl("events")} /><PageTitle eyebrow="Séjours · catalogue pilote" note="Seul, en famille ou pour le travail : comparez les logements selon vos dates, votre budget et vos besoins.">{filteredListings.length} exemple{filteredListings.length > 1 ? "s" : ""} de logement {city === "all" ? "en Afrique" : `à ${city}`}</PageTitle>
    {searchBox}<p className="v2-muted">Les dates servent au calcul du budget. Le prototype ne contrôle aucune disponibilité réelle.</p><div className="results-toolbar"><span>{guests} voyageur{Number(guests) > 1 ? "s" : ""} · fiches pilotes non réservables</span><Select value={sort} onValueChange={setSort}><SelectTrigger className="sort-select" aria-label="Trier les exemples"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="verified">Pertinence de la sélection</SelectItem><SelectItem value="low">Tarif pilote croissant</SelectItem><SelectItem value="high">Tarif pilote décroissant</SelectItem></SelectContent></Select></div>
    <div className="results-layout"><aside className="filters"><h2>Filtrer</h2><label><span>Quartier</span><Select value={area} onValueChange={setArea}><SelectTrigger aria-label="Quartier"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="all">Tous les quartiers</SelectItem>{[...new Set(listings.filter((l) => city === "all" || l.city === city).map((l) => l.area))].map((q) => <SelectItem value={q} key={q}>{q}</SelectItem>)}</SelectContent></Select></label><label><span>Prix maximum — {fmt(maxPrice)} FCFA</span><input className="range" type="range" min="18000" max="140000" step="1000" value={maxPrice} onChange={(e) => setMaxPrice(Number(e.target.value))} /></label><label><span>Chambres minimum</span><Select value={minBedrooms} onValueChange={setMinBedrooms}><SelectTrigger aria-label="Chambres minimum"><SelectValue /></SelectTrigger><SelectContent>{[0,2,3,4,5].map((n) => <SelectItem key={n} value={String(n)}>{n === 0 ? "Indifférent" : `${n} chambres`}</SelectItem>)}</SelectContent></Select></label><label><span>Débit annoncé minimum (non mesuré)</span><Select value={minWifi} onValueChange={setMinWifi}><SelectTrigger aria-label="Débit annoncé minimum"><SelectValue /></SelectTrigger><SelectContent>{[0,10,25,40,50].map((n) => <SelectItem key={n} value={String(n)}>{n === 0 ? "Indifférent" : `${n} Mb/s`}</SelectItem>)}</SelectContent></Select></label><div className="filter-checks"><span>Réalités locales · exemples déclarés</span><label><Checkbox checked={roadOnly} onCheckedChange={(v) => setRoadOnly(Boolean(v))} /> Accès déclaré praticable</label><label><Checkbox checked={generatorOnly} onCheckedChange={(v) => setGeneratorOnly(Boolean(v))} /> Groupe électrogène</label><label><Checkbox checked={waterOnly} onCheckedChange={(v) => setWaterOnly(Boolean(v))} /> Réserve d’eau</label><label><Checkbox checked={airconOnly} onCheckedChange={(v) => setAirconOnly(Boolean(v))} /> Climatisation</label></div><Button variant="outline" onClick={() => { setArea("all"); setMaxPrice(140000); setGeneratorOnly(false); setWaterOnly(false); setAirconOnly(false); setMinBedrooms("0"); setMinWifi("0"); setRoadOnly(false); }}>Réinitialiser</Button></aside><div>{filteredListings.length ? <div className="listing-grid result-grid">{filteredListings.map(listingCard)}</div> : <div className="empty-state"><House /><h3>Aucun logement avec ces critères</h3><p>Élargissez le prix ou préparez vos besoins dans une demande sur mesure.</p><Button className="primary-button" asChild><a href={makeUrl("request")}>Décrire mon séjour</a></Button></div>}</div></div>
  </section>;

  const detailView = <section className="section shell">
    <a className="back-link" href={makeUrl("results")}><ArrowLeft /> Retour aux résultats</a>
    <div className="media-toolbar"><div><span>Documentation du bien</span>{" "}<strong>Galerie pilote · médias propres au bien à importer</strong></div><Button variant="outline" disabled><ScanLine /> Visite 360° · bientôt disponible</Button><Button variant="outline" disabled><Box /> Plans 2D/3D · bientôt disponibles</Button></div>
    <div className="gallery v2-single-gallery"><div className="gallery-main"><img src={selected.photos[0]} alt={`${selected.title} — illustration sans correspondance attestée avec un bien réel`} /><span>Illustration unique · aucun reportage réel ni galerie certifiée</span></div></div>

    <div className="compliance-strip"><span><Scale /> Mandat local : à fournir</span><span><BadgeCheck /> Identité propriétaire : à valider</span><span><HandCoins /> Frais : affichage avant réservation</span></div>
    <div className="detail-layout"><div className="detail-copy"><Eyebrow>{selected.area} · {selected.city} · fiche pilote</Eyebrow><h1>{selected.title}</h1><p className="detail-intro">{selected.bedrooms} chambre{selected.bedrooms > 1 ? "s" : ""} · {selected.guests} voyageurs · caractéristiques à confirmer</p><div className="verification-card demo-verification"><div className="verification-title"><ShieldCheck /> Exemple fictif · statut Candidat</div><dl><div><dt>Information visible</dt><dd>Déclarée dans la démonstration · non contrôlée</dd></div><div><dt>Visite physique</dt><dd>Aucune visite réalisée sur cet exemple</dd></div><div><dt>Contrôle documentaire</dt><dd>À compléter pour un bien réel</dd></div><div><dt>Publication réelle</dt><dd>Après preuve, auteur, date et double validation</dd></div></dl></div><section className="v2-document-details stay-uses"><h2>Pour quel séjour ?</h2><p>Séjour individuel, familial ou hébergement de participants à un événement : la capacité et l’accord de l’hôte devront être confirmés.</p><p><strong>Réception sur place :</strong> aucune autorisation documentée dans cette fiche pilote. Le nombre de couchages ne vaut pas capacité d’accueil d’un événement.</p></section><IncludedAttentions /><p><a href="/conciergerie">Découvrir les services optionnels sur devis →</a></p><NeighborhoodGuide session={bookingSession} listingId={selected.id} city={selected.city} /><TrustFile listing={selected} /><h2>Énergie, eau et accès</h2><p className="muted">Les valeurs ci-dessous illustrent les champs qui devront être prouvés pour chaque logement réel.</p><dl className="spec-list"><div><dt><Generator /> Groupe électrogène</dt><dd>{selected.generator ? "Exemple : présent" : "Exemple : absent"}</dd></div><div><dt><Droplets /> Réserve d’eau</dt><dd>{selected.water ? "Exemple : présente" : "Exemple : absente"}</dd></div><div><dt><Wifi /> Débit</dt><dd>Exemple : {selected.wifi} Mbps</dd></div><div><dt><Snowflake /> Climatisation</dt><dd>{selected.aircon ? "Exemple : présente" : "Exemple : ventilateurs"}</dd></div><div><dt><ShieldCheck /> Gardiennage</dt><dd>{selected.guard ? "Exemple : présence de nuit" : "Exemple : non"}</dd></div><div><dt><MapPin /> Accès</dt><dd>Exemple : {selected.road}</dd></div><div><dt><CalendarDays /> Aéroport</dt><dd>Exemple : environ {selected.airport} min</dd></div></dl><div className="photo-disclaimer"><ImagePlus /> Ces photographies servent uniquement à visualiser la qualité attendue. Elles ne représentent pas le logement fictif de cette démonstration.</div></div>
      <aside className="booking-card"><p className="nightly"><strong>{fmt(selected.price)} FCFA</strong><span>Tarif de démonstration / nuit</span></p><div className="date-grid"><label><span>Arrivée</span><Input type="date" value={arrival} onInput={(e) => setArrival(e.currentTarget.value)} onChange={(e) => setArrival(e.target.value)} /></label><label><span>Départ</span><Input type="date" value={departure} onInput={(e) => setDeparture(e.currentTarget.value)} onChange={(e) => setDeparture(e.target.value)} /></label></div><label className="v2-field"><span>Voyageurs · capacité de l’exemple : {selected.guests}</span><Select value={guests} onValueChange={setGuests}><SelectTrigger aria-label="Voyageurs pour cette fiche"><SelectValue /></SelectTrigger><SelectContent>{Array.from({ length: selected.guests }, (_, i) => i + 1).filter((n) => n <= selected.guests).map((n) => <SelectItem key={n} value={String(n)}>{n} voyageur{n > 1 ? "s" : ""}</SelectItem>)}</SelectContent></Select></label>{Number(guests) > selected.guests && <p role="alert">Réduisez le nombre de voyageurs ou choisissez une fiche de plus grande capacité.</p>}{nights < 1 && <p role="alert">Choisissez un départ après l’arrivée pour calculer la simulation.</p>}<p className="v2-muted">Devise : {currencyFor(selected.city)}. Ménage, taxes, caution et services non chiffrés ; aucun devis contractuel.</p><div className="costs"><div><span>{fmt(selected.price)} × {nights} nuits</span><b>{fmt(subtotal)}</b></div><div><span>Service indicatif (8 %)</span><b>{fmt(service)}</b></div><div><span>Paiement indicatif (2 %)</span><b>{fmt(processing)}</b></div><div className="total"><span>Total simulé hors suppléments</span><b>{fmt(total)} FCFA</b></div></div><Button className="primary-button" disabled={nights < 1 || Number(guests) > selected.guests} onClick={() => { setBookingRun((n) => n + 1); setBookingSession((s) => ({ ...s, reservation: null })); go("book"); }}>Réserver</Button><p className="protected-note"><ShieldCheck /> Parcours de simulation · identité obligatoire · aucun débit ni réservation réelle.</p></aside>
    </div>
  </section>;

  const bookingProps = { session: bookingSession, setSession: setBookingSession, listing: selected, arrival, departure, guests, onArrival: setArrival, onDeparture: setDeparture, onGuests: setGuests, onNavigate: go };
  const bookView = <BookingFlow key={`booking-${selected.id}-${bookingRun}`} {...bookingProps} />;
  const identityView = <BookingFlow key="identity-only" {...bookingProps} identityOnly />;
  const reservationsView = <TravelerSpace session={bookingSession} setSession={setBookingSession} listing={listings.find((item) => item.id === bookingSession.reservation?.listingId) || selected} onNavigate={go} />;

  const eventView = <><div className="shell stay-paths-container"><StayPathLinks active="groups" stayHref={makeUrl("results")} groupHref={makeUrl("events")} /></div><EventSegments selected={initialEvent} pageIntro /><aside className="shell hp-group-callout"><h2>Besoin de plusieurs chambres ?</h2><p>Nos hôtels partenaires proposent des blocs de chambres.</p><p className="bk-muted">Service prévu au lancement, sous réserve d’admission des hôtels et de confirmation de leurs disponibilités. Aucune offre réelle n’est ouverte pendant le pilote.</p><a className="primary-link" href="/hotels-partenaires">Découvrir les hôtels partenaires</a></aside><StayPlanner key={initialEvent || "groups"} groupMode eventSegment={initialEvent} initialCity={city} initialArrival={arrival} initialDeparture={departure} /></>;

  const securityView = <><section className="inner-hero"><div className="shell"><Eyebrow>Référentiel de confiance KasAaf</Eyebrow><h1>La confiance ne s’affiche pas.<br /><em>Elle se documente.</em></h1><p>Huit contrôles structurent l’admission d’un bien au lancement privé, puis sa revalidation. Le référentiel sera testé sur le terrain avant toute réservation réelle.</p></div></section>    <section className="trust-states"><div className="shell trust-states-inner"><div><Eyebrow>Lire une information KasAaf</Eyebrow><h2>Une preuve a aussi une durée de validité.</h2><p>Chaque information porte un niveau de preuve visible. Le badge ne signifie jamais qu’un logement est parfait : il indique ce qui a été contrôlé, comment, quand et avec quel résultat.</p></div><div className="trust-state-grid"><article><span>01</span><strong>Déclaré</strong><p>Information fournie par l’hôte ou le gestionnaire, encore à confirmer.</p></article><article><span>02</span><strong>Contrôlé</strong><p>Vérification ponctuelle KasAaf ou preuve technique, datée et attribuée.</p></article><article><span>03</span><strong>Suivi</strong><p>Information revalidée selon une échéance, un signalement ou un incident.</p></article></div><p className="v2-muted">À revalider : une preuve échue, une modification ou un incident remet le contrôle en question. Un historique conserve ce qui a été observé sans prolonger sa validité.</p><div className="status-lifecycle" aria-label="Cycle de vie d’un logement"><span>Candidat</span><ArrowRight /><span>En audit</span><ArrowRight /><span>Vérifié</span><ArrowRight /><span>À revalider</span><ArrowRight /><span>Suspendu</span><ArrowRight /><span>Archivé</span></div></div></section>
<section className="section shell"><div className="protocol-grid">{[["Visite sur place","GPS, date, heure et preuves à collecter par un agent habilité."],["Identité de l’hôte","Contrôle d’identité ou KYB par un prestataire spécialisé."],["Titre ou mandat","Preuve du droit de proposer le bien et double validation."],["Reportage photo","Médias propres au logement, horodatés et contrôlés."],["Vidéo de visite","Parcours continu, de la voie publique à l’intérieur."],["Fiche technique","Énergie, eau, wifi, climatisation et accès à documenter."],["Contrôle du quartier","Informations factuelles sans promesse absolue de sécurité."],["Contrat et charte","Contrat hôte, règles qualité et gestion des incidents."]].map(([title,note],i) => <article key={title}><span>ÉTAPE 0{i+1}</span><ShieldCheck /><h2>{title}</h2><p>{note}</p></article>)}</div><div className="protocol-cta"><div><Eyebrow>Doctrine du badge</Eyebrow><h2>Une preuve datée, limitée et révocable.</h2><p>Chaque contrôle associera un objet, une méthode, une date, une preuve, un auteur et une durée de validité. Le badge n’est jamais une promesse de perfection.</p></div><a className="primary-link" href="/dossier-juridique">Consulter le dossier juridique</a></div></section>    <section className="payment-showcase"><div className="shell payment-showcase-inner"><div><Eyebrow>Payer simplement depuis l’Afrique ou la diaspora</Eyebrow><h2>Les moyens de paiement envisagés.</h2><p>Ces moyens de paiement sont envisagés pour le lancement, selon les pays et les accords conclus. Aucun paiement n’est disponible actuellement.</p></div><div className="payment-method-grid">{[["orange","Orange Money","Cameroun · Côte d’Ivoire · Sénégal"],["mtn","MTN Mobile Money","Cameroun · Côte d’Ivoire"],["wave","Wave","Sénégal · Côte d’Ivoire"],["airtel","Airtel Money","Gabon et marchés éligibles"],["card","Visa / Mastercard","Afrique · diaspora"]].map(([id,name,zone]) => <article key={id}><span className={`payment-logo ${id}`}>{id === "card" ? <CreditCard /> : <Smartphone />}</span><div><strong>{name}</strong><small>{zone}</small></div><em>Non activé</em></article>)}</div></div></section></>;

  const hostView = <><section className="inner-hero host-hero"><div className="shell"><Eyebrow>Propriétaires et exploitants</Eyebrow><h1>Préparer un logement<br /><em>à une diffusion documentée.</em></h1><p>Le futur service couvrira mandat, visite, médias et publication après validation pays. Aucune offre commerciale n’est ouverte à ce stade.</p><a className="primary-link" href="/contact#hotes">Accéder au parcours de pré-inscription hôte</a></div></section><section className="section shell"><div className="section-heading"><div><Eyebrow>Barème en validation</Eyebrow><h2>Aucun tarif n’est encore contractuel.</h2></div></div><div className="pricing-grid"><article><span>Contrôle initial</span><strong>À approuver</strong><ul><li>Visite et dossier de preuves</li><li>Reportage photo et vidéo</li><li>Publication après validation</li></ul></article><article><span>Service récurrent</span><strong>À approuver</strong><ul><li>Visibilité et revalidation</li><li>Assistance opérationnelle</li><li>Conditions par pays</li></ul></article><article><span>Réservation apportée</span><strong>À approuver</strong><ul><li>Commission affichée avant contrat</li><li>Reversement géré par le PSP</li><li>Aucun encaissement direct KasAaf</li></ul></article></div><div className="v2-panel"><Eyebrow>KasAaf Pro</Eyebrow><h2>Préparez votre dossier et explorez le futur espace hôte.</h2><p>Candidature, identité et mandat, inspection, validation de la fiche, publication puis revalidation : chaque étape devra être accompagnée de preuves. L’espace de démonstration permet de tester la checklist, le suivi d’un séjour et l’économie de l’audit.</p><Button className="primary-button" asChild><a href={makeUrl("pro")}>Ouvrir KasAaf Pro · démonstration <ArrowRight /></a></Button></div></section></>;

  const hostDashboard = <><ProWorkspace onOpen={openListing} /><section className="shell bk-page"><HostReservationPreview profile={hostProjection(bookingSession)} /></section></>;

  const checks = ["Identité du propriétaire", "Titre ou mandat", "15 photos minimum", "Vidéo continue", "Fiche technique", "Contrôle du quartier", "Contrat et charte"];
  const progress = Math.round(((agentChecks.length + Math.min(photoCount, 15) / 15) / 8) * 100);
  const agentDashboard = <section className="section shell dashboard"><PageTitle eyebrow="Démonstration · espace agent fictif" note="Aucun document n’est conservé et aucune certification réelle ne peut être publiée.">Simuler un contrôle de logement</PageTitle><div className="agent-layout"><div className="dashboard-card"><div className="cert-progress"><div><span>Progression du dossier</span><strong>{Math.min(progress,100)} %</strong></div><Progress value={Math.min(progress,100)} /></div><div className="form-grid"><label><span>Ville</span><Select defaultValue="douala"><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="douala">Douala</SelectItem><SelectItem value="yaounde">Yaoundé</SelectItem></SelectContent></Select></label><label><span>Quartier</span><Select defaultValue="bonamoussadi"><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="bonamoussadi">Bonamoussadi</SelectItem><SelectItem value="akwa">Akwa</SelectItem><SelectItem value="bonapriso">Bonapriso</SelectItem></SelectContent></Select></label></div><label><span>Titre de l’annonce</span><Input placeholder="Appartement 2 chambres, résidence sécurisée" /></label><label className="upload-zone"><Input type="file" multiple accept="image/*" onChange={(e) => setPhotoCount(e.target.files?.length ?? 0)} /><ImagePlus /><strong>Importer les photos horodatées</strong><span>{photoCount} / 15 photos sélectionnées</span></label><div className="cert-checks">{checks.map((check) => <label key={check}><Checkbox checked={agentChecks.includes(check)} onCheckedChange={(value) => setAgentChecks((old) => value ? [...old, check] : old.filter((c) => c !== check))} /><span>{check}</span></label>)}</div><Button className="primary-button" disabled={progress < 99} onClick={() => showNotice("Simulation terminée — aucune publication effectuée.")}>{progress < 99 ? "Complétez le protocole" : "Terminer la simulation"}</Button></div><aside><div className="kpi-column"><article><span>Fixe mensuel</span><strong>120 000 FCFA</strong></article><article><span>Transport & data</span><strong>40 000 FCFA</strong></article><article><span>Prime certification</span><strong>9 000 FCFA</strong></article><article className="total-kpi"><span>Total du mois</span><strong>194 000 FCFA</strong></article></div><div className="dashboard-card"><h2>Mon parc</h2><p className="muted">Données fictives · aucune opération réelle</p><Button variant="outline" onClick={() => showNotice("La liste des revalidations sera connectée au planning des agents.")}>Voir les échéances</Button></div></aside></div></section>;

  const adminDashboard = <section className="section shell v2-page"><PageTitle eyebrow="Démonstration · hypothèses de gestion">Économie du pilote KasAaf</PageTitle><EconomicsSimulator /></section>;

  const applicationView = <><section className="inner-hero dossier-hero"><div className="shell"><Eyebrow>Dossier locatif sécurisé</Eyebrow><h1>Un dossier complet.<br /><em>Des accès sous contrôle.</em></h1><p>Le parcours est préparé selon une logique de minimisation des données. Aucun document personnel n’est collecté tant que l’hébergement sécurisé, l’authentification et la politique de conservation ne sont pas validés.</p></div></section><section className="section shell"><div className="secure-dossier"><div className="dossier-steps"><article><span>01</span><FileLock2 /><div><h2>Créer un espace protégé</h2><p>Authentification forte et consentement explicite avant toute donnée personnelle.</p></div></article><article><span>02</span><ImagePlus /><div><h2>Déposer uniquement les pièces utiles</h2><p>Identité, domicile, situation professionnelle, ressources et garant selon le pays et le type de séjour.</p></div></article><article><span>03</span><ShieldCheck /><div><h2>Filigraner et chiffrer</h2><p>Fichiers chiffrés, journal d’accès et filigrane nominatif destiné à limiter les réutilisations frauduleuses.</p></div></article><article><span>04</span><KeyRound /><div><h2>Partager avec une durée limitée</h2><p>Lien par destinataire, expiration, révocation et historique des consultations.</p></div></article></div><aside className="dossier-panel"><Eyebrow>État du raccordement</Eyebrow><h2>Collecte volontairement désactivée</h2><ul><li><Check /> Stockage documentaire sécurisé : à contractualiser</li><li><Check /> Authentification externe : à sélectionner</li><li><Check /> Cadre de protection des données : à valider par pays</li><li><Check /> Contact vie privée : à renseigner</li></ul><Button disabled className="primary-button"><FileLock2 /> Dépôt indisponible avant conformité</Button></aside></div></section></>;

  const legalView = <><section className="inner-hero legal-hero"><div className="shell"><Eyebrow>Transparence légale et tarifaire</Eyebrow><h1>Une règle simple :<br /><em>n’afficher que le vérifiable.</em></h1><p>KasAaf applique les obligations du pays où se trouve le logement. Les champs non fournis restent signalés comme incomplets et ne sont jamais remplacés par des numéros fictifs.</p></div></section><section className="section shell"><div className="legal-grid"><article><Scale /><h2>Exploitant local</h2><dl><div><dt>Raison sociale</dt><dd>À renseigner</dd></div><div><dt>Immatriculation</dt><dd>À renseigner par pays</dd></div><div><dt>Adresse et représentant</dt><dd>À renseigner</dd></div></dl></article><article><BadgeCheck /><h2>Mandat et vérification</h2><dl><div><dt>Titre ou mandat</dt><dd>À documenter par bien</dd></div><div><dt>Agent certificateur</dt><dd>Identité et date de visite</dd></div><div><dt>Revalidation</dt><dd>À définir selon le contrôle et le risque</dd></div></dl></article><article><HandCoins /><h2>Tarification locale</h2><dl><div><dt>Prix du séjour</dt><dd>Affiché en FCFA avant réservation</dd></div><div><dt>Frais de service</dt><dd>Barème à approuver</dd></div><div><dt>Remboursement</dt><dd>Conditions à rédiger</dd></div></dl></article><article><MapPin /><h2>Pays couverts</h2><p>Cameroun, Gabon, Congo, RDC, Côte d’Ivoire, Sénégal, Guinée équatoriale, Tchad, RCA, Rwanda, Burundi et São Tomé-et-Príncipe, selon l’ouverture opérationnelle locale.</p></article></div><div className="legal-docs"><div><Eyebrow>Documents définitifs requis</Eyebrow><h2>Le socle avant lancement</h2></div><ul><li>Mentions légales de l’entité exploitante</li><li>CGU / CGV et politique d’annulation</li><li>Politique de confidentialité et cookies</li><li>Barème des frais et commissions</li><li>Contrat du prestataire de paiement</li><li>Procédure réclamation et médiation locale</li></ul><a className="primary-link" href="/dossier-juridique">Ouvrir les huit documents de travail</a></div></section></>;

  const content: Record<View, React.ReactNode> = { concierge: <ConciergePage value={bookingSession.concierge || emptyConcierge()} onChange={value => setBookingSession(s => ({ ...s, concierge: value }))} />, hotels: <HotelPartners />, compare: <Comparison items={listings.filter((x) => comparisonIds.includes(x.id))} nights={nights} onOpen={openListing} onRemove={toggleCompare} onExplore={() => go("results")} />, request: <><div className="shell stay-paths-container"><StayPathLinks active="stays" stayHref={makeUrl("results")} groupHref={makeUrl("events")} /></div><StayPlanner key="request" initialCity={city} initialArrival={arrival} initialDeparture={departure} /></>, pro: hostDashboard, partners: <Partners />, help: <HelpCenter />, home: homeView, results: resultsView, detail: detailView, book: bookView, identity: identityView, reservations: reservationsView, events: eventView, security: securityView, host: hostView, application: applicationView, legal: legalView, hostDash: hostDashboard, agentDash: agentDashboard, adminDash: adminDashboard };
  const followBookingLink = (event: React.MouseEvent<HTMLDivElement>) => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const anchor = (event.target as Element).closest("a");
    if (!anchor || anchor.target === "_blank" || anchor.hasAttribute("download")) return;
    const url = new URL(anchor.href, window.location.href);
    if (url.origin !== window.location.origin || url.hash) return;
    const route = resolveRoute(url.pathname);
    if (!route || !["results", "detail", "book", "reservations", "identity", "concierge"].includes(route.view)) return;
    event.preventDefault();
    const item = route.listing || listings.find((item) => String(item.id) === url.searchParams.get("bien")) || selected;
    setSelected(item);
    go(route.view, item);
  };
  return <div className="site-root" onClick={followBookingLink}><a href="#contenu" className="skip-link">Aller au contenu</a>{header}<main id="contenu" tabIndex={-1}>{content[view]}</main>{comparisonIds.length > 0 && ["home","results","detail","compare"].includes(view) && <div className="v2-comparison-bar"><div className="shell"><span>{comparisonIds.length}/3 logements sélectionnés</span><div><Button variant="ghost" onClick={() => setComparisonIds([])}>Effacer</Button>{comparisonIds.length < 2 ? <Button className="primary-button" disabled>Comparer les logements <ArrowRight /></Button> : <Button className="primary-button" asChild><a href={makeUrl("compare")}>Comparer les logements <ArrowRight /></a></Button>}</div></div></div>}<footer><div className="shell footer-grid footer-grid-expanded"><div><Brand /><p>KasAaf prépare une plateforme destinée à documenter et vérifier des logements africains dans leur réalité locale, puis à les réserver dans un cadre traçable.</p><span>VERSION DE DÉMONSTRATION · SOCIÉTÉ EN CRÉATION</span></div><div><p className="footer-title">Découvrir</p><a href={pathForView("results")}>Explorer les biens</a><a href={pathForView("security")}>Visites et plans</a><a href={pathForView("application")}>Dossier sécurisé</a><a href={pathForView("host")}>Devenir hôte</a></div><div><p className="footer-title">Légal</p><a href="/mentions-legales">Mentions légales</a><a href="/confidentialite">Règles de confidentialité</a><a href="/conditions-generales">CGU / Conditions générales de vente</a><a href="/compliance">Conformité</a><a href="/dossier-juridique">Préparation du lancement</a><a href="/fonctionnement-classement">Classement et référencement</a></div><div><p className="footer-title">À propos de nous</p><a href="/a-propos/evenements">Événements et salons</a><a href="/a-propos/implantations">Sites dans le monde</a><a href="/a-propos/mediaroom">Mediaroom</a><a href="/contact">Contactez-nous</a></div><div><p className="footer-title">Espaces</p><a href="/conciergerie">Conciergerie KasAaf</a><a href="/hotels-partenaires">Hôtels partenaires</a><a href={pathForView("reservations")}>Espace voyageur</a><a href={pathForView("pro")}>KasAaf Pro · démonstration</a><a href={pathForView("partners")}>KasAaf Partners</a><a href={pathForView("help")}>Centre d’aide</a>{showWorkspaces && <><button onClick={() => changeRole("agent")}>Espace agent</button><button onClick={() => changeRole("hote")}>Espace hôte</button></>}<a href={pathForView("events")}>Groupes & événements</a><a href={pathForView("legal")}>Transparence tarifaire</a></div></div><div className="shell footer-bottom"><span>© 2026 KasAaf — programme pilote Afrique</span><span>Réservations activées uniquement après validation juridique, PSP et audit des biens.</span></div></footer>{notice && <div className="toast" role="status" aria-live="polite"><Check /> {notice}</div>}</div>;
}
