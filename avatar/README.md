# Personnage animé : les essentiels

Ce dossier contient un personnage (Strobi), son moteur d'animation et une page d'aperçu. Rien ici n'est lié à un site en particulier : c'est à vous de décider où et comment l'intégrer.

## Contenu

| Fichier | Rôle |
|---|---|
| `strobi.avatar.json` | Le modèle du personnage, exporté d'Avatar Lab |
| `strobi-personnage.js` | Le même modèle, chargé par un script (voir « Importer le modèle ») |
| `vendor/avatar-web.min.js` | Le moteur d'animation, prêt pour une page web classique |
| `index.html` | Page d'aperçu : le personnage en grand, avec ses états, gestes et réglages |
| `vendor/LICENSE-*.txt`, `vendor/LICENCES.md` | Licences |

## 1. Importer le modèle

Le moteur attend un objet « personnage ». Deux façons de le fournir :

**Par un script (recommandé pour un fichier local, sans serveur).** `strobi-personnage.js` contient :

```js
window.STROBI_PERSONNAGE = { ...contenu de strobi.avatar.json... };
```

Chargez-le avant votre script d'animation, puis utilisez `window.STROBI_PERSONNAGE`.

**Par chargement du JSON (avec un serveur).** Vous pouvez aussi lire `strobi.avatar.json` avec `fetch` et passer l'objet obtenu au moteur. Un serveur local est alors nécessaire, car le navigateur bloque `fetch` sur `file://`.

**Pour changer de personnage.** Exportez le nouveau personnage depuis Avatar Lab au format personnage, remplacez `strobi.avatar.json`, puis régénérez `strobi-personnage.js` (commande PowerShell) :

```powershell
'window.STROBI_PERSONNAGE = ' + (Get-Content strobi.avatar.json -Raw) + ';' | Set-Content strobi-personnage.js -Encoding utf8
```

Le format de la première version d'Avatar Lab n'est pas accepté par le moteur.

## 2. Afficher le personnage

```html
<div id="personnage" style="width: 300px; height: 300px;"></div>

<script src="vendor/avatar-web.min.js"></script>
<script src="strobi-personnage.js"></script>
<script>
  const avatar = BibleStrongAvatar.createAvatar(document.getElementById('personnage'), {
    character: window.STROBI_PERSONNAGE,
    state: 'idle',
    size: 300,
    ariaLabel: 'Personnage animé',
  });
</script>
```

Options principales de `createAvatar` :

| Option | Rôle |
|---|---|
| `character` | Le modèle (obligatoire) |
| `state` | État de départ (voir la liste plus bas) |
| `size` | Taille en pixels, ou une chaîne CSS (ex. `'var(--taille)'`) |
| `ariaLabel` | Texte pour les lecteurs d'écran |
| `paused` | `true` pour démarrer figé |
| `followPointer` | `true` pour que le regard suive la souris |
| `lookAt` | Point de regard fixe, `[x, y]` entre -1 et 1 |
| `face` | Visage à afficher (ex. `'inspecting'`) |
| `className` | Classe CSS ajoutée à l'élément |
| `onStateChange` | Fonction appelée à chaque changement d'état |

## 3. Animer le personnage

Le personnage a deux façons de bouger : un **état** (son humeur, qui dure) et un **geste** (une action courte qui se joue par-dessus).

```js
avatar.setState('happy');     // change d'état, qui reste
avatar.poke('nod');           // joue un geste, puis revient à l'état courant
avatar.setFace('inspecting'); // change le visage ; null pour revenir au visage normal
avatar.setLookAt([0.5, -0.2]); // regarde un point (x, y entre -1 et 1) ; null pour arrêter
avatar.setFollowPointer(true); // suit la souris
avatar.pause();               // fige l'animation
avatar.resume();              // reprend
avatar.getState();            // { state, clip, paused } : l'état courant
avatar.destroy();             // retire le personnage de la page
```

### États disponibles

`idle`, `waking`, `sleeping`, `bored`, `happy`, `excited`, `celebrate`, `approving`, `curious`, `inspecting`, `listening`, `shy`, `surprised`, `confused`, `angry`.

### Gestes disponibles

`nod` (hochement), `spin` (tour sur lui-même), `bounce` (rebond).

Pour un geste, le moteur n'indique rien si le nom est inconnu : vérifiez visuellement sur `index.html` si vous en ajoutez.

### Exemple : réagir à une action

```js
button.addEventListener('click', () => {
  avatar.setState('celebrate');
  avatar.poke('bounce');
  setTimeout(() => avatar.setState('idle'), 2000);
});
```

## 4. Économiser le processeur (optionnel)

Le moteur demande ses images via `BibleStrongAvatar.planification`. Vous pouvez le remplacer pour dessiner moins souvent, par exemple quand la page n'a pas besoin d'animation :

```js
const planif = BibleStrongAvatar.planification;
planif.demander = rappel => requestAnimationFrame(rappel);   // valeur par défaut
planif.annuler = id => cancelAnimationFrame(id);
```

Remplacez la fonction `demander` pour limiter la cadence. Par défaut, rien ne change.

## 5. Tester

Ouvrez `index.html` par un petit serveur local, par exemple `python -m http.server 8000` dans ce dossier, puis `http://localhost:8000/index.html`. Vous y voyez le personnage, ses états et ses gestes.

## Licences

- **Moteur** : `@bible-strong/avatar-web` et `@bible-strong/avatar-core` 1.3.0, licence MIT, copyright Stéphane Montlouis-Calixte and contributors (`vendor/LICENSE-avatar.txt`).
- **Validateur** : Ajv, licence MIT (`vendor/LICENSE-ajv.txt`), intégré dans le moteur.
- **Avatar Lab** (l'éditeur qui sert à créer le personnage) est sous licence AGPL. Il n'est pas inclus ici : seul le personnage exporté l'est.
