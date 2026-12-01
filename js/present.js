/* Sandboxes d'agents IA : moteur de présentation (accueil, diaporama, plan, lecture auto, notes). */
(function(){
'use strict';
const D = window.DECK, DIAG = window.DIAG, DINIT = window.DIAG_INIT;
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = (s, r=document) => r.querySelector(s);
const $$ = (s, r=document) => [...r.querySelectorAll(s)];
const esc = s => String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const md = s => esc(s).replace(/\*\*(.+?)\*\*/g,'<strong>$1</strong>').replace(/`(.+?)`/g,'<code>$1</code>');
const plain = s => String(s||'').replace(/\*\*|`/g,'');
const icon = (id, cls='') => `<svg class="${cls}" aria-hidden="true"><use href="#${id}"/></svg>`;
const partOf = c => D.parts.find(p => p.id === c.part);

/* ---------- Diapositives à plat ---------- */
const SL = [{t:'cover', ch:null}];
D.chapters.forEach((c, ci) => {
  if (c.part) SL.push({t:'chapter', ch:c, ci});
  c.slides.forEach((s, k) => SL.push({...s, ch:c, ci, k}));
});
const chStart = c => SL.findIndex(s => s.ch === c);
const slideTitle = s => s.t==='cover' ? D.title : s.t==='chapter' ? s.ch.title : s.t==='end' ? 'Fin' : plain(s.title || s.text);
let chapterNo = 0; D.chapters.forEach(c => { if (c.part) c.no = ++chapterNo; });

/* ---------- Progression du visiteur (js/store.js) ----------
   Le moteur travaille avec des numéros de diapo ; le stockage, lui, garde des identifiants stables. */
const ST = window.VISITOR;
const idOf = i => { const s = SL[i]; return !s ? null : s.t === 'cover' ? 'cover' : s.t === 'chapter' ? s.ch.id + '.open' : s.id; };
const ID2I = new Map(SL.map((s, i) => [idOf(i), i]));
const idxOf = id => ID2I.has(id) ? ID2I.get(id) : -1;
let S = { last:0, seen:[], theme:null };
function loadS(){
  S.seen = [...ST.seenIds()].map(idxOf).filter(i => i >= 0);
  S.last = Math.max(0, idxOf(ST.lastId()));
  S.theme = ST.pref('theme');
}
const save = () => { ST.saveProgress(S.seen.map(idOf), idOf(S.last)); ST.setPref('theme', S.theme); };
// ancienne version du site : progression par numéros de diapo, convertie une seule fois
{ const old = ST.legacy(); if (old){ ST.saveProgress(old.seen.map(idOf), idOf(old.last)); } }
loadS();
ST.onChange(() => { loadS(); applyTheme(); if (deck.hidden) renderHome(); });
function applyTheme(){ if (S.theme) document.documentElement.setAttribute('data-theme', S.theme); else document.documentElement.removeAttribute('data-theme'); }
applyTheme();
function toggleTheme(){ const dark = S.theme ? S.theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches; S.theme = dark ? 'light' : 'dark'; applyTheme(); save(); }
$$('[data-theme-toggle]').forEach(b => b.addEventListener('click', toggleTheme));

/* ======================= Accueil ======================= */
const view = $('#view');
function renderHome(){
  const total = SL.length;
  view.innerHTML = `
  <div class="hero"><div class="wrap">
    <div>
      <div class="about-docker"><span>Un cours sur</span><svg class="dk" viewBox="0 0 4584.78 757.78" role="img" aria-label="Docker"><use href="#dk-combo"/></svg><span class="tag">Sandboxes</span></div>
      <h1>De Docker aux agents IA. <em>Toute l'histoire, en images.</em></h1>
      <p class="lead">Une présentation complète : comment fonctionnent les conteneurs, puis comment Docker Sandboxes isole un agent IA dans une microVM. Chaque notion a son animation.</p>
      <div class="btn-row">
        <button class="btn dark" type="button" data-go="${S.last>0?S.last:0}">${S.last>0?`Reprendre à la diapo ${S.last+1}`:'Lancer la présentation'}</button>
        ${S.last>0?'<button class="btn light" type="button" data-go="0">Depuis le début</button>':'<button class="btn light" type="button" data-scroll="chapitres">Voir les chapitres</button>'}
      </div>
      <div class="meta"><div><b>2</b>parties</div><div><b>${chapterNo}</b>chapitres</div><div><b>${total}</b>diapositives</div><div><b>${Object.keys(DIAG).length}</b>animations</div></div>
    </div>
    <div class="stage" aria-hidden="true">
      <div class="strobi-dock" data-strobi-dock></div>
      <div class="float-chip chip-a">${icon('i-layers-k')}namespaces + cgroups</div>
      <div class="float-chip chip-b">${icon('i-key')}clés hors VM</div>
      <div class="float-chip chip-c">$ sbx run claude</div>
    </div>
  </div></div>
  <div class="wrap home" id="chapitres">
    <div class="path-col">${restartCtl()}
      ${groups().map(g => `<section class="part" aria-label="${esc(g.label)}">
        <div class="part-head"><span class="tag" style="color:${g.color}">${esc(g.kicker)}</span><h2>${esc(g.label)}</h2></div>
        ${g.chapters.map(c => chapterPath(c, g)).join('')}
      </section>`).join('')}
    </div>
    ${sidebar()}
  </div>`;
  $$('[data-go]', view).forEach(b => b.addEventListener('click', () => go(+b.dataset.go)));
  $$('[data-scroll]', view).forEach(b => b.addEventListener('click', () => $('#'+b.dataset.scroll).scrollIntoView({behavior: reduce?'auto':'smooth'})));
  $('[data-auto-start]', view)?.addEventListener('click', () => { go(S.last > 0 ? S.last : 0); startAuto(); });
  bindRestart(view);
  bindSession(view);
  if (window.STROBI){ const n = (S.seen||[]).length; window.STROBI.onHome({seen:n, total:SL.length, pct:Math.round(n/SL.length*100), next:slideTitle(SL[S.last||0]), first:!homeShown}); homeShown = true; }
}
let homeShown = false;

/* ---------- Bouton discret : recommencer tout ou le chapitre ---------- */
function restartCtl(){
  return `<div class="restart"><button type="button" class="rs-handle" aria-label="Recommencer" title="Recommencer">${icon('i-replay')}</button>
    <div class="rs-menu" role="group" aria-label="Recommencer"><button type="button" data-rs="chapter">Recommencer ce chapitre</button><button type="button" data-rs="all">Remettre la progression à zéro</button></div></div>`;
}
function bindRestart(root){
  $$('[data-rs]', root).forEach(b => b.addEventListener('click', () => {
    const i = cur >= 0 ? cur : (S.last || 0), s = SL[i];
    b.blur();
    if (b.dataset.rs === 'all'){
      // remise à zéro de la progression uniquement : on reste où l'on est, rien ne se lance
      S.seen = []; S.last = 0; save();
      if (deck.hidden) renderHome();           // l'accueil se redessine : 0 %, chemin vierge, bulle « Commencer »
      setTimeout(() => window.STROBI?.say('Progression remise à **zéro** ! Tout le chemin est à refaire.', {state:'excited', gesture:'spin'}), 450);
    } else {
      const start = s && s.ch && s.ch.id !== 'intro' ? chStart(s.ch) : 0;
      if (cur === start){ window.STROBI?.say('On est déjà au début du chapitre !', {state:'happy', gesture:'nod'}); return; }
      go(start, -1);
      setTimeout(() => window.STROBI?.say('Allez, on reprend ce chapitre depuis le début.', {state:'approving', gesture:'nod'}), 2600);
    }
  }));
}

/* ---------- Chemin vertical façon Duolingo ---------- */
const seen = () => new Set(S.seen || []);
function groups(){
  const intro = D.chapters.filter(c => !c.part && c.id === 'intro'), outro = D.chapters.filter(c => !c.part && c.id !== 'intro');
  return [
    {kicker:'Pour commencer', label:'Introduction', color:'var(--launch)', u:'#FF6A3D', ud:'#D9502A', ink:'#101010', chapters:intro},
    ...D.parts.map((p,pi) => ({kicker:`Partie ${pi+1}`, label:p.title, color:p.color, u:p.color, ud:p.id==='p1'?'#2335C8':'#3649E7', ink:p.ink, chapters:D.chapters.filter(c=>c.part===p.id)})),
    {kicker:'Pour finir', label:'Conclusion', color:'var(--launch)', u:'#FF6A3D', ud:'#D9502A', ink:'#101010', chapters:outro}
  ];
}
const TYPE_ICON = {learn:'i-eye', term:'i-term', table:'i-plan-w', bullets:'i-layers', key:'i-bolt-w', compare:'i-net', steps:'i-branch', stats:'i-gauge', recap:'i-trophy', glossary:'i-folder', sources:'i-folder', end:'i-trophy', chapter:'i-play-w'};
const OFFS = [0,-60,-92,-56,10,66,90,50,-10];
// fiche d'info d'un nœud : type de diapo, titre, résumé, état
const TYPE_LABEL = {cover:'Couverture', chapter:'Ouverture du chapitre', learn:'Explication', term:'Terminal', table:'Tableau', bullets:'Cartes', compare:'Comparaison', steps:'Étapes', stats:'Chiffres clés', key:'Idée clé', recap:'Récapitulatif', glossary:'Glossaire', sources:'Sources', end:'Fin'};
function slideSummary(s){
  if (s.t === 'cover') return 'Le titre du cours et ses deux parties.';
  if (s.t === 'chapter') return s.ch.desc;
  const raw = plain(s.lead || (s.body && s.body[0]) || s.sub || s.text || (s.items || []).map(i => Array.isArray(i) ? i[0] : i).join(' · ') || (s.rows || []).map(r => r[0]).join(' · '));
  return raw.length > 120 ? raw.slice(0, 117).replace(/\s+\S*$/, '') + '…' : raw;
}
function nodeTip(s, k, done){
  const kind = s.t === 'learn' && s.diagram ? 'Schéma animé' : TYPE_LABEL[s.t] || 'Diapo';
  return `<span class="tip" role="tooltip"><span class="tip-k mono">Diapo ${k+1} · ${kind}</span><b>${esc(s.t==='chapter' ? s.ch.title : s.t==='cover' ? D.title : slideTitle(s))}</b><span class="tip-t">${esc(slideSummary(s))}</span><span class="tip-s ${done?'ok':''}">${done ? '✓ Déjà vue' : 'Pas encore vue'} · clic pour l'ouvrir</span></span>`;
}
function chapterPath(c, g){
  const a = chStart(c), sn = seen();
  const idx = []; for (let k = a; k < a + c.slides.length + (c.part?1:0); k++) idx.push(k);
  if (c.id === 'intro') idx.unshift(0); // la couverture ouvre le chemin
  const doneN = idx.filter(k => sn.has(k)).length;
  const resume = S.last;
  const firstNode = sn.size ? resume : 0;
  return `<div class="unit" style="--u:${g.u};--ud:${g.ud}">
    <div class="unit-banner" style="color:${g.ink}">
      <div><small>${c.no?`Chapitre ${c.no} · `:''}${idx.length} diapos${doneN?` · ${doneN} vues`:''}</small><h3>${esc(c.title)}</h3><p>${esc(c.desc)}</p></div>
      <button class="btn ${g.ink==='#FFFDFA'?'light':'dark'} sm" type="button" data-go="${idx[0]}">${doneN===idx.length?'Revoir':doneN?'Continuer':'Commencer'}</button>
    </div>
    <ol class="path">${idx.map((k,j) => {
      const s = SL[k], isCur = k === firstNode, done = sn.has(k) && !isCur;
      const ic = done ? 'i-check' : s.t==='cover' ? 'i-play-w' : s.t==='learn' && !s.diagram ? 'i-layers' : (TYPE_ICON[s.t] || 'i-eye');
      const label = s.t==='chapter' ? 'Ouverture' : s.t==='cover' ? 'Couverture' : slideTitle(s);
      return `<li class="node ${done?'done':''} ${isCur?'current':''} ${s.t==='recap'||s.t==='end'?'boss':''}" style="--x:${OFFS[(j + (c.no||0)*2) % OFFS.length]}px">
        ${isCur?`<span class="bubble">${sn.size?'Reprendre':'Commencer'}</span>`:''}
        <button type="button" data-go="${k}" aria-label="Diapo ${k+1} : ${esc(label)}${done?', vue':''}">${icon(ic)}</button>
        <span class="lbl">${esc(label)}</span>${nodeTip(s, k, sn.has(k))}</li>`;
    }).join('')}</ol></div>`;
}
/* ---------- Session du visiteur et code de reprise (changer d'appareil sans compte) ----------
   Le code contient seulement : la version, une empreinte du plan du cours, la dernière diapo et les diapos vues (1 bit chacune). */
const FP = (() => { let h = 0; SL.forEach((s, i) => { for (const c of idOf(i)) h = (h * 31 + c.charCodeAt(0)) >>> 0; }); return h & 0xffff; })();
const b64u = bytes => btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const unb64u = str => Uint8Array.from(atob(str.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((str.length + 3) % 4)), c => c.charCodeAt(0));
function exportCode(){
  const bits = new Uint8Array(Math.ceil(SL.length / 8));
  S.seen.forEach(i => { bits[i >> 3] |= 1 << (i & 7); });
  return 'SBX-' + b64u([1, FP >> 8, FP & 255, S.last >> 8, S.last & 255, ...bits]);
}
function importCode(code){
  const m = String(code || '').trim().match(/^SBX-([A-Za-z0-9_-]+)$/i);
  if (!m) return {ok:false, msg:'Code non reconnu : il commence par « SBX- ».'};
  let b; try { b = unb64u(m[1]); } catch(e) { return {ok:false, msg:'Ce code est incomplet. Recopie-le en entier.'}; }
  if (b[0] !== 1 || b.length < 5) return {ok:false, msg:'Ce code vient d\'une autre version du site.'};
  const fp = (b[1] << 8) | b[2], last = (b[3] << 8) | b[4], got = [];
  for (let i = 0; i < SL.length; i++) if (b[5 + (i >> 3)] & (1 << (i & 7))) got.push(i);
  S.seen = [...new Set([...S.seen, ...got])]; S.last = Math.min(last, SL.length - 1); save();
  return {ok:true, msg:`Progression reprise : ${got.length} diapo${got.length > 1 ? 's' : ''} vue${got.length > 1 ? 's' : ''}.${fp !== FP ? ' Le cours a changé depuis : quelques diapos peuvent différer.' : ''}`};
}
function sessionCard(){
  const inf = ST.info();
  return `<div class="card session">
    <div class="head"><h3>Ta session</h3><span class="tag mono" title="Identifiant anonyme de ce navigateur">${inf.short}</span></div>
    <p class="muted">Visite n° ${inf.visits} · ${inf.totalMin} min au total${inf.prev ? ` · visite précédente ${inf.prev}` : ''}</p>
    <p class="muted small">Pas de compte : ta progression reste dans ce navigateur, rien n'est envoyé.${inf.persistent ? '' : ' Ici, le stockage est bloqué : elle sera perdue à la fermeture.'}</p>
    <details class="resume"><summary>Continuer sur un autre appareil</summary>
      <p class="muted small">Copie ce code, puis colle-le sur l'autre appareil.</p>
      <div class="code-row"><input id="resumeOut" readonly value="${exportCode()}" aria-label="Ton code de reprise"><button class="btn sm" type="button" data-copy>Copier</button></div>
      <div class="code-row"><input id="resumeIn" placeholder="SBX-…" aria-label="Coller un code de reprise" autocomplete="off" spellcheck="false"><button class="btn ghost sm" type="button" data-import>Reprendre</button></div>
      <p class="resume-msg" aria-live="polite"></p>
      <button class="linkish" type="button" data-forget>Effacer toutes mes données de ce navigateur</button>
    </details></div>`;
}
function bindSession(root){
  const msg = $('.resume-msg', root); if (!msg) return;
  const say = (t, ko) => { msg.textContent = t; msg.classList.toggle('ko', !!ko); };
  $('[data-copy]', root).addEventListener('click', async () => {
    const i = $('#resumeOut', root);
    try { await navigator.clipboard.writeText(i.value); say('Code copié.'); } catch(e) { i.focus(); i.select(); say('Code sélectionné : fais Ctrl+C.'); }
  });
  $('#resumeIn', root).addEventListener('keydown', e => { if (e.key === 'Enter') $('[data-import]', root).click(); });
  $('[data-import]', root).addEventListener('click', () => {
    const r = importCode($('#resumeIn', root).value); say(r.msg, !r.ok);
    if (r.ok) setTimeout(() => { renderHome(); window.STROBI?.say('Te revoilà ! J\'ai retrouvé ta progression.', {state:'happy', gesture:'bounce'}); }, 1400);
  });
  const f = $('[data-forget]', root);
  f.addEventListener('click', () => {
    if (f.dataset.armed !== '1'){ f.dataset.armed = '1'; f.textContent = 'Confirmer : tout effacer (progression, préférences, sessions)'; f.classList.add('armed'); return; }
    ST.forget(); loadS(); applyTheme(); renderHome();
    window.STROBI?.say('Tout est effacé. Pour ce navigateur, tu es un tout nouveau visiteur !', {state:'surprised', gesture:'spin'});
  });
}
function sidebar(){
  const sn = seen(), total = SL.length, pct = Math.round(sn.size / total * 100), circ = 2 * Math.PI * 26;
  const words = [['Deny by default','Tout le trafic sortant est bloqué, sauf les domaines autorisés avec `sbx policy allow`.'],['microVM','Une machine virtuelle très légère, avec son propre noyau, qui démarre en quelques secondes.'],['Namespace','Fonction du noyau Linux qui donne à un processus sa propre vue du système.'],['cgroup','Fonction du noyau Linux qui limite CPU, mémoire et E/S.'],['Injection de prompt','Instruction malveillante cachée dans des données lues par un agent.'],['Exfiltration','Sortie non autorisée de données hors du système.'],['Couche d\'image','Résultat en lecture seule d\'une instruction du Dockerfile.']];
  const w = words[Math.floor(Date.now()/864e5) % words.length];
  return `<aside class="side">
    <div class="card overall">
      <svg class="ring" viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="26" fill="none" stroke="var(--line)" stroke-width="8"/><circle cx="32" cy="32" r="26" fill="none" stroke="var(--flux)" stroke-width="8" stroke-linecap="round" stroke-dasharray="${circ}" stroke-dashoffset="${circ*(1-pct/100)}" transform="rotate(-90 32 32)"/></svg>
      <div><h3>${pct} % vu</h3><p class="muted">${sn.size} diapo${sn.size>1?'s':''} sur ${total}</p></div>
    </div>
    ${sessionCard()}
    <div class="card">
      <h3>Présenter</h3>
      <p class="muted" style="margin:6px 0 14px">${S.last>0?`Dernière diapo : ${esc(slideTitle(SL[S.last]))}.`:'Lance le diaporama, ou laisse-le défiler tout seul.'}</p>
      <div class="side-btns"><button class="btn sm" type="button" data-go="${S.last>0?S.last:0}">${S.last>0?'Reprendre':'Lancer'}</button><button class="btn ghost sm" type="button" data-auto-start>${icon('i-play')}Lecture auto</button></div>
    </div>
    <div class="card">
      <h3>Raccourcis</h3>
      <dl class="keys"><div><dt>→ Espace</dt><dd>suivante</dd></div><div><dt>←</dt><dd>précédente</dd></div><div><dt>P</dt><dd>lecture auto</dd></div><div><dt>O</dt><dd>plan</dd></div><div><dt>N</dt><dd>notes pour l'oral</dd></div><div><dt>F</dt><dd>plein écran</dd></div><div><dt>S</dt><dd>cacher Dja</dd></div></dl>
    </div>
    <div class="card word"><span class="mono">// mot clé du jour</span><h3>${esc(w[0])}</h3><p>${md(w[1])}</p></div>
  </aside>`;
}

/* ======================= Diaporama ======================= */
const deck = $('#deck'), stageEl = $('#dStage');
let cur = -1, timer = null, auto = false, autoT0 = 0, autoDur = 0;

function go(i, dir){
  i = Math.max(0, Math.min(SL.length-1, i));
  location.hash = 's-' + (i+1);
  if (deck.hidden) openDeck();
  show(i, dir ?? (i >= cur ? 1 : -1));
}
function openDeck(){ deck.hidden = false; document.body.style.overflow = 'hidden'; }
function closeDeck(){
  deck.hidden = true; document.body.style.overflow = ''; stopAuto(); cur = -1;
  if (document.fullscreenElement) document.exitFullscreen().catch(()=>{});
  history.replaceState(null,'',location.pathname+location.search); renderHome();
}
function show(i, dir){
  if (i === cur) return;
  cur = i; S.last = i; S.seen = S.seen || []; if (!S.seen.includes(i)) S.seen.push(i); save();
  const s = SL[i];
  const el = document.createElement('div');
  el.className = 'slide ' + (reduce ? '' : dir > 0 ? 'in-next' : 'in-prev') + ' s-' + s.t;
  el.setAttribute('role','group'); el.setAttribute('aria-roledescription','diapositive'); el.setAttribute('aria-label', `${i+1} sur ${SL.length} : ${slideTitle(s)}`);
  R[s.t](s, el);
  hiClear();
  stageEl.replaceChildren(el);
  mountViz(el); mountTerm(el, s);
  window.STROBI?.onSlide(s.t === 'cover' ? 'cover' : s.t === 'chapter' ? s.ch.id + '.open' : (s.id || s.ch.id + '.' + s.k));
  $('.d-body').scrollTop = 0;
  // en-tête
  const p = s.ch && partOf(s.ch);
  $('#dWhere').innerHTML = s.ch ? `<span class="dot" style="background:${p?p.color:'var(--launch)'}"></span>${s.ch.no?`Chapitre ${s.ch.no} · `:''}${esc(s.ch.title)}` : 'Couverture';
  $('#dCount').textContent = `${i+1} / ${SL.length}`;
  $$('#dSegs i').forEach((seg, k) => {
    const c = D.chapters[k], a = chStart(c), b = a + c.slides.length + (c.part?1:0);
    seg.firstChild.style.width = i >= b ? '100%' : i < a ? '0%' : ((i - a + 1) / (b - a) * 100) + '%';
    seg.classList.toggle('on', i >= a && i < b);
  });
  $('#dPrev').disabled = i === 0; $('#dNext').disabled = i === SL.length - 1;
  $$('#dOverview [data-go]').forEach(b => b.toggleAttribute('aria-current', +b.dataset.go === i));
  if (auto) armAuto();
}
function next(){ if (cur < SL.length-1) go(cur+1, 1); else if (auto) stopAuto(); }
function prev(){ if (cur > 0) go(cur-1, -1); }

/* ---------- Lecture automatique ---------- */
function durationOf(s){
  const words = plain([s.title, s.text, s.sub, s.lead, ...(s.body||[]), ...(s.points||[]), ...((s.items||[]).flat()), ...((s.rows||[]).flat())].join(' ')).split(/\s+/).length;
  let d = 3500 + words * 260;
  if (s.diagram) d += 3500; if (s.t === 'term') d += s.lines.length * 1600;
  return Math.min(d, 26000);
}
function armAuto(){
  clearTimeout(timer); autoDur = durationOf(SL[cur]); autoT0 = performance.now();
  const bar = $('#dAutoBar'); bar.style.transition = 'none'; bar.style.width = '0%';
  requestAnimationFrame(() => { bar.style.transition = `width ${autoDur}ms linear`; bar.style.width = '100%'; });
  timer = setTimeout(next, autoDur);
}
function startAuto(){ auto = true; $('#dAuto').setAttribute('aria-pressed','true'); $('#dAuto use').setAttribute('href','#i-pause'); $('#dAutoBar').hidden = false; armAuto(); }
function stopAuto(){ auto = false; clearTimeout(timer); $('#dAuto').setAttribute('aria-pressed','false'); $('#dAuto use').setAttribute('href','#i-play'); $('#dAutoBar').hidden = true; }

/* ---------- Plan ---------- */
function buildOverview(){
  $('#dOverview .ov-in').innerHTML = D.chapters.map(c => {
    const p = partOf(c), a = chStart(c);
    const items = (c.part ? [{t:'chapter'}] : []).concat(c.slides);
    return `<section class="ov-ch"><h3><span class="dot" style="background:${p?p.color:'var(--launch)'}"></span>${c.no?`<span class="mono">${String(c.no).padStart(2,'0')}</span>`:''}${esc(c.title)}</h3>
      <div class="ov-list">${items.map((s,k)=>`<button type="button" data-go="${a+k}"><span class="mono">${a+k+1}</span>${esc(s.t==='chapter'?'Ouverture du chapitre':slideTitle({...s,ch:c}))}</button>`).join('')}</div></section>`;
  }).join('');
  $$('#dOverview [data-go]').forEach(b => b.addEventListener('click', () => { toggleOverview(false); go(+b.dataset.go); }));
}
function toggleOverview(on){ const o = $('#dOverview'); o.hidden = on === undefined ? !o.hidden : !on; $('#dPlan').setAttribute('aria-pressed', String(!o.hidden)); if (!o.hidden) $('#dOverview [aria-current]')?.scrollIntoView({block:'center'}); }
function toggleNotes(){ document.body.classList.toggle('notes'); $('#dNotes').setAttribute('aria-pressed', String(document.body.classList.contains('notes'))); }
function toggleFull(){ const el = document.documentElement; if (document.fullscreenElement) document.exitFullscreen().catch(()=>{}); else if (el.requestFullscreen) el.requestFullscreen().catch(()=>{}); }

/* ======================= Rendus de diapositives ======================= */
const st = (i) => `style="--i:${i}"`;
const R = {};
R.cover = (s, el) => {
  el.innerHTML = `<div class="cover">
    <div class="cv-txt">
      <div class="about-docker r" ${st(0)}><span>Un cours sur</span><svg class="dk" viewBox="0 0 4584.78 757.78" role="img" aria-label="Docker"><use href="#dk-combo"/></svg></div>
      <h1 class="r" ${st(1)}>De Docker aux <em>Docker Sandboxes</em></h1>
      <p class="r" ${st(2)}>Comment fonctionne un conteneur, et comment isoler un agent IA dans une microVM.</p>
      <div class="cv-parts r" ${st(3)}>${D.parts.map((p,i)=>`<span style="background:${p.color};color:${p.ink}">Partie ${i+1} · ${esc(p.title)}</span>`).join('')}</div>
      <p class="hint r" ${st(4)}>→ ou Espace pour avancer · P lecture auto · O plan · F plein écran · S cacher Dja</p>
    </div>
    <div class="cv-art" aria-hidden="true"><div class="cv-box"><svg viewBox="0 0 24 24"><use href="#i-box"/></svg></div>
      <span class="orb o1">namespaces</span><span class="orb o2">microVM</span><span class="orb o3">proxy</span><span class="orb o4">cgroups</span></div></div>`;
};
R.chapter = (s, el) => {
  const p = partOf(s.ch);
  el.style.setProperty('--u', p.color); el.style.setProperty('--ui', p.ink);
  el.innerHTML = `<div class="chap">
    <div class="chap-num" aria-hidden="true">${String(s.ch.no).padStart(2,'0')}</div>
    <div class="chap-txt">
      <span class="tag r" ${st(0)}>Partie ${D.parts.indexOf(p)+1} · ${esc(p.title)}</span>
      <h2 class="r" ${st(1)}>${esc(s.ch.title)}</h2>
      <p class="r" ${st(2)}>${esc(s.ch.desc)}</p>
      <ol class="chap-list">${s.ch.slides.map((x,k)=>`<li class="r" ${st(3+k*.6)}><button type="button" class="chap-go" data-go="${chStart(s.ch)+1+k}">${esc(slideTitle({...x,ch:s.ch}))}</button></li>`).join('')}</ol>
    </div></div>`;
  $$('.chap-go', el).forEach(b => b.addEventListener('click', () => go(+b.dataset.go)));
};
function textBlock(s){
  let k = 1;
  return `<div class="txt"><h2 class="r" ${st(0)}>${md(s.title)}</h2>
    ${s.body?`<div class="body">${s.body.map(p=>`<p class="r" ${st(k++)}>${md(p)}</p>`).join('')}</div>`:''}
    ${s.points?`<ul class="points">${s.points.map(p=>`<li class="r" ${st(k++ * .7 + 1)}><span>${md(p)}</span></li>`).join('')}</ul>`:''}
    ${s.note?`<div class="note r" ${st(k++)}>${md(s.note)}</div>`:''}
    ${s.prof?`<div class="teacher"><b>Note pour l'oral</b>${md(s.prof)}</div>`:''}</div>`;
}
function vizBlock(name){ return DIAG[name] ? `<div class="viz r" ${st(1)} data-viz="${name}"><div class="viz-in"></div><div class="ctrl"><button class="btn ghost sm replay" type="button" data-replay>${icon('i-replay')}Rejouer</button></div></div>` : ''; }
R.learn = (s, el) => { el.innerHTML = `<div class="c-learn ${s.diagram?'':'solo'}">${textBlock(s)}${s.diagram?vizBlock(s.diagram):''}</div>`; };
R.bullets = (s, el) => {
  el.innerHTML = `<div class="bl">${s.kicker?`<span class="tag r" ${st(0)} style="color:var(--base)">${esc(s.kicker)}</span>`:''}
    <h2 class="r" ${st(.5)}>${md(s.title)}</h2>${s.lead?`<p class="lead r" ${st(1)}>${md(s.lead)}</p>`:''}
    <div class="bl-grid ${s.tone||''}" style="--n:${s.items.length}">${s.items.map((it,k)=>`<div class="bl-card pop" ${st(1.5+k*.55)}><span class="bl-n mono">${String(k+1).padStart(2,'0')}</span><b>${md(it[0])}</b><span>${md(it[1])}</span></div>`).join('')}</div></div>`;
};
R.stats = (s, el) => {
  el.innerHTML = `<div class="bl"><h2 class="r" ${st(0)}>${md(s.title)}</h2><div class="stats-grid">${s.items.map((it,k)=>`<div class="stat-card pop" ${st(1+k*.6)}><b data-count="${esc(it[0])}">${esc(it[0])}</b><span>${md(it[1])}</span></div>`).join('')}</div></div>`;
  if (!reduce) $$('[data-count]', el).forEach((b,k) => { const m = b.dataset.count.match(/^(\d+)(.*)$/); if (!m) return; const n = +m[1], rest = m[2]; if (n < 2) return; const t0 = performance.now() + 400 + k*360;
    const tick = now => { if (!b.isConnected) return; const p = Math.min(1, Math.max(0,(now - t0) / 900)); b.textContent = Math.round(n * (1 - Math.pow(1-p,3))) + rest; if (p < 1) requestAnimationFrame(tick); }; b.textContent = '0'+rest; requestAnimationFrame(tick); });
};
R.compare = (s, el) => {
  const col = (c, side) => `<div class="cmp-col ${c.tone||''}"><h3 class="r" ${st(1)}>${esc(c.title)}</h3><ul>${c.items.map((x,k)=>`<li class="slide-${side}" ${st(1.6+k*.5)}>${md(x)}</li>`).join('')}</ul></div>`;
  el.innerHTML = `<div class="bl"><h2 class="r" ${st(0)}>${md(s.title)}</h2><div class="cmp">${col(s.left,'l')}<div class="cmp-vs pop" ${st(1.2)}>vs</div>${col(s.right,'r')}</div>${s.foot?`<p class="cmp-foot r" ${st(4)}>${md(s.foot)}</p>`:''}</div>`;
};
R.table = (s, el) => {
  el.innerHTML = `<div class="bl"><h2 class="r" ${st(0)}>${md(s.title)}</h2><div class="tbl-wrap r" ${st(.6)}><table class="tbl"><thead><tr>${s.head.map(h=>`<th scope="col">${esc(h)}</th>`).join('')}</tr></thead>
    <tbody>${s.rows.map((r,i)=>`<tr style="animation-delay:${.35+i*.16}s">${r.map(x=>`<td>${md(x)}</td>`).join('')}</tr>`).join('')}</tbody></table></div></div>`;
};
R.term = (s, el) => {
  el.innerHTML = `<div class="c-learn">${textBlock({title:s.title, body:s.body})}<div class="r" ${st(1)}><div class="term"><div class="bar-t"><i></i><i></i><i></i><span>terminal</span></div><pre></pre></div><div class="ctrl"><button class="btn ghost sm replay" type="button" data-replay>${icon('i-replay')}Rejouer</button></div></div></div>`;
};
R.key = (s, el) => {
  // les mots apparaissent un par un
  let w = 0;
  const words = md(s.text).split(/(<strong>.*?<\/strong>|\s+)/).filter(x => x && x.trim()).map(x => `<span class="w" style="--i:${(w++)*.1}">${x}</span>`).join(' ');
  el.innerHTML = `<div class="key">${s.kicker?`<span class="tag r" ${st(0)}>${esc(s.kicker)}</span>`:''}<p class="key-t">${words}</p>${s.sub?`<p class="key-s r" style="--i:${w*.1+.4}">${md(s.sub)}</p>`:''}</div>`;
};
R.steps = (s, el) => {
  const item = (it, k) => {
    const ch = it[3] && D.chapters.find(c => c.id === it[3]);
    const more = ch ? `${ch.desc} ${ch.slides.length + 1} diapos.` : it[2] || '';
    const inner = `<span class="st-dot mono">${k+1}</span><b>${md(it[0])}</b><small>${md(it[1])}</small>${more ? `<span class="st-more">${md(more)}${ch ? '<em>Ouvrir le chapitre →</em>' : ''}</span>` : ''}`;
    return `<li class="pop ${ch ? 'is-link' : ''}" ${st(.8+k*.45)}>${ch ? `<button type="button" class="st-go" data-go="${chStart(ch)}">${inner}</button>` : inner}</li>`;
  };
  el.innerHTML = `<div class="bl"><h2 class="r" ${st(0)}>${md(s.title)}</h2><ol class="steps" style="--n:${s.items.length}"><span class="steps-line" aria-hidden="true"></span>${s.items.map(item).join('')}</ol></div>`;
  $$('.st-go', el).forEach(b => b.addEventListener('click', () => go(+b.dataset.go)));
  el.querySelector('.steps-line').style.setProperty('--dur', (s.items.length*.45+.8)+'s');
};
R.recap = (s, el) => {
  el.innerHTML = `<div class="bl"><h2 class="r" ${st(0)}>${md(s.title)}</h2><ul class="recap">${s.items.map((x,k)=>`<li class="r" ${st(1+k*.8)}><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11" class="rc-bg"/><path d="m6.5 12.5 3.5 3.5 7.5-8" class="rc-ck" style="animation-delay:${1.3+k*.8*.18}s"/></svg><span>${md(x)}</span></li>`).join('')}</ul></div>`;
};
R.glossary = (s, el) => {
  el.innerHTML = `<div class="bl"><h2 class="r" ${st(0)}>${md(s.title)}</h2><dl class="gloss">${s.items.map((it,k)=>`<div class="pop" ${st(.8+k*.3)}><dt>${esc(it[0])}</dt><dd>${md(it[1])}</dd></div>`).join('')}</dl></div>`;
};
R.sources = (s, el) => {
  el.innerHTML = `<div class="bl"><h2 class="r" ${st(0)}>Sources</h2><ul class="srcs">${D.sources.map((x,k)=>`<li class="r" ${st(.8+k*.4)}><a href="${x[1]}" target="_blank" rel="noopener">${esc(x[0])}</a><span class="mono">${esc(x[1].replace('https://',''))}</span></li>`).join('')}</ul>
    <p class="cmp-foot r" ${st(4)}>Les commandes <code>sbx</code> et certaines fonctions réseau évoluent vite : vérifie la documentation officielle avant un usage réel.</p></div>`;
};
R.end = (s, el) => {
  el.innerHTML = `<div class="key end"><p class="key-t r" ${st(.4)}>${md(s.text)}</p>
    <div class="btn-row r" ${st(1.2)} style="justify-content:center"><button class="btn" type="button" data-restart>Recommencer</button><button class="btn ghost" type="button" data-home>Retour à l'accueil</button></div></div>`;
  $('[data-restart]', el).addEventListener('click', () => go(0, -1));
  $('[data-home]', el).addEventListener('click', closeDeck);
};

/* ---------- Schémas et terminaux ---------- */
function mountViz(el){
  $$('[data-viz]', el).forEach(v => {
    const name = v.dataset.viz, inner = $('.viz-in', v);
    const run = () => { inner.innerHTML = DIAG[name]();
      if (reduce) $$('animateMotion,animateTransform,animate', inner).forEach(a => { if (a.tagName === 'animateMotion') a.parentElement.remove(); else a.remove(); });
      if (DINIT[name]) DINIT[name](inner, reduce); };
    run(); $('[data-replay]', v).addEventListener('click', run);
  });
}
function mountTerm(el, s){
  if (s.t !== 'term') return;
  const pre = $('pre', el); let tm = null;
  const full = s.lines.map(l => (l.comment ? `<span class="c">${esc(l.c)}</span>` : `<span class="p">$</span> ${esc(l.c)}`) + (l.o ? '\n' + l.o.map(o=>`<span class="o">${esc(o)}</span>`).join('\n') : '')).join('\n');
  function play(){
    clearTimeout(tm);
    if (reduce){ pre.innerHTML = full; return; }
    let li = 0, ci = 0, html = '';
    const step = () => {
      if (!pre.isConnected) return;
      if (li >= s.lines.length){ pre.innerHTML = html + '<span class="caret"></span>'; return; }
      const l = s.lines[li];
      if (ci === 0) html += l.comment ? '<span class="c">' : '<span class="p">$</span> ';
      if (ci < l.c.length){ ci++; pre.innerHTML = html + esc(l.c.slice(0,ci)) + '<span class="caret"></span>'; tm = setTimeout(step, 14 + Math.random()*22); return; }
      html += esc(l.c) + (l.comment ? '</span>' : '');
      if (l.o) html += '\n' + l.o.map(o=>`<span class="o">${esc(o)}</span>`).join('\n');
      html += '\n'; li++; ci = 0; pre.innerHTML = html + '<span class="caret"></span>'; tm = setTimeout(step, 320);
    };
    pre.innerHTML = ''; tm = setTimeout(step, 500);
  }
  play(); $('[data-replay]', el).addEventListener('click', play);
}

/* ======================= Contrôles ======================= */
/* ---------- Survol avec intention : l'effet ne part qu'après ~0,5 s d'arrêt ---------- */
const HI_SEL = '.bl-card, .stat-card, .cmp-col, .steps li, .recap li, .gloss > div, .points li, .tbl tbody tr, .srcs li, .chap-list li, svg.dg .hi';
const HI_DELAY = 500;
let hiPending = null, hiLeave = null, hiGroup = null;
const hiGroupOf = it => it.closest('svg.dg') || it.parentElement;
const hiSiblings = g => g.matches('svg') ? [...g.querySelectorAll('.hi')] : [...g.children].filter(c => c.matches(HI_SEL));
function hiActivate(it){
  const g = hiGroupOf(it);
  if (hiGroup && hiGroup !== g) hiClear();
  hiGroup = g;
  hiSiblings(g).forEach(s => { s.classList.toggle('hi-on', s === it); s.classList.toggle('hi-dim', s !== it); });
}
function hiClear(){
  clearTimeout(hiPending); clearTimeout(hiLeave);
  if (hiGroup) hiSiblings(hiGroup).forEach(s => s.classList.remove('hi-on', 'hi-dim'));
  hiGroup = null;
}
stageEl.addEventListener('pointerover', e => {
  const it = e.target.closest(HI_SEL); if (!it || !stageEl.contains(it)) return;
  clearTimeout(hiLeave);
  // déjà en mode survol dans ce groupe : on suit la souris sans attendre
  if (hiGroup && hiGroupOf(it) === hiGroup){ hiActivate(it); return; }
  clearTimeout(hiPending);
  hiPending = setTimeout(() => hiActivate(it), e.pointerType === 'touch' ? 0 : HI_DELAY);
});
stageEl.addEventListener('pointerout', e => {
  const it = e.target.closest(HI_SEL); if (!it) return;
  const to = e.relatedTarget instanceof Element ? e.relatedTarget.closest(HI_SEL) : null;
  if (to === it) return;
  clearTimeout(hiPending);
  if (!to || !hiGroup || hiGroupOf(to) !== hiGroup) hiLeave = setTimeout(hiClear, 200);
});

$('#dSegs').innerHTML = D.chapters.map(c => `<i title="${esc(c.title)}" style="--w:${c.slides.length + (c.part?1:0)}"><b></b></i>`).join('');
$$('#dSegs i').forEach((seg,k) => seg.addEventListener('click', () => go(chStart(D.chapters[k]))));
$('#dClose').addEventListener('click', closeDeck);
$('#dPrev').addEventListener('click', prev);
$('#dNext').addEventListener('click', next);
$('#dAuto').addEventListener('click', () => auto ? stopAuto() : startAuto());
$('#dPlan').addEventListener('click', () => toggleOverview());
$('#dNotes').addEventListener('click', toggleNotes);
$('#dFull').addEventListener('click', toggleFull);
$('#dOverview').addEventListener('click', e => { if (e.target.id === 'dOverview') toggleOverview(false); });
buildOverview();
$$('.d-tools .icon-btn, #dClose, .top-actions .icon-btn').forEach(b => { if (!b.dataset.tip) b.dataset.tip = (b.getAttribute('aria-label') || '').replace(/ \((.)\)$/, ' · touche $1'); });
{ const r = document.createElement('div'); r.innerHTML = restartCtl(); deck.appendChild(r.firstElementChild); bindRestart(deck); }

// balayage tactile
let tx = null, ty = null;
deck.addEventListener('touchstart', e => { const t = e.touches[0]; tx = t.clientX; ty = t.clientY; }, {passive:true});
deck.addEventListener('touchend', e => { if (tx === null) return; const t = e.changedTouches[0], dx = t.clientX - tx, dy = t.clientY - ty; tx = null;
  if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5 && !e.target.closest('.viz,.tbl-wrap,.term,.sim')) dx < 0 ? next() : prev(); }, {passive:true});

document.addEventListener('keydown', e => {
  if (deck.hidden) return;
  const tg = e.target instanceof Element ? e.target : document.body;
  if (tg.closest('input,textarea,select')) return;
  const k = e.key;
  if (k === 'Escape'){ if (!$('#dOverview').hidden) toggleOverview(false); else closeDeck(); return; }
  if (k === 'ArrowRight' || k === 'PageDown' || (k === ' ' && !tg.closest('button,a'))){ e.preventDefault(); next(); }
  else if (k === 'ArrowLeft' || k === 'PageUp'){ e.preventDefault(); prev(); }
  else if (k === 'Home'){ e.preventDefault(); go(0); }
  else if (k === 'End'){ e.preventDefault(); go(SL.length-1); }
  else if (k === 'p' || k === 'P'){ auto ? stopAuto() : startAuto(); }
  else if (k === 'o' || k === 'O'){ toggleOverview(); }
  else if (k === 'n' || k === 'N'){ toggleNotes(); }
  else if (k === 'f' || k === 'F'){ toggleFull(); }
});

/* ---------- Routage ---------- */
function route(){
  const m = location.hash.match(/^#s-(\d+)$/);
  if (m){ const i = Math.max(0, Math.min(SL.length-1, +m[1]-1)); if (deck.hidden) openDeck(); show(i, i >= cur ? 1 : -1); }
  else { if (!deck.hidden){ deck.hidden = true; document.body.style.overflow = ''; stopAuto(); cur = -1; } renderHome(); }
}
window.addEventListener('hashchange', route);
$('#navStart').addEventListener('click', () => go(S.last > 0 ? S.last : 0));
route();
})();
