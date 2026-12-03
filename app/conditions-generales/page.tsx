import type { Metadata } from "next";
import { InfoPage, InfoSection } from "../info-page";

export const metadata: Metadata = {
  title: "Conditions générales",
  description: "Projet de conditions générales d’utilisation et de vente de KasAaf.",
  alternates: { canonical: "/conditions-generales" },
};

export default function TermsPage() {
  return <InfoPage eyebrow="Légal · CGU / CGV" title="Conditions générales" intro="Ce document expose le cadre contractuel à finaliser. Il n’entrera en vigueur qu’après identification de l’exploitant, validation juridique et datation de la version applicable.">
    <InfoSection title="1. Objet et rôle de KasAaf"><p>Les conditions encadreront l’accès à la plateforme, la publication de logements, la réservation, le paiement et l’assistance. Elles devront préciser si KasAaf agit comme simple intermédiaire, mandataire, agence ou partie au contrat d’hébergement dans chaque marché.</p></InfoSection>
    <InfoSection title="2. Comptes et vérification"><p>Les utilisateurs devront fournir des informations exactes, protéger leurs identifiants et se soumettre aux vérifications proportionnées. Les hôtes devront justifier leur identité, leur droit de proposer le logement, les autorisations requises et l’exactitude de l’annonce.</p></InfoSection>
    <InfoSection title="3. Formation de la réservation"><p>Une réservation ne deviendra ferme qu’après affichage du prix total, acceptation des conditions applicables, autorisation du paiement et confirmation écrite. Le calendrier, le nombre de voyageurs, les services inclus et les règles du logement devront figurer dans le récapitulatif.</p></InfoSection>
    <InfoSection title="4. Prix, frais et paiement"><p>La devise, le prix du séjour, les taxes, la commission, les frais de paiement et toute retenue devront être affichés avant validation. L’encaissement sera confié à un prestataire réglementé. KasAaf ne qualifiera pas de « séquestre » un mécanisme qui ne bénéficie pas du cadre juridique correspondant.</p></InfoSection>
    <InfoSection title="5. Annulation, remboursement et arrivée"><p>Chaque offre devra présenter sa politique d’annulation, les délais, les retenues éventuelles et les cas de remboursement. Une procédure documentée couvrira logement indisponible, non-conformité, impossibilité d’accès, incident de paiement et force majeure.</p></InfoSection>
    <InfoSection title="6. Obligations et comportements interdits"><p>Sont notamment à encadrer : paiement hors plateforme, fausse identité, annonce trompeuse, sous-location non autorisée, fraude, blanchiment, corruption, atteinte aux personnes ou aux biens et utilisation illicite des contenus.</p></InfoSection>
    <InfoSection title="7. Responsabilité et assurance"><p>Les responsabilités respectives de KasAaf, de l’hôte, du voyageur, de l’agent local et du prestataire de paiement doivent être définies. Les plafonds, exclusions et assurances ne pourront être retenus que s’ils sont licites et adaptés au droit impératif applicable.</p></InfoSection>
    <InfoSection title="8. Réclamations, médiation et litiges" accent><p>La procédure devra indiquer le contact de première ligne, le délai de réponse, les preuves utiles, le médiateur éventuel, le droit applicable et la juridiction compétente. Des annexes par pays seront nécessaires avant l’ouverture commerciale.</p></InfoSection>
    <InfoSection title="Informations à valider avant entrée en vigueur"><ul className="check-list"><li>Identité et statut de l’exploitant</li><li>Version, date d’effet et langue faisant foi</li><li>Barème des frais, taxes et commissions</li><li>Politiques d’annulation et de remboursement</li><li>Prestataire de paiement et dispositif de protection des fonds</li><li>Assurances, médiation, juridiction et annexes locales</li></ul></InfoSection>
  </InfoPage>;
}
