function validField(value, maxLength) {
  return typeof value === 'string' && value.trim().length > 0 && value.length <= maxLength;
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ ok: false });
  }
  if (process.env.VERCEL_ENV === 'preview') return res.status(403).json({ ok: false });
  let body = req.body;
  if (typeof body === 'string' || Buffer.isBuffer(body)) {
    try { body = JSON.parse(body.toString()); }
    catch { return res.status(400).json({ ok: false }); }
  }
  if (!body || typeof body !== 'object' || Array.isArray(body)) return res.status(400).json({ ok: false });
  if (body.website) return res.status(202).json({ status: 'ignored' });

  const {name, town, email, phone = '', project, submissionId} = body;
  if (!validField(name, 120) || !validField(town, 120) || !validField(project, 3000) ||
      !validField(email, 254) || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) ||
      typeof phone !== 'string' || phone.length > 40 || typeof submissionId !== 'string' ||
      !/^[a-f\d]{8}-[a-f\d]{4}-4[a-f\d]{3}-[89ab][a-f\d]{3}-[a-f\d]{12}$/i.test(submissionId)) {
    return res.status(422).json({ ok: false });
  }
  const {RESEND_API, RESEND_FROM, RESEND_TO} = process.env;
  if (!RESEND_API || !RESEND_FROM || !RESEND_TO) return res.status(503).json({ ok: false });

  const text = [
    'Nouvelle demande d’aménagement extérieur via lc-creation.be',
    '',
    'Nom : ' + name.trim(),
    'Commune du chantier : ' + town.trim(),
    'E-mail : ' + email.trim(),
    'Téléphone : ' + (phone.trim() || 'Non renseigné'),
    '',
    'Travaux envisagés :',
    project.trim()
  ].join('\n');
  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: 'Bearer ' + RESEND_API,
        'Content-Type': 'application/json',
        'Idempotency-Key': 'amenagement-' + submissionId
      },
      signal: AbortSignal.timeout(10000),
      body: JSON.stringify({
        from: RESEND_FROM, to: RESEND_TO, reply_to: email.trim(),
        subject: 'Demande d’aménagement extérieur', text
      })
    });
    if (response.ok && (await response.json()).id) return res.status(200).json({ ok: true });
  } catch {
    // A retry with the same idempotency key can recover from a lost acknowledgement.
  }
  return res.status(502).json({ ok: false });
}
