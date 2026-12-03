import type { Metadata } from "next";
import { InfoPage, InfoSection, Missing } from "../info-page";

export const metadata: Metadata = {
  title: "Compliance",
  description: "Programme de conformité, intégrité et sécurité prévu pour KasAaf.",
  alternates: { canonical: "/compliance" },
};

export default function CompliancePage() {
  return <InfoPage eyebrow="Gouvernance" title="Compliance" intro="KasAaf prépare un dispositif proportionné aux risques d’une plateforme immobilière multi-pays. Aucun label, agrément ou certification n’est revendiqué tant qu’il n’a pas été obtenu.">
    <InfoSection title="Chaîne de fraude prioritaire" accent><ol className="phase-list"><li><b>Faux hôte</b><span>Identité ou organisation non authentique.</span></li><li><b>Faux bien ou faux mandat</b><span>Logement inexistant ou droit de le proposer non démontré.</span></li><li><b>Mauvais bénéficiaire</b><span>Compte de reversement incohérent avec l’hôte autorisé.</span></li><li><b>Logement non conforme</b><span>Équipements, médias, accès ou état différents de la fiche.</span></li><li><b>Contournement</b><span>Détournement hors plateforme ou demande de paiement parallèle.</span></li><li><b>Données ou incident</b><span>Vol de pièces, accès illégitime ou événement affectant le voyageur.</span></li></ol></InfoSection>
    <InfoSection title="Connaissance des partenaires"><div className="info-card-grid"><article><b>KYC / KYB</b><p>Vérification de l’identité des utilisateurs professionnels, bénéficiaires effectifs et représentants.</p></article><article><b>Droit sur le logement</b><p>Contrôle du titre, mandat, bail ou autorisation permettant la mise à disposition.</p></article><article><b>Paiements</b><p>Contrôles financiers, authentification et surveillance confiés au prestataire réglementé retenu.</p></article><article><b>Revalidation</b><p>Mise à jour périodique des documents, coordonnées, assurances et informations du bien.</p></article></div></InfoSection>
    <InfoSection title="Intégrité des affaires"><p>Le programme devra couvrir prévention de la corruption, cadeaux et invitations, conflits d’intérêts, fraude, sanctions économiques, lutte contre le blanchiment et financement du terrorisme, sélection des tiers et conservation des preuves de contrôle.</p></InfoSection>
    <InfoSection title="Protection et sécurité"><p>KasAaf prévoit une gouvernance des accès, un plan de réponse aux incidents, des sauvegardes, des tests de sécurité, une procédure de violation de données et une gestion contractuelle des sous-traitants.</p></InfoSection>
    <InfoSection title="Alerte et signalement" accent><dl className="info-definition"><div><dt>Responsable conformité</dt><dd><Missing>nom et rattachement</Missing></dd></div><div><dt>Canal d’alerte confidentiel</dt><dd><Missing>adresse e-mail ou plateforme dédiée</Missing></dd></div><div><dt>Procédure</dt><dd><Missing>réception, protection, enquête, décision et archivage</Missing></dd></div></dl></InfoSection>
    <InfoSection title="Registre de préparation"><div className="readiness-grid"><span><b>À contractualiser</b>Prestataire de paiement et contrôles AML/CFT</span><span><b>À adopter</b>Code de conduite et politique anticorruption</span><span><b>À désigner</b>Responsables conformité et vie privée</span><span><b>À tester</b>Sécurité, incidents, continuité et réclamations</span></div></InfoSection>
  </InfoPage>;
}
