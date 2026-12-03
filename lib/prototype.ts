/** Calculs de démonstration uniquement. Aucun tarif commercial n'est approuvé. */
export function stayNights(arrival: string, departure: string): number {
  const parse = (value: string) => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return NaN;
    const date = new Date(`${value}T00:00:00Z`);
    return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value ? date.getTime() : NaN;
  };
  const days = (parse(departure) - parse(arrival)) / 86400000;
  return Number.isInteger(days) && days > 0 ? days : 0;
}

export const currencyFor = (city: string) => ["Abidjan", "Dakar"].includes(city) ? "XOF" : "XAF";
export const formatAmount = (value: number) => new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 0 }).format(value);
export const trustId = (id: number) => `DEMO-KAAF-${String(id).padStart(4, "0")}`;

export function estimateStay(price: number, nights: number) {
  const accommodation = Math.round(Math.max(0, price) * Math.max(0, nights));
  const service = Math.round(accommodation * 0.08);
  const processing = Math.round(accommodation * 0.02);
  return { accommodation, service, processing, total: accommodation + service + processing };
}

export type AuditAssumptions = {
  nightly: number; nights: number; commissionPercent: number; contributionPercent: number;
  audit: number; revalidation: number; bookings: number; hostContribution: number; creditAfter: number;
};
export function auditEconomics(input: AuditAssumptions) {
  if (Object.values(input).some((v) => !Number.isFinite(v) || v < 0) || input.commissionPercent > 100 || input.contributionPercent > 100 || input.hostContribution > input.audit) return null;
  const gmv = input.nightly * input.nights;
  const commission = gmv * input.commissionPercent / 100;
  const contribution = commission * input.contributionPercent / 100;
  const fullCost = input.audit + input.revalidation;
  const initialExposure = Math.max(0, fullCost - input.hostContribution);
  const credit = input.creditAfter > 0 && input.bookings >= input.creditAfter ? input.hostContribution : 0;
  const contributionTotal = contribution * input.bookings;
  return {
    gmv, commission, contribution, fullCost, initialExposure, credit,
    bookingsToCover: fullCost === 0 ? 0 : contribution > 0 ? Math.ceil(fullCost / contribution) : null,
    annualGmv: gmv * input.bookings, contributionTotal,
    balance: contributionTotal - initialExposure - credit,
    apr: fullCost > 0 ? contributionTotal / fullCost : null,
  };
}

/** Une date de visite sans preuve n'autorise jamais un statut contrôlé. */
export function proofState(proof: { evidence: boolean; checkedAt?: string; validUntil?: string; monitored?: boolean }, today: string) {
  if (!proof.evidence || !proof.checkedAt || !proof.validUntil) return "Déclaré";
  const checked = Date.parse(proof.checkedAt); const expiry = Date.parse(proof.validUntil); const now = Date.parse(today);
  if (![checked, expiry, now].every(Number.isFinite) || checked > now || expiry <= checked) return "À revalider";
  if (expiry <= now) return "À revalider";
  return proof.monitored ? "Suivi" : "Contrôlé";
}
