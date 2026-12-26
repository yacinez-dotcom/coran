/* Badges : thèmes, badges transversaux, fiabilité, type de sourate.
   Libellés lus dans data/codes.json, couleurs dans css/variables.css. */
Site.module('badges', {
  async init() {
    const codes = (await Site.donnees('data/codes.json')) || {};
    const index = {};
    for (const famille of ['themes', 'badges', 'fiabilite', 'types']) {
      for (const c of codes[famille] || []) index[famille + ':' + c.code] = c;
    }
    const libelle = (famille, code) => index[famille + ':' + code]?.label || code;

    /* Un badge : famille = themes | badges | fiabilite | types */
    Site.part('badge', (famille, code) => {
      if (!code) return '';
      const cls = { badges: 'transversal', fiabilite: 'fiab' }[famille] || '';
      const desc = index[famille + ':' + code]?.description || '';
      return `<span class="badge ${cls} c-${Site.esc(code)}" title="${Site.esc(desc)}">${Site.esc(libelle(famille, code))}</span>`;
    });

    /* Pastilles de couleur résumant les thèmes d'un verset. */
    Site.part('pastilles', blocs => {
      const themes = [...new Set((blocs || []).map(b => b.theme).filter(Boolean))];
      return themes.map(t => `<i class="c-${Site.esc(t)}" title="${Site.esc(libelle('themes', t))}"></i>`).join('');
    });

    /* Liste complète d'une famille, pour la page Méthodologie. */
    Site.part('liste-codes', famille => (codes[famille] || []).map(c => `
      <div class="code-ligne">
        <div>${Site.rendre('badge', famille, c.code)}</div>
        <p>${Site.esc(c.description)}</p>
      </div>`).join(''));
  },
});
