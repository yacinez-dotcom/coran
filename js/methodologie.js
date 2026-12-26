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
      app.querySelectorAll('[data-exemple]').forEach(el => {
        el.innerHTML = Site.rendre('verset', {
          s: 0, v: 0, libelle: 'Exemple', texte: null,
          enrichi: {
            interet: [{ theme: 'SIRA', badges: ['SABAB', 'LIEU'], fiabilite: 'AUTH', titre: 'Exemple de bloc à intérêt', texte: "Ici s'affiche l'explication d'un événement, d'un personnage ou d'une réalité de l'invisible que le verset suppose connue.", source: 'ouvrage de référence' }],
            noms: ['ar-rabb'],
          },
          decale: { contexte: 'Ici s\'affiche le contexte d\'un verset révélé à un autre moment que le début de la sourate.', fiabilite: 'AUTH', source: 'ouvrage de référence' },
        });
      });
      app.dataset.rendu = 'methodologie';
      document.title = "Méthodologie — Le Coran dans l'ordre de la révélation";
    });
  },
});
