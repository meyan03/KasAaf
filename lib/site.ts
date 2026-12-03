/**
 * Configuration de site — point unique de modification.
 *
 * SITE_URL : domaine public (variable NEXT_PUBLIC_SITE_URL, défaut https://www.kasaaf.fr).
 *            Toutes les métadonnées, le sitemap et le robots.txt en dépendent.
 *
 * PILOT_PHASE : (variable NEXT_PUBLIC_PILOT_PHASE) tant que la valeur n'est pas `false`, le site est en `noindex, nofollow`
 *               et le robots.txt interdit l'exploration. Passer à `false` le jour
 *               du GO LIVE, une fois les mentions légales renseignées.
 */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://www.kasaaf.fr").replace(/\/$/, "");

export const PILOT_PHASE = process.env.NEXT_PUBLIC_PILOT_PHASE !== "false";

/** Parité fixe de l'euro avec le franc CFA (XAF et XOF). */
export const FCFA_PER_EUR = 655.957;
