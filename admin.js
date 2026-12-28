/* Painel do administrador: operação, cadastros, PMOC, comercial, financeiro, estoque, acessos e banco de dados. */
const V = VIEWS.admin;
const head = (t, sub, act = '') => `<div class="ph"><div><h1>${t}</h1>${sub ? `<p>${sub}</p>` : ''}</div><span class="sp"></span>${act}</div>`;
const tabsBar = (list, cur, key = 'tab') => `<div class="tabs" role="tablist">${list.map(([k, l]) => `<button role="tab" class="${cur === k ? 'on' : ''}" data-a="tab" data-k="${key}" data-v="${k}">${l}</button>`).join('')}</div>`;
ACTIONS.tab = el => { S.f[el.dataset.k] = el.dataset.v; render(); };
const sum = (a, f) => a.reduce((s, x) => s + f(x), 0);
const tecByEquipe = eq => ({ 'Refrigeração industrial': 'T2', 'PMOC e preventivas': 'T3', 'Instalações': 'T4' }[eq] || 'T1');
function qrSvg(seed, px = 112) {
  let h = 2166136261; for (const c of seed) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); }
  const n = 25, cell = px / n; let r = '', x = h >>> 0;
  const fin = (i, j) => { const a = [[0, 0], [n - 7, 0], [0, n - 7]]; return a.some(([ox, oy]) => i >= ox && i < ox + 7 && j >= oy && j < oy + 7 ? ((i - ox === 0 || i - ox === 6 || j - oy === 0 || j - oy === 6 || (i - ox >= 2 && i - ox <= 4 && j - oy >= 2 && j - oy <= 4)) ? 1 : 0) : 0); };
  const inFin = (i, j) => [[0, 0], [n - 7, 0], [0, n - 7]].some(([ox, oy]) => i >= ox - 1 && i < ox + 8 && j >= oy - 1 && j < oy + 8);
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { x ^= x << 13; x ^= x >>> 17; x ^= x << 5; x >>>= 0; const on = inFin(i, j) ? fin(i, j) : (x & 3) < 2; if (on) r += `<rect x="${(i * cell).toFixed(2)}" y="${(j * cell).toFixed(2)}" width="${cell.toFixed(2)}" height="${cell.toFixed(2)}"/>`; }
  return `<svg viewBox="0 0 ${px} ${px}" width="${px}" height="${px}" fill="#06101E" role="img" aria-label="QR ilustrativo">${r}</svg>`;
}

/* ---------------- painel ---------------- */
V.dashboard = () => {
  const D = S.D, abertas = D.os.filter(isOpen), atras = D.os.filter(isLate), venc = sum(D.receber.filter(r => r.st === 'Vencida'), r => r.valor);
  const pmocRisco = D.pmoc.filter(p => diff(p.artVal) <= 30 || diff(p.qai) < 0 || p.conf < 75).length;
  const hoje = D.os.filter(o => o.ag === TODAY && isOpen(o)).sort((a, b) => a.hora.localeCompare(b.hora));
  const al = [];
  D.receber.filter(r => r.st === 'Vencida').forEach(r => al.push(['alert', 'p-bad', `${r.id} vencida há ${-diff(r.venc)} dias (${cli(r.cli).nome}, ${brl(r.valor)})`, 'financeiro']));
  D.pmoc.filter(p => diff(p.artVal) <= 30).forEach(p => al.push(['shield', diff(p.artVal) < 0 ? 'p-bad' : 'p-warn', `ART de ${cli(p.cli).nome} (${unit(p.cli, p.un).nome}) ${diff(p.artVal) < 0 ? 'venceu' : 'vence'} ${rel(p.artVal)}`, 'pmoc']));
  D.pmoc.filter(p => diff(p.qai) < 0).forEach(p => al.push(['drop', 'p-warn', `Análise de qualidade do ar atrasada: ${cli(p.cli).nome}, ${unit(p.cli, p.un).nome}`, 'pmoc']));
  D.estoque.filter(e => e.qtd < e.min).forEach(e => al.push(['bag', 'p-warn', `Estoque abaixo do mínimo: ${e.nome} (${e.qtd} ${e.un}, mínimo ${e.min})`, 'estoque']));
  D.contratos.filter(c => diff(c.proxReaj) <= 30).forEach(c => al.push(['repeat', 'p-acc', `Reajuste de ${cli(c.cli).nome} (${c.reaj}) ${rel(c.proxReaj)}`, 'contratos']));
  const stc = OS_ST.map((s, i) => ({ l: s, v: D.os.filter(o => o.st === s).length, c: ['#9B8FE8', '#12A8DC', '#5FC8EC', '#E7A02B', '#F0C36A', '#5B5BD6', '#14885F', '#B7C3D1'][i] })).filter(p => p.v);
  return head('Painel', 'Sexta-feira, 18 de dezembro. Visão da operação de hoje.', `<button class="btn pri" data-a="newOS">${ic('plus')}Nova OS</button>`) + `
  <div class="kpis"><div class="kpi a"><span>OS em aberto</span><b>${abertas.length}</b><small>${D.os.filter(o => o.ag === TODAY && isOpen(o)).length} agendadas para hoje</small></div>
  <div class="kpi r"><span>OS atrasadas</span><b>${atras.length}</b><small>Prazo da agenda já passou</small></div>
  <div class="kpi w"><span>Chamados sem triagem</span><b>${D.chamados.length}</b><small>Vindos do portal e do WhatsApp</small></div>
  <div class="kpi g"><span>Receita prevista, dezembro</span><b>${brl(D.fluxo[5].r)}</b><small>Contratos e serviços avulsos</small></div>
  <div class="kpi r"><span>Inadimplência</span><b>${brl(venc)}</b><small>${D.receber.filter(r => r.st === 'Vencida').length} faturas vencidas</small></div>
  <div class="kpi w"><span>PMOC em risco</span><b>${pmocRisco}</b><small>de ${D.pmoc.length} unidades monitoradas</small></div></div>
  <div class="cols"><div class="card flush"><div class="ch"><h3>Operação de hoje</h3><span class="sp"></span><button class="btn sm" data-a="go" data-r="agenda">Abrir agenda</button></div><div class="cb list">${hoje.length ? hoje.map(o => `<div class="li click" data-a="os" data-id="${o.id}"><span class="mono" style="width:44px">${o.hora}</span><div class="t"><b>${esc(cli(o.cli).nome)} <span class="mut">· ${esc(unit(o.cli, o.un).nome)}</span></b><span class="sm mut">${esc(o.desc.slice(0, 96))}${o.desc.length > 96 ? '…' : ''}</span></div><span class="av" style="background:${tecn(o.tec).cor};width:28px;height:28px;font-size:11px" title="${esc(tecn(o.tec).nome)}">${tecn(o.tec).nome.split(' ').map(x => x[0]).join('')}</span>${pillSt(o.st)}</div>`).join('') : '<div class="empty">Nenhuma OS agendada para hoje.</div>'}</div></div>
  <div class="card flush"><div class="ch"><h3>Precisa de atenção</h3></div><div class="cb list">${al.slice(0, 7).map(([i, c, t, r]) => `<div class="li click" data-a="go" data-r="${r}"><span class="pill ${c}" style="padding:4px 6px">${ic(i)}</span><div class="t sm">${esc(t)}</div></div>`).join('')}</div></div></div>
  <div class="cols eq"><div class="card"><div class="ch"><h3>Receita e despesa</h3><span class="sp"></span><span class="sm mut">últimos 6 meses</span></div><div class="cb">${groupBars(D.fluxo, 'r', 'd')}</div></div>
  <div class="card"><div class="ch"><h3>OS por situação</h3></div><div class="cb row" style="gap:20px;flex-wrap:nowrap">${donut(stc, [D.os.length, 'ordens'])}<div class="list sp">${stc.map(p => `<div class="row sm" style="gap:8px;padding:3px 0"><i class="dot" style="background:${p.c}"></i><span>${p.l}</span><span class="sp"></span><b class="num">${p.v}</b></div>`).join('')}</div></div></div></div>`;
};

/* ---------------- chamados (triagem) ---------------- */
V.chamados = () => {
  const L = S.D.chamados;
  return head('Chamados', 'Pedidos que chegaram pelo portal, WhatsApp e telefone. O sistema lê o texto e sugere tipo, prioridade, equipe e prazo.') + (L.length ? L.map(c => {
    const k = classify(c.desc), cl = cli(c.cli), e = eqp(c.eq);
    return `<div class="card" style="margin-bottom:12px"><div class="cb"><div class="row" style="align-items:flex-start;gap:16px"><div class="sp" style="min-width:260px"><div class="row sm mut" style="gap:8px"><span class="mono">${c.id}</span><span class="tag">${esc(c.origem)}</span><span>${c.quando}</span></div><p style="font-size:15.5px;margin:6px 0">${esc(c.desc)}</p><div class="sm"><b>${esc(cl.nome)}</b> <span class="mut">· ${esc(unit(c.cli, c.un).nome)}${e.id ? ' · ' + e.id + ' ' + e.tipo : ' · equipamento não informado'}</span></div></div>
    <div class="sugg" style="min-width:270px;flex:0 1 330px"><b class="sm">Leitura automática</b><div class="row" style="gap:6px">${pillPr(k.prio)}<span class="pill p-acc">${k.tipo}</span>${k.tags.map(t => `<span class="tag">${esc(t)}</span>`).join('') || '<span class="tag">Sem palavra-chave reconhecida</span>'}</div><div class="sm">Equipe sugerida: <b>${k.equipe}</b><br>Prazo de atendimento: <b>${k.sla} h</b></div></div></div>
    <div class="row" style="margin-top:12px"><button class="btn pri" data-a="conv" data-id="${c.id}">${ic('wrench')}Converter em OS</button><button class="btn" data-a="callCh" data-id="${c.id}">${ic('phone')}Ligar para o cliente</button><button class="btn ghost" data-a="dropCh" data-id="${c.id}">Descartar</button></div></div></div>`;
  }).join('') : '<div class="card"><div class="empty">Tudo triado. Nenhum chamado novo.</div></div>');
};
ACTIONS.conv = el => {
  const c = S.D.chamados.find(x => x.id === el.dataset.id), k = classify(c.desc), id = osId();
  S.D.os.unshift({ id, cli: c.cli, un: c.un, eq: c.eq, tipo: k.tipo, prio: k.prio, st: 'Agendada', tec: tecByEquipe(k.equipe), ag: k.prio >= 2 ? TODAY : dIso(1), hora: '08:00', origem: c.origem, desc: c.desc, valor: 0, aberta: TODAY });
  S.D.chamados = S.D.chamados.filter(x => x !== c); toast(`${id} criada e despachada para ${tecn(tecByEquipe(k.equipe)).nome}. O cliente foi avisado.`); render(); openOSDrawer(id);
};
ACTIONS.dropCh = el => { S.D.chamados = S.D.chamados.filter(x => x.id !== el.dataset.id); render(); toast('Chamado descartado.'); };
ACTIONS.callCh = el => { const c = cli(S.D.chamados.find(x => x.id === el.dataset.id).cli); toast(`Ligar para ${c.contato}: ${c.tel}`); };

