import type { Metadata } from "next";
import { InfoPage, InfoSection } from "../info-page";
import { getContactConfig } from "@/lib/contact-server";
import { Waitlists } from "@/components/waitlist";

export const metadata: Metadata = { title: "Accès pilote — voyageurs, hôtes et contact", description: "Listes d’attente distinctes pour les voyageurs et les hôtes KasAaf. Préparez votre intérêt pour le lancement pilote en Afrique.", alternates: { canonical: "/contact" } };
export const dynamic = "force-dynamic";
export default function ContactPage() {
  const config = getContactConfig();
  return <InfoPage eyebrow="Accès pilote · KasAaf" title="Votre prochain séjour. Votre prochain projet." intro="Voyageur de la diaspora, organisateur d’un groupe, propriétaire ou gestionnaire : choisissez le parcours qui vous correspond." status={config.enabled ? "Listes d’attente ouvertes · réservations et paiements non ouverts" : "Listes d’attente préparées · activation des contacts en attente"}>
    <Waitlists config={config} />
    <InfoSection title="Préparer un événement"><p>Les besoins d’un mariage, de funérailles ou d’une conférence peuvent être préparés dès maintenant, sans transmettre de coordonnées.</p><div className="contact-event-links"><a href="/evenements/mariages">Mariages</a><a href="/evenements/funerailles">Funérailles</a><a href="/evenements/conferences">Conférences</a></div></InfoSection>
  </InfoPage>;
}
