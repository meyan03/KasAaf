import { phoneError } from './booking-phone';
export const hotelCities = ['Abidjan', 'Douala', 'Yaoundé', 'Libreville', 'Dakar'];
export const hotelCategories = ['2★', '3★', '4★', '5★', 'Résidence hôtelière'];
export const hotelFunctions = ['Directeur', 'Propriétaire', 'Responsable commercial', 'Réception'];
export const hotelEquipment = ['Groupe électrogène', "Réserve d’eau", 'Internet', 'Climatisation', 'Parking', 'Sécurité de nuit', 'Salle de réunion/réception'];
export const hotelInterests = ['Clientèle individuelle', 'Blocs de chambres pour événements', 'Délégations professionnelles'];
export type HotelApplication = { name: string; category: string; city: string; district: string; address: string; rooms: string; minPrice: string; maxPrice: string; website: string; equipment: string[]; interests: string[]; contact: string; role: string; phone: string; sameWhatsapp: boolean; whatsapp: string; email: string; contactConsent: boolean; dataConsent: boolean };
export const emptyHotelApplication = (): HotelApplication => ({ name: '', category: '', city: 'Abidjan', district: '', address: '', rooms: '', minPrice: '', maxPrice: '', website: '', equipment: [], interests: [], contact: '', role: '', phone: '+225', sameWhatsapp: true, whatsapp: '', email: '', contactConsent: false, dataConsent: false });
export const demoHotelApplication = (): HotelApplication => ({ ...emptyHotelApplication(), name: 'Hôtel Lagune Test', category: '3★', district: 'Marcory', address: 'Adresse fictive · Marcory, Abidjan', rooms: '42', minPrice: '45000', maxPrice: '75000', equipment: [...hotelEquipment], interests: [...hotelInterests], contact: 'Aïcha Koné', role: 'Directeur', phone: '+225 01 00 00 00 00', email: 'contact@hotel-test.invalid' });
export function hotelErrors(a: HotelApplication) {
  const e: Partial<Record<keyof HotelApplication, string>> = {};
  for (const k of ['name', 'district', 'contact'] as const) if (!a[k].trim()) e[k] = 'Ce champ est obligatoire.';
  if (!hotelCategories.includes(a.category)) e.category = 'Choisissez une catégorie.';
  if (!hotelCities.includes(a.city)) e.city = 'Choisissez une ville proposée.';
  if (!hotelFunctions.includes(a.role)) e.role = 'Choisissez votre fonction.';
  if (!/^\d+$/.test(a.rooms) || Number(a.rooms) <= 0 || !Number.isSafeInteger(Number(a.rooms))) e.rooms = 'Indiquez un nombre entier de chambres supérieur à 0.';
  if (!/^\d+$/.test(a.minPrice) || !Number.isSafeInteger(Number(a.minPrice)) || Number(a.minPrice) <= 0) e.minPrice = 'Indiquez un prix minimum en FCFA supérieur à 0.';
  if (!/^\d+$/.test(a.maxPrice) || !Number.isSafeInteger(Number(a.maxPrice)) || Number(a.maxPrice) < Number(a.minPrice)) e.maxPrice = 'Le prix maximum doit être supérieur ou égal au minimum.';
  if (phoneError(a.phone)) e.phone = phoneError(a.phone);
  if (!a.sameWhatsapp && a.whatsapp.trim() && !/^\+[1-9]\d{7,14}$/.test(a.whatsapp.replace(/[\s().-]/g, ''))) e.whatsapp = 'Saisissez le numéro WhatsApp avec son indicatif international.';
  if (!/^[^\s<>@]+@[^\s<>@]+\.[^\s<>@]+$/.test(a.email.trim())) e.email = 'Saisissez une adresse courriel valide.';
  if (a.website.trim()) { try { const url = new URL(a.website); if (!['https:', 'http:'].includes(url.protocol)) throw new Error(); } catch { e.website = 'Indiquez une adresse complète commençant par https:// ou http://.'; } }
  if (!a.contactConsent) e.contactConsent = 'Votre accord pour être contacté est requis pour ce test.';
  if (!a.dataConsent) e.dataConsent = 'Veuillez lire et accepter le consentement relatif aux données.';
  return e;
}
export function hotelSummary(a: HotelApplication, reference: string) {
  return ['KasAaf — Candidature hôtel partenaire', 'DÉMONSTRATION — aucun envoi, aucun enregistrement serveur, aucun rappel réel.', `Référence : ${reference}`, '', `Hôtel : ${a.name}`, `Catégorie : ${a.category}`, `Ville : ${a.city}`, `Quartier : ${a.district}`, `Adresse : ${a.address || 'Non renseignée'}`, `Chambres : ${a.rooms}`, `Prix par nuit : ${a.minPrice} – ${a.maxPrice} FCFA`, `Site / lien : ${a.website || 'Non renseigné'}`, `Équipements déclarés : ${a.equipment.join(', ') || 'Non renseignés'}`, `Intérêts : ${a.interests.join(', ') || 'Non renseignés'}`, '', `Contact : ${a.contact}`, `Fonction : ${a.role}`, `Téléphone : ${a.phone}`, `WhatsApp : ${a.sameWhatsapp ? a.phone : a.whatsapp || 'Non renseigné'}`, `Courriel : ${a.email}`, `Accord contact : ${a.contactConsent ? 'Oui' : 'Non'}`, `Consentement données : ${a.dataConsent ? 'Oui' : 'Non'}`, '', 'Délai envisagé après ouverture réelle : un agent KasAaf vous contactera sous 72 h.', 'Conditions indicatives, précisées dans la convention. Réservations ouvertes après validation juridique et activation du paiement.'].join('\n');
}