/* ---------------- ordens de serviço ---------------- */
const CHIPS = [['todas', 'Todas'], ['abertas', 'Abertas'], ['atrasadas', 'Atrasadas'], ['hoje', 'Hoje'], ['criticas', 'Alta e crítica'], ['fechadas', 'Encerradas']];
function osFiltered() {
  const c = S.f.chip || 'abertas', r = osSearch(S.D.os, S.q);
  let l = r.list.filter(o => ({ todas: 1, abertas: isOpen(o), atrasadas: isLate(o), hoje: o.ag === TODAY, criticas: o.prio >= 2 && isOpen(o), fechadas: !isOpen(o) }[c]));
  return { list: l.sort((a, b) => (isOpen(b) - isOpen(a)) || b.prio - a.prio || a.ag.localeCompare(b.ag)), notes: r.notes, toks: r.toks, tot: r.list.length };
}
function osRows() {
  const { list, notes, toks } = osFiltered(), view = S.f.view || 'lista';
  const note = (S.q ? `<div class="interp"><span>Busca interpretada:</span>${toks.map(t => `<span class="tag">${esc(t)}</span>`).join('')}${notes.map(n => `<span class="pill p-acc">${esc(n)}</span>`).join('')}<span class="sp"></span><span>${list.length} resultado(s)</span></div>` : '');
  if (view === 'quadro') {
    const cols = [['Aberta', ['Aberta']], ['Agendada', ['Agendada', 'Em deslocamento']], ['Em execução', ['Em execução']], ['Aguardando', ['Aguardando peça', 'Aguardando aprovação']], ['Concluída', ['Concluída', 'Faturada']]];
    return note + `<div class="row" style="align-items:flex-start;flex-wrap:nowrap;overflow:auto;padding:14px;gap:12px">${cols.map(([t, ss]) => { const it = list.filter(o => ss.includes(o.st)); return `<div style="min-width:230px;flex:1;background:#F3F6FA;border-radius:10px;padding:10px"><div class="row sm" style="margin-bottom:8px"><b>${t}</b><span class="sp"></span><span class="mut">${it.length}</span></div>${it.map(o => `<button class="card" style="width:100%;text-align:left;padding:10px;margin-bottom:8px;cursor:pointer" data-a="os" data-id="${o.id}"><div class="row sm"><span class="mono">${o.id.slice(-4)}</span><span class="sp"></span>${pillPr(o.prio)}</div><div style="font-weight:500;margin:4px 0">${hl(cli(o.cli).nome, toks)}</div><div class="sm mut">${hl(o.desc.slice(0, 70), toks)}…</div>${isLate(o) ? '<div class="pill p-bad" style="margin-top:6px">Atrasada</div>' : ''}</button>`).join('')}</div>`; }).join('')}</div>`;
  }
  return note + `<div class="scroll"><table class="tbl"><thead><tr><th>OS</th><th>Cliente e unidade</th><th>Equipamento</th><th>Tipo</th><th>Prioridade</th><th>Situação</th><th>Técnico</th><th>Agenda</th></tr></thead><tbody>${list.map(o => `<tr class="click" data-a="os" data-id="${o.id}"><td class="mono">${o.id}</td><td><b style="font-weight:500">${hl(cli(o.cli).nome, toks)}</b><div class="sm mut">${esc(unit(o.cli, o.un).nome)}</div></td><td>${hl(eqp(o.eq).tipo || '—', toks)}<div class="sm mut mono">${o.eq || ''}</div></td><td>${hl(o.tipo, toks)}</td><td>${pillPr(o.prio)}</td><td>${pillSt(o.st)}${isLate(o) ? ' <span class="pill p-bad">Atrasada</span>' : ''}</td><td>${esc(tecn(o.tec).nome)}</td><td class="num">${dbr(o.ag)} ${o.hora}</td></tr>`).join('') || '<tr><td colspan="8" class="empty">Nenhuma OS encontrada para este filtro.</td></tr>'}</tbody></table></div>`;
}
V.os = () => {
  const c = S.f.chip || 'abertas', view = S.f.view || 'lista';
  return head('Ordens de serviço', 'Busque por palavras: equipamento, sintoma, cliente, técnico ou situação.', `<div class="seg" style="min-width:170px"><button class="${view === 'lista' ? 'on' : ''}" data-a="view" data-v="lista">Lista</button><button class="${view === 'quadro' ? 'on' : ''}" data-a="view" data-v="quadro">Quadro</button></div><button class="btn pri" data-a="newOS">${ic('plus')}Nova OS</button>`) +
    `<div class="card flush"><div class="cb" style="padding:14px 16px;border-bottom:1px solid var(--line2)"><div class="row"><label class="field sp" style="min-width:240px"><span class="sm mut">Busca inteligente</span><input class="in" id="osq" data-in="osq" value="${esc(S.q)}" placeholder='Ex.: chiller hospital atrasada, vazamento gás, pingando, urgente' autocomplete="off"></label></div><div class="chips" style="margin-top:10px">${CHIPS.map(([k, l]) => `<button class="chip ${c === k ? 'on' : ''}" data-a="chip" data-v="${k}">${l}</button>`).join('')}</div></div><div id="oslist">${osRows()}</div></div>`;
};
ACTIONS.view = el => { S.f.view = el.dataset.v; render(); };
ACTIONS.chip = el => { S.f.chip = el.dataset.v; render(); };
INPUTS.osq = el => { S.q = el.value; $('#oslist').innerHTML = osRows(); };
ACTIONS.os = el => openOSDrawer(el.dataset.id);

