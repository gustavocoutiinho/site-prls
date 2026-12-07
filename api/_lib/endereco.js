const ORIGIN = 'https://prls.minerbz.com.br';
const PRODUCTION_PATH = '/painel/gestao/';
const PREVIEW_PATH = '/rascunho/gestao/';
function appPath(preview) { return preview ? PREVIEW_PATH : PRODUCTION_PATH; }
function safePath(value) { return value === PREVIEW_PATH ? PREVIEW_PATH : PRODUCTION_PATH; }
module.exports = { ORIGIN, PRODUCTION_PATH, PREVIEW_PATH, appPath, safePath };
