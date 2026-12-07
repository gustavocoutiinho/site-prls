import test from 'node:test';
import assert from 'node:assert/strict';
import { deriveDashboard, sourceLabel, type DashboardSnapshot } from '../lib/dashboard.ts';

const base: DashboardSnapshot = {
  period: { ym: '2026-12', start: '2026-12-01', end: '2026-12-31', day: 7, days: 31 },
  target: 200000, coverage: null, failed: false,
  data: { bling: { ok: true, faturamento: 30000, pedidos: 60, clientesUnicos: 55 }, dias: { ok: true, lista: [{ dia: '2026-12-01', faturamento: 30000, pedidos: 60 }] }, lojas: { ok: true, lista: [{ nome: 'Loja', faturamento: 30000, pedidos: 60 }] } },
};
test('gráfico separa zero confirmado, dia futuro e falha da fonte', () => {
  const result = deriveDashboard(base);
  assert.equal(result.daily[0].revenue, 30000);
  assert.equal(result.daily[1].revenue, 0);
  assert.equal(result.daily[7].revenue, null);
  assert.equal(deriveDashboard({ ...base, data: { ...base.data, dias: { ok: false, lista: [] } } }).daily[0].revenue, null);
  assert.equal(deriveDashboard(null).revenue, null);
});
test('meta compara o realizado com o ritmo proporcional do mês', () => {
  assert.equal(deriveDashboard(base).progress, 15);
  assert.equal(deriveDashboard(base).behind, true);
  assert.equal(deriveDashboard({ ...base, target: null }).progress, null);
  assert.equal(deriveDashboard({ ...base, target: 0 }).behind, null);
});
test('canais têm denominador próprio e revelam divergência com fechamento', () => {
  assert.equal(deriveDashboard(base).channelsMatch, true);
  const result = deriveDashboard({ ...base, data: { ...base.data, bling: { ok: true, faturamento: 32000, pedidos: 60, clientesUnicos: 55 } } });
  assert.equal(result.channelTotal, 30000);
  assert.equal(result.channelsMatch, false);
});
test('ticket sem pedidos e horário ausente não viram números inventados', () => {
  assert.equal(deriveDashboard({ ...base, data: { bling: { ok: true, faturamento: 0, pedidos: 0, clientesUnicos: 0 } } }).ticket, null);
  assert.match(sourceLabel(base), /horário não informado/);
  assert.match(sourceLabel({ ...base, data: null }), /leitura indisponível/);
});
