/* Page Méthodologie : texte fixe dans pages/methodologie.html,
   listes des codes couleur générées depuis data/codes.json. */
Site.module('methodologie', {
  init() {
    Site.on('route', async r => {
      if (r.vue !== 'methodologie') return;
      const app = document.getElementById('app');
      const html = await Site.texte('pages/methodologie.html');
      if (!html) {
        app.innerHTML = '<div class="wrap chargement">La page Méthodologie est momentanément indisponible.</div>';
        app.dataset.rendu = 'methodologie';
        return;
      }
      app.innerHTML = html;
      app.querySelectorAll('[data-codes]').forEach(el => {
        el.innerHTML = Site.rendre('liste-codes', el.dataset.codes);
      });
      /* Carte d'exemple : un vrai verset du site (96:6), lu dans les mêmes données que la page sourate. */
      const exemple = app.querySelector('[data-exemple]');
      const [textes, contenu] = await Promise.all([
        Site.donnees('data/textes/096.json'),
        Site.donnees('data/sourates/096.json'),
      ]);
      if (!exemple?.isConnected) return;
      if (textes?.versets?.[6] && contenu) {
        exemple.innerHTML = Site.rendre('verset', {
          s: 96, v: 6,
          texte: textes.versets[6],
          enrichi: contenu.versets?.[6] || null,
          decale: (contenu.decales || []).find(d => d.debut <= 6 && d.fin >= 6) || null,
        });
      }
      app.dataset.rendu = 'methodologie';
      document.title = "Méthodologie — Le Coran dans l'ordre de la révélation";
    });
  },
});
