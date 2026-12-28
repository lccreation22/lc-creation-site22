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
  const labels = {custom:'Sur mesure', bali:'Inspiration Bali', Essentiel:'Essentiel', Confort:'Confort', Luxe:'Luxe'};
  const liner = {Blue:'Bleu',Grey:'Gris',Sand:'Sable'};
  const progress = form.querySelector('.pool-progress');
  const controls = form.querySelector('.pool-controls');
  const customSteps = [1,2,3,4,5], offerSteps = [1,5];
  let route = '', step = 1, furthest = 0, sending = false, delivered = false;
  let activeMaterial = '';
  const materialSettings = {};
  const materialFields = ['pack','pose','cover','heating','treatment','liner','robot'];
  function activateMaterial(next) {
    if (next === 'lc63' || next === activeMaterial) return;
    if (activeMaterial) {
      materialSettings[activeMaterial] = Object.fromEntries(materialFields.map(name => {
        const input = field(name);
        return [name, input.type === 'checkbox' ? input.checked : input.value];
      }));
      const saved = materialSettings[next];
      for (const name of materialFields) {
        const input = field(name);
        if (input.type === 'checkbox') input.checked = saved ? saved[name] : input.defaultChecked;
        else input.value = saved ? saved[name] : input.options[0].value;
      }
    }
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
    v.pack = route === 'wood' ? field('pack').value : 'custom';
    return v;
  }
  function preset(pack) {
    field('pack').value = pack;
    if (pack === 'custom') return;
    field('cover').value = Q.covers[pack] || 'À discuter';
    field('heating').value = pack === 'Essentiel' ? 'Sans chauffage' : 'Pompe à chaleur';
    field('treatment').value = pack === 'Luxe' ? 'Pompe doseuse' : 'Traitement manuel';
    field('robot').checked = pack === 'Luxe';
    field('liner').value = pack === 'bali' ? '' : 'Blue';
  }
  function compact() {
    size(5,3.2);
    if (route !== 'wood') return;
    if (field('pose').value === 'À définir') field('pose').value = 'Hors-sol';
    preset('Essentiel');
  }
  function size(length,width) {
    field('unknown').checked = false; field('length').value = length; field('width').value = width;
    field('length').setCustomValidity(''); field('width').setCustomValidity('');
  }
  function packLabel(c,q) {
    if (q.amount === null && c.pack !== 'custom' && c.pack !== 'bali') return 'Sur mesure';
    if (c.pack === 'bali' && (c.material !== 'Bois' || Number(c.length) !== 6 || Number(c.width) !== 3)) return 'Sur mesure';
    return labels[c.pack];
  }
  function rows(c, q) {
    if (c.pack === 'lc63') return [['Piscine bois', 'LC 6.3 · 6 × 3 m'], ['Offre en conditions standards', q.label], ['Inclus', Q.lc63Inclusions]];
    const dims = c.unknown || !c.length ? 'À définir ensemble' : c.length + ' × ' + c.width + ' m' + (c.depth ? ' · profondeur ' + c.depth + ' m' : '');
    const lines = [
      ['Piscine', c.material + ' · ' + packLabel(c,q) + ' · ' + dims],
      ['Terrain', [c.pose,c.terrain,'Accès : '+c.access].filter(Boolean).join(' · ')],
      ['Équipements', [c.cover,c.heating,c.treatment,liner[c.liner] ? 'Liner '+liner[c.liner] : 'Liner à définir',c.robot ? 'Avec robot' : ''].filter(Boolean).join(' · ')],
      ['Abords', [c.terrace === 'Aucune' ? 'Sans terrasse' : 'Terrasse : '+c.terrace,c.landscape ? 'Aménagements souhaités' : '',c.haul ? 'Évacuation demandée' : ''].filter(Boolean).join(' · ')],
      ['Budget et calendrier', c.budget + ' · ' + c.timing]
    ];
    if (q.amount !== null) {
      lines.push(['Base TVAC',Q.money(q.base)]);
      if (q.pose) lines.push(['Adaptation de pose',Q.money(q.pose)]);
      if (q.options) lines.push(['Options chiffrées',Q.money(q.options)]);
    }
    lines.push(['Estimation',q.label]);
    if (q.extra.length) lines.push(['À chiffrer',q.extra.join(', ')]);
    if (c.serenite || c.pack === 'Luxe') lines.push(['Suivi annuel',c.pack === 'Luxe' ? 'Inclus selon conditions du pack Luxe' : 'Sérénité · 399 €/an en option']);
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
    const base = !route || (route === 'wood' && !c.length && !c.width && !c.unknown);
    el('pool-side-kicker').textContent = base ? 'Votre point de départ' : 'Votre projet';
    el('pool-side-price').textContent = base ? 'Piscine à partir de 17 900 € TVAC*' : q.label;
    const desc = route === 'lc63' ? 'Offre LC 6.3 · Piscine bois 6 × 3 m, en conditions standards de chantier.' :
      base || (c.pack === 'Essentiel' && q.amount !== null) ? '*Référence à 17 900 € TVAC : Compacte bois 5 × 3,2 m hors-sol, pack Essentiel, liner bleu. PAC, robot et abords exclus de la base.' :
      q.amount !== null ? 'Estimation selon le format, la pose et les options sélectionnées.' : 'Nous étudierons vos dimensions, les équipements et l’accès à votre terrain.';
    el('pool-side-detail').textContent = desc + (q.extra.length ? ' À chiffrer : ' + q.extra.join(', ') + '.' : '');
    el('pool-inclusions').textContent = Q.covers[c.pack] ? 'Couverture du pack : ' + Q.covers[c.pack] + '.' : 'Indiquez les équipements que vous souhaitez faire étudier.';
    const wood = route === 'wood';
    el('pool-wood-packs').hidden = !wood;
    field('pack').disabled = !wood;
    form.querySelector('[data-reference]').textContent = wood ? 'Compacte 5 × 3,2 m' : '5 × 3,2 m';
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
  form.addEventListener('change',e=>{
    if (e.target.name === 'pack') preset(e.target.value);
    if (step !== 5) render();
  });
  form.addEventListener('click',e=>{
    const b = e.target.closest('button');
    if (!b || sending || delivered) return;
    if (b.dataset.route) {choose(b.dataset.route); return;}
    if (b.dataset.goto) {advance(Number(b.dataset.goto)); return;}
    if (b === back) {navigate(itinerary()[itinerary().indexOf(step)-1]); return;}
    if (b.dataset.size) size(...b.dataset.size.split(','));
    if (b.hasAttribute('data-reference')) compact();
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
      typeProjet:c.material,pack:packLabel(c,q),taille:q.size || (c.length && c.width ? c.length+' × '+c.width+' m' : 'À définir'),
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
    if (intent === 'compacte') {route='wood'; compact();}
    if (intent === 'bali') {
      if (!field('pack').querySelector('[value="bali"]')) field('pack').add(new Option('Inspiration Bali','bali'));
      size(6,3); preset('bali');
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
