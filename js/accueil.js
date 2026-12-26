/* Page d'accueil : frise des 114 sourates dans l'ordre de révélation, puis la liste
   avec recherche et filtre Mecquoises / Médinoises. */
Site.module('accueil', {
  init() {
    const e = Site.esc;

    Site.on('route', async r => {
      if (r.vue !== 'accueil') return;
      const app = document.getElementById('app');
      const [liste, dispo] = await Promise.all([
        Site.donnees('data/sourates.json'),
        Site.donnees('data/disponibles.json'),
      ]);
      const sourates = liste?.sourates || [];
      const explique = new Set(dispo?.sourates || []);
      const lisible = new Set([...(dispo?.textes || []), ...explique]);

      const case_ = s => {
        const t = `${s.ordre}. ${e(s.nom)} (n° ${s.numero})${explique.has(s.numero) ? ' — explications disponibles' : ''}`;
        return lisible.has(s.numero)
          ? `<a class="${s.type}${explique.has(s.numero) ? ' explique' : ''}" href="#sourate-${s.numero}" title="${t}">${s.ordre}</a>`
          : `<span class="${s.type}" title="${t} — à venir">${s.ordre}</span>`;
      };

      const carte = s => {
        const ok = lisible.has(s.numero);
        const tag = ok ? 'a' : 'div';
        const lien = ok ? ` href="#sourate-${s.numero}"` : '';
        const etat = explique.has(s.numero) ? ' · explications disponibles' : ok ? '' : ' · à venir';
        return `<${tag} class="carte-s${ok ? '' : ' vide'}${explique.has(s.numero) ? ' explique' : ''}"${lien} data-type="${s.type}"
            data-cherche="${e((s.nom + ' ' + s.sens + ' ' + s.numero).toLowerCase())}">
          <span class="ord">${s.ordre}</span>
          <span><b>${e(s.nom)}</b><span class="sens"><span class="pt" aria-label="${s.type === 'MEC' ? 'Mecquoise' : 'Médinoise'}">${s.type === 'MEC' ? '🕋' : '🌴'}</span>${e(s.sens)} · n° ${s.numero} · ${s.versets} v.${etat}</span></span>
          <span class="ar" lang="ar">${e(s.arabe)}</span>
        </${tag}>`;
      };

      app.innerHTML = `
        <section class="hero"><div class="wrap">
          <h1>Le Coran dans l'ordre de la révélation</h1>
          <p>Les 114 sourates rangées dans l'ordre où elles ont été révélées, selon le Mushaf égyptien d'Al-Azhar. Chaque verset a son explication, avec des repères en couleur pour les événements, les personnages et l'invisible qu'un lecteur débutant ne peut pas deviner.</p>
          <div class="frise" aria-label="Frise des 114 sourates">${sourates.map(case_).join('')}</div>
          <div class="legende">
            <span><i style="background:var(--MEC)"></i>🕋 Mecquoise</span>
            <span><i style="background:var(--MED)"></i>🌴 Médinoise</span>
            <span><i class="cadre"></i>Explications disponibles</span>
          </div>
        </div></section>
        <section class="liste"><div class="wrap">
          <div class="outils">
            <input id="cherche-s" type="search" placeholder="Chercher une sourate (nom, sens ou numéro)…" aria-label="Chercher une sourate">
            <div class="filtre-type" role="group" aria-label="Filtrer par période">
              <button type="button" data-t="" aria-pressed="true">Toutes</button>
              <button type="button" data-t="MEC" aria-pressed="false">Mecquoises</button>
              <button type="button" data-t="MED" aria-pressed="false">Médinoises</button>
            </div>
          </div>
          <div class="grille">${sourates.map(carte).join('')}</div>
          ${liste?.meta?.statut ? `<p class="muted small" style="margin-top:14px">Ordre de révélation : ${e(liste.meta.ordre)} — ${e(liste.meta.statut)}.</p>` : ''}
        </div></section>`;

      let type = '';
      const champ = document.getElementById('cherche-s');
      const filtrer = () => {
        const q = champ.value.trim().toLowerCase();
        app.querySelectorAll('.carte-s').forEach(c => {
          c.hidden = (type && c.dataset.type !== type) || (q && !c.dataset.cherche.includes(q));
        });
      };
      champ.addEventListener('input', filtrer);
      app.querySelectorAll('.filtre-type button').forEach(b => b.addEventListener('click', () => {
        type = b.dataset.t;
        app.querySelectorAll('.filtre-type button').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
        filtrer();
      }));
      app.dataset.rendu = 'accueil';
      document.title = "Le Coran dans l'ordre de la révélation";
    });
  },
});
