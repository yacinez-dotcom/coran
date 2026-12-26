/* Mode sombre : bouton de l'en-tête. Le choix est gardé dans le navigateur du lecteur. */
Site.module('theme', {
  init() {
    const btn = document.getElementById('btn-theme');
    if (!btn) return;
    const racine = document.documentElement;
    const systemeSombre = () => matchMedia('(prefers-color-scheme: dark)').matches;
    const actuel = () => racine.dataset.theme || (systemeSombre() ? 'dark' : 'light');

    const appliquer = t => {
      racine.dataset.theme = t;
      const sombre = t === 'dark';
      btn.setAttribute('aria-pressed', String(sombre));
      btn.setAttribute('aria-label', sombre ? 'Passer en mode clair' : 'Passer en mode sombre');
      btn.title = btn.getAttribute('aria-label');
      btn.querySelector('.lune').hidden = sombre;
      btn.querySelector('.soleil').hidden = !sombre;
    };

    const garde = Site.stock.get('theme', null);
    appliquer(garde || actuel());
    btn.addEventListener('click', () => {
      const t = actuel() === 'dark' ? 'light' : 'dark';
      appliquer(t);
      Site.stock.set('theme', t);
    });
  },
});
