import type { Metadata } from "next";
import { InfoPage, InfoSection } from "../info-page";

export const metadata: Metadata = {
  title: "Fonctionnement, classement et référencement",
  description: "Principes envisagés pour l’admission, le classement, le déréférencement et les contenus sponsorisés sur KasAaf.",
  alternates: { canonical: "/fonctionnement-classement" },
};

export default function RankingPage() {
  return <InfoPage eyebrow="Transparence de la plateforme" title="Fonctionnement et classement" intro="Cette page décrit les règles prévues pour le futur catalogue. La sélection pilote présente le standard de service avant l’ouverture des réservations.">
    <InfoSection title="Admission d’une offre"><p>Un logement ne pourra être publié qu’après vérification des informations et preuves requises, validation du droit de le proposer, acceptation du contrat hôte et contrôle de cohérence du compte de reversement.</p></InfoSection>
    <InfoSection title="Paramètres principaux de classement"><p>Le classement naturel devra tenir compte de la correspondance à la recherche, de la disponibilité, du prix total, de la qualité documentaire, de la date de revalidation, de la performance opérationnelle et des préférences explicites du voyageur.</p></InfoSection>
    <InfoSection title="Influence commerciale"><p>Toute rémunération influençant la visibilité sera clairement identifiée comme contenu sponsorisé. Une commission standard ne garantira pas automatiquement une meilleure position.</p></InfoSection>
    <InfoSection title="Déréférencement et recours" accent><p>Une offre pourra être limitée, suspendue ou retirée en cas de document expiré, fraude, danger, contenu illicite, plaintes répétées, défaut de paiement ou manquement contractuel. Le motif, les preuves, la durée et le recours disponible seront tracés.</p></InfoSection>
    <InfoSection title="Avis et preuve sociale"><p>Les avis devront provenir d’un séjour exécuté ou d’une source externe identifiée. La plateforme publiera la méthode de collecte, la date, l’existence d’une contrepartie et les règles de modération. Aucun avis fictif ne sera affiché.</p></InfoSection>
  </InfoPage>;
}
