import type { ConciergeDraft } from "./concierge";
import { phoneError } from "./booking-phone";
import { stayNights } from "./prototype";

export const IDENTITY_FILE_LIMIT = 10 * 1024 * 1024;
export const identityChecks = ["Lecture de la pièce", "Authenticité", "Validité", "Visage filmé en direct", "Correspondance du visage", "Cohérence avec le compte"] as const;
export type Account = { firstName: string; lastName: string; phone: string; email: string };
export type DemoReservation = { id: string; listingId: number; arrival: string; departure: string; guests: number; total: number; payment: string; arrived: boolean; messages: string[] };
export type BookingSession = { concierge?: ConciergeDraft; account: Account; smsFor: string | null; identityFor: string | null; reviewRequested: boolean; reservation: DemoReservation | null };
export const newBookingSession = (): BookingSession => ({ account: { firstName: "", lastName: "", phone: "", email: "" }, smsFor: null, identityFor: null, reviewRequested: false, reservation: null });
export const accountKey = (a: Account) => JSON.stringify([a.firstName.trim(), a.lastName.trim(), a.phone.replace(/[\s().-]/g, ""), a.email.trim().toLowerCase()]);
export function validAccount(a: Account) {
  return a.firstName.trim().length >= 2 && a.firstName.length <= 80 && a.lastName.trim().length >= 2 && a.lastName.length <= 80 && !phoneError(a.phone) && /^[^\s<>@]+@[^\s<>@]+\.[^\s<>@]+$/.test(a.email.trim()) && a.email.length <= 254;
}
export const accountConfirmed = (s: BookingSession) => validAccount(s.account) && s.smsFor === accountKey(s.account);
export const identityConfirmed = (s: BookingSession) => accountConfirmed(s) && s.identityFor === accountKey(s.account);
export function localToday() { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; }
export function validStay(arrival: string, departure: string, guests: number, capacity: number, today = localToday()) {
  return arrival >= today && stayNights(arrival, departure) > 0 && Number.isInteger(guests) && guests >= 1 && guests <= capacity;
}
export const mayPay = (s: BookingSession, arrival: string, departure: string, guests: number, capacity: number) => identityConfirmed(s) && validStay(arrival, departure, guests, capacity);
export function hostProjection(s: BookingSession) {
  if (!identityConfirmed(s)) return null;
  return { firstName: s.account.firstName.trim(), lastInitial: Array.from(s.account.lastName.trim())[0] + ".", badge: "Identité vérifiée", simulated: true as const,
    contacts: s.reservation ? { phone: s.account.phone, email: s.account.email } : null };
}
export function sniffIdentityFormat(bytes: Uint8Array): "jpeg" | "pdf" | null {
  if (bytes.length >= 4 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return "jpeg";
  if (bytes.length >= 8 && new TextDecoder().decode(bytes.subarray(0, 8)).match(/^%PDF-\d\.\d/)) return "pdf";
  return null;
}
export async function validateIdentityFile(file: File) {
  if (!file.size || file.size > IDENTITY_FILE_LIMIT) throw new Error("Choisissez un fichier non vide de 10 Mo maximum.");
  const bytes = new Uint8Array(await file.arrayBuffer());
  const format = sniffIdentityFormat(bytes);
  if (!format) throw new Error("Format réel non autorisé. Utilisez un JPG ou un PDF ; renommer un fichier ne change pas son format.");
  if (format === "pdf") {
    try {
      if (!new TextDecoder().decode(bytes.subarray(Math.max(0, bytes.length - 2048))).includes("%%EOF")) throw new Error();
      const { PDFDocument } = await import("pdf-lib");
      const doc = await PDFDocument.load(bytes, { ignoreEncryption: false, throwOnInvalidObject: true, updateMetadata: false });
      if (!doc.getPageCount()) throw new Error();
    } catch { throw new Error("PDF illisible, incomplet ou protégé par mot de passe. Choisissez un PDF lisible ou un JPG."); }
  } else {
    const safeBlob = new Blob([bytes], { type: "image/jpeg" });
    try {
      const image = await createImageBitmap(safeBlob);
      if (!image.width || !image.height) throw new Error();
      image.close();
    } catch { throw new Error("Le contenu JPG est illisible ou endommagé. Reprenez la photo ou choisissez un autre fichier."); }
  }
  return { format, size: file.size };
}
