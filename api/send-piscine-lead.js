import projectPricing from '../src/forms/quote-project.js';
import { leadSubmissionId, queueLeadBackup } from '../lc-lead-backup.js';

function fixedOfferLead(body) {
  const c = projectPricing.lc63;
  return {
    offerId: 'lc63', source: 'configurateur-piscine', projet: 'Piscine', typeProjet: 'Bois',
    poolType: 'wood', pack: 'LC 6.3', configuration: c, length: c.length, width: c.width,
    taille: c.length + ' × ' + c.width + ' m', pose: c.pose,
    terrain: 'Conditions standards de chantier à vérifier',
    chauffageTxt: 'Pompe à chaleur incluse', couvertureTxt: 'Volet PVC manuel inclus',
    configurationDetails: projectPricing.lc63Inclusions,
    evacChoice: 'Sur devis si nécessaire', plageMateriau: 'Hors offre',
    prenom: body.prenom, nom: body.nom, emailClient: body.emailClient, tel: body.tel,
    codePostal: body.codePostal, message: body.message, priceVersion: body.priceVersion,
    estimationText: body.estimationText, submission_id: body.submission_id, tracking: body.tracking
  };
}

function selectedProject(body, c, quote) {
  const details = [
    'Dimensions : ' + (quote.size || 'À définir') + (c.depth ? ' · profondeur ' + c.depth + ' m' : ''),
    'Implantation : ' + (c.pose || 'À définir'),
    quote.referenceConditions,
    quote.base !== null ? 'Bassin posé : ' + projectPricing.money(quote.base) + ' TVAC' : '',
    ...quote.pricedOptions.map(([label, amount]) => label + ' : +' + projectPricing.money(amount) + ' TVAC'),
    'Liner : ' + (projectPricing.linerNames[c.liner] || 'À définir'),
    quote.extra.length ? 'À chiffrer sur étude : ' + quote.extra.join(', ') : '',
    c.landscape ? 'Aménagements autour du bassin souhaités' : '',
    c.serenite ? 'Suivi annuel Sérénité : 399 €/an en option, hors montant du chantier' : ''
  ];
  return {
    ...body, source:'configurateur-piscine', projet:'Piscine', typeProjet:c.material,
    poolType:c.material === 'Béton' ? 'concrete' : 'wood', pack:'À la carte',
    taille:quote.size || 'À définir', length:c.unknown ? '' : projectPricing.metres(c.length),
    width:c.unknown ? '' : projectPricing.metres(c.width), pose:c.pose || 'À définir',
    terrain:(c.terrain || 'À étudier') + ' · accès ' + (c.access || 'À vérifier'),
    chauffageTxt:'Chauffage : ' + (c.heating || 'À étudier'), traitementTxt:'Traitement : ' + (c.treatment || 'À étudier'),
    couvertureTxt:'Couverture : ' + (c.cover || 'À discuter'), entretienTxt:c.robot ? 'Avec robot' : 'Sans robot',
    evacChoice:c.haul ? 'Oui' : 'Non', plageMateriau:c.terrace || 'Aucune',
    configurationDetails:details.filter(Boolean).join('\n')
  };
}

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ ok: false, error: "Method not allowed" });
  }

  if (process.env.VERCEL_ENV === "preview") return res.status(403).json({ok:false,error:"Prévisualisation sans envoi."});

  try {
    let body = req.body;

    if (!body || typeof body !== "object") {
      const raw = await new Promise((resolve, reject) => {
        let data = "";
        req.on("data", chunk => (data += chunk));
        req.on("end", () => resolve(data));
        req.on("error", reject);
      });
      body = raw ? JSON.parse(raw) : {};
    }

    if (body.website && body.website.trim() !== "") {
      return res.status(200).json({ ok: true, skipped: "honeypot" });
    }

    if (body.offerId === 'lc63') body = fixedOfferLead(body);
    if (body.priceVersion || body.configuration && body.configuration.material) {
      if (body.priceVersion !== projectPricing.version || !body.configuration) return res.status(409).json({ok:false, code:"price_version"});
      const c = body.configuration;
      const badCheckbox = ['robot','unknown','haul','landscape','serenite'].some(k => c[k] !== undefined && typeof c[k] !== 'boolean');
      const badChoice = ['cover','heating','treatment','liner','terrace','pose','terrain','access'].some(k => c[k] !== undefined && typeof c[k] !== 'string');
      if (body.offerId !== 'lc63' && (!['Bois','Béton'].includes(c.material) || c.pack && c.pack !== 'custom' || badCheckbox || badChoice)) {
        return res.status(422).json({ok:false, error:"Choix de piscine invalide."});
      }
      if (!body.prenom?.trim() || !body.nom?.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(body.emailClient || "") || !/^\d{4}$/.test(body.codePostal || "") || !c.unknown && !(projectPricing.metres(c.length) && projectPricing.metres(c.width))) {
        return res.status(422).json({ok:false, error:"Coordonnées ou dimensions incomplètes."});
      }
      const authoritative = projectPricing.quote(c);
      if (body.estimationText !== authoritative.label) return res.status(409).json({ok:false, code:"price_version"});
      if (body.offerId !== 'lc63') body = selectedProject(body, c, authoritative);
      body.estimationText = authoritative.label; body.estimateAmount = authoritative.amount;
    } else if (body.taille === "Compacte" && body.pack === "Essentiel") {
      return res.status(409).json({ok:false, code:"price_version"});
    }
    const apiKey = process.env.RESEND_API;
    const from = process.env.RESEND_FROM;
    const to = process.env.RESEND_TO;

    const submissionId = leadSubmissionId(body);

    const {
      source,
      projet,
      prenom,
      nom,
      emailClient,
      tel,
      message,
      adresse,
      codePostal,
      ville,
      distance,
      engagement,
      terrain,
      typeProjet,
      pack,
      taille,
      budgetText,
      chauffageTxt,
      traitementTxt,
      couvertureTxt,
      entretienTxt,
      loisirsTxt,
      delaiTxt,
      contactPrefTxt,
      estimationText,
      evacChoice,
      evacM3,
      plageMateriau,
      plageSurface
    } = body;

    const isBali = !body.priceVersion && (source === "page-bali" || pack === "Bali" || projet === "Piscine Bali");

    let subject = "";
    let text = "";

    if (isBali) {
      subject = `Nouveau lead Piscine Bali – ${prenom || ""} ${nom || ""}`.trim();

      text = [
        "Nouvelle demande via la page Piscine Bali – LC Création",
        "",
        "Coordonnées client :",
        `Prénom : ${prenom || "-"}`,
        `Nom : ${nom || "-"}`,
        `E-mail : ${emailClient || "-"}`,
        `Téléphone : ${tel || "non renseigné"}`,
        "",
        "Adresse du projet :",
        `Rue + numéro : ${adresse || "non renseigné"}`,
        `Code postal : ${codePostal || "non renseigné"}`,
        `Ville : ${ville || "non renseignée"}`,
        "",
        "Qualification :",
        `Projet : ${projet || "Piscine Bali"}`,
        `Pack : ${pack || "Bali"}`,
        `Base : ${taille || "6 x 3 m"}`,
        `Distance : ${distance || "-"}`,
        `Budget : ${budgetText || "-"}`,
        `Disponibilité : ${delaiTxt || "-"}`,
        `Terrain : ${terrain || "-"}`,
        `Engagement : ${engagement || "-"}`,
        "",
        `Estimation affichée : ${estimationText || "Piscine Bali à partir de 29 990€ TVAC"}`,
        "",
        "Message du client :",
        message || "(aucun message complémentaire)"
      ].join("\n");
    } else {
      const material = body.configuration?.material === 'Béton' || body.poolType === 'concrete' ? 'béton' : 'bois';
      const offer = body.offerId === 'lc63' ? ' – Offre LC 6.3' : '';
      subject = `Demande estimation piscine ${material}${offer} – ${prenom || ""} ${nom || ""}`.trim();

      text = [
        "Nouvelle configuration piscine via le site LC Création",
        "",
        "Coordonnées client :",
        `Prénom : ${prenom || "-"}`,
        `Nom : ${nom || "-"}`,
        `E-mail : ${emailClient || "-"}`,
        `Téléphone : ${tel || "non renseigné"}`,
        "",
        "Localisation :",
        `Code postal / Ville : ${codePostal || "non renseigné"}`,
        `Terrain : ${terrain || "-"}`,
        "",
        `Projet : ${typeProjet || "-"}`,
        `Pack choisi : ${pack || "-"}`,
        `Taille : ${taille || "-"}`,
        budgetText || "",
        "",
        chauffageTxt || "",
        traitementTxt || "",
        couvertureTxt || "",
        entretienTxt || "",
        loisirsTxt || "",
        "",
        delaiTxt || "",
        contactPrefTxt || "",
        "",
        `Évacuation : ${evacChoice || "Non"} ${evacM3 ? `(${evacM3} m³)` : ""}`,
        `Plage/terrasse : ${plageMateriau || "Aucune"} ${plageSurface ? `(${plageSurface} m²)` : ""}`,
        "",
        `Estimation indicative affichée au client : ${estimationText || "—"}${estimationText && !/TVAC|étude/i.test(estimationText) ? " TVAC" : ""}`,
        "",
        "Message du client :",
        [body.configurationDetails, message].filter(Boolean).join("\n\n") || "(aucun message complémentaire)"
      ].join("\n");
    }

    // Additive tracking metadata: failure here must never prevent delivery.
    let tracking = null;
    try {
      const helper = await import('../lc-lead-tracking.js');
      tracking = helper.prepareLeadTracking(body);
      if (tracking) text += tracking.emailSuffix;
    } catch (_) { /* Keep the original email and routing fully operational. */ }

    let mailId = null;
    try {
      if (!apiKey || !from || !to) throw new Error('Missing mail configuration');
      const r = await fetch("https://api.resend.com/emails", {
        method: "POST",
        signal: AbortSignal.timeout(10000),
        headers: {
          "Idempotency-Key": submissionId,
          "Authorization": `Bearer ${apiKey}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ from, to, subject, text })
      });
      const json = await r.json();

      if (!r.ok || !json.id) throw new Error('Mail not acknowledged');
      mailId = json.id;
    } catch (_) {
      console.error('lead-mail unavailable', { submission_id: submissionId });
    }

    const backup = await queueLeadBackup(body, { id: submissionId, subject, text, mailId, tracking });
    if (!mailId && backup.status !== 'queued') {
      return res.status(500).json({ ok: false, error: 'Transmission non confirmée. Réessayez ou contactez LC Création.' });
    }

    return res.status(200).json({ ok: true, id: mailId || submissionId,
      submission_id: submissionId, email_status: mailId ? 'accepted' : 'failed', backup_status: backup.status,
      ...(tracking ? { tracking: { event_id: tracking.event_id, qualified: tracking.qualified, rule: tracking.rule, parameters: tracking.parameters } } : {})
    });
  } catch (err) {
    console.error('send-lead invalid request');
    return res.status(500).json({ ok: false, error: 'Transmission non confirmée.' });
  }
}
