/**
 * Declarô — Declaração Guiada por Perfil, "em 15 minutos" (Incremento 3).
 *
 * Diferencial de venda: em vez de jogar o usuário numa lista genérica de
 * documentos, o wizard pergunta quem ele é (CLT, autônomo, MEI, investidor
 * ou misto) e monta um checklist personalizado + roteiro de próximos passos.
 *
 * O perfil e o progresso ficam salvos no Cliente (localStorage existente),
 * então o usuário pode parar no meio e voltar depois.
 *
 * Só dados fictícios nos exemplos. Nenhuma regra fiscal nova: os itens
 * gerados usam as categorias e os documentos que o app já conhece.
 */
import type { ItemChecklist } from '../types';

export type PerfilDeclaracao = 'clt' | 'autonomo' | 'mei' | 'investidor' | 'misto';

export interface GuiaProgresso {
  perfil: PerfilDeclaracao | null;
  /** Passo atual do wizard (1–4). 0 = nunca começou. */
  passoAtual: number;
  concluido: boolean;
  /** Respostas por passo: { rendimentos: string[], deducoes: string[] } */
  respostas: Record<string, string[]>;
  atualizadoEm: string;
}

export function guiaVazio(): GuiaProgresso {
  return {
    perfil: null,
    passoAtual: 0,
    concluido: false,
    respostas: {},
    atualizadoEm: new Date().toISOString(),
  };
}

export interface OpcaoPerfil {
  id: PerfilDeclaracao;
  titulo: string;
  descricao: string;
  /** Tempo estimado e foco do roteiro. */
  destaque: string;
}

export const PERFIS_DECLARACAO: OpcaoPerfil[] = [
  {
    id: 'clt',
    titulo: 'CLT — assalariado',
    descricao: 'Salário com carteira assinada, com informe da empresa e IR retido na fonte.',
    destaque: 'O mais rápido: informe + deduções',
  },
  {
    id: 'autonomo',
    titulo: 'Autônomo / profissional liberal',
    descricao: 'Recebe por RPA ou nota, com livro-caixa e carnê-leão recolhido no ano.',
    destaque: 'Livro-caixa e carnê-leão',
  },
  {
    id: 'mei',
    titulo: 'MEI',
    descricao: 'Microempreendedor individual: DAS pago no ano e informe da pessoa jurídica.',
    destaque: 'DAS + separação PF × PJ',
  },
  {
    id: 'investidor',
    titulo: 'Investidor',
    descricao: 'Ações, fundos, CDB, cripto ou exterior, com informes de bancos e corretoras.',
    destaque: 'Informes de corretoras e DARF',
  },
  {
    id: 'misto',
    titulo: 'Misto — mais de um',
    descricao: 'Combina dois ou mais perfis: salário + autônomo, CLT + investimentos, e por aí vai.',
    destaque: 'Roteiro completo, sem atalho',
  },
];

export const OPCOES_RENDIMENTOS: { id: string; titulo: string; perfis: PerfilDeclaracao[] }[] = [
  { id: 'salario', titulo: 'Salário / CLT', perfis: ['clt', 'misto'] },
  { id: 'autonomo-rpa', titulo: 'Autônomo / RPA / nota fiscal', perfis: ['autonomo', 'misto'] },
  { id: 'mei', titulo: 'Receita como MEI', perfis: ['mei', 'misto'] },
  { id: 'investimentos', titulo: 'Investimentos (ações, fundos, CDB)', perfis: ['investidor', 'misto'] },
  { id: 'aluguel', titulo: 'Aluguel recebido', perfis: ['autonomo', 'investidor', 'misto'] },
  { id: 'pensao', titulo: 'Pensão / aposentadoria', perfis: ['clt', 'misto'] },
];

