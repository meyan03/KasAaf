import type { Metadata } from "next";
import { InfoPage, InfoSection, Missing } from "../info-page";

export const metadata: Metadata = {
  title: "Mentions légales",
  description: "Mentions légales et informations d’édition de la plateforme KasAaf.",
  alternates: { canonical: "/mentions-legales" },
};

export default function LegalNoticePage() {
  return <InfoPage eyebrow="Légal" title="Mentions légales" intro="L’identité de l’éditeur et son statut réglementaire doivent être établis avant toute réservation ou collecte de données. Aucun numéro fictif n’est publié.">
    <InfoSection title="Éditeur de la plateforme">
      <dl className="info-definition"><div><dt>Dénomination sociale et forme</dt><dd><Missing>entité exploitant KasAaf</Missing></dd></div><div><dt>Capital social</dt><dd><Missing>montant et devise</Missing></dd></div><div><dt>Siège social</dt><dd><Missing>adresse complète et pays</Missing></dd></div><div><dt>Immatriculation</dt><dd><Missing>RCS, RCCM ou identifiant national applicable</Missing></dd></div><div><dt>Identifiant fiscal / TVA</dt><dd><Missing>selon le pays d’établissement</Missing></dd></div><div><dt>Représentant légal</dt><dd><Missing>nom et qualité</Missing></dd></div></dl>
    </InfoSection>
    <InfoSection title="Direction, contact et hébergement">
      <dl className="info-definition"><div><dt>Directeur de la publication</dt><dd><Missing>nom du représentant responsable</Missing></dd></div><div><dt>Contact juridique</dt><dd><Missing>adresse e-mail et téléphone officiels</Missing></dd></div><div><dt>Hébergeur</dt><dd><Missing>raison sociale, adresse et coordonnées contractuelles</Missing></dd></div></dl>
    </InfoSection>
    <InfoSection title="Statut de l’activité" accent>
      <p>Le rôle exact de KasAaf doit être arrêté contractuellement : éditeur d’annonces, place de marché, intermédiaire de réservation, gestionnaire locatif ou professionnel immobilier. Les licences, cartes professionnelles, garanties financières et assurances ne seront affichées que si elles existent et après vérification documentaire.</p>
      <p><strong>Point bloquant avant lancement :</strong> déterminer ce statut dans chaque pays ouvert et publier les numéros correspondants, l’autorité de délivrance, la date de validité, l’assurance de responsabilité civile et, le cas échéant, la garantie financière.</p>
    </InfoSection>
    <InfoSection title="Propriété intellectuelle et responsabilité">
      <p>La marque, les textes, photographies, interfaces et éléments graphiques de KasAaf sont protégés selon les droits applicables et ne peuvent être réutilisés sans autorisation, hors exceptions légales. Chaque annonce devra identifier la provenance et les droits d’utilisation de ses médias.</p>
      <p>Les informations contractuelles d’un logement devront être validées par le propriétaire ou son mandataire. Les pages de démonstration ne constituent ni une offre ferme ni une possibilité de paiement.</p>
    </InfoSection>
    <InfoSection title="Droit applicable, réclamations et médiation">
      <p>Le droit applicable, le tribunal compétent, le canal de réclamation et l’éventuel médiateur doivent être déterminés à partir du pays de l’entité exploitante, du pays du logement et de la qualité du client. Ces informations seront publiées dans les conditions générales et leurs annexes locales.</p>
    </InfoSection>
  </InfoPage>;
}