const NEXT = { 'Aberta': 'Agendada', 'Agendada': 'Em deslocamento', 'Em deslocamento': 'Em execução', 'Em execução': 'Concluída', 'Aguardando peça': 'Em execução', 'Aguardando aprovação': 'Agendada', 'Concluída': 'Faturada' };
function tlOf(o) {
  const t = [[dbr(o.aberta) + ' 07:5' + o.id.slice(-1), `OS aberta via ${o.origem}`, 1]];
  const i = OS_ST.indexOf(o.st); if (i >= 1) t.push([dbr(o.aberta) + ' 09:10', `Triada e agendada para ${dbr(o.ag)} ${o.hora}, técnico ${tecn(o.tec).nome}`, 1]);
  if (i >= 2 || o.st === 'Aguardando peça') t.push([dbr(o.ag) + ' ' + o.hora, 'Técnico a caminho. Cliente avisado por mensagem.', 1]);
  if (i >= 3) t.push([dbr(o.ag) + ' ' + String(+o.hora.slice(0, 2)).padStart(2, '0') + ':25', 'Check-in no local e início da execução', 1]);
  if (o.st === 'Aguardando peça') t.push([dbr(o.ag) + ' 15:40', 'Peça solicitada ao estoque. Execução pausada.', 1]);
  if (o.st === 'Aguardando aprovação') t.push([dbr(o.ag) + ' 11:30', 'Orçamento enviado ao cliente para aprovação online.', 1]);
  if (i >= 6) t.push([dbr(o.ag) + ' 17:05', 'Serviço concluído. Relatório assinado pelo cliente.', 1]);
  if (i >= 7) t.push([dbr(o.ag) + ' 18:00', 'Fatura gerada e enviada ao cliente.', 1]);
  t[t.length - 1][2] = 2; return t;
}
function osPecas(o) { if (!o.pecas) o.pecas = o.st === 'Concluída' || o.st === 'Faturada' ? (o.tipo === 'Preventiva' ? [{ sku: 'FLT-G4', qtd: 2 }] : o.tipo === 'Corretiva' ? [{ sku: 'CAP-35', qtd: 1 }] : []) : []; return o.pecas; }
function osChk(o) { const l = S.D.checklists[o.tipo] || []; if (!o.chk) o.chk = l.map((_, i) => ['Concluída', 'Faturada'].includes(o.st) ? true : o.st === 'Em execução' ? i < 2 : false); return l; }
function openOSDrawer(id, tab) {
  const o = S.D.os.find(x => x.id === id); if (!o) return; S.f.os = id; S.f.otab = tab || S.f.otab || 'resumo';
  const e = eqp(o.eq), c = cli(o.cli), tg = osTags(o), t = S.f.otab, idx = OS_ST.indexOf(o.st), main = ['Aberta', 'Agendada', 'Em deslocamento', 'Em execução', 'Concluída', 'Faturada'];
  const pcs = osPecas(o), cl = osChk(o);
  let body = '';
  if (t === 'resumo') body = `<dl class="kv card" style="padding:16px;margin:0 0 14px"><dt>Cliente</dt><dd><b>${esc(c.nome)}</b></dd><dt>Unidade</dt><dd>${esc(unit(o.cli, o.un).nome)}</dd><dt>Equipamento</dt><dd>${e.id ? `${e.id} · ${e.tipo} ${e.marca} ${e.modelo} (${e.cap})` : 'Não informado'}</dd><dt>Tipo</dt><dd>${o.tipo} · origem ${esc(o.origem)}</dd><dt>Técnico</dt><dd><select class="in" style="max-width:240px;min-height:32px;padding:4px 8px" data-ch="reassign" data-id="${o.id}">${S.D.tecnicos.map(x => `<option value="${x.id}" ${x.id === o.tec ? 'selected' : ''}>${x.nome} · ${x.equipe}</option>`).join('')}</select></dd><dt>Agenda</dt><dd>${dbrFull(o.ag)} às ${o.hora} (${rel(o.ag)})</dd><dt>Prazo (SLA)</dt><dd>${SLA_H[o.prio]} h para atendimento</dd><dt>Valor</dt><dd>${o.valor ? brlc(o.valor) : 'Coberto pelo contrato'}</dd></dl>
    <div class="card" style="padding:16px;margin-bottom:14px"><b class="sm mut">Descrição do chamado</b><p style="margin:6px 0 10px">${esc(o.desc)}</p><div class="row" style="gap:6px"><span class="sm mut">Classificação automática:</span>${tg.map(x => `<span class="tag">${esc(x)}</span>`).join('') || '<span class="tag">Sem palavras-chave</span>'}</div></div><div class="info">O cliente enxerga esta OS no portal: situação, técnico, previsão e relatório final. Valores e custos internos não aparecem para ele.</div>`;
  if (t === 'checklist') body = `<div class="list" style="gap:8px;display:flex">${cl.map((x, i) => `<button class="chk ${o.chk[i] ? 'on' : ''}" data-a="chk" data-id="${o.id}" data-i="${i}"><span class="bx">${o.chk[i] ? ic('check') : ''}</span><span>${esc(x)}</span></button>`).join('')}</div><p class="sm mut" style="margin-top:12px">${o.chk.filter(Boolean).length} de ${cl.length} itens. O checklist segue o modelo do tipo de serviço e alimenta o laudo PMOC.</p>`;
  if (t === 'pecas') { const tot = sum(pcs, p => p.qtd * S.D.estoque.find(e => e.sku === p.sku).custo); body = `<div class="card flush"><table class="tbl"><thead><tr><th>Peça</th><th>Qtd</th><th>Custo</th></tr></thead><tbody>${pcs.map(p => { const s = S.D.estoque.find(e => e.sku === p.sku); return `<tr><td>${esc(s.nome)}</td><td class="num">${p.qtd} ${s.un}</td><td class="num">${brlc(p.qtd * s.custo)}</td></tr>`; }).join('') || '<tr><td colspan="3" class="empty">Nenhuma peça lançada.</td></tr>'}</tbody></table></div><div class="row" style="margin:12px 0"><select class="in" id="np-sku" style="flex:1">${S.D.estoque.map(s => `<option value="${s.sku}">${esc(s.nome)} (${s.qtd} ${s.un})</option>`).join('')}</select><input class="in" id="np-q" type="number" min="1" value="1" style="width:80px"><button class="btn" data-a="addPeca" data-id="${o.id}">${ic('plus')}Lançar</button></div><div class="row sm"><span>Custo de peças: <b>${brlc(tot)}</b></span><span class="sp"></span><span>Valor da OS: <b>${brlc(o.valor)}</b></span><span>Margem: <b>${o.valor ? Math.round((o.valor - tot) / o.valor * 100) + '%' : '—'}</b></span></div><p class="sm mut" style="margin-top:8px">Cada lançamento baixa o estoque automaticamente.</p>`; }
  if (t === 'hist') body = `<ul class="tl">${tlOf(o).map(([d, x, n]) => `<li class="${n === 2 ? 'now' : ''}"><b style="font-weight:500">${esc(x)}</b><small>${d}</small></li>`).join('')}</ul>`;
  openDrawer(`<aside class="drawer" role="dialog" aria-label="Ordem de serviço ${o.id}"><header><div class="sp"><div class="row sm" style="gap:8px"><span class="mono">${o.id}</span>${pillSt(o.st)}${pillPr(o.prio)}${isLate(o) ? '<span class="pill p-bad">Atrasada</span>' : ''}</div><h2 style="font:600 26px/1.1 var(--disp);text-transform:uppercase;margin-top:6px">${esc(c.nome)}</h2><div class="steps" aria-hidden="true">${main.map((s, i) => { const k = main.indexOf(['Aguardando peça', 'Aguardando aprovação'].includes(o.st) ? 'Em execução' : o.st); return `<i class="${i < k ? 'd' : i === k ? 'c' : ''}"></i>`; }).join('')}</div></div><button class="btn ghost sm" data-a="closeDrawer" aria-label="Fechar">${ic('x')}</button></header>
  <div class="body">${tabsBar([['resumo', 'Resumo'], ['checklist', 'Checklist'], ['pecas', 'Peças e custos'], ['hist', 'Histórico']], t, 'otab').replace(/data-a="tab"/g, 'data-a="otab" data-id="' + o.id + '"')}${body}</div>
  <footer>${NEXT[o.st] ? `<button class="btn pri" data-a="adv" data-id="${o.id}">${ic('chev')}Avançar para ${NEXT[o.st].toLowerCase()}</button>` : ''}<button class="btn" data-a="relOS" data-id="${o.id}">${ic('file')}Relatório da OS</button><button class="btn" data-a="wppOS" data-id="${o.id}">${ic('send')}Avisar cliente</button></footer></aside>`);
}
ACTIONS.otab = el => { S.f.otab = el.dataset.v; openOSDrawer(el.dataset.id, el.dataset.v); };
ACTIONS.chk = el => { const o = S.D.os.find(x => x.id === el.dataset.id); o.chk[+el.dataset.i] = !o.chk[+el.dataset.i]; openOSDrawer(o.id); };
INPUTS.reassign = el => { S.D.os.find(x => x.id === el.dataset.id).tec = el.value; toast('Técnico reatribuído. Ele recebe a OS no app.'); render(); openOSDrawer(el.dataset.id); };
ACTIONS.addPeca = el => {
  const o = S.D.os.find(x => x.id === el.dataset.id), sku = $('#np-sku').value, q = Math.max(1, +$('#np-q').value || 1), s = S.D.estoque.find(x => x.sku === sku);
  if (q > s.qtd) { toast(`Estoque insuficiente: restam ${s.qtd} ${s.un}.`); return; }
  s.qtd -= q; const p = osPecas(o).find(x => x.sku === sku); p ? p.qtd += q : o.pecas.push({ sku, qtd: q }); toast('Peça lançada e estoque atualizado.'); openOSDrawer(o.id);
};
ACTIONS.adv = el => {
  const o = S.D.os.find(x => x.id === el.dataset.id), n = NEXT[o.st]; o.st = n;
  if (n === 'Faturada') { S.D.receber.unshift({ id: 'FAT-' + (2613 + S.D.receber.length), cli: o.cli, desc: `${o.id} ${o.tipo}`, valor: o.valor || 0, venc: dIso(15), st: 'A vencer', forma: 'Boleto', nf: 'Pendente' }); toast('Fatura gerada no financeiro.'); } else toast(`${o.id}: ${n}. O cliente vê a atualização no portal.`);
  render(); openOSDrawer(o.id);
};
ACTIONS.relOS = el => { const o = S.D.os.find(x => x.id === el.dataset.id); openModal(modalBox('Relatório de serviço', relatorioHtml(o), `<button class="btn" data-a="closeModal">Fechar</button><button class="btn pri" data-a="toastPdf">${ic('down')}Gerar PDF</button>`, true)); };
ACTIONS.toastPdf = () => toast('No sistema real, o PDF é gerado com a marca da empresa e enviado ao cliente.');
ACTIONS.wppOS = el => { const o = S.D.os.find(x => x.id === el.dataset.id), c = cli(o.cli); const m = `Olá, ${c.contato}. Aqui é a Mecânica do Ar. Sua OS ${o.id} está: ${o.st}. Técnico: ${tecn(o.tec).nome}. Acompanhe no portal.`; openModal(modalBox('Avisar cliente', `<p class="mut sm">Mensagem pronta para ${esc(c.contato)}, ${esc(c.tel)}</p><textarea class="in" id="wm" rows="4">${esc(m)}</textarea>`, `<button class="btn" data-a="copyWm">${ic('copy')}Copiar</button><a class="btn pri" target="_blank" rel="noopener" href="https://wa.me/55${c.tel.replace(/\D/g, '')}?text=${encodeURIComponent(m)}">${ic('send')}Abrir no WhatsApp</a>`)); };
ACTIONS.copyWm = () => copyText($('#wm').value);
function relatorioHtml(o) {
  const c = cli(o.cli), e = eqp(o.eq), cl = S.D.checklists[o.tipo] || []; osChk(o);
  return `<div style="border:1px solid var(--line);border-radius:8px;padding:20px;background:#fff"><div class="row" style="border-bottom:2px solid var(--navy);padding-bottom:10px;margin-bottom:12px">${logoImg(38)}<div><div class="xs mut">${S.D.empresa.razao} · CNPJ ${S.D.empresa.cnpj}</div></div><span class="sp"></span><div class="mono">${o.id}</div></div>
  <div class="grid2 sm"><div><span class="mut">Cliente</span><br><b>${esc(c.nome)}</b><br>${esc(unit(o.cli, o.un).nome)}</div><div><span class="mut">Equipamento</span><br><b>${e.id ? e.id + ' · ' + e.tipo : '—'}</b><br>${e.id ? e.marca + ' ' + e.modelo + ' · ' + e.cap : ''}</div><div><span class="mut">Serviço</span><br><b>${o.tipo}</b> · ${dbrFull(o.ag)}</div><div><span class="mut">Técnico</span><br><b>${esc(tecn(o.tec).nome)}</b></div></div>
  <h4 style="margin:14px 0 6px;font:600 15px var(--disp);letter-spacing:.06em;text-transform:uppercase">Atividades</h4><ul class="sm" style="margin:0;padding-left:18px">${cl.map((x, i) => `<li>${esc(x)} ${o.chk[i] ? '<b style="color:var(--ok)">(feito)</b>' : '<span class="mut">(pendente)</span>'}</li>`).join('')}</ul>
  <h4 style="margin:14px 0 6px;font:600 15px var(--disp);letter-spacing:.06em;text-transform:uppercase">Ocorrência relatada</h4><p class="sm" style="margin:0">${esc(o.desc)}</p><div class="row" style="margin-top:22px;gap:40px"><div class="sm" style="flex:1;border-top:1px solid var(--ink);padding-top:4px">Técnico responsável</div><div class="sm" style="flex:1;border-top:1px solid var(--ink);padding-top:4px">Cliente</div></div></div>`;
}

/* nova OS */
const optCli = () => S.D.clientes.map(c => `<option value="${c.id}">${esc(c.nome)}</option>`).join('');
function newOSModal(pre = {}) {
  const cid = pre.cli || S.D.clientes[0].id;
  openModal(modalBox('Nova ordem de serviço', `<form data-sub="saveOS" id="nosf" style="display:contents">
  <div class="grid2"><label class="field"><span>Cliente</span><select class="in" id="nos-cli" data-ch="nosCli">${optCli()}</select></label><label class="field"><span>Unidade</span><select class="in" id="nos-un"></select></label></div>
  <label class="field"><span>Equipamento</span><select class="in" id="nos-eq"></select></label>
  <label class="field"><span>O que está acontecendo</span><textarea class="in" id="nos-desc" data-in="nosDesc" placeholder="Descreva como o cliente falaria. Ex.: câmara fria subiu de temperatura, risco de perder produto"></textarea></label>
  <div class="sugg" id="nos-sug"><b class="sm">Leitura automática</b><span class="sm mut">Escreva a descrição e o sistema sugere tipo, prioridade, técnico e prazo.</span></div>
  <div class="grid3"><label class="field"><span>Tipo</span><select class="in" id="nos-tipo">${['Corretiva', 'Preventiva', 'Emergência', 'Instalação', 'Orçamento'].map(t => `<option>${t}</option>`).join('')}</select></label><label class="field"><span>Prioridade</span><select class="in" id="nos-prio">${PRIO.map((p, i) => `<option value="${i}" ${i === 1 ? 'selected' : ''}>${p}</option>`).join('')}</select></label><label class="field"><span>Técnico</span><select class="in" id="nos-tec">${S.D.tecnicos.map(t => `<option value="${t.id}">${t.nome}</option>`).join('')}</select></label></div>
  <div class="grid2"><label class="field"><span>Data</span><input class="in" id="nos-ag" type="date" value="${dIso(1)}"></label><label class="field"><span>Hora</span><input class="in" id="nos-h" type="time" value="08:00"></label></div></form>`, `<button class="btn" data-a="closeModal">Cancelar</button><button class="btn pri" data-a="saveOS">${ic('check')}Criar OS</button>`, true));
  $('#nos-cli').value = cid; INPUTS.nosCli($('#nos-cli')); if (pre.desc) { $('#nos-desc').value = pre.desc; INPUTS.nosDesc($('#nos-desc')); }
}
INPUTS.nosCli = el => { const c = cli(el.value); $('#nos-un').innerHTML = c.unidades.map(u => `<option value="${u.id}">${esc(u.nome)}</option>`).join(''); $('#nos-eq').innerHTML = '<option value="">Não informado</option>' + S.D.equipamentos.filter(e => e.cli === el.value).map(e => `<option value="${e.id}">${e.id} · ${e.tipo} · ${esc(e.local)}</option>`).join(''); };
INPUTS.nosDesc = el => {
  const k = classify(el.value); if (!el.value.trim()) return;
  $('#nos-tipo').value = k.tipo; $('#nos-prio').value = k.prio; $('#nos-tec').value = tecByEquipe(k.equipe); $('#nos-ag').value = k.prio >= 2 ? TODAY : dIso(1);
  $('#nos-sug').innerHTML = `<b class="sm">Leitura automática</b><div class="row" style="gap:6px">${pillPr(k.prio)}<span class="pill p-acc">${k.tipo}</span>${k.tags.map(t => `<span class="tag">${esc(t)}</span>`).join('') || '<span class="tag">Nenhuma palavra-chave reconhecida</span>'}</div><span class="sm">Equipe sugerida: <b>${k.equipe}</b> · atendimento em até <b>${k.sla} h</b>. Os campos abaixo já foram preenchidos e podem ser alterados.</span>`;
};
ACTIONS.newOS = () => newOSModal();
ACTIONS.saveOS = () => {
  const desc = $('#nos-desc').value.trim(); if (!desc) { toast('Descreva o problema ou o serviço antes de criar a OS.'); $('#nos-desc').focus(); return; }
  const id = osId(); S.D.os.unshift({ id, cli: $('#nos-cli').value, un: $('#nos-un').value, eq: $('#nos-eq').value, tipo: $('#nos-tipo').value, prio: +$('#nos-prio').value, st: 'Agendada', tec: $('#nos-tec').value, ag: $('#nos-ag').value || dIso(1), hora: $('#nos-h').value || '08:00', origem: 'Painel', desc, valor: 0, aberta: TODAY });
  closeModal(); toast(id + ' criada.'); if (S.route === 'os') S.f.chip = 'abertas'; render(); openOSDrawer(id);
};

