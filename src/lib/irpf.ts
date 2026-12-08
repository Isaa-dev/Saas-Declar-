/**
 * Declarô — cálculo real de IRPF (estimativa).
 *
 * Fonte: Receita Federal do Brasil.
 * - Tabela ANUAL, exercício 2026 (ano-calendário 2025) — padrão do simulador.
 * - Tabela MENSAL, mai–dez/2025 (IRRF na fonte).
 * - Lei nº 15.270/2025: isenção mensal até R$ 5.000,00 a partir de 2026,
 *   com redução progressiva até R$ 7.350,00. Vale para o IRRF mensal de 2026
 *   e para a declaração do exercício 2027 — NÃO é a tabela anual de 2026,
 *   por isso está separada abaixo e não é usada no cálculo anual.
 * - Deduções: Lei nº 9.250/1995 (dependente, educação, saúde, simplificado),
 *   Lei nº 9.532/1997 (PGBL).
 *
 * ESTIMATIVA: não é o cálculo oficial da Receita Federal. O valor definitivo
 * é apurado exclusivamente pelo Programa Gerador da Declaração (PGD).
 * Não usar CPF, nome ou documento real nos testes — só dados fictícios.
 */

export interface FaixaIRPF {
  limiteSuperior: number; // Infinity para a última faixa
  aliquota: number; // ex.: 0.075
  parcelaADeduzir: number;
}

export const TABELA_ANUAL_EXERCICIO_2026: FaixaIRPF[] = [
  { limiteSuperior: 28467.2, aliquota: 0, parcelaADeduzir: 0 },
  { limiteSuperior: 33919.8, aliquota: 0.075, parcelaADeduzir: 2135.04 },
  { limiteSuperior: 45012.6, aliquota: 0.15, parcelaADeduzir: 4679.03 },
  { limiteSuperior: 55976.16, aliquota: 0.225, parcelaADeduzir: 8054.97 },
  { limiteSuperior: Infinity, aliquota: 0.275, parcelaADeduzir: 10853.78 },
];

export const TABELA_MENSAL_2025: FaixaIRPF[] = [
  { limiteSuperior: 2428.8, aliquota: 0, parcelaADeduzir: 0 },
  { limiteSuperior: 2826.65, aliquota: 0.075, parcelaADeduzir: 182.16 },
  { limiteSuperior: 3751.05, aliquota: 0.15, parcelaADeduzir: 394.16 },
  { limiteSuperior: 4664.68, aliquota: 0.225, parcelaADeduzir: 675.49 },
  { limiteSuperior: Infinity, aliquota: 0.275, parcelaADeduzir: 908.73 },
];

/** Redução mensal 2026 (Lei 15.270/2025): só para IRRF mensal de 2026. */
export function reducaoMensal2026(rendimentoMensal: number): number {
  if (rendimentoMensal <= 5000) return 312.89; // zera o imposto até R$ 5.000
  if (rendimentoMensal <= 7350) {
    return Math.max(0, 978.62 - 0.133145 * rendimentoMensal);
  }
  return 0;
}

export const REGRAS_IRPF = {
  fonteTabelaAnual: 'Tabela anual IRPF — exercício 2026 (ano-calendário 2025), Receita Federal',
  fonteTabelaMensal: 'Tabela mensal IRPF — mai–dez/2025, Receita Federal (Lei nº 15.191/2025)',
  limiteEducacaoIndividual: 3561.5,
  deducaoFixaDependenteAnual: 2275.08,
  deducaoFixaDependenteMensal: 189.59,
  limiteDescontoSimplificado: 16754.34,
  percentualDescontoSimplificado: 0.2,
  limitePgblRendaBruta: 0.12,
  baseLegal: 'Lei nº 9.250/1995; Lei nº 9.532/1997 (PGBL); Lei nº 15.270/2025 (isenção 2026)',
} as const;

export function impostoPorTabela(base: number, tabela: FaixaIRPF[]): number {
  if (base <= 0) return 0;
  const faixa = tabela.find((f) => base <= f.limiteSuperior) ?? tabela[tabela.length - 1];
  if (faixa.aliquota === 0) return 0;
  return Math.max(0, base * faixa.aliquota - faixa.parcelaADeduzir);
}

