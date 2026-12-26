/* Interrupteur « Traduction française » : affichée par défaut.
   Masquée, il ne reste que le texte arabe (le menu Tafsir reste disponible).
   Ne fait qu'ajouter ou retirer une classe sur <html> ; le CSS masque la traduction. */
Site.module('traduction', {
  init() {
    const racine = document.documentElement;
    let masquer = Site.stock.get('masquer-traduction', false);
    racine.classList.toggle('sans-traduction', masquer);

    Site.part('bouton-traduction', () => `
      <button type="button" class="interrupteur" data-bascule="traduction" aria-pressed="${!masquer}">
        <span class="pista" aria-hidden="true"></span>
        <span class="long">Traduction française</span><span class="court">Traduction</span>
      </button>`);

    document.addEventListener('click', e => {
      if (!e.target.closest('[data-bascule=traduction]')) return;
      masquer = !masquer;
      racine.classList.toggle('sans-traduction', masquer);
      Site.stock.set('masquer-traduction', masquer);
      document.querySelectorAll('[data-bascule=traduction]').forEach(b => b.setAttribute('aria-pressed', String(!masquer)));
    });
  },
});
