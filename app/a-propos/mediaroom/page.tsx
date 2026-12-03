import type { Metadata } from "next";
import { InfoPage, InfoSection } from "../../info-page";

export const metadata: Metadata = { title: "Mediaroom", description: "Ressources presse, identité visuelle et informations officielles de KasAaf.", alternates: { canonical: "/a-propos/mediaroom" } };

export default function MediaPage() {
  return <InfoPage eyebrow="À propos de nous" title="Mediaroom" intro="La salle de marque réunit la définition de KasAaf, sa doctrine de confiance et ses ressources visuelles. Toute utilisation doit rester fidèle au projet et ne jamais suggérer un partenariat non autorisé.">
    <InfoSection title="Ressources de marque"><div className="download-grid"><a href="/brand/kasaaf-logo.svg" download><strong>Logo KasAaf principal</strong><span>Format vectoriel SVG</span></a><a href="/brand/kasaaf-seal.svg" download><strong>Sceau KasAaf</strong><span>Format vectoriel SVG</span></a><a href="/og-kasaaf.png" download><strong>Visuel de partage</strong><span>Format PNG · réseaux sociaux</span></a></div></InfoSection>
    <InfoSection title="Définition officielle"><p>KasAaf documente et vérifie des logements africains dans leur réalité locale, puis permet de les réserver dans un cadre traçable. Documenter et vérifier constitue le savoir-faire ; réserver est le service ; la traçabilité est la méthode.</p></InfoSection>
    <InfoSection title="Doctrine de marque"><div className="info-card-grid"><article><b>Promesse autorisée</b><p>Des informations documentées, contextualisées, datées et revalidables.</p></article><article><b>Promesse interdite</b><p>Aucune garantie absolue de sécurité, de perfection ou de conformité future.</p></article><article><b>Vocabulaire central</b><p>Bien documenté, hôte vérifié, contexte mesuré, transaction traçable.</p></article><article><b>Positionnement</b><p>Segment initial premium, sans enfermer durablement la marque dans le seul luxe.</p></article></div></InfoSection>
    <InfoSection title="Présentation en trois formats"><dl className="info-definition"><div><dt>Phrase</dt><dd>Le logement africain, documenté dans son contexte.</dd></div><div><dt>Format court</dt><dd>KasAaf rend visibles les réalités locales d’un logement avant la réservation.</dd></div><div><dt>Format institutionnel</dt><dd>KasAaf prépare une place de marché de confiance documentaire reliant voyageurs, diaspora, hôtes et agents locaux autour de logements africains contrôlés et de transactions opérées par des prestataires réglementés.</dd></div></dl></InfoSection>
    <InfoSection title="Communiqués de presse"><div className="empty-info"><strong>Aucun communiqué officiel publié</strong><p>Les annonces de lancement, partenariats et levées de fonds seront ajoutées après signature et validation.</p></div></InfoSection>
  </InfoPage>;
}
