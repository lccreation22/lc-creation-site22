export function landscapeContact() {
  return `<section class="section landscape-contact" id="amenagement" aria-labelledby="landscape-contact-title">
    <div class="container landscape-contact-grid">
      <div>
        <h2 id="landscape-contact-title">Parler de mon aménagement</h2>
        <p class="intro">Une terrasse à créer, une allée à refaire ou un jardin à aménager ? Décrivez votre projet à notre équipe.</p>
      </div>
      <div>
        <form id="landscape-contact-form" action="/api/send-amenagement-lead" method="post" hidden>
          <div class="landscape-contact-fields">
            <label>Votre nom<input name="name" autocomplete="name" required maxlength="120"></label>
            <label>Commune du chantier<input name="town" autocomplete="address-level2" required maxlength="120"></label>
            <label>Votre e-mail<input name="email" type="email" autocomplete="email" required maxlength="254"></label>
            <label>Téléphone (facultatif)<input name="phone" type="tel" autocomplete="tel" maxlength="40"></label>
          </div>
          <label>Travaux envisagés<textarea name="project" rows="4" required maxlength="3000" placeholder="Par exemple, une terrasse de 40 m² avec un escalier vers le jardin."></textarea></label>
          <div class="landscape-contact-trap" aria-hidden="true"><label>Site internet<input name="website" tabindex="-1" autocomplete="off"></label></div>
          <p class="landscape-contact-privacy">En envoyant cette demande, vous autorisez LC Création à vous recontacter au sujet de votre projet. <a href="politique-confidentialite.html" target="_blank" rel="noopener">Confidentialité</a></p>
          <button type="submit" class="btn btn-primary">Envoyer ma demande</button>
          <p id="landscape-contact-status" role="status" aria-live="polite" tabindex="-1"></p>
        </form>
        <noscript><p>Pour nous présenter votre aménagement, contactez-nous par <a href="mailto:lecocqcedric@outlook.be">e-mail</a> ou au <a href="tel:+32474693800">0474 69 38 00</a>.</p></noscript>
      </div>
    </div>
  </section>`;
}
