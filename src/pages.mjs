import {startingAmount, startingPrice, conditions} from './pool-offer.mjs';
/** Secondary pages. Shared navigation, footer and form delivery are owned by the site shell. */
export default function createPages(A = {}) {
  const esc = (v = '') => String(v).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const asset = key => A[key] || A.hero || '';
  const pic = (src, alt, eager = false, extra = '', width = 1600, height = 1100) => '<img src="' + esc(src || A.hero || '') + '" alt="' + esc(alt) + '" width="' + width + '" height="' + height + '" loading="' + (eager ? 'eager' : 'lazy') + '" decoding="async"' + (eager ? ' fetchpriority="high"' : '') + extra + '>';
  const image = (key, alt, eager = false) => pic(asset(key), alt, eager, A[key + 'Srcset'] ? ' srcset="' + esc(A[key + 'Srcset']) + '" sizes="' + (eager ? '100vw' : '(max-width: 760px) 100vw, 60vw') + '"' : '', A[key + 'Width'] || 1600, A[key + 'Height'] || 1100);
  const architecturalVisual = () => '<div class="lc-architectural-visual"><p class="eyebrow">Étude sur mesure</p><svg class="lc-pool-plan" viewBox="0 0 720 500" role="img" aria-label="Schéma de principe d’un bassin rectangulaire avec escalier, sans dimensions contractuelles"><defs><pattern id="plan-grid" width="32" height="32" patternUnits="userSpaceOnUse"><path d="M32 0H0V32" fill="none" stroke="currentColor" stroke-opacity=".10" stroke-width="1"/></pattern></defs><rect x="40" y="30" width="640" height="440" fill="url(#plan-grid)"/><g fill="none" stroke="currentColor" stroke-width="1.2"><rect x="110" y="100" width="500" height="300" stroke-opacity=".35"/><rect x="155" y="140" width="410" height="220" rx="3"/><rect x="167" y="152" width="386" height="196" stroke-opacity=".45"/><path d="M167 270h78v78M167 290h58v58M167 310h38v38"/><path d="M155 80h410M155 68v24M565 68v24M640 140v220M628 140h24M628 360h24" stroke-opacity=".5"/><path d="M112 100 80 68M610 400l32 32M155 140l12 12M553 348l12 12" stroke-opacity=".3"/></g></svg><span class="lc-plan-caption">Votre terrain. Vos dimensions. Votre projet.</span></div>';
  const button = (label, href, kind = 'primary', extra = '') => '<a class="btn btn-' + kind + '" href="' + esc(href) + '"' + extra + '>' + label + '<span aria-hidden="true">↗</span></a>';
  const link = (label, href) => '<a class="link-arrow" href="' + esc(href) + '">' + label + '<span aria-hidden="true"> ↗</span></a>';
  const list = items => '<ul class="spec-list">' + items.map(x => '<li>' + x + '</li>').join('') + '</ul>';
  const section = (content, cls = '', id = '') => '<section class="section ' + cls + '"' + (id ? ' id="' + id + '"' : '') + '><div class="container">' + content + '</div></section>';
  const intro = (eyebrow, title, text = '') => '<div class="lc-section-heading"><p class="eyebrow">' + eyebrow + '</p><h2>' + title + '</h2>' + (text ? '<p class="intro">' + text + '</p>' : '') + '</div>';
  const faq = items => '<div class="accordion lc-faq">' + items.map(([q, a]) => '<details><summary>' + q + '</summary><div class="lc-faq-answer">' + a + '</div></details>').join('') + '</div>';
  const figure = (key, alt, caption = '', cls = '') => '<figure class="image-frame ' + cls + '">' + image(key, alt) + (caption ? '<figcaption class="caption">' + caption + '</figcaption>' : '') + '</figure>';
  const hero = ({eyebrow, title, copy, key = 'hero', alt, price = '', actions = '', note = '', caption = '', cls = '', overlay = true}) =>
    '<section class="section lc-page-hero ' + (key === 'concretePlan' ? 'lc-page-hero-plan ' : overlay ? 'lc-page-hero-photo ' : '') + cls + '"><div class="container lc-page-hero-grid"><div class="lc-page-hero-copy">' + (eyebrow ? '<p class="eyebrow">' + eyebrow + '</p>' : '') + '<h1>' + title + '</h1>' + (copy ? '<p class="intro">' + copy + '</p>' : '') + (price ? '<p class="lc-page-price">' + price + '</p>' : '') + '<div class="lc-actions">' + actions + '</div>' + (note ? '<p class="lc-smallprint">' + note + '</p>' : '') + '</div><figure class="lc-page-visual image-frame">' + (key === 'concretePlan' ? architecturalVisual() : image(key, alt || 'Réalisation LC Création', true)) + (caption ? '<figcaption class="caption">' + caption + '</figcaption>' : '') + '</figure></div></section>';
  const endCTA = (title = 'Votre terrain. Votre prochain projet.', copy = 'Piscine, terrasse, niveaux et finitions : présentons ensemble les contours de votre extérieur.', href = 'configurateur-piscine.html', label = 'CONFIGURER MA PISCINE') => section('<div class="lc-end-cta"><div><p class="eyebrow">LC Création · Grez-Doiceau et Brabant wallon</p><h2>' + title + '</h2><p>' + copy + '</p></div><div class="lc-actions">' + button(label, href) + '<a class="lc-phone-link" href="tel:+32474693800">0474 69 38 00</a></div></div>', 'section-dark');

  const stepCopy = [
    'L’implantation, les niveaux et les accès sont étudiés avant l’ouverture du terrain.',
    'Le support est préparé, puis la structure est assemblée et contrôlée.',
    'Les surfaces intérieures sont préparées avant la pose du revêtement.',
    'Le liner est installé et ajusté à la configuration du bassin.',
    'Filtration, vannes et commandes sont organisées pour rester accessibles.',
    'Nous contrôlons le fonctionnement et expliquons les gestes du quotidien.',
    'Margelles, habillage et raccords avec les abords terminent l’ensemble.'
  ];
  const steps = () => '<div class="steps lc-build-steps">' + (A.steps || []).map((s, i) => '<article class="step"><div class="step-image">' + pic(s.image, s.alt || s.title, false, '', s.width, s.height) + '</div><div class="lc-step-copy"><span class="step-number">' + String(i + 1).padStart(2, '0') + '</span><h3>' + esc(s.title) + '</h3><p>' + (stepCopy[i] || '') + '</p></div></article>').join('') + '</div><p class="caption">' + esc(A.stepsCaption || 'Notre méthode en images. Photographies de plusieurs interventions LC Création.') + '</p>';
  const guaranteeBand = () => '<div class="proof-band lc-proof-band"><div><strong>10 ans</strong><span>Garantie fabricant sur les structures bois AQUAPINS, selon conditions.</span></div><div><strong>Mise en service</strong><span>Une installation expliquée et une prise en main accompagnée.</span></div><div><strong>Pack Sérénité</strong><span>Un suivi annuel proposé pour votre piscine.</span></div></div>';
  const gallery = (items = A.gallery || []) => '<div class="gallery-grid lc-project-gallery">' + items.map((g, i) => '<figure class="lc-project-image lc-project-image-' + (i % 3) + '">' + '<button class="photo-open" type="button" data-zoom aria-label="Agrandir : ' + esc(g.title || 'Réalisation LC Création') + '">' + pic(g.image, g.alt || g.title, false, '', g.width || 1600, g.height || 1100) + '<span aria-hidden="true">Agrandir ↗</span></button><figcaption><h3>' + esc(g.title || 'Réalisation LC Création') + '</h3>' + (g.city ? '<p>' + esc(g.city) + '</p>' : '') + '</figcaption></figure>').join('') + '</div>';
  const structureCard = ({title, key, alt, caption, advantages, limits, href, cta}) => `
    <article class="lc-product-card lc-structure-card">
      <figure><div class="lc-product-photo">${image(key, alt)}</div><figcaption>${caption}</figcaption></figure>
      <div class="lc-product-copy">
        <h3>${title}</h3>
        <h4>Avantages</h4>${list(advantages)}
        <h4>Limites</h4>${list(limits)}
        ${button(cta, href, 'outline')}
      </div>
    </article>`;
  const includedLC = [
    ['Le bassin et les finitions', ['Piscine bois premium 6 × 3 m', 'Escalier intégré d’angle', 'Paroi intérieure lisse', 'Double margelle bois de 15 cm à vis invisibles', 'Liner de la sélection standard LC Création']],
    ['Les équipements', ['Filtre PPG Filter+', 'Pompe à vitesse variable Invereco', 'Coffret connecté CLEA 2', 'Deux projecteurs LED', 'Volet hors-sol PVC manuel', 'Pompe à chaleur']],
    ['La réalisation', ['Terrassement standard et dalle', 'Pose par LC Création', 'Mise en service et explication du fonctionnement', 'Premier contrôle Sérénité offert']]
  ];
  const inclusions = () => '<div class="grid-3 lc-inclusions">' + includedLC.map(([title, items], i) => '<article><span class="lc-block-number">0' + (i + 1) + '</span><h3>' + title + '</h3>' + list(items) + '</article>').join('') + '</div>';
  const modelConditions = '<p>Le prix de 25 900 € TVAC s’applique en conditions standards de chantier. L’accès, les niveaux, la nature du terrain et les raccordements sont vérifiés lors de l’étude.</p>' + list(['Terrassement complexe, évacuation des terres et soutènements : chiffrage selon le projet.', 'Accès machine difficile ou raccordements anormalement éloignés : adaptations à étudier.', 'Traitement automatique, terrasse et aménagements périphériques : en supplément selon le devis.']);

  const pages = {};

  pages['piscines.html'] = {
    title: 'Piscines sur mesure à Grez-Doiceau · dès 17 900 € TVAC',
    description: startingPrice + '. Choisissez vos dimensions et vos équipements. LC 6.3 à 25 900 € TVAC.',
    body: [
      hero({
        title: 'Votre piscine sur mesure.',
        key: 'poolDay',
        alt: 'Piscine réalisée par LC Création, avec parement pierre et terrasse bois.',
        price: '<span>À partir de</span> <strong>' + startingAmount + '</strong> <small>TVAC<sup><a href="#conditions-prix" aria-label="Conditions du prix de départ">*</a></sup></small>',
        actions: button('CONFIGURER MA PISCINE', 'configurateur-piscine.html'),
        cls: 'lc-piscines-hero'
      }),
      '<p class="container lc-piscines-price-note" id="conditions-prix">* ' + conditions + '</p>',
      section('<div class="lc-offer-focus"><div><p class="eyebrow">L’offre LC 6.3</p><h2>Une base claire.<br>Un équipement complet.</h2><p class="lc-page-price"><strong>25 900 €</strong> <small>TVAC</small></p><p>Terrassement standard, dalle, bassin, volet PVC manuel, pompe à chaleur, filtration, pose et mise en service.</p></div><div>' + list(['6 × 3 m', 'Escalier d’angle et double margelle', 'PPG Filter+ · Invereco · CLEA 2', 'Deux LED, volet PVC manuel et pompe à chaleur']) + '<div class="lc-actions">' + button('CONFIGURER MA PISCINE','configurateur-piscine.html#lc-6-3') + link('Détail des inclusions et conditions','piscine-bois-25900.html#inclus') + '</div></div></div>', 'section-dark', 'offre-6x3'),
      section(guaranteeBand() + '<div class="lc-proof-link">' + link('Les garanties et le Pack Sérénité','serenite-garanties.html') + '</div>', 'section-cream lc-compact'),
      section(
        '<div class="lc-section-heading"><h2>Votre piscine, en bois ou en béton ?</h2></div>' +
        '<div class="lc-structure-grid">' +
        structureCard({
          title: 'La piscine en bois', key: 'finishWood',
          alt: 'Piscine hors-sol habillée de lames de bois, avec un escalier assorti.',
          caption: 'Bassin hors-sol avec habillage et escalier en bois.',
          advantages: [
            'Un budget généralement plus accessible à dimensions et équipements comparables.',
            'Le montage est rapide une fois la dalle prête. Selon le modèle, le bassin peut être hors-sol, semi-enterré ou enterré.'
          ],
          limits: [
            'Le choix des dimensions et des formes dépend des structures disponibles.',
            'En pose enterrée, le bois demande une protection et un drainage adaptés au terrain.'
          ],
          href: '#bois-premium', cta: 'Découvrir la piscine bois'
        }) +
        structureCard({
          title: 'La piscine en béton', key: 'concreteBali',
          alt: 'Piscine enterrée à margelles en granit gris et liner motif pierre de Bali.',
          caption: 'Illustration · Margelles en granit et liner motif pierre de Bali.',
          advantages: [
            'La longueur, la largeur et la profondeur du bassin s’adaptent à votre projet.',
            'Vous pouvez dessiner un escalier d’angle, élargir les marches ou prévoir une banquette sur toute la largeur.'
          ],
          limits: [
            'Un budget généralement plus élevé à dimensions et équipements comparables.',
            'Un chantier plus long, car il faut construire les parois et respecter les temps de séchage.'
          ],
          href: 'piscine-beton.html', cta: 'Découvrir la piscine béton'
        }) + '</div>', '', 'nos-piscines'
      ),
      section('<div class="split lc-editorial-split"><div>' + intro('Bois premium','Une structure bois.<br>Une vraie intégration.','Hors-sol, semi-enterrée ou enterrée : l’implantation est définie selon le projet. Le drainage, le support et la protection périphérique font partie de l’étude.') + list(['Des finitions bois ou minérales pour les parties visibles.', 'Une marche intégrée et des margelles pensées pour l’usage.', 'Des équipements accessibles pour l’entretien.']) + button('Voir les finitions','#finitions','outline') + '</div>' + figure('detail','Raccord du parement pierre, des margelles et de l’escalier extérieur en bois.','Exemple de finition. Habillage et terrasse selon le projet.') + '</div>', 'section-cream', 'bois-premium'),
      section(
        intro('Habillage extérieur', 'Les finitions de votre piscine bois.') +
        '<div class="grid-3 lc-finish-grid">' +
          figure('finishWood', 'Habillage extérieur de piscine en bois naturel.', 'Bois naturel') +
          figure('finishBeige', 'Parement en pierre beige sur une piscine bois.', 'Pierre beige') +
          figure('finishGrey', 'Parement en pierre grise sur une piscine bois.', 'Pierre grise') +
        '</div>', '', 'finitions'
      ),
      section(intro('Comparer les structures','Choisir selon votre projet.','La qualité du projet dépend aussi de sa préparation et de son intégration au terrain.') + '<div class="lc-table-wrap"><table class="lc-comparison"><thead><tr><th scope="col">Votre choix</th><th scope="col">Bois premium</th><th scope="col">Béton sur mesure</th></tr></thead><tbody><tr><th scope="row">Dimensions</th><td>Dimensions selon le modèle de structure choisi.</td><td>Dimensions définies dans l’étude.</td></tr><tr><th scope="row">Implantation</th><td>Hors-sol, semi-enterrée ou enterrée selon le modèle et le terrain.</td><td>Implantation et structure étudiées pour le terrain.</td></tr><tr><th scope="row">Finitions</th><td>Habillage, margelles, liner et abords à coordonner.</td><td>Revêtement, escalier, margelles et abords à définir.</td></tr><tr><th scope="row">Budget</th><td>Budget selon le format, la pose et les finitions.</td><td>Chiffrage personnalisé selon le périmètre.</td></tr><tr><th scope="row">Le point commun</th><td colspan="2">L’étude des accès, des niveaux et des équipements, avec la possibilité de réaliser tout l’aménagement extérieur.</td></tr></tbody></table></div><div class="lc-actions">' + button('CONFIGURER MA PISCINE','configurateur-piscine.html#beton','outline') + '</div>', '', 'beton-sur-mesure'),
      section(intro('Notre méthode en images','Du terrain à la première baignade.','Les étapes qui donnent forme à votre piscine, puis à son intégration dans le jardin.') + steps(), 'section-cream', 'etapes'),
      section('<div class="split lc-editorial-split">' + figure('after','Piscine et terrasse réalisées par LC Création') + '<div>' + intro('Un seul projet','La terrasse n’arrive pas<br>après la réflexion.','Les niveaux, les circulations et les matériaux autour de la piscine sont pensés avec elle. Nous pouvons aussi réaliser les allées, les accès et les aménagements paysagers.') + button('Découvrir les aménagements','amenagements.html','outline') + '</div></div>'),
      section(intro('Avant de vous lancer','Vos questions, simplement.') + faq([
        ['Peut-on enterrer une piscine bois ?', '<p>Oui, selon le modèle, la structure et le terrain. L’implantation doit intégrer un support adapté, une protection périphérique et la gestion de l’eau autour du bassin.</p>'],
        ['Le prix inclut-il tout le jardin ?', '<p>Chaque offre distingue la piscine et ses travaux inclus des aménagements complémentaires. Terrasse, végétalisation, éclairage ou accès sont précisés dans votre devis.</p>'],
        ['Que se passe-t-il après la mise en service ?', '<p>Nous expliquons l’utilisation de l’installation. Le Pack Sérénité permet ensuite d’organiser un suivi annuel selon les prestations convenues.</p>' + link('Comprendre le Pack Sérénité','serenite-garanties.html')],
        ['Je ne sais pas encore choisir entre bois et béton.', '<p>Présentez votre terrain, votre budget et vos envies. Nous vous aidons à comparer les solutions adaptées à votre projet.</p>' + link('Parler de mon projet','contact.html')]
      ])),
      endCTA()
    ].join('')
  };

  pages['piscine-bois-25900.html'] = {
    title: 'LC 6.3 : piscine bois 6 × 3 à 25 900 € TVAC | LC Création',
    description: 'LC 6.3 : piscine bois 6 × 3 à 25 900 € TVAC, volet PVC manuel et pompe à chaleur inclus. Terrassement standard, dalle, filtration, pose et mise en service.',
    body: [
      hero({eyebrow:'LC 6.3 · Piscine bois premium 6 × 3 m', title:'L’essentiel du confort.<br>Le soin des finitions.', copy:'Volet PVC manuel et pompe à chaleur inclus. Un bassin équipé et posé par LC Création, du terrassement standard à la mise en service, avec la possibilité de prolonger le projet dans tout votre jardin.', key:'pool', alt:'Piscine LC Création avec volet hors-sol et margelles bois', price:'<strong>25 900 €</strong> <small>TVAC</small>', actions:button('CONFIGURER MA PISCINE','configurateur-piscine.html#lc-6-3') + button('Voir les inclusions','#inclus','outline'), note:'Volet PVC manuel et pompe à chaleur inclus. Prix en conditions standards de chantier.', caption:'Exemple de réalisation. Équipements et finitions selon l’offre.'}),
      section(guaranteeBand(), 'section-cream lc-compact'),
      section(intro('L’offre, en détail','Ce que comprennent les 25 900 € TVAC.','Une base précise pour comparer les équipements, les finitions et le travail réellement compris.') + inclusions(), '', 'inclus'),
      section('<div class="split lc-editorial-split">' + figure('stepDetail','Escalier intégré d’angle sous l’eau et margelles bois.','L’entrée dans l’eau et le soin des margelles. Réalisation LC Création.','lc-step-detail') + '<div>' + intro('Au plus près du bassin','Les détails que vous<br>retrouvez chaque jour.','L’escalier intégré facilite l’entrée dans l’eau. La double margelle et les vis invisibles soignent les bords du bassin. L’intérieur lisse prépare une finition régulière sous le liner.') + list(['Escalier intégré d’angle.', 'Double margelle bois de 15 cm.', 'Fixations invisibles et raccords soignés.']) + '</div></div>', 'section-cream'),
      section('<div class="split lc-editorial-split"><div>' + intro('Votre équipement','Un local technique<br>que l’on vous explique.','Filtre PPG Filter+, pompe à vitesse variable Invereco et coffret CLEA 2 : des équipements identifiés, installés et réglés dans le cadre de la mise en service.') + '<p>Nous expliquons la filtration, le traitement de l’eau et les opérations utiles au quotidien. Le volet PVC manuel, la pompe à chaleur et les deux LED sont compris dans l’offre.</p>' + link('Voir les étapes de réalisation','piscines.html#etapes') + '</div>' + figure('technical','Filtration et commandes installées dans un local technique LC Création','Exemple d’organisation du local technique. Implantation adaptée au projet.') + '</div>'),
      section(intro('Personnaliser votre projet','Les options, en toute clarté.') + '<div class="lc-option-list"><article><span>01</span><div><h3>Traitement automatique</h3><p>Des équipements tels que l’Orpheo X peuvent faciliter le suivi du traitement de l’eau, selon la configuration retenue.</p></div></article><article><span>02</span><div><h3>Terrasse et aménagement du jardin</h3><p>Bois, grès cérame, circulations, plantations ou adaptation des niveaux : l’extérieur se dessine avec le bassin.</p></div></article></div>' + button('CONFIGURER MA PISCINE','configurateur-piscine.html#lc-6-3','outline'), 'section-cream'),
      section('<div class="lc-serenity-focus"><div><p class="eyebrow">Après la première baignade</p><h2>Un premier contrôle<br>Sérénité offert.</h2><p>Il accompagne l’offre LC 6.3. Pour organiser le suivi dans la durée, le Pack Sérénité annuel est proposé séparément à 399 € par an.</p></div><div>' + list(['Un contrôle annuel planifié dans le cadre du pack.', 'Des vérifications et réglages de l’installation.', 'Des conseils pour l’entretien et l’utilisation.']) + link('Voir le suivi et les garanties','serenite-garanties.html') + '</div></div>', 'section-dark'),
      section(intro('Le périmètre du chantier','Des conditions définies<br>avant de commencer.') + '<div class="lc-conditions">' + modelConditions + '<p>Les prestations et adaptations retenues sont détaillées dans votre devis.</p></div>', '', 'conditions'),
      endCTA('Votre LC 6.3 commence par votre terrain.','Indiquez votre commune, l’état du terrain et vos envies. Nous précisons ensemble l’implantation et les aménagements.','configurateur-piscine.html#lc-6-3','CONFIGURER MA PISCINE')
    ].join('')
  };

  pages['piscine-bali.html'] = {
    title: 'Piscine Bali : un projet piscine et paysage | LC Création',
    description: 'Collection Bali LC Création dès 29 990 € TVAC : base bois 6 × 3, PAC et volet inclus. Une ambiance paysagère à définir avec votre projet.',
    body: [
      hero({eyebrow:'Collection Bali · Piscine et paysage', title:'Un coin de Bali.<br>Chez vous.', copy:'Une piscine bois 6 × 3 m et une ambiance végétale qui prolongent l’expérience jusque dans le jardin. Les matériaux, les plantations et les finitions sont définis avec vous.', key:'bali', alt:'Illustration commerciale du projet piscine Bali LC Création', price:'À partir de <strong>29 990 €</strong> <small>TVAC</small>', actions:button('CONFIGURER MA PISCINE','configurateur-piscine.html#bali') + button('Découvrir l’ambiance','#ambiance','outline'), note:'Base 6 × 3 m. Pompe à chaleur et volet inclus. Périmètre de l’aménagement précisé au devis.', caption:esc(A.baliCaption || 'Illustration de projet. Ce visuel ne représente pas une réalisation photographiée.'), cls:'lc-bali-hero', overlay:false}),
      section(intro('L’expérience Bali','Le bassin et son décor<br>se pensent ensemble.','Liner à l’aspect pierre de Bali, bois, végétation et matières minérales : chaque choix participe à l’ambiance de votre extérieur.') + '<div class="lc-bali-editorial"><article><span class="lc-block-number">01</span><h3>La piscine</h3><p>Une base bois 6 × 3 m, un escalier intégré, une pompe à chaleur et un volet. La pose et l’intégration sont étudiées selon votre terrain.</p></article><article><span class="lc-block-number">02</span><h3>Le paysage</h3><p>La composition végétale, les parties habillées et les abords sont définis avec vous puis précisés dans le périmètre du devis.</p></article><article><span class="lc-block-number">03</span><h3>L’ambiance</h3><p>La terrasse, les circulations et l’éclairage peuvent prolonger le projet. Leur implantation et leurs équipements sont étudiés selon vos envies.</p></article></div>', 'section-cream', 'ambiance'),
      section('<div class="split lc-editorial-split">' + figure('terrace','Détail d’une allée pavée bordée de graminées.','Matières et végétation : détail d’un aménagement LC Création.') + '<div>' + intro('Un projet pour votre jardin','L’inspiration est le départ.<br>Votre terrain donne la suite.','Accès, niveaux, orientation et espace autour du bassin déterminent la proposition. Nous étudions l’ensemble pour coordonner la piscine et les abords.') + list(['Le type d’implantation et l’habillage visible.', 'Les espaces de terrasse et de circulation.', 'La composition paysagère et les équipements retenus.']) + '</div></div>'),
      section('<div class="lc-season-block"><p class="eyebrow">Préparer la prochaine saison</p><h2>Parlons de votre projet 2027.</h2><p>Présentez vos envies et votre calendrier. Les possibilités de réalisation sont précisées avec vous après l’étude du projet.</p>' + button('CONFIGURER MA PISCINE','configurateur-piscine.html#bali') + '</div>', 'section-dark'),
      section(button('CONFIGURER MA PISCINE','configurateur-piscine.html#bali'), '', 'formulaire'),
      section(intro('Les points utiles','Avant de vous projeter.') + faq([
        ['Le visuel présente-t-il une piscine déjà réalisée ?', '<p>Le visuel Bali est une illustration commerciale d’ambiance. Les dimensions, les matériaux, les végétaux et les équipements de votre projet seront précisés au devis.</p>'],
        ['La pompe à chaleur est-elle incluse ?', '<p>Oui, dans l’offre Bali présentée à partir de 29 990 € TVAC, la pompe à chaleur et le volet sont inclus. Les autres travaux et finitions sont détaillés selon votre projet.</p>'],
        ['Puis-je faire réaliser une terrasse avec la piscine ?', '<p>Oui. LC Création peut coordonner la piscine, la terrasse, les niveaux et l’aménagement paysager dans un projet global.</p>' + link('Nos aménagements extérieurs','amenagements.html')]
      ]))
    ].join('')
  };

  pages['piscine-beton.html'] = {
    title: 'Piscine béton sur mesure et aménagements | LC Création',
    description: 'Étudiez une piscine béton avec LC Création : dimensions, escalier, équipements, terrasse et abords adaptés à votre terrain en Brabant wallon.',
    body: [
      hero({eyebrow:'Piscine béton · Sur étude personnalisée', title:'Votre espace.<br>Vos lignes.', copy:'Une piscine dont les dimensions, l’implantation et les finitions sont étudiées avec votre terrain. LC Création peut prendre en charge le bassin et les aménagements autour.', key:'concretePlan', alt:'Schéma de principe d’un bassin à étudier avec le terrain', actions:button('CONFIGURER MA PISCINE','configurateur-piscine.html#beton') + button('Les points de l’étude','#etude','outline'), note:'Le prix est établi après définition du projet et des contraintes de chantier.', caption:'Schéma de principe. Forme, dimensions et implantation définies lors de l’étude.'}),
      section(intro('La conception','Une piscine se dessine<br>avec son environnement.') + '<div class="lc-option-list"><article><span>01</span><div><h3>Dimensions et implantation</h3><p>La place disponible, les niveaux et les usages attendus déterminent la forme du projet.</p></div></article><article><span>02</span><div><h3>Escalier, revêtement et couverture</h3><p>Les choix de confort sont étudiés ensemble, avec leurs contraintes et leur incidence sur le budget.</p></div></article><article><span>03</span><div><h3>Terrasse et abords</h3><p>Margelles, circulations, accès et paysage prolongent les lignes du bassin.</p></div></article></div>', 'section-cream', 'etude'),
      section('<div class="split lc-editorial-split"><div>' + intro('La réalité du chantier','Nous commençons<br>par les bonnes questions.','Avant de chiffrer, il faut comprendre comment réaliser votre projet sur place.') + list(['Comment les machines et les matériaux accèdent-ils au terrain ?', 'Quels niveaux et quels soutènements faut-il prévoir ?', 'Où vont les terres et où installer le local technique ?', 'Quels raccordements et quels abords sont à intégrer ?']) + '<p>Les adaptations et les prestations sont détaillées dans l’offre.</p></div>' + figure('before','Préparation d’un terrain lors d’un chantier LC Création','Exemple de préparation de terrain LC Création.') + '</div>'),
      section(intro('Équipement et utilisation','Le confort se prévoit dès le départ.') + '<div class="lc-feature-columns"><article><h3>Filtration et traitement</h3><p>Les équipements et leur implantation sont dimensionnés pour le bassin et son usage.</p></article><article><h3>Chauffage et couverture</h3><p>Le choix du chauffage et du volet fait partie de l’étude de confort et du devis.</p></article><article><h3>Accès à l’eau et finitions</h3><p>Escalier, revêtement et margelles sont choisis avec l’ensemble de votre extérieur.</p></article></div>', 'section-cream'),
      section('<div class="lc-wide-statement"><p class="eyebrow">Une étude adaptée</p><h2>Un budget construit<br>sur votre projet.</h2><p>Le formulaire recueille les dimensions souhaitées, le terrain et votre enveloppe. Il ne calcule pas un prix définitif de piscine béton : nous préparons une proposition à partir de ces informations.</p>' + button('CONFIGURER MA PISCINE','configurateur-piscine.html#beton') + '</div>', 'section-dark'),
      section(intro('Pour comparer','Bois ou béton ?') + '<p class="intro">Nous vous aidons à comparer les solutions à partir des mêmes dimensions, équipements et travaux, pour comprendre le périmètre de chaque proposition.</p>' + button('Comparer les deux solutions','piscines.html#beton-sur-mesure','outline')),
      endCTA('La piscine et l’extérieur, dans la même réflexion.','Décrivez votre jardin et vos envies. Nous précisons la piscine, ses abords et les contraintes de réalisation.','configurateur-piscine.html#beton','CONFIGURER MA PISCINE')
    ].join('')
  };

  pages['amenagements.html'] = {
    title: 'Terrasses et aménagements extérieurs | LC Création',
    description: 'Piscine, terrasse, pavage, accès, niveaux et plantations : LC Création réalise votre aménagement extérieur à Grez-Doiceau et en Brabant wallon.',
    body: [
      hero({eyebrow:'Aménagements extérieurs · Avec ou sans piscine', title:'Tout votre extérieur.<br>Un même fil conducteur.', copy:'Une terrasse au bon niveau, des circulations agréables, des matériaux qui se répondent. Nous organisons les travaux pour donner une cohérence à votre jardin.', key:'amenagementHero', alt:'Terrasse en dalles grises, espace repas et zone de détente devant une façade blanche.', cls:'lc-amenagement-hero', actions:button('Parler de mon aménagement','contact.html') + button('Voir les réalisations','realisations.html','outline')}),
      section(
        '<div class="split lc-editorial-split"><div>' +
          intro('Terrasses et escaliers', 'Une terrasse sur deux niveaux.', 'Les marches latérales relient la terrasse basse aux abords du bassin. Les dalles aspect bois se prolongent d’un niveau à l’autre.') +
        '</div>' + figure('terrasseNiveaux', 'Terrasse en dalles aspect bois sur deux niveaux, avec des marches latérales vers la piscine.', '', 'lc-landscape-photo') + '</div>',
        'section-cream', 'terrasse-deux-niveaux'
      ),
      section(
        '<div class="split lc-editorial-split">' +
          figure('alleeGraminees', 'Allée en pavés gris bordée de graminées et d’arbustes arrondis le long d’une façade en briques.', '', 'lc-landscape-photo') +
          '<div>' + intro('Allées et plantations', 'Une allée bordée de graminées.', 'Les pavés gris dessinent le chemin le long de la maison. Au bord de l’allée, les arbustes bas laissent la vue ouverte sur les grands épis des graminées.') +
        '</div></div>', '', 'allee-plantee'
      ),
      section(intro('Du terrain aux finitions','Les travaux qui construisent l’ensemble.') + '<div class="lc-option-list"><article><span>01</span><div><h3>Terrassement et niveaux</h3><p>Préparation du terrain, accès au chantier et adaptation des niveaux selon le projet.</p></div></article><article><span>02</span><div><h3>Allées, cours et circulations</h3><p>Pavage et cheminements pour relier la maison, le jardin et les différents espaces.</p></div></article><article><span>03</span><div><h3>Aménagement paysager</h3><p>Composition des espaces et plantations pour accompagner les matériaux et les usages.</p></div></article><article><span>04</span><div><h3>Finitions</h3><p>Raccords, margelles, habillages et détails qui relient chaque partie du chantier.</p></div></article></div>', 'section-cream'),
      section('<div class="lc-wide-statement"><p class="eyebrow">Votre projet, à votre rythme</p><h2>Tout prévoir.<br>Puis organiser les étapes.</h2><p>Vous souhaitez commencer par la piscine, la terrasse ou une partie du jardin ? Nous étudions les interfaces entre les travaux pour construire une proposition cohérente.</p>' + button('Décrire mon extérieur','contact.html') + '</div>', 'section-dark'),
      section(intro('Réalisations LC Création','Des jardins, des cours,<br>des espaces transformés.') + gallery((A.gallery || []).filter(g => g.category === 'landscape')) + '<div class="lc-actions">' + button('Voir toutes les réalisations','realisations.html','outline') + '</div>'),
      endCTA('Votre extérieur commence par une conversation.','Envoyez-nous votre commune, quelques photos et les travaux envisagés. Nous précisons ensemble la suite du projet.','contact.html','Parler de mon aménagement')
    ].join('')
  };

  pages['realisations.html'] = {
    title: 'Réalisations piscines et jardins | LC Création',
    description: 'Découvrez les réalisations LC Création : piscines, terrasses, finitions bois et pierre, cours et aménagements paysagers en Brabant wallon.',
    body: [
      hero({eyebrow:'Réalisations LC Création', title:'La lumière<br>change tout.', copy:'Une piscine, sa terrasse et les détails qui prolongent les soirées.', key:'realisationsSoir', alt:'Piscine LC Création avec parement pierre, terrasse bois et éclairage extérieur à la tombée du jour.', actions:button('CONFIGURER MA PISCINE','configurateur-piscine.html') + button('Découvrir la réalisation','#projets','outline'), caption:'Réalisation LC Création. Équipements et aménagements propres à ce projet.', cls:'lc-realisations-hero'}),
      section('<div class="lc-project-story"><div class="section-heading split-heading"><div>' + intro('La même réalisation, de jour','Un projet.<br>Deux atmosphères.') + '</div><p class="intro">Le bois, la pierre et la lumière donnent un caractère à l’ensemble. La piscine et ses abords sont conçus pour être vécus à chaque moment de la journée.</p></div>' + figure('poolDay','Vue de jour de la piscine présentée en ouverture, avec habillage pierre et terrasse bois.','Le même projet photographié à la lumière du jour. Habillage, couverture et terrasse selon le devis.','lc-project-day') + '</div>', '', 'projets'),
      section(intro('Le soin du détail','De l’eau à la terrasse.') + gallery((A.gallery || []).filter(g => g.category === 'detail' || g.category === 'terrace')) + '<p class="caption">Photographies de plusieurs réalisations LC Création.</p><div class="lc-actions">' + link('Découvrir aussi les cours et les aménagements','amenagements.html') + '</div>', 'section-cream'),
      section('<div class="section-heading split-heading"><div>' + intro('La transformation','Du terrain<br>au lieu de vie.') + '</div><div><p>La préparation, la structure et les finitions donnent forme au résultat. Retrouvez aussi les étapes du chantier en images.</p>' + link('Voir les 7 étapes de réalisation','piscines.html#etapes') + '</div></div><div class="before-after" data-comparison>' + pic(A.after,'Après les travaux : piscine et terrasse bois intégrées au jardin.',false,' class="comparison-after"',1600,1200) + '<div class="comparison-before">' + pic(A.before,'Avant les travaux : préparation du terrain à côté de la terrasse existante.',false,'',1200,1600) + '</div><span class="before-tag">Avant</span><span class="after-tag">Après</span><span class="comparison-handle" aria-hidden="true"><span>↔</span></span><input type="range" min="5" max="95" value="50" aria-label="Comparer le jardin avant et après les travaux"></div><p class="caption comparison-caption">Déplacez le curseur pour comparer les deux vues. Les photographies ont été prises depuis des points de vue différents.</p>', '', 'transformation'),
      section('<div class="lc-review-panel"><p class="eyebrow">Le retour de nos clients</p><h2>La confiance se construit<br>chantier après chantier.</h2><p>Retrouvez les avis publiés sur notre fiche Google.</p>' + button('Consulter les avis Google','https://www.google.com/maps?cid=13558427197998517110','outline',' target="_blank" rel="noopener noreferrer"') + '</div>', 'section-cream'),
      endCTA('Votre jardin pourrait être le prochain projet.','Montrez-nous votre terrain, les accès et l’aménagement que vous avez en tête.','contact.html','Présenter mon terrain')
    ].join('')
  };

  pages['serenite-garanties.html'] = {
    title: 'Garanties et Pack Sérénité piscine | LC Création',
    description: 'Comprenez les garanties des structures bois AQUAPINS et le Pack Sérénité LC Création à 399 €/an : contrôle annuel, réglages et conseils.',
    body: [
      hero({eyebrow:'Garanties et suivi', title:'La première baignade<br>est un commencement.', copy:'Comprendre les garanties de votre piscine, savoir utiliser l’installation et organiser son suivi : nous vous accompagnons aussi après la pose.', key:'poolEvening', alt:'Piscine LC Création et terrasse éclairée en soirée', caption:'Réalisation LC Création. Équipements et finitions selon le projet.', actions:button('Découvrir le Pack Sérénité','#pack-serenite') + button('Comprendre les garanties','#garanties','outline')}),
      section('<div class="lc-warranty-layout"><div class="lc-warranty-number"><strong>10</strong><span>ans</span><p>Sur les structures<br>de piscines bois AQUAPINS</p></div><div>' + intro('Garantie fabricant','Un engagement<br>dont le périmètre est clair.','AQUAPINS garantit les structures de ses piscines bois pendant 10 ans, selon ses conditions. Cette durée concerne la structure, pas l’ensemble des équipements ni les piscines béton.') + '<p>Le respect de la pose, de l’utilisation et de l’entretien fait partie des conditions. Le fabricant prévoit des exclusions, notamment l’usure normale, les déformations naturelles du bois et les défauts d’entretien.</p><p>Les équipements disposent des garanties de leurs fabricants. Le suivi Sérénité est une prestation distincte.</p><a class="link-arrow" href="https://www.aqua-pins.com/cgv/" target="_blank" rel="noopener noreferrer">Consulter les conditions AQUAPINS <span aria-hidden="true">↗</span></a></div></div>', 'section-cream', 'garanties'),
      section('<div class="lc-pack-layout"><div><p class="eyebrow">Option de suivi annuel</p><h2>Pack Sérénité.</h2><p class="lc-page-price"><strong>399 €</strong> <small>/ an</small></p><p class="intro">Un rendez-vous de suivi pour vérifier l’installation et vous accompagner dans son utilisation.</p>' + button('CONFIGURER MA PISCINE','configurateur-piscine.html?serenite=1') + '<p class="lc-smallprint">Inclus dans le pack Luxe selon les prestations et la période précisées au devis. Le contenu du suivi est défini avec votre offre.</p></div><div class="lc-pack-benefits"><article><span>01</span><div><h3>Contrôle annuel planifié</h3><p>Un point sur l’installation et les éléments prévus dans le suivi.</p></div></article><article><span>02</span><div><h3>Vérifications et réglages</h3><p>Un contrôle du fonctionnement et des réglages utiles à votre piscine.</p></div></article><article><span>03</span><div><h3>Conseils d’entretien</h3><p>Des explications pour utiliser les équipements et entretenir votre installation.</p></div></article></div></div>', '', 'pack-serenite'),
      section('<div class="lc-first-control"><p class="eyebrow">Avec l’offre LC 6.3</p><h2>Le premier contrôle<br>Sérénité est offert.</h2><p>Ce premier contrôle est compris dans l’offre LC 6.3. Il est distinct du Pack Sérénité annuel proposé pour poursuivre le suivi.</p>' + button('Découvrir LC 6.3','piscine-bois-25900.html','light') + '</div>', 'section-dark'),
      section('<div class="split lc-editorial-split lc-guarantee-service">' + figure('technical','Filtration, commandes et tuyauteries d’un local technique LC Création.','Les équipements vous sont expliqués lors de la mise en service.') + '<div>' + intro('À la mise en service','Une installation<br>que vous prenez en main.') + '<div class="lc-service-points"><article><h3>La filtration</h3><p>Nous expliquons les commandes, les vannes et les réglages utiles.</p></article><article><h3>L’eau et l’entretien</h3><p>Vous prenez connaissance des gestes et contrôles adaptés à votre équipement.</p></article><article><h3>La couverture et les équipements</h3><p>Le fonctionnement des éléments installés est présenté lors de la mise en service.</p></article></div></div></div>'),
      section(intro('Questions fréquentes','Garantie, contrôle, entretien.') + faq([
        ['La piscine entière est-elle garantie 10 ans ?', '<p>La durée de 10 ans mentionnée ici concerne la structure des piscines bois AQUAPINS, selon les conditions du fabricant. Les équipements et les autres prestations ont leurs propres conditions, précisées dans les documents du projet.</p>'],
        ['Le Pack Sérénité remplace-t-il la garantie fabricant ?', '<p>Le Pack Sérénité organise le suivi. Il est distinct des garanties de la structure et des équipements. Ses prestations sont définies dans l’offre de suivi.</p>'],
        ['Le premier contrôle offert engage-t-il un abonnement ?', '<p>Le premier contrôle offert de LC 6.3 est distinct du Pack Sérénité annuel. Le suivi annuel fait l’objet de l’offre correspondante.</p>'],
        ['J’ai déjà une piscine LC Création : comment demander le suivi ?', '<p>Contactez-nous avec votre nom, la commune du chantier et les équipements installés. Nous précisons les possibilités de suivi de votre installation.</p>' + link('Contacter LC Création','contact.html')]
      ]), 'section-cream'),
      endCTA('Votre piscine, avec un suivi organisé.','Présentez votre projet et indiquez votre intérêt pour le Pack Sérénité.','configurateur-piscine.html?serenite=1','Prévoir le suivi de mon projet')
    ].join('')
  };

  pages['contact.html'] = {
    title: 'Contact : votre projet piscine et aménagement | LC Création',
    description: 'Contactez Cédric et LC Création pour votre piscine, terrasse ou aménagement extérieur. Grez-Doiceau et Brabant wallon. Téléphone : 0474 69 38 00.',
    body: [
      hero({eyebrow:'LC Création · Parlons de votre projet', title:'Votre jardin.<br>Vos envies. On en parle.', copy:'Piscine, terrasse, aménagement complet ou rénovation d’un espace : présentez-nous votre terrain et les grandes lignes de votre projet.', key:'hero', alt:A.heroAlt || 'Piscine et terrasse intégrées au jardin par LC Création', actions:button('Appeler le 0474 69 38 00','tel:+32474693800') + button('CONFIGURER MA PISCINE','configurateur-piscine.html','outline')}),
      section('<div class="lc-contact-layout"><article class="lc-contact-main"><p class="eyebrow">Un premier échange</p><h2>Discutons de votre terrain.</h2><p>Les accès, les niveaux et ce que vous souhaitez faire de votre extérieur sont les premières informations utiles.</p><a class="lc-contact-number" href="tel:+32474693800">0474 69 38 00</a><p>Grez-Doiceau et environs · Brabant wallon.<br>Les projets plus éloignés sont étudiés selon leur périmètre.</p></article><article class="lc-contact-mail"><p class="eyebrow">Avec quelques photos</p><h2>Montrez-nous<br>votre extérieur.</h2><p>Envoyez votre commune, les travaux envisagés, votre calendrier et des photos de l’espace comme de son accès.</p>' + button('Préparer mon e-mail','mailto:lecocqcedric@outlook.be?subject=Mon%20projet%20piscine%20et%20am%C3%A9nagement','outline') + '<a class="lc-contact-email" href="mailto:lecocqcedric@outlook.be">lecocqcedric@outlook.be</a><p class="lc-smallprint">Votre messagerie s’ouvre ; vous pouvez y ajouter les photos avant d’envoyer le message.</p></article></div>', 'section-cream'),
      section(intro('Vous avez déjà une idée','Accédez directement<br>au bon projet.') + '<div class="lc-contact-routes">' + link('LC 6.3 · piscine bois 6 × 3','configurateur-piscine.html#lc-6-3') + link('Piscine béton sur mesure','configurateur-piscine.html#beton') + link('Autres dimensions et packs bois','configurateur-piscine.html') + link('Projet Bali','configurateur-piscine.html#bali') + '</div>'),
      section(intro('La suite de votre demande','Un échange pour préciser,<br>une étude pour avancer.') + '<ol class="lc-contact-process"><li><span>01</span><div><h3>Votre présentation</h3><p>Nous découvrons votre terrain, votre besoin et l’enveloppe envisagée.</p></div></li><li><span>02</span><div><h3>Les points à préciser</h3><p>Nous échangeons sur l’implantation, les accès, les équipements et les abords.</p></div></li><li><span>03</span><div><h3>La proposition</h3><p>Le périmètre des travaux, les adaptations et le planning sont précisés dans le cadre de l’étude.</p></div></li></ol>', 'section-cream'),
      endCTA('Piscine et aménagement complet,<br>dans la même demande.','Choisissez votre point de départ. Vous pourrez préciser vos envies pour les abords et le reste du jardin.','configurateur-piscine.html','CONFIGURER MA PISCINE')
    ].join('')
  };

  return pages;
}
