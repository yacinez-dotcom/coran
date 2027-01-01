/* Page d'une sourate : en-tête, introduction historique, passages et versets.
   Données : data/sourates.json (liste), data/sourates/NNN.json (contenu explicatif),
   data/textes/NNN.json (texte arabe, traduction, tafsir court ; facultatif),
   data/plans/sourate.json (schémas animés placés sous un verset ; facultatif). */
Site.module('sourate', {
  init() {
    const e = Site.esc;
    const nnn = n => String(n).padStart(3, '0');

    Site.on('route', async r => {
      if (r.vue !== 'sourate') return;
      const app = document.getElementById('app');
      app.innerHTML = '<div class="chargement">Chargement de la sourate…</div>';

      const dispo = (await Site.donnees('data/disponibles.json')) || {};
      let [liste, contenu, textes, schemas] = await Promise.all([
        Site.donnees('data/sourates.json'),
        (dispo.sourates || []).includes(r.numero) ? Site.donnees(`data/sourates/${nnn(r.numero)}.json`) : null,
        (dispo.textes || []).includes(r.numero) ? Site.donnees(`data/textes/${nnn(r.numero)}.json`) : null,
        Site.donnees('data/plans/sourate.json'),
      ]);
      const meta = liste?.sourates.find(s => s.numero === r.numero);
      if (!meta) {
        app.innerHTML = '<div class="wrap chargement">Cette sourate n\'existe pas.</div>';
        app.dataset.rendu = 'sourate';
        return;
      }

      const tete = `
        <section class="tete-s"><div class="wrap">
          <a class="retour" href="#accueil">← Toutes les sourates</a>
          <div class="ligne">
            <div>
              <h1>${e(meta.nom)}</h1>
              <div>${e(meta.sens)}</div>
              <div class="meta">
                ${Site.rendre('badge', 'types', meta.type)}
                <span class="badge sans-point">${meta.ordre}${meta.ordre === 1 ? 're' : 'e'} révélée</span>
                <span class="badge sans-point">Sourate n° ${meta.numero} dans le mushaf</span>
                <span class="badge sans-point">${meta.versets} versets</span>
              </div>
            </div>
            <div class="ar" lang="ar">${e(meta.arabe)}</div>
          </div>
        </div></section>`;

      if (!contenu && !textes) {
        app.innerHTML = tete + `<div class="wrap intro"><p class="attente">Le contenu de cette sourate n'a pas encore été ajouté.</p></div>`;
        app.dataset.rendu = 'sourate';
        return;
      }
      /* Texte présent mais explications pas encore rédigées : on affiche les versets seuls. */
      const enAttente = !contenu;
      contenu = contenu || { passages: [], decales: [], versets: {}, intro: null };

      const decalePour = v => (contenu.decales || []).find(d => v >= d.debut && v <= d.fin) || null;
      const carte = v => Site.rendre('verset', {
        s: meta.numero, v,
        texte: textes?.versets?.[v] || null,
        enrichi: contenu.versets?.[v] || null,
        decale: decalePour(v),
        schema: Object.values(schemas || {}).find(x => x.verset === `${meta.numero}:${v}`) || null,
      });

      const passages = contenu.passages?.length
        ? contenu.passages
        : [{ debut: 1, fin: meta.versets, titre: '' }];
      const corps = passages.map(p => {
        const vs = [];
        for (let v = p.debut; v <= p.fin; v++) vs.push(carte(v));
        return `
          <div class="passage-titre"><h2>${e(p.titre)}</h2>
            <span class="plage">Versets ${p.debut}${p.fin !== p.debut ? '–' + p.fin : ''}</span></div>
          ${vs.join('')}`;
      }).join('');

      const intro = contenu.intro?.texte ? `
        <section class="wrap intro">
          <h2>Contexte de la révélation</h2>
          <div class="texte">${contenu.intro.texte.split(/\n{2,}/).map(p => `<p>${e(p)}</p>`).join('')}</div>
          ${contenu.intro.sources ? `<p class="src">Sources : ${e(contenu.intro.sources)}</p>` : ''}
        </section>` : enAttente ? `
        <section class="wrap intro"><p class="attente">L'introduction historique et les explications de cette sourate seront ajoutées prochainement. Le sens de chaque verset est déjà disponible dans son menu Tafsir.</p></section>` : '';

      const basmala = textes?.basmala ? `<div class="basmala" lang="ar">${e(textes.basmala)}</div>` : '';
      const credits = textes?.sources
        ? `<p class="credits-s">${Object.values(textes.sources).map(e).join('<br>')}</p>` : '';
      app.innerHTML = `${tete}${intro}
        <div class="barre"><div class="wrap">${Site.rendre('bouton-traduction')}${Site.rendre('filtre-faibles')}</div></div>
        <section class="wrap">${basmala}${corps}${credits}</section>`;
      app.dataset.rendu = 'sourate';
      document.title = `${meta.nom} — Le Coran dans l'ordre de la révélation`;

      /* Adresse avec versets (#sourate-96-1-5) : on les encadre et on va au premier. */
      for (let v = r.debut; v && v <= r.fin; v++) document.getElementById(`v-${meta.numero}-${v}`)?.classList.add('vise');
      if (r.debut) document.getElementById(`v-${meta.numero}-${r.debut}`)?.scrollIntoView();
    });
  },
});
