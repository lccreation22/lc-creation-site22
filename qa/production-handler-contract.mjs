// Contract test only: the real handler runs with fake environment values and a
// fetch stub. No email, advertising event or other network request is sent.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import http from 'node:http';
import https from 'node:https';
import { fileURLToPath } from 'node:url';
import projectPricing from '../src/forms/quote-project.js';
const formRoot = new URL('../src/forms/', import.meta.url);
const source = name => fs.readFileSync(new URL(name, formRoot), 'utf8').replace(/\r\n/g, '\n');
const denyNetwork = () => { throw Error('Network is forbidden in this test'); };
http.request = http.get = https.request = https.get = denyNetwork;
process.env.RESEND_API = 'local-test-only';
process.env.RESEND_FROM = 'Test <sender@example.invalid>';
process.env.RESEND_TO = 'receiver@example.invalid';
let outgoing = [], accepted = true;
globalThis.fetch = async (url, options) => {
  assert.equal(url, 'https://api.resend.com/emails');
  assert.equal(options.method, 'POST');
  outgoing.push(JSON.parse(options.body));
  return { ok: accepted, json: async () => accepted ? { id: 'local-mocked-email-id' } : { message: 'mock rejection' } };
};
const { default: handler } = await import('../api/send-piscine-lead.js');
function node() {
  return { textContent:'', value:'', checked:false, disabled:false, hidden:false,
    classList:{toggle(){}},addEventListener(){},closest(){return {classList:{toggle(){}}};} };
}
function harness(file,prefix,initial,hash,search) {
  const elements={}, listeners={}, capture=[];
  const form={addEventListener(name,fn){listeners[name]=fn;},querySelectorAll(selector){return selector.includes(':checked') ? [{value:'Plantations et aménagement paysager'}] : [];}};
  for(const [id,value] of Object.entries(initial)){elements[prefix+id]=node();elements[prefix+id].value=String(value);}
  for(const id of ['lc63-details','concrete-details','concrete-dimensions'])elements[id]=node();
  elements[file==='bali-form.js'?'bali-form':'lc-project-form']=form;
  const window={location:{hash,search},LCForms:{bindValidation(){},valid(){return true;},money:x=>x+' €',send:async payload=>capture.push(payload)}};
  vm.runInNewContext(source(file),{window,document:{getElementById(id){assert.ok(elements[id],id);return elements[id];}},URLSearchParams,Array,Number});
  return {elements,listeners,capture};
}
const longMessage='M'.repeat(3000);
const projectInitial={offer:'',pac:'Pompe à chaleur','pac-help':'',serenite:'','serenite-help':'',submit:'',status:'','summary-offer':'','summary-equipment':'','summary-scope':'','summary-options':'','summary-price':'','summary-serenite':'',scope:'Piscine seule',budget:38000,timing:'Dans les 6 à 12 mois',first:'Test',last:'Local',email:'test@example.invalid',phone:'0474000001',postal:'1400',terrain:'Plat',length:8,width:4,message:longMessage,website:''};
const project=harness('configurateur-projet.js','project-',projectInitial,'#lc-6-3','?scope=complete&serenite=1');
await project.listeners.submit({preventDefault(){}});
project.elements['project-offer'].value='concrete';project.listeners.change();
await project.listeners.submit({preventDefault(){}});
const baliInitial={scope:'Piscine seule',serenite:'',nom:'Local',prenom:'Test',email:'test@example.invalid',telephone:'0474000001',adresse:'1 rue test','code-postal':'1400',ville:'Test',distance:'Moins de 30 min',budget:'Je confirme un budget cohérent (+30k)',disponibilite:'Été 2027 — à confirmer',terrain:'Plat',engagement:'Projet concret',message:longMessage,submit:'',status:''};
const bali=harness('bali-form.js','bali-',baliInitial,'#formulaire','?scope=complete&serenite=1');
bali.elements['bali-budget'].selectedOptions=[{textContent:'À partir de 30 000 €'}];
await bali.listeners.submit({preventDefault(){}});
bali.elements['bali-disponibilite'].value='Date à définir';
await bali.listeners.submit({preventDefault(){}});
const summaries={'summary-pose':'Pose : Enterrée','summary-liner':'Liner : Sand','summary-evac':'Évacuation : Oui, 38 m³','summary-plage':'Terrasse : Composite, 30 m²','summary-serenite':'Pack Sérénité : 399 €/an','summary-budget':'Budget : 30 000 à 40 000 €','summary-chauffage':'Pompe à chaleur','summary-traitement':'Électrolyseur sel','summary-couverture':'Couverture incluse','summary-entretien':'Robot','summary-loisir':'LED','summary-delai':'Dans les 6 à 12 mois','summary-contact-pref':'Téléphone','summary-price':'35 000 €'};
const woodFunction=source('configurateur-piscine.js').match(/  function buildPayload\(\) \{[\s\S]*?\n  \}\n(?=  form\.addEventListener)/)?.[0];
assert.ok(woodFunction, 'Cannot locate real wood buildPayload');
const woodContext={configuration:{typeProjet:'Piscine + réaménagement complet du jardin',taille:'Familiale',pack:'Confort',pose:'Enterrée',liner:'Sand',loisirs:[],evacuation:'Oui',evacuationM3:38,terrasseMateriau:'Composite',terrasseM2:30,serenite:true,codePostal:'1400',terrain:'Plat'},estimate:{sereniteIncluded:false,annual:399},pricing:{LINER_SURCHARGE:175},value:id=>({'config-prenom':'Test','config-nom':'Local','config-email':'test@example.invalid','config-tel':'0474000001','config-message':longMessage})[id],summaryText:id=>summaries[id]};
vm.runInNewContext(woodFunction+'\nresult=buildPayload();',woodContext);
const submissionId='lc-12345678-1234-4234-8234-123456789abc';
const tracking={schema_version:1,submission_id:submissionId,source_offer:'general_pool',attribution:{utm_source:'local_test',gclid:'local-test-click'},consent:{analytics:true,marketing:false}};
async function run(payload,method='POST') {
  const start=outgoing.length, result={};
  await handler({method,body:JSON.parse(JSON.stringify(payload))},{status(code){result.status=code;return this;},json(data){result.data=data;return this;}});
  result.emails=outgoing.slice(start);return result;
}
const cases=[['LC6.3',project.capture[0]],['Béton',project.capture[1]],['Bali 2027',bali.capture[0]],['Bali date à définir',bali.capture[1]],['Bois',woodContext.result]];
const results={};
for(const [label,payload] of cases){
  payload.tracking={...tracking,source_offer:label==='LC6.3'?'LC_6_3':label==='Béton'?'concrete':'general_pool'};
  assert.ok(payload.message.length>3000);
  const result=await run(payload);results[label]=result;
  assert.equal(result.status,200,label);assert.equal(result.data.ok,true,label);assert.equal(result.data.id,'local-mocked-email-id');
  assert.equal(result.emails.length,1);
  assert.equal(result.emails[0].to,process.env.RESEND_TO,'LC Création recipient retained for '+label);
  assert.ok(!Object.hasOwn(result.emails[0],'bcc'),'No CRM blind copy for '+label);
  assert.ok(!Object.hasOwn(result.emails[0],'cc'),'No CRM copy for '+label);
  assert.ok(result.emails[0].text.includes(payload.message),'Message not preserved in '+label);
  assert.equal(result.data.tracking.event_id,submissionId);
  assert.ok(!result.emails[0].text.includes('local-test-click'),'Marketing attribution without consent');
  console.log('OK real handler: '+label+'; LC Création only, complete message and tracking retained');
}
assert.equal(results['LC6.3'].data.tracking.parameters.source_offer,'LC_6_3');
assert.equal(results['LC6.3'].data.tracking.qualified,true);
assert.ok(results['LC6.3'].emails[0].text.includes('Volet PVC manuel inclus'));
assert.ok(results['LC6.3'].emails[0].text.includes('Pompe à chaleur incluse'));
assert.equal(results['Béton'].data.tracking.parameters.qualification_status,'concrete_budget_review');
assert.ok(results['Béton'].emails[0].text.includes('8 × 4 m'));
assert.ok(results['Bali 2027'].emails[0].text.includes('Disponibilité : Été 2027 — à confirmer'));
assert.ok(results['Bali date à définir'].emails[0].text.includes('Disponibilité : Date à définir'));
const wood=results.Bois.emails[0].text;
assert.ok(wood.includes('Évacuation : Oui (38 m³)'), 'Historical evacChoice/evacM3 aliases missing: email contradicts selected options');
assert.ok(wood.includes('Plage/terrasse : Composite (30 m²)'), 'Historical plageMateriau/plageSurface aliases missing');
const trap=await run({...project.capture[0],website:'robot.invalid'});
assert.equal(trap.data.skipped,'honeypot');assert.equal(trap.emails.length,0);
const noPost=await run({},'GET');assert.equal(noPost.status,405);assert.equal(noPost.emails.length,0);
const fixedOffer = {
  offerId: 'lc63', priceVersion: projectPricing.version, estimationText: projectPricing.quote(projectPricing.lc63).label,
  prenom: 'Test', nom: 'Offre', emailClient: 'test@example.invalid', codePostal: '1390', tracking
};
const direct = await run({...fixedOffer, configuration: {material:'Béton',length:8,width:4}, chauffageTxt:'Sans chauffage'});
assert.equal(direct.status,200);
assert.match(direct.emails[0].subject,/piscine bois.*LC 6\.3/);
assert.match(direct.emails[0].text,/6 × 3 m/);
assert.match(direct.emails[0].text,/25\s?900 € TVAC/);
assert.match(direct.emails[0].text,/Pompe à chaleur incluse/);
assert.doesNotMatch(direct.emails[0].text,/Sans chauffage|8 × 4 m/);
assert.equal(direct.data.tracking.parameters.source_offer,'LC_6_3');
assert.equal(direct.data.tracking.parameters.dimension_band,'6x3');
assert.match(results['Béton'].emails[0].subject,/piscine béton/);
for (const [changes,expected] of [[{estimationText:'17 900 € TVAC'},409],[{codePostal:''},422],[{emailClient:''},422]]) {
  const invalid=await run({...fixedOffer,...changes});
  assert.equal(invalid.status,expected);
  assert.equal(invalid.emails.length,0);
}
console.log('OK demande directe LC 6.3 : offre fixe, coordonnées, attribution et libellés bois/béton');
const woodConfig = {
  material:'Bois', pack:'custom', length:6, width:3, pose:'Hors-sol', cover:'Bâche à bulles avec enrouleur',
  heating:'Sans chauffage', treatment:'Traitement manuel', liner:'Blue', terrain:'Plat', access:'Facile', terrace:'Aucune'
};
const concreteConfig = {...woodConfig,material:'Béton',pose:'Enterrée',cover:'Sans couverture'};
const browser = vm.createContext({});
vm.runInContext(source('pool-pricing.js'),browser);
vm.runInContext(source('quote-project.js'),browser);
function quote(config) {
  const server = projectPricing.quote(config);
  const client = browser.LCProjectQuote.quote(config);
  assert.deepEqual(JSON.parse(JSON.stringify(client)),server);
  return server;
}
for (const [length,width,above,semi,buried,concrete] of [
  [4,2,17900,18795,19690,29535], [5,3,17900,18795,19690,29535], [6,3,19340,20307,21274,31911],
  ['7,25','3,5',22630,23762,24893,37340], [8,4,25460,26733,28006,42009], [10,4,29060,30513,31966,47949]
]) {
  for (const [pose,price] of [['Hors-sol',above],['Semi-enterrée',semi],['Enterrée',buried]]) {
    const q = quote({...woodConfig,length,width,pose});
    assert.equal(q.amount,price); assert.equal(q.startingBase,price); assert.equal(q.options,0);
    assert.deepEqual(q.extra,[]);
  }
  assert.equal(quote({...woodConfig,length,width,pose:'À définir'}).amount,above);
  for (const pose of ['À définir','Enterrée']) {
    const q = quote({...concreteConfig,length,width,pose});
    assert.equal(q.base,concrete); assert.equal(q.amount,concrete);
    assert.equal(q.assumedPose,pose === 'À définir');
    assert.match(q.referenceConditions,/1,40 m/);
    assert.equal(q.label.startsWith('Dès '),pose === 'À définir');
  }
}
assert.equal(quote({...woodConfig,length:'3,5',width:'7,25'}).amount,22630);
for (const depth of ['', '1,40','1.40',1.4]) assert.equal(quote({...concreteConfig,depth}).amount,31911);
for (const changes of [{pose:'Hors-sol'},{pose:'Semi-enterrée'},{depth:1.55},{depth:0},{unknown:true},{width:''},
  {width:0},{width:'abc'},{length:'1e308'},{length:4.8e12,width:4},{terrain:'En pente'},{access:'Étroit'}]) {
  const q = quote({...concreteConfig,...changes,robot:true});
  assert.equal(q.base,null); assert.equal(q.amount,null); assert.equal(q.options,1800); assert.equal(q.label,projectPricing.study);
}
assert.equal(quote({...woodConfig,depth:1.50}).amount,null);
for (const c of [woodConfig,concreteConfig]) {
  const base = quote(c).amount;
  for (const [changes,delta] of [[{heating:'Pompe à chaleur'},3500],[{robot:true},1800],[{liner:'Grey'},175],
    [{liner:'Sand'},175],[{treatment:'Pompe doseuse'},1800],[{treatment:'Électrolyseur sel'},1800],
    [{treatment:'Électrolyseur + régulation pH'},3200],[{serenite:true},0]]) {
    const q = quote({...c,...changes});
    assert.equal(q.amount,base+delta); assert.equal(q.options,delta);
  }
  for(const cover of ['À discuter','Volet PVC manuel','Volet motorisé polycarbonate','Couverture à barres','Volet immergé']) {
    const q = quote({...c,cover});
    assert.equal(q.amount,base); assert.ok(q.extra.some(label=>label.includes('Couverture')));
  }
  const q = quote({...c,liner:'Bali',terrace:'Bois',landscape:true,haul:true});
  assert.equal(q.amount,base); assert.deepEqual(q.extra,['Liner effet pierre de Bali','Terrasse bois','Aménagements','Évacuation des terres']);
  assert.ok(q.label.includes('sur étude'));
}
assert.ok(quote({...concreteConfig,cover:'Bâche à bulles avec enrouleur'}).extra.length);
const selected = {...concreteConfig,heating:'Pompe à chaleur',treatment:'Électrolyseur + régulation pH',
  robot:true,liner:'Sand',cover:'Volet PVC manuel',haul:true,landscape:true,terrace:'Bois',serenite:true};
