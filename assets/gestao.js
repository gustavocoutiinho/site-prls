(function () {
  'use strict';
  var P = window.PRLS, current = null, pending = null, loaded = 0, dre = null, actions = [];
  var money = function (v) { return Number(v).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 }); };
  function set(id, value) { var el = document.getElementById(id); if (el) el.textContent = value; }
  function month() {
    var today = new Date().toLocaleDateString('en-CA', { timeZone: 'America/Fortaleza' });
    var ym = today.slice(0, 7), parts = ym.split('-').map(Number);
    return { ym: ym, start: ym + '-01', end: ym + '-' + new Date(parts[0], parts[1], 0).getDate(), day: Number(today.slice(8)), days: new Date(parts[0], parts[1], 0).getDate() };
  }
  function action(title, description, target, label, owner) {
    actions.push({ title: title, description: description, target: target, label: label, owner: owner });
    var row = document.createElement('article'); row.className = 'flow-action';
    var body = document.createElement('div'), role = document.createElement('span'), h = document.createElement('h3'), text = document.createElement('p'), link = document.createElement('a');
    role.className = 'flow-step'; role.textContent = owner; h.textContent = title; text.textContent = description;
    link.className = 'flow-link'; link.textContent = label;
    if (target.startsWith('https:')) { link.href = target; link.target = '_blank'; link.rel = 'noopener'; }
    else { link.href = '#/' + P.canonical(target); link.dataset.page = target; }
    body.append(role, h, text); row.append(body, link); return row;
  }
  function render(data, failed) {
    actions = [];
    var period = month(), b = data && data.bling, box = document.getElementById('diaAcoes'); box.replaceChildren();
    var stamp = P.timestamp(b) || P.timestamp(data);
    set('diaFonte', 'Mês atual · ' + period.ym.split('-').reverse().join('/') + ' · Bling · ' + P.freshness(stamp, data && data.cache || b && b.doCache, failed));
    document.getElementById('diaFonte').dataset.error = String(!!failed);
    if (b && b.ok) {
      set('diaFaturado', money(b.faturamento)); set('diaPedidos', b.pedidos.toLocaleString('pt-BR'));
      set('diaPendentes', data.pendentes && data.pendentes.ok ? data.pendentes.pedidos.toLocaleString('pt-BR') : 'Sem dado');
      if (data.pendentes && data.pendentes.ok && data.pendentes.pedidos > 0) box.append(action('Conferir pedidos ainda não atendidos', data.pendentes.pedidos + ' pedidos, somando ' + money(data.pendentes.total) + ', estão fora do faturamento atendido. Confira a situação antes de agir.', 'https://www.bling.com.br', 'Conferir no Bling ↗', 'Operação'));
      var target = window.__metaLoja && window.__metaLoja.cache(period.ym);
      if (target && b.faturamento < target * period.day / period.days) box.append(action('Rever o plano de vendas', 'O realizado está abaixo do ritmo da meta cadastrada. Confira o placar e distribua os próximos contatos.', 'cockpit', 'Ver vendas e metas', 'Gestão comercial'));
    } else { ['diaFaturado', 'diaPedidos', 'diaPendentes'].forEach(function (id) { set(id, 'Sem dado'); }); box.append(action('Conferir a leitura de vendas', 'O Bling não respondeu nesta consulta. Os totais não foram substituídos por zero.', 'integracoes', 'Ver fontes', 'Gestão')); }
    var coverage = dre && P.dreCoverage(dre, window.DRE_EST);
    if (!coverage || !coverage.complete) box.append(action('Completar o resultado financeiro', coverage ? 'Faltam registros de ' + coverage.missing.join(', ') + '. O lucro do mês ainda não pode ser apurado.' : 'Confira os lançamentos do mês para apurar custos, despesas e resultado.', 'financeiro', 'Conferir DRE', 'Financeiro'));
    if (failed || data && ['meta', 'suri'].some(function (key) { return !data[key] || !data[key].ok || data[key].doCache; })) box.append(action('Revisar as fontes com pendência', 'Há uma fonte indisponível ou usando uma leitura anterior. Confira o horário antes de tomar decisões.', 'integracoes', 'Ver integrações', 'Gestão'));
    box.append(action('Organizar os próximos contatos', 'Use a base de clientes para escolher quem merece retorno e registre a ação no sistema de atendimento.', 'clientes', 'Ver clientes e recompra', 'Comercial'));
    ['bling', 'meta', 'suri'].forEach(function (key) { var source = data && data[key]; set('fonte' + key[0].toUpperCase() + key.slice(1), source && source.ok ? P.freshness(P.timestamp(source) || P.timestamp(data), source.doCache || data.cache, failed) : 'Indisponível nesta consulta'); });
    set('fonteDre', coverage ? (coverage.complete ? 'Grupos principais preenchidos · conferir fechamento' : 'Pendente: ' + coverage.missing.join(', ')) : 'Leitura indisponível');
    set('fontesEstado', failed ? 'A consulta falhou. Confira os estados por fonte abaixo.' : 'Período consultado: ' + period.ym + '. Horários de Brasília (UTC−3).');
    window.__prlsDashboard = { data: data, period: period, target: window.__metaLoja.cache(period.ym), coverage: coverage || null, failed: !!failed, actions: actions };
    window.dispatchEvent(new Event('prls:dashboard'));
  }
  function load(force) {
    if (!P.ativa('meu-dia') && !P.ativa('integracoes')) return;
    if (document.body.classList.contains('needs-auth') || document.body.classList.contains('auth-checking')) return;
    if (pending) return pending;
    if (!force && current && Date.now() - loaded < 120000) { render(current, false); return; }
    var period = month();
    window.dispatchEvent(new Event('prls:dashboard-loading'));
    set('diaFonte', 'Consultando fontes do mês atual…'); set('fontesEstado', 'Consultando fontes do mês atual…');
    pending = Promise.allSettled([
      fetch('/api/overview?inicio=' + period.start + '&fim=' + period.end + (force ? '&force=1' : '')).then(function (r) { if (!r.ok) throw new Error('Leitura indisponível'); return r.json(); }),
      fetch('/api/dre?periodo=' + period.ym).then(function (r) { if (!r.ok) throw new Error('DRE indisponível'); return r.json(); }),
      window.__metaLoja.get(period.ym)
    ]).then(function (results) {
      var success = results[0].status === 'fulfilled';
      if (success) { current = results[0].value; loaded = Date.now(); }
      dre = results[1].status === 'fulfilled' ? results[1].value.valores : null;
      render(current, !success);
    }).finally(function () { pending = null; });
    return pending;
  }
  function init() {
    var tabs = [['cockpit', 'Vendas'], ['financeiro', 'Financeiro'], ['tatico', 'Marketing'], ['produtos', 'Produtos'], ['clientes', 'Clientes'], ['evolucao', 'Histórico']];
    tabs.concat([['analise', 'Análise financeira']]).forEach(function (entry) {
      var page = document.getElementById('page-' + entry[0]); if (!page) return;
      var nav = document.createElement('nav'); nav.className = 'area-nav'; nav.setAttribute('aria-label', 'Áreas da gestão');
      tabs.forEach(function (tab) { var a = document.createElement('a'); a.href = '#/' + P.canonical(tab[0]); a.dataset.page = tab[0]; a.textContent = tab[1]; if (tab[0] === entry[0] || entry[0] === 'analise' && tab[0] === 'financeiro') a.setAttribute('aria-current', 'page'); nav.append(a); });
      page.prepend(nav);
    });
    document.getElementById('fontesAtualizar').addEventListener('click', function () { var button = this; button.disabled = true; Promise.resolve(load(true)).finally(function () { button.disabled = false; }); });
    window.addEventListener('hashchange', function () { load(false); });
    window.addEventListener('prls:authenticated', function () { load(false); });
    window.addEventListener('prls:refresh', function () { load(true); });
    if (location.pathname.startsWith('/rascunho/')) { document.body.classList.add('is-preview'); document.querySelectorAll('.dc-metaloja input,.vm-in input,.d2-in').forEach(function(input){input.disabled=true;}); document.querySelectorAll('.dc-btn.save').forEach(function(button){button.disabled=true;button.textContent='Somente leitura';}); }
    load(false);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
