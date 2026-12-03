import { Heart, Users, Presentation } from "lucide-react";
import { eventSegments, type EventSegment } from "@/lib/routes";

export function EventSegments({ selected, pageIntro = false }: { selected?: EventSegment; pageIntro?: boolean }) {
  const current = eventSegments.find((x) => x.slug === selected);
  const icons = [Heart, Users, Presentation];
  const CardTitle = pageIntro ? "h2" : "h3";
  return <section className="shell event-segments" aria-labelledby="event-segments-title">
    <div className="event-heading"><span className="eyebrow">KasAaf · groupes & événements</span>
      {pageIntro ? <h1 id="event-segments-title">{current?.heading || "Préparer l’hébergement de votre groupe."}</h1> : <h2 id="event-segments-title">Les grands rendez-vous méritent un séjour bien préparé.</h2>}
      <p>{current?.description || "Familles et délégations ont des besoins différents. Préparez des logements proches, des arrivées coordonnées et les services utiles à votre événement."}</p>
    </div>
    <div className="event-segment-grid">{eventSegments.map((segment, i) => { const Icon = icons[i]; return <article key={segment.slug} className={segment.slug === selected ? "selected" : ""}>
      <Icon aria-hidden="true" /><CardTitle>{segment.title}</CardTitle><p>{segment.description}</p><ul>{segment.needs.map((need) => <li key={need}>{need}</li>)}</ul>
      <a href={`/evenements/${segment.slug}`} aria-current={selected === segment.slug ? "page" : undefined}>{segment.slug === "mariages" ? "Loger les invités" : segment.slug === "funerailles" ? "Loger les proches" : "Loger les participants"}</a>
    </article>; })}</div>
    {pageIntro && <div className="event-scope"><div><h2>Loger les participants</h2><p>Préparez les nuitées dans un ou plusieurs logements, les chambres et la proximité du lieu de rendez-vous.</p></div><div><h2>Accueillir l’événement</h2><p>Un espace de réception ou de réunion exige un dossier distinct : autorisations, capacité, horaires et conditions. Aucun lieu événementiel n’est proposé à la réservation dans ce pilote.</p></div></div>}
    {current && <p className="event-note">{current.note}</p>}
    <p className="v2-muted">Parcours pilote : préparation des besoins uniquement. Aucune disponibilité ni prestation réservée.</p>
    {pageIntro ? <a className="text-link" href="#preparer-evenement">Préparer mon séjour de groupe</a> : <a className="text-link" href="/groupes">Découvrir Groupes & événements</a>}
  </section>;
}