/* ---------------- agenda e despacho ---------------- */
V.agenda = () => {
  const off = S.f.day || 0, day = dIso(off), hrs = Array.from({ length: 11 }, (_, i) => String(7 + i).padStart(2, '0') + ':00'), T = S.D.tecnicos;
  const unsched = S.D.os.filter(o => o.st === 'Aberta');
  return head('Agenda e despacho', 'Despache com um clique e o técnico recebe a OS no app.', `<button class="btn" data-a="day" data-d="-1">${ic('chev').replace('<path', '<path transform="rotate(180 12 12)"')}</button><b style="min-width:150px;text-align:center">${rel(day)}, ${dbrFull(day)}</b><button class="btn" data-a="day" data-d="1">${ic('chev')}</button>`) +
    `<div class="agenda" style="grid-template-columns:64px repeat(${T.length},minmax(150px,1fr));overflow-x:auto"><div class="h"></div>${T.map(t => `<div class="h" style="border-left:1px solid var(--line)"><i class="dot" style="background:${t.cor};display:inline-block;margin-right:6px"></i>${t.nome}<div style="text-transform:none;letter-spacing:0;font-weight:400">${t.equipe}</div></div>`).join('')}
    ${hrs.map(h => `<div class="t">${h}</div>${T.map(t => `<div class="c">${S.D.os.filter(o => o.tec === t.id && o.ag === day && o.hora.slice(0, 2) === h.slice(0, 2)).map(o => `<button class="ev ${isLate(o) ? 'bad' : o.prio >= 3 ? 'bad' : o.st === 'Concluída' ? 'ok' : o.prio === 2 ? 'warn' : ''}" data-a="os" data-id="${o.id}"><b>${o.hora}</b> ${esc(cli(o.cli).nome)}<br><span style="opacity:.8">${esc(o.tipo)} · ${esc(eqp(o.eq).tipo || '')}</span></button>`).join('')}</div>`).join('')}`).join('')}</div>
    ${unsched.length ? `<div class="card flush" style="margin-top:16px"><div class="ch"><h3>Aguardando despacho</h3></div><div class="cb list">${unsched.map(o => { const k = classify(o.desc); return `<div class="li"><div class="t"><b>${esc(cli(o.cli).nome)} <span class="mut">· ${esc(o.tipo)}</span></b><span class="sm mut">${esc(o.desc.slice(0, 100))}</span></div><span class="sm">Sugestão: <b>${tecn(tecByEquipe(k.equipe)).nome}</b></span><button class="btn pri sm" data-a="dispatch" data-id="${o.id}">Despachar</button></div>`; }).join('')}</div></div>` : ''}`;
};
ACTIONS.day = el => { S.f.day = (S.f.day || 0) + +el.dataset.d; render(); };
ACTIONS.dispatch = el => { const o = S.D.os.find(x => x.id === el.dataset.id), k = classify(o.desc); o.tec = tecByEquipe(k.equipe); o.ag = dIso(S.f.day || 0); o.st = 'Agendada'; toast(`${o.id} despachada para ${tecn(o.tec).nome}.`); render(); };

/* ---------------- clientes ---------------- */
V.clientes = () => {
  const q = norm(S.q), L = S.D.clientes.filter(c => !q || norm(c.nome + c.seg + c.cidade + c.contato + c.plano).includes(q));
  return head('Clientes', 'Cadastro com unidades, contatos, contrato e histórico completo.', `<button class="btn pri" data-a="newCli">${ic('plus')}Novo cliente</button>`) +
    `<div class="card flush"><div class="cb" style="padding:12px 16px;border-bottom:1px solid var(--line2)"><input class="in" id="cq" data-in="cq" value="${esc(S.q)}" placeholder="Buscar por nome, segmento, cidade, contato ou plano" style="max-width:480px"></div><div id="clist">${cliRows(L)}</div></div>`;
};
const cliRows = L => `<div class="scroll"><table class="tbl"><thead><tr><th>Cliente</th><th>Segmento</th><th>Cidade</th><th>Contato</th><th>Plano</th><th>Mensalidade</th><th>Equip.</th></tr></thead><tbody>${L.map(c => `<tr class="click" data-a="cliOpen" data-id="${c.id}"><td><b style="font-weight:500">${esc(c.nome)}</b><div class="sm mut">${c.unidades.length} unidade(s)</div></td><td>${esc(c.seg)}</td><td>${esc(c.cidade)}</td><td>${esc(c.contato)}<div class="sm mut">${esc(c.tel)}</div></td><td><span class="pill ${c.plano === 'Avulso' ? '' : 'p-acc'}">${esc(c.plano)}</span></td><td class="num">${c.mensal ? brl(c.mensal) : '—'}</td><td class="num">${S.D.equipamentos.filter(e => e.cli === c.id).length}</td></tr>`).join('')}</tbody></table></div>`;
INPUTS.cq = el => { S.q = el.value; const q = norm(el.value); $('#clist').innerHTML = cliRows(S.D.clientes.filter(c => !q || norm(c.nome + c.seg + c.cidade + c.contato + c.plano).includes(q))); };
ACTIONS.cliOpen = el => {
  const c = cli(el.dataset.id), eqs = S.D.equipamentos.filter(e => e.cli === c.id), os = S.D.os.filter(o => o.cli === c.id), fin = S.D.receber.filter(r => r.cli === c.id), acc = S.D.usuarios.filter(u => u.cli === c.id);
  openDrawer(`<aside class="drawer" role="dialog" aria-label="${esc(c.nome)}"><header><div class="sp"><span class="pill p-acc">${esc(c.seg)}</span><h2 style="font:600 28px/1.1 var(--disp);text-transform:uppercase;margin-top:6px">${esc(c.nome)}</h2><div class="sm mut">${esc(c.doc)} · ${esc(c.cidade)}</div></div><button class="btn ghost sm" data-a="closeDrawer" aria-label="Fechar">${ic('x')}</button></header><div class="body">
  <div class="kpis" style="grid-template-columns:repeat(3,1fr)"><div class="kpi"><span>Equipamentos</span><b>${eqs.length}</b></div><div class="kpi"><span>OS abertas</span><b>${os.filter(isOpen).length}</b></div><div class="kpi ${fin.some(r => r.st === 'Vencida') ? 'r' : 'g'}"><span>Em atraso</span><b>${brl(sum(fin.filter(r => r.st === 'Vencida'), r => r.valor))}</b></div></div>
  <div class="card" style="padding:16px;margin-bottom:14px"><dl class="kv" style="margin:0"><dt>Contato</dt><dd>${esc(c.contato)}, ${esc(c.cargo)}</dd><dt>Telefone</dt><dd>${esc(c.tel)}</dd><dt>E-mail</dt><dd>${esc(c.email)}</dd><dt>Plano</dt><dd>${esc(c.plano)} ${c.mensal ? '· ' + brl(c.mensal) + '/mês' : ''}</dd><dt>Unidades</dt><dd>${c.unidades.map(u => `<div>${esc(u.nome)} <span class="mut">· ${esc(u.end)}</span></div>`).join('')}</dd></dl></div>
  <div class="card flush" style="margin-bottom:14px"><div class="ch"><h3>Acesso ao portal</h3><span class="sp"></span><button class="btn sm" data-a="newAcc" data-id="${c.id}">${ic('key')}Gerar acesso</button></div><div class="cb list">${acc.map(u => `<div class="li"><div class="t"><b>${esc(u.nome)}</b><span class="sm mut">${esc(u.email)} · último acesso ${esc(u.ult)}</span></div><span class="pill p-ok">Ativo</span></div>`).join('') || '<div class="empty">Este cliente ainda não tem acesso ao portal.</div>'}</div></div>
  <div class="card flush"><div class="ch"><h3>Últimas OS</h3></div><div class="cb list">${os.slice(0, 5).map(o => `<div class="li click" data-a="os" data-id="${o.id}"><span class="mono">${o.id.slice(-4)}</span><div class="t sm">${esc(o.desc.slice(0, 70))}…</div>${pillSt(o.st)}</div>`).join('') || '<div class="empty">Sem OS.</div>'}</div></div></div></aside>`);
};
ACTIONS.newCli = () => openModal(modalBox('Novo cliente', `<div class="grid2"><label class="field"><span>Razão social ou nome</span><input class="in" id="nc-nome"></label><label class="field"><span>CNPJ ou CPF</span><input class="in" id="nc-doc" placeholder="00.000.000/0000-00"></label></div><div class="grid2"><label class="field"><span>Segmento</span><select class="in" id="nc-seg">${['Industrial', 'Hospitalar', 'Varejo', 'Educação', 'Saúde', 'Condomínio comercial', 'Agro', 'Residencial'].map(s => `<option>${s}</option>`).join('')}</select></label><label class="field"><span>Cidade</span><input class="in" id="nc-cid" value="Pelotas"></label></div><div class="grid2"><label class="field"><span>Contato</span><input class="in" id="nc-cont"></label><label class="field"><span>Telefone</span><input class="in" id="nc-tel" placeholder="(53) 9...."></label></div><label class="field"><span>E-mail</span><input class="in" id="nc-mail" type="email"></label>`, `<button class="btn" data-a="closeModal">Cancelar</button><button class="btn pri" data-a="saveCli">Cadastrar</button>`, true));
ACTIONS.saveCli = () => { const n = $('#nc-nome').value.trim(); if (!n) { toast('Informe o nome do cliente.'); return; } const id = 'C' + String(S.D.clientes.length + 1).padStart(2, '0'); S.D.clientes.push({ id, nome: n, doc: $('#nc-doc').value || '—', seg: $('#nc-seg').value, cidade: $('#nc-cid').value, contato: $('#nc-cont').value || '—', cargo: '', tel: $('#nc-tel').value || '—', email: $('#nc-mail').value || '—', plano: 'Avulso', mensal: 0, unidades: [{ id: 'U' + (90 + S.D.clientes.length), nome: 'Unidade principal', end: $('#nc-cid').value }] }); closeModal(); toast('Cliente cadastrado.'); render(); };

