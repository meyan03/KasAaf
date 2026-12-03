export const phoneCountries = [
  { code: '+225', name: "Côte d’Ivoire", length: 10, placeholder: '01 23 45 67 89' },
  { code: '+237', name: 'Cameroun', length: 9, placeholder: '6 12 34 56 78' },
  { code: '+33', name: 'France', length: 9, placeholder: '6 12 34 56 78' },
];
export const testProfiles = [
  { firstName: 'Aïcha', lastName: 'Koné', phone: '+225 01 00 00 00 00', email: 'aicha.test@example.invalid' },
  { firstName: 'Amina', lastName: 'Ebogo', phone: '+237 6 00 00 00 00', email: 'amina.test@example.invalid' },
  { firstName: 'Claire', lastName: 'Martin', phone: '+33 6 00 00 00 00', email: 'claire.test@example.invalid' },
];
export function splitPhone(phone: string) {
  const code = phoneCountries.find(c => phone.startsWith(c.code))?.code || '+225';
  return { code, number: phone.startsWith(code) ? phone.slice(code.length).trim() : phone };
}
export function nationalDigits(code: string, value: string) {
  const digits = value.replace(/\D/g, '');
  return code === '+33' && digits.startsWith('0') ? digits.slice(1) : digits;
}
export function formatPhone(code: string, value: string) {
  const n = nationalDigits(code, value);
  const groups = code === '+225' ? n.match(/.{1,2}/g) : n ? [n[0], ...(n.slice(1).match(/.{1,2}/g) || [])] : [];
  return `${code} ${(groups || []).join(' ')}`.trim();
}
export function phoneError(phone: string) {
  const { code, number } = splitPhone(phone); const n = nationalDigits(code, number);
  if (!phoneCountries.some(c => phone.startsWith(c.code))) return 'Choisissez un indicatif proposé.';
  if (code === '+225' && n.length !== 10) return 'Côte d’Ivoire : saisissez exactement 10 chiffres (ex. 01 23 45 67 89).';
  if (code === '+237' && !/^6\d{8}$/.test(n)) return 'Cameroun : saisissez 9 chiffres commençant par 6 (ex. 6 12 34 56 78).';
  if (code === '+33' && !/^[1-9]\d{8}$/.test(n)) return 'France : saisissez 9 chiffres après retrait du 0 initial (ex. 6 12 34 56 78).';
  return '';
}
export const hostDemoPhone = (city: string) => ({ Abidjan: '+225 01 00 00 00 00', Douala: '+237 6 00 00 00 00', Yaoundé: '+237 6 00 00 00 00', Libreville: '+241 00 00 00 00', Dakar: '+221 00 000 00 00' }[city] || 'Non renseigné');
