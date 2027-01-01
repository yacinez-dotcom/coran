/* Traduction mot à mot : toucher un mot arabe ouvre une bulle avec son sens en français.
   Données : data/motamot/NNN.json (une traduction par mot ; null = même traduction que le mot précédent).
   Le module attend que la page sourate soit affichée, puis entoure chaque mot d'un <span>, sans changer
   le texte. S'il est absent ou en panne, le verset s'affiche normalement. */
Site.module('motamot', {
  init() {
    const app = document.getElementById('app');
    const lettre = /[\u0621-\u064a\u0671]/; // les signes de pause isolés ne sont pas des mots

    /* Entoure les mots du premier texte de l'élément. Ne fait rien si le compte ne correspond pas. */
    const entourer = (el, sens) => {
      const noeud = el?.firstChild;
      if (noeud?.nodeType !== Node.TEXT_NODE || !sens) return;
      const morceaux = noeud.data.split(/(\s+)/);
      if (morceaux.filter(m => lettre.test(m)).length !== sens.length) return;
      const frag = document.createDocumentFragment();
      let i = 0, mot = null, attente = '';
      morceaux.forEach(m => {
        if (!lettre.test(m)) { attente += m; return; }
        const fr = sens[i++];
        if (fr === null && mot) mot.append(attente + m);
        else {
          frag.append(attente);
          mot = document.createElement('span');
          mot.className = 'mot';
          mot.dataset.sens = fr;
          mot.textContent = m;
          frag.append(mot);
        }
        attente = '';
      });
      frag.append(attente);
      noeud.replaceWith(frag);
    };

    const preparer = async () => {
      if (!['sourate', 'methodologie'].includes(app.dataset.rendu)) return;
      const premier = app.querySelector('.verset[id^="v-"]');
      if (!premier) return;
      const s = premier.id.split('-')[1];
      const d = await Site.donnees(`data/motamot/${s.padStart(3, '0')}.json`);
      if (!d || !premier.isConnected || premier.querySelector('.mot')) return;
      entourer(app.querySelector('.basmala'), d.basmala);
      app.querySelectorAll('.verset[id^="v-"]').forEach(c =>
        entourer(c.querySelector(':scope > .ar'), d.versets[c.id.split('-')[2]]));
    };
    new MutationObserver(preparer).observe(app, { attributes: true, attributeFilter: ['data-rendu'] });

    /* Une seule bulle pour toute la page. */
    const bulle = document.createElement('div');
    bulle.className = 'bulle-mot';
    bulle.setAttribute('role', 'status');
    document.body.append(bulle);
    let actif = null;

    const fermer = () => {
      actif?.classList.remove('actif');
      actif = null;
      bulle.classList.remove('visible');
    };
    const ouvrir = mot => {
      fermer();
      actif = mot;
      mot.classList.add('actif');
      bulle.textContent = mot.dataset.sens;
      bulle.classList.add('visible');
      bulle.style.left = '0px';
      /* Un groupe de mots peut être coupé en fin de ligne : on vise son premier morceau. */
      const r = mot.getClientRects()[0], b = bulle.getBoundingClientRect(), large = document.documentElement.clientWidth;
      const centre = r.left + r.width / 2;
      const gauche = Math.max(8, Math.min(centre - b.width / 2, large - b.width - 8));
      const entete = document.querySelector('.entete')?.getBoundingClientRect().bottom || 0;
      const dessous = r.top - b.height - 4 < Math.max(0, entete);
      bulle.classList.toggle('dessous', dessous);
      bulle.style.left = `${gauche + scrollX}px`;
      bulle.style.top = `${(dessous ? r.bottom + 4 : r.top - b.height - 4) + scrollY}px`;
      bulle.style.setProperty('--fleche', `${Math.max(14, Math.min(centre - gauche, b.width - 14))}px`);
    };

    document.addEventListener('click', ev => {
      if (ev.target.closest('.bulle-mot')) return;
      const mot = ev.target.closest('.mot');
      if (!mot || mot === actif || String(getSelection())) fermer();
      else ouvrir(mot);
    });
    /* Bulle ouverte : Échap la ferme, les flèches passent au mot voisin (lecture de droite à gauche). */
    document.addEventListener('keydown', ev => {
      if (!actif) return;
      if (ev.key === 'Escape') { fermer(); return; }
      const pas = { ArrowLeft: 1, ArrowRight: -1 }[ev.key];
      if (!pas) return;
      const mots = [...actif.parentElement.querySelectorAll('.mot')];
      const voisin = mots[mots.indexOf(actif) + pas];
      if (voisin) { ev.preventDefault(); ouvrir(voisin); }
    });
    addEventListener('resize', fermer);
    Site.on('route', fermer);
  },
});
