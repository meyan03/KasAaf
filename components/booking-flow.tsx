"use client";

import { useEffect, useId, useRef, useState, type Dispatch, type SetStateAction } from "react";
import { ArrowLeft, ArrowRight, BadgeCheck, CalendarDays, Check, CreditCard, LockKeyhole, MessageCircle, ShieldCheck, Smartphone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { IncludedAttentions, ConciergeRequest, NeighborhoodGuide } from "./concierge";
import { emptyConcierge } from "@/lib/concierge";
import { BookingIdentity } from "./booking-identity";
import { accountConfirmed, accountKey, hostProjection, identityConfirmed, localToday, mayPay, newBookingSession, validAccount, validStay, type Account, type BookingSession } from "@/lib/booking";
import { currencyFor, estimateStay, formatAmount, stayNights } from "@/lib/prototype";
import { listingPath } from "@/lib/routes";
import type { Listing } from "@/lib/listings";

import { phoneCountries, testProfiles, splitPhone, formatPhone, phoneError, hostDemoPhone } from "@/lib/booking-phone";
import { PhoneCapturePage, isPhoneCaptureLink } from "./booking-phone-handoff";

type SessionProps = { session: BookingSession; setSession: Dispatch<SetStateAction<BookingSession>> };
type Navigate = (destination: "results" | "reservations" | "identity") => void;
const steps = ["Réserver", "Compte", "Identité", "Paiement", "Confirmation"];
const methods = [["card", "Carte bancaire"], ["orange", "Orange Money"], ["mtn", "MTN Mobile Money"], ["wave", "Wave"], ["airtel", "Airtel Money"]];

export function useBookingSession() {
  const [session, setSession] = useState<BookingSession>(newBookingSession);
  useEffect(() => { const clear = () => setSession(newBookingSession()); window.addEventListener("pagehide", clear); return () => window.removeEventListener("pagehide", clear); }, []);
  return { session, setSession };
}
function SimulationNotice() { return <div className="bk-simulation"><ShieldCheck /><p><strong>Simulation · réservations non ouvertes</strong><span>Aucun SMS envoyé, aucune réservation ni opération financière. Utilisez des informations fictives. Vos saisies restent dans cette page.</span></p></div>; }

function AccountStep({ session, setSession, onContinue }: SessionProps & { onContinue: () => void }) {
  const id = useId();
  const [challenge, setChallenge] = useState<{ code: string; for: string; expires: number } | null>(null);
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [attempts, setAttempts] = useState(0);
  const account = session.account;
  const phone = splitPhone(account.phone);
  const country = phoneCountries.find(c => c.code === phone.code)!;
  function change(next: Account) { setSession((s) => ({ ...s, account: next, smsFor: null, identityFor: null, reviewRequested: false, reservation: null })); setChallenge(null); setCode(""); setError(""); }
  function sendCode() {
    if (!validAccount(account)) { setError("Renseignez le prénom, le nom, le courriel et un numéro valide pour le pays sélectionné."); return; }
    const random = crypto.getRandomValues(new Uint32Array(1))[0];
    setChallenge({ code: String(100000 + random % 900000), for: accountKey(account), expires: Date.now() + 300000 }); setCode(""); setAttempts(0); setError("");
  }
  function confirm(event: React.FormEvent) {
    event.preventDefault();
    if (accountConfirmed(session)) { onContinue(); return; }
    if (!challenge || challenge.for !== accountKey(account) || !validAccount(account)) { setError("Générez d’abord un code de simulation pour ce compte."); return; }
    if (Date.now() >= challenge.expires) { setError("Ce code a expiré. Générez un nouveau code simulé."); setChallenge(null); return; }
    if (attempts >= 5) { setError("Cinq essais ont été effectués. Générez un nouveau code."); return; }
    if (code !== challenge.code) { setAttempts((n) => n + 1); setError("Le code ne correspond pas. Recopiez les six chiffres affichés."); return; }
    setSession((s) => ({ ...s, smsFor: accountKey(account) })); setError(""); onContinue();
  }
  return <form className="bk-account" onSubmit={confirm}><h2>Créer votre compte voyageur</h2><p>Ces coordonnées serviront au suivi de votre séjour. Ici, elles ne sont ni transmises ni enregistrées.</p><div className="bk-actions">{testProfiles.map((profile, index) => <Button key={profile.phone} type="button" variant="outline" onClick={() => change(profile)}>Profil test {phoneCountries[index].name}</Button>)}</div><p className="bk-muted">Numéros de test, aucun SMS n'est envoyé.</p><div className="bk-grid">
    {([["firstName", "Prénom", "text"], ["lastName", "Nom", "text"], ["email", "Courriel", "email"]] as const).map(([field, label, type]) => <label className="bk-field" htmlFor={`${id}-${field}`} key={field}><span>{label}</span><Input id={`${id}-${field}`} type={type} autoComplete="off" required maxLength={field === "email" ? 254 : 80} value={account[field]} onChange={(e) => change({ ...account, [field]: e.target.value })} /></label>)}
    <label className="bk-field" htmlFor={`${id}-country`}><span>Pays du téléphone</span><select id={`${id}-country`} value={phone.code} onChange={e => change({ ...account, phone: e.target.value })}>{phoneCountries.map(c => <option key={c.code} value={c.code}>{c.name} {c.code}</option>)}</select></label><label className="bk-field" htmlFor={`${id}-phone`}><span>Numéro de téléphone</span><Input id={`${id}-phone`} type="tel" inputMode="tel" required autoComplete="off" value={phone.number} placeholder={country.placeholder} maxLength={20} aria-invalid={!!phoneError(account.phone)} aria-describedby={`${id}-phone-error`} onChange={e => change({ ...account, phone: formatPhone(phone.code, e.target.value) })} /><span id={`${id}-phone-error`} className="bk-error" role="status">{phone.number && phoneError(account.phone)}</span></label></div>{accountConfirmed(session) ? <p className="bk-file-ok"><Check /> Compte confirmé par code simulé.</p> : <><Button type="button" variant="outline" onClick={sendCode} disabled={!validAccount(account)}><Smartphone /> {challenge ? "Générer un nouveau code" : "Recevoir le code SMS simulé"}</Button>{challenge && <div className="bk-sms"><p role="status">Aucun SMS n’a été envoyé. Code de démonstration : <strong>{challenge.code}</strong> · valable 5 minutes.</p><label className="bk-field" htmlFor={`${id}-sms`}><span>Code à six chiffres</span><Input id={`${id}-sms`} inputMode="numeric" autoComplete="off" pattern="[0-9]{6}" minLength={6} maxLength={6} value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))} required /></label></div>}</>}
    {error && <p className="bk-error" role="alert">{error}</p>}<Button className="primary-button" type="submit" disabled={!accountConfirmed(session) && (!challenge || code.length !== 6 || attempts >= 5)}>Confirmer le compte et continuer <ArrowRight /></Button><p className="bk-muted">Toute modification de ces informations annule les validations simulées précédentes.</p>
  </form>;
}

