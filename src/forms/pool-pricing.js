(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.LCPoolPricing = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  var LINER_SURCHARGE = 175;
  var SERENITE_ANNUAL = 399;
  // Anciens formulaires enregistrés avec un nom de taille, sans dimensions.
  var LEGACY_GRID = {
    Compacte: { Essentiel: 17900, Confort: 23290, Luxe: 28290 },
    Familiale: { Essentiel: 18990, Confort: 26990, Luxe: 31990 },
    Grande: { Essentiel: 21990, Confort: 30990, Luxe: 36990 }
  };
  var TERRACE = { Bois: 140, Composite: 190, 'Gres cerame': 150 };
  var SIZES = { Compacte: [5, 3.2], Familiale: [6, 4.2], Grande: [8.35, 4.9] };
  var EVAC = {
    Compacte: { 'Hors-sol': 0, 'Semi-enterrée': 18, Enterrée: 30 },
    Familiale: { 'Hors-sol': 0, 'Semi-enterrée': 22, Enterrée: 38 },
    Grande: { 'Hors-sol': 0, 'Semi-enterrée': 30, Enterrée: 55 }
  };
  function positive(value) { return Math.max(0, Number(value) || 0); }
  const woodBase = {
    minimum: 17900, referenceArea: 15, referencePerimeter: 16,
    perSquareMetre: 360, perLinearMetre: 180
  };
  const optionPrices = {
    heating: { 'Sans chauffage': 0, 'Pompe à chaleur': 3500 },
    treatment: { 'Traitement manuel': 0, 'Électrolyseur sel': 1800, 'Électrolyseur + régulation pH': 3200, 'Pompe doseuse': 1800 },
    liner: { Blue: 0, Grey: LINER_SURCHARGE, Sand: LINER_SURCHARGE },
    robot: 1800
  };
  function metres(value) {
    if (typeof value === 'string') value = Number(value.trim().replace(',', '.'));
    return Number.isFinite(value) && value > 0 ? value : null;
  }
  function baseForDimensions(length, width) {
    length = metres(length);
    width = metres(width);
    if (!length || !width) return null;
    const extraArea = length * width - woodBase.referenceArea;
    const extraPerimeter = 2 * (length + width) - woodBase.referencePerimeter;
    const dimensionsUplift = Math.max(0, woodBase.perSquareMetre * extraArea + woodBase.perLinearMetre * extraPerimeter);
    const price = woodBase.minimum + dimensionsUplift;
    if (!Number.isFinite(price) || price > Number.MAX_SAFE_INTEGER) return null;
    // Corrige uniquement l'imprécision binaire aux seuils de cinq euros.
    const rounded = 10 * Math.round(Number((price / 10).toFixed(8)));
    return Number.isSafeInteger(rounded) ? rounded : null;
  }
  const woodPosePercent = { 'Hors-sol': 100, 'Semi-enterrée': 105, 'Enterrée': 110 };
  function installedBasin(base, pose, material) {
    if (base === null || !Object.hasOwn(woodPosePercent, pose)) return null;
    if (material !== 'Bois' && !(material === 'Béton' && pose === 'Enterrée')) return null;
    const installedWood = base * woodPosePercent[pose] / 100;
    const basin = material === 'Béton' ? installedWood * 1.5 : installedWood;
    return Number.isSafeInteger(Math.round(basin)) ? basin : null;
  }
  function calculate(c) {
    // Compatibilité avec les anciens formulaires à tailles nommées.
    var base = LEGACY_GRID[c.taille] && LEGACY_GRID[c.taille][c.pack];
    if (!base) throw new Error('Pack ou taille inconnus');
    var luxe = c.pack === 'Luxe';
    var options = (c.liner === 'Sand' || c.liner === 'Grey') ? LINER_SURCHARGE : 0;
    if (c.pack === 'Essentiel' && c.chauffage === 'Pompe à chaleur') options += 3500;
    // La valeur HTML historique est « Électrolyseur sel » ; l’ancien calcul attendait « au sel ».
    if (c.traitement === 'Électrolyseur sel' || c.traitement === 'Électrolyseur au sel') options += 1800;
    if (c.traitement === 'Électrolyseur + régulation pH') options += 3200;
    if (!luxe && c.traitement === 'Pompe doseuse') options += 1800;
    if (!luxe && c.entretien === 'Avec robot nettoyeur') options += 1800;
    (c.loisirs || []).forEach(function (value) {
      if (value === 'Spot LED couleur (RGB)' && !luxe) options += 600;
      if (value === 'Douche solaire extérieure') options += 800;
      if (value === 'Nage à contre-courant') options += 6500;
    });
    var legacyPose = c.pose === 'Semi-enterrée' ? 1.1 : c.pose === 'Enterrée' ? 1.2 : 1;
    var basin = base * legacyPose;
    var terrace = positive(c.terrasseM2) * (TERRACE[c.terrasseMateriau] || 0);
    var evacuation = c.evacuation === 'Oui' ? positive(c.evacuationM3) * 80 * 1.21 : 0;
    var total = basin === null ? null : basin + options + terrace + evacuation;
    var rounded = total === null ? null : Math.round(total);
    return { base: base, pose: basin === null ? null : basin - base, options: options, terrace: terrace, evacuation: evacuation, total: total, rounded: Number.isSafeInteger(rounded) ? rounded : null, annual: !luxe && c.serenite ? SERENITE_ANNUAL : 0, sereniteIncluded: luxe };
  }
  function defaultEvacuation(size, pose) { return EVAC[size] && EVAC[size][pose] || 0; }
  function defaultTerrace(size) { var s = SIZES[size]; return s ? Math.round(((s[0] + 2) * (s[1] + 2) - s[0] * s[1]) * 10) / 10 : 0; }
  return { LINER_SURCHARGE: LINER_SURCHARGE, SERENITE_ANNUAL: SERENITE_ANNUAL, optionPrices: optionPrices, metres: metres, baseForDimensions: baseForDimensions, installedBasin: installedBasin, calculate: calculate, defaultEvacuation: defaultEvacuation, defaultTerrace: defaultTerrace };
});
