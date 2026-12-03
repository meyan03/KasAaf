import { House, Users } from "lucide-react";

export function StayPathLinks({ active, stayHref = "/logements", groupHref = "/groupes", hero = false }: { active: "stays" | "groups"; stayHref?: string; groupHref?: string; hero?: boolean }) {
  return <nav className={`stay-paths${hero ? " stay-paths-hero" : ""}`} aria-label="Choisir un type de séjour">
    <a href={stayHref} className={active === "stays" ? "selected" : undefined} aria-current={active === "stays" ? "true" : undefined}>
      <House aria-hidden="true" /><span><strong>Séjours</strong><small>Seul, en famille ou pour le travail</small></span>
    </a>
    <a href={groupHref} className={active === "groups" ? "selected" : undefined} aria-current={active === "groups" ? "true" : undefined}>
      <Users aria-hidden="true" /><span><strong>Groupes & événements</strong><small>Mariages, funérailles, conférences</small></span>
    </a>
  </nav>;
}
