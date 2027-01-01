/* Plans de bataille et cartes : un schéma SVG en plusieurs étapes, affiché dans une fiche des pages Sîra et Prophètes.
   Données : data/plans/sira.json, prophetes.json et sourate.json, { id: schéma } (fond compris), fabriquées par outils/faire_plans.py.
   Une fiche demande son plan avec la ligne « plan: <id> ». Les couleurs viennent de variables.css. */
Site.module('plan', {
  init() {
    const e = Site.esc;
    const PAS = 16, COTE = 13;
    const PASSAGE = { libre: 'Passage', garde: 'Passage gardé', ouvert: 'Passage ouvert', force: 'Passage forcé' };

    const forme = (f, x, y) => f === 'rond' ? `<circle cx="${x}" cy="${y}" r="3.4"/>`
      : f === 'triangle' ? `<path d="M${x} ${y - 11}l12 20h-24z"/>`
      : `<rect x="${x - COTE / 2}" y="${y - COTE / 2}" width="${COTE}" height="${COTE}" rx="2.5"/>`;

    const unite = u => {
      const pas = u.forme === 'rond' ? 9.5 : PAS, lignes = Math.ceil(u.nombre / u.colonnes);
      let s = '';
      for (let i = 0; i < u.nombre; i++) {
        const l = Math.floor(i / u.colonnes), n = Math.min(u.colonnes, u.nombre - l * u.colonnes);
        s += forme(u.forme, (i % u.colonnes - (n - 1) / 2) * pas, (l - (lignes - 1) / 2) * pas);
      }
      return `<g class="unite c-${e(u.camp)}" data-unite="${e(u.id)}" style="opacity:0">${s}${u.nom ? `<text y="${u.nomY}" text-anchor="middle">${e(u.nom)}</text>` : ''}</g>`;
    };

    const verset = v => `<a class="vers-coran" href="#sourate-${v.sourate}-${v.debut}${v.fin > v.debut ? '-' + v.fin : ''}"><b>${v.sourate}:${v.debut}${v.fin > v.debut ? '–' + v.fin : ''}</b> ${e(v.texte)} <span aria-hidden="true">→</span></a>`;

    const texte = (t, i, total) => `
      <p class="plan-num">Étape ${i + 1} sur ${total}</p>
      <h5>${e(t.titre)}</h5>
      ${t.textes.map(x => `<div class="plan-texte" data-fiabilite="${e(x.fiabilite)}">${x.fiabilite ? `<div class="badges">${Site.rendre('badge', 'fiabilite', x.fiabilite)}</div>` : ''}<p>${e(x.texte)}</p><p class="src">Source : ${e(x.source)}</p></div>`).join('')}
      ${t.question ? `<p class="plan-question">${e(t.question)}</p>` : ''}
      ${t.idee ? `<p class="plan-idee"><b>L'enchaînement à retenir</b>${e(t.idee)}</p>` : ''}
      ${t.versets.map(verset).join('')}`;

    const monter = (hote, d) => {
      const total = d.etapes.length, positions = {}, camps = [...new Set([...d.etapes.flatMap(t => t.fleches.map(f => f.camp)), ...Array.from(d.fond.matchAll(/#pointe-([A-Z]+)/g), m => m[1])])];
      /* Une carte reste lisible sans les récits faibles ; un plan de bataille, non. */
      hote.closest('.plan').classList.toggle('libre', d.masquer === false);
      hote.innerHTML = `
        <h4>${e(d.titre)}</h4>
        <p class="plan-intro">${e(d.intro)}</p>
        <ol class="plan-etapes">${d.etapes.map((t, i) => `<li><button type="button" data-etape="${i}"><b>${i + 1}</b> <span>${e(t.court)}</span></button></li>`).join('')}</ol>
        <div class="plan-corps">
          <div class="plan-carte">
            <svg viewBox="0 0 ${d.largeur} ${d.hauteur}" role="${d.fond.includes('<a ') ? 'group' : 'img'}" aria-label="${e(d.description)}">
              ${d.fond}
              <g class="fleches"></g>${d.unites.map(unite).join('')}<g class="reperes"></g>
            </svg>
            <ul class="plan-legende">
              ${d.legende.map(l => `<li class="c-${e(l.camp)}"><i class="${e(l.forme)}"></i>${e(l.texte)}</li>`).join('')}
            </ul>
          </div>
          <div class="plan-cote">
            <div class="plan-recit" aria-live="polite"></div>
            <div class="plan-nav"><button type="button" data-pas="-1">← Précédent</button><button type="button" data-pas="1">Suivant →</button></div>
          </div>
        </div>
        <p class="plan-note">${e(d.note)}</p>`;
      const svg = hote.querySelector('svg'), calme = matchMedia('(prefers-reduced-motion: reduce)');
      let courante = -1;

      const aller = n => {
        if (n === courante || n < 0 || n >= total) return;
        const t = d.etapes[n], suite = n === courante + 1 && courante >= 0;
        courante = n;
        for (const u of d.unites) {
          const g = svg.querySelector(`[data-unite="${u.id}"]`), but = t.places[u.id], avant = positions[u.id];
          g.getAnimations().forEach(a => a.cancel());
          g.style.opacity = but ? 1 : 0;
          if (!but) { positions[u.id] = null; continue; }
          const T = p => `translate(${p[0]}px, ${p[1]}px)`, via = suite && t.via?.[u.id];
          g.style.transform = T(but);
          if (!calme.matches && g.animate) {
            g.animate(avant ? [avant, ...(via ? [via] : []), but].map(p => ({ transform: T(p) })) : [{ opacity: 0 }, { opacity: 1 }],
              { duration: via ? 1500 : 900, easing: 'ease-in-out' });
          }
          positions[u.id] = but;
        }
        svg.querySelectorAll('[data-etapes]').forEach(x => x.classList.toggle('cache', !x.dataset.etapes.split(' ').includes(String(n + 1))));
        svg.dataset.passage = t.passage || '';
        if (t.passage) svg.querySelector('.passage-nom').innerHTML = PASSAGE[t.passage].split(' ').map((m, i) => `<tspan x="294" dy="${i ? 14 : 0}">${m}</tspan>`).join('');
        svg.querySelector('.fleches').innerHTML = t.fleches.map(f => `<g class="fleche c-${e(f.camp)}"><path d="${e(f.d)}" marker-end="${f.bloquee ? '' : `url(#pointe-${e(f.camp)})`}"/>${f.bloquee ? `<path class="croix" d="M${f.bloquee[0] - 7} ${f.bloquee[1] - 7}l14 14m0-14l-14 14"/>` : ''}</g>`).join('');
        svg.querySelector('.reperes').innerHTML = t.reperes.map(r => `<text class="repere" x="${r.x}" y="${r.y}" text-anchor="middle">${e(r.texte)}</text>`).join('');
        hote.querySelector('.plan-recit').innerHTML = texte(t, n, total);
        hote.querySelectorAll('[data-etape]').forEach((b, i) => {
          if (i === n) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current');
        });
        hote.querySelector('[data-pas="-1"]').disabled = n === 0;
        hote.querySelector('[data-pas="1"]').disabled = n === total - 1;
      };

      svg.insertAdjacentHTML('afterbegin', `<defs>${camps.map(c => `<marker id="pointe-${c}" class="c-${c}" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L10 5L0 10z"/></marker>`).join('')}</defs>`);
      hote.addEventListener('click', ev => {
        const b = ev.target.closest('button');
        if (b?.dataset.etape) aller(Number(b.dataset.etape));
        else if (b?.dataset.pas) aller(courante + Number(b.dataset.pas));
      });
      aller(0);
    };

    /* Le plan n'est chargé qu'à l'ouverture de sa fiche. */
    const charger = async () => {
      for (const h of document.querySelectorAll('details[open] .plan:not([data-pret])')) {
        h.dataset.pret = '1';
        const zone = h.querySelector('.plan-contenu');
        const d = (await Site.donnees(`data/plans/${document.getElementById('app').dataset.rendu}.json`))?.[h.dataset.plan];
        /* Un échec se voit toujours, avec sa cause : jamais de cadre vide. */
        try {
          if (!d) throw new Error('données du plan introuvables');
          monter(zone, d);
        } catch (err) {
          console.error('[plan]', err);
          zone.innerHTML = `<p class="plan-echec">Le plan n'a pas pu s'afficher (${e(err.message)}). <button type="button" onclick="location.reload()">Recharger la page</button></p>`;
        }
      }
    };
    Site.part('plan', id => {
      setTimeout(charger);
      return `<section class="plan" data-plan="${e(id)}"><div class="plan-contenu"></div>
        <p class="plan-masque">Ce plan s'appuie en partie sur les récits des biographes. Il est masqué parce que les récits faibles sont désactivés. <button type="button" data-filtre="faibles">Afficher le plan</button></p></section>`;
    });
    document.addEventListener('toggle', ev => { if (ev.target.open) charger(); }, true);
  },
});