export const OPCOES_DEDUCOES: { id: string; titulo: string }[] = [
  { id: 'saude', titulo: 'Plano de saúde / consultas / exames' },
  { id: 'educacao', titulo: 'Escola / faculdade / pós (titular ou dependentes)' },
  { id: 'dependentes', titulo: 'Dependentes (filhos, cônjuge, pais)' },
  { id: 'pgbl', titulo: 'Previdência PGBL' },
  { id: 'doacoes', titulo: 'Doações incentivadas (FUMCAD e fundos)' },
  { id: 'pensao-alimenticia', titulo: 'Pensão alimentícia paga' },
];

/** Itens de checklist gerados por perfil — títulos únicos, para não duplicar. */
const ITENS_POR_PERFIL: Record<PerfilDeclaracao, { titulo: string; descricao: string; categoria: string; acao: string }[]> = {
  clt: [
    { titulo: 'Informe de rendimentos da fonte pagadora (CLT)', descricao: 'Salários, INSS e IR retido no ano.', categoria: 'Rendimentos', acao: 'Pedir o informe ao RH ou baixar no portal da empresa.' },
    { titulo: 'Informe de rendimentos de bancos e corretoras', descricao: 'Saldos e rendimentos de contas e aplicações.', categoria: 'Investimentos', acao: 'Baixar o informe anual no app do banco/corretora.' },
  ],
  autonomo: [
    { titulo: 'Livro-caixa do ano (receitas e despesas)', descricao: 'Registro mensal de recebimentos e despesas da atividade.', categoria: 'Rendimentos', acao: 'Revisar o livro-caixa mês a mês e somar os carnês-leão pagos.' },
    { titulo: 'Comprovantes de carnê-leão recolhido', descricao: 'DARFs do carnê-leão pagos durante o ano.', categoria: 'Rendimentos', acao: 'Juntar os comprovantes de pagamento do carnê-leão.' },
    { titulo: 'Notas fiscais / RPAs emitidas no ano', descricao: 'Comprovantes dos valores recebidos como autônomo.', categoria: 'Rendimentos', acao: 'Conferir se os valores batem com o livro-caixa.' },
  ],
  mei: [
    { titulo: 'Comprovantes de DAS pago no ano (MEI)', descricao: 'Guias DAS pagas mês a mês.', categoria: 'Rendimentos', acao: 'Baixar os comprovantes no Portal do Empreendedor.' },
    { titulo: 'Informe de rendimentos da pessoa jurídica (MEI)', descricao: 'Lucro distribuído e valores pagos à pessoa física.', categoria: 'Rendimentos', acao: 'Separar o que é da empresa (PJ) do que é seu (PF).' },
    { titulo: 'Extrato da conta da empresa (MEI)', descricao: 'Movimentação da conta PJ no ano.', categoria: 'Bens e Dívidas', acao: 'Conferir o saldo em 31/12 para a ficha de Bens e Direitos.' },
  ],
  investidor: [
    { titulo: 'Informes de rendimentos de corretoras', descricao: 'Ações, fundos, CDB e demais aplicações.', categoria: 'Investimentos', acao: 'Baixar o informe anual em cada corretora.' },
    { titulo: 'DARFs de ganho de capital pagos', descricao: 'Imposto pago sobre vendas com lucro no ano.', categoria: 'Investimentos', acao: 'Juntar os DARFs pagos mês a mês.' },
    { titulo: 'Extrato de criptoativos (se houver)', descricao: 'Compras, vendas e saldo em 31/12.', categoria: 'Investimentos', acao: 'Exportar o extrato da corretora de cripto.' },
  ],
  misto: [
    { titulo: 'Informe de rendimentos da fonte pagadora (CLT)', descricao: 'Salários, INSS e IR retido no ano.', categoria: 'Rendimentos', acao: 'Pedir o informe ao RH ou baixar no portal da empresa.' },
    { titulo: 'Livro-caixa do ano (receitas e despesas)', descricao: 'Registro mensal de recebimentos e despesas da atividade.', categoria: 'Rendimentos', acao: 'Revisar o livro-caixa mês a mês.' },
    { titulo: 'Informes de rendimentos de corretoras', descricao: 'Ações, fundos, CDB e demais aplicações.', categoria: 'Investimentos', acao: 'Baixar o informe anual em cada corretora.' },
  ],
};

