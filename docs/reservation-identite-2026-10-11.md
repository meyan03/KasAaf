# Réservation et identité — parcours de simulation

Évolution du 11 octobre 2026. Les couleurs, polices et pages publiques sont conservées.

## Fonctionnement livré

- Chaque fiche ouvre le parcours Réserver → Compte → Identité → Paiement → Confirmation.
- Dates futures, durée positive, capacité du logement et compte complet sont obligatoires.
- Code SMS fictif généré localement, lié au compte, valable cinq minutes, limité à cinq essais.
- Passeport avec page photo ou carte avec recto et verso. Maximum 10 Mo par fichier.
- Détection par signature du contenu, décodage JPG, analyse structurelle PDF avec pdf-lib.
  Les extensions et types MIME déclarés par le navigateur ne prouvent pas le format.
- Visage uniquement via getUserMedia, caméra frontale/webcam, enregistrement sans son.
  La présence réelle, les attaques de présentation et la similarité du visage ne sont pas analysées.
- Six contrôles affichés successivement, avec résultats explicitement simulés.
- Scénario d’échec disponible dans les options de démonstration ; demande manuelle simulée.
- Identité requise avant paiement. Le changement de compte invalide SMS et identité.
- Paiement et séquestre fictifs ; versement illustré seulement après confirmation d’arrivée.
- Projection hôte limitée au prénom, initiale et badge. Contacts après confirmation uniquement.
- Messages uniquement en mémoire dans la réservation de démonstration.
- Espace voyageur accessible depuis le menu et le pied de page ; vérification en avance.

## Données et limites

Aucun endpoint ni stockage de justificatifs n’a été ajouté. Les documents et vidéos
restent dans la mémoire du composant de contrôle puis sont libérés après résultat,
annulation ou changement de page. Ils ne figurent ni dans la projection hôte, ni dans
les URL, ni dans localStorage/sessionStorage. Le compte, le statut simulé et les messages
restent en mémoire de la visite. La fermeture/recharge du document les réinitialise.

Les coordonnées d’hôte affichées sont fictives et non joignables. Les boutons de
simulation n’envoient ni SMS, ni demande d’examen, ni message ou paiement.
Les contrôles côté client servent à démontrer le parcours, pas à sécuriser des
réservations réelles. Aucun badge ne doit devenir une preuve de production.

Pour ouvrir les réservations : comptes authentifiés, fournisseur d’identité et de
preuve de présence, décisions signées validées côté serveur, autorisations par rôle,
stockage/effacement contractuels, prestataire de paiement habilité, gestion des
litiges et événements de versement devront être implémentés et validés. Un changement
de PILOT_PHASE ne suffit pas à rendre ce parcours opérationnel.

## Vérification

Tests ciblés : formats falsifiés, taille, faux PDF, validation de compte liée à
l’identité, refus du paiement avant validation, dates/capacité et projection hôte.
Tests HTML du worker : cinq étapes, absence de contournement par paramètres URL,
entrées voyageur et identité, conservation des fiches et liens historiques.

Le contrôle TypeScript des nouveaux modules est effectué séparément. Le contrôle
global historique rencontre des types Cloudflare manquants dans les modules existants
(cloudflare:workers, Fetcher, D1Database), sans erreur dans les nouveaux modules.

La compilation de production est vérifiée. Aucun outil de contrôle navigateur
compatible n’est disponible dans cette session : la caméra, les permissions réelles
et le rendu mobile doivent encore être essayés sur appareil. Les refus de permission,
caméra absente, changement d’onglet et arrêt de capture disposent de chemins d’erreur.
