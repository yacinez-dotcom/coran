/* Noyau du site : registre des modules, des blocs d'affichage et des événements.
   Les modules ne s'appellent jamais directement : ils passent par Site.rendre()
   et Site.on()/Site.emit(). Si un module plante, il est désactivé seul. */
window.Site = (() => {
  const modules = [], parts = {}, ecoutes = {}, cache = {};

  const esc = s => String(s ?? '').replace(/[&<>"']/g, c =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

  /* Déclare un module : { init() } est appelé au démarrage. */
  const module = (nom, def) => modules.push([nom, def]);

  /* Déclare un bloc d'affichage réutilisable : fonction qui renvoie du HTML. */
  const part = (nom, fn) => { parts[nom] = fn; };

  /* Affiche un bloc. S'il n'existe pas ou plante, le reste de la page continue. */
  const rendre = (nom, ...args) => {
    const fn = parts[nom];
    if (!fn) return '';
    try { return fn(...args) ?? ''; }
    catch (e) {
      console.error(`[bloc ${nom}]`, e);
      return `<div class="erreur-module">Bloc « ${esc(nom)} » momentanément indisponible.</div>`;
    }
  };

  const on = (evt, fn) => { (ecoutes[evt] ||= []).push(fn); };
  const emit = (evt, data) => (ecoutes[evt] || []).forEach(fn => {
    try { fn(data); } catch (e) { console.error(`[événement ${evt}]`, e); }
  });

  /* Charge un fichier de données une seule fois ; renvoie null s'il est absent. */
  const donnees = chemin => (cache[chemin] ||= local ? parScript(chemin) : fetch(chemin)
    .then(r => (r.ok ? r.json() : null))
    .catch(() => null));

  /* Même chose pour un fichier texte ou HTML. */
  const texte = chemin => (cache[chemin] ||= local ? parScript(chemin) : fetch(chemin)
    .then(r => (r.ok ? r.text() : null))
    .catch(() => null));

  /* Site ouvert par double-clic (file://) : le navigateur bloque fetch. On charge alors
     la copie site/local/<chemin>.js, générée par outils/preparer_local.py. */
  const local = location.protocol === 'file:', recus = {};
  const recevoir = (chemin, valeur) => { recus[chemin] = valeur; };
  const parScript = chemin => new Promise(fini => {
    const s = document.createElement('script');
    s.src = `local/${chemin}.js`;
    s.onload = () => fini(recus[chemin] ?? null);
    s.onerror = () => fini(null);
    document.head.append(s);
  });

  /* Préférences du lecteur, dans son seul navigateur. */
  const stock = {
    get(k, defaut) {
      try { const v = localStorage.getItem('coran.' + k); return v === null ? defaut : JSON.parse(v); }
      catch { return defaut; }
    },
    set(k, v) { try { localStorage.setItem('coran.' + k, JSON.stringify(v)); } catch { /* ignoré */ } },
  };

  const demarrer = async () => {
    for (const [nom, def] of modules) {
      try { await def.init?.(); }
      catch (e) { console.error(`Module ${nom} désactivé`, e); }
    }
    emit('pret');
  };

  return { module, part, rendre, on, emit, donnees, texte, recevoir, esc, stock, demarrer };
})();
