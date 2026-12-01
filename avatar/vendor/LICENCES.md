# Bibliothèques intégrées

| Fichier | Version | Licence |
|---|---|---|
| `gsap.min.js`, `ScrollTrigger.min.js`, `SplitText.min.js`, `ScrambleTextPlugin.min.js` | GSAP 3.15.1 | GSAP Standard « no charge » License : https://gsap.com/standard-license (en-tête de chaque fichier) |
| `lenis.min.js` | Lenis 1.3.27 | MIT, voir `LICENSE-lenis.txt` |
| `avatar-web.min.js` | `@bible-strong/avatar-web` 1.3.0 et `@bible-strong/avatar-core` 1.3.0 | MIT, voir `LICENSE-avatar.txt` |
| (dans `avatar-web.min.js`) | Ajv 8.20.0 : validateur généré et `ucs2length` | MIT, voir `LICENSE-ajv.txt` |
| `hairline-kernel.js` | hairline, noyau de `skills/hairline-create` (dépôt lucasmarkes/hairline, commit 034f4bf du 13/11/2026) | MIT, voir `LICENSE-hairline.txt` |

GSAP et Lenis sont copiés tels quels depuis les paquets npm `gsap@3.15.1` et `lenis@1.3.27`.

`avatar-web.min.js` (le moteur de l'avatar Strobi) est assemblé par `outils/integrer-avatar.mjs`, sans modifier le code du paquet :

- il devient un script classique (`window.BibleStrongAvatar.createAvatar`) ;
- le validateur du personnage est généré à l'avance par Ajv, pour que la page n'ait besoin ni d'`eval` ni de `new Function` ;
- les fichiers de la première version du format ne sont pas acceptés, car la maquette ne lit que `strobi.avatar.json`.

`hairline-kernel.js` est copié tel quel, avec son empreinte sha256 d'origine en première ligne. C'est le moteur des illustrations animées : les figures sur mesure de `src/figures/` (services et projets) sont écrites pour lui, au format du guide `hairline-create` du même dépôt.

Le build intègre toutes ces bibliothèques dans la page, sans appel réseau.
