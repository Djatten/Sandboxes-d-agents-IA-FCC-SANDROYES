# Mettre le site en production

Le site est **entièrement statique** : aucun serveur applicatif, aucune base de données, aucun compte.
Des dizaines (ou des milliers) de visiteurs simultanés ne posent aucun problème : l'hébergeur ne fait que servir des fichiers.

## 1. Construire

```powershell
node tools/build.mjs --url https://ton-site.netlify.app
```

Remplace l'adresse par celle du site en ligne. Elle sert à l'**aperçu de partage** (voir section 5) : sans elle, le site fonctionne, mais l'image ne s'affichera pas quand on partage le lien.

Node 18 ou plus, aucune dépendance à installer. Le dossier `dist/` contient tout ce qu'il faut publier :

| Fichier | Rôle |
|---|---|
| `index.html` | la page, avec sa politique de sécurité (CSP) |
| `assets/app.<empreinte>.css` | toutes les feuilles de style regroupées |
| `assets/vendor.<empreinte>.js` | le moteur et le modèle du personnage Dja |
| `assets/app.<empreinte>.js` | l'application (visiteurs, schémas, contenu, Dja, présentation) |
| `404.html`, `robots.txt` | page d'erreur et consignes pour les moteurs de recherche |
| `_headers` | en-têtes de cache et de sécurité (Netlify, Cloudflare Pages) |

L'empreinte change dès que le contenu change : les navigateurs gardent les fichiers en cache un an, sans jamais servir une version périmée.
**Relancer le build après chaque modification**, puis republier `dist/`.

## 2. Publier

N'importe quel hébergement de fichiers statiques convient :

- **Netlify** : glisser-déposer le dossier `dist/` sur app.netlify.com/drop. Le fichier `_headers` est appliqué automatiquement.
- **Cloudflare Pages** : nouveau projet, envoi direct du dossier `dist/`. `_headers` est aussi pris en charge.
- **GitHub Pages** : publier le contenu de `dist/`. Les en-têtes de `_headers` sont ignorés, mais la CSP reste active grâce à la balise de la page.
- **Serveur nginx** :

```nginx
root /var/www/sandboxes/dist;
location /assets/ { add_header Cache-Control "public, max-age=31536000, immutable"; }
location = /index.html { add_header Cache-Control "no-cache"; }
add_header X-Content-Type-Options nosniff;
add_header Referrer-Policy strict-origin-when-cross-origin;
add_header X-Frame-Options DENY;
gzip on; gzip_types text/css application/javascript;
error_page 404 /404.html;
```

Poids transféré à la première visite : environ **115 Ko** (compressé), plus les polices.

## 3. Visiteurs sans compte

Géré par `js/store.js`, entièrement dans le navigateur du visiteur. **Rien n'est envoyé à un serveur.**

- **Identifiant anonyme** tiré au hasard à la première visite (affiché « #A1B2C »).
- **Sessions** : une nouvelle session commence après 30 minutes d'inactivité ; les 30 dernières sont gardées.
- **Temps passé**, compté seulement quand l'onglet est visible.
- **Progression enregistrée par identifiant de diapo** : ajouter ou déplacer des diapos ne la casse pas.
- **Plusieurs onglets** : la progression se met à jour de l'un à l'autre.
- **Changer d'appareil** : un *code de reprise* (`SBX-…`, environ 25 caractères) à copier puis coller sur l'autre appareil.
- **Tout effacer** : un lien dans la carte « Ta session ».
- Les données de l'ancienne version du site sont reprises automatiquement à la première visite.
- Si le navigateur bloque le stockage, le site fonctionne quand même ; la progression est simplement perdue à la fermeture.

## 4. Vie privée

- Pas de cookie, pas de mesure d'audience, pas de compte : le stockage local sert uniquement à la fonction demandée par le visiteur (retrouver sa progression).
- **Seul appel externe : Google Fonts** (polices DM Sans et DM Mono), qui transmet l'adresse IP du visiteur à Google. Pour un site public en Europe, il est recommandé d'héberger les polices avec le site : télécharger les fichiers `.woff2`, les placer dans `dist/assets/fonts/`, remplacer le lien Google Fonts par des règles `@font-face`, puis retirer `https://fonts.googleapis.com` et `https://fonts.gstatic.com` de la CSP dans `tools/build.mjs`.

## 5. Aperçu lors du partage du lien (Open Graph)

Quand on colle le lien sur WhatsApp, LinkedIn, Facebook, Discord, Slack ou X, une carte apparaît avec l'image `og-image.png` (1200 × 630), le titre et la description.

- **Textes** : balises `og:` et `twitter:` en haut de `index.html`.
- **Image** : `assets/og-image.png`, générée par `python tools/og-image.py` (Pillow). Modifier le script puis le relancer pour changer l'image.
- **Adresse absolue** : obligatoire pour les réseaux sociaux, ajoutée au build avec `--url`.

**Mise en ligne en deux temps** (l'adresse n'est connue qu'après la première publication) :
1. publier une première fois `dist/` pour obtenir l'adresse du site ;
2. relancer `node tools/build.mjs --url https://…` avec cette adresse, puis republier `dist/`.

**Vérifier l'aperçu** : coller l'adresse dans opengraph.xyz, dans le *Post Inspector* de LinkedIn ou dans le *Sharing Debugger* de Facebook. Ces deux derniers servent aussi à vider le cache si l'aperçu a changé : les réseaux gardent souvent l'ancienne carte plusieurs jours.

## 6. Avant d'ouvrir au public

- Logo officiel Docker : son usage sur un site public demande l'autorisation écrite de Docker (trademark@docker.com). Sinon, le retirer de l'en-tête du héros et de la couverture.
- Vérifier les commandes `sbx` dans la documentation officielle : l'outil évolue vite.
