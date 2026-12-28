/* Núcleo: estado, utilitários, ícones, gráficos, motor de palavras-chave, shell, login e roteamento. */
const S = { role: null, route: 'dashboard', param: null, tab: 'resumo', loginTab: 'cliente', side: false, cliId: 'C01', q: '', f: {}, D: null };
const VIEWS = { admin: {}, cliente: {} };
const ACTIONS = {}, INPUTS = {};
const $ = (s, r = document) => r.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const brl = n => Number(n).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 });
const brlc = n => Number(n).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
const dbr = iso => iso ? iso.slice(8, 10) + '/' + iso.slice(5, 7) : '';
const dbrFull = iso => iso ? iso.slice(8, 10) + '/' + iso.slice(5, 7) + '/' + iso.slice(0, 4) : '';
const diff = iso => Math.round((new Date(iso + 'T12:00:00') - new Date(TODAY + 'T12:00:00')) / 864e5);
const rel = iso => { const d = diff(iso); return d === 0 ? 'hoje' : d === 1 ? 'amanhã' : d === -1 ? 'ontem' : d > 0 ? 'em ' + d + ' d' : 'há ' + (-d) + ' d'; };
const norm = s => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

const cli = id => S.D.clientes.find(c => c.id === id) || {};
const unit = (c, u) => (cli(c).unidades || []).find(x => x.id === u) || {};
const eqp = id => S.D.equipamentos.find(e => e.id === id) || {};
const tecn = id => S.D.tecnicos.find(t => t.id === id) || { nome: 'A definir', cor: '#9AA8B8' };
const OS_ST = ['Aberta', 'Agendada', 'Em deslocamento', 'Em execução', 'Aguardando peça', 'Aguardando aprovação', 'Concluída', 'Faturada'];
const ST_CLS = { 'Aberta': 'p-vio', 'Agendada': 'p-acc', 'Em deslocamento': 'p-acc', 'Em execução': 'p-warn', 'Aguardando peça': 'p-warn', 'Aguardando aprovação': 'p-vio', 'Concluída': 'p-ok', 'Faturada': '' };
const PRIO = ['Baixa', 'Média', 'Alta', 'Crítica'], PRIO_CLS = ['', 'p-acc', 'p-warn', 'p-bad'];
const pillSt = s => `<span class="pill ${ST_CLS[s] ?? ''}">${esc(s)}</span>`;
const pillPr = p => `<span class="pill ${PRIO_CLS[p]}">${PRIO[p]}</span>`;
const isOpen = o => !['Concluída', 'Faturada'].includes(o.st);
const isLate = o => isOpen(o) && o.ag < TODAY;
const nextId = (pfx, list, w = 4) => pfx + String(Math.max(...list.map(x => +x.id.split('-').pop()), 0) + 1).padStart(w, '0');
const osId = () => 'OS-2026-' + String(Math.max(...S.D.os.map(o => +o.id.slice(-4))) + 1).padStart(4, '0');

