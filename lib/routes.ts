import { listings, type Listing } from "./listings";
import { SITE_URL } from "./site";

export type View = "concierge" | "hotels" | "home" | "results" | "detail" | "book" | "reservations" | "identity" | "events" | "security" | "host" | "application" | "legal" | "hostDash" | "agentDash" | "adminDash" | "compare" | "request" | "pro" | "partners" | "help";
export type EventSegment = "mariages" | "funerailles" | "conferences";
export const eventSegments = [
  { slug: "mariages", title: "Mariages", reason: "Mariage", heading: "Vos proches réunis, leurs séjours coordonnés.", description: "Préparez les hébergements des familles et invités : proximité des cérémonies, répartition des chambres et arrivées échelonnées.", needs: ["Chambres pour les familles", "Proximité du lieu de cérémonie", "Transferts et arrivées échelonnées"], note: "L’hébergement et l’accueil d’une réception sont deux prestations distinctes. L’autorisation de recevoir, la capacité et les règles de voisinage devront être confirmées par écrit." },
  { slug: "funerailles", title: "Funérailles", reason: "Funérailles", heading: "Un accueil attentif dans les moments difficiles.", description: "Organisez le logement des proches : accès à la famille, arrivée tardive, calme et souplesse des dates à demander aux hôtes.", needs: ["Proximité de la famille", "Arrivée tardive et transfert", "Calme et besoins des aînés"], note: "La souplesse des dates, les conditions d’annulation et chaque service restent à confirmer. Aucun accompagnement funéraire ni disponibilité urgente n’est annoncé comme acquis." },
  { slug: "conferences", title: "Conférences", reason: "Conférence / séminaire", heading: "Votre délégation logée autour du même programme.", description: "Préparez les séjours de conférences, séminaires et missions : chambres individuelles, connexion mesurée et accès au lieu de travail.", needs: ["Répartition par délégation", "Internet et espace de travail", "Accès au lieu de conférence"], note: "Salles, transports, restauration et facturation professionnelle feront l’objet de devis distincts. Un logement n’est pas présenté comme un centre de conférences." },
] as const;

export const viewPaths: Record<View, string> = {
  concierge: "/conciergerie", hotels: "/hotels-partenaires", home: "/", results: "/logements", detail: "/logements", book: "/simulation-reservation", reservations: "/mes-simulations", identity: "/verifier-identite", events: "/groupes", security: "/notre-standard", host: "/hotes", application: "/dossier-locatif", legal: "/transparence", hostDash: "/demo/hote", agentDash: "/demo/agent", adminDash: "/demo/pilotage", compare: "/comparer", request: "/preparer-mon-sejour", pro: "/pro", partners: "/partenaires", help: "/aide",
};

// Adresses éditoriales stables : elles ne dépendent pas d'un changement de titre.
const propertySlugs: Record<number, string> = {
  1: "douala/bonamoussadi-appartement-2ch", 2: "douala/akwa-studio-affaires", 3: "douala/logpom-villa-4ch", 4: "douala/bonapriso-appartement-3ch", 5: "douala/makepe-duplex-3ch", 6: "douala/bonanjo-chambre-residence", 7: "douala/deido-appartement-familial", 8: "douala/bonamoussadi-studio-calme", 9: "yaounde/bastos-appartement-2ch", 10: "yaounde/odza-villa-4ch", 11: "libreville/louis-residence-3ch", 12: "libreville/sabliere-villa-4ch", 13: "libreville/angondje-villa-4ch", 14: "abidjan/cocody-riviera-duplex-4ch", 15: "abidjan/marcory-zone-4-appartement-3ch", 16: "dakar/almadies-villa-4ch", 17: "dakar/ngor-appartement-2ch", 18: "abidjan/mbadon-villa-5ch", 19: "dakar/mamelles-villa-4ch",
};
export const listingPath = (item: Listing) => `/${propertySlugs[item.id]}`;
export const pathForView = (view: View, item?: Listing) => view === "detail" && item ? listingPath(item) : viewPaths[view];
export function resolveRoute(path: string): { view: View; listing?: Listing; event?: EventSegment } | null {
  const normalized = path === "/" ? "/" : path.replace(/\/$/, "");
  const item = listings.find((x) => listingPath(x) === normalized);
  if (item) return { view: "detail", listing: item };
  const segment = eventSegments.find((x) => `/evenements/${x.slug}` === normalized);
  if (segment) return { view: "events", event: segment.slug };
  const entry = Object.entries(viewPaths).find(([view, url]) => view !== "detail" && url === normalized);
  return entry ? { view: entry[0] as View } : null;
}

