(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./pool-pricing.js'));
  else root.LCProjectQuote = factory(root.LCPoolPricing);
})(typeof globalThis !== 'undefined' ? globalThis : this, function (pricing) {
  'use strict';
  const version = '2027-01-a-la-carte';
  const study = 'Projet personnalisé — prix après étude';
  const woodPlacement = { 'Hors-sol':'hors-sol', 'Semi-enterrée':'en pose semi-enterrée', 'Enterrée':'en pose enterrée' };
  const woodConditions = pose => 'Base bois ' + woodPlacement[pose] + ' sur terrain plat, avec accès machine facile. L’équipement de référence comprend la filtration, le liner bleu uni et la bâche à bulles avec enrouleur.';
  const referenceConditions = woodConditions('Hors-sol');
  const concreteConditions = 'Base béton enterrée sur terrain plat, avec accès machine facile et profondeur intérieure de référence de 1,40 m. L’équipement de référence comprend la filtration et le liner bleu uni.';
  const linerNames = { Blue:'Liner bleu uni', Grey:'Liner gris', Sand:'Liner sable', Bali:'Liner effet pierre de Bali' };
  const optionPrices = pricing.optionPrices;
  const lc63 = Object.freeze({
    material: 'Bois', pack: 'lc63', length: 6, width: 3, pose: 'Standard de l’offre',
    liner: 'standard', heating: 'Pompe à chaleur', cover: 'Volet PVC manuel'
  });
  const lc63Inclusions = 'Terrassement standard, dalle, pose, filtration, pompe à chaleur, volet PVC manuel, mise en service et premier contrôle Sérénité offert.';
  const money = n => new Intl.NumberFormat('fr-BE', {maximumFractionDigits: 0}).format(n) + ' €';
  const startingAmount = money(pricing.baseForDimensions(5, 3));
  const startingPrice = 'Piscine bois à partir de ' + startingAmount + ' TVAC';
  function depthNeedsStudy(c) {
    if (c.depth === undefined || c.depth === null || c.depth === '') return false;
    return c.material !== 'Béton' || pricing.metres(c.depth) !== 1.4;
  }
  function selectedOptions(c) {
    const pricedOptions = [], extra = [];
    for (const [field, category] of [['heating','Chauffage'],['treatment','Traitement de l’eau'],['liner','Liner']]) {
      const value = c[field], prices = optionPrices[field];
      if (!Object.hasOwn(prices, value)) {
        extra.push(field === 'liner' && value === 'Bali' ? linerNames.Bali : category);
      } else if (prices[value] > 0) {
        pricedOptions.push([field === 'liner' ? linerNames[value] : value, prices[value]]);
      }
    }
    if (c.robot === true) pricedOptions.push(['Robot nettoyeur', optionPrices.robot]);
    const covered = c.material === 'Bois' && c.cover === 'Bâche à bulles avec enrouleur';
    if (!covered && !['Sans couverture','Aucune'].includes(c.cover)) {
      extra.push(c.cover && c.cover !== 'À discuter' ? 'Couverture : ' + c.cover : 'Couverture');
    }
    if (c.terrace && c.terrace !== 'Aucune') extra.push('Terrasse ' + c.terrace.toLowerCase());
    if (c.landscape) extra.push('Aménagements');
    if (c.haul) extra.push('Évacuation des terres');
    return { pricedOptions, options: pricedOptions.reduce((sum, item) => sum + item[1], 0), extra };
  }
  function quote(c) {
    const length = pricing.metres(c.length), width = pricing.metres(c.width);
    const size = !c.unknown && length && width ? (length + ' × ' + width).replaceAll('.', ',') + ' m' : '';
    const result = { amount: null, base: null, startingBase: null, pose: 0, options: 0, pricedOptions: [], extra: [],
      assumedPose: false, referenceConditions: '', label: study, size, version };
    if (c.pack === 'lc63') {
      if (!size || c.material !== 'Bois' || length !== 6 || width !== 3 || c.pose !== lc63.pose ||
          c.heating !== lc63.heating || c.cover !== lc63.cover || !['standard','Blue'].includes(c.liner)) return result;
      return { ...result, base:25900, amount:25900, label:money(25900) + ' TVAC' };
    }
    if (!['Bois','Béton'].includes(c.material) || (c.pack && c.pack !== 'custom')) return result;
    Object.assign(result, selectedOptions(c));
    if (!size || depthNeedsStudy(c) || c.terrain === 'En pente' || c.access === 'Étroit') return result;
    const concrete = c.material === 'Béton';
    result.assumedPose = !c.pose || c.pose === 'À définir';
    const pose = result.assumedPose ? (concrete ? 'Enterrée' : 'Hors-sol') : c.pose;
    const basin = pricing.installedBasin(pricing.baseForDimensions(length, width), pose, c.material);
    if (basin === null) return result;
    const base = Math.round(basin);
    const amount = base + result.options;
    if (!Number.isSafeInteger(amount)) return result;
    const hypothesis = concrete ? concreteConditions : woodConditions(pose);
    result.referenceConditions = (result.assumedPose ? 'Hypothèse de pose à confirmer. ' : '') + hypothesis;
    result.base = result.startingBase = base;
    result.amount = amount;
    result.label = (result.assumedPose ? 'Dès ' : '') + money(amount) + ' TVAC' + (result.extra.length ? ' + suppléments sur étude' : '');
    return result;
  }
  return { version, study, startingAmount, startingPrice, referenceConditions, concreteConditions, depthNeedsStudy,
    linerNames, optionPrices, lc63, lc63Inclusions, money, metres: pricing.metres, quote };
});
