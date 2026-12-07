# Sandboxes-d-agents-IA-FCC-SANDROYES

Présentation animée en 63 diapositives : de Docker classique aux **Docker Sandboxes**, pour comprendre comment isoler un agent IA dans une microVM. Avec Dja, le petit guide.

**Site en ligne :** https://djatten.github.io/Sandboxes-d-agents-IA-FCC-SANDROYES/

## Contenu du dépôt

| Dossier | Rôle |
|---|---|
| `docs/` | version de production publiée par GitHub Pages |
| `index.html`, `css/`, `js/` | sources du site (s'ouvrent directement dans un navigateur) |
| `avatar/` | le personnage Dja et son moteur d'animation (licence MIT) |
| `tools/` | `build.mjs` (version de production), `og-image.py` (image de partage) |

## Mettre à jour le site

```powershell
node tools/build.mjs --url https://djatten.github.io/Sandboxes-d-agents-IA-FCC-SANDROYES/ --out docs
git add .
git commit -m "Mise à jour du site"
git push
```

Détails dans [DEPLOIEMENT.md](DEPLOIEMENT.md).

Docker et le logo Docker sont des marques de Docker, Inc. Ce projet n'est ni affilié à Docker, Inc. ni approuvé par cette société.
