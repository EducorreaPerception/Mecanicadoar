/* Dados fictícios de demonstração. Cada coleção abaixo vira uma tabela no banco (ver aba "Banco de dados"). */
const dIso = o => { const d = new Date(2026, 11, 18 + o); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
const TODAY = dIso(0);

const DATA = {
  empresa: { nome: 'Mecânica do Ar', razao: 'Marlon Giovâni da Silva Dias e Cia Ltda', cnpj: '18.970.213/0001-01', crea: 'CREA 212754/RS', end: 'Rua Marcílio Dias, 1940, Centro, Pelotas/RS', wpp: '(53) 98427-1137', fixo: '(53) 3305-6501', wppRaw: '5553984271137', site: 'mecanicadoar.com' },

  tecnicos: [
    { id: 'T1', nome: 'Diego Farias', equipe: 'Climatização', cor: '#12A8DC' },
    { id: 'T2', nome: 'Rafael Quintana', equipe: 'Refrigeração industrial', cor: '#5B5BD6' },
    { id: 'T3', nome: 'Tiago Brum', equipe: 'PMOC e preventivas', cor: '#14885F' },
    { id: 'T4', nome: 'Marcos Lemes', equipe: 'Instalações', cor: '#B96F08' }
  ],

  clientes: [
    { id: 'C01', nome: 'Frigorífico Pampa Sul', doc: '11.222.333/0001-44', seg: 'Industrial', cidade: 'Pelotas', contato: 'Sandra Becker', cargo: 'Gerente de manutenção', tel: '(53) 99100-1001', email: 'manutencao@pampasul.exemplo', plano: 'PMOC Premium', mensal: 18400, unidades: [{ id: 'U01', nome: 'Planta principal', end: 'Distrito Industrial' }, { id: 'U02', nome: 'Câmaras de expedição', end: 'BR-116, km 512' }] },
    { id: 'C02', nome: 'Hospital Santa Aurora', doc: '22.333.444/0001-55', seg: 'Hospitalar', cidade: 'Pelotas', contato: 'Alberto Lemos', cargo: 'Engenharia clínica', tel: '(53) 99100-1002', email: 'engclinica@santaaurora.exemplo', plano: 'PMOC Crítico 24h', mensal: 24900, unidades: [{ id: 'U03', nome: 'Bloco cirúrgico', end: 'Centro' }, { id: 'U04', nome: 'Ambulatório', end: 'Centro' }] },
    { id: 'C03', nome: 'Rede Mercado Rio Grande', doc: '33.444.555/0001-66', seg: 'Varejo', cidade: 'Rio Grande', contato: 'Paulo Nunes', cargo: 'Coordenador de lojas', tel: '(53) 99100-1003', email: 'lojas@mercadorg.exemplo', plano: 'PMOC Plus', mensal: 9800, unidades: [{ id: 'U05', nome: 'Loja Centro', end: 'Rio Grande' }, { id: 'U06', nome: 'Loja Cassino', end: 'Rio Grande' }, { id: 'U07', nome: 'Centro de distribuição', end: 'Rio Grande' }] },
    { id: 'C04', nome: 'Colégio Horizonte', doc: '44.555.666/0001-77', seg: 'Educação', cidade: 'Pelotas', contato: 'Marta Gomes', cargo: 'Direção administrativa', tel: '(53) 99100-1004', email: 'adm@horizonte.exemplo', plano: 'PMOC Essencial', mensal: 4300, unidades: [{ id: 'U08', nome: 'Campus único', end: 'Areal' }] },
    { id: 'C05', nome: 'Calçados Veredas S.A.', doc: '55.666.777/0001-88', seg: 'Industrial', cidade: 'São Lourenço do Sul', contato: 'Everton Pires', cargo: 'Supervisor de utilidades', tel: '(53) 99100-1005', email: 'utilidades@veredas.exemplo', plano: 'PMOC Premium', mensal: 12700, unidades: [{ id: 'U09', nome: 'Fábrica', end: 'Zona industrial' }, { id: 'U10', nome: 'Administrativo', end: 'Centro' }] },
    { id: 'C06', nome: 'Ed. Atlântico Business', doc: '66.777.888/0001-99', seg: 'Condomínio comercial', cidade: 'Pelotas', contato: 'Cláudia Reis', cargo: 'Síndica', tel: '(53) 99100-1006', email: 'sindica@atlantico.exemplo', plano: 'PMOC Essencial', mensal: 3600, unidades: [{ id: 'U11', nome: 'Torre', end: 'Centro' }] },
    { id: 'C07', nome: 'Clínica Sorriso Vital', doc: '77.888.999/0001-00', seg: 'Saúde', cidade: 'Pelotas', contato: 'Dra. Helena Prado', cargo: 'Sócia-administradora', tel: '(53) 99100-1007', email: 'contato@sorrisovital.exemplo', plano: 'PMOC Essencial', mensal: 2100, unidades: [{ id: 'U12', nome: 'Sede', end: 'Três Vendas' }] },
    { id: 'C08', nome: 'Cooperativa AgroPampa', doc: '88.999.000/0001-11', seg: 'Agro', cidade: 'Capão do Leão', contato: 'Ivo Schmidt', cargo: 'Gerente operacional', tel: '(53) 99100-1008', email: 'operacoes@agropampa.exemplo', plano: 'Avulso', mensal: 0, unidades: [{ id: 'U13', nome: 'Sede', end: 'Capão do Leão' }, { id: 'U14', nome: 'Armazém 2', end: 'Capão do Leão' }] },
    { id: 'C09', nome: 'Residência Família Moreira', doc: '***.***.***-**', seg: 'Residencial', cidade: 'Pelotas', contato: 'Renata Moreira', cargo: 'Proprietária', tel: '(53) 99100-1009', email: 'renata@exemplo.com', plano: 'Avulso', mensal: 0, unidades: [{ id: 'U15', nome: 'Casa', end: 'Laranjal' }] }
  ],

  equipamentos: [
    { id: 'EQ-001', tipo: 'Chiller', marca: 'Carrier', modelo: '30RB', cap: '120 TR', cli: 'C02', un: 'U03', local: 'Casa de máquinas', ult: dIso(-18), prox: dIso(12), st: 'OK' },
    { id: 'EQ-002', tipo: 'Fancoil', marca: 'Trane', modelo: 'Modular 12', cap: '12 TR', cli: 'C02', un: 'U03', local: 'Centro cirúrgico 1', ult: dIso(-18), prox: dIso(12), st: 'OK' },
    { id: 'EQ-003', tipo: 'Câmara fria', marca: 'Bitzer', modelo: 'Compressor 4VES', cap: '-18 °C', cli: 'C01', un: 'U02', local: 'Câmara 3', ult: dIso(-35), prox: dIso(-5), st: 'Atenção' },
    { id: 'EQ-004', tipo: 'Túnel de congelamento', marca: 'Copeland', modelo: 'ZF48', cap: '-35 °C', cli: 'C01', un: 'U01', local: 'Linha de abate', ult: dIso(-10), prox: dIso(20), st: 'OK' },
    { id: 'EQ-005', tipo: 'Self contained', marca: 'Springer Carrier', modelo: '40RB', cap: '15 TR', cli: 'C03', un: 'U05', local: 'Salão de vendas', ult: dIso(-40), prox: dIso(-8), st: 'Parado' },
    { id: 'EQ-006', tipo: 'Split piso-teto', marca: 'Daikin', modelo: 'Inverter 60k', cap: '60.000 BTU/h', cli: 'C03', un: 'U06', local: 'Padaria', ult: dIso(-20), prox: dIso(10), st: 'OK' },
    { id: 'EQ-007', tipo: 'VRF', marca: 'LG', modelo: 'Multi V5', cap: '22 HP', cli: 'C05', un: 'U10', local: 'Cobertura', ult: dIso(-12), prox: dIso(18), st: 'OK' },
    { id: 'EQ-008', tipo: 'Split hi-wall', marca: 'Samsung', modelo: 'WindFree 18k', cap: '18.000 BTU/h', cli: 'C04', un: 'U08', local: 'Sala 12', ult: dIso(-30), prox: dIso(0), st: 'OK' },
    { id: 'EQ-009', tipo: 'Cassete', marca: 'Midea', modelo: 'Cassete 36k', cap: '36.000 BTU/h', cli: 'C04', un: 'U08', local: 'Auditório', ult: dIso(-30), prox: dIso(0), st: 'Atenção' },
    { id: 'EQ-010', tipo: 'Torre de resfriamento', marca: 'Alfa Laval', modelo: 'TR-80', cap: '80 TR', cli: 'C05', un: 'U09', local: 'Pátio técnico', ult: dIso(-25), prox: dIso(5), st: 'OK' },
    { id: 'EQ-011', tipo: 'Chiller', marca: 'York', modelo: 'YCAL', cap: '90 TR', cli: 'C06', un: 'U11', local: 'Cobertura', ult: dIso(-45), prox: dIso(-15), st: 'Atenção' },
    { id: 'EQ-012', tipo: 'Split cassete', marca: 'Gree', modelo: 'U-Match 24k', cap: '24.000 BTU/h', cli: 'C07', un: 'U12', local: 'Consultório 2', ult: dIso(-22), prox: dIso(8), st: 'OK' },
    { id: 'EQ-013', tipo: 'Câmara de resfriados', marca: 'Danfoss', modelo: 'MT64', cap: '+4 °C', cli: 'C08', un: 'U14', local: 'Armazém 2', ult: dIso(-60), prox: dIso(-30), st: 'Atenção' },
    { id: 'EQ-014', tipo: 'Split hi-wall', marca: 'Elgin', modelo: 'Eco 12k', cap: '12.000 BTU/h', cli: 'C09', un: 'U15', local: 'Quarto casal', ult: dIso(-100), prox: dIso(30), st: 'OK' },
    { id: 'EQ-015', tipo: 'Fancoil', marca: 'Trane', modelo: 'Modular 8', cap: '8 TR', cli: 'C02', un: 'U04', local: 'Corredor ambulatório', ult: dIso(-15), prox: dIso(15), st: 'OK' },
    { id: 'EQ-016', tipo: 'Self contained', marca: 'Trane', modelo: 'Odyssey 20', cap: '20 TR', cli: 'C03', un: 'U07', local: 'Área de expedição', ult: dIso(-28), prox: dIso(2), st: 'OK' }
  ],

  /* st: Aberta, Agendada, Em deslocamento, Em execução, Aguardando peça, Aguardando aprovação, Concluída, Faturada */
  os: [
    { id: 'OS-2026-0431', cli: 'C01', un: 'U02', eq: 'EQ-003', tipo: 'Emergência', prio: 3, st: 'Em execução', tec: 'T2', ag: dIso(0), hora: '08:00', origem: 'Portal', desc: 'Câmara 3 não mantém temperatura, subiu para -9 °C. Risco de perda de produto congelado.', valor: 4800, aberta: dIso(0) },
    { id: 'OS-2026-0430', cli: 'C02', un: 'U03', eq: 'EQ-001', tipo: 'Preventiva', prio: 2, st: 'Agendada', tec: 'T3', ag: dIso(0), hora: '09:30', origem: 'PMOC automático', desc: 'Preventiva mensal do chiller do bloco cirúrgico conforme plano PMOC. Limpeza de condensador e análise de óleo.', valor: 0, aberta: dIso(-10) },
    { id: 'OS-2026-0429', cli: 'C03', un: 'U05', eq: 'EQ-005', tipo: 'Corretiva', prio: 2, st: 'Aguardando peça', tec: 'T1', ag: dIso(-2), hora: '14:00', origem: 'WhatsApp', desc: 'Self contained da loja centro desligou, disjuntor desarma ao ligar o compressor. Contator queimado.', valor: 2350, aberta: dIso(-5) },
    { id: 'OS-2026-0428', cli: 'C04', un: 'U08', eq: 'EQ-009', tipo: 'Corretiva', prio: 1, st: 'Agendada', tec: 'T1', ag: dIso(0), hora: '14:00', origem: 'Portal', desc: 'Cassete do auditório pingando água no forro, dreno provavelmente entupido.', valor: 380, aberta: dIso(-1) },
    { id: 'OS-2026-0427', cli: 'C06', un: 'U11', eq: 'EQ-011', tipo: 'Preventiva', prio: 1, st: 'Aberta', tec: 'T3', ag: dIso(1), hora: '08:00', origem: 'PMOC automático', desc: 'Preventiva trimestral do chiller da torre, vencida há 15 dias. Higienização e teste de pressostatos.', valor: 0, aberta: dIso(-15) },
    { id: 'OS-2026-0426', cli: 'C05', un: 'U09', eq: 'EQ-010', tipo: 'Preventiva', prio: 1, st: 'Agendada', tec: 'T3', ag: dIso(5), hora: '08:00', origem: 'PMOC automático', desc: 'Limpeza da torre de resfriamento e tratamento de água. Inspeção de ventilador e motor.', valor: 0, aberta: dIso(-3) },
    { id: 'OS-2026-0425', cli: 'C08', un: 'U14', eq: 'EQ-013', tipo: 'Corretiva', prio: 2, st: 'Aguardando aprovação', tec: 'T2', ag: dIso(-1), hora: '10:00', origem: 'Telefone', desc: 'Câmara de resfriados do armazém 2 com ruído e vibração no compressor. Orçamento de troca de válvula enviado.', valor: 7200, aberta: dIso(-6) },
    { id: 'OS-2026-0424', cli: 'C07', un: 'U12', eq: 'EQ-012', tipo: 'Corretiva', prio: 1, st: 'Concluída', tec: 'T1', ag: dIso(-2), hora: '11:00', origem: 'Portal', desc: 'Split do consultório 2 gelando pouco. Carga de gás e limpeza da serpentina.', valor: 690, aberta: dIso(-4) },
    { id: 'OS-2026-0423', cli: 'C09', un: 'U15', eq: 'EQ-014', tipo: 'Preventiva', prio: 0, st: 'Faturada', tec: 'T1', ag: dIso(-9), hora: '15:00', origem: 'WhatsApp', desc: 'Higienização completa do split hi-wall com bactericida.', valor: 260, aberta: dIso(-12) },
    { id: 'OS-2026-0422', cli: 'C02', un: 'U04', eq: 'EQ-015', tipo: 'Corretiva', prio: 3, st: 'Concluída', tec: 'T3', ag: dIso(-3), hora: '06:30', origem: 'Portal', desc: 'Fancoil do corredor do ambulatório sem vazão de ar, correia rompida. Ambiente crítico, atendimento prioritário.', valor: 1450, aberta: dIso(-3) },
    { id: 'OS-2026-0421', cli: 'C03', un: 'U07', eq: 'EQ-016', tipo: 'Preventiva', prio: 1, st: 'Concluída', tec: 'T3', ag: dIso(-4), hora: '08:00', origem: 'PMOC automático', desc: 'Preventiva mensal do self do CD: troca de filtros, limpeza de serpentina, medição de corrente.', valor: 0, aberta: dIso(-14) },
    { id: 'OS-2026-0420', cli: 'C05', un: 'U10', eq: 'EQ-007', tipo: 'Instalação', prio: 0, st: 'Agendada', tec: 'T4', ag: dIso(3), hora: '08:00', origem: 'Portal', desc: 'Instalação de 3 evaporadoras no VRF para nova sala de reunião do administrativo.', valor: 18900, aberta: dIso(-9) },
    { id: 'OS-2026-0419', cli: 'C01', un: 'U01', eq: 'EQ-004', tipo: 'Corretiva', prio: 2, st: 'Faturada', tec: 'T2', ag: dIso(-8), hora: '07:00', origem: 'Telefone', desc: 'Vazamento de gás R404A no túnel de congelamento, recarga e solda no evaporador.', valor: 5600, aberta: dIso(-9) },
    { id: 'OS-2026-0418', cli: 'C06', un: 'U11', eq: 'EQ-011', tipo: 'Orçamento', prio: 0, st: 'Concluída', tec: 'T4', ag: dIso(-6), hora: '16:00', origem: 'WhatsApp', desc: 'Visita técnica para orçamento de retrofit do chiller e substituição de bomba.', valor: 0, aberta: dIso(-8) }
  ],

  chamados: [
    { id: 'CH-0192', cli: 'C03', un: 'U06', eq: 'EQ-006', desc: 'O split da padaria está fazendo muito barulho e vibrando, começou hoje cedo.', origem: 'Portal', quando: 'há 12 min' },
    { id: 'CH-0191', cli: 'C05', un: 'U10', eq: '', desc: 'Sala da diretoria sem gelar, acho que está sem gás. Temos reunião importante amanhã.', origem: 'Portal', quando: 'há 38 min' },
    { id: 'CH-0190', cli: 'C02', un: 'U03', eq: 'EQ-002', desc: 'Fancoil do centro cirúrgico 1 com alarme de filtro saturado e sala acima da temperatura.', origem: 'Portal', quando: 'há 1 h' },
    { id: 'CH-0189', cli: 'C09', un: 'U15', eq: 'EQ-014', desc: 'Quero um orçamento para limpeza do ar do quarto, está com cheiro ruim.', origem: 'WhatsApp', quando: 'há 3 h' }
  ],

  orcamentos: [
    { id: 'ORC-0318', cli: 'C08', titulo: 'Troca de válvula de expansão e revisão do compressor', valor: 7200, st: 'Enviado', val: dIso(6), os: 'OS-2026-0425' },
    { id: 'ORC-0317', cli: 'C06', titulo: 'Retrofit do chiller e substituição da bomba de água gelada', valor: 86400, st: 'Rascunho', val: dIso(12), os: 'OS-2026-0418' },
    { id: 'ORC-0316', cli: 'C05', titulo: 'Instalação de 3 evaporadoras no VRF', valor: 18900, st: 'Aprovado', val: dIso(-3), os: 'OS-2026-0420' },
    { id: 'ORC-0315', cli: 'C03', titulo: 'Substituição do contator e reparo elétrico do self', valor: 2350, st: 'Aprovado', val: dIso(-5), os: 'OS-2026-0429' },
    { id: 'ORC-0314', cli: 'C04', titulo: 'Troca de 6 splits por inverter', valor: 21500, st: 'Recusado', val: dIso(-20), os: '' },
    { id: 'ORC-0313', cli: 'C01', titulo: 'Automação e telemetria das câmaras 1 a 4', valor: 34800, st: 'Enviado', val: dIso(15), os: '' }
  ],

  contratos: [
    { id: 'CT-021', cli: 'C02', plano: 'PMOC Crítico 24h', mensal: 24900, ini: '2025-03-01', fim: '2027-02-28', reaj: 'IPCA', proxReaj: dIso(70), eqs: 3, sla: '2 h' },
    { id: 'CT-018', cli: 'C01', plano: 'PMOC Premium', mensal: 18400, ini: '2024-11-01', fim: '2026-12-31', reaj: 'IGP-M', proxReaj: dIso(13), eqs: 2, sla: '4 h' },
    { id: 'CT-024', cli: 'C05', plano: 'PMOC Premium', mensal: 12700, ini: '2025-08-01', fim: '2027-07-31', reaj: 'IPCA', proxReaj: dIso(225), eqs: 2, sla: '4 h' },
    { id: 'CT-016', cli: 'C03', plano: 'PMOC Plus', mensal: 9800, ini: '2024-06-01', fim: '2027-05-31', reaj: 'IPCA', proxReaj: dIso(165), eqs: 3, sla: '8 h' },
    { id: 'CT-027', cli: 'C04', plano: 'PMOC Essencial', mensal: 4300, ini: '2026-02-01', fim: '2027-01-31', reaj: 'IPCA', proxReaj: dIso(44), eqs: 2, sla: '24 h' },
    { id: 'CT-019', cli: 'C06', plano: 'PMOC Essencial', mensal: 3600, ini: '2025-01-01', fim: '2026-12-31', reaj: 'IGP-M', proxReaj: dIso(13), eqs: 1, sla: '24 h' },
    { id: 'CT-029', cli: 'C07', plano: 'PMOC Essencial', mensal: 2100, ini: '2026-05-01', fim: '2027-04-30', reaj: 'IPCA', proxReaj: dIso(134), eqs: 1, sla: '24 h' }
  ],

  /* PMOC por unidade: rotina, conformidade (%), vigências */
  pmoc: [
    { cli: 'C02', un: 'U03', rot: 'Mensal', conf: 98, art: 'ART 2026/041822', artVal: dIso(180), laudo: dIso(-40), qai: dIso(90), pend: 0 },
    { cli: 'C02', un: 'U04', rot: 'Mensal', conf: 96, art: 'ART 2026/041822', artVal: dIso(180), laudo: dIso(-40), qai: dIso(90), pend: 1 },
    { cli: 'C01', un: 'U01', rot: 'Mensal', conf: 91, art: 'ART 2025/039410', artVal: dIso(14), laudo: dIso(-200), qai: dIso(-10), pend: 3 },
    { cli: 'C01', un: 'U02', rot: 'Quinzenal', conf: 78, art: 'ART 2025/039410', artVal: dIso(14), laudo: dIso(-200), qai: dIso(-10), pend: 5 },
    { cli: 'C03', un: 'U05', rot: 'Mensal', conf: 72, art: 'ART 2026/040133', artVal: dIso(120), laudo: dIso(-90), qai: dIso(40), pend: 4 },
    { cli: 'C03', un: 'U06', rot: 'Mensal', conf: 94, art: 'ART 2026/040133', artVal: dIso(120), laudo: dIso(-90), qai: dIso(40), pend: 1 },
    { cli: 'C03', un: 'U07', rot: 'Mensal', conf: 97, art: 'ART 2026/040133', artVal: dIso(120), laudo: dIso(-90), qai: dIso(40), pend: 0 },
    { cli: 'C04', un: 'U08', rot: 'Trimestral', conf: 83, art: 'ART 2026/040977', artVal: dIso(200), laudo: dIso(-60), qai: dIso(25), pend: 2 },
    { cli: 'C05', un: 'U09', rot: 'Mensal', conf: 95, art: 'ART 2026/041201', artVal: dIso(240), laudo: dIso(-30), qai: dIso(120), pend: 1 },
    { cli: 'C06', un: 'U11', rot: 'Trimestral', conf: 64, art: 'ART 2025/038120', artVal: dIso(-3), laudo: dIso(-330), qai: dIso(-45), pend: 6 },
    { cli: 'C07', un: 'U12', rot: 'Trimestral', conf: 92, art: 'ART 2026/041610', artVal: dIso(260), laudo: dIso(-20), qai: dIso(160), pend: 0 }
  ],

  receber: [
    { id: 'FAT-2611', cli: 'C02', desc: 'Contrato PMOC dezembro', valor: 24900, venc: dIso(8), st: 'A vencer', forma: 'Boleto', nf: 'NF 1842' },
    { id: 'FAT-2610', cli: 'C01', desc: 'Contrato PMOC dezembro', valor: 18400, venc: dIso(5), st: 'A vencer', forma: 'Boleto', nf: 'NF 1841' },
    { id: 'FAT-2609', cli: 'C05', desc: 'Contrato PMOC dezembro', valor: 12700, venc: dIso(5), st: 'A vencer', forma: 'Pix', nf: 'NF 1840' },
    { id: 'FAT-2608', cli: 'C03', desc: 'Contrato PMOC dezembro', valor: 9800, venc: dIso(2), st: 'A vencer', forma: 'Boleto', nf: 'NF 1839' },
    { id: 'FAT-2601', cli: 'C03', desc: 'Contrato PMOC novembro', valor: 9800, venc: dIso(-16), st: 'Vencida', forma: 'Boleto', nf: 'NF 1801' },
    { id: 'FAT-2603', cli: 'C06', desc: 'Contrato PMOC novembro', valor: 3600, venc: dIso(-11), st: 'Vencida', forma: 'Boleto', nf: 'NF 1803' },
    { id: 'FAT-2602', cli: 'C01', desc: 'OS-2026-0419 Corretiva túnel', valor: 5600, venc: dIso(-4), st: 'Paga', forma: 'Pix', nf: 'NF 1820' },
    { id: 'FAT-2598', cli: 'C02', desc: 'Contrato PMOC novembro', valor: 24900, venc: dIso(-20), st: 'Paga', forma: 'Boleto', nf: 'NF 1798' },
    { id: 'FAT-2597', cli: 'C04', desc: 'Contrato PMOC novembro', valor: 4300, venc: dIso(-18), st: 'Paga', forma: 'Pix', nf: 'NF 1797' },
    { id: 'FAT-2612', cli: 'C09', desc: 'OS-2026-0423 Higienização', valor: 260, venc: dIso(-7), st: 'Paga', forma: 'Pix', nf: 'NF 1830' }
  ],
  pagar: [
    { id: 'DP-901', forn: 'Distribuidora Frio Sul', desc: 'Gás R404A e R410A, 12 cilindros', valor: 8600, venc: dIso(4), st: 'A vencer' },
    { id: 'DP-902', forn: 'Folha e encargos', desc: 'Salários e FGTS de dezembro', valor: 41200, venc: dIso(2), st: 'A vencer' },
    { id: 'DP-899', forn: 'Combustível e frota', desc: 'Cartão frota novembro', valor: 5400, venc: dIso(-3), st: 'Paga' },
    { id: 'DP-903', forn: 'Seguro e CREA', desc: 'Anuidade e ART mensal', valor: 1850, venc: dIso(9), st: 'A vencer' },
    { id: 'DP-897', forn: 'Peças e componentes', desc: 'Contatores, capacitores, correias', valor: 3720, venc: dIso(-6), st: 'Paga' },
    { id: 'DP-904', forn: 'Aluguel e utilidades', desc: 'Sede e galpão', valor: 7300, venc: dIso(11), st: 'A vencer' }
  ],
  fluxo: [
    { m: 'Jul', r: 98200, d: 81400 }, { m: 'Ago', r: 104500, d: 84900 }, { m: 'Set', r: 101300, d: 88200 },
    { m: 'Out', r: 112800, d: 90100 }, { m: 'Nov', r: 118400, d: 93600 }, { m: 'Dez', r: 126900, d: 96400 }
  ],

  estoque: [
    { sku: 'GAS-404A', nome: 'Gás refrigerante R404A', un: 'kg', qtd: 18, min: 25, custo: 142 },
    { sku: 'GAS-410A', nome: 'Gás refrigerante R410A', un: 'kg', qtd: 31, min: 20, custo: 118 },
    { sku: 'GAS-032', nome: 'Gás refrigerante R32', un: 'kg', qtd: 14, min: 10, custo: 135 },
    { sku: 'CNT-40A', nome: 'Contator tripolar 40 A', un: 'un', qtd: 3, min: 5, custo: 168 },
    { sku: 'CAP-35', nome: 'Capacitor de marcha 35 µF', un: 'un', qtd: 22, min: 10, custo: 38 },
    { sku: 'COR-B72', nome: 'Correia B72', un: 'un', qtd: 6, min: 4, custo: 54 },
    { sku: 'FLT-G4', nome: 'Filtro G4 592x592', un: 'un', qtd: 40, min: 30, custo: 46 },
    { sku: 'BAC-5L', nome: 'Bactericida para higienização 5 L', un: 'un', qtd: 9, min: 6, custo: 210 },
    { sku: 'VLV-EXP', nome: 'Válvula de expansão termostática', un: 'un', qtd: 2, min: 3, custo: 920 },
    { sku: 'TUB-CU', nome: 'Tubo de cobre 3/8 (rolo 15 m)', un: 'rl', qtd: 7, min: 4, custo: 395 }
  ],

  usuarios: [
    { id: 'U-A1', nome: 'Administrador', email: 'admin@mecanicadoar.com', papel: 'Administrador', ult: 'hoje 08:12' },
    { id: 'U-A2', nome: 'Atendimento', email: 'atendimento@mecanicadoar.com', papel: 'Atendimento', ult: 'hoje 07:58' },
    { id: 'U-A3', nome: 'Financeiro', email: 'financeiro@mecanicadoar.com', papel: 'Financeiro', ult: 'ontem' },
    { id: 'U-T1', nome: 'Diego Farias', email: 'diego@mecanicadoar.com', papel: 'Técnico', ult: 'hoje 07:20' },
    { id: 'U-T2', nome: 'Rafael Quintana', email: 'rafael@mecanicadoar.com', papel: 'Técnico', ult: 'hoje 06:55' },
    { id: 'U-C1', nome: 'Sandra Becker', email: 'manutencao@pampasul.exemplo', papel: 'Cliente gestor', cli: 'C01', ult: 'hoje 07:41' },
    { id: 'U-C2', nome: 'Alberto Lemos', email: 'engclinica@santaaurora.exemplo', papel: 'Cliente gestor', cli: 'C02', ult: 'ontem' },
    { id: 'U-C3', nome: 'Paulo Nunes', email: 'lojas@mercadorg.exemplo', papel: 'Cliente gestor', cli: 'C03', ult: 'há 3 dias' }
  ],

  /* checklists por tipo de serviço (modelo de PMOC) */
  checklists: {
    Preventiva: ['Inspeção visual e registro de anormalidades', 'Limpeza ou troca de filtros', 'Limpeza da serpentina evaporadora e condensadora', 'Verificação e limpeza do dreno', 'Medição de tensão e corrente', 'Medição de pressões e temperaturas de operação', 'Higienização com bactericida', 'Teste de termostato e controles'],
    Corretiva: ['Diagnóstico da falha com registro de medições', 'Fotos do equipamento antes do reparo', 'Execução do reparo', 'Teste de funcionamento com carga', 'Limpeza do local de trabalho'],
    Emergência: ['Contenção do risco e isolamento do equipamento', 'Diagnóstico da falha com registro de medições', 'Execução do reparo ou solução provisória', 'Teste de funcionamento com carga', 'Registro de recomendações ao cliente'],
    Instalação: ['Conferência do material e projeto', 'Fixação das unidades', 'Interligação frigorífica e elétrica', 'Teste de estanqueidade e vácuo', 'Carga de gás e partida', 'Treinamento do usuário'],
    'Orçamento': ['Levantamento das condições do equipamento', 'Fotos e medições', 'Lista de materiais e serviços']
  }
};
