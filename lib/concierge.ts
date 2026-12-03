import { identityConfirmed, type BookingSession } from './booking';
export const conciergeServices = [
  ['voiture', 'Mobilité', 'Location de voiture'], ['chauffeur', 'Mobilité', 'Chauffeur et transferts supplémentaires'],
  ['visa', 'Formalités', 'Assistance au visa électronique'], ['administratif', 'Formalités', 'Accompagnement administratif'],
  ['chef', 'À domicile', 'Chef cuisinier'], ['menage', 'À domicile', 'Ménage supplémentaire'], ['personnel', 'À domicile', 'Personnel d’appui'],
  ['visites', 'Découvertes', 'Guide, visites et excursions'], ['restaurant', 'Découvertes', 'Réservation de restaurant'],
  ['mariage', 'Événements', 'Mariage'], ['funerailles', 'Événements', 'Funérailles'], ['conference', 'Événements', 'Conférence ou délégation'],
  ['relations', 'Mises en relation', 'Rendez-vous et prestataires locaux'], ['sante', 'Mises en relation', 'Professionnel de santé'],
  ['gardien', 'Sécurité', 'Gardiennage du logement'], ['escorte', 'Sécurité', 'Accompagnement de sécurité sur demande'],
] as const;
export type ConciergeDraft = { services: string[]; city: string; date: string; people: string; details: string; email: string; consent: boolean; reference: string };
export const emptyConcierge = (): ConciergeDraft => ({ services: [], city: 'Abidjan', date: '', people: '1', details: '', email: '', consent: false, reference: '' });
export function conciergeErrors(d: ConciergeDraft) {
  const errors: string[] = [];
  if (!d.services.length || d.services.some(id => !conciergeServices.some(s => s[0] === id))) errors.push('Sélectionnez au moins un service.');
  if (!['Abidjan','Douala','Yaoundé','Libreville','Dakar'].includes(d.city)) errors.push('Choisissez une ville proposée.');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(d.date) || Number.isNaN(Date.parse(d.date))) errors.push('Précisez la date souhaitée.');
  if (!/^\d+$/.test(d.people) || Number(d.people) < 1 || Number(d.people) > 500) errors.push('Indiquez de 1 à 500 personnes.');
  if (!/^[^\s<>@]+@[^\s<>@]+\.[^\s<>@]+$/.test(d.email) || d.email.length > 254) errors.push('Indiquez un courriel valide de démonstration.');
  if (!d.consent) errors.push('Confirmez le caractère simulé de la demande.');
  return errors;
}
export function conciergeSummary(d: ConciergeDraft) {
  return ['KasAaf · Demande de devis — DÉMONSTRATION', d.reference, `Ville : ${d.city}`, `Date : ${d.date}`, `Personnes : ${d.people}`, `Courriel fictif : ${d.email}`, 'Services :', ...conciergeServices.filter(s => d.services.includes(s[0])).map(s => `- ${s[2]}`), `Précisions : ${d.details || 'Non renseignées'}`, 'Aucune demande envoyée. Aucun devis commercial, paiement ou service confirmé.', 'En exploitation : devis détaillé, acceptation, paiement puis confirmation de disponibilité.', 'Aucun supplément ajouté au prix du logement sans accord.'].join('\n');
}
export const canViewNeighborhood = (session: BookingSession, listingId: number) => identityConfirmed(session) && !!session.reservation && session.reservation.listingId === listingId;