/* ---------------- equipamentos ---------------- */
V.equipamentos = () => {
  const q = norm(S.q), L = S.D.equipamentos.filter(e => !q || norm([e.id, e.tipo, e.marca, e.modelo, e.local, cli(e.cli).nome, e.st].join(' ')).includes(q));
  return head('Equipamentos', 'Cada ativo tem TAG, histórico completo e um QR code colado no equipamento. Quem escaneia abre o chamado já identificado.') +
    `<div class="card flush"><div class="cb" style="padding:12px 16px;border-bottom:1px solid var(--line2)"><input class="in" data-in="eqq" value="${esc(S.q)}" placeholder="Buscar por TAG, tipo, marca, cliente ou situação" style="max-width:480px"></div><div id="eqlist">${eqRows(L)}</div></div>`;
};
const eqRows = L => `<div class="scroll"><table class="tbl"><thead><tr><th>TAG</th><th>Equipamento</th><th>Cliente e local</th><th>Capacidade</th><th>Próxima preventiva</th><th>Situação</th><th></th></tr></thead><tbody>${L.map(e => `<tr><td class="mono">${e.id}</td><td><b style="font-weight:500">${esc(e.tipo)}</b><div class="sm mut">${esc(e.marca)} ${esc(e.modelo)}</div></td><td>${esc(cli(e.cli).nome)}<div class="sm mut">${esc(unit(e.cli, e.un).nome)} · ${esc(e.local)}</div></td><td>${esc(e.cap)}</td><td class="num">${dbr(e.prox)} <span class="${diff(e.prox) < 0 ? 'pill p-bad' : 'mut sm'}">${rel(e.prox)}</span></td><td><span class="pill ${e.st === 'OK' ? 'p-ok' : e.st === 'Atenção' ? 'p-warn' : 'p-bad'}">${e.st}</span></td><td><button class="btn sm" data-a="eqOpen" data-id="${e.id}">${ic('qr')}Ficha e QR</button></td></tr>`).join('')}</tbody></table></div>`;
INPUTS.eqq = el => { S.q = el.value; const q = norm(el.value); $('#eqlist').innerHTML = eqRows(S.D.equipamentos.filter(e => !q || norm([e.id, e.tipo, e.marca, e.modelo, e.local, cli(e.cli).nome, e.st].join(' ')).includes(q))); };
ACTIONS.eqOpen = el => {
  const e = eqp(el.dataset.id), os = S.D.os.filter(o => o.eq === e.id);
  openModal(modalBox(e.id + ' · ' + e.tipo, `<div class="row" style="align-items:flex-start;gap:18px"><div class="qrbox" style="width:132px;height:132px">${qrSvg(e.id, 118)}</div><div class="sp"><dl class="kv" style="grid-template-columns:100px 1fr"><dt>Cliente</dt><dd>${esc(cli(e.cli).nome)}</dd><dt>Local</dt><dd>${esc(unit(e.cli, e.un).nome)} · ${esc(e.local)}</dd><dt>Modelo</dt><dd>${esc(e.marca)} ${esc(e.modelo)}, ${esc(e.cap)}</dd><dt>Última</dt><dd>${dbrFull(e.ult)}</dd><dt>Próxima</dt><dd>${dbrFull(e.prox)}</dd><dt>Link do QR</dt><dd class="mono">mecanicadoar.com/c/${e.id}</dd></dl></div></div><div class="note">QR ilustrativo. O QR real aponta para a ficha pública do equipamento e abre o formulário de chamado com cliente, unidade e TAG preenchidos.</div><b>Histórico</b><div class="list">${os.map(o => `<div class="li click" data-a="os" data-id="${o.id}"><span class="mono">${o.id.slice(-4)}</span><div class="t sm">${esc(o.tipo)} · ${esc(o.desc.slice(0, 60))}…</div>${pillSt(o.st)}</div>`).join('') || '<div class="empty">Sem serviços registrados.</div>'}</div>`, `<button class="btn" data-a="closeModal">Fechar</button><button class="btn pri" data-a="toastPdf">${ic('down')}Etiqueta para impressão</button>`, true));
};

/* ---------------- contratos ---------------- */
V.contratos = () => {
  const L = S.D.contratos, mrr = sum(L, c => c.mensal);
  return head('Contratos', 'Receita recorrente, vigência, reajuste e nível de atendimento por cliente.') + `<div class="kpis"><div class="kpi a"><span>Receita recorrente mensal</span><b>${brl(mrr)}</b><small>${L.length} contratos ativos</small></div><div class="kpi w"><span>Reajustes em 30 dias</span><b>${L.filter(c => diff(c.proxReaj) <= 30).length}</b><small>Aplicar índice e avisar o cliente</small></div><div class="kpi w"><span>Vencem em 60 dias</span><b>${L.filter(c => diff(c.fim) <= 60).length}</b><small>Renovação comercial</small></div></div>
  <div class="card flush scroll"><table class="tbl"><thead><tr><th>Contrato</th><th>Cliente</th><th>Plano</th><th>Mensal</th><th>Vigência</th><th>Reajuste</th><th>SLA</th></tr></thead><tbody>${L.map(c => `<tr><td class="mono">${c.id}</td><td>${esc(cli(c.cli).nome)}</td><td><span class="pill p-acc">${esc(c.plano)}</span></td><td class="num">${brl(c.mensal)}</td><td class="num">${dbrFull(c.fim)} ${diff(c.fim) <= 60 ? `<span class="pill p-warn">${rel(c.fim)}</span>` : ''}</td><td>${c.reaj} · ${rel(c.proxReaj)}</td><td>${c.sla}</td></tr>`).join('')}</tbody></table></div>`;
};

/* ---------------- PMOC ---------------- */
V.pmoc = () => {
  const t = S.f.pm || 'geral', P = S.D.pmoc, avg = Math.round(sum(P, p => p.conf) / P.length);
  let b = '';
  if (t === 'geral') b = `<div class="kpis"><div class="kpi ${avg >= 90 ? 'g' : 'w'}"><span>Conformidade média</span><b>${avg}%</b><small>Rotinas feitas no prazo</small></div><div class="kpi r"><span>ART vencida ou a vencer</span><b>${P.filter(p => diff(p.artVal) <= 30).length}</b><small>Em 30 dias</small></div><div class="kpi w"><span>Qualidade do ar atrasada</span><b>${P.filter(p => diff(p.qai) < 0).length}</b><small>Análise periódica pendente</small></div><div class="kpi"><span>Pendências abertas</span><b>${sum(P, p => p.pend)}</b><small>Itens de rotina atrasados</small></div></div>
  <div class="card flush scroll"><table class="tbl"><thead><tr><th>Cliente e unidade</th><th>Rotina</th><th style="width:170px">Conformidade</th><th>ART</th><th>Qualidade do ar</th><th>Pend.</th><th></th></tr></thead><tbody>${P.slice().sort((a, b) => a.conf - b.conf).map(p => `<tr><td><b style="font-weight:500">${esc(cli(p.cli).nome)}</b><div class="sm mut">${esc(unit(p.cli, p.un).nome)}</div></td><td>${p.rot}</td><td><div class="row" style="gap:8px;flex-wrap:nowrap"><div class="sp">${gauge(p.conf)}</div><b class="num sm">${p.conf}%</b></div></td><td><span class="pill ${diff(p.artVal) < 0 ? 'p-bad' : diff(p.artVal) <= 30 ? 'p-warn' : 'p-ok'}">${diff(p.artVal) < 0 ? 'Vencida' : 'até ' + dbr(p.artVal)}</span></td><td><span class="pill ${diff(p.qai) < 0 ? 'p-bad' : diff(p.qai) <= 30 ? 'p-warn' : 'p-ok'}">${diff(p.qai) < 0 ? 'Atrasada' : dbr(p.qai)}</span></td><td class="num">${p.pend}</td><td><button class="btn sm" data-a="laudo" data-c="${p.cli}" data-u="${p.un}">${ic('file')}Laudo</button></td></tr>`).join('')}</tbody></table></div>`;
  if (t === 'cal') { const M = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'], rows = [['Limpeza ou troca de filtros', 'Mensal', i => 'm'], ['Inspeção de serpentina, dreno e bandeja', 'Trimestral', i => (i + 1) % 3 === 0 ? 't3' : ''], ['Teste de controles e pressostatos', 'Semestral', i => (i + 1) % 6 === 0 ? 't3' : ''], ['Análise da qualidade do ar', 'Semestral', i => (i + 1) % 6 === 0 ? 't3' : ''], ['Laudo e renovação da ART', 'Anual', i => i === 11 ? 'a' : '']];
    b = `<div class="info" style="margin-bottom:12px">As OS preventivas nascem sozinhas a partir deste calendário. Cada equipamento herda a rotina do seu tipo e do contrato do cliente.</div><div class="mgrid"><div class="hd lab">Rotina</div>${M.map(m => `<div class="hd">${m}</div>`).join('')}${rows.map(([n, f, fn]) => `<div class="lab"><b style="font-weight:500">${n}</b><br><span class="xs mut">${f}</span></div>` + M.map((m, i) => { const c = fn(i); return `<div class="${c}">${c ? (c === 'm' ? '●' : c === 'a' ? '▲' : '◆') : ''}</div>`; }).join('')).join('')}</div><p class="sm mut" style="margin-top:8px">● mensal · ◆ trimestral ou semestral · ▲ anual. Frequências são um modelo inicial e devem ser ajustadas pelo engenheiro responsável conforme o ambiente.</p>`; }
  if (t === 'docs') b = `<div class="card flush"><div class="cb list">${P.map(p => `<div class="li"><div class="t"><b>${esc(cli(p.cli).nome)} · ${esc(unit(p.cli, p.un).nome)}</b><span class="sm mut">${p.art} · último laudo ${dbrFull(p.laudo)}</span></div><button class="btn sm" data-a="laudo" data-c="${p.cli}" data-u="${p.un}">${ic('eye')}Ver laudo</button></div>`).join('')}</div></div>`;
  return head('PMOC e laudos', 'Plano de manutenção, operação e controle por unidade, com rotinas automáticas e documentos prontos.') + tabsBar([['geral', 'Conformidade'], ['cal', 'Calendário de rotinas'], ['docs', 'Laudos e ART']], t, 'pm') + b;
};
ACTIONS.laudo = el => {
  const c = cli(el.dataset.c), u = unit(el.dataset.c, el.dataset.u), p = S.D.pmoc.find(x => x.cli === c.id && x.un === u.id), eqs = S.D.equipamentos.filter(e => e.cli === c.id && e.un === u.id);
  openModal(modalBox('Laudo PMOC', `<div style="border:1px solid var(--line);border-radius:8px;padding:22px;background:#fff"><div class="row" style="border-bottom:2px solid var(--navy);padding-bottom:10px;margin-bottom:14px">${logoImg(38)}<div><b style="font:600 20px var(--disp);text-transform:uppercase;letter-spacing:.05em">Plano de Manutenção, Operação e Controle</b><div class="xs mut">Mecânica do Ar · ${S.D.empresa.crea} · ${S.D.empresa.cnpj}</div></div></div>
  <div class="grid2 sm"><div><span class="mut">Edifício ou unidade</span><br><b>${esc(c.nome)} · ${esc(u.nome)}</b></div><div><span class="mut">Documento técnico</span><br><b>${p ? p.art : 'ART a emitir'}</b></div><div><span class="mut">Rotina</span><br><b>${p ? p.rot : '—'}</b></div><div><span class="mut">Emissão</span><br><b>${dbrFull(TODAY)}</b></div></div>
  <h4 style="margin:14px 0 6px;font:600 15px var(--disp);letter-spacing:.06em;text-transform:uppercase">Equipamentos cobertos (${eqs.length})</h4><table class="tbl sm"><tbody>${eqs.map(e => `<tr><td class="mono">${e.id}</td><td>${esc(e.tipo)} ${esc(e.marca)}</td><td>${esc(e.cap)}</td><td>última: ${dbr(e.ult)}</td></tr>`).join('') || '<tr><td>Nenhum equipamento cadastrado.</td></tr>'}</tbody></table>
  <h4 style="margin:14px 0 6px;font:600 15px var(--disp);letter-spacing:.06em;text-transform:uppercase">Execução no período</h4><p class="sm" style="margin:0">Conformidade das rotinas: <b>${p ? p.conf : '—'}%</b>. Pendências abertas: <b>${p ? p.pend : '—'}</b>. As atividades, medições e fotos vêm das OS preventivas concluídas, sem digitação duplicada.</p>
  <div class="note" style="margin-top:14px">Modelo de demonstração. O texto técnico, os parâmetros de qualidade do ar e as referências normativas devem ser definidos e assinados pelo engenheiro responsável da Mecânica do Ar antes do uso.</div><div class="row" style="margin-top:24px"><div class="sm" style="flex:1;border-top:1px solid var(--ink);padding-top:4px">Responsável técnico, CREA-RS</div></div></div>`, `<button class="btn" data-a="closeModal">Fechar</button><button class="btn pri" data-a="toastPdf">${ic('down')}Gerar PDF</button>`, true));
};

