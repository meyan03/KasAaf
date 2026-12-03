export type ContactConfig = { enabled: boolean; controller: string; privacyEmail: string; whatsappUrl: string | null; retentionDays: number };
export function contactConfig(values: Record<string, unknown>): ContactConfig {
  const controller = typeof values.KASAAF_DATA_CONTROLLER === "string" ? values.KASAAF_DATA_CONTROLLER.trim() : "";
  const email = typeof values.KASAAF_PRIVACY_EMAIL === "string" ? values.KASAAF_PRIVACY_EMAIL.trim() : "";
  const privacyEmail = /^[^\s<>@]+@[^\s<>@]+\.[^\s<>@]+$/.test(email) ? email : "";
  const rawPhone = typeof values.KASAAF_WHATSAPP_NUMBER === "string" ? values.KASAAF_WHATSAPP_NUMBER.replace(/[\s()+.-]/g, "") : "";
  const whatsappUrl = /^[1-9]\d{7,14}$/.test(rawPhone) ? `https://wa.me/${rawPhone}?text=${encodeURIComponent("Bonjour, je souhaite en savoir plus sur le lancement pilote de KasAaf.")}` : null;
  return { enabled: values.KASAAF_WAITLIST_ENABLED === "true" && !!controller && !!privacyEmail, controller, privacyEmail, whatsappUrl, retentionDays: 90 };
}
