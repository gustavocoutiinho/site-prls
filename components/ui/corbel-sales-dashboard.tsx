"use client";
/** Visual adaptado do Corbel, de Code and Chill, enviado pelo usuário.
 * Referência: https://codeandchill.store/templates/corbel
 * A versão PRLS usa exclusivamente as fontes e as rotas existentes no aplicativo.
 */
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { MotionConfig, motion, useReducedMotion } from 'motion/react';
import { ArrowDownToLine, ArrowRight, CalendarDays, ChartNoAxesCombined, Check, CircleHelp, Clock3, ExternalLink, LayoutGrid, ListChecks, Menu, MessageSquare, Moon, Package, Plug, RefreshCw, ShoppingBag, Sun, Target, Users, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { deriveDashboard, money, number, percent, sourceLabel, type DashboardSnapshot } from '@/lib/dashboard';

const EASE = [0.16, 1, 0.3, 1] as const;
const NAV = [
  { id: 'meu-dia', label: 'Meu dia', icon: LayoutGrid },
  { id: 'gestao', label: 'Gestão', icon: ChartNoAxesCombined },
  { id: 'diretoria', label: 'Diretoria', icon: Target },
  { id: 'processos', label: 'Como trabalhamos', icon: ListChecks },
  { id: 'integracoes', label: 'Integrações', icon: Plug },
];
const TOOLS = [
  { label: 'Pedidos e estoque no Bling', short: 'Bling', icon: ShoppingBag, href: 'https://www.bling.com.br' },
  { label: 'Atendimento no Suri', short: 'Suri', icon: MessageSquare, href: 'https://portal.chatbotmaker.io' },
  { label: 'Tarefas do time no Asana', short: 'Asana', icon: ListChecks, href: 'https://app.asana.com/0/1206341556294506/list' },
  { label: 'Planilha de contas a pagar', short: 'Contas', icon: ArrowDownToLine, href: 'https://docs.google.com/spreadsheets/d/1u3Ghp68YEaKqXS08zES2Z7YUVSqlqNxC/edit#gid=784303982' },
];

export function useDashboard() {
  const [snapshot, setSnapshot] = useState<DashboardSnapshot | null>(() => window.__prlsDashboard || null);
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    const received = () => { setSnapshot(window.__prlsDashboard || null); setBusy(false); };
    const loading = () => setBusy(true);
    window.addEventListener('prls:dashboard', received);
    window.addEventListener('prls:dashboard-loading', loading);
    return () => { window.removeEventListener('prls:dashboard', received); window.removeEventListener('prls:dashboard-loading', loading); };
  }, []);
  return { snapshot, busy, refresh: () => window.dispatchEvent(new Event('prls:refresh')) };
}

