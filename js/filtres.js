/* Interrupteur « Récits faibles et isra'iliyyat » : affichés par défaut.
   Ne fait qu'ajouter ou retirer une classe sur <html> ; le CSS masque les blocs.
   Une bulle d'aide (survol sur ordinateur, bouton « i » sur mobile) explique les deux notions. */
Site.module('filtres', {
  init() {
    const racine = document.documentElement;
    let masquer = Site.stock.get('masquer-faibles', false);
    racine.classList.toggle('masquer-faibles', masquer);

    const AIDE = `
      <p><b>Récit faible :</b> récit dont la chaîne de transmission est faible ou discutée, ou dont l'authenticité n'a pas pu être établie.</p>
      <p><b>Isra'iliyyat :</b> récit venant des traditions juives ou chrétiennes, ni confirmé ni démenti par le Coran et la Sunna.</p>
      <p class="muted">Ces récits sont toujours signalés par un badge et ne servent jamais à établir une croyance ou une règle. Désactivez l'interrupteur pour ne lire que l'authentique.</p>`;

    Site.part('filtre-faibles', () => `
      <span class="avec-aide" data-aide="faibles">
        <button type="button" class="interrupteur" data-filtre="faibles" aria-pressed="${!masquer}" aria-describedby="bulle-faibles">
          <span class="pista" aria-hidden="true"></span>
          <span class="long">Récits faibles et isra'iliyyat</span><span class="court">Récits faibles</span>
        </button>
        <button type="button" class="info" data-info="faibles" aria-label="Qu'est-ce qu'un récit faible ou une isra'iliyya ?">i</button>
      </span>`);

    /* Bulle unique, posée sur la page (hors de la barre qui peut défiler sur mobile). */
    const bulle = document.createElement('div');
    bulle.id = 'bulle-faibles';
    bulle.className = 'bulle-aide';
    bulle.setAttribute('role', 'tooltip');
    bulle.hidden = true;
    bulle.innerHTML = AIDE;
    document.body.appendChild(bulle);

    const montrer = cible => {
      const r = cible.getBoundingClientRect();
      bulle.hidden = false;
      const l = Math.min(Math.max(8, r.left), innerWidth - bulle.offsetWidth - 8);
      bulle.style.left = l + 'px';
      bulle.style.top = (r.bottom + 8) + 'px';
    };
    const cacher = () => { bulle.hidden = true; };

    document.addEventListener('pointerover', e => {
      const z = e.pointerType === 'mouse' && e.target.closest('[data-aide=faibles]');
      if (z) montrer(z);
    });
    document.addEventListener('pointerout', e => {
      const z = e.pointerType === 'mouse' && e.target.closest('[data-aide=faibles]');
      if (z && !z.contains(e.relatedTarget)) cacher();
    });
    addEventListener('scroll', cacher, { passive: true });

    document.addEventListener('click', e => {
      const info = e.target.closest('[data-info=faibles]');
      if (info) {
        if (bulle.hidden) montrer(info.closest('[data-aide]')); else cacher();
        return;
      }
      if (!bulle.contains(e.target)) cacher();
      const btn = e.target.closest('[data-filtre=faibles]');
      if (!btn) return;
      masquer = !masquer;
      racine.classList.toggle('masquer-faibles', masquer);
      Site.stock.set('masquer-faibles', masquer);
      document.querySelectorAll('[data-filtre=faibles]').forEach(b => b.setAttribute('aria-pressed', String(!masquer)));
    });
    document.addEventListener('keydown', e => { if (e.key === 'Escape') cacher(); });
  },
});
