"use client";

import { HotelApplicationForm } from "./hotel-partners";
import { useState, useId } from "react";
import { eventSegments, listingPath, type EventSegment } from "@/lib/routes";
import { ArrowRight, ClipboardList, Download, ShieldCheck, Users, Zap, Droplets, Wifi, MapPin, House, Building2, CalendarDays, FileCheck2, AlertCircle, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { listings, type Listing } from "@/lib/listings";
import { auditEconomics, currencyFor, estimateStay, proofState, formatAmount as fmt, stayNights, trustId, type AuditAssumptions } from "@/lib/prototype";

const destinations = ["Douala", "Yaoundé", "Libreville", "Abidjan", "Dakar"];
const noCollection = "Simulation dans cette page uniquement. Aucun compte, envoi, paiement ou enregistrement serveur. Les saisies disparaissent en quittant cet écran.";

function downloadText(name: string, text: string) {
  const url = URL.createObjectURL(new Blob([text], { type: "text/plain;charset=utf-8" }));
  const link = document.createElement("a"); link.href = url; link.download = name; link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
function Choice({ label, value, onChange, options }: { label: string; value: string; onChange: (value: string) => void; options: string[] }) {
  const fieldId = useId();
  return <label className="v2-field" htmlFor={fieldId}><span id={`${fieldId}-label`}>{label}</span><Select name={fieldId} value={value} onValueChange={onChange}><SelectTrigger id={fieldId} aria-labelledby={`${fieldId}-label`}><SelectValue /></SelectTrigger><SelectContent>{options.map((option) => <SelectItem key={option} value={option}>{option}</SelectItem>)}</SelectContent></Select></label>;
}
function NumberField({ label, value, onChange, min = 0, max = 10000000 }: { label: string; value: number; onChange: (value: number) => void; min?: number; max?: number }) {
  return <label className="v2-field"><span>{label}</span><Input aria-label={label} type="number" min={min} max={max} step="1" required value={value} onChange={(event) => onChange(event.target.value === "" ? 0 : Number(event.target.value))} /></label>;
}
export function PrototypeNotice({ children }: { children?: React.ReactNode }) {
  return <p className="v2-notice"><AlertCircle size={18} /><span>{children || noCollection}</span></p>;
}

export function TrustFile({ listing }: { listing: Listing }) {
  const status = proofState({ evidence: false }, new Date().toISOString());
  const rows = [
    { title: "Énergie", icon: Zap, declared: listing.generator ? "Groupe électrogène indiqué dans l’exemple" : "Réseau public seul dans l’exemple", missing: "Puissance, basculement automatique ou manuel, autonomie, carburant et équipements alimentés.", method: "Essai de basculement, photos du groupe et relevé de puissance." },
    { title: "Eau", icon: Droplets, declared: listing.water ? "Réserve d’eau indiquée dans l’exemple" : "Aucune réserve indiquée dans l’exemple", missing: "Origine, volume utile, pompe, pression, eau chaude et entretien.", method: "Inspection de la cuve, relevé de capacité et essai aux points d’eau." },
    { title: "Internet", icon: Wifi, declared: `${listing.wifi} Mb/s dans le scénario — non mesurés`, missing: "Opérateur, technologie, débits montant et descendant, latence et heure du test.", method: "Test horodaté sur place, réseau et conditions du test consignés." },
    { title: "Accès et environnement", icon: MapPin, declared: `${listing.road} — scénario non contrôlé`, missing: "Derniers mètres, accès sous pluie, parking, arrivée de nuit et itinéraire aéroport.", method: "Parcours sur place, photos de la voirie et observations saisonnières." },
  ];
  const exported = `KASAAF — DOSSIER DE DÉMONSTRATION\n${trustId(listing.id)}\n${listing.title}\n${listing.city} · ${listing.area}\n\nAucun logement réel, audit ou mandat n’est attesté par ce document.\nVisuel illustratif. GPS et adresse précise non fournis.\n\n${rows.map((r) => `${r.title} — Déclaré (exemple)\n${r.declared}\nÀ documenter : ${r.missing}\nMéthode prévue : ${r.method}\nPreuve, auteur, date et échéance : non disponibles.`).join("\n\n")}\n\nIdentité, mandat et bénéficiaire PSP : non collectés. Aucune pièce personnelle incluse.\nCe document ne vaut ni certificat ni offre de location.`;
  return <section className="trust-file" aria-label="Dossier de preuves du logement">
    <div className="v2-section-heading"><div><span className="eyebrow">KasAaf Trust File · {trustId(listing.id)}</span><h2>Ce que l’on sait. Ce qu’il reste à prouver.</h2></div><Button variant="outline" onClick={() => downloadText(`${trustId(listing.id)}.txt`, exported)}><Download /> Télécharger le dossier exemple</Button></div>
    <PrototypeNotice>Ce dossier décrit un exemple fictif. Aucun élément n’est contrôlé, aucun audit n’a été effectué et aucune identité n’a été collectée.</PrototypeNotice>
    <div className="v2-proof-legend">{[["Déclaré", "Donnée fournie, sans contrôle"], ["Contrôlé", "Preuve datée et attribuée"], ["Suivi", "Contrôle revalidé"], ["À revalider", "Preuve échue ou modification signalée"]].map(([title, text]) => <div key={title}><b>{title}</b><span>{text}</span></div>)}</div>
    <div className="trust-proof-list">{rows.map((row) => <details key={row.title}><summary><row.icon size={20} /><span><b>{row.title}</b><small>{row.declared}</small></span><span className="v2-state">{status} · exemple</span></summary><div className="trust-proof-body"><dl><div><dt>À documenter</dt><dd>{row.missing}</dd></div><div><dt>Méthode prévue</dt><dd>{row.method}</dd></div><div><dt>Contrôleur, date et preuve</dt><dd>Aucun contrôle réel ni justificatif disponible.</dd></div><div><dt>Prochaine revalidation</dt><dd>Non définie. Elle sera fixée après le premier contrôle, selon le domaine et le risque.</dd></div></dl></div></details>)}</div>
    <details className="v2-document-details"><summary>Identité, mandat, bénéficiaire et médias</summary><p>Identité de l’hôte, droit de proposer le logement, durée du mandat et titulaire du compte de reversement : à rapprocher avant publication. Les pièces d’identité et données bancaires ne seront jamais publiées dans le dossier voyageur.</p><p>Adresse précise, GPS, surface, plans, photos originales, date du reportage et inventaire : non fournis dans cet exemple. Le visuel affiché ne constitue pas une preuve du logement.</p></details>
    <p className="v2-muted">La validité s’apprécie contrôle par contrôle. Une alerte ou une échéance dépassée peut déclencher une revalidation ou une suspension ; aucun badge ne garantit une conformité permanente.</p>
  </section>;
}

export function Comparison({ items, nights, onOpen, onRemove, onExplore }: { items: Listing[]; nights: number; onOpen: (item: Listing) => void; onRemove: (id: number) => void; onExplore: () => void }) {
  const rows: [string, (item: Listing) => React.ReactNode][] = [
    ["Ville et quartier", (x) => `${x.city} · ${x.area}`], ["Devise", (x) => `${currencyFor(x.city)} (franc CFA)`],
    ["Tarif illustratif / nuit", (x) => `${fmt(x.price)} ${currencyFor(x.city)}`],
    [`Hébergement · ${nights} nuits`, (x) => nights ? `${fmt(x.price * nights)} ${currencyFor(x.city)}` : "Dates à corriger"],
    ["Service 8 % + paiement 2 % (hypothèses)", (x) => nights ? `${fmt(estimateStay(x.price, nights).service + estimateStay(x.price, nights).processing)} ${currencyFor(x.city)}` : "—"],
    ["Total simulé hors suppléments inconnus", (x) => nights ? `${fmt(estimateStay(x.price, nights).total)} ${currencyFor(x.city)}` : "—"],
    ["Chambres / capacité (exemple)", (x) => `${x.bedrooms} chambres · ${x.guests} voyageurs`],
    ["Internet déclaré (exemple)", (x) => `${x.wifi} Mb/s · non mesurés`],
    ["Énergie de secours (exemple)", (x) => x.generator ? "Groupe déclaré · autonomie inconnue" : "Aucun groupe déclaré"],
    ["Eau (exemple)", (x) => x.water ? "Réserve déclarée · volume inconnu" : "Aucune réserve déclarée"],
    ["Voirie (exemple)", (x) => `${x.road} · à contrôler`],
    ["Dernier audit / revalidation", () => "Aucun audit · échéance non définie"],
    ["Niveau de preuve", () => "Déclaré · données fictives"],
  ];
  return <section className="section shell v2-page"><span className="eyebrow">KasAaf Stay · aide au choix</span><h1>Comparer les réalités du séjour.</h1><p>Sélectionnez jusqu’à trois logements. Les informations manquantes restent visibles, sans classement automatique de la qualité.</p><PrototypeNotice>Fiches fictives. Aucune disponibilité confirmée. Les taux de frais servent uniquement à tester le calcul ; ménage, taxes, caution et services ne sont pas encore chiffrés.</PrototypeNotice>
    {items.length < 2 ? <div className="v2-empty"><House /><h2>Ajoutez au moins deux logements</h2><p>Utilisez « Comparer » sur les fiches du catalogue. Votre sélection reste dans cette session.</p><Button className="primary-button" asChild><a href="/logements">Choisir des logements</a></Button></div> : <div className="v2-comparison-scroll" tabIndex={0} aria-label="Tableau comparatif défilant"><Table><TableHeader><TableRow><TableHead>Critères de comparaison</TableHead>{items.map((x) => <TableHead key={x.id}><img className="v2-compare-photo" src={x.photos[0]} alt={`Illustration du scénario ${x.city} · ${x.area}`} /><strong>{x.title}</strong><Button variant="ghost" size="sm" onClick={() => onRemove(x.id)} aria-label={`Retirer ${x.city} ${x.area} du comparatif`}>Retirer</Button></TableHead>)}</TableRow></TableHeader><TableBody>{rows.map(([label, value]) => <TableRow key={label}><TableCell className="v2-row-label">{label}</TableCell>{items.map((x) => <TableCell key={x.id}>{value(x)}</TableCell>)}</TableRow>)}<TableRow><TableCell>Dossier de preuve</TableCell>{items.map((x) => <TableCell key={x.id}><Button variant="outline" asChild><a href={listingPath(x)}>Consulter la fiche</a></Button></TableCell>)}</TableRow></TableBody></Table></div>}
    <p className="v2-muted">Le XAF et le XOF sont deux devises distinctes. Les estimations ne valent ni devis ni offre de réservation.</p><Button variant="outline" asChild><a href="/logements">Continuer à explorer</a></Button>
  </section>;
}

export function StayPlanner({ groupMode = false, initialCity, initialArrival, initialDeparture, eventSegment }: { groupMode?: boolean; initialCity: string; initialArrival: string; initialDeparture: string; eventSegment?: EventSegment }) {
  const event = eventSegments.find((x) => x.slug === eventSegment);
  const Title = groupMode ? "h2" : "h1";
  const SubTitle = groupMode ? "h3" : "h2";
  const [city, setCity] = useState(destinations.includes(initialCity) ? initialCity : "Yaoundé");
  const [arrival, setArrival] = useState(initialArrival);
  const [departure, setDeparture] = useState(initialDeparture);
  const [adults, setAdults] = useState(groupMode ? 20 : 2);
  const [children, setChildren] = useState(groupMode ? 2 : 0);
  const [rooms, setRooms] = useState(groupMode ? 11 : 1);
  const [homes, setHomes] = useState(groupMode ? 3 : 1);
  const [distance, setDistance] = useState(2);
  const [budget, setBudget] = useState(groupMode ? 2500000 : 500000);
  const [reason, setReason] = useState(event?.reason || (groupMode ? "Séjour de groupe" : "Vacances"));
  const [meetingPlace, setMeetingPlace] = useState("");
  const [venueDistance, setVenueDistance] = useState(5);
  const [arrivalPattern, setArrivalPattern] = useState("À préciser");
  const [spaceNeed, setSpaceNeed] = useState("Hébergement uniquement");
  const [needs, setNeeds] = useState<string[]>(["Énergie de secours", "Réserve d’eau", "Internet mesuré"]);
  const [brief, setBrief] = useState<string | null>(null);
  const nights = stayNights(arrival, departure);
  const people = adults + children;
  const valid = nights > 0 && [adults, children, rooms, homes, distance, venueDistance, budget].every(Number.isInteger) && adults >= 1 && adults <= 200 && children >= 0 && children <= 200 && rooms >= 1 && rooms <= 100 && homes >= 1 && homes <= 50 && budget > 0 && budget <= 100000000 && distance >= 0 && distance <= 100 && venueDistance >= 0 && venueDistance <= 100;
  const reasons = groupMode ? ["Séjour de groupe", "Mariage", "Funérailles", "Conférence / séminaire", "Entreprise / mission", "ONG", "Sport", "Tournage", "Autre événement"] : ["Vacances", "Visite familiale / retour au pays", "Déplacement professionnel", "Autre séjour"];
  const options = ["Internet mesuré", "Énergie de secours", "Réserve d’eau", "Gardiennage", "Climatisation", "Parking", "Transfert aéroport", "Ménage", ...(groupMode ? ["Répartition des chambres", "Transferts du groupe", "Arrivées tardives", "Accès adapté aux aînés"] : ["Espace de travail", "Cuisine équipée"])];
  const createBrief = () => {
    const lines = [
      `KASAAF — BROUILLON DE ${groupMode ? "SÉJOUR DE GROUPE" : "SÉJOUR"}`,
      "Simulation locale, aucune demande envoyée, aucune disponibilité garantie.", "",
      `Parcours : ${groupMode ? "Groupes & événements" : "Séjours"}`,
      `Destination : ${city}`, `Motif : ${reason}`,
      `Dates : ${arrival} au ${departure} (${nights} nuits)`,
      `Personnes à héberger : ${adults} adultes et ${children} enfants`,
      `Chambres minimum : ${rooms}`, `Logements maximum : ${homes}`,
      ...(groupMode ? [
        `Distance maximale souhaitée entre logements : ${distance} km`,
        `Lieu ou quartier de rendez-vous : ${meetingPlace.trim() || "À préciser"}`,
        `Distance maximale souhaitée du rendez-vous : ${venueDistance} km`,
        `Arrivées du groupe : ${arrivalPattern}`, `Périmètre souhaité : ${spaceNeed}`,
      ] : []),
      `Budget cible pour l’hébergement et les services sélectionnés : ${fmt(budget)} ${currencyFor(city)}`,
      `Besoins : ${needs.join(", ") || "Aucun besoin sélectionné"}`, "",
      ...(groupMode ? ["ESPACE ÉVÉNEMENTIEL — BESOIN DISTINCT", "L’hébergement des participants n’autorise pas une réception dans les logements.", "Un espace de réception ou de réunion doit faire l’objet d’un dossier, d’autorisations et d’un devis séparés. Il est exclu du budget ci-dessus. Aucun lieu ni prestataire n’est confirmé.", ""] : []),
      "À confirmer : couchages, disponibilités, accord de l’hôte, devis de chaque service, frais, taxes, caution et vérifications des biens.",
      "Le budget est un objectif fourni pour la simulation, pas une estimation tarifaire de KasAaf.",
      "Aucun conseiller n’a reçu ce brouillon.",
    ];
    setBrief(lines.join("\n"));
  };
  return <section id={groupMode ? "preparer-evenement" : undefined} className="section shell v2-page">
    <span className="eyebrow">{groupMode ? "Groupes & événements · préparer les nuitées" : "Séjours · individuel, famille et travail"}</span>
    <Title>{groupMode ? "Préparer le séjour de votre groupe." : "Décrivez votre séjour."}</Title>
    <p>{groupMode ? "Indiquez les personnes à loger, les chambres, le lieu de rendez-vous et les arrivées du groupe." : "Précisez votre destination, vos dates et les équipements utiles à votre séjour."} Téléchargez ensuite votre brouillon pour le relire.</p>
    <PrototypeNotice />
    <div className="v2-planner-layout">
      <form className="v2-panel" onSubmit={(event) => { event.preventDefault(); if (valid) createBrief(); }} onChange={() => setBrief(null)}>
        <SubTitle>{groupMode ? "Les besoins de votre groupe" : "Votre projet de séjour"}</SubTitle>
        <div className="v2-form-grid">
          <Choice label="Destination" value={city} onChange={(v) => { setCity(v); setBrief(null); }} options={destinations} />
          <Choice label={groupMode ? "Événement ou motif du groupe" : "Motif du séjour"} value={reason} onChange={(v) => { setReason(v); setBrief(null); }} options={reasons} />
          <label className="v2-field"><span>Arrivée souhaitée</span><Input aria-label="Arrivée souhaitée" type="date" required value={arrival} onInput={(e) => { setArrival(e.currentTarget.value); setBrief(null); }} onChange={(e) => { setArrival(e.target.value); setBrief(null); }} /></label>
          <label className="v2-field"><span>Départ souhaité</span><Input aria-label="Départ souhaité" type="date" required value={departure} min={arrival} onInput={(e) => { setDeparture(e.currentTarget.value); setBrief(null); }} onChange={(e) => { setDeparture(e.target.value); setBrief(null); }} /></label>
          <NumberField label="Adultes à héberger" value={adults} min={1} max={200} onChange={setAdults} />
          <NumberField label="Enfants à héberger" value={children} max={200} onChange={setChildren} />
          <NumberField label="Chambres minimum" value={rooms} min={1} max={100} onChange={setRooms} />
          <NumberField label={`Budget global cible (${currencyFor(city)})`} value={budget} min={1} max={100000000} onChange={setBudget} />
          {groupMode && <>
            <NumberField label="Logements maximum" value={homes} min={1} max={50} onChange={setHomes} />
            <NumberField label="Distance entre logements maximum (km)" value={distance} max={100} onChange={setDistance} />
            <label className="v2-field"><span>Lieu ou quartier de rendez-vous (facultatif)</span><Input aria-label="Lieu ou quartier de rendez-vous (facultatif)" maxLength={120} placeholder="Ex. quartier Cocody, centre de conférences…" value={meetingPlace} onChange={(e) => setMeetingPlace(e.target.value)} /></label>
            <NumberField label="Distance du rendez-vous maximum (km)" value={venueDistance} max={100} onChange={setVenueDistance} />
            <Choice label="Arrivées du groupe" value={arrivalPattern} onChange={(v) => { setArrivalPattern(v); setBrief(null); }} options={["À préciser", "Ensemble", "Échelonnées"]} />
            <Choice label="Hébergement et espace événementiel" value={spaceNeed} onChange={(v) => { setSpaceNeed(v); setBrief(null); }} options={["Hébergement uniquement", "Hébergement + espace distinct à étudier"]} />
          </>}
        </div>
        {groupMode ? <p className="event-note"><strong>Les nuitées et le lieu de l’événement sont distincts.</strong> {spaceNeed === "Hébergement uniquement" ? "Le logement des participants n’inclut aucune autorisation de réception sur place." : "Votre besoin d’espace est noté séparément. Aucun lieu n’est confirmé ; autorisations, capacité et devis devront être vérifiés."} Le budget ci-dessus exclut la location d’un espace événementiel.</p> : <p className="v2-muted">Vous préparez plusieurs logements pour des proches ou une délégation ? <a className="text-link" href="/groupes#preparer-evenement">Passer au parcours Groupes & événements</a></p>}
        <fieldset className="v2-needs"><legend>Vos exigences et services souhaités</legend>{options.map((option) => <label key={option}><Checkbox checked={needs.includes(option)} onCheckedChange={(checked) => { setNeeds((values) => checked ? [...values, option] : values.filter((v) => v !== option)); setBrief(null); }} />{option}</label>)}</fieldset>
        {!valid && <p role="alert" className="v2-error">Vérifiez les dates, les nombres entiers et les limites indiquées. Le départ doit suivre l’arrivée et le budget doit être positif.</p>}
        <Button className="primary-button" type="submit" disabled={!valid}>Préparer mon brouillon</Button>
      </form>
      <aside className="v2-panel v2-summary">
        <span className="eyebrow">Budget de travail · {groupMode ? "groupe" : "séjour"}</span><SubTitle>{city}</SubTitle>
        <p>{people} personnes · {nights} nuits · {groupMode ? `jusqu’à ${homes} logements` : "1 logement"}</p>
        <strong className="v2-large-number">{fmt(budget)} <small>{currencyFor(city)}</small></strong>
        <dl><div><dt>Enveloppe par nuit pour {groupMode ? "le groupe" : "le séjour"}</dt><dd>{valid ? `${fmt(budget / nights)} ${currencyFor(city)}` : "—"}</dd></div><div><dt>Enveloppe par personne et par nuit</dt><dd>{valid ? `${fmt(budget / nights / people)} ${currencyFor(city)}` : "—"}</dd></div>{groupMode && <><div><dt>Motif</dt><dd>{reason}</dd></div><div><dt>Arrivées</dt><dd>{arrivalPattern}</dd></div><div><dt>Espace événementiel</dt><dd>{spaceNeed === "Hébergement uniquement" ? "Non demandé" : "Besoin distinct · à étudier"}</dd></div></>}</dl>
        <p className="v2-muted">Ce sont des répartitions de votre budget, pas des prix disponibles. Hébergement, transports, ménage et autres services restent à chiffrer séparément.{groupMode && " Aucun espace événementiel n’est compris."}</p>
        {brief ? <div role="status"><h3>Brouillon prêt · non envoyé</h3><p>Votre brouillon reste dans cette page. Téléchargez-le pour conserver vos besoins.</p><Button variant="outline" onClick={() => downloadText(groupMode ? "KasAaf-brouillon-groupe.txt" : "KasAaf-brouillon-sejour.txt", brief)}><Download /> Télécharger mon brouillon</Button></div> : <p>Aucune demande n’est transmise. Le service de coordination sera proposé après activation du pilote.</p>}
      </aside>
    </div>
  </section>;
}

const phases = ["Logement contrôlé", "Demande de réservation", "Identité confirmée", "Autorisation PSP", "Réservation confirmée", "Arrivée", "Séjour", "Départ", "Reversement PSP", "Dossier clôturé"];
export function StayTimeline({ listing }: { listing: Listing }) {
  const [step, setStep] = useState(0); const [history, setHistory] = useState<string[]>([]); const [incident, setIncident] = useState(false);
  const advance = () => { setHistory((rows) => [...rows, new Date().toLocaleTimeString("fr-FR")]); setStep((s) => Math.min(s + 1, phases.length)); };
  return <div className="v2-timeline v2-panel"><span className="eyebrow">Parcours de démonstration · {trustId(listing.id)}</span><h2>Suivre chaque étape du séjour.</h2><p>Faites avancer le scénario pour comprendre les contrôles, le paiement et le traitement d’un incident. Les heures sont celles de vos clics dans cette démonstration.</p><ol>{phases.map((phase, i) => <li key={phase} className={i < step ? "done" : ""}><span>{String(i + 1).padStart(2, "0")}</span><div><b>{phase}</b><small>{i < step ? `Simulé à ${history[i]}` : "Étape non simulée"}</small></div></li>)}</ol>{incident && <PrototypeNotice>Incident fictif ouvert : le scénario de reversement est suspendu jusqu’à la résolution simulée. Aucun PSP ni service d’assistance n’a été sollicité.</PrototypeNotice>}<div className="v2-actions"><Button className="primary-button" disabled={step >= phases.length || incident} onClick={advance}>{step < phases.length ? `Simuler : ${phases[step]}` : "Scénario terminé"}</Button>{step >= 6 && step < 9 && <Button variant="outline" onClick={() => setIncident((v) => !v)}>{incident ? "Simuler la résolution" : "Simuler un incident"}</Button>}<Button variant="ghost" onClick={() => { setStep(0); setHistory([]); setIncident(false); }}><RotateCcw /> Recommencer</Button></div><p className="v2-muted">Le calendrier réel de reversement, les retenues et les remboursements dépendront des contrats PSP et des conditions validées. Aucun fonds n’est détenu par ce prototype.</p></div>;
}

const auditScenarios = {
  Prudent: { nightly: 45000, nights: 3, commissionPercent: 12 },
  Central: { nightly: 70000, nights: 5, commissionPercent: 15 },
  Favorable: { nightly: 100000, nights: 6, commissionPercent: 15 },
};
export function EconomicsSimulator() {
  const [values, setValues] = useState<AuditAssumptions>({ ...auditScenarios.Central, contributionPercent: 50, audit: 60000, revalidation: 0, bookings: 10, hostContribution: 0, creditAfter: 0 });
  const result = auditEconomics(values);
  const set = (key: keyof AuditAssumptions, value: number) => setValues((old) => ({ ...old, [key]: value }));
  const fields: [keyof AuditAssumptions, string, number][] = [["nightly", "Prix par nuit (FCFA)", 10000000], ["nights", "Nuits par réservation", 365], ["commissionPercent", "Commission globale hypothétique (%)", 100], ["contributionPercent", "Part restante après coûts variables (%)", 100], ["audit", "Audit initial (FCFA)", 10000000], ["revalidation", "Revalidations annuelles (FCFA)", 10000000], ["bookings", "Réservations annuelles par logement", 365], ["hostContribution", "Participation initiale de l’hôte (FCFA)", 10000000], ["creditAfter", "Crédit de cette participation après N réservations (0 = aucun)", 365]];
  return <div className="v2-economics"><h2>Tester l’économie de la vérification</h2><PrototypeNotice>Hypothèses issues du modèle cible fourni, modifiables ici. Ni barème commercial, ni promesse de rendement. Tous les montants doivent être exprimés dans la même devise pour un même scénario.</PrototypeNotice><div className="v2-actions">{Object.entries(auditScenarios).map(([label, assumptions]) => <Button variant="outline" key={label} onClick={() => setValues({ ...assumptions, contributionPercent: 50, audit: 60000, revalidation: 0, bookings: 10, hostContribution: 0, creditAfter: 0 })}>Scénario {label.toLowerCase()}</Button>)}</div><div className="v2-planner-layout"><div className="v2-form-grid">{fields.map(([key, label, max]) => <NumberField key={key} label={label} value={values[key]} max={max} onChange={(v) => set(key, v)} />)}</div><div className="v2-panel v2-summary" aria-live="polite">{result ? <><span className="eyebrow">Couverture du coût complet</span><strong className="v2-large-number">{result.bookingsToCover ?? "—"} <small>réservations</small></strong><p>{result.bookingsToCover === null ? "La contribution est nulle : le coût ne peut pas être couvert dans ce scénario." : "Pour couvrir audit et revalidations avec la contribution après coûts variables."}</p><dl><div><dt>Commission par réservation</dt><dd>{fmt(result.commission)} FCFA</dd></div><div><dt>Contribution disponible par réservation</dt><dd>{fmt(result.contribution)} FCFA</dd></div><div><dt>Coût complet audit + revalidations</dt><dd>{fmt(result.fullCost)} FCFA</dd></div><div><dt>Avance nette de KasAaf</dt><dd>{fmt(result.initialExposure)} FCFA</dd></div><div><dt>Crédit hôte déclenché dans l’année</dt><dd>{fmt(result.credit)} FCFA</dd></div><div><dt>Solde annuel après audit et crédit</dt><dd>{fmt(result.balance)} FCFA</dd></div><div><dt>Ratio de couverture des contrôles</dt><dd>{result.apr === null ? "Non applicable" : result.apr.toFixed(2)}</dd></div></dl></> : <p role="alert">Hypothèses invalides : utilisez des valeurs positives, des pourcentages de 0 à 100 et une participation hôte inférieure ou égale au coût initial.</p>}</div></div><details className="v2-document-details"><summary>Formules et limites du modèle</summary><p>Contribution par réservation = prix par nuit × nuits × taux de commission × part conservée après coûts variables. Réservations nécessaires = arrondi à l’entier supérieur de (audit + revalidations) ÷ contribution.</p><p>Le ratio de couverture = contribution annuelle ÷ coût complet des contrôles. Il ne mesure pas la rentabilité globale. Charges fixes, impôts, financement et trésorerie mensuelle ne sont pas modélisés. Les coûts PSP, acquisition, support et incidents doivent être inclus dans l’hypothèse de coûts variables ou étudiés séparément.</p><p>Dans le modèle hybride, la participation hôte réduit l’avance initiale, mais un crédit ultérieur est une dépense à réintégrer. Il ne faut pas compter deux fois cet avantage. Les taux de ce modèle décrivent le revenu global de plateforme ; ils ne constituent pas les frais voyageur de la simulation de séjour.</p><p>Un bien peu rentable peut conduire à revoir le coût ou le modèle de facturation. La rentabilité n’autorise jamais à prolonger artificiellement un contrôle expiré.</p></details></div>;
}

const hostSteps = ["Justifier l’identité ou la société", "Vérifier le droit de proposer et le mandat", "Rapprocher le bénéficiaire du paiement", "Réaliser l’inspection et les mesures", "Produire les médias propres au logement", "Faire valider la fiche par l’hôte", "Préparer la revalidation"];
export function ProWorkspace({ onOpen }: { onOpen: (item: Listing) => void }) {
  const [city, setCity] = useState("Yaoundé"); const [checks, setChecks] = useState<Record<number, string[]>>({});
  const [selectedId, setSelectedId] = useState(10); const selected = listings.find((x) => x.id === selectedId)!;
  const pool = listings.filter((x) => x.city === city); const checked = checks[selectedId] || [];
  return <section className="section shell v2-page"><span className="eyebrow">KasAaf Pro · espace de démonstration</span><h1>Préparer, documenter, suivre.</h1><p>Un aperçu interactif du futur espace des propriétaires et gestionnaires. Les biens et indicateurs ci-dessous sont fictifs.</p><PrototypeNotice /><div className="v2-actions"><Choice label="Ville du parc exemple" value={city} onChange={(v) => { setCity(v); setSelectedId(listings.find((x) => x.city === v)!.id); }} options={destinations} /></div><Tabs defaultValue="properties" className="v2-tabs"><TabsList aria-label="Rubriques KasAaf Pro"><TabsTrigger value="properties">Mes logements</TabsTrigger><TabsTrigger value="documents">Dossiers & revalidation</TabsTrigger><TabsTrigger value="stays">Séjours & incidents</TabsTrigger><TabsTrigger value="revenues">Revenus & avis</TabsTrigger><TabsTrigger value="economics">Économie du pilote</TabsTrigger></TabsList>
    <TabsContent value="properties"><div className="v2-kpis"><article><span>Exemples dans ce parc</span><strong>{pool.length}</strong></article><article><span>Contrôles réels effectués</span><strong>0</strong></article><article><span>Réservations réelles</span><strong>0</strong></article></div><div className="v2-pro-properties">{pool.map((x) => <article key={x.id}><img src={x.photos[0]} alt={`Illustration fictive ${x.city} ${x.area}`} /><div><span className="v2-state">Candidat · exemple</span><h3>{x.title}</h3><p>{x.area} · {trustId(x.id)}</p><p>Audit, mandat et disponibilité : à documenter.</p><Button variant="outline" asChild><a href={listingPath(x)}>Fiche et dossier de preuves</a></Button></div></article>)}</div></TabsContent>
    <TabsContent value="documents"><div className="v2-property-picker">{pool.map((x) => <Button key={x.id} variant={selectedId === x.id ? "default" : "outline"} onClick={() => setSelectedId(x.id)}>{x.area}</Button>)}</div><h2>Préparation de {selected.area}</h2><p>Cocher une étape sert à tester la checklist ; cela ne valide aucun logement.</p><fieldset className="v2-host-checks"><legend>{checked.length} étapes préparées sur {hostSteps.length} · simulation</legend>{hostSteps.map((step) => <label key={step}><Checkbox checked={checked.includes(step)} onCheckedChange={(value) => setChecks((state) => ({ ...state, [selectedId]: value ? [...checked, step] : checked.filter((x) => x !== step) }))} />{step}</label>)}</fieldset><h3>Revalider selon le besoin</h3><div className="v2-three-columns">{[["À distance", "Documents, déclaration et photos ciblées. Une mise à jour ne remplace pas un contrôle sur place."], ["Contrôle terrain ciblé", "Relevé Internet, eau, énergie ou accès après échéance ou signalement."], ["Nouvel audit complet", "Changement d’exploitant, incident majeur ou autre motif prévu par le protocole."]].map(([title, text]) => <article key={title}><h3>{title}</h3><p>{text}</p></article>)}</div><p className="v2-muted">Aucune pièce n’est téléversée ici. Fréquences, responsables et coûts restent à valider au pilote.</p></TabsContent>
    <TabsContent value="stays"><h2>Calendrier et suivi du séjour</h2><p>Aucun calendrier réel n’est raccordé. Le scénario suivant illustre un suivi ; il ne bloque aucune date.</p><StayTimeline listing={selected} /></TabsContent>
    <TabsContent value="revenues"><div className="v2-three-columns"><article><h2>Revenus</h2><strong>0 {currencyFor(city)}</strong><p>Aucun encaissement ni reversement réel. Les justificatifs PSP apparaîtront après activation contractuelle.</p></article><article><h2>Avis</h2><strong>Aucun séjour réalisé</strong><p>Les futurs avis associeront satisfaction et conformité aux caractéristiques annoncées. Aucune note fictive n’est publiée.</p></article><article><h2>Tarification</h2><strong>À valider</strong><p>Commission de réservation, audit, abonnement Pro et services : pistes distinctes, sans tarif approuvé ni offre souscriptible.</p></article></div></TabsContent><TabsContent value="economics"><EconomicsSimulator /></TabsContent>
    </Tabs></section>;
}

const partnerRoles = [
  { title: "Agent de contrôle", icon: ShieldCheck, text: "Inspection, médias, mesures et revalidation du logement.", proof: "Formation au référentiel, indépendance, protocole de preuves et contrôle qualité." },
  { title: "Conciergerie", icon: House, text: "Arrivée, clés, départ, ménage et petite maintenance.", proof: "Périmètre d’intervention, assurance adaptée, disponibilité et procédure d’incident." },
  { title: "Services séjour", icon: Users, text: "Transfert, chauffeur, ménage, cuisine et prestations locales.", proof: "Autorisations selon l’activité, assurance, tarification et prestataires identifiés." },
  { title: "Expert technique", icon: Building2, text: "Photographie, électricité, plomberie, Internet et maintenance.", proof: "Compétences, qualification selon l’activité et traçabilité des interventions." },
];
export function Partners() {
  const [role, setRole] = useState("Agent de contrôle"); const [city, setCity] = useState("Douala"); const [ready, setReady] = useState(false);
  const chosen = partnerRoles.find((x) => x.title === role)!;
  return <section className="section shell v2-page"><span className="eyebrow">KasAaf Partners · réseau en préparation</span><h1>La confiance se construit aussi sur place.</h1><div className="v2-panel"><h2>Vous représentez un hôtel ?</h2><p>Le formulaire de candidature hôtel est disponible directement ci-dessous. Les autres métiers du réseau disposent de leur checklist plus bas.</p><div className="button-row"><a className="primary-link" href="#candidature-hotel">Remplir le formulaire hôtel</a><a href="/hotels-partenaires">Consulter les conditions du partenariat hôtelier</a></div></div><HotelApplicationForm /><h2>Agents et prestataires de terrain</h2><p>Quatre métiers autour d’un logement documenté et d’un séjour accompagné. Aucune équipe locale ni disponibilité n’est encore annoncée comme active.</p><div className="v2-partner-grid">{partnerRoles.map((r) => <article key={r.title}><r.icon /><h2>{r.title}</h2><p>{r.text}</p><Button variant="outline" onClick={() => { setRole(r.title); setReady(false); document.getElementById("partner-qualification")?.scrollIntoView({ behavior: "smooth" }); }}>Préparer ce profil</Button></article>)}</div><div className="v2-panel" id="partner-qualification"><h2>Comprendre les critères d’admission</h2><PrototypeNotice>Aucune candidature n’est envoyée. Ce formulaire prépare une checklist sans collecter vos coordonnées.</PrototypeNotice><div className="v2-form-grid"><Choice label="Métier envisagé" value={role} onChange={(v) => { setRole(v); setReady(false); }} options={partnerRoles.map((x) => x.title)} /><Choice label="Ville d’intervention envisagée" value={city} onChange={(v) => { setCity(v); setReady(false); }} options={destinations} /></div><Button className="primary-button" onClick={() => setReady(true)}>Voir ma checklist</Button>{ready && <div className="v2-checklist-result" role="status"><h3>{role} · {city}</h3><p>{chosen.proof}</p><p>À réunir : identité ou immatriculation, zone d’intervention, références vérifiables, devis, contrat et engagement de confidentialité.</p><p>Statuts prévus : candidat → validé → actif ; suspension possible après incident. Seul KasAaf pourra approuver un partenaire sur pièces et contrôles.</p></div>}</div><p className="v2-muted">Un agent n’approuvera pas seul ses propres constats. Rémunération de l’inspection et décision de validation devront être séparées pour limiter les conflits d’intérêts.</p></section>;
}

export function HelpCenter() {
  const questions = [
    ["Peut-on réserver aujourd’hui ?", "Non. KasAaf est un prototype de lancement pilote. Le catalogue, les dates, prix et parcours servent à tester le futur service. Aucun paiement n’est possible."],
    ["Que signifie Déclaré, Contrôlé ou Suivi ?", "Déclaré désigne une information encore à confirmer. Contrôlé suppose une preuve datée et attribuée. Suivi suppose une revalidation effective. Une échéance passée ou une modification déclenche le statut À revalider. Les fiches actuelles sont toutes fictives et non contrôlées."],
    ["Les photographies montrent-elles de vrais biens disponibles ?", "Non. Ce sont des illustrations de typologies, sans correspondance attestée avec une offre réelle. Un reportage distinct, autorisé et relié au logement sera requis avant toute publication commerciale."],
    ["Comment fonctionne le budget affiché ?", "Le prix par nuit et les taux de frais du prototype sont des hypothèses. Ménage, taxes, caution, carburant, services et modalités d’annulation devront être chiffrés et présentés avant engagement. XAF et XOF sont identifiés selon la destination."],
    ["Comment annuler ou signaler un incident ?", "Aucun contrat n’est conclu ici. Le futur service devra proposer un canal d’incident, les délais de traitement et les conditions d’annulation avant réservation. Le suivi de démonstration permet seulement de simuler l’effet d’un incident."],
    ["Puis-je envoyer mes pièces d’identité ou payer un acompte ?", "Aucun acompte ni document n’est envoyé. Vous pouvez tester la réservation, une pièce fictive et une capture caméra en mémoire dans le navigateur. Les six contrôles d’identité, le SMS, le paiement et la messagerie sont simulés. Le parcours réel reste fermé."],
    ["Que fait le formulaire de séjour ?", "Il prépare un brouillon téléchargeable. Il ne transmet aucune demande à KasAaf et ne crée aucune réservation. Ne saisissez aucune donnée personnelle dans ce prototype."],
  ];
  return <section className="section shell v2-page"><span className="eyebrow">Centre d’aide</span><h1>Des réponses avant de poursuivre.</h1><div className="v2-faq">{questions.map(([question, answer]) => <details key={question}><summary>{question}</summary><p>{answer}</p></details>)}</div><a className="primary-link" href="/contact">Consulter les futurs canaux d’assistance</a></section>;
}
