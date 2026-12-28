import {startingPrice, conditions} from './pool-offer.mjs';

export default function createHome(A) {
  return {
    title: 'Aménagement extérieur complet à Grez-Doiceau',
    description: 'LC Création SRL aménage votre extérieur de A à Z à Grez-Doiceau et en Brabant wallon. Piscines, terrasses, allées, plantations et pelouses avec un seul interlocuteur.',
    body: `
<section class="company-intro" aria-labelledby="titre-accueil">
  <div class="container company-intro-grid">
    <div class="company-intro-copy">
      <p class="eyebrow">LC Création · Grez-Doiceau</p>
      <h1 id="titre-accueil">Votre extérieur,<br>de A à Z.</h1>
      <p class="intro">Piscine, terrasse, allées, plantations et pelouse. Notre équipe conçoit et réalise votre aménagement extérieur en Brabant wallon.</p>
      <a class="btn btn-primary company-contact" href="contact.html">Parler de mon projet <span aria-hidden="true">↗</span></a>
    </div>
    <figure class="company-intro-photo">
      <img src="${A.homeGarden}" srcset="${A.homeGardenSrcset}" sizes="(max-width: 800px) 100vw, 50vw" alt="Cour aménagée à Nivelles avec une terrasse, un accès pavé et des massifs plantés devant la maison." width="1600" height="1200" fetchpriority="high">
      <figcaption class="caption">Nivelles · Terrasse, pavage et plantations.</figcaption>
    </figure>
  </div>
</section>

<section class="section section-cream" id="projet-complet">
  <div class="container">
    <div class="section-heading split-heading company-presentation">
      <div>
        <p class="eyebrow">L’entreprise</p>
        <h2>Un seul interlocuteur,<br>du terrain aux finitions.</h2>
      </div>
      <div>
        <p class="intro">Basée à Grez-Doiceau, LC Création SRL est spécialisée dans l’aménagement complet des extérieurs. Cédric Lecocq et son équipe vous accompagnent, avec ou sans projet de piscine.</p>
        <p>Dès la visite, nous regardons comment sortir de la maison sur la terrasse, rejoindre le jardin et profiter des espaces plantés. Ces choix guident l’implantation, les niveaux et l’ordre des travaux.</p>
      </div>
    </div>
    <div class="company-services">
      <a href="piscines.html">
        <img src="${A.realisationsSoir}" srcset="${A.realisationsSoirSrcset}" sizes="(max-width: 700px) 100vw, 33vw" alt="Piscine éclairée, parement en pierre et marches en bois." width="1600" height="1200" loading="lazy">
        <h3>Piscines <span aria-hidden="true">↗</span></h3>
        <p>Bassins en bois ou en béton, équipements et intégration dans le jardin.</p>
      </a>
      <a href="amenagements.html#terrasse-deux-niveaux">
        <img src="${A.terrasseNiveaux}" srcset="${A.terrasseNiveauxSrcset}" sizes="(max-width: 800px) 100vw, 33vw" alt="Terrasse en dalles aspect bois avec marches entre les deux niveaux." width="${A.terrasseNiveauxWidth}" height="${A.terrasseNiveauxHeight}" loading="lazy">
        <h3>Terrasses et allées <span aria-hidden="true">↗</span></h3>
        <p>Terrasses, escaliers et accès pavés pour relier la maison aux différents espaces.</p>
      </a>
      <a href="amenagements.html#allee-plantee">
        <img src="${A.alleeGraminees}" srcset="${A.alleeGramineesSrcset}" sizes="(max-width: 800px) 100vw, 33vw" alt="Pelouse et massif de graminées de part et d’autre d’une allée pavée." width="${A.alleeGramineesWidth}" height="${A.alleeGramineesHeight}" loading="lazy">
        <h3>Plantations et pelouses <span aria-hidden="true">↗</span></h3>
        <p>Préparation du sol, création de pelouses et plantation de massifs adaptés au terrain.</p>
      </a>
    </div>
  </div>
</section>

<section class="section" id="methode">
  <div class="container">
    <div class="section-heading split-heading">
      <div><p class="eyebrow">Notre façon de travailler</p><h2>Comment se déroule<br>votre chantier&nbsp;?</h2></div>
      <div><p class="intro">Vous pouvez nous confier tout le jardin ou avancer par étapes. Nous définissons ensemble les travaux à réaliser et ceux à prévoir pour la suite.</p>
      <a class="link-arrow" href="realisations.html">Voir nos réalisations <span aria-hidden="true">↗</span></a></div>
    </div>
    <ol class="company-method">
      <li><h3>La visite du terrain</h3><p>Nous échangeons sur vos envies et votre budget, puis examinons les accès, les pentes et les éléments existants à conserver.</p></li>
      <li><h3>Le projet et le devis</h3><p>Nous précisons l’implantation, les matériaux et les postes compris dans le devis. Vous savez ce qui sera réalisé à chaque étape.</p></li>
      <li><h3>La réalisation</h3><p>Nous préparons le terrain et les supports avant de poser les ouvrages. Les plantations, la pelouse et les finitions viennent compléter l’ensemble.</p></li>
    </ol>
  </div>
</section>

<section class="section section-cream collection-home" id="piscines">
  <div class="container">
    <div class="section-heading split-heading">
      <div><p class="eyebrow">Nos piscines</p><h2>Votre piscine, en bois ou en béton ?</h2></div>
      <div><p class="intro">${startingPrice}<sup>*</sup></p>
      <a class="btn btn-primary" href="configurateur-piscine.html">CONFIGURER MA PISCINE <span aria-hidden="true">↗</span></a>
      <p class="caption">* ${conditions}</p></div>
    </div>
    <div class="luxury-collection">
      <article><h3>La piscine en bois</h3><p>Une structure rapide à monter, qui peut rester hors-sol ou s’enterrer selon le modèle. Les parties visibles s’habillent de bois ou de pierre.</p><a class="link-arrow" href="piscines.html#bois-premium">Découvrir la piscine bois <span aria-hidden="true">↗</span></a></article>
      <article><h3>La piscine en béton</h3><p>Un bassin dont vous choisissez les dimensions, la profondeur et l’accès à l’eau, de l’escalier d’angle à la banquette sur toute la largeur.</p><a class="link-arrow" href="piscine-beton.html">Découvrir la piscine béton <span aria-hidden="true">↗</span></a></article>
    </div>
    <div class="other-formats" id="serenite"><a href="piscines.html#nos-piscines">Comparer les deux structures <span aria-hidden="true">↗</span></a><a href="serenite-garanties.html">Garanties et suivi Sérénité <span aria-hidden="true">↗</span></a></div>
  </div>
</section>

<section class="section section-dark"><div class="container closing-grid">
  <div><p class="eyebrow">Votre projet en Brabant wallon</p><h2>Parlons de votre terrain.</h2><p>Indiquez-nous votre commune, les travaux envisagés et, si vous en avez, quelques photos de votre extérieur.</p>
  <a class="link-arrow" href="https://www.google.com/maps?cid=13558427197998517110" target="_blank" rel="noopener">Lire les avis de nos clients <span aria-hidden="true">↗</span></a></div>
  <a class="btn btn-primary company-contact" href="contact.html">Contacter LC Création <span aria-hidden="true">↗</span></a>
</div></section>`
  };
}