/* ---------------- orçamentos ---------------- */
V.orcamentos = () => {
  const cols = ['Rascunho', 'Enviado', 'Aprovado', 'Recusado'], L = S.D.orcamentos;
  return head('Orçamentos', 'O cliente aprova online no portal. A aprovação já gera a OS.', `<button class="btn pri" data-a="newOrc">${ic('plus')}Novo orçamento</button>`) + `<div class="row" style="align-items:flex-start;gap:14px;flex-wrap:nowrap;overflow:auto">${cols.map(s => { const it = L.filter(o => o.st === s); return `<div style="flex:1;min-width:250px"><div class="row sm" style="margin-bottom:8px"><b>${s}</b><span class="sp"></span><span class="mut num">${brl(sum(it, o => o.valor))}</span></div>${it.map(o => `<div class="card" style="padding:12px;margin-bottom:10px"><div class="row sm mut"><span class="mono">${o.id}</span><span class="sp"></span><span>validade ${dbr(o.val)}</span></div><div style="font-weight:500;margin:4px 0">${esc(cli(o.cli).nome)}</div><div class="sm mut">${esc(o.titulo)}</div><div class="row" style="margin-top:8px"><b class="num">${brl(o.valor)}</b><span class="sp"></span>${s === 'Enviado' ? `<button class="btn sm" data-a="orcOk" data-id="${o.id}">Marcar aprovado</button>` : s === 'Rascunho' ? `<button class="btn sm" data-a="orcSend" data-id="${o.id}">Enviar</button>` : ''}</div></div>`).join('')}</div>`; }).join('')}</div>`;
};
ACTIONS.orcOk = el => { S.D.orcamentos.find(o => o.id === el.dataset.id).st = 'Aprovado'; toast('Aprovado. A OS de execução foi criada.'); render(); };
ACTIONS.orcSend = el => { S.D.orcamentos.find(o => o.id === el.dataset.id).st = 'Enviado'; toast('Orçamento enviado ao portal do cliente e por WhatsApp.'); render(); };
ACTIONS.newOrc = () => openModal(modalBox('Novo orçamento', `<label class="field"><span>Cliente</span><select class="in" id="no-cli">${optCli()}</select></label><label class="field"><span>Descrição do serviço</span><input class="in" id="no-t"></label><label class="field"><span>Valor (R$)</span><input class="in" id="no-v" type="number" min="0"></label>`, `<button class="btn" data-a="closeModal">Cancelar</button><button class="btn pri" data-a="saveOrc">Criar rascunho</button>`));
ACTIONS.saveOrc = () => { const t = $('#no-t').value.trim(); if (!t) { toast('Descreva o serviço.'); return; } S.D.orcamentos.unshift({ id: nextId('ORC-', S.D.orcamentos, 4), cli: $('#no-cli').value, titulo: t, valor: +$('#no-v').value || 0, st: 'Rascunho', val: dIso(15), os: '' }); closeModal(); render(); };

/* ---------------- financeiro ---------------- */
V.financeiro = () => {
  const t = S.f.fn || 'resumo', D = S.D, R = D.receber, P = D.pagar, aRec = sum(R.filter(r => r.st !== 'Paga'), r => r.valor), venc = sum(R.filter(r => r.st === 'Vencida'), r => r.valor), aPag = sum(P.filter(r => r.st !== 'Paga'), r => r.valor), rec = sum(R.filter(r => r.st === 'Paga'), r => r.valor);
  let b = '';
  if (t === 'resumo') b = `<div class="kpis"><div class="kpi a"><span>A receber</span><b>${brl(aRec)}</b><small>${R.filter(r => r.st !== 'Paga').length} faturas em aberto</small></div><div class="kpi r"><span>Vencido</span><b>${brl(venc)}</b><small>${Math.round(venc / (aRec || 1) * 100)}% do a receber</small></div><div class="kpi g"><span>Recebido no mês</span><b>${brl(rec)}</b><small>Baixa por Pix e boleto</small></div><div class="kpi w"><span>A pagar</span><b>${brl(aPag)}</b><small>Próximos 12 dias</small></div><div class="kpi ${aRec - aPag >= 0 ? 'g' : 'r'}"><span>Saldo projetado</span><b>${brl(aRec - aPag)}</b><small>Receber menos pagar</small></div></div>
  <div class="cols eq"><div class="card"><div class="ch"><h3>Fluxo de caixa</h3></div><div class="cb">${groupBars(D.fluxo, 'r', 'd')}</div></div><div class="card"><div class="ch"><h3>Resultado simplificado, dezembro</h3></div><div class="cb"><table class="tbl sm"><tbody>${[['Receita de contratos', 79800], ['Serviços avulsos e projetos', 47100], ['Custo de peças e gás', -17900], ['Folha e encargos', -41200], ['Frota e combustível', -5400], ['Demais despesas', -31900]].map(([n, v]) => `<tr><td>${n}</td><td class="num" style="text-align:right;color:${v < 0 ? 'var(--bad)' : 'inherit'}">${brl(v)}</td></tr>`).join('')}<tr><td><b>Resultado</b></td><td class="num" style="text-align:right"><b>${brl(79800 + 47100 - 17900 - 41200 - 5400 - 31900)}</b></td></tr></tbody></table><p class="xs mut" style="margin-top:8px">Valores de demonstração.</p></div></div></div>`;
  if (t === 'rec') b = `<div class="row" style="margin-bottom:12px"><button class="btn pri" data-a="genFat">${ic('repeat')}Gerar faturas dos contratos</button><span class="sm mut">Cria uma fatura por contrato ativo, com boleto ou Pix e envio automático.</span></div><div class="card flush scroll"><table class="tbl"><thead><tr><th>Fatura</th><th>Cliente</th><th>Descrição</th><th>Valor</th><th>Vencimento</th><th>Situação</th><th>Nota</th><th></th></tr></thead><tbody>${R.map(r => `<tr><td class="mono">${r.id}</td><td>${esc(cli(r.cli).nome)}</td><td>${esc(r.desc)}</td><td class="num">${brlc(r.valor)}</td><td class="num">${dbr(r.venc)}</td><td><span class="pill ${r.st === 'Paga' ? 'p-ok' : r.st === 'Vencida' ? 'p-bad' : 'p-acc'}">${r.st}</span></td><td class="sm">${esc(r.nf)}</td><td>${r.st !== 'Paga' ? `<button class="btn sm" data-a="baixa" data-t="r" data-id="${r.id}">Dar baixa</button>${r.st === 'Vencida' ? ` <button class="btn sm" data-a="cobra" data-id="${r.id}">Cobrar</button>` : ''}` : ''}</td></tr>`).join('')}</tbody></table></div>`;
  if (t === 'pag') b = `<div class="card flush scroll"><table class="tbl"><thead><tr><th>Lançamento</th><th>Fornecedor</th><th>Descrição</th><th>Valor</th><th>Vencimento</th><th>Situação</th><th></th></tr></thead><tbody>${P.map(r => `<tr><td class="mono">${r.id}</td><td>${esc(r.forn)}</td><td>${esc(r.desc)}</td><td class="num">${brlc(r.valor)}</td><td class="num">${dbr(r.venc)}</td><td><span class="pill ${r.st === 'Paga' ? 'p-ok' : 'p-acc'}">${r.st}</span></td><td>${r.st !== 'Paga' ? `<button class="btn sm" data-a="baixa" data-t="p" data-id="${r.id}">Dar baixa</button>` : ''}</td></tr>`).join('')}</tbody></table></div>`;
  return head('Financeiro', 'Contas a receber ligadas às OS e aos contratos, contas a pagar e fluxo de caixa.') + tabsBar([['resumo', 'Resumo'], ['rec', 'A receber'], ['pag', 'A pagar']], t, 'fn') + b;
};
ACTIONS.baixa = el => { (el.dataset.t === 'r' ? S.D.receber : S.D.pagar).find(r => r.id === el.dataset.id).st = 'Paga'; toast('Baixa registrada.'); render(); };
ACTIONS.cobra = el => { const r = S.D.receber.find(x => x.id === el.dataset.id), c = cli(r.cli); toast(`Lembrete de cobrança enviado para ${c.contato} por WhatsApp e e-mail.`); };
ACTIONS.genFat = () => { let n = 0; S.D.contratos.forEach(c => { const id = 'FAT-' + (2700 + n++); S.D.receber.unshift({ id, cli: c.cli, desc: 'Contrato ' + c.plano + ' janeiro', valor: c.mensal, venc: dIso(28), st: 'A vencer', forma: 'Boleto', nf: 'Pendente' }); }); toast(n + ' faturas geradas para janeiro.'); render(); };

/* ---------------- estoque ---------------- */
V.estoque = () => {
  const L = S.D.estoque, low = L.filter(e => e.qtd < e.min);
  return head('Estoque de peças', 'Baixa automática pelas OS e alerta de reposição.', `<button class="btn" data-a="pedido">${ic('send')}Pedido de compra sugerido</button>`) + `<div class="kpis"><div class="kpi ${low.length ? 'w' : 'g'}"><span>Abaixo do mínimo</span><b>${low.length}</b><small>Itens para repor</small></div><div class="kpi"><span>Valor em estoque</span><b>${brl(sum(L, e => e.qtd * e.custo))}</b><small>${L.length} itens</small></div></div><div class="card flush scroll"><table class="tbl"><thead><tr><th>Código</th><th>Item</th><th style="width:200px">Nível</th><th>Qtd</th><th>Mínimo</th><th>Custo</th></tr></thead><tbody>${L.map(e => `<tr><td class="mono">${e.sku}</td><td>${esc(e.nome)}</td><td>${gauge(Math.min(100, Math.round(e.qtd / (e.min * 2) * 100)), e.qtd < e.min ? COL.bad : COL.ok)}</td><td class="num"><b>${e.qtd}</b> ${e.un}</td><td class="num">${e.min}</td><td class="num">${brlc(e.custo)}</td></tr>`).join('')}</tbody></table></div>`;
};
ACTIONS.pedido = () => { const l = S.D.estoque.filter(e => e.qtd < e.min); openModal(modalBox('Pedido de compra sugerido', l.length ? `<div class="list">${l.map(e => `<div class="li"><div class="t"><b>${esc(e.nome)}</b><span class="sm mut">Estoque ${e.qtd}, mínimo ${e.min}</span></div><b class="num">${e.min * 2 - e.qtd} ${e.un}</b></div>`).join('')}</div><p class="sm">Total estimado: <b>${brl(sum(l, e => (e.min * 2 - e.qtd) * e.custo))}</b></p>` : '<div class="empty">Nada abaixo do mínimo.</div>', `<button class="btn" data-a="closeModal">Fechar</button>`)); };

