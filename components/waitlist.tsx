"use client";
import { useId, useRef, useState } from "react";
import { ArrowRight, Download, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import type { ContactConfig } from "@/lib/contact-config";

function WaitlistCard({ segment, config }: { segment: "voyageur" | "hote"; config: ContactConfig }) {
  const prefix = useId();
  const [email, setEmail] = useState(""); const [city, setCity] = useState("Douala"); const [propertyType, setPropertyType] = useState("Villa");
  const [consent, setConsent] = useState(false); const [website, setWebsite] = useState("");
  const [busy, setBusy] = useState(false); const [message, setMessage] = useState(""); const [saved, setSaved] = useState(false);
  const receipt = useRef<{ id: string; key: string } | null>(null);
  const submit = async (event: React.FormEvent) => {
    event.preventDefault(); if (!config.enabled || busy || !consent || saved) return;
    setBusy(true); setMessage("");
    if (!receipt.current) receipt.current = { id: crypto.randomUUID(), key: Array.from(crypto.getRandomValues(new Uint8Array(32))).map((b) => b.toString(16).padStart(2, "0")).join("") };
    try {
      const response = await fetch("/api/waitlist", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...receipt.current, segment, email, city, propertyType, consent, website }) });
      const result = await response.json();
      if (!response.ok || !result.saved) throw new Error(result.error || "L’inscription n’a pas pu être confirmée.");
      setSaved(true); setMessage("Votre intérêt a été enregistré. Aucun e-mail automatique n’est envoyé et aucune réservation n’est créée.");
    } catch (error) { setMessage(error instanceof Error ? error.message : "Service indisponible. Veuillez réessayer."); }
    finally { setBusy(false); }
  };
  const download = () => {
    if (!receipt.current) return;
    const text = `KasAaf — inscription à la liste d’attente\nProfil : ${segment}\nVille : ${city}\nAucune réservation ni disponibilité garantie.\n\nCode privé de retrait :\n${receipt.current.id}.${receipt.current.key}\n\nUtilisez ce code sur la page Contact, rubrique Retirer mon inscription.\nNe le partagez pas : il permet de supprimer cette inscription.\nContact vie privée : ${config.privacyEmail}`;
    const url = URL.createObjectURL(new Blob([text], { type: "text/plain;charset=utf-8" }));
    const link = document.createElement("a"); link.href = url; link.download = "KasAaf-code-retrait.txt"; link.click(); setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  return <article className="waitlist-card" id={segment === "voyageur" ? "voyageurs" : "hotes"}>
    <span className="eyebrow">{segment === "voyageur" ? "Voyageurs & diaspora" : "Propriétaires & gestionnaires"}</span>
    <h2>{segment === "voyageur" ? "Préparer vos prochains séjours." : "Préparer l’entrée de votre bien."}</h2>
    <p>{segment === "voyageur" ? "Signalez votre destination d’intérêt pour les premières ouvertures du pilote." : "Signalez une villa, un appartement ou une résidence pour le futur programme d’admission. L’inscription ne vaut pas validation du bien."}</p>
    {!config.enabled && <p className="waitlist-status">Ouverture en préparation. Les coordonnées du responsable doivent être confirmées avant l’activation des inscriptions.</p>}
    <form onSubmit={submit}><fieldset disabled={!config.enabled || busy || saved}>
      <legend className="sr-only">{segment === "voyageur" ? "Liste d’attente voyageurs" : "Liste d’attente hôtes"}</legend>
      <label htmlFor={`${prefix}-email`}>Adresse e-mail<Input id={`${prefix}-email`} type="email" name="email" autoComplete="email" required maxLength={254} value={email} onChange={(e) => setEmail(e.target.value)} /></label>
      <label htmlFor={`${prefix}-city`}><span id={`${prefix}-city-label`}>{segment === "voyageur" ? "Destination d’intérêt" : "Ville du bien"}</span><Select disabled={!config.enabled || busy || saved} value={city} onValueChange={setCity}><SelectTrigger id={`${prefix}-city`} aria-labelledby={`${prefix}-city-label`}><SelectValue /></SelectTrigger><SelectContent>{["Douala","Yaoundé","Libreville","Abidjan","Dakar"].map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent></Select></label>
      {segment === "hote" && <label htmlFor={`${prefix}-type`}><span id={`${prefix}-type-label`}>Type de bien</span><Select disabled={!config.enabled || busy || saved} value={propertyType} onValueChange={setPropertyType}><SelectTrigger id={`${prefix}-type`} aria-labelledby={`${prefix}-type-label`}><SelectValue /></SelectTrigger><SelectContent>{["Villa","Appartement","Résidence","Autre"].map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}</SelectContent></Select></label>}
      <label className="waitlist-honeypot" aria-hidden="true">Site web<Input name="website" tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} /></label>
      <label className="waitlist-consent"><Checkbox disabled={!config.enabled || busy || saved} checked={consent} onCheckedChange={(v) => setConsent(v === true)} /><span>J’accepte que KasAaf utilise ces informations pour suivre mon intérêt et me contacter au sujet du lancement pilote. Je peux retirer cet accord à tout moment.</span></label>
      <Button className="primary-button" type="submit" disabled={!config.enabled || busy || !consent || saved}>{busy ? "Enregistrement…" : config.enabled ? "Rejoindre cette liste" : "Inscriptions bientôt ouvertes"}<ArrowRight /></Button>
    </fieldset><p className="waitlist-privacy">Aucun paiement ni pièce d’identité. <a href="/confidentialite#liste-attente">Utilisation de vos données</a>.</p></form>
    {message && <p role={saved ? "status" : "alert"} className={saved ? "waitlist-success" : "v2-error"}>{message}</p>}
    {saved && receipt.current && <div className="waitlist-receipt"><p>Conservez votre code privé pour retirer cette inscription, même depuis un autre appareil.</p><Button variant="outline" onClick={download}><Download /> Conserver mon code de retrait</Button><details><summary>Afficher mon code privé</summary><code>{receipt.current.id}.{receipt.current.key}</code></details></div>}
  </article>;
}
export function Waitlists({ config }: { config: ContactConfig }) {
  return <><div className="waitlist-grid"><WaitlistCard segment="voyageur" config={config} /><WaitlistCard segment="hote" config={config} /></div><section className="waitlist-whatsapp" aria-labelledby="whatsapp-heading"><MessageCircle /><div><h2 id="whatsapp-heading">Échanger avec KasAaf</h2>{config.whatsappUrl ? <><p>Vous allez ouvrir WhatsApp. Ne transmettez ni document d’identité ni donnée bancaire par ce canal.</p><a className="primary-link" href={config.whatsappUrl} target="_blank" rel="noopener noreferrer">Contacter KasAaf sur WhatsApp</a></> : <p>Le numéro professionnel KasAaf sera publié ici dès sa confirmation. Aucun contact WhatsApp n’est actuellement disponible.</p>}</div></section>{config.enabled && <p className="waitlist-privacy">Responsable : {config.controller}. Contact pour vos données : <a href={`mailto:${config.privacyEmail}`}>{config.privacyEmail}</a>. L’inscription est une déclaration d’intérêt, sans place réservée ni certification.</p>}<WithdrawalForm /></>;
}
function WithdrawalForm() {
  const [code, setCode] = useState(""); const [message, setMessage] = useState(""); const [busy, setBusy] = useState(false);
  return <details className="v2-document-details" id="retrait"><summary>Retirer mon inscription avec mon code privé</summary><p>Le code est remis lors de l’inscription. Il n’est pas inclus dans une adresse de page et ne doit pas être partagé.</p><form onSubmit={async (event) => {
    event.preventDefault(); if (busy) return; setBusy(true); setMessage(""); const [id, key] = code.trim().split(".");
    try { const response = await fetch("/api/waitlist", { method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id, key }) }); const result = await response.json(); if (!response.ok) throw new Error(result.error || "Retrait indisponible."); setMessage("Si ce code correspondait à une inscription, celle-ci a été supprimée. Aucun autre dossier n’a été modifié."); setCode(""); } catch (error) { setMessage(error instanceof Error ? error.message : "Retrait indisponible."); } finally { setBusy(false); }
  }}><label htmlFor="withdrawal-code">Code privé de retrait<Input id="withdrawal-code" value={code} onChange={(e) => setCode(e.target.value)} required autoComplete="off" maxLength={101} /></label><Button variant="outline" type="submit" disabled={busy || !code.trim()}>{busy ? "Traitement…" : "Retirer cette inscription"}</Button></form>{message && <p role="status">{message}</p>}</details>;
}
