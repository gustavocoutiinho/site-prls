// Transporta a sessão já autorizada do endereço antigo para o oficial.
// O destino é fechado e o token dura um minuto. Não lê nem expõe cookies ao JavaScript.
const { sessionFromReq, makeMagic } = require('../_lib/auth');
const { ORIGIN, appPath } = require('../_lib/endereco');
module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'private, no-store');
  res.setHeader('Referrer-Policy', 'no-referrer');
  const path = appPath(req.query && req.query.preview === '1');
  const session = sessionFromReq(req);
  res.statusCode = 302;
  res.setHeader('Location', session
    ? ORIGIN + path + 'api/auth/verify?token=' + encodeURIComponent(makeMagic(session.email, path, 60000))
    : ORIGIN + path + '?auth=invalid');
  res.end();
};
