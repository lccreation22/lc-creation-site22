(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./pool-pricing.js'));
  else root.LCProjectQuote = factory(root.LCPoolPricing);
})(typeof globalThis !== 'undefined' ? globalThis : this, function (pricing) {
  'use strict';
  const version = '2026-12-02';
  const study = 'Projet personnalisé — prix après étude';
  const sizes = { Compacte: [5, 3.2], Familiale: [6, 4.2], Grande: [8.35, 4.9] };
  const packs = ['Essentiel', 'Confort', 'Luxe'];
  const covers = { Essentiel: 'Bâche à bulles avec enrouleur', Confort: 'Volet PVC manuel', Luxe: 'Volet motorisé polycarbonate', lc63: 'Volet PVC manuel' };
  const lc63 = Object.freeze({
    material: 'Bois', pack: 'lc63', length: 6, width: 3, pose: 'Standard de l’offre',
    liner: 'standard', heating: 'Pompe à chaleur', cover: covers.lc63
  });
  const lc63Inclusions = 'Terrassement standard, dalle, pose, filtration, pompe à chaleur, volet PVC manuel, mise en service et premier contrôle Sérénité offert.';
  const money = n => new Intl.NumberFormat('fr-BE', {maximumFractionDigits: 0}).format(n) + ' €';
  function quote(c) {
    const size = Object.keys(sizes).find(k => sizes[k][0] === Number(c.length) && sizes[k][1] === Number(c.width));
    const pack = c.pack;
    const custom = { amount: null, base: null, options: 0, pose: 0, extra: [], label: study, size: size || '', version };
    if (c.unknown || !c.length || !c.width || c.material !== 'Bois' || c.depth || c.terrain === 'En pente' || c.access === 'Étroit') return custom;
    let base, amount, options = 0, pose = 0;
    const extra = [];
    if (pack === 'lc63') {
      if (Number(c.length) !== 6 || Number(c.width) !== 3 || c.pose !== lc63.pose || c.heating !== lc63.heating || c.cover !== lc63.cover || !['standard','Blue'].includes(c.liner)) return custom;
      base = amount = 25900;
      if (c.treatment && c.treatment !== 'Traitement manuel') extra.push('Traitement');
      if (c.robot) extra.push('Robot');
    } else {
      if (!size || !packs.includes(pack) || !['Hors-sol', 'Semi-enterrée', 'Enterrée'].includes(c.pose)) return custom;
      if (c.cover !== covers[pack] || (pack !== 'Essentiel' && c.heating !== 'Pompe à chaleur') || !['Blue','Grey','Sand'].includes(c.liner)) return custom;
      if (pack === 'Luxe' && (!c.robot || c.treatment === 'Traitement manuel')) return custom;
      const result = pricing.calculate({ taille: size, pack, pose: c.pose, liner: c.liner, chauffage: c.heating,
        traitement: c.treatment, entretien: c.robot ? 'Avec robot nettoyeur' : 'Sans robot', loisirs: [] });
      base = result.base; amount = result.rounded; options = result.options; pose = Math.round(result.pose);
    }
    if (c.terrace && c.terrace !== 'Aucune') extra.push('Terrasse ' + c.terrace.toLowerCase());
    if (c.landscape) extra.push('Aménagements');
    if (c.haul) extra.push('Évacuation');
    if (c.heating === 'À étudier') extra.push('Chauffage');
    if (c.treatment === 'À étudier' && !extra.includes('Traitement')) extra.push('Traitement');
    return { base, amount, pose, options, extra, size: size || '', version,
      label: money(amount) + ' TVAC' + (extra.length ? ' + suppléments sur étude' : '') };
  }
  return { version, study, sizes, covers, lc63, lc63Inclusions, money, quote };
});
