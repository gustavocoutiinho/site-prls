// POST /api/auth/request { email } -> envia magic link se o domínio for autorizado.
const { emailAllowed, makeMagic, sendMagicEmail } = require('../_lib/auth');

module.exports = async (req, res) => {
  res.setHeader('Content-Type', 'application/json');
  res.setHeader('Cache-Control', 'private, no-store');
  try {
    if (req.method !== 'POST') { res.statusCode = 405; res.end(JSON.stringify({ error: 'método' })); return; }
    let body = req.body;
    if (typeof body === 'string') { try { body = JSON.parse(body); } catch (e) { body = {}; } }
    const email = ((body && body.email) || '').trim().toLowerCase();
    if (!emailAllowed(email)) {
      // não revela se o e-mail é ou não autorizado
      res.statusCode = 200; res.end(JSON.stringify({ ok: true }));
      return;
    }

    // Base fixa: não confiar no host header (forjável -> apontaria o magic link pro domínio do atacante).
    const { ORIGIN, appPath } = require('../_lib/endereco');
    const path = appPath(body && body.preview === true);
    const base = ORIGIN + path.slice(0, -1);
    const token = makeMagic(email, path);
    const link = base + '/api/auth/verify?token=' + encodeURIComponent(token);
    await sendMagicEmail(email, link);
    res.statusCode = 200;
    res.end(JSON.stringify({ ok: true }));
  } catch (e) {
    res.statusCode = 500;
    res.end(JSON.stringify({ error: e.message }));
  }
};
