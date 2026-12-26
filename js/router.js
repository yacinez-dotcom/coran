/* Navigation : lit l'adresse (#sourate-96, #sourate-96-1-5, #sira, #sira-<fiche>, #prophetes, #prophetes-<fiche>, #glossaire, #methodologie) et annonce la vue.
   Les pages s'affichent elles-mêmes en écoutant l'événement « route ». */
Site.module('router', {
  init() {
    const app = document.getElementById('app');

    const lire = () => {
      const h = decodeURIComponent(location.hash.slice(1));
      const m = h.match(/^sourate-(\d{1,3})(?:-(\d{1,3})(?:-(\d{1,3}))?)?$/);
      if (m) return { vue: 'sourate', numero: Number(m[1]), debut: Number(m[2]) || 0, fin: Number(m[3] || m[2]) || 0 };
      const f = h.match(/^(sira|prophetes)(?:-([a-z0-9-]+))?$/);
      if (f) return { vue: f[1], fiche: f[2] || '' };
      if (h === 'glossaire' || h === 'methodologie') return { vue: h };
      return { vue: 'accueil' };
    };

    const naviguer = () => {
      const route = lire();
      app.dataset.rendu = '';
      document.querySelectorAll('.nav a').forEach(a => {
        const cible = a.getAttribute('href').slice(1) || 'accueil';
        const actif = cible === route.vue || (route.vue === 'sourate' && cible === 'accueil');
        if (actif) a.setAttribute('aria-current', 'page');
        else a.removeAttribute('aria-current');
      });
      window.scrollTo(0, 0);
      Site.emit('route', route);
      /* Si aucune page n'a répondu (module absent ou en panne), on le dit. */
      setTimeout(() => {
        if (!app.dataset.rendu) {
          app.innerHTML = '<div class="wrap chargement">Cette page est momentanément indisponible.</div>';
        }
      }, 4000);
    };

    addEventListener('hashchange', naviguer);
    Site.on('pret', naviguer);
  },
});