const ITENS_POR_DEDUCAO: Record<string, { titulo: string; descricao: string; categoria: string; acao: string }> = {
  saude: { titulo: 'Demonstrativo anual de gastos com plano de saúde', descricao: 'Valores pagos por titular e dependentes.', categoria: 'Saúde', acao: 'Baixar o demonstrativo no app do plano de saúde.' },
  educacao: { titulo: 'Declaração de quitação anual de mensalidades escolares', descricao: 'Comprovante da escola/faculdade do ano.', categoria: 'Educação', acao: 'Pedir a declaração de quitação à instituição.' },
  dependentes: { titulo: 'Documentos dos dependentes (CPF e comprovante de vínculo)', descricao: 'CPF de cada dependente e documento que comprova o vínculo.', categoria: 'Dependentes', acao: 'Conferir o CPF e os rendimentos próprios de cada dependente.' },
  pgbl: { titulo: 'Informe de aportes em previdência PGBL', descricao: 'Aportes do ano para dedução até 12% da renda.', categoria: 'Previdência', acao: 'Baixar o informe de aportes na previdência.' },
  doacoes: { titulo: 'Recibos de doações incentivadas', descricao: 'Doações a fundos (ex.: FUMCAD) com recibo nominal.', categoria: 'Doações', acao: 'Juntar os recibos das doações do ano.' },
  'pensao-alimenticia': { titulo: 'Comprovantes de pensão alimentícia paga', descricao: 'Valores pagos no ano, com decisão judicial ou acordo.', categoria: 'Dependentes', acao: 'Juntar os comprovantes de pagamento da pensão.' },
};

/**
 * Gera o checklist personalizado. Não duplica títulos que já existem no
 * checklist atual do cliente (retorna só os novos).
 */
export function gerarChecklistGuia(
  perfil: PerfilDeclaracao,
  deducoes: string[],
  checklistAtual: ItemChecklist[],
): ItemChecklist[] {
  const titulosExistentes = new Set(checklistAtual.map((i) => i.titulo));
  const candidatos = [
    ...ITENS_POR_PERFIL[perfil],
    ...deducoes
      .map((d) => ITENS_POR_DEDUCAO[d])
      .filter((x): x is NonNullable<typeof x> => Boolean(x)),
  ];
  return candidatos
    .filter((c) => !titulosExistentes.has(c.titulo))
    .map((c, idx) => ({
      id: `guia-${perfil}-${Date.now()}-${idx}`,
      titulo: c.titulo,
      descricao: c.descricao,
      categoria: c.categoria,
      status: 'pendente' as const,
      acaoRecomendada: c.acao,
    }));
}

/** Roteiro de próximos passos do Dashboard, derivado do perfil da guia. */
export function roteiroDaGuia(perfil: PerfilDeclaracao): string[] {
  const base: Record<PerfilDeclaracao, string[]> = {
    clt: ['Enviar o informe da empresa', 'Enviar os demonstrativos de saúde e educação', 'Simular Completo × Simplificado'],
    autonomo: ['Revisar o livro-caixa do ano', 'Conferir os carnês-leão pagos', 'Simular Completo × Simplificado'],
    mei: ['Separar os valores PF e PJ', 'Juntar os DAS pagos no ano', 'Simular Completo × Simplificado'],
    investidor: ['Baixar os informes das corretoras', 'Conferir os DARFs pagos', 'Simular Completo × Simplificado'],
    misto: ['Enviar os informes de cada fonte de renda', 'Enviar os comprovantes de deduções', 'Simular Completo × Simplificado'],
  };
  return base[perfil];
}
