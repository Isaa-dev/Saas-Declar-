/**
 * Declarô — Otimizador de Restituição "E se…" (Incremento 3).
 *
 * Diferencial de venda: em vez de só mostrar o imposto de hoje, responde
 * "e se eu aportar mais no PGBL / doar / gastar mais com saúde?" — com
 * imposto antes e depois, restituição adicional e o retorno do aporte.
 *
 * Regras usadas — nenhuma regra fiscal nova inventada:
 * - PGBL, saúde e educação entram em `simularIRPF()` (tetos já existentes:
 *   PGBL 12% da renda, educação R$ 3.561,50 por pessoa, saúde sem teto).
 * - Doações incentivadas (FUMCAD e fundos): abatimento DIRETO do imposto
 *   devido, limitado a 6% do imposto (ECA, art. 260; Lei nº 9.250/1995,
 *   art. 12). Só vale no modelo completo.
 * - O "antes" é sempre o melhor modelo atual (completo ou simplificado);
 *   o "depois" usa o modelo completo quando há doação, e o melhor modelo
 *   nos demais cenários.
 *
 * ESTIMATIVA: valores aproximados para planejar. O valor definitivo é
 * apurado pelo PGD da Receita Federal.
 */
import { simularIRPF, REGRAS_IRPF, type EntradaSimulacao } from './irpf';

export interface CenarioOtimizacao {
  id: string;
  titulo: string;
  descricao: string;
  /** Aportes extras em relação à entrada atual. */
  pgblExtra: number;
  saudeExtra: number;
  educacaoExtra: number;
  doacaoExtra: number;
}

export interface ResultadoCenario {
  cenario: CenarioOtimizacao;
  /** Total aportado/doado no cenário (base do retorno). */
  aporteTotal: number;
  impostoAntes: number;
  impostoDepois: number;
  saldoAntes: number; // restituição (+) / a pagar (−) hoje
  saldoDepois: number;
  /** Restituição adicional estimada (pode ser negativa se o cenário piorar). */
  ganhoAdicional: number;
  /** Ganho por real aportado — ex.: 0,27 = 27 centavos por real. */
  retornoPorReal: number;
  melhorModeloDepois: 'completo' | 'simplificado';
}

/** Limite legal da doação incentivada: 6% do imposto devido. */
export const LIMITE_DOACAO_INCENTIVADA = 0.06;

export function tetoPgbl(rendimentos: number): number {
  return rendimentos * REGRAS_IRPF.limitePgblRendaBruta;
}

export function tetoEducacaoTotal(numDependentes: number): number {
  return (numDependentes + 1) * REGRAS_IRPF.limiteEducacaoIndividual;
}

/**
 * Simula um cenário. A doação abate o imposto direto (limitada a 6%),
 * por isso o imposto "depois" não sai só de `simularIRPF()`.
 */
export function simularCenario(
  entrada: EntradaSimulacao,
  cenario: CenarioOtimizacao,
): ResultadoCenario {
  const base = simularIRPF(entrada);
  const saldoAntes =
    base.melhorModelo === 'completo' ? base.saldoCompleto : base.saldoSimplificado;
  const impostoAntes =
    base.melhorModelo === 'completo' ? base.impostoCompleto : base.impostoSimplificado;

  const entradaDepois: EntradaSimulacao = {
    ...entrada,
    previdenciaPgbl: entrada.previdenciaPgbl + Math.max(0, cenario.pgblExtra),
    despesasSaude: entrada.despesasSaude + Math.max(0, cenario.saudeExtra),
    despesasEducacao: entrada.despesasEducacao + Math.max(0, cenario.educacaoExtra),
  };
  const depois = simularIRPF(entradaDepois);

  // Doação incentivada: abate direto do imposto do modelo completo.
  const abatimentoDoacao = Math.min(
    Math.max(0, cenario.doacaoExtra),
    LIMITE_DOACAO_INCENTIVADA * depois.impostoCompleto,
  );
  const impostoCompletoComDoacao = Math.max(0, depois.impostoCompleto - abatimentoDoacao);
  const saldoCompletoComDoacao = entrada.impostoRetidoFonte - impostoCompletoComDoacao;

  const melhorDepois =
    saldoCompletoComDoacao >= depois.saldoSimplificado ? 'completo' : 'simplificado';
  const impostoDepois =
    melhorDepois === 'completo' ? impostoCompletoComDoacao : depois.impostoSimplificado;
  const saldoDepois =
    melhorDepois === 'completo' ? saldoCompletoComDoacao : depois.saldoSimplificado;

  const aporteTotal =
    Math.max(0, cenario.pgblExtra) +
    Math.max(0, cenario.saudeExtra) +
    Math.max(0, cenario.educacaoExtra) +
    Math.max(0, cenario.doacaoExtra);
  const ganhoAdicional = saldoDepois - saldoAntes;

  return {
    cenario,
    aporteTotal,
    impostoAntes,
    impostoDepois,
    saldoAntes,
    saldoDepois,
    ganhoAdicional,
    retornoPorReal: aporteTotal > 0 ? ganhoAdicional / aporteTotal : 0,
    melhorModeloDepois: melhorDepois,
  };
}

/** Cenários prontos, calculados a partir da entrada atual do simulador. */
export function cenariosProntos(entrada: EntradaSimulacao): CenarioOtimizacao[] {
  const pgblAteTeto = Math.max(0, tetoPgbl(entrada.rendimentosTributaveisAnuais) - entrada.previdenciaPgbl);
  const educacaoAteTeto = Math.max(
    0,
    tetoEducacaoTotal(entrada.numDependentes) - entrada.despesasEducacao,
  );
  return [
    {
      id: 'pgbl-teto',
      titulo: 'Aporte PGBL até o teto de 12%',
      descricao: `Completar o PGBL até ${((tetoPgbl(entrada.rendimentosTributaveisAnuais))).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 })} (12% da renda).`,
      pgblExtra: pgblAteTeto,
      saudeExtra: 0,
      educacaoExtra: 0,
      doacaoExtra: 0,
    },
    {
      id: 'saude-2000',
      titulo: 'Saúde: + R$ 2.000 em despesas',
      descricao: 'Exames, consultas ou plano — saúde não tem teto de dedução.',
      pgblExtra: 0,
      saudeExtra: 2000,
      educacaoExtra: 0,
      doacaoExtra: 0,
    },
    {
      id: 'educacao-teto',
      titulo: 'Educação até o teto por pessoa',
      descricao: `Completar a educação até o teto de R$ 3.561,50 por pessoa (titular + dependentes).`,
      pgblExtra: 0,
      saudeExtra: 0,
      educacaoExtra: educacaoAteTeto,
      doacaoExtra: 0,
    },
    {
      id: 'doacao-1000',
      titulo: 'Doação incentivada de R$ 1.000',
      descricao: 'Doação a fundos (ex.: FUMCAD) abate direto do imposto, até 6% do devido.',
      pgblExtra: 0,
      saudeExtra: 0,
      educacaoExtra: 0,
      doacaoExtra: 1000,
    },
    {
      id: 'combinado',
      titulo: 'Combinado: PGBL no teto + doação',
      descricao: 'O maior ganho estimado: PGBL até 12% da renda mais R$ 1.000 de doação incentivada.',
      pgblExtra: pgblAteTeto,
      saudeExtra: 0,
      educacaoExtra: 0,
      doacaoExtra: 1000,
    },
  ];
}
