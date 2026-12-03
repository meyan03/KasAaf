import type { Metadata } from "next";
import { InfoPage, InfoSection } from "../info-page";

export const metadata: Metadata = {
  title: "Dossier juridique et réglementaire",
  description: "Centre documentaire de préparation juridique, conformité, KYC, données, paiement et GO LIVE de KasAaf.",
  alternates: { canonical: "/dossier-juridique" },
};

const documents = [
  ["01", "Architecture juridique et réglementaire", "/legal/01_Architecture_juridique_reglementaire_KasAaf.docx", "Rôle de la plateforme, entités, contrats, flux et gouvernance."],
  ["02", "CGU et CGV complètes", "/legal/02_CGU_CGV_KasAaf.docx", "Socle contractuel global à compléter par des annexes pays."],
  ["03", "Contrat Hôte et mandat", "/legal/03_Contrat_Hote_KasAaf.docx", "Diffusion, réservation, preuves, paiement PSP et responsabilités."],
  ["04", "Politique de confidentialité", "/legal/04_Politique_confidentialite_KasAaf.docx", "RGPD, droits locaux, transferts, sécurité et conservation."],
  ["05", "Politique KYC, KYB et logements", "/legal/05_Politique_KYC_KYB_Verification_logements_KasAaf.docx", "Contrôle des personnes, mandats, biens, agents et badge Verified."],
  ["06", "Compliance, anticorruption, AML et fraude", "/legal/06_Politique_Compliance_Anticorruption_AML_Fraude_KasAaf.docx", "Gouvernance, tiers, alertes, sanctions, fraude et incidents."],
  ["07", "Matrice réglementaire multi-pays", "/legal/07_Matrice_reglementaire_KasAaf.docx", "Cameroun, Gabon, Côte d’Ivoire, Sénégal et France/UE."],
  ["08", "Checklist GO LIVE", "/legal/08_Checklist_GO_LIVE_KasAaf.docx", "75 obligations, responsables, preuves, statut et caractère bloquant."],
] as const;

