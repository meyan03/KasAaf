"use client";
import { useEffect, useState } from "react";
import qrcode from "qrcode-generator";
import { Button } from "@/components/ui/button";
import { BookingCamera } from "./booking-camera";

export function isPhoneCaptureLink(search: string) {
  const query = new URLSearchParams(search);
  return query.get('etape') === 'identite' && /^DEMO-[A-F0-9]{16}$/.test(query.get('session') || '');
}
export function PhoneHandoff({ listingId, onCapture }: { listingId: number; onCapture: () => void }) {
  const [link, setLink] = useState('');
  const [qr, setQr] = useState('');
  const [notice, setNotice] = useState('');
  useEffect(() => {
    const token = `DEMO-${Array.from(crypto.getRandomValues(new Uint8Array(8)), n => n.toString(16).padStart(2, '0')).join('').toUpperCase()}`;
    const url = new URL('/simulation-reservation', window.location.origin);
    url.search = new URLSearchParams({ bien: String(listingId), etape: 'identite', session: token }).toString();
    setLink(url.href);
    const code = qrcode(0, 'M'); code.addData(url.href); code.make(); setQr(code.createDataURL(5, 20));
  }, [listingId]);
  return <section className="bk-phone-handoff"><h3>Pas de caméra sur cet appareil ?</h3><p>Scannez ce code avec votre téléphone pour filmer votre visage avec sa caméra frontale. Cette page se mettra à jour automatiquement.</p><p><strong>Fonctionnement prévu en service réel.</strong> Dans cette simulation, aucun échange entre appareils n’est effectué : utilisez le bouton de démonstration ci-dessous pour mettre à jour cet écran.</p>{qr && <img className="bk-qr" src={qr} alt="QR code du lien de capture mobile de démonstration" />}<div className="bk-actions"><Button variant="outline" onClick={() => setNotice('Lien de démonstration prêt, aucun envoi réel')}>Recevoir le lien par SMS</Button><Button variant="outline" onClick={() => setNotice('Lien de démonstration prêt, aucun envoi réel')}>Recevoir le lien par courriel</Button></div><p role="status">{notice}</p><label className="bk-field"><span>Lien de démonstration à copier</span><input readOnly value={link} onFocus={e => e.target.select()} /></label><Button variant="outline" disabled={!link} onClick={async () => { try { await navigator.clipboard.writeText(link); setNotice('Lien copié, aucun envoi réel'); } catch { setNotice('Sélectionnez le lien ci-dessus pour le copier.'); } }}>Copier le lien</Button><p role="status">En attente de la capture sur votre téléphone…</p><Button className="primary-button" onClick={onCapture}>Simuler la capture faite sur le téléphone</Button><small>Jeton fictif, sans données personnelles ni droit d’accès au paiement. Numéros de test, aucun SMS n'est envoyé.</small></section>;
}
export function PhoneCapturePage() {
  const [finished, setFinished] = useState(false);
  const [open, setOpen] = useState(true);
  return <section className="section shell narrow bk-page"><div className="bk-panel"><span className="bk-badge">Identité · relais téléphone · simulation</span><h1>Votre visage en direct</h1><p>Aucun envoi ni synchronisation avec votre ordinateur. La vidéo reste temporairement en mémoire, puis est supprimée.</p>{finished ? <div role="status"><h2>Capture terminée, revenez sur votre ordinateur</h2><p>Sur l’ordinateur, cliquez sur « Simuler la capture faite sur le téléphone ». Les contrôles d’identité restent obligatoires.</p></div> : open ? <BookingCamera mode="face" onClose={() => setOpen(false)} onCapture={() => { setFinished(true); setOpen(false); }} /> : <Button onClick={() => setOpen(true)}>Reprendre la capture caméra</Button>}</div></section>;
}
