# Raccordement IA KasAaf

Remplace le constat « aucune variable configurée » du document assistant-pilote-2026-10-24.md. Clé dédiée créée, sauvegardée dans .env.local ignoré par Git et configurée comme secret Sites OPENAI_API_KEY. Aucun secret dans les sources ou le navigateur.

Le test réel OpenAI a répondu HTTP 429, code credit_balance_exhausted, type insufficient_quota. Ce n'est pas une limitation transitoire de débit. Aucun texte généré réel n'a donc pu être validé. KASAAF_AI_ENABLED=false conservé en production. Modèle préparé : gpt-4.1-mini ; accès à confirmer après approvisionnement. gpt-6-luna peut aussi être évalué pour les essais simples, avec adaptation et validation de ses paramètres.

## Composants prêts
- API serveur /api/assistant : statut public sans secret, contrôle d'origine, accord explicite, taille bornée, rôles autorisés, données sensibles bloquées ou masquées.
- Responses API, instructions KasAaf seules, aucune action ou accès aux dossiers, sortie JSON validée, liens issus uniquement de la liste éditoriale locale. Aucun agent humain fictivement connecté.
- Consentement visiteur avant envoi ; l’IA n’est proposée que si la configuration serveur est active. Chaque réponse porte son mode. Repli guidé explicite en cas d’erreur.
- Limites serveur : 5 appels/minute et 20/jour par identifiant réseau pseudonymisé quotidien, maximum global 100 appels/jour UTC. 600 caractères/question, historique de 4 messages côté UI, 450 tokens de sortie. Ces limites ne sont pas un plafond de facturation monétaire ; compléter les contrôles du compte API.
- Table assistant_limits : compteurs uniquement, expiration 48 h, purge au prochain appel passé sous les limites. Aucune conversation persistée dans la base KasAaf. Aucun corps de requête ou erreur fournisseur journalisé par le code applicatif.
- OpenAI store:false ne garantit pas l'absence de journaux de sécurité du fournisseur. Notice de confidentialité actualisée. Aucun CRM ni reprise humaine réelle.

## Validation
Compilation réussie, tests serveur avec fournisseur simulé : désactivation, origine, consentement, rôles, limites, redaction, erreur de crédits sans nouvelle tentative, escalade sans transfert fictif. Le test réel reste bloqué par les crédits.

## Reprise après crédit
1. Vérifier le crédit API dans le projet approuvé, sans créer une autre clé.
2. Test réel borné de réponse et des limites métier ; vérifier accès au modèle.
3. Activer KASAAF_AI_ENABLED=true et déployer une version enregistrée pour appliquer l'environnement.
4. Vérifier le consentement, une réponse de séjour réelle, une question hors périmètre et la désactivation/repli.
5. Avant utilisation réelle de données clients : finaliser responsable, support, cadre contractuel de traitement et exigences locales. Le test est destiné aux questions générales ou fictives.
