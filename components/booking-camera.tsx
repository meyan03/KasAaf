"use client";

import { useEffect, useRef, useState } from "react";
import { hasVideoInput } from "@/lib/booking-camera";
import { Camera, X } from "lucide-react";
import { Button } from "@/components/ui/button";

// Capture locale uniquement : aucun téléversement, aucune identification biométrique.
export function BookingCamera({ mode, onCapture, onClose, fallback }: { mode: "document" | "face"; onCapture: (blob: Blob) => void; onClose: () => void; fallback?: React.ReactNode }) {
  const video = useRef<HTMLVideoElement>(null);
  const stream = useRef<MediaStream | null>(null);
  const recorder = useRef<MediaRecorder | null>(null);
  const chunks = useRef<Blob[]>([]);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const active = useRef(true);
  const started = useRef(false);
  const requestVersion = useRef(0);
  const pending = useRef(false);
  const [opening, setOpening] = useState(false);
  const [ready, setReady] = useState(false);
  const [recording, setRecording] = useState(false);
  const [error, setError] = useState("");
  const [prompt, setPrompt] = useState("Placez votre visage dans le cadre.");

  const stop = () => {
    requestVersion.current++;
    timers.current.forEach(clearTimeout); timers.current = [];
    if (recorder.current) { recorder.current.ondataavailable = null; recorder.current.onstop = null; recorder.current.onerror = null; if (recorder.current.state !== "inactive") recorder.current.stop(); recorder.current = null; }
    stream.current?.getTracks().forEach((track) => track.stop()); stream.current = null;
    if (video.current) video.current.srcObject = null;
    chunks.current = []; started.current = false;
  };
  useEffect(() => {
    active.current = true;
    const hidden = () => { if (document.hidden) { stop(); setReady(false); setRecording(false); setError("La caméra a été arrêtée lorsque vous avez quitté cet écran. Réactivez-la pour continuer."); } };
    document.addEventListener("visibilitychange", hidden);
    return () => { active.current = false; stop(); document.removeEventListener("visibilitychange", hidden); };
  }, []);

  async function start() {
    if (pending.current) return;
    setError(""); stop(); setReady(false);
    if (!window.isSecureContext || !navigator.mediaDevices?.getUserMedia) { setError("La caméra nécessite HTTPS et un navigateur compatible. Ouvrez KasAaf directement dans votre navigateur."); return; }
    const version = requestVersion.current;
    pending.current = true; setOpening(true);
    try {
      {
        const hasCamera = await hasVideoInput(navigator.mediaDevices);
        if (!active.current || requestVersion.current !== version) return;
        if (!hasCamera) { setError("Aucune caméra détectée sur cet appareil. Continuez sur un téléphone équipé d’une caméra frontale."); return; }
      }
      const media = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: { ideal: mode === "face" ? "user" : "environment" }, width: { ideal: 1280 }, height: { ideal: 720 } } });
      if (!active.current || document.hidden || requestVersion.current !== version) { media.getTracks().forEach((track) => track.stop()); return; }
      if (mode === "face" && media.getVideoTracks()[0]?.getSettings().facingMode === "environment") { media.getTracks().forEach((track) => track.stop()); setError("La caméra frontale n’est pas disponible. Utilisez un appareil avec une caméra frontale ou une webcam."); return; }
      stream.current = media;
      media.getVideoTracks().forEach((track) => track.addEventListener("ended", () => { if (active.current) { stop(); setReady(false); setRecording(false); setError("La caméra a été déconnectée. Réessayez."); } }, { once: true }));
      if (video.current) { video.current.srcObject = media; await video.current.play(); if (active.current && requestVersion.current === version && !document.hidden && stream.current === media) setReady(true); else media.getTracks().forEach((track) => track.stop()); }
    } catch (e) {
      stop(); if (!active.current) return;
      const name = e instanceof Error ? e.name : "";
      setError(name === "NotAllowedError" ? "Accès caméra refusé. Cliquez sur l’icône cadenas (ou les réglages du site) du navigateur, puis Caméra, puis Autoriser. Rechargez si le navigateur le demande, puis réessayez. Le visage ne peut pas être importé depuis la galerie." : "Caméra indisponible ou utilisée par une autre application. Fermez cette application et réessayez.");
    } finally { pending.current = false; if (active.current) setOpening(false); }
  }
  function capture() {
    if (started.current || !ready || !video.current?.videoWidth || stream.current?.getVideoTracks()[0]?.readyState !== "live") return;
    if (mode === "document") {
      started.current = true;
      const version = requestVersion.current;
      const canvas = document.createElement("canvas"); canvas.width = video.current.videoWidth; canvas.height = video.current.videoHeight;
      canvas.getContext("2d")?.drawImage(video.current, 0, 0);
      canvas.toBlob((blob) => { if (!active.current || requestVersion.current !== version) return; if (blob) { stop(); onCapture(blob); } else { started.current = false; setError("Photo impossible à capturer. Réessayez."); } }, "image/jpeg", .9);
      return;
    }
    if (typeof MediaRecorder === "undefined") { setError("Ce navigateur ne permet pas la capture vidéo. Utilisez un navigateur récent avec caméra ; aucune photo de galerie ne peut la remplacer."); return; }
    try {
      const mimeType = ["video/webm;codecs=vp8", "video/webm", "video/mp4"].find((type) => MediaRecorder.isTypeSupported(type));
      const rec = new MediaRecorder(stream.current!, mimeType ? { mimeType } : undefined);
      recorder.current = rec; chunks.current = []; started.current = true;
      const began = performance.now();
      rec.ondataavailable = (e) => { if (e.data.size) chunks.current.push(e.data); };
      rec.onerror = () => { stop(); if (active.current) { setReady(false); setRecording(false); setError("La capture a échoué. Réactivez la caméra et recommencez."); } };
      rec.onstop = () => {
        if (!active.current) return;
        const blob = new Blob(chunks.current, { type: rec.mimeType });
        const live = stream.current?.getVideoTracks()[0]?.readyState === "live";
        const complete = performance.now() - began >= 2800 && blob.size > 0 && live;
        stop(); setRecording(false); setReady(false);
        if (complete) onCapture(blob); else setError("Capture interrompue. Un enregistrement direct complet est nécessaire.");
      };
      rec.start(); setRecording(true); setPrompt("Regardez la caméra · 3 secondes.");
      timers.current.push(setTimeout(() => setPrompt("Tournez légèrement la tête · 2 secondes."), 1000), setTimeout(() => setPrompt("Revenez face à la caméra · 1 seconde."), 2000), setTimeout(() => { if (rec.state === "recording") rec.stop(); }, 3200));
    } catch { stop(); setReady(false); setRecording(false); setError("L’enregistrement vidéo n’est pas disponible. Réessayez avec un autre navigateur."); }
  }
  return <section className="bk-camera" aria-label={mode === "face" ? "Capture du visage par caméra frontale" : "Photographie de la pièce"}>
    <div className="bk-camera-heading"><h3>{mode === "face" ? "Votre visage, en direct" : "Photographier la pièce"}</h3><Button variant="ghost" size="icon" aria-label="Fermer et arrêter la caméra" onClick={() => { stop(); onClose(); }}><X /></Button></div>
    <div className={`bk-camera-frame ${mode === "face" ? "bk-face" : ""}`}><video ref={video} muted playsInline autoPlay aria-label="Aperçu en direct de la caméra" />{!ready && <span><Camera /> Caméra arrêtée</span>}</div>
    <p role="status" aria-live="polite">{recording ? prompt : mode === "face" ? "Caméra frontale uniquement · séquence de 3 secondes · sans son." : "Cadrez la pièce entière et évitez les reflets."}</p>
    {error && <><p className="bk-error" role="alert">{error}</p>{mode === "face" && fallback}</>}
    <div className="button-row">{!ready ? <Button className="primary-button" disabled={opening} onClick={start}>{opening ? "Ouverture de la caméra…" : "Activer la caméra"}</Button> : <Button className="primary-button" disabled={recording} onClick={capture}>{recording ? "Capture en cours…" : mode === "face" ? "Capturer mon visage en direct" : "Prendre la photo"}</Button>}</div>
    <small>Traitement local de démonstration. Aucun contrôle biométrique réel et aucun envoi. La caméra s’arrête après capture.</small>
  </section>;
}
