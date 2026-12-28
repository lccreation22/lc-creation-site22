import {escapeHtml} from './layout.mjs';

const select = (name, title, opts) => `<label class="pool-field"><span>${title}</span><select name="${name}">${opts.map(item => {
  const [value,label] = Array.isArray(item) ? item : [item,item];
  return `<option value="${escapeHtml(value)}">${escapeHtml(label)}</option>`;
}).join('')}</select></label>`;
const input = (name, label, attrs) => `<label class="pool-field"><span>${label}</span><input name="${name}" ${attrs}></label>`;
const tick = (name,label) => `<label class="pool-check"><input type="checkbox" name="${name}"><span>${label}</span></label>`;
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
   <div class="pool-shortcuts"><span>Essayer un format</span><button type="button" data-size="4,2">4 × 2 m</button><button type="button" data-size="8,4">8 × 4 m</button><button type="button" data-reference>Compacte 5 × 3,2 m</button></div>`),
 step(3,'Comment se présente le terrain ?', `<div class="pool-fields">${select('pose','Implantation',[unknown,'Hors-sol','Semi-enterrée','Enterrée'])}${select('terrain','Terrain',['À étudier','Plat','En pente'])}${select('access','Accès des machines',['À vérifier','Facile','Étroit'])}</div>${tick('haul','Prévoir l’évacuation des terres')}<p class="pool-hint">Nous évaluerons les volumes et les contraintes d’accès avec vous.</p>`),
 step(4,'Comment souhaitez-vous l’équiper ?', `<div id="pool-wood-packs">${select('pack','Équipement de départ',[['custom','Je choisis mes équipements'],['Essentiel','Pack Essentiel'],['Confort','Pack Confort'],['Luxe','Pack Luxe']])}</div><p id="pool-inclusions"></p><div class="pool-fields">
 ${select('cover','Couverture',['À discuter','Bâche à bulles avec enrouleur','Volet PVC manuel','Volet motorisé polycarbonate','Couverture à barres','Volet immergé'])}
 ${select('heating','Chauffage',['À étudier','Sans chauffage','Pompe à chaleur'])}
 ${select('treatment','Traitement de l’eau',['À étudier','Traitement manuel','Électrolyseur sel','Électrolyseur + régulation pH','Pompe doseuse'])}
 ${select('liner','Couleur du liner',[['','À définir'],['Blue','Bleu'],['Sand','Sable'],['Grey','Gris']])}
 ${select('terrace','Terrasse',['Aucune','Bois','Composite','Grès cérame','À étudier'])}
 ${select('budget','Budget envisagé',[unknown,'Moins de 15 000 €','15 000 à 20 000 €','20 000 à 30 000 €','30 000 à 40 000 €','Plus de 40 000 €'])}
 ${select('timing','Calendrier souhaité',[unknown,'Dans les 3 à 6 mois','Dans les 6 à 12 mois','Pour la saison suivante'])}</div>
 <div class="pool-checks">${tick('robot','Robot nettoyeur')}${tick('landscape','Prévoir des aménagements autour du bassin')}${tick('serenite','Étudier le suivi annuel Sérénité')}</div>`),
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
 <aside class="pool-side"><img src="${assets.poolDay}" width="1600" height="965" alt="Piscine et terrasse réalisées par LC Création"><div><p class="eyebrow" id="pool-side-kicker">Votre point de départ</p><strong id="pool-side-price">Piscine à partir de 17 900 € TVAC*</strong><p id="pool-side-detail">*Compacte bois 5 × 3,2 m hors-sol, pack Essentiel, liner bleu. PAC, robot et abords exclus. Autres configurations sur étude.</p><small>Exemple de réalisation avec aménagements.</small></div></aside></div></section>`;
}
