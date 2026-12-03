# KasAaf — site web et app installable

Site de KasAaf (logements africains documentés) pour le cabinet ABEGA.
Next.js 16 / React 19 / TypeScript, serveur Node autonome, base SQLite native,
hébergement **OVHCloud** sur **kasaaf.fr** et **kasaaf.com**.

Code repris de la version publiée 27 du prototype, sans les dépendances propres à
l'ancienne plateforme (authentification ChatGPT, Worker Cloudflare, base D1, outillage « Sites »).

> Phase pilote : réservation, identité et paiement restent des **simulations**.
> Rien n'est encaissé et aucune pièce n'est transmise.

## Démarrer en local

Prérequis : Node.js ≥ 22.13 et npm.

```bash
npm ci
cp .env.example .env     # puis ajuster si besoin
npm run dev              # http://localhost:3000
```

| Commande | Rôle |
| --- | --- |
| `npm run dev` | serveur de développement |
| `npm run build` | build de production (`.next/standalone`) |
| `npm start` | lance le build de production |
| `npm test` | build puis tests (`node --test`) |
| `npm run test:unit` | tests seuls, sur le dernier build |
| `npm run lint` | ESLint |
| `npm run icons` | régénère les icônes de l'app installable depuis l'emblème |
| `npm run db:generate` | génère une migration après modification de `db/schema.ts` |

## Organisation

- `app/` : pages, routes API (`/api/assistant`, `/api/waitlist`), styles, manifeste PWA
- `components/` : application KasAaf, parcours de réservation, hôtels, assistant
- `lib/` : logique métier, logements, routes, contacts, configuration du site (`lib/site.ts`)
- `db/` : schéma Drizzle et accès SQLite (`node:sqlite`) ; migrations appliquées
  automatiquement au démarrage depuis `drizzle/`
- `public/` : visuels, documents juridiques, icônes, service worker (`sw.js`), page hors ligne
- `deploy/` : configuration Nginx et service systemd pour le VPS
- `docs/` : notes de conception reprises du prototype

## Variables d'environnement

Voir `.env.example`. Les secrets (clé OpenAI, etc.) se renseignent **uniquement sur le serveur**, jamais dans Git.

- `NEXT_PUBLIC_SITE_URL` et `NEXT_PUBLIC_PILOT_PHASE` sont lues **au build** : rebuild après modification.
  `NEXT_PUBLIC_PILOT_PHASE=false` ouvre l'indexation (robots.txt, sitemap) le jour du GO LIVE.
- `KASAAF_WAITLIST_ENABLED`, `KASAAF_DATA_CONTROLLER`, `KASAAF_PRIVACY_EMAIL` : ouverture de la liste d'attente
  (refusée tant que le responsable de traitement et l'e-mail RGPD ne sont pas renseignés).
- `KASAAF_AI_ENABLED`, `OPENAI_API_KEY`, `KASAAF_AI_MODEL` : assistant IA (les réponses guidées fonctionnent sans).
- `KASAAF_DB_PATH` : fichier SQLite (à placer hors du dossier de déploiement et à sauvegarder).

## App web installable (PWA)

`app/manifest.ts`, `public/sw.js` et `public/offline.html` rendent le site installable
(« Ajouter à l'écran d'accueil » sur Android/iOS, installation depuis Chrome/Edge sur ordinateur).
Le service worker n'est actif qu'en production et en HTTPS. Les pages restent servies par le réseau ;
seules les ressources statiques sont mises en cache. Changer `VERSION` dans `public/sw.js` pour purger les caches.

## Déploiement OVHCloud

Cible conseillée : un **VPS OVHCloud** (Ubuntu 24.04, 2 vCPU / 4 Go suffisent pour le pilote).
L'hébergement mutualisé OVH ne fait pas tourner de serveur Node.js persistant : il ne convient pas.

### 1. DNS (espace client OVH → Domaines)

Pour **kasaaf.fr** et **kasaaf.com** : enregistrements `A` (et `AAAA` si IPv6) pour `@` et `www`
vers l'adresse IP du VPS.

### 2. Option A — Docker (recommandé)

```bash
sudo apt install -y docker.io docker-compose-v2 nginx certbot python3-certbot-nginx
git clone https://github.com/meyan03/KasAaf.git /opt/kasaaf && cd /opt/kasaaf
cp .env.example .env && nano .env
sudo docker compose up -d --build
```

La base SQLite est conservée dans le volume Docker `kasaaf-data`.

### 2. Option B — Node + systemd

```bash
curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash - && sudo apt install -y nodejs
sudo useradd -r -s /usr/sbin/nologin kasaaf
git clone https://github.com/meyan03/KasAaf.git /opt/kasaaf && cd /opt/kasaaf
cp .env.example .env && nano .env      # KASAAF_DB_PATH=/var/lib/kasaaf/kasaaf.sqlite
sudo mkdir -p /var/lib/kasaaf && sudo chown kasaaf /var/lib/kasaaf
npm ci && npm run build
sudo cp deploy/kasaaf.service /etc/systemd/system/ && sudo systemctl enable --now kasaaf
```

### 3. Nginx + HTTPS

```bash
sudo cp deploy/nginx-kasaaf.conf /etc/nginx/sites-available/kasaaf
sudo ln -s /etc/nginx/sites-available/kasaaf /etc/nginx/sites-enabled/
sudo certbot certonly --nginx -d kasaaf.fr -d www.kasaaf.fr -d kasaaf.com -d www.kasaaf.com
sudo nginx -t && sudo systemctl reload nginx
```

`www.kasaaf.fr` est le domaine principal ; `kasaaf.fr`, `kasaaf.com` et `www.kasaaf.com` y redirigent (301).

### Mise à jour

```bash
cd /opt/kasaaf && git pull
sudo docker compose up -d --build                         # option A
npm ci && npm run build && sudo systemctl restart kasaaf  # option B
```

Sauvegarder régulièrement le fichier SQLite (snapshot VPS OVH ou `sqlite3 kasaaf.sqlite ".backup ..."`).

## Avant le GO LIVE

- Valider une préproduction avec le cabinet ABEGA avant de basculer les domaines.
- Compléter les mentions légales et la confidentialité, puis `NEXT_PUBLIC_PILOT_PHASE=false`.
- Brancher les prestataires réels (paiement par carte, vérification d'identité automatique) : à ce stade le
  parcours de réservation est une simulation côté navigateur.
