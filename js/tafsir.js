/* Menu déroulant « Tafsir » sous chaque verset :
   tafsir court (Résumé de l'Exégèse, QuranEnc), révélation décalée, blocs à intérêt. */
Site.module('tafsir', {
  init() {
    const e = Site.esc;

    const blocInteret = b => `
      <div class="bloc theme${b.theme ? ' c-' + e(b.theme) : ''}" data-fiabilite="${e(b.fiabilite)}">
        <div class="badges">
          ${Site.rendre('badge', 'themes', b.theme)}
          ${(b.badges || []).map(x => Site.rendre('badge', 'badges', x)).join('')}
          ${Site.rendre('badge', 'fiabilite', b.fiabilite)}
        </div>
        ${b.titre ? `<h4>${e(b.titre)}</h4>` : ''}
        ${String(b.texte || '').split(/\n{2,}/).map(p => `<p>${e(p)}</p>`).join('')}
        ${b.source ? `<p class="src">Source : ${e(b.source)}</p>` : ''}
      </div>`;

    Site.part('tafsir', ({ v, texte, enrichi, decale: groupe }) => {
      const blocs = enrichi?.interet || [];
      /* Le contexte d'un groupe de versets décalés s'affiche une fois, sur son premier verset. */
      const decale = groupe && (v === groupe.debut || !groupe.debut) ? groupe : null;
      const court = texte?.tafsir
        ? `<p>${e(texte.tafsir)}</p><p class="src">Résumé de l'Exégèse du noble Coran — QuranEnc.com</p>`
        : `<p class="muted small">Tafsir court en attente d'import (Résumé de l'Exégèse, QuranEnc).</p>`;
      const dec = decale ? `
        <div class="bloc" data-fiabilite="${e(decale.fiabilite)}">
          <div class="etiquette">Révélation à un autre moment</div>
          <div class="badges">${Site.rendre('badge', 'fiabilite', decale.fiabilite)}</div>
          <p style="margin-top:8px">${e(decale.contexte)}</p>
          ${decale.source ? `<p class="src">Source : ${e(decale.source)}</p>` : ''}
        </div>` : '';
      const nb = blocs.length + (decale ? 1 : 0);
      return `
        <details class="tafsir">
          <summary>Tafsir${nb ? ` <span class="muted small">· ${nb} point${nb > 1 ? 's' : ''} à connaître</span>` : ''}</summary>
          <div class="corps">
            <div class="bloc"><div class="etiquette">Sens du verset</div>${court}</div>
            ${dec}
            ${blocs.map(blocInteret).join('')}
          </div>
        </details>`;
    });
  },
});
