import {escapeHtml} from './layout.mjs';
import {startingPrice, conditions} from './pool-offer.mjs';
import quote from './forms/quote-project.js';

const select = (name, title, opts) => `<label class="pool-field"><span>${title}</span><select name="${name}">${opts.map(item => {
  const [value,label] = Array.isArray(item) ? item : [item,item];
  return `<option value="${escapeHtml(value)}">${escapeHtml(label)}</option>`;
}).join('')}</select></label>`;
const input = (name, label, attrs) => `<label class="pool-field"><span>${label}</span><input name="${name}" ${attrs}></label>`;
const tick = (name,label) => `<label class="pool-check"><input type="checkbox" name="${name}"><span>${label}</span></label>`;
const optionPrice = (label, amount) => amount ? label + ' · +' + quote.money(amount) : label;
const step = (n,title,body) => `<section class="config-step pool-step" data-step="${n}" ${n===1?'':'hidden'} aria-labelledby="pool-step-${n}"><h2 id="pool-step-${n}" tabindex="-1">${title}</h2>${body}</section>`;

export default function renderForm(assets) {
 const unknown='À définir';
 const city = input('postal','Code postal du chantier','required inputmode="numeric" pattern="[0-9]{4}" maxlength="4" autocomplete="postal-code" placeholder="Ex. 1390"');
 const dim = (key,label) => input(key,label,'type="number" step="any" min="0.01" inputmode="decimal"');
 const sections = [
 step(1,'Quelle piscine souhaitez-vous ?', `<div class="pool-routes">
   <button type="button" class="pool-route" data-route="wood"><strong>Piscine bois sur mesure</strong><span>Choisir mes dimensions et mes équipements</span></button>
   <button type="button" class="pool-route" data-route="concrete"><strong>Piscine béton sur mesure</strong><span>Choisir mes dimensions et mes équipements</span></button>
   <button type="button" class="pool-route pool-route-offer" data-route="lc63"><strong>Offre LC 6.3</strong><span>6 × 3 m · 25 900 € TVAC · Demande directe</span></button>
   </div>`),
 step(2,'Quelles dimensions souhaitez-vous ?', `
   <div class="pool-dimensions">${dim('length','Longueur (m)')}${dim('width','Largeur (m)')}${dim('depth','Profondeur (facultatif, m)')}</div>
   ${tick('unknown','Je ne connais pas encore mes dimensions')}
   <div class="pool-shortcuts"><span>Essayer un format</span>${[[4,2],[5,3],[6,3],[8,4]].map(([l,w]) => `<button type="button" data-size="${l},${w}">${l} × ${w} m</button>`).join('')}</div>`),
 step(3,'Comment se présente le terrain ?', `<div class="pool-fields">${select('pose','Implantation',[unknown,'Hors-sol','Semi-enterrée','Enterrée'])}${select('terrain','Terrain',['À étudier','Plat','En pente'])}${select('access','Accès des machines',['À vérifier','Facile','Étroit'])}</div>${tick('haul','Prévoir l’évacuation des terres')}<p class="pool-hint">Nous évaluerons les volumes et les contraintes d’accès avec vous.</p>`),
 step(4,'Quels équipements souhaitez-vous ?', `<p class="pool-hint">Les suppléments indiqués sont TVAC. Les postes sur étude seront précisés dans votre devis.</p><div class="pool-fields">
 ${select('cover','Couverture',['À discuter','Sans couverture','Bâche à bulles avec enrouleur',...['Volet PVC manuel','Volet motorisé polycarbonate','Couverture à barres','Volet immergé'].map(v => [v,v+' · sur étude'])])}
 ${select('heating','Chauffage',['Sans chauffage',['Pompe à chaleur',optionPrice('Pompe à chaleur',quote.optionPrices.heating['Pompe à chaleur'])],'À étudier'])}
 ${select('treatment','Traitement de l’eau',['Traitement manuel',...['Électrolyseur sel','Électrolyseur + régulation pH','Pompe doseuse'].map(v => [v,optionPrice(v,quote.optionPrices.treatment[v])]),'À étudier'])}
 ${select('liner','Liner',[['Blue','Bleu uni'],['Sand',optionPrice('Sable',quote.optionPrices.liner.Sand)],['Grey',optionPrice('Gris',quote.optionPrices.liner.Grey)],['Bali','Motif pierre de Bali · sur étude'],['','À définir']])}
 </div><div class="pool-checks">${tick('robot',optionPrice('Robot nettoyeur',quote.optionPrices.robot))}${tick('serenite','Suivi annuel Sérénité · 399 €/an')}</div>
 <h3>Les abords et votre projet</h3><div class="pool-fields">
 ${select('terrace','Terrasse',['Aucune','Bois','Composite','Grès cérame','À étudier'])}
 ${select('budget','Budget envisagé',[unknown,'Moins de 15 000 €','15 000 à 20 000 €','20 000 à 30 000 €','30 000 à 40 000 €','Plus de 40 000 €'])}
 ${select('timing','Calendrier souhaité',[unknown,'Dans les 3 à 6 mois','Dans les 6 à 12 mois','Pour la saison suivante'])}</div>
 ${tick('landscape','Prévoir des aménagements autour du bassin')}`),
 step(5,'Vos coordonnées', `<div id="pool-fixed-recap" hidden><p><strong>Piscine bois 6 × 3 m · <span id="pool-fixed-price"></span></strong></p><details><summary>Inclusions et conditions de l’offre</summary><p id="pool-fixed-inclusions"></p><a href="piscine-bois-25900.html#conditions" target="_blank" rel="noopener">Voir les conditions de chantier</a></details></div><div id="pool-recap"></div><div class="pool-fields">
 ${input('first','Prénom','required maxlength="100" autocomplete="given-name"')}${input('last','Nom','required maxlength="100" autocomplete="family-name"')}
 ${input('email','E-mail','type="email" required maxlength="200" autocomplete="email"')}${input('phone','Téléphone (facultatif)','type="tel" maxlength="35" autocomplete="tel"')}${city}
 </div><label class="pool-field"><span>Votre message (facultatif)</span><textarea name="note" rows="3" maxlength="3000"></textarea></label>
 <div class="pool-trap" aria-hidden="true"><label>Site internet<input name="website" tabindex="-1" autocomplete="off"></label></div>
 <p class="pool-hint">LC Création utilise ces informations pour étudier votre demande et vous recontacter. <a href="politique-confidentialite.html" target="_blank" rel="noopener">Confidentialité</a></p>`)
 ];
 return `<section class="pool-builder"><div class="pool-heading"><p class="eyebrow">LC Création · Grez-Doiceau</p><h1 id="pool-title">Votre projet piscine.</h1></div>
 <div class="pool-layout"><form id="pool-form" novalidate><ol class="pool-progress" aria-label="Étapes" hidden>${['Projet','Dimensions','Terrain','Équipements','Coordonnées'].map((s,i)=>`<li><button type="button" data-goto="${i+1}" ${i===0?'aria-current="step"':'disabled'}>${s}</button></li>`).join('')}</ol>
 ${sections.join('')}
 <div class="pool-controls" hidden><button class="btn btn-outline" type="button" id="pool-back">Retour</button><button class="btn btn-primary" type="submit" id="pool-next">Continuer</button></div>
 <div id="pool-status" tabindex="-1" aria-live="polite"></div></form>
 <aside class="pool-side"><img src="${assets.poolDay}" width="1600" height="965" alt="Piscine et terrasse réalisées par LC Création"><div><p class="eyebrow" id="pool-side-kicker">Votre point de départ</p><strong id="pool-side-price" aria-live="polite">${startingPrice}</strong><p id="pool-side-detail">${conditions}</p><small>Exemple de réalisation avec aménagements.</small></div></aside></div></section>`;
}