/* ---------- ícones ---------- */
const IC = {
  home: 'M3 11l9-8 9 8M5 10v10h14V10', inbox: 'M3 7h18v10H3zM3 7l9 6 9-6', wrench: 'M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.6 2.6-2.4-.6-.6-2.4z',
  cal: 'M4 6h16v14H4zM4 10h16M8 3v4M16 3v4', users: 'M16 20v-2a4 4 0 0 0-8 0v2M12 12a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7M21 20v-2a3 3 0 0 0-3-3M17 5.2a3.5 3.5 0 0 1 0 6.6',
  box: 'M3 8l9-5 9 5v8l-9 5-9-5zM3 8l9 5 9-5M12 13v8', shield: 'M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6zM8.5 12l2.5 2.5L16 9.5',
  file: 'M6 3h9l4 4v14H6zM14 3v5h5M9 13h6M9 17h6', repeat: 'M17 2l4 4-4 4M3 11V9a3 3 0 0 1 3-3h15M7 22l-4-4 4-4M21 13v2a3 3 0 0 1-3 3H3',
  dollar: 'M12 2v20M17 6.5C16 5 14.5 4.5 12 4.5c-2.8 0-4.5 1.3-4.5 3.2 0 5 9.5 2.3 9.5 7.3 0 2-1.8 3.5-5 3.5-2.5 0-4.2-.8-5.2-2.4',
  bag: 'M4 7h16l-1.5 13h-13zM9 7V5a3 3 0 0 1 6 0v2', key: 'M15 8a4 4 0 1 1-3.5 6L4 21v-3h3v-2h2l2.5-2.5', db: 'M4 6c0-1.7 3.6-3 8-3s8 1.3 8 3-3.6 3-8 3-8-1.3-8-3zM4 6v6c0 1.7 3.6 3 8 3s8-1.3 8-3V6M4 12v6c0 1.7 3.6 3 8 3s8-1.3 8-3v-6',
  search: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM21 21l-5-5', bell: 'M6 16V11a6 6 0 0 1 12 0v5l2 2H4zM10 21h4', plus: 'M12 5v14M5 12h14', check: 'M5 12.5l4.5 4.5L19 7', x: 'M6 6l12 12M18 6L6 18',
  chev: 'M9 6l6 6-6 6', clock: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7v5l3 2', map: 'M12 21s7-6 7-11a7 7 0 0 0-14 0c0 5 7 11 7 11zM12 12a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5',
  qr: 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h3v3h-3zM20 14v3M14 20h6v-1', camera: 'M4 8h4l2-3h4l2 3h4v11H4zM12 17a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7',
  phone: 'M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A15 15 0 0 1 3 6a2 2 0 0 1 2-2', down: 'M12 4v11M7 11l5 5 5-5M5 20h14',
  alert: 'M12 3l10 18H2zM12 10v5M12 18v.5', out: 'M10 4H5v16h5M15 8l4 4-4 4M19 12H9', menu: 'M4 6h16M4 12h16M4 18h16', pen: 'M4 20l4-1 11-11-3-3L5 16zM14 7l3 3',
  truck: 'M3 6h11v10H3zM14 9h4l3 3v4h-7M7 19a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3M17 19a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3', copy: 'M8 8h11v12H8zM5 16V4h11',
  send: 'M3 11l18-8-8 18-2-8z', therm: 'M10 14V5a2 2 0 0 1 4 0v9a4 4 0 1 1-4 0z', drop: 'M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z', bolt: 'M13 2L4 14h7l-1 8 9-12h-7z',
  sound: 'M11 5L6 9H3v6h3l5 4zM16 9a4 4 0 0 1 0 6M19 6a8 8 0 0 1 0 12', fan: 'M10 12a2 2 0 1 0 4 0 2 2 0 1 0-4 0M12 10c0-4 1-7 4-7 3 0 1 5-4 7M14 12c4 0 7 1 7 4 0 3-5 1-7-4M12 14c0 4-1 7-4 7-3 0-1-5 4-7M10 12c-4 0-7-1-7-4 0-3 5-1 7 4',
  smell: 'M5 15c3-2 3-6 0-8M10 17c4-3 4-9 0-12M15 19c5-4 5-12 0-16', other: 'M5 12h.01M12 12h.01M19 12h.01', star: 'M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z', eye: 'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6',
  upload: 'M12 16V5M7 9l5-5 5 5M5 20h14', filter: 'M3 5h18l-7 8v6l-4 2v-8z', link: 'M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1'
};
const ic = n => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="${IC[n] || IC.other}"/></svg>`;

/* logo provisório: engrenagem com vento (trocar pelo arquivo oficial da marca) */
const logoImg = (h, chip) => `<img class="logo-img${chip ? ' chip' : ''}" src="logo.webp" alt="Mecânica do Ar" style="height:${h}px">`;
const gear = (size = 34, stroke = 'currentColor') => {
  let t = ''; for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, c = Math.cos(a), s = Math.sin(a); t += `<path d="M${(24 + c * 12).toFixed(1)} ${(24 + s * 12).toFixed(1)}L${(24 + c * 16).toFixed(1)} ${(24 + s * 16).toFixed(1)}" stroke-width="5"/>`; }
  return `<svg width="${size}" height="${size}" viewBox="0 0 48 48" fill="none" stroke="${stroke}" stroke-linecap="round" aria-hidden="true"><circle cx="24" cy="24" r="12" stroke-width="3"/><circle cx="24" cy="24" r="4.5" stroke-width="3"/>${t}</svg>`;
};

/* ---------- gráficos ---------- */
const COL = { acc: '#12A8DC', navy: '#163250', ok: '#14885F', warn: '#E7A02B', bad: '#CC3338', vio: '#5B5BD6', grid: '#E3E9F0', mut: '#76879B' };
function groupBars(data, k1, k2) {
  const W = 520, H = 210, pl = 44, pb = 26, pt = 10, max = Math.ceil(Math.max(...data.flatMap(d => [d[k1], d[k2]])) / 40000) * 40000, bw = (W - pl) / data.length;
  let g = '', b = '';
  for (let i = 0; i <= 4; i++) { const y = pt + (H - pt - pb) * (1 - i / 4); g += `<line x1="${pl}" x2="${W}" y1="${y}" y2="${y}" stroke="${COL.grid}"/><text x="${pl - 6}" y="${y + 4}" text-anchor="end" font-size="10.5" fill="${COL.mut}">${Math.round(max * i / 4 / 1000)}k</text>`; }
  data.forEach((d, i) => { [[k1, COL.acc], [k2, COL.navy]].forEach(([k, c], j) => { const h = (H - pt - pb) * d[k] / max, x = pl + i * bw + bw * .2 + j * bw * .3; b += `<rect x="${x}" y="${H - pb - h}" width="${bw * .27}" height="${h}" rx="2" fill="${c}"><title>${d.m} ${k === k1 ? 'receita' : 'despesa'}: ${brl(d[k])}</title></rect>`; }); b += `<text x="${pl + i * bw + bw / 2}" y="${H - 8}" text-anchor="middle" font-size="11" fill="${COL.mut}">${d.m}</text>`; });
  return `<svg viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-label="Receitas e despesas dos últimos seis meses">${g}${b}</svg><div class="row sm mut" style="gap:16px;margin-top:4px"><span><i class="dot" style="background:${COL.acc};display:inline-block"></i> Receita</span><span><i class="dot" style="background:${COL.navy};display:inline-block"></i> Despesa</span></div>`;
}
function donut(parts, center) {
  const tot = parts.reduce((a, p) => a + p.v, 0) || 1, R = 52, C = 2 * Math.PI * R; let off = 0, seg = '';
  parts.forEach(p => { const l = C * p.v / tot; seg += `<circle cx="70" cy="70" r="${R}" fill="none" stroke="${p.c}" stroke-width="16" stroke-dasharray="${l} ${C - l}" stroke-dashoffset="${-off}" transform="rotate(-90 70 70)"><title>${esc(p.l)}: ${p.v}</title></circle>`; off += l; });
  return `<svg viewBox="0 0 140 140" width="150" height="150" role="img" aria-label="Distribuição">${seg}<text x="70" y="68" text-anchor="middle" font-family="Barlow Condensed" font-weight="600" font-size="30" fill="#0B1B2E">${center[0]}</text><text x="70" y="86" text-anchor="middle" font-size="10.5" fill="${COL.mut}">${center[1]}</text></svg>`;
}
const gauge = (v, c) => `<div class="bar" style="height:8px"><i style="width:${v}%;background:${c || (v >= 90 ? COL.ok : v >= 75 ? COL.warn : COL.bad)}"></i></div>`;
const conf = v => v >= 90 ? 'p-ok' : v >= 75 ? 'p-warn' : 'p-bad';

/* ---------- motor de palavras-chave ---------- */
/* Lê o texto livre do chamado e sugere tipo, prioridade, tags e prazo. Regras ficam em uma tabela, fáceis de ampliar pelo admin. */
const RULES = [
  { re: /vaz|g[aá]s|r-?410|r-?22|r-?32|r-?404|refrigerante|recarga/, tag: 'Vazamento ou gás', prio: 2, tipo: 'Corretiva' },
  { re: /nao (esta )?gela(ndo)?|gelando pouco|gela pouco|sem gelar|sem gelo|nao esfria|nao esta esfriando|esquentou|quente|baixa refrigeracao|temperatura alta|subiu para|acima da temperatura/, tag: 'Baixa refrigeração', prio: 2, tipo: 'Corretiva' },
  { re: /ping|goteira|dreno|vazando agua|agua no|condensado|molhando/, tag: 'Dreno e condensado', prio: 1, tipo: 'Corretiva' },
  { re: /barulho|ruido|vibra|trepid|estalo|zumbido|batendo/, tag: 'Ruído ou vibração', prio: 1, tipo: 'Corretiva' },
  { re: /nao liga|desligou|nao parte|desarma|disjuntor|queimou|contator|placa|sem energia|falha eletr|desliga sozinho|alarme/, tag: 'Falha elétrica ou eletrônica', prio: 2, tipo: 'Corretiva' },
  { re: /cheiro|mofo|odor|fedor|bolor|alergia/, tag: 'Qualidade do ar', prio: 1, tipo: 'Corretiva' },
  { re: /camara|congel|frigorific|resfriado|tunel|produto|carne|vacina|medicamento/, tag: 'Refrigeração industrial', prio: 2, tipo: 'Corretiva' },
  { re: /perda de produto|descongel|risco de perda|-9 c/, tag: 'Risco de perda', prio: 3, tipo: 'Emergência' },
  { re: /hospital|centro cirurgico|uti\b|sala limpa|cirurg|enfermaria|ambulatorio|laboratorio|paciente/, tag: 'Ambiente crítico', prio: 3, tipo: 'Corretiva' },
  { re: /urgente|emergencia|parou tudo|parado|agora|imediat|reuniao importante/, tag: 'Urgente', prio: 2, tipo: 'Corretiva' },
  { re: /pmoc|laudo|\bart\b|qualidade do ar|qai|anvisa|fiscaliza/, tag: 'PMOC e conformidade', prio: 1, tipo: 'Preventiva' },
  { re: /preventiva|limpeza|higieniza|revisao|rotina/, tag: 'Preventiva', prio: 0, tipo: 'Preventiva' },
  { re: /instal|novo equipamento|mudar de lugar|ampliar|nova sala/, tag: 'Instalação', prio: 0, tipo: 'Instalação' },
  { re: /orcamento|cotacao|quanto custa|proposta|trocar por|retrofit/, tag: 'Orçamento', prio: 0, tipo: 'Orçamento' },
  { re: /chiller|torre de resfr|fancoil|vrf|self contained|compressor/, tag: 'Equipamento de grande porte', prio: 1, tipo: null }
];
const SLA_H = [72, 24, 8, 2];
function classify(text) {
  const t = norm(text), hit = RULES.filter(r => r.re.test(t));
  let prio = 1, tipo = 'Corretiva';
  if (hit.length) { prio = Math.max(...hit.map(h => h.prio)); const ts = hit.map(h => h.tipo); tipo = ['Emergência', 'Orçamento', 'Instalação', 'Corretiva', 'Preventiva'].find(x => ts.includes(x)) || 'Corretiva'; }
  if (prio === 3 && tipo === 'Corretiva') tipo = 'Emergência';
  const ind = hit.some(h => ['Refrigeração industrial', 'Risco de perda'].includes(h.tag));
  return { tags: hit.map(h => h.tag), prio, tipo, sla: SLA_H[prio], equipe: ind ? 'Refrigeração industrial' : /instal/.test(t) ? 'Instalações' : tipo === 'Preventiva' ? 'PMOC e preventivas' : 'Climatização' };
}
const osTags = o => { const c = classify(o.desc + ' ' + (eqp(o.eq).tipo || '')); return [...new Set(c.tags)]; };
const SYN = { gelar: ['refrigeracao', 'gela', 'gelando'], agua: ['dreno', 'condensado', 'pingando'], gas: ['vazamento', 'r404a', 'r410a'], barulho: ['ruido', 'vibracao'], urgente: ['critica', 'emergencia'], hospital: ['ambiente critico', 'cirurgico', 'hospitalar'], filtro: ['preventiva', 'pmoc'], laudo: ['pmoc'], frigorifico: ['camara', 'industrial'] };
function osHay(o) { return norm([o.id, cli(o.cli).nome, unit(o.cli, o.un).nome, eqp(o.eq).tipo, eqp(o.eq).id, eqp(o.eq).marca, o.tipo, PRIO[o.prio], o.st, tecn(o.tec).nome, o.desc, o.origem, osTags(o).join(' ')].join(' ')); }
/* Busca por palavras: cada termo precisa aparecer, com sinônimos e filtros como "atrasada", "hoje", "crítica" */
function osSearch(list, q) {
  const toks = norm(q).split(/\s+/).filter(Boolean), notes = [];
  if (!toks.length) return { list, notes, toks };
  const out = list.filter(o => {
    const hay = osHay(o);
    return toks.every(t => {
      if (/^atrasad/.test(t)) { if (!notes.includes('atrasadas')) notes.push('atrasadas'); return isLate(o); }
      if (t === 'hoje') { if (!notes.includes('agendadas para hoje')) notes.push('agendadas para hoje'); return o.ag === TODAY; }
      if (/^(critic|urgent)/.test(t)) { if (!notes.includes('prioridade alta ou crítica')) notes.push('prioridade alta ou crítica'); return o.prio >= 2; }
      if (/^abert/.test(t) && !hay.includes(t)) return isOpen(o);
      const alts = [t, ...(SYN[t] || [])];
      if (alts.length > 1 && !notes.some(n => n.startsWith('"' + t))) notes.push('"' + t + '" inclui ' + SYN[t].slice(0, 3).join(', '));
      return alts.some(a => hay.includes(norm(a)));
    });
  });
  return { list: out, notes, toks };
}
const hl = (txt, toks) => { let s = esc(txt); toks.filter(t => t.length > 2 && !/^(atrasad|hoje|critic|urgent)/.test(t)).forEach(t => { s = s.replace(new RegExp('(' + t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')', 'ig'), '<mark>$1</mark>'); }); return s; };

/* ---------- camadas: drawer, modal, toast ---------- */
let toastT;
function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 2800); }
const openDrawer = h => { $('#drawer-wrap').innerHTML = h; };
const closeDrawer = () => { $('#drawer-wrap').innerHTML = ''; };
const openModal = h => { $('#modal-wrap').innerHTML = h; const f = $('#modal-wrap input,#modal-wrap select,#modal-wrap textarea'); f && f.focus(); };
const closeModal = () => { $('#modal-wrap').innerHTML = ''; };
const modalBox = (title, body, foot, wide) => `<div class="modal ${wide ? 'wide' : ''}" role="dialog" aria-modal="true" aria-label="${esc(title)}"><header><h3>${esc(title)}</h3><span class="sp"></span><button class="btn ghost sm" data-a="closeModal" aria-label="Fechar">${ic('x')}</button></header><div class="body">${body}</div>${foot ? `<footer>${foot}</footer>` : ''}</div>`;
const copyText = async t => { try { await navigator.clipboard.writeText(t); toast('Copiado.'); } catch (e) { toast('Não foi possível copiar. Selecione o texto e copie manualmente.'); } };

/* ---------- navegação ---------- */
const NAV = {
  admin: [
    ['Operação', [['dashboard', 'home', 'Painel'], ['chamados', 'inbox', 'Chamados'], ['os', 'wrench', 'Ordens de serviço'], ['agenda', 'cal', 'Agenda e despacho']]],
    ['Cadastros', [['clientes', 'users', 'Clientes'], ['equipamentos', 'box', 'Equipamentos'], ['contratos', 'repeat', 'Contratos']]],
    ['Conformidade', [['pmoc', 'shield', 'PMOC e laudos']]],
    ['Comercial', [['orcamentos', 'file', 'Orçamentos']]],
    ['Gestão', [['financeiro', 'dollar', 'Financeiro'], ['estoque', 'bag', 'Estoque de peças']]],
    ['Sistema', [['equipe', 'key', 'Usuários e acessos'], ['dados', 'db', 'Banco de dados e fases']]]
  ],
  cliente: [
    ['Meu espaço', [['inicio', 'home', 'Início'], ['novo', 'plus', 'Abrir chamado'], ['minhas', 'wrench', 'Minhas ordens de serviço'], ['meq', 'box', 'Meus equipamentos']]],
    ['Documentos', [['pmocdoc', 'shield', 'PMOC e laudos'], ['orc', 'file', 'Orçamentos'], ['fin', 'dollar', 'Faturas']]]
  ]
};
const badges = () => ({ chamados: S.D.chamados.length, os: S.D.os.filter(isLate).length });
function side() {
  const b = badges(), isA = S.role === 'admin', c = cli(S.cliId);
  const nav = NAV[S.role].map(([g, items]) => `<h6>${g}</h6>` + items.map(([r, i, l]) => `<button data-a="go" data-r="${r}" class="${S.route === r ? 'on' : ''}">${ic(i)}<span>${l}</span>${isA && b[r] ? `<span class="badge ${r === 'os' ? 'red' : ''}">${b[r]}</span>` : ''}</button>`).join('')).join('');
  return `<aside class="side ${S.side ? 'open' : ''}"><div class="brand">${logoImg(40, true)}<small>${isA ? 'Gestão operacional' : 'Área do cliente'}</small></div><nav class="nav">${nav}</nav>
  <div class="me"><div class="who"><div class="av">${isA ? 'AD' : c.nome.split(' ').slice(0, 2).map(x => x[0]).join('')}</div><div style="min-width:0"><div style="color:#fff;font-weight:500;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${isA ? 'Administrador' : esc(c.contato)}</div><div class="xs" style="color:#7F93AB;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${isA ? 'Mecânica do Ar' : esc(c.nome)}</div></div></div>
  ${isA ? '' : `<div class="demo">Protótipo: cliente</div><select data-in="cliSel" aria-label="Cliente de demonstração">${S.D.clientes.map(x => `<option value="${x.id}" ${x.id === S.cliId ? 'selected' : ''}>${esc(x.nome)}</option>`).join('')}</select>`}<div class="demo">Protótipo: ver como</div><select data-in="role" aria-label="Ver o sistema como"><option value="admin" ${isA ? 'selected' : ''}>Administrador</option><option value="tecnico">Técnico (celular)</option><option value="cliente" ${!isA ? 'selected' : ''}>Cliente</option></select>
  <button class="btn sm dark" data-a="logout">${ic('out')}Sair</button></div></aside>`;
}
function topBar() {
  const isA = S.role === 'admin', n = isA ? S.D.chamados.length : S.D.os.filter(o => o.cli === S.cliId && o.st === 'Aguardando aprovação').length;
  return `<div class="top"><button class="icb menu" data-a="toggleSide" aria-label="Menu">${ic('menu')}</button>
  ${isA ? `<button class="sbox" data-a="palette">${ic('search')}<span class="hide-s">Buscar OS, cliente ou equipamento. Ex.: "chiller hospital atrasada"</span><kbd class="hide-s">Ctrl K</kbd></button>` : `<div class="sp"><b style="font:600 20px var(--disp);letter-spacing:.04em;text-transform:uppercase">${esc(cli(S.cliId).nome)}</b></div>`}
  <span class="sp"></span><a class="btn sm hide-s" href="https://mecanicadoar.com" target="_blank" rel="noopener">${ic('link')}Site</a>
  <button class="icb" data-a="notif" aria-label="Avisos">${ic('bell')}${n ? `<i>${n}</i>` : ''}</button></div>`;
}
function shell() {
  const v = VIEWS[S.role][S.route] || (() => '<div class="empty">Tela não encontrada.</div>');
  return `<div class="app">${side()}<div class="main">${topBar()}<div class="content" id="content">${v()}</div></div></div>`;
}
function render() {
  const root = $('#root');
  if (!S.role) root.innerHTML = loginView();
  else if (S.role === 'tecnico') root.innerHTML = techView();
  else root.innerHTML = shell();
  if (S.role === 'tecnico') initSig();
  try { window.claude?.hot?.snapshot(() => ({ role: S.role, route: S.route, param: S.param })); } catch (e) { }
}
function go(r, p) { S.route = r; S.param = p ?? null; S.q = ''; S.f = {}; S.side = false; closeDrawer(); closeModal(); render(); const c = $('#content'); c && (c.scrollTop = 0); }
function setRole(r) { S.role = r; S.route = r === 'admin' ? 'dashboard' : r === 'cliente' ? 'inicio' : 'hoje'; S.param = null; S.tech.os = null; closeDrawer(); closeModal(); render(); const c = $('#content'); c && (c.scrollTop = 0); }

/* ---------- login ---------- */
function loginView() {
  const eq = S.loginTab === 'equipe', w = S.D.empresa;
  return `<div class="login"><section class="lv"><div class="grid"></div><svg class="gear" viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-linecap="round"><circle cx="24" cy="24" r="12" stroke-width=".8"/><circle cx="24" cy="24" r="4.5" stroke-width=".8"/>${Array.from({ length: 8 }, (_, i) => { const a = i * Math.PI / 4; return `<path d="M${24 + Math.cos(a) * 12} ${24 + Math.sin(a) * 12}L${24 + Math.cos(a) * 16} ${24 + Math.sin(a) * 16}" stroke-width="2.2"/>`; }).join('')}</svg>
    <div class="row" style="gap:12px;align-items:center">${logoImg(56, true)}<small style="color:#7F93AB;max-width:140px;line-height:1.3">Engenharia de climatização e PMOC</small></div>
    <h1>Cada equipamento, <em>cada serviço</em> e cada laudo, em um só lugar.</h1>
    <p>Acompanhe ordens de serviço em tempo real, abra chamados em segundos e baixe os documentos do seu PMOC quando precisar.</p>
    <div class="feat"><div><b>Chamado em segundos</b><span>Escaneie o QR do equipamento ou escolha o sintoma.</span></div><div><b>Acompanhe o técnico</b><span>Do deslocamento ao relatório assinado.</span></div><div><b>PMOC em dia</b><span>Laudos, ART e agenda de rotinas.</span></div></div></section>
  <section class="lf"><form class="lbox" id="lf" autocomplete="on"><div><h2>Entrar</h2><p class="mut">Use o acesso criado pela Mecânica do Ar.</p></div>
    <div class="seg" role="tablist"><button type="button" role="tab" class="${eq ? '' : 'on'}" data-a="loginTab" data-t="cliente">Sou cliente</button><button type="button" role="tab" class="${eq ? 'on' : ''}" data-a="loginTab" data-t="equipe">Sou da equipe</button></div>
    <label class="field"><span>${eq ? 'E-mail corporativo' : 'E-mail ou CNPJ'}</span><input class="in" id="lg-user" name="user" autocomplete="username" placeholder="${eq ? 'nome@mecanicadoar.com' : 'seu e-mail ou 00.000.000/0000-00'}"></label>
    <label class="field"><span>Senha</span><input class="in" id="lg-pass" name="pass" type="password" autocomplete="current-password" placeholder="Sua senha"></label>
    <div class="row"><button class="btn pri sp" style="justify-content:center" type="submit">Entrar</button></div>
    <div class="row sm"><a href="#" data-a="forgot">Esqueci minha senha</a><span class="sp"></span><span class="mut">Primeiro acesso? Peça ao atendimento.</span></div>
    <div class="demo-box"><small>Protótipo: entrar direto como</small>
      <button type="button" class="btn" data-a="demo" data-r="cliente"><span>Cliente · Frigorífico Pampa Sul</span>${ic('chev')}</button>
      <button type="button" class="btn" data-a="demo" data-r="admin"><span>Administrador · gestão completa</span>${ic('chev')}</button>
      <button type="button" class="btn" data-a="demo" data-r="tecnico"><span>Técnico · app no celular</span>${ic('chev')}</button></div>
    <div class="row sm mut"><a href="https://mecanicadoar.com" target="_blank" rel="noopener">Voltar ao site</a><span class="sp"></span><span>WhatsApp ${w.wpp}</span></div></form></section></div>`;
}

/* ---------- ações globais ---------- */
Object.assign(ACTIONS, {
  go: el => go(el.dataset.r, el.dataset.p), toggleSide: () => { S.side = !S.side; render(); }, closeDrawer, closeModal,
  logout: () => { S.role = null; closeDrawer(); closeModal(); render(); },
  loginTab: el => { S.loginTab = el.dataset.t; render(); }, demo: el => setRole(el.dataset.r),
  forgot: () => toast('No sistema real, enviamos um link de redefinição por e-mail ou WhatsApp.'),
  notif: () => {
    const items = S.role === 'admin' ? [['alert', 'Fatura FAT-2601 vencida há 16 dias (Rede Mercado Rio Grande)'], ['shield', 'ART do Frigorífico Pampa Sul vence em 14 dias'], ['bag', 'Gás R404A e contator 40 A abaixo do mínimo'], ['inbox', S.D.chamados.length + ' chamados novos aguardando triagem']] :
      [['wrench', 'Técnico Rafael está em execução na OS-2026-0431'], ['file', 'Há orçamentos aguardando a sua aprovação'], ['shield', 'Laudo PMOC de novembro disponível para download']];
    openModal(modalBox('Avisos', `<div class="list">${items.map(([i, t]) => `<div class="li">${ic(i)}<div class="t">${esc(t)}</div></div>`).join('')}</div>`));
  }
});
Object.assign(INPUTS, { role: el => setRole(el.value) });

document.addEventListener('click', e => {
  const t = e.target.closest('[data-a]');
  if (t) { if (t.tagName === 'A' && t.getAttribute('href') === '#') e.preventDefault(); const f = ACTIONS[t.dataset.a]; f && f(t, e); return; }
  if (e.target.id === 'drawer-wrap') closeDrawer();
  if (e.target.id === 'modal-wrap') closeModal();
});
document.addEventListener('input', e => { const t = e.target.closest('[data-in]'); t && INPUTS[t.dataset.in] && INPUTS[t.dataset.in](t, e); });
document.addEventListener('change', e => { const t = e.target.closest('[data-ch]'); t && INPUTS[t.dataset.ch] && INPUTS[t.dataset.ch](t, e); });
document.addEventListener('submit', e => {
  e.preventDefault();
  if (e.target.id === 'lf') { const u = norm($('#lg-user').value); setRole(S.loginTab === 'equipe' ? (/tec|diego|rafael|tiago|marcos/.test(u) ? 'tecnico' : 'admin') : 'cliente'); }
  else if (e.target.dataset.sub && ACTIONS[e.target.dataset.sub]) ACTIONS[e.target.dataset.sub](e.target, e);
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') { closeModal(); closeDrawer(); }
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k' && S.role === 'admin') { e.preventDefault(); ACTIONS.palette(); }
});

function boot() {
  S.D = structuredClone(DATA);
  const h = window.claude?.hot?.data;
  if (h && h.role) { S.role = h.role; S.route = h.route; S.param = h.param; }
  render();
}
