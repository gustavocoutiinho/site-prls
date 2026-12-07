export interface SourceState { ok: boolean; calculado_em?: string; doCache?: boolean }
export interface DailySale { dia: string; faturamento: number; pedidos: number }
export interface ChannelSale { id?: number; nome: string; faturamento: number; pedidos: number }
export interface Overview {
  calculado_em?: string; cache?: boolean;
  bling?: SourceState & { faturamento: number; pedidos: number; clientesUnicos: number };
  dias?: SourceState & { lista: DailySale[] };
  lojas?: SourceState & { lista: ChannelSale[] };
  pendentes?: SourceState & { pedidos: number; total: number };
  meta?: SourceState; suri?: SourceState;
}
export interface DashboardSnapshot {
  actions?: Array<{ title: string; description: string; target: string; label: string; owner: string }>;
  data: Overview | null;
  period: { ym: string; start: string; end: string; day: number; days: number };
  target: number | null;
  coverage: { complete: boolean; missing: string[] } | null;
  failed: boolean;
}

export const money = (value: number) => value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 });
export const number = (value: number) => Math.round(value).toLocaleString('pt-BR');
export const percent = (value: number) => value.toLocaleString('pt-BR', { maximumFractionDigits: 1 }) + '%';

export function deriveDashboard(snapshot: DashboardSnapshot | null) {
  const data = snapshot?.data;
  const b = data?.bling?.ok ? data.bling : null;
  const target = snapshot?.target && snapshot.target > 0 ? snapshot.target : null;
  const days = snapshot?.period.days || 0;
  const day = snapshot?.period.day || 0;
  const byDay = new Map(data?.dias?.ok ? data.dias.lista.map(row => [row.dia, row]) : []);
  const daily = Array.from({ length: days }, (_, i) => {
    const date = `${snapshot?.period.ym}-${String(i + 1).padStart(2, '0')}`;
    const row = byDay.get(date);
    // Só a consulta concluída pode representar um dia sem pedidos como zero.
    const known = data?.dias?.ok && i < day;
    return { date, day: i + 1, revenue: known ? (row?.faturamento ?? 0) : null, orders: known ? (row?.pedidos ?? 0) : null };
  });
  const channels = data?.lojas?.ok ? data.lojas.lista : null;
  const channelTotal = channels?.reduce((sum, row) => sum + row.faturamento, 0) ?? null;
  const progress = b && target ? b.faturamento / target * 100 : null;
  const expected = days ? day / days * 100 : null;
  return {
    revenue: b?.faturamento ?? null, orders: b?.pedidos ?? null,
    customers: b?.clientesUnicos ?? null,
    ticket: b && b.pedidos > 0 ? b.faturamento / b.pedidos : null,
    pending: data?.pendentes?.ok ? data.pendentes.pedidos : null,
    pendingValue: data?.pendentes?.ok ? data.pendentes.total : null,
    target, progress, expected,
    behind: progress !== null && expected !== null ? progress < expected : null,
    daily, channels, channelTotal,
    channelsMatch: b && channelTotal !== null ? Math.abs(b.faturamento - channelTotal) < 1 : null,
    stamp: data?.bling?.calculado_em || data?.calculado_em || null,
    cached: !!(data?.cache || data?.bling?.doCache), failed: snapshot?.failed ?? false,
  };
}

export function sourceLabel(snapshot: DashboardSnapshot | null, source: 'bling' | 'dias' | 'lojas' = 'bling') {
  if (!snapshot) return 'Bling · consultando o mês atual';
  const item = snapshot.data?.[source];
  const date = item?.calculado_em || snapshot.data?.calculado_em;
  const period = snapshot.period.ym.split('-').reverse().join('/');
  if (!item?.ok) return `Bling · ${period} · leitura indisponível`;
  const stamp = date && !Number.isNaN(Date.parse(date)) ? new Date(date).toLocaleString('pt-BR', { timeZone: 'America/Fortaleza', day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }) : 'horário não informado';
  return `Bling · ${period} · ${snapshot.failed || item.doCache ? 'última leitura ' : ''}${stamp}`;
}
