import type { Metadata } from "next";
import { InfoPage, InfoSection } from "../../info-page";

export const metadata: Metadata = { title: "Événements et salons", description: "Agenda des événements, salons et rencontres KasAaf.", alternates: { canonical: "/a-propos/evenements" } };

export default function EventsPage() {
  return <InfoPage eyebrow="À propos de nous" title="Événements et salons" intro="Chaque participation future devra répondre à un objectif de développement précis : constituer l’offre, recruter le réseau terrain, rencontrer les voyageurs ou sécuriser un partenaire opérationnel.">
    <InfoSection title="Agenda"><div className="empty-info"><strong>Aucun événement confirmé à ce jour</strong><p>KasAaf ne publie ni date, ni stand, ni partenariat avant validation contractuelle par l’organisateur.</p></div></InfoSection>
    <InfoSection title="Objectifs go-to-market"><div className="info-card-grid"><article><b>Constituer l’inventaire</b><p>Qualifier propriétaires, gestionnaires et logements candidats dans une ville pilote.</p></article><article><b>Recruter des agents</b><p>Identifier les profils capables d’inspecter, photographier, mesurer et revalider.</p></article><article><b>Acquérir des voyageurs</b><p>Tester la valeur du standard auprès de la diaspora, des familles et des groupes.</p></article><article><b>Signer l’écosystème</b><p>Rencontrer PSP, assureurs, CRM, partenaires touristiques et institutions locales.</p></article></div></InfoSection>
    <InfoSection title="Critère de sélection" accent><p>Un événement n’entre dans l’agenda que s’il produit un résultat mesurable : candidatures de biens, agents qualifiés, voyageurs préinscrits, partenaire rencontré ou accord signé.</p></InfoSection>
  </InfoPage>;
}
