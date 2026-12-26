/* Noms et attributs d'Allah : puces cliquables sous les versets, fenêtre de définition,
   et page Glossaire. Données : data/glossaire.json. */
Site.module('glossaire', {
  async init() {
    const g = (await Site.donnees('data/glossaire.json')) || { noms: [], attributs: [] };
    const tous = {};
    g.noms.forEach(n => { tous[n.id] = { ...n, type: 'Nom' }; });
    g.attributs.forEach(a => { tous[a.id] = { ...a, type: 'Attribut' }; });
    const e = Site.esc;

    /* Puces sous un verset. Un identifiant inconnu est ignoré sans casser la carte. */
    Site.part('noms', ids => (ids || []).filter(id => tous[id]).map(id => {
      const n = tous[id];
      return `<button type="button" class="nom-btn" data-nom="${e(id)}">
        <span class="ar" lang="ar">${e(n.arabe)}</span>${e(n.transcription)}</button>`;
    }).join(''));

    /* Fenêtre de définition, créée une fois. */
    const dlg = document.createElement('dialog');
    dlg.className = 'fenetre';
    document.body.appendChild(dlg);
    const ouvrir = id => {
      const n = tous[id];
      if (!n) return;
      const versets = (n.versets || []).map(v => `<a href="#sourate-${e(v.split(':')[0])}">${e(v)}</a>`).join(', ');
      dlg.innerHTML = `
        <div class="tete">
          <div><span class="small">${e(n.type)}${n.origine ? ' · ' + e(n.origine) : ''}</span>
          <b>${e(n.transcription)}${n.libelle ? ' — ' + e(n.libelle) : ''}</b></div>
          <span class="ar" lang="ar">${e(n.arabe)}</span>
          <button type="button" class="btn-icone fermer" aria-label="Fermer">✕</button>
        </div>
        <div class="contenu">
          <p>${e(n.definition)}</p>
          <h4>Sens selon la croyance athari</h4>
          <p>${e(n.sens_athari)}</p>
          ${versets ? `<h4>Exemples dans le Coran</h4><p>${versets}</p>` : ''}
          ${n.source ? `<h4>Source</h4><p class="small">${e(n.source)}</p>` : ''}
        </div>`;
      if (dlg.showModal) dlg.showModal(); else dlg.setAttribute('open', '');
    };
    const fermer = () => (dlg.close ? dlg.close() : dlg.removeAttribute('open'));
    dlg.addEventListener('click', ev => {
      if (ev.target === dlg || ev.target.closest('.fermer')) fermer();
      if (ev.target.closest('a')) fermer();
    });
    document.addEventListener('click', ev => {
      const b = ev.target.closest('[data-nom]');
      if (b) ouvrir(b.dataset.nom);
    });

    /* Page Glossaire. */
    const carte = n => `
      <button type="button" class="gloss-carte" data-nom="${e(n.id)}" data-cherche="${e((n.transcription + ' ' + (n.libelle || '') + ' ' + n.definition).toLowerCase())}">
        <b>${e(n.transcription)}${n.libelle ? ' — ' + e(n.libelle) : ''}</b>
        <span class="ar" lang="ar">${e(n.arabe)}</span>
        <span class="def">${e(n.definition)}</span>
      </button>`;

    Site.on('route', r => {
      if (r.vue !== 'glossaire') return;
      const app = document.getElementById('app');
      const coran = g.noms.filter(n => n.origine === 'Coran');
      const sunna = g.noms.filter(n => n.origine === 'Sunna');
      app.innerHTML = `
        <section class="hero"><div class="wrap">
          <h1>Les noms et attributs d'Allah</h1>
          <p>Les ${g.noms.length} noms extraits du Coran et de la Sunna par Ibn 'Uthaymin (Al-Qawa'id al-Muthla), et ${g.attributs.length} attributs, expliqués selon la croyance athari. Touchez un nom pour lire sa définition.</p>
        </div></section>
        <section class="gloss"><div class="wrap">
          <div class="outils"><input id="cherche-nom" type="search" placeholder="Chercher un nom ou un attribut…" aria-label="Chercher un nom ou un attribut"></div>
          <p class="principe">Principe commun à toutes les fiches : ces noms et attributs sont affirmés tels qu'ils sont rapportés, avec un sens réel qui convient à la majesté d'Allah, sans en détourner le sens, sans les nier, sans en décrire le comment et sans les comparer aux créatures.</p>
          <h2>Noms tirés du Coran <span class="muted small">(${coran.length})</span></h2>
          <div class="gloss-grille">${coran.map(carte).join('')}</div>
          <h2>Noms tirés de la Sunna <span class="muted small">(${sunna.length})</span></h2>
          <div class="gloss-grille">${sunna.map(carte).join('')}</div>
          <h2>Attributs <span class="muted small">(${g.attributs.length})</span></h2>
          <div class="gloss-grille">${g.attributs.map(carte).join('')}</div>
        </div></section>`;
      const champ = document.getElementById('cherche-nom');
      champ.addEventListener('input', () => {
        const q = champ.value.trim().toLowerCase();
        app.querySelectorAll('.gloss-carte').forEach(c => { c.hidden = q && !c.dataset.cherche.includes(q); });
      });
      app.dataset.rendu = 'glossaire';
    });
  },
});
