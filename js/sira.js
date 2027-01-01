/* Pages « Sîra » (vie du Prophète ﷺ) et « Prophètes » : deux frises au même format, réglées dans PAGES.
   Chaque fiche (événement ou contexte) se déplie et renvoie vers les sourates et versets liés.
   Données : data/sira.json et data/prophetes.json, produits par outils/convertir_sira.py. */
Site.module('sira', {
  init() {
    const e = Site.esc;
    const PAGES = {
      sira: {
        nom: 'Sîra', titre: 'La vie du Prophète ﷺ',
        intro: "Les grands événements de la Sîra et la situation de l'époque, dans l'ordre du temps. Chaque fiche renvoie vers les sourates et les versets qui lui sont liés.",
      },
      prophetes: {
        nom: 'Prophètes', titre: 'Les histoires des prophètes',
        intro: "D'Âdam à 'Îsâ, les grands récits des prophètes, d'après l'ouvrage d'Ibn Kathir. L'ordre est celui du livre et reste parfois approximatif. Chaque fiche renvoie vers les sourates qui racontent l'événement.",
      },
    };
    const LIENS = {
      RACONTE: ['Le récit', "Le passage raconte cet épisode."],
      CAUSE: ['Révélé à cette occasion', 'Le verset a été révélé à propos de cet événement, selon un récit rapporté.'],
      EVOQUE: ['En parle', 'Le verset parle de ce sujet, mais a été révélé à un autre moment.'],
      PERIODE: ['Même époque', 'La sourate date à peu près de cette période, sans lien direct.'],
    };
    const DOMAINES = { POLITIQUE: 'Politique', ECONOMIE: 'Économie', SOCIETE: 'Société' };
    /* Module js/plan.js absent : en général, une ancienne page gardée par le navigateur. */
    const PLAN_ABSENT = `<div class="erreur-module">Le plan animé n'a pas pu s'afficher, car votre navigateur a gardé une ancienne version de la page. <button type="button" onclick="location.reload()">Recharger la page</button></div>`;
    const paras = t => String(t || '').split(/\n{2,}/).map(p => `<p>${e(p)}</p>`).join('');
    const src = s => (s ? `<p class="src">Source : ${e(s)}</p>` : '');

    const recit = r => `
      <div class="bloc" data-fiabilite="${e(r.fiabilite)}">
        <div class="badges">${Site.rendre('badge', 'fiabilite', r.fiabilite)}</div>
        <h4>${e(r.titre)}</h4>${paras(r.texte)}${src(r.source)}
      </div>`;
    const contexte = c => `
      <div class="bloc contexte">
        <div class="etiquette">Contexte · ${e(DOMAINES[c.type] || c.type)}</div>
        <h4>${e(c.titre)}</h4>${paras(c.texte)}${src(c.source)}
      </div>`;

    const vers = (l, noms) => {
      const versets = l.debut ? `:${l.debut}${l.fin > l.debut ? '–' + l.fin : ''}` : '';
      const ancre = l.debut ? `-${l.debut}${l.fin > l.debut ? '-' + l.fin : ''}` : '';
      return `<a class="vers-coran" href="#sourate-${l.sourate}${ancre}"><b>${l.sourate}${versets}</b> ${e(noms[l.sourate] || '')} <span aria-hidden="true">→</span></a>`;
    };

    const lien = (l, noms) => {
      const [libelle, aide] = LIENS[l.lien] || [l.lien, ''];
      return `
        <li${l.fiabilite ? ` data-fiabilite="${e(l.fiabilite)}"` : ''}>
          ${vers(l, noms)}
          <div><span class="nature n-${e(l.lien)}" title="${e(aide)}">${e(libelle)}</span> ${e(l.texte)}
          ${l.source ? `<span class="src">Source : ${e(l.source)}</span>` : ''}</div>
        </li>`;
    };

    const fiche = (f, noms, ouverte) => {
      const tete = `
        <span class="quand">${e(f.date)}</span>
        <span class="titre">${e(f.titre)}</span>
        ${f.type === 'CONTEXTE' ? '<span class="genre">Pour comprendre l\'époque</span>' : ''}
        ${f.plan ? `<span class="a-plan">${f.plan.startsWith('carte-') ? 'Carte animée' : f.plan.startsWith('bataille-') ? 'Plan animé de la bataille' : 'Plan animé'}</span>` : ''}`;
      if (f.avenir) return `<li class="fiche avenir ${e(f.type)}" id="f-${e(f.id)}"><div class="tete">${tete}<span class="resume">Fiche à venir</span>${f.coran?.length ? `<span class="liens-avenir">${f.coran.map(l => vers(l, noms)).join('')}</span>` : ''}</div></li>`;
      return `
        <li class="fiche ${e(f.type)}" id="f-${e(f.id)}">
          <details${ouverte ? ' open' : ''}>
            <summary class="tete">${tete}<span class="resume">${e(f.resume)}</span></summary>
            <div class="corps">
              ${f.lieu ? `<p class="lieu"><b>Lieu :</b> ${e(f.lieu)}</p>` : ''}
              ${f.plan ? Site.rendre('plan', f.plan) || PLAN_ABSENT : ''}
              ${f.recits.map(recit).join('')}
              ${f.contextes.map(contexte).join('')}
              ${f.coran.length ? `<h4>Dans le Coran</h4><ul class="liens-coran">${f.coran.map(l => lien(l, noms)).join('')}</ul>` : ''}
              ${f.retenir ? `<div class="retenir"><b>À retenir</b>${paras(f.retenir)}</div>` : ''}
            </div>
          </details>
        </li>`;
    };

    /* En tête de la page Prophètes : l'ordre des prophètes, adresse #prophetes-frise. */
    const arbre = ouvert => `
      <div class="wrap"><div class="fiche arbre" id="f-frise">
        <details${ouvert ? ' open' : ''}>
          <summary class="tete"><span class="titre">Qui vient avant qui ?</span><span class="a-plan">L'arbre des prophètes</span><span class="resume">D'Âdam à Muhammad ﷺ, en un seul schéma. Touchez un nom pour ouvrir sa fiche.</span></summary>
          <div class="corps">${Site.rendre('plan', 'plan-frise') || PLAN_ABSENT}</div>
        </details>
      </div></div>`;

    Site.on('route', async r => {
      const page = Object.hasOwn(PAGES, r.vue) && PAGES[r.vue];
      if (!page) return;
      const app = document.getElementById('app');
      const [d, liste] = await Promise.all([Site.donnees(`data/${r.vue}.json`), Site.donnees('data/sourates.json')]);
      app.dataset.rendu = r.vue;
      document.title = page.nom + " — Le Coran dans l'ordre de la révélation";
      if (!d) {
        app.innerHTML = '<div class="wrap chargement">Cette page est momentanément indisponible.</div>';
        return;
      }
      const noms = Object.fromEntries((liste?.sourates || []).map(s => [s.numero, s.nom]));
      app.innerHTML = `
        <section class="hero"><div class="wrap">
          <h1>${e(page.titre)}</h1>
          <p>${e(page.intro)}</p>
          <nav class="periodes" aria-label="Périodes">${d.periodes.map(p => `<button type="button" class="p-${e(p.code)}" data-periode="${e(p.code)}"><b>${e(p.titre)}</b><span>${e(p.dates)}</span></button>`).join('')}</nav>
        </div></section>
        <div class="barre"><div class="wrap">${Site.rendre('filtre-faibles')}</div></div>
        ${r.vue === 'prophetes' ? arbre(r.fiche === 'frise') : ''}
        <div class="wrap">${d.periodes.map(p => `
          <section class="periode p-${e(p.code)}" id="p-${e(p.code)}">
            <h2>${e(p.titre)}</h2><p class="muted small">${e(p.dates)}</p>
            ${p.fiches.length
              ? `<ol class="fil">${p.fiches.map(f => fiche(f, noms, f.id === r.fiche)).join('')}</ol>`
              : '<p class="attente">Les fiches de cette période seront ajoutées prochainement.</p>'}
          </section>`).join('')}
        </div>`;
      if (r.fiche) document.getElementById('f-' + r.fiche)?.scrollIntoView();
    });

    document.addEventListener('click', ev => {
      const p = ev.target.closest('[data-periode]');
      if (p) document.getElementById('p-' + p.dataset.periode)?.scrollIntoView();
      /* Le bouton « retour » du navigateur ramène à la fiche ouverte. */
      const f = ev.target.closest('.vers-coran, .noeud')?.closest('.fiche');
      if (f) try { history.replaceState(null, '', `#${document.getElementById('app').dataset.rendu}-${f.id.slice(2)}`); } catch { /* ignoré */ }
    });
  },
});
