# Relais téléphone et profils de test — 11 octobre 2026

- QR généré localement avec qrcode-generator. URL sans coordonnées ni document, jeton DEMO aléatoire sans privilège.
- Détection des entrées vidéo avant getUserMedia ; encadré de relais après absence, refus, arrêt ou échec caméra. Capture frontale 3 secondes, sans son et sans import de visage.
- Le téléphone ne transmet aucun média et ne valide pas le compte. Le bouton explicite de simulation sur ordinateur marque seulement la capture. Les pièces, le consentement et les six contrôles restent requis.
- Pas de synchronisation interappareils, SMS ou courriel réels. L’annonce de mise à jour automatique est identifiée comme fonctionnement prévu en service réel.
- Profils Côte d’Ivoire, Cameroun, France ; normalisation et validation nationale. Numéros fictifs de l’hôte selon la ville. Contacts accessibles uniquement après confirmation.
- Tests automatisés : règles des 3 profils × 2 modes de capture, blocage avant validation, examen manuel, masquage des coordonnées et détection vidéo simulée.
- Limite de validation : absence d’essai interactif sur webcam et téléphone physiques dans cet environnement. À vérifier avant usage réel, notamment autorisations caméra et scan QR.
