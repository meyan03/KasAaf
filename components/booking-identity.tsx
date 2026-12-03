"use client";

import { useEffect, useId, useRef, useState } from "react";
import { BadgeCheck, Camera, Check, FileCheck2, LockKeyhole, RotateCcw, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { BookingCamera } from "./booking-camera";
import { identityChecks, validateIdentityFile } from "@/lib/booking";

import { identityInputsReady } from "@/lib/booking-camera";
import { PhoneHandoff } from "./booking-phone-handoff";

type Side = "front" | "back";
type Status = "prepare" | "processing" | "success" | "failure" | "review";
type FileInfo = { format: "jpeg" | "pdf"; size: number };

export function BookingIdentity({ listingId, accountSignature, alreadyVerified, onVerified, onReview, onContinue, continueLabel = "Continuer vers le paiement" }: { listingId: number; accountSignature: string; alreadyVerified: boolean; onVerified: () => void; onReview: () => void; onContinue: () => void; continueLabel?: string }) {
  const id = useId();
  const [kind, setKind] = useState("passport");
  const [consent, setConsent] = useState(false);
  const [status, setStatus] = useState<Status>(alreadyVerified ? "success" : "prepare");
  const [files, setFiles] = useState<Partial<Record<Side, FileInfo>>>({});
  const documents = useRef<Partial<Record<Side, File>>>({});
  const face = useRef<Blob | null>(null);
  const [phoneFace, setPhoneFace] = useState(false);
  const [faceReady, setFaceReady] = useState(false);
  const [errors, setErrors] = useState<Partial<Record<Side, string>>>({});
  const [busy, setBusy] = useState<Partial<Record<Side, boolean>>>({});
  const [camera, setCamera] = useState<Side | "face" | null>(null);
  const [outcome, setOutcome] = useState("success");
  const [checkIndex, setCheckIndex] = useState(0);
  const [inputKey, setInputKey] = useState(0);
  const generation = useRef({ front: 0, back: 0 });
  const alive = useRef(true);
  const verifiedCallback = useRef(onVerified); verifiedCallback.current = onVerified;
  function erase() {
    documents.current = {}; face.current = null;
    generation.current.front++; generation.current.back++;
    setFiles({}); setFaceReady(false); setPhoneFace(false); setBusy({}); setErrors({}); setCamera(null); setInputKey((n) => n + 1);
  }
  useEffect(() => { alive.current = true; return () => { alive.current = false; documents.current = {}; face.current = null; generation.current.front++; generation.current.back++; }; }, []);
  useEffect(() => {
    if (status !== "processing") return;
    let index = 0;
    const timer = setInterval(() => {
      if (outcome === "failure" && index === 1) { clearInterval(timer); erase(); setStatus("failure"); return; }
      if (index === identityChecks.length - 1) { clearInterval(timer); erase(); setStatus("success"); verifiedCallback.current(); return; }
      index++; setCheckIndex(index);
    }, 750);
    return () => clearInterval(timer);
  }, [status, outcome, accountSignature]);

  async function acceptFile(side: Side, file?: File) {
    const version = ++generation.current[side];
    documents.current[side] = undefined; setFiles((old) => ({ ...old, [side]: undefined })); setErrors((old) => ({ ...old, [side]: "" }));
    if (!file) { setBusy((old) => ({ ...old, [side]: false })); return; }
    setBusy((old) => ({ ...old, [side]: true }));
    try {
      const result = await validateIdentityFile(file);
      if (!alive.current || generation.current[side] !== version) return;
      documents.current[side] = file; setFiles((old) => ({ ...old, [side]: result }));
    } catch (e) { if (alive.current && generation.current[side] === version) setErrors((old) => ({ ...old, [side]: e instanceof Error ? e.message : "Fichier non accepté." })); }
    finally { if (alive.current && generation.current[side] === version) setBusy((old) => ({ ...old, [side]: false })); }
  }
  const ready = identityInputsReady(consent, !!files.front, kind !== "passport", !!files.back, faceReady ? phoneFace ? "phone-demo" : "camera" : null, !!busy.front || !!busy.back);
  function begin() { if (!ready || !documents.current.front || (kind !== "passport" && !documents.current.back) || (!face.current?.size && !phoneFace)) return; setCamera(null); setCheckIndex(0); setStatus("processing"); }
  function review() { erase(); onReview(); setStatus("review"); }
  function retry() { erase(); setCheckIndex(0); setStatus("prepare"); }

  if (status === "success") return <div className="bk-result" role="status"><BadgeCheck className="bk-result-icon" /><span className="bk-badge">Résultat de simulation</span><h2>Votre identité est vérifiée</h2><p>Dans ce scénario uniquement. Aucune pièce n’a été authentifiée et aucune comparaison biométrique n’a été effectuée. Le badge est fictif.</p><p className="bk-muted">Les fichiers et la séquence caméra ont été retirés de la mémoire du formulaire. Le statut simulé reste valable pour ce compte pendant cette visite.</p><Button className="primary-button" onClick={onContinue}>{continueLabel}</Button></div>;
  if (status === "review") return <div className="bk-result" role="status"><FileCheck2 className="bk-result-icon" /><span className="bk-badge">Examen manuel · simulation</span><h2>Demande d’examen préparée</h2><p>Ce test n’envoie aucun document ni demande à l’équipe KasAaf. En service réel, un agent habilité examinerait le dossier. Le paiement reste bloqué tant que l’identité n’est pas validée.</p><Button variant="outline" onClick={retry}><RotateCcw /> Recommencer</Button></div>;
  if (status === "processing" || status === "failure") return <div className="bk-verification"><h2>{status === "failure" ? "La vérification simulée n’a pas abouti" : "Vérification de votre identité"}</h2><p>Les six contrôles ci-dessous sont simulés. Le format des fichiers est contrôlé localement. La capture directe utilise la caméra ; le relais téléphone peut être simulé sans vidéo reçue.</p><ol className="bk-checks">{identityChecks.map((label, i) => <li key={label} className={i < checkIndex ? "done" : i === checkIndex ? status === "failure" ? "failed" : "current" : ""}>{i < checkIndex ? <Check /> : i === checkIndex && status === "failure" ? <X /> : <span>{i + 1}</span>}<div><strong>{label}</strong><small>{i < checkIndex ? "Réussi dans le scénario" : i === checkIndex ? status === "failure" ? "Échec choisi pour le test" : "Contrôle simulé en cours…" : "En attente"}</small></div></li>)}</ol><p role="status" aria-live="polite">{status === "processing" ? `${identityChecks[checkIndex]} : simulation en cours.` : "L’échec est un scénario de test, pas une conclusion sur votre document."}</p>{status === "failure" && <div className="bk-actions"><Button variant="outline" onClick={retry}>Recommencer</Button><Button className="primary-button" onClick={review}>Demander un examen par l’équipe KasAaf</Button></div>}</div>;

  return <div className="bk-identity"><h2>Votre identité, une étape obligatoire</h2><p>Un passeport ou une carte d’identité, puis une courte capture avec la caméra frontale. L’hôte ne verra jamais la pièce ni le visage.</p><div className="bk-local-note"><LockKeyhole /><div><strong>Démonstration locale, sans envoi</strong><p>Utilisez une pièce de test sans données réelles. Les fichiers restent en mémoire dans cette page, sans stockage navigateur ni serveur. Ils sont effacés du formulaire après le résultat ou à sa fermeture.</p></div></div><label className="bk-consent"><input type="checkbox" checked={consent} onChange={(e) => { setConsent(e.target.checked); if (!e.target.checked) erase(); }} />Je souhaite tester ce parcours et comprends que les contrôles d’identité sont simulés.</label>
    <label className="bk-field" htmlFor={`${id}-kind`}><span>Type de pièce</span><select id={`${id}-kind`} value={kind} disabled={!consent} onChange={(e) => { erase(); setKind(e.target.value); }}><option value="passport">Passeport · page photo</option><option value="id">Carte d’identité · recto et verso</option></select></label>
    <div className="bk-document-grid">{(["front", ...(kind === "id" ? ["back"] : [])] as Side[]).map((side) => <section className="bk-document" key={side}><h3>{kind === "passport" ? "Page photo du passeport" : side === "front" ? "Recto de la carte" : "Verso de la carte"}</h3><label htmlFor={`${id}-${side}`}>Choisir un JPG ou un PDF · 10 Mo maximum</label><input key={`${side}-${inputKey}`} id={`${id}-${side}`} type="file" accept=".jpg,.jpeg,.pdf,image/jpeg,application/pdf" disabled={!consent} onChange={(e) => void acceptFile(side, e.target.files?.[0])} aria-describedby={`${id}-${side}-result`} /><div id={`${id}-${side}-result`} role="status">{busy[side] ? <p>Lecture du format réel…</p> : files[side] ? <p className="bk-file-ok"><Check /> {files[side]!.format === "jpeg" ? "JPG décodable" : "PDF lisible"} · {(files[side]!.size / 1024 / 1024).toFixed(2)} Mo</p> : <p className="bk-muted">Pièce requise</p>}</div>{errors[side] && <p role="alert" className="bk-error">{errors[side]}</p>}<Button variant="outline" disabled={!consent || !!camera} onClick={() => setCamera(side)}><Camera /> Prendre une photo maintenant</Button></section>)}</div>
    <section className="bk-face-choice"><h3>Votre visage en direct</h3><p>Une séquence de 3 secondes avec la caméra frontale. Aucun import depuis la galerie.</p>{faceReady && <p className="bk-file-ok"><Check /> {phoneFace ? "Capturé sur téléphone · simulation, aucune vidéo reçue" : "Séquence caméra capturée localement · aucune analyse biométrique."}</p>}<Button variant="outline" disabled={!consent || !!camera} onClick={() => { face.current = null; setPhoneFace(false); setFaceReady(false); setCamera("face"); }}><Camera /> {faceReady ? "Reprendre la capture" : "Ouvrir la caméra frontale"}</Button></section>
    {camera && <BookingCamera fallback={consent ? <PhoneHandoff listingId={listingId} onCapture={() => { face.current = null; setPhoneFace(true); setFaceReady(true); setCamera(null); }} /> : undefined} key={camera} mode={camera === "face" ? "face" : "document"} onClose={() => setCamera(null)} onCapture={(blob) => { const target = camera; setCamera(null); if (target === "face") { face.current = blob; setFaceReady(true); } else if (target) void acceptFile(target, new File([blob], `capture-${target}.jpg`, { type: "image/jpeg" })); }} />}
    <details className="bk-test-options"><summary>Options de démonstration</summary><label className="bk-field" htmlFor={`${id}-outcome`}><span>Résultat à tester après les six contrôles</span><select id={`${id}-outcome`} value={outcome} onChange={(e) => setOutcome(e.target.value)}><option value="success">Parcours réussi</option><option value="failure">Échec au contrôle d’authenticité</option></select></label><p>Ce choix illustre les écrans ; il ne dit rien de la validité réelle de la pièce.</p></details>
    <div className="bk-actions"><Button className="primary-button" disabled={!ready || !!camera} onClick={begin}>Lancer les contrôles simulés</Button><Button variant="outline" onClick={review}>Demander un examen par l’équipe KasAaf</Button></div><p className="bk-muted">La demande d’examen est elle aussi simulée et ne permet pas de contourner l’étape d’identité.</p>
  </div>;
}
