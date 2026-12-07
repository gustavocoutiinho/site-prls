const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const P = require('../assets/gestao-core');
const context = { window: {} };
vm.runInNewContext(fs.readFileSync(require.resolve('../_src/dre-embed.js'), 'utf8'), context);
const structure = context.window.DRE_EST;

test('links antigos convergem para uma única área sem perder a rota', () => {
  assert.equal(P.canonical('comercial'), 'vendas');
  assert.equal(P.canonical('cockpit'), 'vendas');
  assert.equal(P.canonical('indicadores'), 'marketing');
  assert.equal(P.canonical('tatico'), 'marketing');
  assert.equal(P.canonical('visao'), 'diretoria');
  assert.equal(P.canonical('dashboard'), 'processos');
  assert.equal(P.canonical('rota-inexistente'), 'meu-dia');
  Object.keys(P.routes).forEach(key => assert.equal(P.canonical(P.resolve(key)), key));
});
test('faturamento isolado e um custo isolado não autorizam cálculo de lucro', () => {
  assert.equal(P.dreCoverage({ FAT: 28559 }, structure).complete, false);
  assert.equal(P.dreCoverage({ FAT: 28559, csv_mp: -1000 }, structure).complete, false);
  assert.deepEqual(P.dreCoverage({}, structure).missing, ['impostos e deduções','custo dos produtos','despesas variáveis','despesas operacionais']);
});
test('zero explícito é diferente de campo ausente e grupos agregados são preservados', () => {
  assert.equal(P.dreCoverage({ IMP: 0, CSV: -1200, DV: 0, SGA: -300 }, structure).complete, true);
  assert.equal(P.dreCoverage({ imp_simples: 0, csv_mp: -1200, dv_fretes: 0, adm_aluguel: -300 }, structure).complete, true);
  assert.equal(P.dreCoverage({ IMP: '', CSV: -1200, DV: 0, SGA: -300 }, structure).complete, false);
});
test('dezembro parcial não é comparável a novembro fechado', () => {
  const today = new Date('2026-12-07T14:00:00Z');
  assert.equal(P.closedMonth('2026-11', today), true);
  assert.equal(P.closedMonth('2026-12', today), false);
  assert.equal(P.closedMonth('2027-01', today), false);
});
test('sem horário de coleta não existe selo de dado atual', () => {
  assert.equal(P.timestamp({ cache: true }), null);
  assert.match(P.freshness(null, false, false), /não informado/);
  assert.match(P.freshness(Date.now() - 86400000, false, false), /Leitura salva/);
  assert.match(P.freshness(Date.now(), false, true), /Falha/);
});
test('destinos de login são fechados, sem redirecionamento externo arbitrário', () => {
  const E = require('../api/_lib/endereco');
  assert.equal(E.safePath('https://example.com'), '/painel/gestao/');
  assert.equal(E.safePath('/rascunho/gestao/'), '/rascunho/gestao/');
});

test('preview autenticado recusa escrita de DRE e metas antes de chegar ao banco', async () => {
  for (const resource of ['dre', 'metas']) {
    let writes = 0;
    const sandbox = { module: { exports: {} }, require: (name) => {
      if (name === './_lib/auth') return { sessionFromReq: () => ({ email: 'teste@prls.com.br' }) };
      if (name === './_lib/supa') return { upsertDreMany: () => { writes++; }, setKv: () => { writes++; } };
      throw new Error('Dependência inesperada: ' + name);
    }};
    vm.runInNewContext(fs.readFileSync(require.resolve('../api/' + resource), 'utf8'), sandbox);
    const response = { setHeader() {}, end(body) { this.body = JSON.parse(body); } };
    await sandbox.module.exports({ method: 'POST', query: { preview: '1' }, body: {} }, response);
    assert.equal(response.statusCode, 409);
    assert.equal(writes, 0);
    assert.match(response.body.error, /somente leitura/);
  }
});
