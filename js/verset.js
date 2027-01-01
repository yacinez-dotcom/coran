/* Carte d'un verset : référence, icône de révélation décalée, texte arabe, traduction,
   noms d'Allah, puis le menu Tafsir. Chaque partie vient de son propre module. */
Site.module('verset', {
  init() {
    const e = Site.esc;
    const horloge = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>';

    /* Notes de la traduction : les repères [1], [2]… deviennent des appels colorés
       qui montrent leur note au survol (ou au toucher sur mobile). Le texte n'est pas modifié. */
    const avecNotes = (fr, notes) => {
      const n = {};
      String(notes || '').split('\n').forEach(l => {
        const m = l.match(/^\s*\[(\d+)\]\s*(.*)$/);
        if (m) n[m[1]] = m[2];
      });
      return e(fr).replace(/\[(\d+)\]/g, (tout, k) => n[k] === undefined ? tout
        : `<span class="note" tabindex="0" role="button" aria-label="Note ${k} : ${e(n[k])}" data-note="${e(n[k])}">[${k}]</span>`);
    };

    Site.part('verset', ctx => {
      const { s, v, texte, enrichi, decale } = ctx;
      const ar = texte?.ar
        ? `<div class="ar" lang="ar" dir="rtl">${e(texte.ar)} <span aria-hidden="true">﴿${e(v.toLocaleString('ar-EG'))}﴾</span></div>`
        : `<div class="fr muted small" style="padding-top:10px">Texte arabe en attente d'import (Tanzil).</div>`;
      const fr = texte?.fr
        ? `<div class="fr">${avecNotes(texte.fr, texte.notes)}</div>`
        : `<div class="fr muted small">Traduction en attente d'import (Rachid Maach, QuranEnc).</div>`;
      const noms = Site.rendre('noms', enrichi?.noms);
      return `
        <article class="verset" id="v-${s}-${v}">
          <div class="haut">
            <span class="ref">${e(ctx.libelle || `${s}:${v}`)}</span>
            ${decale ? `<span class="decale" title="${decale.debut ? `Versets ${decale.debut} à ${decale.fin} : ` : ''}révélés à un autre moment que le début de la sourate${decale.debut && v !== decale.debut ? ` (contexte dans le Tafsir du verset ${s}:${decale.debut})` : ''}">${horloge} Révélation décalée</span>` : ''}
            ${texte?.sajda ? '<span class="badge sajda" title="Verset de prosternation : il est recommandé de se prosterner en le récitant ou en l\'entendant">Prosternation</span>' : ''}
            <span class="pastilles">${Site.rendre('pastilles', enrichi?.interet)}</span>
          </div>
          ${ar}
          ${fr}
          ${noms ? `<div class="noms">${noms}</div>` : ''}
          ${ctx.schema ? `<details class="schema-v"><summary><span>${e(ctx.schema.titre)}</span></summary>${Site.rendre('plan', ctx.schema.id)}</details>` : ''}
          ${Site.rendre('tafsir', ctx)}
        </article>`;
    });
  },
});
