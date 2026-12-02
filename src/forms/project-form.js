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
  const labels = {custom:'Sur mesure', lc63:'LC 6.3', bali:'Inspiration Bali', Essentiel:'Essentiel', Confort:'Confort', Luxe:'Luxe'};
  const liner = {Blue:'Bleu',Grey:'Gris',Sand:'Sable'};
  let step = 1, completedSteps = 0, sending = false, delivered = false;
  function values() {
    const v = Object.fromEntries(new FormData(form));
    for (const key of ['unknown','robot','haul','serenite','landscape']) v[key] = field(key).checked;
    v.length = v.unknown ? '' : field('length').value; v.width = v.unknown ? '' : field('width').value;
    v.depth = field('depth').value; v.material = field('material').value;
    return v;
  }
  function preset(pack) {
    field('pack').value = pack;
    if (pack === 'custom') return;
    field('material').value = 'Bois'; field('unknown').checked = false;
    field('length').value = pack === 'lc63' || pack === 'bali' ? 6 : 5;
    field('width').value = pack === 'lc63' || pack === 'bali' ? 3 : 3.2;
    field('depth').value = '';
    field('pose').value = pack === 'lc63' ? 'Standard de l’offre' : pack === 'bali' ? 'À définir' : 'Hors-sol';
    field('cover').value = Q.covers[pack] || 'À discuter';
    field('heating').value = pack === 'Essentiel' ? 'Sans chauffage' : 'Pompe à chaleur';
    field('treatment').value = pack === 'Luxe' ? 'Pompe doseuse' : 'Traitement manuel';
    field('robot').checked = pack === 'Luxe'; field('liner').value = pack === 'bali' ? '' : 'Blue';
  }
  function size(length,width) {
    field('unknown').checked = false; field('length').value = length; field('width').value = width;
    field('length').setCustomValidity(''); field('width').setCustomValidity('');
  }
  const query = new URLSearchParams(location.search);
  const intent = location.hash.slice(1) || (query.get('projet') === 'offre-6x3' ? 'lc-6-3' : '');
  if (intent === 'lc-6-3') preset('lc63');
  if (intent === 'beton' || intent === 'piscine-beton') field('material').value = 'Béton';
  if (intent === 'bali') preset('bali');
  if (intent === 'compacte') preset('Essentiel');
  if (intent === '4x2' || intent === '8x4') size(...intent.split('x'));
  if (query.get('serenite') === '1') field('serenite').checked = true;
  if (query.get('scope') === 'complete') field('landscape').checked = true;
  if (['complete','terrace'].includes(query.get('scope'))) field('terrace').value = 'À étudier';
  function packLabel(c,q) {
    if (q.amount === null && c.pack !== 'custom' && c.pack !== 'bali') return 'Sur mesure';
    if (c.pack === 'bali' && (c.material !== 'Bois' || Number(c.length) !== 6 || Number(c.width) !== 3)) return 'Sur mesure';
    return labels[c.pack];
  }
  function rows(c, q) {
    const dims = c.unknown || !c.length ? 'À définir ensemble' : c.length + ' × ' + c.width + ' m' + (c.depth ? ' · profondeur ' + c.depth + ' m' : '');
    const lines = [
      ['Piscine', c.material + ' · ' + packLabel(c,q) + ' · ' + dims],
      ['Terrain', [c.postal,c.pose,c.terrain,'Accès : '+c.access].filter(Boolean).join(' · ')],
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
    for (const n of ['length','width']) {
      field(n).disabled = c.unknown; field(n).required = !c.unknown;
      if (c.unknown) field(n).setCustomValidity('');
    }
    const base = !c.unknown && !c.length && !c.width && c.pack === 'custom' && c.material !== 'Béton';
    el('pool-side-kicker').textContent = base ? 'Votre point de départ' : 'Votre projet';
    el('pool-side-price').textContent = base ? 'Piscine à partir de 17 900 € TVAC*' : q.label;
    const desc = c.pack === 'lc63' && q.amount !== null ? 'LC 6.3 · 6 × 3 m. Terrassement standard, dalle, pose, mise en service, PAC et volet manuel PVC inclus.' :
      c.pack === 'Essentiel' && q.amount !== null || base ? '*Référence à 17 900 € TVAC : Compacte bois 5 × 3,2 m hors-sol, pack Essentiel, liner bleu. PAC, robot et abords exclus de la base.' :
      q.amount !== null ? 'Estimation selon le format, la pose et les options sélectionnées.' : 'Nous étudierons vos dimensions, les équipements et l’accès à votre terrain.';
    el('pool-side-detail').textContent = desc + (q.extra.length ? ' À chiffrer : ' + q.extra.join(', ') + '.' : '');
    el('pool-inclusions').textContent = c.pack === 'lc63' ? 'L’offre LC 6.3 comprend la pompe à chaleur et le volet PVC manuel. Une modification de ces inclusions entraîne une étude personnalisée.' :
      Q.covers[c.pack] ? 'Couverture du pack : ' + Q.covers[c.pack] + '.' : 'Indiquez les équipements que vous souhaitez faire étudier.';
    if (step === 4) { const recap = el('pool-recap'); recap.replaceChildren(); api.recap(recap,rows(c,q)); }
    const label = step === 4 ? 'ENVOYER MON PROJET' : 'Continuer';
    if (!sending && !delivered) {submit.textContent = label; if (mobile) mobile.textContent = label;}
  }
  function show(n, focus=true) {
    step=n;
    steps.forEach((s,i)=>s.hidden = i+1 !== step);
    for (const b of form.querySelectorAll('[data-goto]')) {
      const current = Number(b.dataset.goto) === n;
      if (current) b.setAttribute('aria-current','step'); else b.removeAttribute('aria-current');
      b.disabled = Number(b.dataset.goto) > completedSteps + 1;
    }
    back.hidden = n === 1; render();
    if (n > 1) api.track('step',n);
    if (focus) el('pool-step-'+n).focus();
  }
  function valid(n) {
    for (const input of steps[n-1].querySelectorAll('input,select,textarea')) {
      if (!input.disabled && input.required && !String(input.value).trim()) input.setCustomValidity('Merci de compléter ce champ.');
      if (!input.disabled && !input.reportValidity()) return false;
    }
    return true;
  }
  form.addEventListener('input',e=>{ if (e.target.setCustomValidity) e.target.setCustomValidity('');render(); });
  form.addEventListener('change',e=>{
    if (e.target.name === 'unknown') {field('length').setCustomValidity(''); field('width').setCustomValidity('');}
    if (e.target.name === 'pack') {preset(e.target.value); field('width').setCustomValidity(''); field('length').setCustomValidity('');}
    render();
  });
  form.addEventListener('click',e=>{
    const b = e.target.closest('button');
    if (!b || sending || delivered) return;
    if (b.dataset.size) size(...b.dataset.size.split(','));
    if (b.hasAttribute('data-reference')) {preset('Essentiel'); field('length').setCustomValidity(''); field('width').setCustomValidity('');}
    if (b.dataset.goto) { const n=Number(b.dataset.goto); if(n<=step || valid(step)) show(n); }
    if (b === back && step > 1) show(step-1);
    render();
  });
  function project(c,q) {
    const summary = rows(c,q);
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
    e.preventDefault(); if(sending || delivered || !valid(step)) return;
    if(step < 4) { completedSteps=Math.max(completedSteps,step); show(step+1); return; }
    for (let n=1;n<4;n++) {
      if (!steps[n-1].querySelector(':invalid')) continue;
      show(n);valid(n);return;
    }
    const c=values(), q=Q.quote(c);
    sending=true; if(mobile) mobile.setAttribute('aria-disabled','true');
    try {
      const payload=project(c,q);
      delivered=await api.send(payload,{button:submit,status,rows:rows(c,q),requireId:true,
        sourceOffer:intent==='lc-6-3'?'LC_6_3':intent==='beton'?'concrete':'general_pool',
        successText:'Votre demande a bien été enregistrée. LC Création vous recontactera pour étudier votre projet. '+q.label+'.'});
      if(delivered) {
        for(const x of form.elements) x.disabled=true;
        if(mobile) mobile.textContent='Projet enregistré';
      }
    } finally {sending=false;if(mobile && !delivered) mobile.removeAttribute('aria-disabled');}
  });
  if(mobile) {
    mobile.href='#pool-form'; mobile.addEventListener('click',e=>{e.preventDefault();if(!sending && !delivered) form.requestSubmit(submit);});
  }
  show(1,false);
  api.track('start');
})();
