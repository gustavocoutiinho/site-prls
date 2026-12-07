// GET /api/auth/verify?token=... -> valida o magic link, cria sessão e redireciona.
const { verify, makeSession, sessionCookie } = require('../_lib/auth');
const { safePath, PRODUCTION_PATH } = require('../_lib/endereco');

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'private, no-store');
  res.setHeader('Referrer-Policy', 'no-referrer');
  try {
    const token = (req.query && req.query.token) || '';
    const p = verify(token);
    if (!p || p.t !== 'm') {
      res.statusCode = 302; res.setHeader('Location', PRODUCTION_PATH + '?auth=invalid'); res.end();
      return;
    }
    const session = makeSession(p.email);
    const days = Number(process.env.AUTH_SESSION_DAYS || 8);
    res.setHeader('Set-Cookie', sessionCookie(session, days * 86400));
    res.statusCode = 302;
    res.setHeader('Location', safePath(p.path) + '?auth=ok');
    res.end();
  } catch (e) {
    res.statusCode = 302; res.setHeader('Location', PRODUCTION_PATH + '?auth=error'); res.end();
  }
};