export function HostReservationPreview({ profile }: { profile: ReturnType<typeof hostProjection> }) {
  return <section className="bk-host-preview"><span className="eyebrow">Aperçu côté hôte · simulation</span><h3>Ce que l’hôte peut voir</h3>{profile ? <><p className="bk-host-name">{profile.firstName} {profile.lastInitial}</p><span className="bk-badge"><BadgeCheck /> {profile.badge} · simulation</span>{profile.contacts ? <dl className="bk-contact-list"><div><dt>Téléphone du voyageur</dt><dd>{profile.contacts.phone}</dd></div><div><dt>Courriel du voyageur</dt><dd>{profile.contacts.email}</dd></div></dl> : <p><LockKeyhole size={16} /> Téléphone et courriel masqués jusqu’à confirmation de la réservation.</p>}</> : <p>Aucun voyageur vérifié dans cette simulation.</p>}<p className="bk-muted">Le prénom, l’initiale du nom et le badge suffisent pour présenter l’identité. Ni la pièce ni la capture du visage ne sont accessibles à l’hôte.</p></section>;
}

function Confirmation({ session, setSession, listing }: SessionProps & { listing: Listing }) {
  const reservation = session.reservation;
  const [message, setMessage] = useState("");
  const messages = reservation?.messages || [];
  if (!reservation || reservation.listingId !== listing.id || !identityConfirmed(session)) return <p>Aucune réservation confirmée dans cette simulation.</p>;
  return <div className="bk-confirmation"><span className="bk-badge">Confirmation de démonstration</span><h2>Votre séjour est confirmé dans la simulation</h2><p>Aucune disponibilité n’a été bloquée et aucun contrat n’a été conclu.</p><div className="bk-receipt"><strong>{listing.title}</strong><p>{reservation.arrival.split("-").reverse().join("/")} → {reservation.departure.split("-").reverse().join("/")} · {reservation.guests} voyageurs</p><p>{formatAmount(reservation.total)} {currencyFor(listing.city)} · {reservation.id}</p><span><ShieldCheck /> {reservation.arrived ? "Versement à l’hôte simulé après votre confirmation d’arrivée" : "Fonds séquestrés dans le scénario · aucun argent encaissé"}</span></div>
    {!reservation.arrived && <Button variant="outline" onClick={() => setSession((s) => s.reservation && identityConfirmed(s) ? { ...s, reservation: { ...s.reservation, arrived: true } } : s)}>Confirmer mon arrivée · simulation</Button>}
    <div className="bk-safety"><ShieldCheck /><strong>Ne payez jamais en dehors de KasAaf</strong></div>
    <section className="bk-contact-card"><h3>Coordonnées débloquées après confirmation</h3><p>Les contacts de l’hôte ci-dessous sont des numéros fictifs à ne pas contacter. Aucun contact réel n’est communiqué par ce prototype.</p><dl className="bk-contact-list"><div><dt>Hôte</dt><dd>Hôte de démonstration</dd></div><div><dt>Téléphone de l’hôte</dt><dd>{hostDemoPhone(listing.city)} · fictif</dd></div><div><dt>Courriel de l’hôte</dt><dd>hote@example.invalid</dd></div></dl></section>
    <NeighborhoodGuide session={session} listingId={listing.id} city={listing.city} />
    <ConciergeRequest value={session.concierge || {...emptyConcierge(), city:listing.city}} onChange={value => setSession(s => ({...s, concierge:value}))} context={`${listing.title} · ${listing.city}`} />
    <HostReservationPreview profile={hostProjection(session)} />
    <section className="bk-messaging"><h3><MessageCircle /> Messagerie du séjour</h3><p>Messages locaux de démonstration : rien n’est envoyé à un hôte ou à l’équipe.</p><ul className="bk-messages" aria-live="polite">{messages.length ? messages.map((text, i) => <li key={i}><span>Vous · message simulé</span><p>{text}</p></li>) : <li>Aucun message dans cette simulation.</li>}</ul><form onSubmit={(e) => { e.preventDefault(); if (!message.trim() || messages.length >= 30) return; setSession((s) => s.reservation?.id === reservation.id && identityConfirmed(s) ? { ...s, reservation: { ...s.reservation, messages: [...s.reservation.messages, message.trim()].slice(0, 30) } } : s); setMessage(""); }}><label className="bk-field"><span>Votre message de test</span><textarea rows={3} maxLength={1000} value={message} onChange={(e) => setMessage(e.target.value)} placeholder="Exemple : notre arrivée est prévue à 18 h." /></label><Button className="primary-button" disabled={!message.trim() || messages.length >= 30}>Simuler l’envoi</Button></form></section>
  </div>;
}