const priced = quote(selected);
assert.equal(priced.base,31911); assert.equal(priced.options,8675); assert.equal(priced.amount,40586);
assert.equal(quote({...selected,material:'Bois'}).amount,29949);
const lead = {priceVersion:projectPricing.version,configuration:selected,estimationText:priced.label,
  prenom:'Test',nom:'Piscine',emailClient:'test@example.invalid',codePostal:'1390',tracking};
const pricedResult = await run({...lead,pack:'Luxe',taille:'Grande',entretienTxt:'Sans robot',configurationDetails:'Ancien résumé'});
assert.equal(pricedResult.status,200);
const email = pricedResult.emails[0].text;
for(const item of [priced.label,'À la carte','6 × 3 m','Pompe à chaleur','Liner sable','Avec robot','Volet PVC manuel','399 €/an','Aménagements']) assert.ok(email.includes(item),item);
assert.doesNotMatch(email,/Ancien résumé|Sans robot|Pack choisi : Luxe/);
assert.match(pricedResult.emails[0].subject,/piscine béton/);
for (const changes of [{estimationText:projectPricing.money(25900)+' TVAC'},{priceVersion:'2026-12-28-bois-beton'},
  {configuration:{...selected,robot:false}}]) assert.equal((await run({...lead,...changes})).status,409);
for (const changes of [{width:'Infinity'},{pack:'Confort'},{material:'Inconnue'},{pack:'lc63'},{robot:'false'},{terrace:7}]) {
  assert.equal((await run({...lead,configuration:{...selected,...changes}})).status,422);
}
const underStudy = {...selected,terrain:'En pente'};
assert.equal((await run({...lead,configuration:underStudy,estimationText:quote(underStudy).label})).status,200);
assert.equal(quote(projectPricing.lc63).amount,25900);
console.log('OK prix à la carte identiques navigateur/serveur : pose, structures, options unitaires, suppléments sur étude, offre fixe et e-mail.');
accepted=false;
const originalError=console.error;console.error=()=>{};
const failure=await run(project.capture[0]);console.error=originalError;
assert.equal(failure.status,500);assert.equal(failure.data.ok,false);assert.ok(!failure.data.id);
console.log('OK honeypot, method guard and delivery error contract. No real network calls.');