export default function LegalPackPage() {
  return <InfoPage eyebrow="Gouvernance · centre documentaire" title="Dossier juridique et GO LIVE" intro="Huit documents opérationnels structurent le passage du programme pilote à une plateforme commercialement et juridiquement défendable." status="Lancement privé en préparation · comité GO LIVE requis avant paiement">
    <InfoSection title="Noyau stratégique" accent>
      <p className="info-lead"><strong>KasAaf documente et vérifie des logements africains dans leur réalité locale, puis permet de les réserver dans un cadre traçable.</strong></p>
      <p>Le catalogue attire. La vérification différencie. La transaction monétise. Cette hiérarchie doit guider chaque décision produit, juridique et opérationnelle.</p>
    </InfoSection>

    <InfoSection title="Trois couches du produit">
      <div className="info-card-grid"><article><b>Découverte</b><p>Rechercher, comparer et comprendre un logement.</p></article><article><b>Confiance</b><p>Vérifier l’hôte, le bien, les preuves et leur actualité.</p></article><article><b>Transaction</b><p>Réserver, payer, annuler, rembourser et traiter l’incident.</p></article><article><b>Doctrine</b><p>La confiance constitue le cœur différenciant ; les deux autres couches la servent.</p></article></div>
    </InfoSection>
    <InfoSection title="Documents de travail à valider">
      <p className="info-lead">Version 0.9 du 12 septembre 2026. Les champs entre crochets, annexes pays, licences, coordonnées, responsables, assureur et prestataire de paiement doivent être complétés avant signature ou publication définitive.</p>
      <div className="document-grid">{documents.map(([number, title, href, note]) => <article key={number}><span>{number}</span><div><h3>{title}</h3><p>{note}</p><a href={href} download>Télécharger le document Word</a></div></article>)}</div>
    </InfoSection>

    <InfoSection title="Cinq risques majeurs" accent>
      <div className="risk-grid"><article><b>Qualification juridique</b><p>Intermédiaire, mandataire, agence ou opérateur : le rôle doit être confirmé dans chaque pays.</p></article><article><b>Fonds de tiers</b><p>KasAaf ne doit pas encaisser ni conserver directement les fonds destinés aux hôtes.</p></article><article><b>Faux hôte ou mandat</b><p>Identité, bénéficiaire, droit de louer et compte de reversement exigent une double validation.</p></article><article><b>Vol de pièces KYC</b><p>Minimisation, prestataire spécialisé, chiffrement, accès par rôle et suppression programmée.</p></article><article><b>Logement non conforme</b><p>Preuves propres au bien, visite, revalidation, signalement et relogement ou remboursement documentés.</p></article></div>
    </InfoSection>

    <InfoSection title="Séquence impérative avant production">
      <ol className="phase-list"><li><b>Structure juridique</b><span>Entité, pays, rôle, responsabilités, licences, fiscalité et assurances.</span></li><li><b>Modèle contractuel</b><span>KasAaf–Hôte, KasAaf–Voyageur, Hôte–Voyageur, KasAaf–Agent et KasAaf–PSP.</span></li><li><b>Money flow</b><span>Autorisation, conservation par le PSP, commission, remboursement, reversement, chargeback et litige.</span></li><li><b>Data flow</b><span>Compte, KYC, réservation, PSP, hôte, CRM, support, conservation et suppression.</span></li><li><b>Trust framework</b><span>Protocole Verified, audit, preuve, revalidation, suspension et incident.</span></li><li><b>Production</b><span>Pilote fermé, tests, procès-verbal GO et ouverture contrôlée d’un pays.</span></li></ol>
    </InfoSection>

    <InfoSection title="Architecture fonctionnelle cible">
      <div className="info-card-grid"><article><b>Catalogue</b><p>Recherche et comparaison.</p></article><article><b>Trust Engine</b><p>Personnes, mandats, biens, données et statuts.</p></article><article><b>Media Engine</b><p>Photos, plans, mesures, dates et historique.</p></article><article><b>Booking Engine</b><p>Disponibilité, prix total et réservation.</p></article><article><b>Payment Orchestration</b><p>PSP, reversement, remboursement et chargeback.</p></article><article><b>Operations</b><p>Agents, inspections, arrivée, assistance et incidents.</p></article><article><b>Gouvernance</b><p>Compliance, données, audit, juridique et décisions GO LIVE.</p></article></div>
    </InfoSection>

    <InfoSection title="Cycle de vie d’un bien">
      <ol className="phase-list"><li><b>Candidat</b><span>Dossier initial créé ; aucune promesse de vérification.</span></li><li><b>En audit</b><span>Contrôles documentaires ou terrain en cours.</span></li><li><b>Vérifié</b><span>Périmètre, méthode, date, preuve, auteur et validité publiables.</span></li><li><b>À revalider</b><span>Échéance proche, information modifiée ou preuve vieillissante.</span></li><li><b>Suspendu</b><span>Risque, plainte, document expiré ou anomalie à instruire.</span></li><li><b>Archivé</b><span>Bien retiré avec historique et motif conservés selon la politique applicable.</span></li></ol>
    </InfoSection>

    <InfoSection title="Conditions impératives de lancement">
      <ul className="check-list"><li>Exploitant immatriculé, siège, représentant et rôle publiés</li><li>Avis juridiques pays et licences ou non-applicabilité documentés</li><li>PSP réglementé contracté avec flux, remboursements et chargebacks testés</li><li>CGU, contrat hôte, annulation, barème et fiscalité approuvés</li><li>KYC/KYB, preuve du droit sur le bien et protocole Verified opérationnels</li><li>Cartographie des données, sous-traitants, sécurité et gestion d’incident validées</li><li>Assurance, réclamations, assistance et plan de continuité testés</li><li>Aucun élément bloquant ouvert dans la checklist GO LIVE</li></ul>
    </InfoSection>
  </InfoPage>;
}