export function TravelerSpace({ session, setSession, listing, onNavigate }: SessionProps & { listing: Listing; onNavigate: Navigate }) {
  return <section className="section shell bk-page"><span className="eyebrow">Votre espace voyageur</span><h1>Préparer votre séjour en confiance.</h1><SimulationNotice /><div className="bk-traveler-identity"><BadgeCheck /><div><h2>{identityConfirmed(session) ? "Identité vérifiée · simulation" : "Prenez une longueur d’avance."}</h2><p>{identityConfirmed(session) ? "Votre statut fictif reste disponible pendant cette visite. Recharger ou fermer la page réinitialise le parcours." : "Découvrez la vérification d’identité avant de choisir un logement. Elle sera obligatoire pour toute réservation."}</p></div><Button className="primary-button" onClick={() => onNavigate("identity")}>{identityConfirmed(session) ? "Voir ma vérification simulée" : "Vérifier mon identité dès maintenant"}</Button></div>{session.reservation ? <Confirmation session={session} setSession={setSession} listing={listing} /> : <div className="bk-empty"><CalendarDays /><h2>Aucun séjour confirmé</h2><p>Une réservation de démonstration apparaîtra ici à l’issue des cinq étapes.</p><Button variant="outline" onClick={() => onNavigate("results")}>Choisir un logement</Button></div>}</section>;
}

