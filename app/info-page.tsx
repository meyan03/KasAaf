import type { ReactNode } from "react";
import Link from "next/link";

type InfoPageProps = {
  eyebrow: string;
  title: string;
  intro: string;
  children: ReactNode;
  status?: string;
};

export function InfoPage({ eyebrow, title, intro, children, status = "Document préparatoire au lancement privé · validation juridique requise" }: InfoPageProps) {
  return <div className="info-site">
    <header className="info-header"><div className="shell info-header-inner"><Link className="info-brand" href="/" aria-label="Retour à l’accueil KasAaf"><img src="/brand/kasaaf-logo-light.svg" alt="KasAaf" /></Link><nav aria-label="Navigation des informations"><Link href="/mentions-legales">Légal</Link><Link href="/dossier-juridique">Dossier juridique</Link><Link href="/a-propos/implantations">Implantations</Link><Link href="/contact">Contact</Link><Link className="info-home" href="/">Voir la sélection pilote</Link></nav></div></header>
    <main><section className="info-hero"><div className="shell"><span>{eyebrow}</span><h1>{title}</h1><p>{intro}</p><strong>{status}</strong></div></section><div className="shell info-content">{children}</div></main>
    <footer className="info-footer"><div className="shell"><div><strong>KasAaf</strong><span>Logements africains documentés · lancement privé en préparation</span></div><nav aria-label="Liens juridiques"><Link href="/mentions-legales">Mentions légales</Link><Link href="/confidentialite">Confidentialité</Link><Link href="/conditions-generales">CGU / CGV</Link><Link href="/compliance">Compliance</Link><Link href="/dossier-juridique">Dossier juridique</Link><Link href="/fonctionnement-classement">Classement</Link></nav></div></footer>
  </div>;
}

export function InfoSection({ title, children, accent = false }: { title: string; children: ReactNode; accent?: boolean }) {
  return <section className={`info-section ${accent ? "accent" : ""}`}><h2>{title}</h2><div>{children}</div></section>;
}

export function Missing({ children }: { children: ReactNode }) {
  return <span className="missing-field">À renseigner · {children}</span>;
}