/* ---------------- usuários e acessos ---------------- */
V.equipe = () => {
  const t = S.f.eq || 'cli', U = S.D.usuarios;
  let b = '';
  if (t === 'cli') b = `<div class="card flush"><div class="cb list">${U.filter(u => u.cli).map(u => `<div class="li"><div class="av" style="background:#E1F4FB;color:#0A7FAA">${u.nome.split(' ').map(x => x[0]).slice(0, 2).join('')}</div><div class="t"><b>${esc(u.nome)} <span class="mut" style="font-weight:400">· ${esc(cli(u.cli).nome)}</span></b><span class="sm mut">${esc(u.email)} · último acesso ${esc(u.ult)}</span></div><span class="pill p-ok">Ativo</span><button class="btn sm" data-a="resetAcc" data-id="${u.id}">Redefinir senha</button></div>`).join('')}</div></div>`;
  if (t === 'int') b = `<div class="card flush"><div class="cb list">${U.filter(u => !u.cli).map(u => `<div class="li"><div class="av" style="background:var(--navy3)">${u.nome.split(' ').map(x => x[0]).slice(0, 2).join('')}</div><div class="t"><b>${esc(u.nome)}</b><span class="sm mut">${esc(u.email)} · ${esc(u.ult)}</span></div><span class="pill p-acc">${u.papel}</span></div>`).join('')}</div></div>`;
  if (t === 'perm') { const M = [['Ver painel e indicadores', 1, 1, 0, 0], ['Triar chamados e abrir OS', 1, 1, 0, 0], ['Executar OS no app', 1, 0, 1, 0], ['Ver valores e margens', 1, 0, 0, 0], ['Financeiro e faturas', 1, 0, 0, 0], ['Laudos e ART', 1, 1, 0, 1], ['Abrir chamado e ver as próprias OS', 1, 1, 0, 1]]; b = `<div class="card flush scroll"><table class="tbl"><thead><tr><th>Permissão</th><th>Administrador</th><th>Atendimento</th><th>Técnico</th><th>Cliente</th></tr></thead><tbody>${M.map(r => `<tr><td>${r[0]}</td>${r.slice(1).map(v => `<td>${v ? '<span class="pill p-ok">Sim</span>' : '<span class="mut">—</span>'}</td>`).join('')}</tr>`).join('')}</tbody></table></div><p class="sm mut" style="margin-top:10px">Cliente só enxerga dados do próprio cadastro e das unidades liberadas. No banco, isso é imposto por regra de acesso por linha, não só pela tela.</p>`; }
  return head('Usuários e acessos', 'Você cria o acesso do cliente aqui. Ele recebe login e senha provisória e troca no primeiro acesso.', `<button class="btn pri" data-a="newAcc">${ic('key')}Gerar acesso de cliente</button>`) + tabsBar([['cli', 'Acessos de clientes'], ['int', 'Equipe interna'], ['perm', 'Papéis e permissões']], t, 'eq') + b;
};
ACTIONS.resetAcc = el => toast('Nova senha provisória enviada ao usuário.');
const genPass = () => { const a = 'abcdefghjkmnpqrstuvwxyz', n = '23456789'; let s = ''; for (let i = 0; i < 4; i++) s += a[Math.floor(Math.random() * a.length)]; s += '-'; for (let i = 0; i < 4; i++) s += n[Math.floor(Math.random() * n.length)]; return s; };
ACTIONS.newAcc = el => {
  const pre = el.dataset.id || S.D.clientes[0].id;
  openModal(modalBox('Gerar acesso de cliente', `<label class="field"><span>Cliente</span><select class="in" id="na-cli" data-ch="naCli">${optCli()}</select></label><div class="grid2"><label class="field"><span>Nome da pessoa</span><input class="in" id="na-nome"></label><label class="field"><span>E-mail (será o login)</span><input class="in" id="na-mail" type="email"></label></div><label class="field"><span>Perfil</span><select class="in" id="na-per"><option>Gestor, vê tudo do cliente</option><option>Solicitante, abre chamados e vê OS</option><option>Financeiro, vê só faturas</option></select></label><div class="info">A senha provisória é gerada ao confirmar e precisa ser trocada no primeiro acesso.</div>`, `<button class="btn" data-a="closeModal">Cancelar</button><button class="btn pri" data-a="saveAcc">${ic('key')}Gerar acesso</button>`));
  $('#na-cli').value = pre; INPUTS.naCli($('#na-cli'));
};
INPUTS.naCli = el => { const c = cli(el.value), n = $('#na-nome'), m = $('#na-mail'); if (!n.value || n.dataset.auto) { n.value = c.contato; n.dataset.auto = 1; } if (!m.value || m.dataset.auto) { m.value = c.email; m.dataset.auto = 1; } };
ACTIONS.saveAcc = () => {
  const c = cli($('#na-cli').value), nome = $('#na-nome').value.trim() || c.contato, mail = $('#na-mail').value.trim(); if (!mail) { toast('Informe o e-mail.'); return; }
  const pw = genPass(), msg = `Olá, ${nome.split(' ')[0]}! Seu acesso à Área do Cliente da Mecânica do Ar está pronto.\nEndereço: mecanicadoar.com (botão Área do cliente)\nLogin: ${mail}\nSenha provisória: ${pw}\nNo primeiro acesso você escolhe uma senha nova.`;
  S.D.usuarios.push({ id: 'U-C' + (S.D.usuarios.length + 1), nome, email: mail, papel: 'Cliente gestor', cli: c.id, ult: 'nunca' });
  openModal(modalBox('Acesso criado', `<div class="info">Acesso de <b>${esc(nome)}</b> em ${esc(c.nome)} ativo.</div><textarea class="in" id="am" rows="6" readonly>${esc(msg)}</textarea>`, `<button class="btn" data-a="copyAm">${ic('copy')}Copiar mensagem</button><a class="btn pri" target="_blank" rel="noopener" href="https://wa.me/55${c.tel.replace(/\D/g, '')}?text=${encodeURIComponent(msg)}">${ic('send')}Enviar por WhatsApp</a>`)); if (S.route === 'equipe') { /* lista atualiza ao fechar */ }
};
ACTIONS.copyAm = () => copyText($('#am').value);

/* ---------------- banco de dados e fases ---------------- */
const ENT = [
  ['clientes', ['id', 'razao_social', 'cnpj_cpf', 'segmento', 'cidade', 'plano_id'], 'Base do cadastro'], ['unidades', ['id', 'cliente_id →', 'nome', 'endereco', 'responsavel'], 'Filiais, blocos e lojas'],
  ['equipamentos', ['id (TAG)', 'unidade_id →', 'tipo', 'marca', 'modelo', 'capacidade', 'qr_token'], 'Ativos com QR'], ['contratos', ['id', 'cliente_id →', 'plano', 'valor_mensal', 'vigencia', 'indice_reajuste', 'sla_horas'], 'Receita recorrente'],
  ['pmoc_planos', ['id', 'unidade_id →', 'rotina', 'art_numero', 'art_validade', 'responsavel_crea'], 'Plano por unidade'], ['pmoc_rotinas', ['id', 'equipamento_id →', 'periodicidade', 'checklist_id →', 'proxima_em'], 'Geram as OS preventivas'],
  ['chamados', ['id', 'cliente_id →', 'equipamento_id →', 'texto', 'origem', 'tags[]', 'prioridade_sugerida'], 'Entrada do portal e WhatsApp'], ['os', ['id', 'cliente_id →', 'equipamento_id →', 'tipo', 'prioridade', 'status', 'tecnico_id →', 'agendada_para', 'tags[]'], 'Ordem de serviço'],
  ['os_checklist / os_pecas / os_fotos', ['os_id →', 'item ou peca_id', 'qtd', 'foto_url', 'assinatura_url'], 'Execução em campo'], ['orcamentos', ['id', 'cliente_id →', 'os_id →', 'valor', 'status', 'validade'], 'Aprovação online'],
  ['faturas / contas_pagar', ['id', 'cliente_id ou fornecedor', 'os_id →', 'valor', 'vencimento', 'status', 'nf_numero'], 'Financeiro'], ['pecas / movimentos_estoque', ['sku', 'saldo', 'minimo', 'os_id →', 'qtd', 'tipo'], 'Estoque com rastreio'],
  ['usuarios / papeis', ['id', 'email', 'papel', 'cliente_id →', 'senha_provisoria', 'ultimo_acesso'], 'Acesso e permissões'], ['auditoria', ['id', 'usuario_id →', 'acao', 'entidade', 'antes / depois', 'em'], 'Quem mudou o quê']
];
const SQL = `create table os (
  id            text primary key,           -- OS-2026-0431
  cliente_id    uuid not null references clientes(id),
  equipamento_id text references equipamentos(id),
  tipo          text check (tipo in ('Corretiva','Preventiva','Emergência','Instalação','Orçamento')),
  prioridade    smallint default 1,         -- 0 baixa .. 3 crítica
  status        text not null default 'Aberta',
  tecnico_id    uuid references usuarios(id),
  agendada_para timestamptz,
  descricao     text,
  tags          text[],                     -- geradas pela leitura de palavras-chave
  busca         tsvector generated always as (
                  to_tsvector('portuguese', coalesce(descricao,'') || ' ' || array_to_string(tags,' '))) stored
);
create index on os using gin (busca);        -- busca por palavra em milhares de OS

-- o cliente só enxerga as próprias linhas, mesmo se alguém burlar a tela
alter table os enable row level security;
create policy cliente_ve_suas_os on os for select
  using (cliente_id = (select cliente_id from usuarios where id = auth.uid()));`;
const FASES = [
  ['Fase 1', 'Núcleo operacional', 'Login e perfis, clientes, unidades e equipamentos, chamados, OS, app do técnico no celular, portal do cliente (abrir chamado e acompanhar OS), importação do sistema antigo.', 'Entrega que já substitui o sistema atual'],
  ['Fase 2', 'PMOC completo', 'Planos e rotinas automáticas, checklists por tipo de equipamento, laudos e ART, QR code em cada equipamento, agenda e despacho, indicadores de conformidade.', 'Diferencial de mercado'],
  ['Fase 3', 'Comercial e financeiro', 'Orçamento com aprovação online, contratos recorrentes e reajuste, faturas com boleto e Pix, conciliação, emissão de nota por integração com emissor fiscal.', 'Não reconstruir a emissão fiscal do zero'],
  ['Fase 4', 'Inteligência', 'Indicadores de rentabilidade por contrato, previsão de manutenção, pesquisa de satisfação, uso offline no campo e telemetria opcional dos equipamentos.', 'Depende dos dados das fases anteriores']
];
V.dados = () => {
  const t = S.f.db || 'modelo';
  let b = '';
  if (t === 'modelo') b = `<div class="info" style="margin-bottom:14px">Todas as telas leem e gravam por uma camada de dados única. Hoje ela roda com dados de demonstração em memória. Ligar o banco real (PostgreSQL) é trocar essa camada, sem refazer telas.</div><div class="grid3" style="margin-bottom:16px">${ENT.map(([n, f, d]) => `<div class="card" style="padding:14px"><b class="mono" style="color:var(--accd)">${n}</b><div class="sm mut" style="margin-bottom:8px">${d}</div><div class="row" style="gap:5px">${f.map(x => `<span class="tag mono" style="font-size:11px">${x}</span>`).join('')}</div></div>`).join('')}</div><div class="card"><div class="ch"><h3>Exemplo: tabela de OS com busca por palavra</h3></div><div class="cb"><pre class="code">${esc(SQL)}</pre></div></div>`;
  if (t === 'imp') b = importView();
  if (t === 'fases') b = `<div class="card flush">${FASES.map(([f, n, d, o]) => `<div class="phase"><b class="f">${f}</b><div><b>${n}</b><p class="sm" style="margin-top:2px">${d}</p></div><span class="pill p-acc">${o}</span></div>`).join('')}</div><div class="note" style="margin-top:14px">Prazos e valores dependem do levantamento com a equipe da Mecânica do Ar: telas do sistema atual, volume de dados a migrar e regras de cobrança. As fases são a ordem recomendada de entrega.</div>`;
  return head('Banco de dados e fases', 'Estrutura pronta para receber os dados reais e a ordem de construção.') + tabsBar([['modelo', 'Modelo de dados'], ['imp', 'Importar dados'], ['fases', 'Fases de entrega']], t, 'db') + b;
};