function useRoute() {
  const read = () => window.PRLS.area(location.hash.replace(/^#\/?/, ''));
  const [route, setRoute] = useState(read);
  useEffect(() => { const changed = () => setRoute(read()); window.addEventListener('hashchange', changed); return () => window.removeEventListener('hashchange', changed); }, []);
  return route;
}

export function CorbelShell() {
  const active = useRoute();
  const [theme, setTheme] = useState(document.documentElement.dataset.theme || 'light');
  const [menu, setMenu] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  useLayoutEffect(() => { document.body.classList.add('corbel-ready'); }, []);
  useEffect(() => {
    const observer = new MutationObserver(() => setTheme(document.documentElement.dataset.theme || 'light'));
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    return () => observer.disconnect();
  }, []);
  useEffect(() => setMenu(false), [active]);
  useEffect(() => { if (menu && !dialog.current?.open) dialog.current?.showModal(); else if (!menu) dialog.current?.close(); }, [menu]);
  const toggle = () => document.getElementById('themeBtn')?.click();
  const ThemeIcon = theme === 'light' ? Moon : Sun;
  return <div className="corbel-ui">
    <header className="cb-header">
      <a href="#/meu-dia" className="cb-brand" aria-label="PRLS Gestão, início"><span className="cb-brand-icon">P<span>.</span></span><span><b>PRLS Gestão</b><small>Gestão da empresa</small></span></a>
      <nav className="cb-primary" aria-label="Navegação principal">
        {NAV.map(item => <a key={item.id} href={`#/${item.id}`} className={cn('cb-tab', active === item.id && 'is-current')} aria-current={active === item.id ? 'page' : undefined}>
          {active === item.id && <motion.span className="cb-tab-active" layoutId="nav-pill" transition={{ duration: .3, ease: EASE }} />}
          <span>{item.label}</span>
        </a>)}
      </nav>
      <a className="cb-miner" href="https://central.minerbz.com.br/prls" target="_blank" rel="noopener" aria-label="Abrir Central da PRLS">Miner<span>▲</span><small>Central da PRLS <ExternalLink size={11} /></small></a>
    </header>
    <nav className="cb-dock" aria-label="Ferramentas de trabalho">
      <div className="cb-desktop-tools">
        {TOOLS.map(({ icon: Icon, ...tool }) => <a key={tool.short} className="cb-dock-btn" href={tool.href} target="_blank" rel="noopener" aria-label={tool.label}><Icon size={19} /><span className="cb-tip">{tool.label}</span></a>)}
        <span className="cb-dock-divider" />
        <a className="cb-dock-btn" href="#/processos" aria-label="Consultar processos e responsáveis"><CircleHelp size={19} /><span className="cb-tip">Como trabalhamos</span></a>
      </div>
      <div className="cb-mobile-tools">
        {NAV.slice(0, 3).map(({ icon: Icon, ...item }) => <a key={item.id} className={cn('cb-dock-btn', active === item.id && 'is-current')} href={`#/${item.id}`} aria-current={active === item.id ? 'page' : undefined}><Icon size={19} /><span>{item.label}</span></a>)}
        <button className="cb-dock-btn" onClick={() => setMenu(true)} aria-expanded={menu} aria-haspopup="dialog"><Menu size={19} /><span>Mais</span></button>
      </div>
      <button className="cb-dock-btn cb-theme-toggle" onClick={toggle} aria-label={theme === 'light' ? 'Ativar tema escuro' : 'Ativar tema claro'}><ThemeIcon size={19} /><span className="cb-tip">Alternar tema</span></button>
    </nav>
    <dialog ref={dialog} className="cb-menu-sheet" onCancel={() => setMenu(false)} onClose={() => setMenu(false)} aria-labelledby="cb-menu-title">
      <header><h2 id="cb-menu-title">Áreas e ferramentas</h2><button className="cb-icon-button" aria-label="Fechar menu" onClick={() => setMenu(false)}><X size={20} /></button></header>
      <nav aria-label="Todas as áreas">{NAV.map(({ icon: Icon, ...item }) => <a href={`#/${item.id}`} key={item.id} onClick={() => setMenu(false)}><Icon size={18} />{item.label}<ArrowRight size={16} /></a>)}</nav>
      <p>Execute na ferramenta responsável</p>
      {TOOLS.map(({ icon: Icon, ...tool }) => <a key={tool.short} href={tool.href} target="_blank" rel="noopener"><Icon size={18} />{tool.label}<ExternalLink size={15} /></a>)}
    </dialog>
  </div>;
}

function Stamp({ snapshot, source = 'bling' }: { snapshot: DashboardSnapshot | null; source?: 'bling' | 'dias' | 'lojas' }) {
  return <p className="cb-source"><Clock3 size={12} aria-hidden="true" />{sourceLabel(snapshot, source)}</p>;
}

function Panel({ children, className, label }: { children: ReactNode; className?: string; label: string }) {
  return <section className={cn('cb-pane', className)} aria-label={label}>{children}</section>;
}

function Metric({ label, value, dark, note, icon, snapshot, href }: { label: string; value: string; dark?: boolean; note: string; icon: ReactNode; snapshot: DashboardSnapshot | null; href: string }) {
  return <a href={href} className={cn('cb-kpi', dark && 'cb-kpi-dark')}>
    <div className="cb-kpi-label"><span>{label}</span>{icon}</div>
    <strong>{value}</strong><p>{note}</p><Stamp snapshot={snapshot} />
  </a>;
}

function GoalGauge({ snapshot }: { snapshot: DashboardSnapshot | null }) {
  const d = deriveDashboard(snapshot);
  const reduce = useReducedMotion();
  const ratio = Math.min(1, Math.max(0, (d.progress || 0) / 100));
  const target = d.target;
  return <Panel className="cb-goal" label="Ritmo da meta mensal">
    <div className="cb-panel-heading"><h2>Ritmo da meta</h2><Target size={18} /></div>
    <div className="cb-gauge">
      <svg viewBox="0 0 240 148" role="img" aria-label={d.progress === null ? 'Meta sem cálculo disponível' : `${percent(d.progress)} da meta mensal`}>
        {Array.from({ length: 31 }, (_, i) => { const a = Math.PI - i / 30 * Math.PI; return <line key={i} x1={120 + Math.cos(a) * 109} x2={120 + Math.cos(a) * 116} y1={126 - Math.sin(a) * 109} y2={126 - Math.sin(a) * 116} stroke="currentColor" opacity={i / 30 <= ratio ? .8 : .18} strokeWidth="2" />; })}
        <path d="M 30 126 A 90 90 0 0 1 210 126" fill="none" stroke="currentColor" strokeOpacity=".12" strokeWidth="14" strokeLinecap="round" />
        <motion.path d="M 30 126 A 90 90 0 0 1 210 126" fill="none" stroke="currentColor" strokeWidth="14" strokeLinecap="round" initial={false} animate={{ pathLength: ratio }} transition={{ duration: reduce ? 0 : .65, ease: EASE }} />
        {d.progress !== null && <circle cx={120 + 90 * Math.cos(Math.PI - ratio * Math.PI)} cy={126 - 90 * Math.sin(Math.PI - ratio * Math.PI)} r="8" fill="var(--cb-surface)" stroke="currentColor" strokeWidth="3" />}
      </svg>
      <div><strong>{d.progress === null ? 'Pendente' : percent(d.progress)}</strong><span>da meta do mês</span></div>
    </div>
    <div className="cb-goal-caption"><b>{d.behind === null ? 'Defina a referência do mês' : d.behind ? 'Abaixo do ritmo esperado' : 'Dentro do ritmo esperado'}</b><p>{target && d.expected !== null ? `Meta de ${money(target)}. Até hoje, o ritmo esperado é ${percent(d.expected)}.` : 'Cadastre a meta na Diretoria para acompanhar o realizado.'}</p></div>
    <Stamp snapshot={snapshot} /><a className="cb-inline-link" href="#/diretoria">Acompanhar na Diretoria <ArrowRight size={15} /></a>
  </Panel>;
}

function DailyChart({ snapshot }: { snapshot: DashboardSnapshot | null }) {
  const d = useMemo(() => deriveDashboard(snapshot), [snapshot]);
  const [windowDays, setWindowDays] = useState<'month' | 'week'>(() => window.matchMedia('(max-width:600px)').matches ? 'week' : 'month');
  const [hover, setHover] = useState<number | null>(null);
  const day = snapshot?.period.day || 1;
  const rows = windowDays === 'month' ? d.daily : d.daily.slice(Math.max(0, day - 7), day);
  const max = Math.max(1, ...rows.map(row => row.revenue || 0));
  const current = rows.find(row => row.day === hover);
  const available = snapshot?.data?.dias?.ok;
  return <Panel className="cb-sales" label="Faturamento por dia">
    <div className="cb-panel-heading"><div><h2>Faturamento por dia</h2><p>Pedidos atendidos no Bling</p></div><div className="cb-segmented" aria-label="Janela do gráfico">{[['month', 'Mês'], ['week', '7 dias']].map(([id, label]) => <button key={id} type="button" aria-pressed={windowDays === id} onClick={() => { setWindowDays(id as 'month' | 'week'); setHover(null); }}>{label}</button>)}</div></div>
    <div className="cb-chart-summary" aria-live="polite">{current ? <><b>Dia {current.day}</b><span>{current.revenue === null ? 'Dia futuro, sem leitura' : `${money(current.revenue)} · ${number(current.orders || 0)} pedidos`}</span></> : <><b>{snapshot?.period.ym.split('-').reverse().join('/') || 'Mês atual'}</b><span>{windowDays === 'month' ? 'Do início do mês até hoje' : 'Últimos 7 dias, incluindo hoje'}</span></>}</div>
    {!available ? <div className="cb-empty-chart"><ChartNoAxesCombined size={34} /><p>{snapshot ? 'A leitura diária não está disponível.' : 'Consultando o faturamento diário…'}</p></div> : <div className="cb-chart">
      <div className="cb-chart-y" aria-hidden="true">{[1, .75, .5, .25, 0].map(r => <span key={r}>{money(max * r)}</span>)}</div>
      <div className="cb-plot"><div className="cb-grid-lines" aria-hidden="true"><i /><i /><i /><i /><i /></div>
        <div className="cb-bars" role="img" aria-label="Gráfico de barras do faturamento diário. Os valores estão disponíveis na tabela abaixo.">{rows.map(row => <div key={row.day} className={cn('cb-bar-slot', row.revenue === null && 'is-future', row.day === hover && 'is-selected')} onMouseEnter={() => setHover(row.day)} title={`Dia ${row.day}: ${row.revenue === null ? 'ainda sem leitura' : `${money(row.revenue)}, ${number(row.orders || 0)} pedidos`}`}>
          <span className="cb-bar" style={{ height: row.revenue === null ? '100%' : `${Math.max(1.5, row.revenue / max * 100)}%` }} /><small>{rows.length <= 10 || row.day === 1 || row.day % 5 === 0 || row.day === snapshot?.period.days ? row.day : ''}</small>
        </div>)}</div>
      </div>
    </div>}
    <div className="cb-chart-foot"><span><i /> Faturado</span><span><i className="future" /> Dias futuros</span><Stamp snapshot={snapshot} source="dias" /></div>
    {available && <details className="cb-data-table"><summary>Ver valores por dia</summary><table><thead><tr><th>Dia</th><th>Faturamento</th><th>Pedidos</th></tr></thead><tbody>{rows.filter(row => row.revenue !== null).map(row => <tr key={row.day}><td>{row.day}</td><td>{money(row.revenue || 0)}</td><td>{number(row.orders || 0)}</td></tr>)}</tbody></table></details>}
  </Panel>;
}

function Channels({ snapshot }: { snapshot: DashboardSnapshot | null }) {
  const d = deriveDashboard(snapshot);
  const total = d.channelTotal || 0;
  let offset = 0;
  const channels = d.channels || [];
  return <Panel className="cb-channels" label="Participação dos canais nas vendas">
    <div className="cb-panel-heading"><div><h2>Vendas por canal</h2><p>Todos os canais do Bling</p></div><ShoppingBag size={18} /></div>
    {!d.channels ? <p className="cb-empty">{snapshot ? 'Os canais não responderam nesta consulta.' : 'Consultando canais…'}</p> : <>
      <div className="cb-donut-wrap"><svg viewBox="0 0 200 200" role="img" aria-label={total > 0 ? `Distribuição de ${money(total)} entre os canais` : 'Nenhuma venda por canal no período'}>
        <circle cx="100" cy="100" r="78" fill="none" stroke="var(--cb-well)" strokeWidth="26" />
        {channels.map((row, i) => { const share = total ? row.faturamento / total * 100 : 0; const start = offset; offset += share; return share > 0 ? <circle key={row.id || row.nome} cx="100" cy="100" r="78" pathLength="100" fill="none" stroke={`var(--cb-chart-${i % 5 + 1})`} strokeWidth="26" strokeDasharray={`${share} ${100 - share}`} strokeDashoffset={-start} transform="rotate(-90 100 100)" /> : null; })}
      </svg><div><span>Total por canal</span><strong>{money(total)}</strong></div></div>
      <ul className="cb-channel-list">{channels.map((row, i) => <li key={row.id || row.nome}><i style={{ background: `var(--cb-chart-${i % 5 + 1})` }} /><span>{row.nome}</span><b>{money(row.faturamento)}</b><small>{total ? percent(row.faturamento / total * 100) : '0%'}</small></li>)}</ul>
      {d.channelsMatch === false && <p className="cb-note">O fechamento ajustado difere da soma dos canais. Confira o histórico na Diretoria.</p>}
    </>}
    <Stamp snapshot={snapshot} source="lojas" />
  </Panel>;
}

export default function CorbelDashboard() {
  const { snapshot, busy, refresh } = useDashboard();
  const d = deriveDashboard(snapshot);
  const show = (n: number | null, formatter = number) => n === null ? snapshot ? 'Sem dado' : '…' : formatter(n);
  const actions = snapshot?.actions || [];
  useLayoutEffect(() => { document.body.classList.add('corbel-dashboard-ready'); }, []);
  return <MotionConfig reducedMotion="user"><div className="corbel-ui cb-dashboard">
    <div className="cb-page-heading"><div><span className="cb-eyebrow">Operacional · hoje</span><h1>Meu dia<span>.</span></h1><p>Os números do mês e o próximo passo da operação.</p></div><span className="cb-date"><CalendarDays size={15} />{new Date().toLocaleDateString('pt-BR', { timeZone: 'America/Fortaleza', day: 'numeric', month: 'long', year: 'numeric' })}</span></div>
    <div className="cb-toolbar"><span className="cb-overview-label"><LayoutGrid size={15} /> Visão geral <small>Mês em andamento</small></span><div><a className="cb-btn" href="#/vendas"><ShoppingBag size={16} /> Ver vendas</a><button className="cb-btn cb-btn-ink" onClick={refresh} disabled={busy}><RefreshCw size={15} className={busy ? 'cb-spinning' : undefined} />{busy ? 'Consultando' : 'Atualizar'}</button></div></div>
    {snapshot?.failed && <p className="cb-warning" role="status">A atualização falhou. Confira o horário da última leitura antes de decidir.</p>}
    <div className="cb-kpis">
      <Metric dark label="Pedidos por atender" value={show(d.pending)} note={d.pendingValue === null ? 'Conferir situação no Bling' : `${money(d.pendingValue)} fora do faturamento atendido`} icon={<Package size={19} />} snapshot={snapshot} href="#/vendas" />
      <Metric label="Faturado no mês" value={show(d.revenue, money)} note="Vendas atendidas · todos os canais" icon={<ChartNoAxesCombined size={19} />} snapshot={snapshot} href="#/financeiro" />
      <Metric label="Pedidos atendidos" value={show(d.orders)} note={d.ticket === null ? 'Ticket médio sem base no período' : `Ticket médio de ${money(d.ticket)}`} icon={<ShoppingBag size={19} />} snapshot={snapshot} href="#/vendas" />
      <Metric label="Clientes no mês" value={show(d.customers)} note="Compradores únicos no período" icon={<Users size={19} />} snapshot={snapshot} href="#/clientes" />
    </div>
    <div className="cb-main-grid"><GoalGauge snapshot={snapshot} /><DailyChart snapshot={snapshot} /></div>
    <div className="cb-bottom-grid"><Panel className="cb-priorities" label="Prioridades da operação"><div className="cb-panel-heading"><div><h2>O que fazer agora</h2><p>Uma prioridade, uma ação</p></div><ListChecks size={19} /></div>
      {!snapshot ? <p className="cb-empty">Consultando prioridades…</p> : <ol>{actions.map((action, i) => <li key={action.title}><span className="cb-action-number">{String(i + 1).padStart(2, '0')}</span><div><span className="cb-owner">{action.owner}</span><h3>{action.title}</h3><p>{action.description}</p><a href={action.target.startsWith('https:') ? action.target : `#/${window.PRLS.canonical(action.target)}`} target={action.target.startsWith('https:') ? '_blank' : undefined} rel={action.target.startsWith('https:') ? 'noopener' : undefined}>{action.label.replace(' ↗', '')}<ArrowRight size={14} /></a></div></li>)}</ol>}
      <a className="cb-inline-link cb-priority-footer" href="#/gestao">Acompanhar todas as áreas <ArrowRight size={15} /></a>
    </Panel><Channels snapshot={snapshot} /></div>
    <p className="cb-home-note"><Check size={15} />As vendas entram uma vez, pelo Bling. <a href="#/integracoes">Entenda as fontes <ArrowRight size={13} /></a></p>
  </div></MotionConfig>;
}