export function BookingFlow({ session, setSession, listing, arrival, departure, guests, onArrival, onDeparture, onGuests, onNavigate, identityOnly = false }: SessionProps & { listing: Listing; arrival: string; departure: string; guests: string; onArrival: (s: string) => void; onDeparture: (s: string) => void; onGuests: (s: string) => void; onNavigate: Navigate; identityOnly?: boolean }) {
  const [step, setStep] = useState(identityOnly ? accountConfirmed(session) ? 3 : 2 : 1);
  const [phoneCapture, setPhoneCapture] = useState(false);
  useEffect(() => { setPhoneCapture(isPhoneCaptureLink(window.location.search)); }, []);
  const [payment, setPayment] = useState("card");
  const [agreement, setAgreement] = useState(false);
  const heading = useRef<HTMLDivElement>(null);
  const id = useId();
  const nights = stayNights(arrival, departure);
  const cost = estimateStay(listing.price, nights);
  const stayOK = validStay(arrival, departure, Number(guests), listing.guests);
  const canPay = mayPay(session, arrival, departure, Number(guests), listing.guests);
  // Aucun état de validation dans les adresses ; chaque transition est contrôlée.
  const effectiveStep = step >= 3 && !accountConfirmed(session) ? 2 : step >= 4 && !identityConfirmed(session) ? 3 : !identityOnly && step >= 2 && !stayOK ? 1 : step;
  useEffect(() => { heading.current?.focus({ preventScroll: true }); }, [effectiveStep]);
  function confirmPayment() {
    if (!canPay || !agreement) return;
    setSession((s) => mayPay(s, arrival, departure, Number(guests), listing.guests) ? { ...s, reservation: { id: `DEMO-${crypto.randomUUID().slice(0, 8).toUpperCase()}`, listingId: listing.id, arrival, departure, guests: Number(guests), total: cost.total, payment, arrived: false, messages: [] } } : s);
    setStep(5);
  }
  if (phoneCapture) return <PhoneCapturePage />;
  return <section className="section shell bk-page"><a className="back-link" href={identityOnly ? "/mes-simulations" : listingPath(listing)}><ArrowLeft /> {identityOnly ? "Espace voyageur" : "Retour au logement"}</a><span className="eyebrow">{identityOnly ? "Identité en avant-première" : `${listing.area} · ${listing.city}`}</span><h1>{identityOnly ? "Votre identité, en toute discrétion." : "Votre prochain séjour commence ici."}</h1><SimulationNotice />
    <ol className="bk-stepper" aria-label="Les cinq étapes de réservation">{steps.map((label, i) => <li key={label} className={identityOnly && i === 0 ? "deferred" : i + 1 === effectiveStep ? "active" : i + 1 < effectiveStep ? "done" : ""} aria-current={i + 1 === effectiveStep ? "step" : undefined}><span>{i + 1 < effectiveStep && !(identityOnly && i === 0) ? <Check /> : i + 1}</span><strong>{label}</strong></li>)}</ol>{identityOnly && <p className="bk-muted">Vous testez l’identité en avance : le choix du séjour, le paiement et la confirmation viendront après.</p>}
    <div className={`bk-layout ${identityOnly ? "bk-identity-only" : ""}`}><div className="bk-panel" ref={heading} tabIndex={-1}>
      {effectiveStep === 1 && <form onSubmit={(e) => { e.preventDefault(); if (stayOK) setStep(2); }}><h2>Réserver votre séjour</h2><p>Précisez vos dates et le nombre de personnes. Les disponibilités et tarifs restent des exemples.</p><div className="bk-grid"><label className="bk-field" htmlFor={`${id}-arrival`}><span>Arrivée</span><Input id={`${id}-arrival`} type="date" required min={localToday()} value={arrival} onChange={(e) => onArrival(e.target.value)} /></label><label className="bk-field" htmlFor={`${id}-departure`}><span>Départ</span><Input id={`${id}-departure`} type="date" required min={arrival || localToday()} value={departure} onChange={(e) => onDeparture(e.target.value)} /></label></div><label className="bk-field" htmlFor={`${id}-guests`}><span>Nombre de voyageurs · maximum {listing.guests}</span><select id={`${id}-guests`} value={guests} onChange={(e) => onGuests(e.target.value)} required>{Number(guests) > listing.guests && <option value={guests}>Capacité dépassée : {guests}</option>}{Array.from({ length: listing.guests }, (_, n) => n + 1).map((n) => <option key={n} value={n}>{n} voyageur{n > 1 ? "s" : ""}</option>)}</select></label>{!stayOK && <p className="bk-error" role="alert">Choisissez une arrivée à partir d’aujourd’hui, un départ ultérieur et un nombre de voyageurs adapté.</p>}<Button className="primary-button" disabled={!stayOK}>Continuer vers le compte <ArrowRight /></Button></form>}
      {effectiveStep === 1 && <><IncludedAttentions /><ConciergeRequest value={session.concierge || {...emptyConcierge(),city:listing.city,date:arrival,people:guests}} onChange={value => setSession(s => ({...s,concierge:value}))} context={`${listing.title} · ${listing.city}`} /><NeighborhoodGuide session={session} listingId={listing.id} city={listing.city} /></>}
      {effectiveStep === 2 && <AccountStep session={session} setSession={setSession} onContinue={() => setStep(3)} />}
      {effectiveStep === 3 && <BookingIdentity listingId={listing.id} key={accountKey(session.account)} accountSignature={accountKey(session.account)} alreadyVerified={identityConfirmed(session)} onVerified={() => setSession((s) => accountConfirmed(s) ? { ...s, identityFor: accountKey(s.account), reviewRequested: false } : s)} onReview={() => setSession((s) => ({ ...s, identityFor: null, reviewRequested: true }))} onContinue={() => { if (identityConfirmed(session)) identityOnly ? onNavigate("results") : setStep(4); }} continueLabel={identityOnly ? "Choisir un logement" : "Continuer vers le paiement"} />}
      {effectiveStep === 4 && <div><h2>Votre paiement, protégé jusqu’à l’arrivée</h2><p>Les services de conciergerie demandés restent sur devis séparé, sans ajout à ce total et sans engagement. Les attentions incluses ne sont pas encore activées sur ces exemples.</p><p><span className="bk-badge"><BadgeCheck /> Identité vérifiée · simulation</span></p><p>Le scénario prévoit un séquestre géré par un prestataire de paiement habilité, puis un versement à l’hôte après votre confirmation d’arrivée. Aucun prestataire ni séquestre réel n’est activé ici.</p><fieldset className="bk-methods"><legend>Moyen de paiement à tester</legend>{methods.map(([value, label]) => <label key={value} className={value === payment ? "selected" : ""}><input type="radio" name={`${id}-payment`} value={value} checked={payment === value} onChange={() => setPayment(value)} />{value === "card" ? <CreditCard /> : <Smartphone />}<span>{label}<small>Simulation · disponibilité future selon le pays</small></span></label>)}</fieldset><div className="bk-escrow"><ol><li>Paiement du voyageur</li><li>Fonds conservés par le prestataire</li><li>Arrivée confirmée par le voyageur</li><li>Versement à l’hôte</li></ol><p>Ce mécanisme est illustré, sans débit, conservation ni transfert d’argent. Ménage, taxes, caution et services supplémentaires restent à chiffrer.</p></div><HostReservationPreview profile={hostProjection({ ...session, reservation: null })} /><div className="bk-safety"><ShieldCheck /><strong>Ne payez jamais en dehors de KasAaf</strong></div><label className="bk-consent"><input type="checkbox" checked={agreement} onChange={(e) => setAgreement(e.target.checked)} />Je comprends qu’il s’agit d’un test sans paiement ni réservation réelle.</label><Button className="primary-button" disabled={!canPay || !agreement} onClick={confirmPayment}>Simuler le paiement et confirmer · {formatAmount(cost.total)} {currencyFor(listing.city)}</Button></div>}
      {effectiveStep === 5 && <><Confirmation session={session} setSession={setSession} listing={listing} /><Button className="primary-button" onClick={() => onNavigate("reservations")}>Retrouver mon espace voyageur</Button></>}
      {effectiveStep > (identityOnly ? 2 : 1) && effectiveStep < 5 && <Button className="bk-back-step" variant="ghost" onClick={() => setStep(effectiveStep - 1)}><ArrowLeft /> Étape précédente</Button>}
    </div>{!identityOnly && <aside className="bk-summary"><img src={listing.photos[0]} alt="Illustration de ce logement de démonstration" /><span className="eyebrow">Votre séjour · exemple</span><h2>{listing.title}</h2><p>{listing.area}, {listing.city}</p><dl><div><dt>{nights} nuits × {formatAmount(listing.price)}</dt><dd>{formatAmount(cost.accommodation)} {currencyFor(listing.city)}</dd></div><div><dt>Service indicatif · 8 %</dt><dd>{formatAmount(cost.service)}</dd></div><div><dt>Paiement indicatif · 2 %</dt><dd>{formatAmount(cost.processing)}</dd></div><div className="bk-total"><dt>Total simulé hors suppléments</dt><dd>{formatAmount(cost.total)} {currencyFor(listing.city)}</dd></div></dl><p className="bk-muted">Aucun devis contractuel. Aucun logement réellement réservable pendant le pilote.</p><p><LockKeyhole size={17} /> L’identité doit être validée avant l’accès au paiement.</p></aside>}</div>
  </section>;
}
