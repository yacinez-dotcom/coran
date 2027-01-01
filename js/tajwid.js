/* Tajwid en couleurs : bouton « Tajwid » (désactivé par défaut) et légende.
   Données : data/tajwid/NNN.json ([règle, début, fin] pour chaque verset, positions dans le texte arabe).
   Les couleurs passent par l'API CSS Custom Highlight : le texte et ses balises ne sont jamais modifiés,
   donc les lettres arabes restent liées et la bulle mot à mot continue de fonctionner.
   Navigateur trop ancien : le bouton n'apparaît pas. */
Site.module('tajwid', {
  init() {
    if (!window.CSS?.highlights || !window.Highlight || !window.StaticRange) return;
    const app = document.getElementById('app');
    const e = Site.esc;

    /* Les 7 couleurs, de la moins à la plus prioritaire quand deux règles se touchent. */
    const GROUPES = [
      ['muette', 'Lettre non prononcée', 'écrite mais pas lue, ou lâm fondu dans la lettre suivante', ['hamzat_wasl', 'lam_shamsiyyah', 'silent']],
      ['madd', 'Madd (allongement)', '4 à 6 temps quand la lettre porte le signe de madd, comme مَآ ; 2 temps sur les petites lettres ajoutées ; 2, 4 ou 6 temps en s\'arrêtant à la fin du verset', ['madd_2', 'madd_246', 'madd_6', 'madd_munfasil', 'madd_muttasil']],
      ['ghunna', 'Ghunna', 'son nasal tenu 2 temps sur نّ ou مّ', ['ghunnah']],
      ['ikhfa', 'Ikhfâ\'', 'noûn ou mîm à demi caché, avec son nasal', ['ikhfa', 'ikhfa_shafawi']],
      ['idgham', 'Idghâm', 'lettre fondue dans la suivante', ['idghaam_ghunnah', 'idghaam_no_ghunnah', 'idghaam_shafawi', 'idghaam_mutajanisayn', 'idghaam_mutaqaribayn']],
      ['iqlab', 'Iqlâb', 'noûn prononcé mîm devant ب', ['iqlab']],
      ['qalqala', 'Qalqala', 'léger rebond sur ق ط ب ج د', ['qalqalah']],
    ];
    const groupeDe = {};
    GROUPES.forEach(([id, , , regles]) => regles.forEach(r => { groupeDe[r] = id; }));

    let actif = Site.stock.get('tajwid', false) === true;
    const marquer = () => document.documentElement.classList.toggle('tajwid-actif', actif);
    marquer();

    const effacer = () => GROUPES.forEach(([id]) => CSS.highlights.delete('tajwid-' + id));

    /* Transforme les positions d'un élément en plages, quel que soit son découpage en <span>. */
    const ajouter = (el, regles, liste, plages) => {
      if (!el || !liste) return;
      const noeuds = [];
      const marche = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
      for (let n, pos = 0; (n = marche.nextNode()); pos += n.length) noeuds.push([n, pos]);
      const point = (p, fin) => {
        for (const [n, d] of noeuds) if (fin ? p <= d + n.length : p < d + n.length) return [n, p - d];
        return null;
      };
      liste.forEach(([r, a, b]) => {
        const x = point(a, false), y = point(b, true), g = groupeDe[regles[r]];
        if (x && y && g) plages[g].push(new StaticRange({ startContainer: x[0], startOffset: x[1], endContainer: y[0], endOffset: y[1] }));
      });
    };

    const colorer = async () => {
      const premier = app.dataset.rendu === 'sourate' && app.querySelector('.verset[id^="v-"]');
      if (!actif || !premier) { effacer(); return; }
      const d = await Site.donnees(`data/tajwid/${premier.id.split('-')[1].padStart(3, '0')}.json`);
      if (!d || !actif || !premier.isConnected) return;
      const plages = Object.fromEntries(GROUPES.map(([id]) => [id, []]));
      ajouter(app.querySelector('.basmala'), d.regles, d.basmala, plages);
      app.querySelectorAll('.verset[id^="v-"]').forEach(c =>
        ajouter(c.querySelector(':scope > .ar'), d.regles, d.versets[c.id.split('-')[2]], plages));
      GROUPES.forEach(([id], i) => {
        const h = new Highlight();
        plages[id].forEach(p => h.add(p));
        h.priority = i;
        CSS.highlights.set('tajwid-' + id, h);
      });
    };

    /* Bouton, ajouté à la barre de la sourate sans toucher au module sourate. */
    const poserBouton = () => {
      if (app.dataset.rendu !== 'sourate') return; // pas de texte arabe à lire sur les pages Sîra et Prophètes
      const barre = app.querySelector('.barre .wrap');
      if (!barre || barre.querySelector('[data-bascule=tajwid]')) return;
      barre.insertAdjacentHTML('beforeend', `
        <span class="avec-aide">
          <button type="button" class="interrupteur" data-bascule="tajwid" aria-pressed="${actif}">
            <span class="pista" aria-hidden="true"></span>Tajwid
          </button>
          <button type="button" class="info" data-info="tajwid" aria-label="Légende des couleurs du tajwid">i</button>
        </span>`);
    };

    /* La page ou le mot à mot a changé : on recalcule une seule fois, à l'image suivante. */
    let prevu = false;
    new MutationObserver(() => {
      if (prevu) return;
      prevu = true;
      requestAnimationFrame(() => { prevu = false; poserBouton(); colorer(); });
    }).observe(app, { childList: true, subtree: true, attributes: true, attributeFilter: ['data-rendu'] });

    /* Légende, même présentation que l'aide des récits faibles. */
    const legende = document.createElement('div');
    legende.className = 'bulle-aide legende-tajwid';
    legende.setAttribute('role', 'note');
    legende.hidden = true;
    legende.innerHTML = GROUPES.map(([id, nom, sens]) =>
      `<p><i style="background:var(--tajwid-${id})"></i><span><b>${e(nom)}</b> : ${e(sens)}</span></p>`).reverse().join('');
    document.body.append(legende);
    const montrer = cible => {
      const r = cible.getBoundingClientRect();
      legende.hidden = false;
      legende.style.left = Math.max(8, Math.min(r.left, innerWidth - legende.offsetWidth - 8)) + 'px';
      legende.style.top = (r.bottom + 8) + 'px';
    };
    const cacher = () => { legende.hidden = true; };

    document.addEventListener('click', ev => {
      const info = ev.target.closest('[data-info=tajwid]');
      if (info) { if (legende.hidden) montrer(info); else cacher(); return; }
      const btn = ev.target.closest('[data-bascule=tajwid]');
      if (!btn) { if (!legende.contains(ev.target)) cacher(); return; }
      actif = !actif;
      Site.stock.set('tajwid', actif);
      marquer();
      btn.setAttribute('aria-pressed', String(actif));
      if (actif) montrer(btn); else cacher();
      colorer();
    });
    document.addEventListener('keydown', ev => { if (ev.key === 'Escape') cacher(); });
    addEventListener('scroll', cacher, { passive: true });
    Site.on('route', cacher);
  },
});