/* importador de planilhas (CSV) com mapeamento de colunas */
const IMP = {
  clientes: { l: 'Clientes', f: [['nome', 'Razão social ou nome', 1], ['doc', 'CNPJ ou CPF', 1], ['seg', 'Segmento'], ['cidade', 'Cidade'], ['contato', 'Contato'], ['tel', 'Telefone'], ['email', 'E-mail']], ex: 'nome;cnpj;segmento;cidade;contato;telefone;email\nPadaria Central;12.345.678/0001-90;Varejo;Pelotas;Carlos;(53) 99999-0000;carlos@exemplo.com' },
  equipamentos: { l: 'Equipamentos', f: [['id', 'TAG', 1], ['tipo', 'Tipo', 1], ['marca', 'Marca'], ['modelo', 'Modelo'], ['cap', 'Capacidade'], ['cli', 'Cliente (nome ou CNPJ)', 1], ['local', 'Local']], ex: 'tag;tipo;marca;modelo;capacidade;cliente;local\nEQ-101;Split hi-wall;Daikin;Inverter 12k;12.000 BTU/h;Colégio Horizonte;Sala 3' }
};
const csvParse = t => { const sep = (t.split('\n')[0].match(/;/g) || []).length >= (t.split('\n')[0].match(/,/g) || []).length ? ';' : ','; const rows = t.trim().split(/\r?\n/).map(l => l.split(sep).map(x => x.trim().replace(/^"|"$/g, ''))); return { h: rows[0] || [], r: rows.slice(1).filter(r => r.some(Boolean)) }; };
function importView() {
  const m = S.imp || (S.imp = { ent: 'clientes', h: null, r: [], map: {} }), E = IMP[m.ent];
  let body = `<div class="drop">${ic('upload')}<b>Arraste a planilha do sistema antigo ou escolha um arquivo</b><span class="sm mut">CSV com separador vírgula ou ponto e vírgula. No Excel: Salvar como, CSV.</span><input type="file" accept=".csv,text/csv,.txt" data-ch="impFile" id="impf" class="in" style="max-width:320px"><div class="row"><button class="btn sm" data-a="impEx">Usar planilha de exemplo</button><button class="btn sm" data-a="impCopy">${ic('copy')}Copiar modelo CSV</button></div></div>`;
  if (m.h) {
    const rows = m.r.map(r => { const o = {}; E.f.forEach(([k]) => { const i = m.h.indexOf(m.map[k]); o[k] = i >= 0 ? r[i] : ''; }); return o; });
    const key = m.ent === 'clientes' ? 'doc' : 'id', ex = new Set(S.D[m.ent].map(x => x[key])), seen = new Set();
    const st = rows.map(o => { const miss = E.f.filter(([k, , req]) => req && !o[k]).map(x => x[1]); if (miss.length) return ['erro', 'Falta ' + miss.join(', ')]; if (ex.has(o[key]) || seen.has(o[key])) return ['dup', 'Já cadastrado']; seen.add(o[key]); return ['ok', 'Pronto']; });
    m.rows = rows; m.st = st;
    const n = k => st.filter(x => x[0] === k).length;
    body += `<div class="card" style="margin-top:14px"><div class="ch"><h3>1. Ligue as colunas</h3></div><div class="cb grid3">${E.f.map(([k, l, req]) => `<label class="field"><span>${l}${req ? ' *' : ''}</span><select class="in" data-ch="impMap" data-k="${k}"><option value="">Ignorar</option>${m.h.map(h => `<option ${m.map[k] === h ? 'selected' : ''}>${esc(h)}</option>`).join('')}</select></label>`).join('')}</div></div>
    <div class="card flush" style="margin-top:14px"><div class="ch"><h3>2. Confira</h3><span class="sp"></span><span class="pill p-ok">${n('ok')} prontos</span><span class="pill p-warn">${n('dup')} repetidos</span><span class="pill p-bad">${n('erro')} com erro</span></div><div class="scroll"><table class="tbl"><thead><tr>${E.f.map(x => `<th>${x[1]}</th>`).join('')}<th>Resultado</th></tr></thead><tbody>${rows.slice(0, 6).map((o, i) => `<tr>${E.f.map(([k]) => `<td>${esc(o[k])}</td>`).join('')}<td><span class="pill ${st[i][0] === 'ok' ? 'p-ok' : st[i][0] === 'dup' ? 'p-warn' : 'p-bad'}">${st[i][1]}</span></td></tr>`).join('')}</tbody></table></div></div><div class="row" style="margin-top:12px"><button class="btn pri" data-a="impGo" ${n('ok') ? '' : 'disabled'}>Importar ${n('ok')} registro(s)</button><span class="sm mut">Registros repetidos e com erro são ignorados e listados num relatório.</span></div>`;
  }
  return `<div class="row" style="margin-bottom:14px"><label class="field" style="max-width:260px"><span>O que você está importando</span><select class="in" data-ch="impEnt">${Object.entries(IMP).map(([k, v]) => `<option value="${k}" ${m.ent === k ? 'selected' : ''}>${v.l}</option>`).join('')}</select></label></div>` + body;
}
const impLoad = txt => { const m = S.imp, p = csvParse(txt), E = IMP[m.ent]; m.h = p.h; m.r = p.r; m.map = {}; E.f.forEach(([k, l]) => { const g = p.h.find(h => { const a = norm(h); return a === norm(k) || a.includes(norm(l.split(' ')[0])) || norm(l).includes(a); }); if (g) m.map[k] = g; }); render(); };
INPUTS.impEnt = el => { S.imp = { ent: el.value, h: null, r: [], map: {} }; render(); };
INPUTS.impMap = el => { S.imp.map[el.dataset.k] = el.value; render(); };
INPUTS.impFile = el => { const f = el.files[0]; if (!f) return; const r = new FileReader(); r.onload = () => impLoad(String(r.result)); r.readAsText(f); };
ACTIONS.impEx = () => impLoad(IMP[S.imp.ent].ex + (S.imp.ent === 'clientes' ? '\nPadaria Central;12.345.678/0001-90;Varejo;Pelotas;Carlos;(53) 99999-0000;carlos@exemplo.com\nOficina do Zé;;Varejo;Pelotas;Zé;;\nColégio Horizonte;44.555.666/0001-77;Educação;Pelotas;Marta;;' : '\nEQ-102;Split cassete;Midea;Cassete 24k;24.000 BTU/h;Clínica Sorriso Vital;Consultório 1\nEQ-001;Chiller;Carrier;30RB;120 TR;Hospital Santa Aurora;Casa de máquinas'));
ACTIONS.impCopy = () => copyText(IMP[S.imp.ent].ex);
ACTIONS.impGo = () => {
  const m = S.imp; let n = 0;
  m.rows.forEach((o, i) => { if (m.st[i][0] !== 'ok') return; n++;
    if (m.ent === 'clientes') S.D.clientes.push({ id: 'C' + String(S.D.clientes.length + 1).padStart(2, '0'), nome: o.nome, doc: o.doc, seg: o.seg || 'Outros', cidade: o.cidade || '—', contato: o.contato || '—', cargo: '', tel: o.tel || '—', email: o.email || '—', plano: 'Avulso', mensal: 0, unidades: [{ id: 'UI' + S.D.clientes.length + n, nome: 'Unidade principal', end: o.cidade || '' }] });
    else { const c = S.D.clientes.find(c => norm(c.nome) === norm(o.cli) || c.doc === o.cli); if (c) S.D.equipamentos.push({ id: o.id, tipo: o.tipo, marca: o.marca || '—', modelo: o.modelo || '—', cap: o.cap || '—', cli: c.id, un: c.unidades[0].id, local: o.local || '—', ult: dIso(-30), prox: dIso(30), st: 'OK' }); else { n--; } } });
  toast(n + ' registro(s) importado(s).'); S.imp = null; render();
};

/* ---------------- busca global (Ctrl K) ---------------- */
ACTIONS.palette = () => { openModal(`<div class="modal pal" role="dialog" aria-label="Busca"><input id="pq" data-in="pq" placeholder="Busque OS, cliente ou equipamento. Ex.: vazamento gás frigorífico" autocomplete="off"><div class="res" id="pres"></div></div>`); INPUTS.pq($('#pq')); };
INPUTS.pq = el => {
  const q = el.value, D = S.D, r = osSearch(D.os, q), nq = norm(q), toks = r.toks;
  const cl = nq ? D.clientes.filter(c => toks.every(t => norm(c.nome + c.seg + c.cidade + c.contato).includes(t))) : D.clientes.slice(0, 3);
  const eq = nq ? D.equipamentos.filter(e => toks.every(t => norm([e.id, e.tipo, e.marca, e.local, cli(e.cli).nome].join(' ')).includes(t))) : [];
  const os = (nq ? r.list : D.os.filter(isOpen)).slice(0, 6);
  $('#pres').innerHTML = (r.notes.length ? `<div class="interp"><span>Interpretei:</span>${r.notes.map(n => `<span class="pill p-acc">${esc(n)}</span>`).join('')}</div>` : '') +
    `<h6>Ordens de serviço</h6>${os.map(o => `<div class="li click" data-a="palOS" data-id="${o.id}"><span class="mono">${o.id.slice(-4)}</span><div class="t"><b>${hl(cli(o.cli).nome, toks)}</b><span class="sm mut">${hl(o.desc.slice(0, 80), toks)}</span></div>${pillSt(o.st)}</div>`).join('') || '<div class="empty sm">Nenhuma OS.</div>'}` +
    (cl.length ? `<h6>Clientes</h6>${cl.slice(0, 4).map(c => `<div class="li click" data-a="palCli" data-id="${c.id}"><div class="t"><b>${hl(c.nome, toks)}</b><span class="sm mut">${esc(c.seg)} · ${esc(c.cidade)}</span></div></div>`).join('')}` : '') +
    (eq.length ? `<h6>Equipamentos</h6>${eq.slice(0, 4).map(e => `<div class="li click" data-a="palEq" data-id="${e.id}"><span class="mono">${e.id}</span><div class="t"><b>${hl(e.tipo + ' ' + e.marca, toks)}</b><span class="sm mut">${esc(cli(e.cli).nome)}</span></div></div>`).join('')}` : '');
};
ACTIONS.palOS = el => { closeModal(); openOSDrawer(el.dataset.id); };
ACTIONS.palCli = el => { closeModal(); ACTIONS.cliOpen(el); };
ACTIONS.palEq = el => { closeModal(); ACTIONS.eqOpen(el); };
