# Évolution du prototype KasAaf — 18 septembre 2026

## Base de travail

- Documents fournis : `01-Comparaison-KasAaf-Mapiole.docx` et `02-Mode-le-cible-KasAaf-Mapiole-2.docx`.
- Page publique de référence consultée : https://mapiole.com/ (18 septembre 2026).
- Référence technique : version 13 de KasAaf, commit `a38d45913475000dc7176f2d19ab560ea1bb3870`.

## Décisions et corrections

| Recommandation | Décision appliquée | Limite conservée |
| --- | --- | --- |
| Clarifier les publics et la navigation | Accès voyageurs, groupes, hôtes/Pro, partenaires et aide | KasAaf reste spécialisé dans les séjours ; aucune vente de terrain, construction ou offre de financement |
| Faciliter la recherche | Dates, capacité, chambres, débit déclaré, eau, énergie, climatisation, voirie, quartier et prix | Aucun calendrier de disponibilité réel |
| Comparer les biens | Comparatif de deux ou trois fiches, montants et devises XAF/XOF explicites | Prix et équipements fictifs, frais additionnels inconnus visibles |
| Rendre la vérification lisible | Dossier de preuves dépliable et téléchargeable : constat déclaré, méthode prévue, données manquantes, contrôle et revalidation | Aucun audit ni badge réel ; absence de preuves explicitement affichée |
| Éviter les confusions photographiques | Une illustration distincte par fiche ; retrait des images génériques partagées dans les galeries | Illustrations sans correspondance attestée avec un logement disponible |
| Préparer les groupes | Destination, motif, dates, adultes/enfants, chambres, proximité, budget et services ; brouillon téléchargeable | Aucun envoi à KasAaf ni donnée personnelle demandée |
| Donner un espace aux professionnels | Parc exemple, checklist de préparation par fiche, revalidation, suivi de séjour et incidents, revenus/avis et modèle économique | Aucun compte, stockage, vrai contrôle, calendrier, revenu ou avis client |
| Qualifier le réseau local | Quatre métiers et checklist contextualisée par ville | Aucun partenaire présenté comme engagé ou opérationnel |
| Montrer le cycle transactionnel | Simulation des étapes avec incident bloquant l’avancement jusqu’à sa résolution simulée | Aucun PSP raccordé, aucun fonds détenu |
| Clarifier la confidentialité | Description des saisies temporaires, téléchargements locaux et paramètres de recherche partagés dans l’URL | Prestataires, conservation des logs et responsable légal toujours à finaliser |
| Informer les assistants | Mise à jour de `llms.txt` avec les nouveaux parcours et leur statut | Ce fichier ne constitue aucune garantie d’indexation ; politique de pré-lancement conservée |

## Doublons et arbitrages

Les recommandations récurrentes sur les preuves, la structure en quatre publics, la revalidation et les groupes sont regroupées en composants communs. Le Trust File complète les caractéristiques locales au lieu de créer une nouvelle promesse de certification.

Les documents et les demandes antérieures proposent des villes pilotes différentes : Abidjan/Dakar, Douala/Yaoundé ou démarrage dans une seule ville. Les cinq villes du catalogue restent Douala, Yaoundé, Libreville, Abidjan et Dakar. Aucune ouverture commerciale locale n’est annoncée sans décision et ressources confirmées.

Les statistiques commerciales et affirmations de conformité d’un concurrent ne sont pas des preuves pour KasAaf. Elles ne sont ni recopiées ni présentées comme des résultats vérifiés. Aucun bien, avis ou visuel de Mapiole n’est repris.

## Correction du raisonnement économique

Le nombre de réservations nécessaire à couvrir un audit utilise la contribution après coûts variables, pas la commission brute. Avec les hypothèses des documents et une contribution égale à 50 % de la commission, un audit de 60 000 FCFA est couvert en 8, 3 ou 2 réservations selon le scénario prudent, central ou favorable, hors revalidation.

Le simulateur ajoute les revalidations au coût complet. Une participation de l’hôte diminue l’avance ; son remboursement éventuel est réintégré comme dépense. Le ratio de couverture des contrôles ne représente pas la rentabilité globale de l’entreprise. Tarifs et commissions demeurent des hypothèses, sans offre commerciale.

## Points différés et dépendances de lancement

- Entité exploitante, immatriculation, licences applicables, responsables et contacts professionnels : justificatifs nécessaires avant mentions définitives.
- PSP, moyens disponibles par pays, règles de conservation/versement/remboursement/chargeback : contrats et parcours de paiement à valider.
- Biens réels : mandat, identité, bénéficiaire, reportages autorisés propres à chaque logement, preuves datées, inventaire et disponibilité.
- Réseau local : contrats, assurance et qualification, indépendance du validateur, protocole et fréquence de revalidation.
- CRM, collecte de leads, messagerie, notifications et comptes : architecture, sécurité, prestataires et protection des données à définir avant collecte réelle.
- Domaine autonome, SEO commercial et lancement local : décisions et preuves opérationnelles nécessaires ; aucune migration de domaine ni promesse d’indexation effectuée.

## Vérification

- Construction vinext complète avant publication.
- 11 tests automatisés passés : rendu, composants, calculs du séjour et de l’audit, dates, statut des preuves et unicité des illustrations.
- Vérification manuelle dans le navigateur : navigation, comparaison Douala/Yaoundé, création du brouillon et recalcul des budgets, validation des dates, scénarios économiques et suivi de séjour.
- Correction d’un défaut constaté : les nouveaux champs de date réagissent à l’événement `input` comme les champs préexistants, pour recalculer immédiatement et bloquer les dates incohérentes.
- La vérification TypeScript autonome reste affectée par des déclarations Cloudflare déjà absentes (`cloudflare:workers`, `Fetcher`, `D1Database`). La construction vinext et les tests exécutables servent de vérifications de publication ; aucun succès TypeScript complet n’est revendiqué.
