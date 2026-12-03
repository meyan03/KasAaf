import type { Metadata } from "next";
import { InfoPage, InfoSection } from "../../info-page";

export const metadata: Metadata = { title: "Implantations et villes", description: "Villes prioritaires et présence opérationnelle prévue de KasAaf en Afrique.", alternates: { canonical: "/a-propos/implantations" } };

export default function LocationsPage() {
  const cities = [["Douala","Cameroun"],["Yaoundé","Cameroun"],["Libreville","Gabon"],["Abidjan","Côte d’Ivoire"],["Dakar","Sénégal"]];
  return <InfoPage eyebrow="À propos de nous" title="Sites dans le monde" intro="KasAaf prépare un réseau de villes africaines avec des standards communs et une conformité adaptée à chaque pays.">
    <InfoSection title="Villes prioritaires"><div className="city-status-grid">{cities.map(([city,country]) => <article key={city}><span>{country}</span><h2>{city}</h2><strong>Marché en préparation</strong><p>Aucune adresse physique locale n’est revendiquée tant qu’une implantation ou un partenaire officiel n’est pas contractualisé.</p></article>)}</div></InfoSection>
    <InfoSection title="Choix du pilote opérationnel"><p>Douala et Yaoundé constituent une hypothèse de pilote concentré étudiée dans le modèle cible. Abidjan et Dakar figuraient dans une autre hypothèse. Aucune ville ni aucun volume de logements n’est engagé à ce stade. Le choix dépendra des hôtes contractuels, des moyens de contrôle, du coût d’inspection et du prestataire de paiement.</p></InfoSection>
    <InfoSection title="Déploiement ultérieur"><p>Les autres grandes destinations d’Afrique centrale et de l’Ouest seront ouvertes progressivement après vérification du cadre juridique, du dispositif de paiement, du support local et de la capacité à contrôler les logements sur place.</p></InfoSection>
  </InfoPage>;
}