export interface EntradaSimulacao {
  rendimentosTributaveisAnuais: number;
  despesasSaude: number; // sem teto
  despesasEducacao: number; // teto por pessoa aplicado no cálculo
  previdenciaPgbl: number; // teto 12% da renda
  numDependentes: number;
  impostoRetidoFonte: number; // IRRF já pago
}

export interface ResultadoSimulacao {
  // Simplificado
  descontoSimplificado: number;
  baseSimplificado: number;
  impostoSimplificado: number;
  saldoSimplificado: number; // >0 restituição, <0 a pagar
  // Completo
  saudeDeducao: number;
  educacaoDeducao: number;
  dependentesDeducao: number;
  pgblDeducao: number;
  totalDeducoesCompleto: number;
  baseCompleto: number;
  impostoCompleto: number;
  saldoCompleto: number;
  melhorModelo: 'completo' | 'simplificado';
  diferencaVantagem: number;
  tabelaUsada: string;
}

export function simularIRPF(e: EntradaSimulacao): ResultadoSimulacao {
  const rendimentos = Math.max(0, e.rendimentosTributaveisAnuais);
  const irrf = Math.max(0, e.impostoRetidoFonte);

  // Simplificado: 20% limitado ao teto
  const descontoSimplificado = Math.min(
    rendimentos * REGRAS_IRPF.percentualDescontoSimplificado,
    REGRAS_IRPF.limiteDescontoSimplificado,
  );
  const baseSimplificado = Math.max(0, rendimentos - descontoSimplificado);
  const impostoSimplificado = impostoPorTabela(baseSimplificado, TABELA_ANUAL_EXERCICIO_2026);
  const saldoSimplificado = irrf - impostoSimplificado;

  // Completo
  const saudeDeducao = Math.max(0, e.despesasSaude);
  const tetoEducacaoTotal =
    (Math.max(0, e.numDependentes) + 1) * REGRAS_IRPF.limiteEducacaoIndividual;
  const educacaoDeducao = Math.min(Math.max(0, e.despesasEducacao), tetoEducacaoTotal);
  const dependentesDeducao =
    Math.max(0, e.numDependentes) * REGRAS_IRPF.deducaoFixaDependenteAnual;
  const pgblDeducao = Math.min(
    Math.max(0, e.previdenciaPgbl),
    rendimentos * REGRAS_IRPF.limitePgblRendaBruta,
  );
  const totalDeducoesCompleto = saudeDeducao + educacaoDeducao + dependentesDeducao + pgblDeducao;
  const baseCompleto = Math.max(0, rendimentos - totalDeducoesCompleto);
  const impostoCompleto = impostoPorTabela(baseCompleto, TABELA_ANUAL_EXERCICIO_2026);
  const saldoCompleto = irrf - impostoCompleto;

  const melhorModelo = saldoCompleto >= saldoSimplificado ? 'completo' : 'simplificado';
  return {
    descontoSimplificado,
    baseSimplificado,
    impostoSimplificado,
    saldoSimplificado,
    saudeDeducao,
    educacaoDeducao,
    dependentesDeducao,
    pgblDeducao,
    totalDeducoesCompleto,
    baseCompleto,
    impostoCompleto,
    saldoCompleto,
    melhorModelo,
    diferencaVantagem: Math.abs(saldoCompleto - saldoSimplificado),
    tabelaUsada: REGRAS_IRPF.fonteTabelaAnual,
  };
}

// Vetor de teste (dados fictícios, do mock atual):
// rendimentos 168400, saúde 15030, educação 23800, PGBL 15000,
// 2 dependentes, IRRF 26500
// Esperado: completo — deduções 45264.66, base 123135.34,
// imposto 23008.44, restituição 3491.56;
// simplificado — desconto 16754.34, base 151645.66,
// imposto 30848.78, a pagar 4348.78.
export const EXEMPLO_TESTE: EntradaSimulacao = {
  rendimentosTributaveisAnuais: 168400,
  despesasSaude: 15030,
  despesasEducacao: 23800,
  previdenciaPgbl: 15000,
  numDependentes: 2,
  impostoRetidoFonte: 26500,
};
