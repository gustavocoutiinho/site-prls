(function (root, factory) {
  var api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.PRLS = api;
})(typeof window !== 'undefined' ? window : null, function () {
  'use strict';
  var routes = {
    'meu-dia': 'meu-dia', gestao: 'gestao', diretoria: 'visao', vendas: 'cockpit',
    financeiro: 'financeiro', 'analise-financeira': 'analise', marketing: 'tatico',
    produtos: 'produtos', clientes: 'clientes', historico: 'evolucao', processos: 'dashboard',
    integracoes: 'integracoes', colecao: 'm01', recebimento: 'm02', lancamentos: 'm03',
    conteudo: 'm05', anuncios: 'm04', concorrentes: 'm09', ofertas: 'm10',
    'metas-e-comissoes': 'm06', 'relacionamento-com-clientes': 'm11',
    'reuniao-mensal': 'm07', responsabilidades: 'm08'
  };
  var aliases = { comercial: 'cockpit', indicadores: 'tatico' };
  function resolve(id) { return routes[id] || aliases[id] || (Object.values(routes).includes(id) ? id : 'meu-dia'); }
  function canonical(id) { var page = resolve(id); return Object.keys(routes).find(function (key) { return routes[key] === page; }) || 'meu-dia'; }
  function ativa(id) { return typeof location !== 'undefined' && resolve(location.hash.replace(/^#\/?/, '')) === resolve(id); }
  function area(id) {
    id = resolve(id);
    if (['financeiro', 'analise', 'tatico', 'cockpit', 'produtos', 'clientes', 'evolucao', 'gestao'].includes(id)) return 'gestao';
    if (id === 'dashboard' || /^m\d\d$/.test(id)) return 'processos';
    return canonical(id);
  }
  function timestamp(data) {
    var value = data && (data.calculado_em || data.atualizado_em);
    var time = value ? new Date(value).getTime() : NaN;
    return Number.isFinite(time) ? time : null;
  }
  function freshness(time, fromCache, failed, ttl) {
    if (failed) return 'Falha na atualização' + (time ? ' · exibindo última leitura' : '');
    if (!time) return 'Horário da fonte não informado';
    var stale = Date.now() - time > (ttl || 15 * 60000);
    return (fromCache || stale ? 'Leitura salva' : 'Fonte consultada') + ' · ' + new Date(time).toLocaleString('pt-BR', { timeZone: 'America/Fortaleza', day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
  }
  function dreCoverage(values, structure) {
    values = values || {};
    var map = Object.fromEntries((structure || []).map(function (line) { return [line[0], line]; }));
    function has(key) {
      if (Object.prototype.hasOwnProperty.call(values, key) && values[key] !== '' && values[key] != null && Number.isFinite(Number(values[key]))) return true;
      return !!(map[key] && Array.isArray(map[key][4]) && map[key][4].some(has));
    }
    var groups = [['IMP', 'impostos e deduções'], ['CSV', 'custo dos produtos'], ['DV', 'despesas variáveis'], ['SGA', 'despesas operacionais']];
    var missing = groups.filter(function (group) { return !has(group[0]); }).map(function (group) { return group[1]; });
    return { complete: missing.length === 0, missing: missing, has: has };
  }
  function closedMonth(ym, now) {
    var today = (now || new Date()).toLocaleDateString('en-CA', { timeZone: 'America/Fortaleza' });
    return ym < today.slice(0, 7);
  }
  return { routes: routes, resolve: resolve, canonical: canonical, ativa: ativa, area: area, timestamp: timestamp, freshness: freshness, dreCoverage: dreCoverage, closedMonth: closedMonth };
});
