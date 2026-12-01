/* Visiteurs sans compte : tout reste dans le navigateur du visiteur, rien n'est envoyé à un serveur.
   - un identifiant anonyme, tiré au hasard à la première visite
   - des sessions : une nouvelle session commence après 30 minutes d'inactivité
   - le temps passé (onglet visible seulement)
   - la progression, enregistrée par identifiant de diapo (elle résiste aux ajouts de diapos)
   - les préférences (thème, Dja caché)
   Si le stockage est bloqué (navigation très restreinte), tout fonctionne quand même, en mémoire. */
(function(){
'use strict';
const KEY = 'sbl:v2', SID = 'sbl:sid', GAP = 30 * 60 * 1000, MAX_SESSIONS = 30, BEAT = 15000;
const now = () => Date.now();
const uid = () => (crypto && crypto.randomUUID ? crypto.randomUUID() : 'v-' + Math.random().toString(36).slice(2) + now().toString(36));

let persistent = true;
const ls = {
  get(k){ try { return localStorage.getItem(k); } catch(e) { persistent = false; return null; } },
  set(k, v){ try { localStorage.setItem(k, v); return true; } catch(e) { persistent = false; return false; } },
  del(k){ try { localStorage.removeItem(k); } catch(e) {} }
};
const ss = {
  get(k){ try { return sessionStorage.getItem(k); } catch(e) { return null; } },
  set(k, v){ try { sessionStorage.setItem(k, v); } catch(e) {} }
};

function fresh(){
  return { v:2, visitor:{ id: uid(), since: now() }, progress:{ seen:[], last:null, updated:0 },
           prefs:{ theme:null, djaHidden:false }, sessions:[], totalMs:0 };
}
function valid(s){ return s && s.v === 2 && s.visitor && s.progress && Array.isArray(s.progress.seen) && s.prefs && Array.isArray(s.sessions); }

function load(){
  let s = null;
  try { s = JSON.parse(ls.get(KEY) || 'null'); } catch(e) { s = null; }
  if (!valid(s)) s = fresh();
  // reprise des anciennes données (version précédente du site : progression par numéro de diapo)
  const old = ls.get('sandboxlingo-deck');
  if (old){
    try { const o = JSON.parse(old); s.legacy = { seen: Array.isArray(o.seen) ? o.seen : [], last: o.last || 0 }; if (o.theme) s.prefs.theme = o.theme; } catch(e) {}
    ls.del('sandboxlingo-deck');
  }
  const oldDja = ls.get('strobi-hidden');
  if (oldDja !== null){ s.prefs.djaHidden = oldDja === '1'; ls.del('strobi-hidden'); }
  return s;
}

let S = load();
let saveT = null;
function saveNow(){ clearTimeout(saveT); saveT = null; const { legacy, ...out } = S; ls.set(KEY, JSON.stringify(out)); }
function save(){ if (!saveT) saveT = setTimeout(saveNow, 400); }

/* ---------- sessions et temps passé ---------- */
let session = null, visibleSince = document.visibilityState === 'visible' ? now() : null;
function openSession(){
  const sid = ss.get(SID);
  const last = S.sessions[S.sessions.length - 1];
  if (sid && last && last.id === sid && now() - last.end < GAP) session = last;          // même onglet, on continue
  else if (last && now() - last.end < GAP && !sid) session = last;                        // nouvel onglet, peu après
  else { session = { id: uid(), start: now(), end: now(), active: 0, slides: 0 }; S.sessions.push(session); }
  if (S.sessions.length > MAX_SESSIONS) S.sessions.splice(0, S.sessions.length - MAX_SESSIONS);
  ss.set(SID, session.id);
  save();
}
function tick(){
  if (visibleSince !== null){
    const t = now(), d = Math.min(t - visibleSince, BEAT * 2); // on ne compte pas les longues mises en veille
    session.active += d; S.totalMs += d; visibleSince = t;
  }
  // après 30 minutes sans activité, la prochaine action ouvre une nouvelle session
  if (now() - session.end > GAP) openSession();
  session.end = now();
  save();
}
openSession();
setInterval(() => { if (document.visibilityState === 'visible') tick(); }, BEAT);
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible'){ visibleSince = now(); if (now() - session.end > GAP) openSession(); }
  else { tick(); visibleSince = null; saveNow(); }
});
addEventListener('pagehide', () => { tick(); saveNow(); });

/* ---------- synchronisation entre onglets ---------- */
const listeners = [];
addEventListener('storage', e => {
  if (e.key !== KEY || !e.newValue) return;
  try { const n = JSON.parse(e.newValue); if (valid(n)){ const keep = session; S = n; session = S.sessions.find(x => x.id === keep.id) || keep; listeners.forEach(f => f()); } } catch(err) {}
});

/* ---------- API ---------- */
const fmtAgo = t => {
  const d = now() - t, m = Math.round(d / 60000), h = Math.round(d / 3600000), j = Math.round(d / 86400000);
  return m < 2 ? 'à l\'instant' : m < 60 ? `il y a ${m} min` : h < 24 ? `il y a ${h} h` : j === 1 ? 'hier' : `il y a ${j} jours`;
};
window.VISITOR = {
  get persistent(){ return persistent; },
  legacy(){ const l = S.legacy; delete S.legacy; return l || null; },
  seenIds(){ return new Set(S.progress.seen); },
  lastId(){ return S.progress.last; },
  saveProgress(ids, last){
    const before = new Set(S.progress.seen);
    ids.forEach(id => { if (id && !before.has(id)) session.slides++; });
    S.progress.seen = [...new Set(ids.filter(Boolean))]; S.progress.last = last || null; S.progress.updated = now();
    session.end = now(); save();
  },
  resetProgress(){ S.progress = { seen:[], last:null, updated: now() }; saveNow(); },
  pref(k){ return S.prefs[k]; },
  setPref(k, v){ if (S.prefs[k] !== v){ S.prefs[k] = v; save(); } },
  info(){
    const prev = S.sessions.length > 1 ? S.sessions[S.sessions.length - 2] : null;
    return {
      short: '#' + S.visitor.id.replace(/[^a-z0-9]/gi, '').slice(0, 5).toUpperCase(),
      visits: S.sessions.length,
      totalMin: Math.max(1, Math.round(S.totalMs / 60000)),
      sessionMin: Math.max(1, Math.round(session.active / 60000)),
      prev: prev ? fmtAgo(prev.end) : null,
      since: S.visitor.since, persistent
    };
  },
  onChange(f){ listeners.push(f); },
  // efface tout ce que le site a enregistré dans ce navigateur (identifiant, sessions, progression, préférences)
  forget(){ ls.del(KEY); try { sessionStorage.removeItem(SID); } catch(e) {} S = fresh(); openSession(); saveNow(); }
};
})();