const viewCopy: Record<View, [string, string]> = {
  concierge: ["Conciergerie — attentions et services sur devis", "Préparez votre séjour KasAaf : accueil, produits locaux, mobilité et services personnalisés sur devis. Démonstration sans envoi ni réservation réelle."],
  hotels: ["Hôtels partenaires — programme pilote", "Découvrez le programme hôtelier KasAaf à Abidjan, ses conditions indicatives et le formulaire de candidature de démonstration, sans envoi réel."],
  home: ["Logements africains documentés", "Découvrez le prototype KasAaf : logements à Douala, Yaoundé, Libreville, Abidjan et Dakar, séjours de famille et d’événement. Réservations non ouvertes."],
  results: ["Séjours en Afrique — logements individuels et familiaux", "Comparez les exemples de villas et appartements selon l’eau, l’énergie, Internet, l’accès et la capacité. Catalogue pilote, sans disponibilité réelle."],
  detail: ["Fiche de logement", "Découvrez un exemple de logement KasAaf et son dossier de preuves à compléter."],
  events: ["Groupes & événements — mariages, funérailles et conférences", "Préparez l’hébergement de vos invités, proches et délégations en Afrique : mariages, funérailles, conférences et séjours de groupe."],
  host: ["Hôtes et gestionnaires", "Préparez votre villa ou appartement pour le futur programme KasAaf : mandat, dossier, reportage et audit. Découvrez le parcours hôte."],
  security: ["Notre standard de documentation", "Identité, mandat, photos, eau, énergie, Internet et accès : découvrez les contrôles prévus avant toute réservation KasAaf."],
  application: ["Préparer un dossier locatif", "Découvrez le futur parcours de dossier locatif KasAaf. Aucun document personnel n’est collecté dans cette démonstration."],
  legal: ["Transparence légale et tarifaire", "État des informations légales, tarifs et documents requis avant le lancement commercial de KasAaf."],
  compare: ["Comparer les logements", "Comparez jusqu’à trois exemples de logements : capacité, budget, énergie, eau, connexion et niveau de preuve."],
  request: ["Préparer mon séjour individuel ou familial", "Vacances, visite familiale ou déplacement professionnel : préparez vos dates, votre budget et vos besoins dans un brouillon local, sans réservation."],
  pro: ["KasAaf Pro — espace de démonstration", "Testez la préparation des logements, les contrôles, la revalidation et le suivi des séjours dans l’espace KasAaf Pro."],
  partners: ["Partenaires et métiers de terrain", "Découvrez les profils d’agents, conciergeries et prestataires envisagés pour KasAaf et leurs critères de qualification."],
  help: ["Aide et questions fréquentes", "Comprenez le statut pilote de KasAaf, les visuels d’illustration, les preuves, les budgets et les futurs services."],
  book: ["Simulation de réservation", "Testez le parcours de réservation KasAaf. Aucun contrat, paiement ou réservation réelle n’est créé."],
  reservations: ["Espace voyageur — séjours et identité", "Testez votre vérification d’identité et suivez une réservation simulée, sans collecte serveur ni paiement réel."],
  identity: ["Vérifier mon identité — simulation", "Découvrez les six contrôles prévus pour réserver : pièce d’identité, caméra frontale et résultat simulé, sans envoi de documents."],
  hostDash: ["Démonstration hôte", "Espace hôte de démonstration KasAaf."], agentDash: ["Démonstration agent", "Parcours fictif d’inspection KasAaf."], adminDash: ["Économie du pilote", "Simulez les hypothèses de coûts et de contribution du programme pilote KasAaf."],
};
export function pageMeta(view: View, item?: Listing, segment?: EventSegment) {
  const event = eventSegments.find((x) => x.slug === segment);
  const title = view === "detail" && item ? `${item.title} — ${item.area}, ${item.city}` : event ? `${event.title} en Afrique — hébergement des groupes` : viewCopy[view][0];
  const description = view === "detail" && item ? `Exemple KasAaf à ${item.area}, ${item.city} : ${item.bedrooms} chambres, ${item.guests} voyageurs. Eau, énergie, Internet et accès à documenter. Illustration, bien non réservable.` : event?.description || viewCopy[view][1];
  const path = event ? `/evenements/${event.slug}` : pathForView(view, item);
  return { title: `${title} | KasAaf`, description, canonical: new URL(path, SITE_URL).href };
}

export function legacyDestination(params: URLSearchParams) {
  const requested = params.get("vue") as View | null;
  if (!requested || !Object.hasOwn(viewPaths, requested)) return null;
  const item = listings.find((x) => String(x.id) === params.get("bien"));
  const target = pathForView(requested, item);
  const kept = new URLSearchParams(params);
  kept.delete("vue");
  if (!["book", "reservations"].includes(requested)) kept.delete("bien");
  return `${target}${kept.size ? `?${kept}` : ""}`;
}
