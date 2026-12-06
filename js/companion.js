/* Dja : le petit guide qui accompagne toute la navigation.
   Un seul personnage : posé en grand dans le héros de l'accueil, puis flottant en bas à droite
   (en défilant ou pendant la présentation). Il réagit à chaque diapositive avec un commentaire. */
(function(){
'use strict';
const CHAR = window.STROBI_PERSONNAGE, LIB = window.BibleStrongAvatar;
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const esc = s => String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
const md = s => esc(s).replace(/\*\*(.+?)\*\*/g,'<strong>$1</strong>').replace(/`(.+?)`/g,'<code>$1</code>');

/* ---------- Commentaires : [texte, état, geste] ---------- */
const SAY = {
  'cover':       ['Salut, moi c\'est **Dja** ! Je t\'accompagne de Docker jusqu\'aux sandboxes d\'agents IA. Appuie sur → pour commencer.','excited','bounce'],
  'intro-key':   ['Retiens bien cette phrase : tout le cours tourne autour.','approving','nod'],
  'intro-plan':  ['Trois chapitres sur Docker, sept sur les sandboxes. On va vite sur la base, et on prend le temps sur la suite.','curious'],
  'intro-stats': ['Le dernier chiffre est mon préféré : **zéro** clé dans la sandbox.','happy','bounce'],
  /* Partie 1 */
  'c1.open':     ['On commence par la base : pourquoi Docker existe.','excited','bounce'],
  'h-history':   ['2013, c\'est hier en informatique. Et pourtant Docker est partout.','curious'],
  'h-works':     ['Regarde le conteneur voyager du PC au serveur : même contenu, même résultat.','inspecting'],
  'h-def':       ['Un conteneur n\'est pas une mini-VM : c\'est un processus bien emballé.','approving','nod'],
  'h-vm':        ['Compte les couches : la VM en a une de plus, l\'**OS invité**. C\'est elle qui pèse.','inspecting'],
  'h-vmtable':   ['Regarde la dernière ligne : c\'est là que tout se joue pour la sécurité.','curious'],
  'h-key':       ['Garde ce fil rouge en tête, il revient dans la partie 2.','approving','nod'],
  'c2.open':     ['On ouvre le capot ! Deux mots à retenir : namespaces et cgroups.','excited','bounce'],
  'i-ns':        ['Chaque conteneur porte des œillères : il ne voit que son petit monde.','curious'],
  'i-cg':        ['La barre veut dépasser le plafond… et le noyau dit non.','inspecting'],
  'i-proc':      ['Voir d\'un côté, consommer de l\'autre. Et le noyau de l\'hôte tient les deux.','approving','nod'],
  'i-layers':    ['Chaque ligne du Dockerfile ajoute une couche. Regarde-les s\'empiler.','inspecting'],
  'i-ship':      ['Build, push, pull, run : quatre mots, et ton app tourne partout.','happy','bounce'],
  'i-term':      ['Ces quatre commandes, dans cet ordre, c\'est tout le cycle.','approving'],
  'c3.open':     ['Dernier chapitre Docker : on lance des conteneurs… et on touche leurs limites.','excited','bounce'],
  'r-arch':      ['Note bien : `dockerd` tourne en **root**. Ça va compter dans deux minutes…','surprised'],
  'r-run':       ['Une seule commande, cinq étapes. Docker travaille beaucoup pour toi.','inspecting'],
  'r-net':       ['Sans volume, les données partent avec le conteneur. Pense-y pour ta base !','curious'],
  'r-kernel':    ['Un seul noyau pour tout le monde… une seule faille suffit.','surprised'],
  'r-key':       ['Bonne question, non ? La réponse occupe tout le chapitre 6.','curious'],
  /* Partie 2 */
  'c4.open':     ['Partie 2 ! On parle des agents IA, des collègues un peu trop zélés.','excited','spin'],
  'a-loop':      ['Objectif, réflexion, action, observation… et on recommence. En boucle.','curious'],
  'a-vs':        ['Toute la différence tient dans un mot : **agir**.','inspecting'],
  'a-auto':      ['Valider cent commandes à la main ? Au bout de dix, plus personne ne lit.','confused'],
  'a-dilemma':   ['Tout valider ou tout laisser faire… ni l\'un ni l\'autre. Il faut une troisième voie.','confused'],
  'a-risks':     ['Avec tes droits, un agent peut faire tout ce que tu peux faire. Tout.','surprised'],
  'a-key':       ['Garde cette phrase en tête pour tout le reste du cours.','approving','nod'],
  'c5.open':     ['Regardons les menaces une par une. Pas de panique, on a les parades juste après.','curious'],
  't-inject':    ['Le piège est caché dans un commentaire : invisible à l\'écran, lisible par l\'agent.','inspecting'],
  't-where':     ['Tout ce que l\'agent lit peut contenir un piège. Absolument tout.','surprised'],
  't-table':     ['Lis la dernière colonne : c\'est ce que la sandbox va empêcher.','inspecting'],
  't-why':       ['Une barrière qui marche **même si l\'agent se trompe** : c\'est ça qu\'on veut.','approving','nod'],
  't-key':       ['Pas besoin d\'un agent parfait : il faut une bonne cage.','approving','nod'],
  'c6.open':     ['Le chapitre clé : pourquoi le conteneur ne suffit pas, et ce qui le remplace.','excited','bounce'],
  'k-try':       ['Mettre l\'agent dans un conteneur, c\'est faisable. Mais il va réclamer Docker…','curious'],
  'k-dind':      ['Pour avoir Docker dedans, il faut `--privileged`. Et là, les murs tombent.','surprised'],
  'k-sock':      ['Monter `docker.sock`, c\'est donner les clés de la maison.','confused'],
  'k-both':      ['Deux chemins, le même mur : le noyau partagé.','approving','nod'],
  'k-vmtable':   ['Plus lourde, mais bien plus étanche : Docker a fait son choix.','inspecting'],
  'm-def':       ['Cinq protections dans une seule boîte jetable.','happy'],
  'm-what':      ['Une VM au régime : on garde l\'essentiel, on jette le reste.','happy'],
  'm-vs':        ['À droite, chaque agent a son propre noyau. Plus de voisin gênant !','approving','nod'],
  'm-table':     ['Compare les colonnes ligne par ligne : tout change.','inspecting'],
  'm-retro':     ['Un pas en arrière pour deux pas en avant.','shy'],
  'm-key':       ['C\'est la phrase la plus importante de la partie 2.','approving','nod'],
  'c7.open':     ['On ouvre la sandbox pour voir comment elle marche.','excited','bounce'],
  's-arch':      ['Clique sur les deux boutons sous le schéma, je regarde !','listening'],
  's-run':       ['Six étapes en quelques secondes, et l\'agent est prêt.','happy'],
  's-roles':     ['Un tableau à garder sous le coude : qui tourne où, et pour quoi faire.','inspecting'],
  's-docker':    ['L\'agent a son Docker à lui. Il ne touche pas au tien.','happy'],
  's-custom':    ['Un Dockerfile pour habiller la sandbox : Playwright, tes outils, tes Skills.','happy','bounce'],
  's-workspace': ['Synchronisé dans les deux sens : ce que l\'agent écrit arrive direct sur ton disque.','surprised'],
  's-life':      ['Clique sur « supprimer » : ton projet, lui, reste bien au chaud.','listening'],
  'c8.open':     ['Le chapitre le plus technique : réseau, proxy et clés.','curious'],
  'n-paths':     ['Retiens : la clé ne voyage que sur le chemin HTTP(S).','inspecting'],
  'n-cred':      ['La clé est ajoutée côté hôte, au dernier moment. Malin, non ?','happy','nod'],
  'n-credsteps': ['Quatre étapes, et à aucun moment l\'agent ne voit la vraie clé.','approving','nod'],
  'n-secrets':   ['Un jeton par usage, limité et qui expire. Comme un badge visiteur.','approving'],
  'n-policy':    ['Essaie d\'autoriser `evil.example`… puis bloque-le vite !','curious'],
  'n-table':     ['Si une ligne dit `*`, c\'est non. Toujours non.','confused'],
  'n-term':      ['Deux domaines autorisés, tout le reste fermé. Simple et efficace.','approving','nod'],
  'n-key':       ['Fermé par défaut, clés sur l\'hôte. Tu as compris l\'essentiel.','happy','bounce'],
  'c9.open':     ['Aucune protection n\'est magique. On empile.','approving'],
  'd-layers':    ['Quatre couches, comme un oignon : si l\'une cède, les autres tiennent.','happy'],
  'd-attack':    ['Suis l\'attaque étape par étape : elle se cogne à chaque mur.','excited'],
  'd-blind':     ['Ces quatre angles morts, c\'est à toi de les couvrir.','confused'],
  'd-project':   ['Retiens bien ça : ta machine est protégée, ton projet non. Commit, push, souvent !','surprised'],
  'd-res':       ['Une sandbox, ça prend de la place. Trois agents en même temps, et ton disque transpire.','confused'],
  'd-os':        ['Sur Mac Apple Silicon, c\'est le grand confort. Ailleurs, ça progresse.','curious'],
  'd-env':       ['Changer une variable = recréer la sandbox. Sauvegarde la conversation avant !','surprised'],
  'd-fix':       ['Chaque angle mort a sa parade. Rien d\'insurmontable.','approving','nod'],
  'c10.open':    ['Dernier chapitre : la pratique au quotidien.','excited','bounce'],
  'p-install':   ['Vérifie que la virtualisation est activée, sinon rien ne démarre.','inspecting'],
  'a-hours':     ['Des heures sans surveillance… il vaut mieux qu\'il soit dans une bonne cage.','curious'],
  't-real':      ['Trois histoires vraies, la même année. Ça calme.','confused'],
  'k-cve':       ['Même les murs les plus solides ont des fissures. D\'où la microVM.','inspecting'],
  'k-devenv':    ['Sandboxer l\'agent, conteneuriser l\'application. Retiens la formule !','approving','nod'],
  'p-standalone':['Plus besoin de Docker Desktop : sbx se débrouille tout seul.','excited','bounce'],
  'p-first':     ['Six étapes, et la première fois seulement. Après, une commande suffit.','approving','nod'],
  'p-port':      ['Le serveur tourne dans la cage, mais on peut quand même regarder par la fenêtre.','happy'],
  'p-headless':  ['Pas d\'interface, juste du travail. Le rêve des longues nuits de code.','curious'],
  'p-harness':   ['Un agent qui se teste lui-même, c\'est un agent qu\'on peut laisser travailler.','approving','nod'],
  'z-press':     ['Tous les liens sont là, pour vérifier par toi-même.','happy'],
  'p-two':       ['L\'ancienne porte est condamnée : maintenant, c\'est `sbx`.','approving','nod'],
  'p-run':       ['`sbx run claude`, et c\'est parti.','happy','bounce'],
  'p-demo':      ['L\'agent installe, compile et teste tout seul… dans sa bulle.','happy'],
  'p-check':     ['`docker ps` sur l\'hôte : aucun conteneur de l\'agent. La preuve de l\'isolation !','excited','bounce'],
  'p-git':       ['L\'agent propose, toi tu décides.','approving','nod'],
  'p-flow':      ['Six étapes, à refaire à chaque tâche confiée à un agent.','approving'],
  'p-cloud':     ['Le cloud pour aller vite à plusieurs, le local pour le quotidien.','curious'],
  'p-good':      ['Si tu ne retiens qu\'une règle : **deny by default**.','approving','nod'],
  'p-debug':     ['Garde ce tableau sous la main le jour où ça coince.','happy'],
  'p-compare':   ['Pas parfaite, mais la sandbox est le meilleur compromis pour un agent.','approving'],
  'z-recap':     ['Six phrases, tout le cours. Bravo d\'être arrivé jusqu\'ici !','celebrate','bounce'],
  'z-eight':     ['Huit idées, tout le cours en un tableau.','approving','nod'],
  'z-future':    ['Demain, isoler un agent sera aussi normal que lancer un conteneur.','happy'],
  'z-gloss':     ['Le glossaire, pour ne plus confondre namespace et cgroup.','happy'],
  'z-src':       ['Les commandes évoluent vite : la doc officielle a le dernier mot.','approving'],
  'z-end':       ['C\'est fini ! Merci de m\'avoir suivi jusqu\'au bout.','celebrate','spin']
};
const TIPS = [
  'Astuce : appuie sur **P** pour que la présentation défile toute seule.',
  'Astuce : **O** ouvre le plan de toutes les diapos.',
  'Astuce : **F** passe en plein écran, idéal pour projeter.',
  'Astuce : **S** me cache ou me fait revenir.',
  'Astuce : sur téléphone, balaie l\'écran pour changer de diapo.'
];
/* Petites blagues : elles arrivent quelques secondes après le commentaire de certaines diapos */
const JOKE_AT = {
  'h-vm':      'Une VM, c\'est déménager avec la maison entière. Le conteneur, lui, prend juste sa valise.',
  'i-ns':      'Être PID 1, c\'est être roi… d\'un royaume d\'un seul habitant.',
  'i-layers':  'Un Dockerfile, c\'est un mille-feuille. Sauf qu\'on ne mange pas les couches. Normalement.',
  'r-net':     'Trois services, un seul YAML… et une seule indentation ratée pour tout casser.',
  'k-dind':    'Docker dans Docker : la poupée russe la plus risquée de l\'informatique.',
  'k-sock':    'Donner `docker.sock` à un agent, c\'est confier les clés de la voiture à un stagiaire très motivé.',
  'a-auto':    'Le mode YOLO porte bien son nom. On ne vit qu\'une fois… et ton dossier personnel aussi.',
  't-inject':  'Moi aussi je lis les README. Mais je n\'obéis qu\'aux gentils.',
  'c6.open':   '2013 : « Les VM, c\'est trop lourd, vive les conteneurs ! » 2025 : « Et si on remettait une petite VM autour ? » Le plus beau **rétropédalage** de l\'informatique.',
  'm-vs':      'Dix ans à nous faire quitter les VM… pour nous y ramener en version **micro**. Comme un régime qui finit en mini-burgers.',
  'm-retro':   'Sur le papier, c\'est un rétropédalage. En vrai, c\'est une marche arrière… avec ceinture de sécurité.',
  'n-cred':    'La clé ne rentre jamais dans la VM. Comme les chaussures dans le salon de ma grand-mère.',
  'p-run':     'Une commande pour lancer un agent dans une VM. En 2005, il fallait un week-end et trois cafés.',
  'z-end':     'Prochain épisode : la sandbox dans la sandbox dans la sandbox. Je plaisante. Quoique…'
};
const JOKES = [
  'Pourquoi un conteneur ne se perd jamais ? Il a toujours son **image** sur lui.',
  'Un namespace entre dans un bar. Personne ne le voit.',
  'Mon cgroup me limite à une blague par minute. Celle-ci était la dernière.',
  'J\'ai voulu faire une blague sur UDP. Pas sûr qu\'elle te parvienne.',
  'Docker a quitté les VM pour être léger… puis les sandboxes l\'y ont ramené. Moi, je change juste de couleur.',
  ...Object.values(JOKE_AT)
];
const PURPLE = '#6e3481', BLUE = '#3345D6', WATER = '#D1E4FF';

/* ---------- Construction ---------- */
let box = null, avatar = null, bubbleT = null, backT = null, typeT = null, idleT = null, lastKey = null, lastText = '', tipI = 0;
let hiddenPref = !!(window.VISITOR && window.VISITOR.pref('djaHidden'));
let docked = false, inDeck = false, jokeT = null;

function build(){
  if (!CHAR || !LIB) return false;
  box = document.createElement('div');
  box.className = 'strobi';
  box.innerHTML = `
    <div class="strobi-bubble" role="status" aria-live="polite" hidden>
      <p class="sb-text"></p>
      <div class="sb-actions"><span><button type="button" class="sb-tip">Une astuce</button><button type="button" class="sb-joke">Une blague</button></span><button type="button" class="sb-close" aria-label="Fermer la bulle">×</button></div>
    </div>
    <button type="button" class="strobi-btn" aria-label="Dja, ton guide : clique pour un commentaire"><span class="strobi-av"></span><span class="strobi-fx" aria-hidden="true"></span></button>`;
  document.body.appendChild(box);
  // dégradé radial qui sert d'onde de couleur (la « goutte d'eau »)
  const defs = document.createElement('div');
  defs.innerHTML = `<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false"><defs><radialGradient id="strobi-ripple" gradientUnits="userSpaceOnUse" cx="0" cy="-95" r="0">
    <stop offset="0" stop-color="${BLUE}"/><stop offset=".84" stop-color="${BLUE}"/><stop offset=".92" stop-color="${WATER}"/><stop offset="1" stop-color="${PURPLE}"/></radialGradient></defs></svg>`;
  document.body.appendChild(defs.firstChild);
  try {
    avatar = LIB.createAvatar(box.querySelector('.strobi-av'), {
      character: CHAR, state: 'waking', size: 'var(--strobi-size)', ariaLabel: 'Dja, le guide du cours',
      followPointer: false, paused: reduce
    });
  } catch(e) { box.remove(); box = null; return false; }
  box.querySelector('.sb-joke').addEventListener('click', joke);
  // un clic sur Dja : il bascule entre son violet d'origine et le bleu du site
  box.querySelector('.strobi-btn').addEventListener('click', toggleColor);
  box.querySelector('.strobi-btn').setAttribute('aria-label', 'Dja, ton guide : clique pour changer sa couleur');
  box.querySelector('.sb-tip').addEventListener('click', tip);
  box.querySelector('.sb-close').addEventListener('click', () => hideBubble());
  ['pointerdown','keydown','wheel','touchstart'].forEach(ev => addEventListener(ev, wake, {passive:true}));
  addEventListener('keydown', e => {
    const tg = e.target instanceof Element ? e.target : document.body;
    if ((e.key === 's' || e.key === 'S') && !e.ctrlKey && !e.metaKey && !e.altKey && !tg.closest('input,textarea,select')) window.STROBI.toggle();
  });
  armIdle();
  if (hiddenPref) box.classList.add('off');
  hookLife();
  introDone = intro();
  scheduleRelapse();
  return true;
}

/* ---------- Couleur, goutte d'eau et onde ---------- */
const wait = ms => new Promise(r => setTimeout(r, ms));
let busy = false, introDone = Promise.resolve();
let bodyColor = PURPLE;
function setBody(c){ box.style.setProperty('--strobi-fill', c); if (c[0] === '#') bodyColor = c; }
// clic : violet ↔ bleu, avec l'onde de couleur (et la goutte pour repasser au bleu)
let clicks = 0;
async function toggleColor(){
  if (busy) return;
  busy = true; clicks++;
  if (bodyColor === BLUE){
    poke('spin');
    await ripple(BLUE, PURPLE, 110, 900);
    say(clicks > 3 ? 'Tu t\'amuses bien, hein ? Moi aussi.' : 'Ma vraie couleur ! Le violet, c\'est quand même plus chic.', {state:'shy', gesture:'bounce'});
  } else {
    drop(); await wait(520);
    await ripple(PURPLE, BLUE);
    say(clicks > 3 ? 'Encore une goutte ! Je vais finir trempé.' : 'Retour au bleu Docker, assorti au décor.', {state:'happy', gesture:'bounce'});
  }
  busy = false;
}
function look(p){ try { avatar.setLookAt(p); } catch(e) {} }
function follow(on){ try { avatar.setFollowPointer(on && !reduce); } catch(e) {} }
// onde de couleur : un cercle de la nouvelle teinte s'étend depuis le point d'impact
function ripple(from, to, cy=-95, dur=1100){
  if (reduce){ setBody(to); return Promise.resolve(); }
  const g = document.getElementById('strobi-ripple'), st = g.querySelectorAll('stop');
  st[0].setAttribute('stop-color', to); st[1].setAttribute('stop-color', to); st[3].setAttribute('stop-color', from);
  g.setAttribute('cy', cy); g.setAttribute('r', 0);
  setBody('url(#strobi-ripple)');
  return new Promise(res => {
    const t0 = performance.now();
    const step = now => { const k = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - k, 3);
      g.setAttribute('r', (e * 330).toFixed(1));
      if (k < 1) requestAnimationFrame(step); else { setBody(to); res(); } };
    requestAnimationFrame(step);
  });
}
// une goutte tombe sur la tête, puis éclabousse
async function drop(){
  if (reduce) return;
  const fx = box.querySelector('.strobi-fx');
  fx.innerHTML = `<span class="sd-drop"></span>`;
  await wait(520);
  fx.innerHTML = `<span class="sd-ring"></span><span class="sd-ring r2"></span>${[0,1,2,3,4,5].map(i=>`<span class="sd-bit" style="--a:${-150 + i*24}deg"></span>`).join('')}`;
  setTimeout(() => { fx.innerHTML = ''; }, 900);
}
// arrivée : violet, il regarde autour, voit que tout est bleu, se tourne, la goutte le recolore
async function intro(){
  if (reduce){ setBody(BLUE); setState('idle'); return; }
  busy = true; setBody(PURPLE);
  await wait(700); setState('curious');
  look([-0.95, 0.05]); await wait(850);
  look([0.95, 0.05]); await wait(850);
  look([0.1, -0.85]); setState('surprised');
  say('Hmm… tout est **bleu** ici. Et moi, je suis violet.', {state:'surprised', stay:true, hold:4000});
  await wait(1700);
  poke('spin'); await wait(450);
  drop(); await wait(520);
  ripple(PURPLE, BLUE);
  setState('excited'); await wait(1150);
  look(null); follow(true); poke('bounce');
  say('Voilà, je suis assorti au décor !', {state:'happy', hold:2000});
  await wait(2300);
  busy = false;
}
// de temps en temps, sa couleur d'origine ressort… puis une goutte le remet au bleu
function scheduleRelapse(){ setTimeout(relapse, 150000 + Math.random() * 120000); }
async function relapse(){
  // pas de retour automatique s'il est déjà violet (choix fait au clic)
  if (!box || busy || roaming || bodyColor !== BLUE || box.classList.contains('off') || document.hidden || !box.querySelector('.strobi-bubble').hidden){ scheduleRelapse(); return; }
  busy = true;
  poke('spin'); await ripple(BLUE, PURPLE, 110, 900);
  say('Oups ! Ma couleur d\'origine ressort quand je pense aux VM…', {state:'shy', hold:3500});
  await wait(4200);
  drop(); await wait(520); await ripple(PURPLE, BLUE);
  say('C\'est réparé. Bleu Docker, comme neuf.', {state:'happy', gesture:'bounce'});
  busy = false; scheduleRelapse();
}
let jokeI = Math.floor(Math.random() * 5);
function joke(){ say(JOKES[jokeI++ % JOKES.length], {state:'happy', gesture:'bounce'}); }

/* ---------- Humeur et gestes ---------- */
function setState(s){ try { avatar && avatar.setState(s); } catch(e) {} }
function poke(g){ if (reduce) return; try { avatar && avatar.poke(g); } catch(e) {} }
function mood(state, gesture, hold=2600){
  clearTimeout(backT);
  if (state) setState(state);
  if (gesture) setTimeout(() => poke(gesture), 120);
  if (state && state !== 'idle') backT = setTimeout(() => setState('idle'), hold);
}

/* ---------- Bulle ---------- */
function say(text, o={}){
  if (!box) return;
  lastText = text;
  const b = box.querySelector('.strobi-bubble'), p = box.querySelector('.sb-text');
  b.hidden = false; b.classList.remove('pop-in'); void b.offsetWidth; b.classList.add('pop-in');
  clearTimeout(typeT);
  const html = md(text);
  if (reduce){ p.innerHTML = html; }
  else {
    // écriture rapide, lettre par lettre, en respectant les balises
    const plainLen = text.replace(/\*\*|`/g,'').length; let n = 0;
    const tmp = document.createElement('div'); tmp.innerHTML = html;
    const tick = () => { n += 2; p.innerHTML = cut(tmp, n); if (n < plainLen) typeT = setTimeout(tick, 16); };
    tick();
  }
  mood(o.state || 'happy', o.gesture, o.hold);
  clearTimeout(bubbleT);
  if (o.stay !== true) bubbleT = setTimeout(hideBubble, Math.max(5000, text.length * 75));
}
function cut(node, n){ // garde les n premiers caractères visibles d'un fragment HTML
  let left = n; const out = node.cloneNode(true);
  (function walk(el){ [...el.childNodes].forEach(c => { if (left <= 0){ c.remove(); return; }
    if (c.nodeType === 3){ if (c.data.length > left){ c.data = c.data.slice(0,left); left = 0; } else left -= c.data.length; } else walk(c); }); })(out);
  return out.innerHTML;
}
function hideBubble(){ if (!box) return; clearTimeout(bubbleT); box.querySelector('.strobi-bubble').hidden = true; }
function tip(){ say(TIPS[tipI++ % TIPS.length], {state:'curious', gesture:'nod'}); }

/* ---------- Veille ---------- */
let sleeping = false;
function armIdle(){ clearTimeout(idleT); idleT = setTimeout(() => { setState('bored'); idleT = setTimeout(() => { sleeping = true; setState('sleeping'); }, 45000); }, 40000); }
function wake(){ if (!box) return; if (sleeping){ sleeping = false; setState('waking'); setTimeout(() => setState('idle'), 1200); } armIdle(); }

/* ---------- Position : posé dans le héros ou flottant ---------- */
let io = null;
function dockIn(stage){
  if (!box) return;
  if (io) io.disconnect();
  undock(); // le héros vient d'être redessiné : on repart du mode flottant
  if (!stage) return;
  io = new IntersectionObserver(([e]) => { if (inDeck) return; e.isIntersecting && e.intersectionRatio > .35 ? dock(stage) : undock(); }, {threshold:[0,.35,.6]});
  io.observe(stage);
  // premier placement immédiat, sans attendre l'observateur
  const r = stage.getBoundingClientRect(), vis = Math.max(0, Math.min(r.bottom, innerHeight) - Math.max(r.top, 0));
  if (r.height && vis / r.height > .35) dock(stage);
}
function dock(stage){ if (docked && box.parentElement === stage) return; stage.appendChild(box); box.classList.add('docked'); docked = true; }
function undock(){ if (!docked && box.parentElement === document.body) return; document.body.appendChild(box); box.classList.remove('docked'); docked = false; }

/* ---------- Promenades : sur certaines diapos, Dja quitte son coin pour montrer un élément ----------
   Au moins une par chapitre. Un « metteur en scène » tire au hasard la façon d'arriver, de réagir et de repartir,
   sans répéter les dernières : Dja ne refait jamais deux fois la même chose d'affilée.
   mood oriente le tirage : calm (posé), fun (spectaculaire), shy (discret, il se cache). */
const VISITS = {
  'intro-stats': {sel:'.stat-card:last-child', mood:'fun',   state:'excited',   text:'Celui-là, c\'est mon chiffre préféré : **zéro** clé dans la sandbox !'},
  'h-vm':        {sel:'.viz', mood:'calm',  state:'inspecting', text:'Viens voir ! À gauche, chaque VM traîne son **OS invité**. À droite, les conteneurs partagent un seul noyau.'},
  'i-layers':    {sel:'.viz', mood:'calm',  state:'curious',    text:'Chaque ligne surlignée crée une couche. La verte, en haut, est la seule où le conteneur **écrit**.'},
  'k-dind':      {sel:'.viz', mood:'fun',   state:'surprised',  text:'Regarde l\'étiquette rouge `--privileged` : c\'est elle qui ouvre le noyau de l\'hôte.'},
  'k-sock':      {sel:'.viz', mood:'shy',   state:'shy',        text:'Ce petit cadre jaune, `docker.sock`, ouvre toute la machine. Je préfère rester caché…'},
  'a-risks':     {sel:'.viz', mood:'shy',   state:'surprised',  text:'Regarde les flèches rouges : secrets, fichiers, Internet, réseau local. Tout est à portée.'},
  't-inject':    {sel:'.viz', mood:'shy',   state:'surprised',  text:'Là, dans le cadre rouge : la consigne cachée. L\'agent la lit… et obéit.'},
  't-table':     {sel:'.tbl-wrap', mood:'calm', state:'inspecting', text:'Cinq menaces, cinq dégâts possibles. La suite du cours répond à chacune.'},
  'm-vs':        {sel:'.viz', mood:'fun',   state:'happy',      text:'Chaque bloc bleu a **son propre noyau**. C\'est toute la différence !'},
  's-arch':      {sel:'.viz .ctrl', anchor:'.viz', mood:'calm', state:'listening', text:'Clique sur un des deux boutons, je regarde la requête avec toi !'},
  's-run':       {sel:'.steps', mood:'fun', state:'excited', text:'Tout ça se passe en quelques secondes, à chaque `sbx run`.'},
  'n-policy':    {sel:'.sim-rows', anchor:'.viz', mood:'fun',   state:'curious',   text:'Essaie : coche `evil.example` et envoie… puis décoche-le vite !'},
  'n-cred':      {sel:'.viz', mood:'calm', state:'happy', text:'À gauche, pas de clé. À droite, la clé ajoutée. Entre les deux : le proxy de l\'hôte.'},
  'd-attack':    {sel:'.steps', mood:'fun',  state:'excited',   text:'Six murs d\'affilée. L\'attaque n\'a aucune chance !'},
  'd-res':       {sel:'.stats-grid', mood:'calm', state:'inspecting', text:'Ces chiffres viennent d\'une démonstration : compte large si tu lances plusieurs agents.'},
  'd-fix':       {sel:'.cmp-col:last-child', mood:'calm', state:'approving', text:'La colonne de droite, c\'est ta **check-list**. Garde-la en tête.'},
  'p-flow':      {sel:'.steps', mood:'fun',  state:'happy',     text:'Six étapes. Je les connais par cœur, à toi de les retenir !'},
  'z-recap':     {sel:'.recap', mood:'fun',  state:'celebrate', text:'Six phrases, et tu sais l\'essentiel. Je suis fier de toi !'}
};
// répertoire : entrées, réactions et sorties possibles selon l'humeur
const REPERTOIRE = {
  enter: {calm:['travel','rise','teleport','travel'], fun:['fall','spinEdge','travel','teleport','rise'], shy:['offscreenPeek','peek','spinEdge','sneakTravel']},
  react: {calm:['nod','lookback','lean','stretch'], fun:['spin','bounce2','celebrate','lookback'], shy:['tremble','lookback','nod','shrink']},
  exit:  ['back','offscreen','swirl','jumpOut','back']
};
const recent = {enter:[], react:[], exit:[], move:[], idle:[], rush:[], leave:[]};
// tire un élément au hasard en évitant les derniers utilisés
function pick(kind, list, memory = 2){
  const fresh = list.filter(x => !recent[kind].includes(x));
  const choice = (fresh.length ? fresh : list)[Math.floor(Math.random() * (fresh.length ? fresh.length : list.length))];
  recent[kind].unshift(choice); recent[kind].length = Math.min(recent[kind].length, memory);
  return choice;
}

/* ---- courbes d'accélération : jamais de vitesse constante ---- */
const EASE = {
  inOutCubic: t => t < .5 ? 4*t*t*t : 1 - Math.pow(-2*t + 2, 3) / 2,
  inOutSine:  t => -(Math.cos(Math.PI * t) - 1) / 2,
  outBack:    t => { const c = 1.70158, c3 = c + 1; return 1 + c3 * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); },
  outQuint:   t => 1 - Math.pow(1 - t, 5),
  inBack:     t => { const c = 1.70158; return (c + 1) * t*t*t - c * t*t; },
  inQuad:     t => t * t,
  outBounce:  t => { const n = 7.5625, d = 2.75; if (t < 1/d) return n*t*t; if (t < 2/d) return n*(t -= 1.5/d)*t + .75; if (t < 2.5/d) return n*(t -= 2.25/d)*t + .9375; return n*(t -= 2.625/d)*t + .984375; },
  anticipate: t => t < .25 ? -0.12 * Math.sin(t / .25 * Math.PI) : EASE.outBack((t - .25) / .75)
};
const MOVES = {
  hop:    {dur:[1100,1400], ease:'inOutSine',  bend:.12, hops:[3,4], hopH:[26,38], tilt:.5},
  swoop:  {dur:[900,1200],  ease:'outBack',    bend:.42, hops:[0,0], tilt:1.1},
  zigzag: {dur:[1200,1500], ease:'inOutCubic', bend:.38, s:true,   hops:[0,1], hopH:[14,18], tilt:.9},
  dash:   {dur:[650,800],   ease:'anticipate', bend:.08, hops:[0,0], tilt:1.4, squash:true},
  sneak:  {dur:[1700,2100], ease:'inOutSine',  bend:.18, hops:[5,6], hopH:[5,7], tilt:.3},
  spin:   {dur:[1100,1300], ease:'inOutCubic', bend:.30, hops:[1,1], hopH:[60,70], tilt:0, spin:true},
  curve:  {dur:[900,1150],  ease:'inOutCubic', bend:.30, hops:[0,0], tilt:.8},
  run:    {dur:[520,650],   ease:'inBack',     bend:.06, hops:[2,3], hopH:[8,12], tilt:1.6},
  leap:   {dur:[480,560],   ease:'inQuad',     bend:.05, hops:[0,0], tilt:.2, squash:true},
  drop:   {dur:[900,1050],  ease:'outBounce',  bend:0,   hops:[0,0], tilt:0},
  pop:    {dur:[700,850],   ease:'outBack',    bend:.04, hops:[0,0], tilt:.3}
};
const rnd = (a, b) => a + Math.random() * (b - a);
const rndi = (a, b) => Math.round(rnd(a, b));

let roamT = null, roamBackT = null, roamTarget = null, roamAnchor = null, roaming = false, motion = null, roamHomeRect = null, roamKey = null, roamPlace = null;
const btnEl = () => box.querySelector('.strobi-btn');
const avEl = () => box.querySelector('.strobi-av');
const bubEl = () => box.querySelector('.strobi-bubble');

function freePosition(){
  const r = avEl().getBoundingClientRect();
  const s0 = parseFloat(getComputedStyle(box).getPropertyValue('--strobi-size')) || r.width;
  roamHomeRect = {x:r.right - s0, y:r.bottom - s0, s:s0};
  box.classList.add('roaming');
  box.style.left = '0px'; box.style.top = '0px'; box.style.right = 'auto'; box.style.bottom = 'auto';
  setXY(r.left, r.top);
}
let cur = {x:0, y:0};
function setXY(x, y){ cur = {x, y}; box.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`; }
function setPose(rot, sx, sy){ btnEl().style.transform = `rotate(${rot.toFixed(2)}deg) scale(${sx.toFixed(3)}, ${sy.toFixed(3)})`; }

// trajet courbe (Bézier) : accélération, rebonds, inclinaison selon la vitesse, écrasement au départ et à l'arrivée
function fly(to, kind, o = {}){
  const m = MOVES[kind] || MOVES.curve;
  if (motion) cancelAnimationFrame(motion.raf);
  const p0 = {...cur}, p3 = to, dx = p3.x - p0.x, dy = p3.y - p0.y, dist = Math.hypot(dx, dy) || 1;
  const nx = -dy / dist, ny = dx / dist;
  const sign = (Math.random() < .5 ? -1 : 1);
  const bend = dist * m.bend * sign * rnd(.7, 1.2);
  const c1 = {x: p0.x + dx * .3 + nx * bend, y: p0.y + dy * .3 + ny * bend - dist * .08};
  const c2 = m.s ? {x: p0.x + dx * .7 - nx * bend, y: p0.y + dy * .7 - ny * bend}
                 : {x: p0.x + dx * .7 + nx * bend * .6, y: p0.y + dy * .7 + ny * bend * .6 - dist * .05};
  const dur = (o.dur || rnd(...m.dur)) * Math.min(1.25, Math.max(.75, dist / 600));
  const hops = rndi(...m.hops), hopH = m.hopH ? rnd(...m.hopH) : 0;
  const ease = EASE[m.ease];
  if (m.spin) poke('spin');
  return new Promise(res => {
    if (reduce){ setXY(p3.x, p3.y); res(); return; }
    const t0 = performance.now(); let prev = {...p0};
    const step = now => {
      const t = Math.min(1, (now - t0) / dur), e = ease(t), u = 1 - e;
      let x = u*u*u*p0.x + 3*u*u*e*c1.x + 3*u*e*e*c2.x + e*e*e*p3.x;
      let y = u*u*u*p0.y + 3*u*u*e*c1.y + 3*u*e*e*c2.y + e*e*e*p3.y;
      if (hops) y -= Math.abs(Math.sin(t * Math.PI * hops)) * hopH * (1 - t * .4);
      setXY(x, y);
      const vx = x - prev.x, vy = y - prev.y, sp = Math.min(1, Math.hypot(vx, vy) / 22);
      let sx = 1 + sp * .06, sy = 1 - sp * .05;
      if (m.ease === 'inQuad' || m.ease === 'outBounce'){ sx = 1 - sp * .08; sy = 1 + sp * .12; } // étiré en chute
      if (t < .1 && m.squash) { sx = 1.12; sy = .86; }
      if (t > .9) { const k = (t - .9) / .1; sx = 1 + Math.sin(k * Math.PI) * .1; sy = 1 - Math.sin(k * Math.PI) * .12; }
      setPose(Math.max(-16, Math.min(16, vx * m.tilt)), sx, sy);
      if (o.onFrame) o.onFrame(x, y);
      prev = {x, y};
      if (t < 1) motion.raf = requestAnimationFrame(step); else { setPose(0, 1, 1); motion = null; res(); }
    };
    motion = {raf: requestAnimationFrame(step)};
  });
}

/* ---- placement ---- */
function contentRects(slide){
  const sel = '.txt h2,.body p,.points li,.note,.viz,.tbl-wrap,.term,.bl .lead,.bl h2,.bl-card,.stat-card,.cmp-col,.cmp-vs,.cmp-foot,.steps li,.recap li,.gloss div,.srcs li,.key-t,.key-s,.chap,.cover h1,.cover p,.ctrl';
  return [...slide.querySelectorAll(sel)].map(e => e.getBoundingClientRect()).filter(r => r.width && r.height);
}
const overlap = (a, b) => Math.max(0, Math.min(a.x + a.s, b.right) - Math.max(a.x, b.left)) * Math.max(0, Math.min(a.y + a.s, b.bottom) - Math.max(a.y, b.top));
const arrowZone = () => { const H = innerHeight; return innerWidth > 980 ? {top:H/2 - 60, bottom:H/2 + 60} : {top:H - 90, bottom:H}; };
// une place libre à côté ou en dessous de l'élément ; sinon null
function freePlace(T, slide, pref, S){
  const W = innerWidth, H = innerHeight, g = 16, top = 72, bottom = H - S - 12;
  const midY = T.top + T.height / 2 - S / 2;
  const below = [{x: T.left + T.width * .5 - S / 2, y: T.bottom + g}, {x: T.right - S, y: T.bottom + g}, {x: T.left, y: T.bottom + g}];
  const side  = [{x: T.right + g, y: midY}, {x: T.left - S - g, y: midY}, {x: T.right + g, y: T.bottom - S}, {x: T.left - S - g, y: T.bottom - S}];
  const cands = pref === 'below' ? [...below, ...side] : Math.random() < .5 ? [...side, ...below] : [...below, ...side];
  const rects = contentRects(slide);
  for (const c of cands){
    if (c.x < 8 || c.x > W - S - 8 || c.y < top || c.y > bottom) continue;
    const a = {x: c.x, y: c.y, s: S};
    if (overlap(a, T) > 0) continue;
    if (rects.reduce((sum, r) => sum + overlap(a, r), 0) < S * S * .04) return {mode:'free', x: c.x, y: c.y};
  }
  return null;
}
// derrière l'élément : il dépasse d'un bord (droite, gauche ou bas)
function peekPlace(T, S){
  const W = innerWidth, H = innerHeight, y = Math.max(80, Math.min(H - S - 12, T.top + T.height * rnd(.2, .55) - S / 2));
  const edges = [];
  if (T.right + S * .6 < W - 8) edges.push('right');
  if (T.left - S * .6 > 8) edges.push('left');
  if (T.bottom + S * .5 < H - 8) edges.push('bottom');
  const edge = edges.length ? edges[Math.floor(Math.random() * edges.length)] : 'right';
  if (edge === 'right') return {mode:'peek', edge, x: T.right - S * .38, y, hx: T.right - S - 4, hy: y};
  if (edge === 'left')  return {mode:'peek', edge, x: T.left - S * .62, y, hx: T.left + 4, hy: y};
  const x = Math.max(8, Math.min(W - S - 8, T.left + T.width * rnd(.15, .75) - S / 2));
  return {mode:'peek', edge:'bottom', x, y: T.bottom - S * .4, hx: x, hy: T.bottom - S - 4};
}
// tout à droite de l'écran, à moitié sorti du cadre, à une hauteur qui ne gêne ni le contenu ni la flèche
function edgePlace(T, slide, S){
  const W = innerWidth, H = innerHeight, x = W - S * .62, az = arrowZone(), rects = contentRects(slide);
  const ys = [T.top, T.top + T.height / 2 - S / 2, 110, H - S - 24, H * .3].map(y => Math.max(80, Math.min(H - S - 12, y)));
  let best = null, bestHit = Infinity;
  for (const y of ys){
    if (y + S > az.top && y < az.bottom) continue;
    const hit = rects.reduce((s, r) => s + overlap({x, y, s:S}, r), 0);
    if (hit < bestHit){ best = y; bestHit = hit; }
  }
  return {mode:'edge', x, y: best ?? 110};
}
function clipBehind(p, S, tgt){
  if (!p || p.mode !== 'peek' || !tgt) { avEl().style.clipPath = ''; return; }
  const T = tgt.getBoundingClientRect();
  let ins = '0 0 0 0';
  if (p.edge === 'right')  ins = `0 0 0 ${Math.max(0, Math.min(S, T.right - cur.x))}px`;
  if (p.edge === 'left')   ins = `0 ${Math.max(0, Math.min(S, cur.x + S - T.left))}px 0 0`;
  if (p.edge === 'bottom') ins = `${Math.max(0, Math.min(S, T.bottom - cur.y))}px 0 0 0`;
  avEl().style.clipPath = `inset(${ins})`;
}

/* ---- petits effets de corps (anticipation, disparition, tourbillon) ---- */
const anim = (el, frames, o) => new Promise(res => { if (reduce){ res(); return; } const a = el.animate(frames, o); a.onfinish = res; setTimeout(res, (o.duration || 400) * (o.iterations || 1) + 150); });
const vanish = on => anim(btnEl(), on ? [{transform:'scale(1)', opacity:1},{transform:'scale(1.15,.7)', opacity:1, offset:.35},{transform:'scale(.1)', opacity:0}]
                                       : [{transform:'scale(.1)', opacity:0},{transform:'scale(1.15,.8)', opacity:1, offset:.6},{transform:'scale(1)', opacity:1}],
                                  {duration: on ? 380 : 480, easing:'cubic-bezier(.3,1.3,.5,1)', fill:'forwards'});
const swirl = on => anim(btnEl(), on ? [{transform:'rotate(0) scale(1)', opacity:1},{transform:'rotate(-25deg) scale(1.1,.9)', offset:.2},{transform:'rotate(560deg) scale(.05)', opacity:0}]
                                     : [{transform:'rotate(-560deg) scale(.05)', opacity:0},{transform:'rotate(20deg) scale(1.12)', opacity:1, offset:.75},{transform:'rotate(0) scale(1)', opacity:1}],
                                {duration: on ? 620 : 700, easing: on ? 'cubic-bezier(.5,0,.75,0)' : 'cubic-bezier(.2,.9,.3,1.2)', fill:'forwards'});
const crouch = () => anim(btnEl(), [{transform:'scale(1)'},{transform:'scale(1.12,.82)'},{transform:'scale(1)'}], {duration:260, easing:'ease-in-out'}); // anticipation avant un saut
const clearAnims = () => { btnEl().getAnimations().forEach(a => a.cancel()); avEl().getAnimations().forEach(a => a.cancel()); };
function sparkle(){ if (reduce) return; const fx = box.querySelector('.strobi-fx'); fx.innerHTML = `<span class="sd-ring"></span><span class="sd-ring r2"></span>`; setTimeout(() => { fx.innerHTML = ''; }, 800); }

/* ---- réactions une fois sur place ---- */
async function react(kind, key){
  const T = (roamTarget || roamAnchor)?.getBoundingClientRect();
  const lookTarget = () => { if (!T) return; const S = avEl().getBoundingClientRect(); const cx = (T.left + T.right) / 2 - (S.left + S.width / 2), cy = (T.top + T.bottom) / 2 - (S.top + S.height / 2), n = Math.hypot(cx, cy) || 1; look([cx / n, cy / n]); };
  lookTarget();
  const still = () => roamKey === key;
  if (kind === 'nod') poke('nod');
  if (kind === 'spin') poke('spin');
  if (kind === 'bounce2'){ poke('bounce'); await wait(520); if (still()) poke('bounce'); }
  if (kind === 'celebrate'){ setState('celebrate'); poke('spin'); await wait(700); if (still()) poke('bounce'); }
  if (kind === 'lookback'){ await wait(1300); if (!still()) return; look([0, .15]); poke('nod'); await wait(1100); if (still()) lookTarget(); }
  if (kind === 'lean'){ const sgn = T && T.left > cur.x ? 1 : -1; anim(btnEl(), [{transform:'rotate(0)'},{transform:`rotate(${12*sgn}deg)`}], {duration:500, easing:'cubic-bezier(.3,1.4,.5,1)', fill:'forwards'}); }
  if (kind === 'tremble') anim(avEl(), [{transform:'translateX(0)'},{transform:'translateX(-3px)'},{transform:'translateX(3px)'},{transform:'translateX(0)'}], {duration:120, iterations:7});
  if (kind === 'stretch') anim(btnEl(), [{transform:'scale(1)'},{transform:'scale(.94,1.12)'},{transform:'scale(1.05,.95)'},{transform:'scale(1)'}], {duration:900, easing:'ease-in-out'});
  if (kind === 'shrink') anim(btnEl(), [{transform:'scale(1)'},{transform:'scale(.85)'},{transform:'scale(.92)'}], {duration:600, easing:'ease-out', fill:'forwards'});
}

/* ---- entrées ---- */
const outSide = () => cur.x + 75 > innerWidth / 2 ? innerWidth + 40 : -200; // le bord d'écran le plus proche
async function enter(kind, v, anchor, slide, S, key){
  const T = () => anchor.getBoundingClientRect();
  const stop = () => roamKey !== key;
  let p;
  switch (kind){
    case 'offscreenPeek': // il file hors de l'écran… et ressort de derrière l'élément
      crouch(); await wait(200);
      await fly({x: outSide(), y: cur.y - rnd(20, 80)}, 'run'); if (stop()) return null;
      await wait(rnd(250, 500)); if (stop()) return null;
      /* falls through */
    case 'peek':
      p = peekPlace(T(), S);
      if (kind === 'peek'){ await vanish(true); if (stop()) return null; }
      setXY(p.hx, p.hy); clipBehind(p, S, anchor); clearAnims(); btnEl().style.opacity = '';
      await fly({x: p.x, y: p.y}, Math.random() < .5 ? 'sneak' : 'curve', {dur: rnd(900, 1500), onFrame: () => clipBehind(p, S, anchor)});
      return p;
    case 'spinEdge': // il tourne sur lui-même, disparaît, et réapparaît tout à droite de l'écran
      p = edgePlace(T(), slide, S);
      poke('spin'); await swirl(true); if (stop()) return null;
      setXY(p.x, p.y); await wait(rnd(150, 350)); if (stop()) return null;
      await swirl(false); clearAnims(); return p;
    case 'fall': // il saute hors du haut de l'écran et retombe à côté de l'élément
      p = freePlace(T(), slide, Math.random() < .5 ? 'below' : 'side', S); if (!p) return enter('peek', v, anchor, slide, S, key);
      crouch(); await wait(220);
      await fly({x: cur.x - rnd(-40, 40), y: -S - 80}, 'leap'); if (stop()) return null;
      setXY(p.x, -S - 60); await wait(rnd(200, 420)); if (stop()) return null;
      await fly({x: p.x, y: p.y}, 'drop'); return p;
    case 'rise': // il plonge sous l'écran et remonte sous l'élément
      p = freePlace(T(), slide, 'below', S); if (!p) return enter('peek', v, anchor, slide, S, key);
      await fly({x: cur.x, y: innerHeight + 40}, 'leap'); if (stop()) return null;
      setXY(p.x, innerHeight + 30); await wait(rnd(200, 380)); if (stop()) return null;
      await fly({x: p.x, y: p.y}, 'pop'); return p;
    case 'teleport': // pouf : il s'écrase et réapparaît à côté de l'élément
      p = freePlace(T(), slide, 'side', S); if (!p) return enter('spinEdge', v, anchor, slide, S, key);
      await vanish(true); if (stop()) return null;
      setXY(p.x, p.y); clearAnims(); btnEl().style.opacity = '0';
      await wait(rnd(120, 300)); sparkle(); await vanish(false); clearAnims(); btnEl().style.opacity = ''; return p;
    case 'sneakTravel':
    case 'travel':
    default:
      p = freePlace(T(), slide, Math.random() < .5 ? 'below' : 'side', S); if (!p) return enter('peek', v, anchor, slide, S, key);
      if (Math.random() < .5) { crouch(); await wait(220); }
      await fly({x: p.x, y: p.y}, kind === 'sneakTravel' ? 'sneak' : pick('move', ['hop','swoop','zigzag','dash','curve','spin'], 3));
      return p;
  }
}

async function roamTo(key, v){
  const slide = document.querySelector('#dStage .slide');
  const target = slide && slide.querySelector(v.sel);
  const anchor = (slide && v.anchor && slide.querySelector(v.anchor)) || target;
  if (!target || box.classList.contains('off') || busy) return false;
  hideBubble(); roaming = true; roamTarget = target; roamAnchor = anchor; roamKey = key;
  let T = anchor.getBoundingClientRect();
  if (T.top < 70 || T.bottom > innerHeight - 30){ anchor.scrollIntoView({block:'center', behavior: reduce ? 'auto' : 'smooth'}); await wait(500); if (roamKey !== key) return true; }
  const S = innerWidth < 700 ? 112 : 150;
  follow(false);
  freePosition();
  box.style.setProperty('--strobi-size', S + 'px');
  setState(v.state === 'shy' ? 'shy' : 'excited');
  const mood = v.mood || 'calm';
  const how = pick('enter', REPERTOIRE.enter[mood], 3);
  box.dataset.enter = how;
  const p = await enter(how, v, anchor, slide, S, key);
  if (!p || roamKey !== key) return true;
  p.S = S; roamPlace = p;
  // bulle : au-dessus s'il y a la place, sinon en dessous ; ouverte vers le centre de l'écran
  box.classList.toggle('roam-left', p.mode !== 'edge' && p.x + S / 2 < innerWidth / 2);
  box.classList.toggle('roam-below', p.y < 190);
  bubEl().style.right = p.mode === 'edge' ? (S * .38 + 10) + 'px' : '';
  target.classList.add('strobi-spot');
  say(v.text, {state: v.state || 'happy', stay:true, hold:6000});
  react(pick('react', REPERTOIRE.react[mood]), key);
  roamBackT = setTimeout(() => roamHome(false), Math.max(7000, v.text.length * 85));
  return true;
}

async function roamHome(fast){
  clearTimeout(roamT); clearTimeout(roamBackT);
  if (roamTarget) roamTarget.classList.remove('strobi-spot');
  const p = roamPlace, home = roamHomeRect, tgt = roamAnchor || roamTarget;
  roamTarget = null; roamAnchor = null; roamPlace = null; roamKey = null;
  if (!roaming) return;
  roaming = false;
  hideBubble(); look(null);
  const finish = () => {
    if (motion){ cancelAnimationFrame(motion.raf); motion = null; }
    clearAnims();
    ['left','top','right','bottom','transform','opacity'].forEach(k => box.style[k] = '');
    box.style.removeProperty('--strobi-size'); btnEl().style.transform = ''; btnEl().style.opacity = ''; avEl().style.clipPath = ''; bubEl().style.right = '';
    box.classList.remove('roaming', 'roam-left', 'roam-below');
    follow(true); setState('idle');
  };
  if (fast || reduce || !home){ finish(); return; }
  const back = () => roaming; // une nouvelle promenade a commencé entre-temps
  let how = p && p.mode === 'peek' && tgt && tgt.isConnected && Math.random() < .6 ? 'peekBack' : pick('exit', REPERTOIRE.exit);
  if (p && p.mode === 'edge' && how === 'offscreen') how = 'slideOut';
  box.dataset.exit = how;
  avEl().style.clipPath = how === 'peekBack' ? avEl().style.clipPath : '';
  if (how === 'peekBack'){ await fly({x: p.hx, y: p.hy}, 'curve', {dur:650, onFrame: () => clipBehind(p, p.S, tgt)}); }
  else if (how === 'slideOut'){ await fly({x: innerWidth + 30, y: cur.y}, 'run'); }
  else if (how === 'offscreen'){ crouch(); await wait(200); await fly({x: outSide(), y: cur.y + rnd(-60, 30)}, 'run'); }
  else if (how === 'swirl'){ poke('spin'); await swirl(true); }
  else if (how === 'jumpOut'){
    crouch(); await wait(220);
    await fly({x: cur.x, y: -p.S - 80}, 'leap'); if (back()) return;
    box.style.removeProperty('--strobi-size'); setXY(home.x, -home.s - 60); await wait(rnd(250, 450)); if (back()) return;
    await fly({x: home.x, y: home.y}, 'drop'); if (!back()) finish(); return;
  }
  else { // back : retour en courbe, avec un mouvement tiré au hasard
    box.style.removeProperty('--strobi-size');
    await fly({x: home.x, y: home.y}, pick('move', ['hop','swoop','zigzag','curve','dash'], 3));
    if (!back()) finish(); return;
  }
  if (back()) return;
  // il réapparaît dans son coin avec un petit « pop »
  finish(); btnEl().style.opacity = '0'; await wait(rnd(150, 350)); sparkle(); await vanish(false); clearAnims(); btnEl().style.opacity = '';
}
addEventListener('resize', () => roamHome(true));

/* ---------- Vie au repos : petits gestes au hasard, réactions au survol et à la navigation ---------- */
let lifeT = null, lastNav = [], rushSaid = 0;
function idleLife(){
  clearTimeout(lifeT);
  lifeT = setTimeout(async () => {
    if (box && !roaming && !busy && !sleeping && !box.classList.contains('off') && !document.hidden){
      const a = pick('idle', ['glance','glance2','hopSmall','lookSlide','lookUser','stretch','tilt','breathOut'], 3);
      if (a === 'glance' || a === 'glance2'){ follow(false); look([rnd(-1, 1), rnd(-.6, .3)]); await wait(rnd(700, 1300)); if (a === 'glance2'){ look([rnd(-1, 1), rnd(-.6, .3)]); await wait(800); } if (!roaming) { look(null); follow(true); } }
      if (a === 'hopSmall') poke('bounce');
      if (a === 'lookSlide'){ const el = document.querySelector('#dStage .viz, #dStage h2, .hero h1'); if (el){ const r = el.getBoundingClientRect(), s = avEl().getBoundingClientRect(); const cx = (r.left + r.right) / 2 - (s.left + s.width / 2), cy = (r.top + r.bottom) / 2 - (s.top + s.height / 2), n = Math.hypot(cx, cy) || 1; follow(false); look([cx / n, cy / n]); setState('curious'); await wait(1600); if (!roaming){ look(null); follow(true); setState('idle'); } } }
      if (a === 'lookUser'){ follow(false); look([0, .2]); setState('happy'); await wait(1400); if (!roaming){ look(null); follow(true); setState('idle'); } }
      if (a === 'stretch') anim(btnEl(), [{transform:'scale(1)'},{transform:'scale(.93,1.14)', offset:.45},{transform:'scale(1.06,.94)', offset:.75},{transform:'scale(1)'}], {duration:1100, easing:'ease-in-out'});
      if (a === 'tilt'){ const d = Math.random() < .5 ? -1 : 1; anim(btnEl(), [{transform:'rotate(0)'},{transform:`rotate(${9*d}deg)`, offset:.4},{transform:`rotate(${9*d}deg)`, offset:.7},{transform:'rotate(0)'}], {duration:1400, easing:'ease-in-out'}); }
      if (a === 'breathOut') anim(btnEl(), [{transform:'scale(1)'},{transform:'scale(1.07)'},{transform:'scale(.97,1.02)'},{transform:'scale(1)'}], {duration:1300, easing:'ease-in-out'});
    }
    idleLife();
  }, rnd(6000, 13000));
}
function hookLife(){
  const b = btnEl();
  b.addEventListener('pointerenter', () => { if (roaming || busy) return; follow(false); look([0, .25]); setState(Math.random() < .5 ? 'shy' : 'happy'); poke('nod'); });
  b.addEventListener('pointerleave', () => { if (roaming || busy) return; look(null); follow(true); setState('idle'); });
  idleLife();
}
// navigation très rapide : il proteste gentiment
function noteNav(){
  const now = Date.now(); lastNav = lastNav.filter(t => now - t < 3000); lastNav.push(now);
  if (lastNav.length >= 5 && now - rushSaid > 60000 && !roaming){ rushSaid = now; lastNav = [];
    setTimeout(() => say(pick('rush', ['Wouah, doucement ! Je n\'ai même pas le temps de lire.','Tu cours après un train ? Moi j\'ai le tournis.','Hé, attends-moi !'], 2), {state:'confused', gesture:'spin'}), 300); }
}

/* ---------- Cacher / rappeler Dja (touche S) : il dit au revoir et part, puis revient en saluant ---------- */
const BYE = ['Au revoir ! Appuie sur **S** pour me rappeler.', 'Je vais faire une petite sieste. **S** pour me réveiller !', 'Je file ! Tu sais où me trouver : touche **S**.', 'À plus tard ! Je reste dans les parages.'];
const HELLO = ['Me revoilà !', 'Coucou, c\'est encore moi !', 'Tu m\'as appelé ? J\'arrive !', 'De retour, et en pleine forme.'];
const LEAVE = {
  // il saute hors de l'écran par la droite, en petits bonds
  hop:   [{transform:'translate(0,0)'},{transform:'translate(40px,-34px)', offset:.18},{transform:'translate(90px,0)', offset:.36},{transform:'translate(150px,-30px)', offset:.55},{transform:'translate(220px,0)', offset:.72},{transform:'translate(420px,-20px)'}],
  // il s'écrase puis plonge vers le bas
  sink:  [{transform:'translateY(0) scale(1)'},{transform:'translateY(6px) scale(1.15,.8)', offset:.25},{transform:'translateY(-30px) scale(.9,1.1)', offset:.45},{transform:'translateY(260px) scale(.95,1.05)'}],
  // il tourne sur lui-même et rétrécit
  swirl: [{transform:'rotate(0) scale(1)', opacity:1},{transform:'rotate(-20deg) scale(1.1,.9)', offset:.2},{transform:'rotate(600deg) scale(.05)', opacity:0}]
};
let toggling = false;
async function toggleVisible(){
  if (!box || toggling) return;
  toggling = true;
  const hidden = box.classList.contains('off');
  const how = pick('leave', ['hop','sink','swirl'], 2);
  const btn = btnEl();
  if (!hidden){
    // départ : il dit au revoir, fait un signe, puis s'en va
    roamHome(true); clearAnims();
    say(BYE[Math.floor(Math.random() * BYE.length)], {state:'happy', stay:true});
    poke('nod'); await wait(reduce ? 400 : 1700);
    hideBubble();
    if (!reduce){
      await anim(btn, [{transform:'scale(1)'},{transform:'scale(1.12,.84)'},{transform:'scale(1)'}], {duration:240, easing:'ease-in-out'}); // élan
      await anim(btn, LEAVE[how], {duration: how === 'hop' ? 1100 : 750, easing: how === 'sink' ? 'cubic-bezier(.5,0,.8,.4)' : 'cubic-bezier(.45,.05,.55,.95)', fill:'forwards'});
    }
    box.classList.add('off'); clearAnims();
    window.VISITOR?.setPref('djaHidden', true);
  } else {
    // retour : il revient par le même genre de chemin, à l'envers, puis salue
    box.classList.remove('off');
    window.VISITOR?.setPref('djaHidden', false);
    if (!reduce){
      await anim(btn, [...LEAVE[how]].reverse().map((k, i, a) => ({...k, offset: k.offset !== undefined ? 1 - k.offset : undefined})).map(k => { if (k.offset === undefined) delete k.offset; return k; }),
                 {duration: how === 'hop' ? 1000 : 700, easing:'cubic-bezier(.2,.8,.3,1.1)'});
      clearAnims();
      await anim(btn, [{transform:'scale(1)'},{transform:'scale(1.1,.88)'},{transform:'scale(1)'}], {duration:260, easing:'ease-out'}); // atterrissage
    }
    say(HELLO[Math.floor(Math.random() * HELLO.length)], {state:'excited', gesture: Math.random() < .5 ? 'bounce' : 'spin'});
  }
  toggling = false;
}

/* ---------- API pour la présentation ---------- */
window.STROBI = {
  ready: false,
  onHome(info){
    if (!box) return; roamHome(true); inDeck = false; box.classList.remove('in-deck');
    dockIn(document.querySelector('[data-strobi-dock]'));
    const t = info.seen === 0 ? 'Salut ! Je suis **Dja**. Chaque rond du chemin est une diapo : clique dessus, ou lance la présentation.'
      : info.seen >= info.total ? 'Tu as tout vu ! Tu peux revoir n\'importe quelle diapo du chemin.'
      : `Bon retour ! Tu as vu ${info.pct} % du cours. On reprend à « ${info.next} » ?`;
    lastKey = null;
    introDone.then(() => setTimeout(() => { if (!inDeck) say(t, {state: info.seen ? 'happy' : 'excited', gesture:'bounce'}); }, info.first ? 300 : 250));
  },
  onSlide(key){
    if (!box) return;
    if (!inDeck){ inDeck = true; if (io) io.disconnect(); undock(); box.classList.add('in-deck'); }
    if (key === lastKey) return; lastKey = key; noteNav();
    clearTimeout(jokeT); roamHome(true);
    introDone.then(() => {
      if (lastKey !== key) return;
      const c = SAY[key], v = VISITS[key];
      let delay = Math.max(5500, (c ? c[0].length : 0) * 70);
      if (v){
        // promenade : il laisse la diapo s'afficher, puis part montrer l'élément
        hideBubble();
        roamT = setTimeout(() => { if (lastKey === key) roamTo(key, v).then(ok => { if (!ok && lastKey === key && c) say(c[0], {state:c[1], gesture:c[2]}); }); }, 1300);
        delay = 1300 + 1600 + Math.max(7000, v.text.length * 85) + 1600;
      } else if (c) say(c[0], {state:c[1], gesture:c[2]}); else hideBubble();
      if (JOKE_AT[key]) jokeT = setTimeout(() => { if (lastKey === key && !busy && !roaming) say(JOKE_AT[key], {state:'happy', gesture:'bounce'}); }, delay);
    });
  },
  say(text, o){ say(text, o || {}); },
  hint(text){ if (box && !inDeck) say(text, {state:'curious', hold:1500}); },
  toggle(){ toggleVisible(); }
};
window.STROBI.ready = build();

/* ---------- Petit Dja de l'en-tête : il regarde simplement à gauche, puis à droite ---------- */
(function brandAvatar(){
  const el = document.getElementById('brandAv');
  if (!el || !CHAR || !LIB) return;
  let mini;
  try { mini = LIB.createAvatar(el, {character: CHAR, state: 'idle', size: 40, ariaLabel: 'Dja', followPointer: false, paused: reduce}); } catch(e) { return; }
  if (reduce) return;
  const spots = [[-0.9, 0.05], [0, 0.1], [0.9, 0.05], [0, 0.1]];
  let i = 0;
  setInterval(() => { try { mini.setLookAt(spots[i++ % spots.length]); } catch(e) {} }, 1600);
})();
})();
