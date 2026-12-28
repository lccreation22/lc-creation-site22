(() => {
  'use strict';
  const form = document.getElementById('pool-form');
  if (!form) return;
  const Q = window.LCProjectQuote, api = window.LCForms;
  const field = name => form.elements.namedItem(name);
  const el = id => document.getElementById(id);
  const steps = [...form.querySelectorAll('[data-step]')];
  const submit = el('pool-next'), back = el('pool-back'), status = el('pool-status');
  const mobile = document.querySelector('.mobile-action-bar .btn');
  const routeTitles = { wood: 'Votre piscine bois sur mesure.', concrete: 'Votre piscine béton sur mesure.', lc63: 'Votre offre LC 6.3.' };
  const bubbleCover = 'Bâche à bulles avec enrouleur';
  const progress = form.querySelector('.pool-progress');
  const controls = form.querySelector('.pool-controls');
  const customSteps = [1,2,3,4,5], offerSteps = [1,5];
  let route = '', step = 1, furthest = 0, sending = false, delivered = false;
  let activeMaterial = '';
  const materialSettings = {};
  const materialFields = ['pose','cover','heating','treatment','liner','robot'];
  function activateMaterial(next) {
    if (next === 'lc63' || next === activeMaterial) return;
    if (activeMaterial) {
      materialSettings[activeMaterial] = Object.fromEntries(materialFields.map(name => {
        const input = field(name);
        return [name, input.type === 'checkbox' ? input.checked : input.value];
      }));
    }
    const saved = materialSettings[next];
    for (const name of materialFields) {
      const input = field(name);
      if (input.type === 'checkbox') input.checked = saved ? saved[name] : input.defaultChecked;
      else if (saved) input.value = saved[name];
      else if (name === 'cover' && next === 'wood') input.value = bubbleCover;
      else input.value = input.options[0].value;
    }
    const coverOption = [...field('cover').options].find(option => option.value === bubbleCover);
    coverOption.textContent = bubbleCover + (next === 'wood' ? ' · incluse' : ' · sur étude');
    activeMaterial = next;
  }
  function itinerary() { return route === 'lc63' ? offerSteps : customSteps; }
  function values() {
    const v = Object.fromEntries(new FormData(form));
    if (route === 'lc63') return {...Q.lc63, first:v.first, last:v.last, email:v.email, phone:v.phone, postal:v.postal, note:v.note, website:v.website};
    for (const key of ['unknown','robot','haul','serenite','landscape']) v[key] = field(key).checked;
    v.length = v.unknown ? '' : field('length').value; v.width = v.unknown ? '' : field('width').value;
    v.depth = v.unknown ? '' : field('depth').value;
    v.material = route === 'concrete' ? 'Béton' : 'Bois';
    v.pack = 'custom';
    return v;
  }
  function size(length,width) {
    field('unknown').checked = false; field('length').value = length; field('width').value = width;
    field('length').setCustomValidity(''); field('width').setCustomValidity('');
  }
  function rows(c, q) {
    if (c.pack === 'lc63') return [['Piscine bois', 'LC 6.3 · 6 × 3 m'], ['Offre en conditions standards', q.label], ['Inclus', Q.lc63Inclusions]];
    const dims = q.size ? q.size + (c.depth ? ' · profondeur ' + String(c.depth).replace('.', ',') + ' m' : '') : 'À définir ensemble';
    const lines = [
      ['Piscine', c.material + ' · ' + dims],
      ['Terrain', [c.pose,c.terrain,'Accès : '+c.access].filter(Boolean).join(' · ')],
      ['Équipements', [c.cover === 'À discuter' ? 'Couverture à discuter' : c.cover,c.heating === 'À étudier' ? 'Chauffage à étudier' : c.heating,c.treatment === 'À étudier' ? 'Traitement à étudier' : c.treatment,Q.linerNames[c.liner] || 'Liner à définir',c.robot ? 'Avec robot' : ''].filter(Boolean).join(' · ')],
      ['Abords', [c.terrace === 'Aucune' ? 'Sans terrasse' : 'Terrasse : '+c.terrace,c.landscape ? 'Aménagements souhaités' : '',c.haul ? 'Évacuation demandée' : ''].filter(Boolean).join(' · ')],
      ['Budget et calendrier', c.budget + ' · ' + c.timing]
    ];
    if (q.amount !== null) {
      lines.push(['Bassin posé TVAC',Q.money(q.base)]);
      lines.push(['Conditions de l’estimation',q.referenceConditions]);
    }
    for (const [option, price] of q.pricedOptions) lines.push([option, '+' + Q.money(price)]);
    lines.push(['Estimation',q.label]);
    if (Q.depthNeedsStudy(c)) lines.push(['Profondeur souhaitée','À chiffrer sur étude']);
    if (q.extra.length) lines.push(['À chiffrer',q.extra.join(', ')]);
    if (c.serenite) lines.push(['Suivi annuel','Sérénité · 399 €/an en supplément']);
    return lines;
  }
  function render() {
    const c = values(), q = Q.quote(c);
    for (const name of ['length','width','depth']) {
      const input = field(name);
      input.disabled = c.unknown || route === 'lc63';
      input.required = !input.disabled && name !== 'depth';
      if (input.disabled) input.setCustomValidity('');
    }
    const initial = !route || (route === 'wood' && !c.length && !c.width && !c.unknown);
    let kicker = 'Votre projet', price = q.label;
    let desc = 'Nous étudierons vos dimensions, les équipements et l’accès à votre terrain.';
    if (initial) {
      kicker = 'Votre point de départ';
      price = Q.startingPrice;
      desc = 'Prix de référence pour une piscine bois de 5 × 3 m. ' + Q.referenceConditions;
    } else if (route === 'concrete' && step === 2 && !q.size && !c.unknown) {
      price = 'Indiquez vos dimensions';
      desc = 'La longueur et la largeur permettent d’estimer votre bassin béton enterré.';
    } else if (route === 'lc63') {
      desc = 'Offre LC 6.3 · Piscine bois 6 × 3 m, en conditions standards de chantier.';
    } else if (q.amount !== null) {
      kicker = 'Votre estimation · ' + q.size;
      desc = q.referenceConditions;
    }
    if (Q.depthNeedsStudy(c)) desc += ' La profondeur souhaitée sera chiffrée sur étude.';
    el('pool-side-kicker').textContent = kicker;
    el('pool-side-price').textContent = price;
    el('pool-side-detail').textContent = desc + (step >= 4 && q.extra.length ? ' À chiffrer : ' + q.extra.join(', ') + '.' : '');
    if (step === 5) {
      const recap = el('pool-recap');
      recap.hidden = route === 'lc63';
      el('pool-fixed-recap').hidden = !recap.hidden;
      if (recap.hidden) {
        el('pool-fixed-price').textContent = q.label;
        el('pool-fixed-inclusions').textContent = Q.lc63Inclusions + ' Prix en conditions standards de chantier.';
      } else {
        recap.replaceChildren(); api.recap(recap,rows(c,q));
      }
    }
    if (!sending && !delivered) {
      submit.textContent = step === 5 ? (route === 'lc63' ? 'Demander l’offre LC 6.3' : 'Envoyer mon projet') : 'Continuer';
      if (mobile) mobile.textContent = step === 1 ? 'Choisir ma piscine' : submit.textContent;
    }
  }
  function show(n, focus=true) {
    step=n;
    const path = itinerary(), position = path.indexOf(n);
    furthest = Math.max(furthest, position);
    form.dataset.route = route;
    el('pool-title').textContent = routeTitles[route] || 'Votre projet piscine.';
    steps.forEach(s => {s.hidden = Number(s.dataset.step) !== n;});
    progress.hidden = n === 1;
    controls.hidden = n === 1;
    for (const b of progress.querySelectorAll('[data-goto]')) {
      const target = Number(b.dataset.goto), index = path.indexOf(target);
      b.parentElement.hidden = index < 0;
      if (target === n) b.setAttribute('aria-current','step'); else b.removeAttribute('aria-current');
      b.disabled = index < 0 || index > furthest;
    }
    if (!delivered) {status.replaceChildren(); status.className='';}
    render();
    if (position > 0) api.track('step',position + 1);
    if (focus) el('pool-step-'+n).focus();
  }
  function choose(next,focus=true) {
    if (!Object.hasOwn(routeTitles,next)) return;
    activateMaterial(next);
    route = next;
    furthest = 0;
    show(itinerary()[1],focus);
  }
  function navigate(n) {
    if (n === 1) {
      route = ''; furthest = 0;
      const url = new URL(location.href);
      url.hash = '';
      if (url.searchParams.get('projet') === 'offre-6x3') url.searchParams.delete('projet');
      history.replaceState(history.state,'',url);
    }
    show(n);
  }
  function valid(n) {
    const inputs = [...steps[n-1].querySelectorAll('input,select,textarea')].filter(input => !input.disabled);
    for (const input of inputs) {
      if (input.required && !String(input.value).trim()) input.setCustomValidity('Merci de compléter ce champ.');
      if (!input.checkValidity()) {input.focus(); input.reportValidity(); return false;}
    }
    return true;
  }
  function advance(n) {
    const path = itinerary();
    const from = path.indexOf(step), to = path.indexOf(n);
    for (let i=from; i<to; i++) {
      if (i !== from) show(path[i]);
      if (!valid(path[i])) return;
    }
    navigate(n);
  }
  form.addEventListener('input',e=>{
    if (e.target.setCustomValidity) e.target.setCustomValidity('');
    if (step !== 5) render();
  });
  form.addEventListener('change',()=>{
    if (step !== 5) render();
  });
  form.addEventListener('click',e=>{
    const b = e.target.closest('button');
    if (!b || sending || delivered) return;
    if (b.dataset.route) {choose(b.dataset.route); return;}
    if (b.dataset.goto) {advance(Number(b.dataset.goto)); return;}
    if (b === back) {navigate(itinerary()[itinerary().indexOf(step)-1]); return;}
    if (b.dataset.size) size(...b.dataset.size.split(','));
    if (b !== submit) render();
  });
  function project(c,q) {
    const summary = rows(c,q);
    if (route === 'lc63') {
      return {offerId:'lc63',source:'configurateur-piscine',projet:'Piscine',poolType:'wood',priceVersion:Q.version,
        configuration:Q.lc63,prenom:c.first.trim(),nom:c.last.trim(),emailClient:c.email.trim(),tel:c.phone.trim(),codePostal:c.postal,
        typeProjet:'Bois',pack:'LC 6.3',taille:'6 × 3 m',length:Q.lc63.length,width:Q.lc63.width,pose:Q.lc63.pose,
        chauffageTxt:'Pompe à chaleur incluse',couvertureTxt:'Volet PVC manuel inclus',estimationText:q.label,
        configurationDetails:summary.map(r=>r.join(' : ')).join('\n'),message:c.note.trim(),website:c.website || ''};
    }
    const configuration = {};
    for (const k of ['pack','material','length','width','depth','pose','terrain','access','cover','heating','treatment','liner','terrace','unknown','robot','haul','landscape','serenite']) configuration[k]=c[k];
    const poolType = c.material === 'Béton' ? 'concrete' : c.material === 'Bois' ? 'wood' : 'undecided';
    return {source:'configurateur-piscine',projet:'Piscine',poolType,priceVersion:Q.version,configuration,
      prenom:c.first.trim(),nom:c.last.trim(),emailClient:c.email.trim(),tel:c.phone.trim(),codePostal:c.postal,terrain:c.terrain+' · accès '+c.access,
      typeProjet:c.material,pack:'À la carte',taille:q.size || 'À définir',
      length:c.length,width:c.width,pose:c.pose, chauffageTxt:'Chauffage : '+c.heating,traitementTxt:'Traitement : '+c.treatment,
      couvertureTxt:'Couverture : '+c.cover,entretienTxt:c.robot ? 'Avec robot' : 'Sans robot',plageMateriau:c.terrace,
      budgetText:'Budget envisagé : '+c.budget,delaiTxt:'Délai souhaité : '+c.timing,evacChoice:c.haul?'Oui':'Non',
      estimationText:q.label,configurationDetails:summary.map(r=>r.join(' : ')).join('\n'),message:c.note.trim(),website:c.website || ''};
  }
  form.addEventListener('submit',async e=>{
    e.preventDefault();
    if (sending || delivered || step === 1) return;
    const path = itinerary(), position = path.indexOf(step);
    if (position < path.length-1) {advance(path[position+1]); return;}
    for (const n of path.slice(1,-1)) {
      if (!steps[n-1].querySelector(':invalid')) continue;
      show(n); valid(n); return;
    }
    if (!valid(step)) return;
    const c=values(), q=Q.quote(c);
    sending=true;
    if(mobile) mobile.setAttribute('aria-disabled','true');
    try {
      const payload=project(c,q);
      delivered=await api.send(payload,{button:submit,status,rows:rows(c,q),requireId:true,
        sourceOffer:route==='lc63'?'LC_6_3':route==='concrete'?'concrete':'general_pool',
        successText:route==='lc63'?'Votre demande pour l’offre LC 6.3 à '+q.label+' a bien été enregistrée. LC Création vous recontactera pour convenir d’un rendez-vous.':
          'Votre demande a bien été enregistrée. LC Création vous recontactera pour étudier votre projet. '+q.label+'.'});
      if(delivered) {
        for(const x of form.elements) x.disabled=true;
        if(mobile) mobile.textContent='Demande enregistrée';
      }
    } finally {sending=false;if(mobile && !delivered) mobile.removeAttribute('aria-disabled');}
  });
  if(mobile) {
    mobile.href='#pool-form';
    mobile.addEventListener('click',e=>{
      e.preventDefault();
      if (sending || delivered) return;
      if (step === 1) form.querySelector('[data-route="wood"]').focus();
      else form.requestSubmit(submit);
    });
  }
  const knownIntents = ['lc-6-3','beton','piscine-beton','bois','piscine-bois','compacte','bali','4x2','8x4'];
  function openIntent(initial,previousHash='') {
    if (sending || delivered) return;
    const query = new URLSearchParams(location.search);
    const hash = location.hash.slice(1);
    if (!initial && !knownIntents.includes(hash) && (hash || !knownIntents.includes(previousHash))) return;
    const intent = knownIntents.includes(hash) ? hash : (query.get('projet') === 'offre-6x3' ? 'lc-6-3' : '');
    if (intent === 'compacte' || intent === 'bali') activateMaterial('wood');
    if (intent === 'compacte') {
      size(5,3);
      field('pose').value = 'Hors-sol';
    }
    if (intent === 'bali') {
      size(6,3);
      field('liner').value = 'Bali';
      field('landscape').checked = true;
    }
    if (intent === '4x2' || intent === '8x4') size(...intent.split('x'));
    if (query.get('serenite') === '1') field('serenite').checked = true;
    if (query.get('scope') === 'complete') field('landscape').checked = true;
    if (['complete','terrace'].includes(query.get('scope'))) field('terrace').value = 'À étudier';
    const direct = {'lc-6-3':'lc63','beton':'concrete','piscine-beton':'concrete','bois':'wood','piscine-bois':'wood','compacte':'wood','bali':'wood'};
    route = Object.hasOwn(direct,intent) ? direct[intent] : '';
    form.dataset.route = route;
    if (initial) api.track('start');
    if (route) choose(route,!initial);
    else {furthest=0;show(1,!initial);}
  }
  openIntent(true);
  window.addEventListener('hashchange',e=>openIntent(false,new URL(e.oldURL).hash.slice(1)));
})();
