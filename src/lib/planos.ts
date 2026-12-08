/**
 * Declarô — planos e preços (Incremento 2, design/venda).
 *
 * FONTE ÚNICA DE PREÇOS. Antes, a LandingPage e o PlanosView repetiam os
 * valores à mão — e divergiam: a landing dizia "R$ 199/ano" no Premium,
 * enquanto o PlanosView dizia "R$ 19,90/mês (R$ 238,80/ano)".
 *
 * Regra: qualquer tela que mostre preço importa daqui. Nunca escreva um
 * valor de plano direto no JSX. Os valores abaixo são os que já existiam
 * no PlanosView — nenhum preço novo foi inventado.
 */

export type PlanoId = 'gratis' | 'premium' | 'profissional';

export interface Plano {
  id: PlanoId;
  nome: string;
  descricao: string;
  /** Preço mensal no faturamento mensal. */
  precoMensal: string;
  /** Preço por mês no faturamento anual (null = sem opção anual). */
  precoAnualMensal: string | null;
  /** Total anual, ex.: "R$ 238,80/ano" (null = sem opção anual). */
  precoAnualTotal: string | null;
  sufixoMensal: string;
  recomendado: boolean;
  recursos: string[];
}

export const PLANOS: Record<PlanoId, Plano> = {
  gratis: {
    id: 'gratis',
    nome: 'Grátis',
    descricao: 'Para quem tem declaração simples e poucos comprovantes.',
    precoMensal: 'R$ 0',
    precoAnualMensal: null,
    precoAnualTotal: null,
    sufixoMensal: '/para sempre',
    recomendado: false,
    recursos: [
      'Até 5 documentos processados',
      'Checklist básico de documentos',
      'Simulador IRPF simplificado',
    ],
  },
  premium: {
    id: 'premium',
    nome: 'Premium',
    descricao: 'O pacote completo para pessoa física maximizar a restituição.',
    precoMensal: 'R$ 29,90',
    precoAnualMensal: 'R$ 19,90',
    precoAnualTotal: 'R$ 238,80/ano',
    sufixoMensal: '/mês',
    recomendado: true,
    recursos: [
      'Documentos ilimitados',
      'Assistente Declarô especializado 24/7',
      'Detecção proativa de inconsistências',
      'Raio-X da Declaração completo',
      'Exportação de relatório em PDF',
    ],
  },
  profissional: {
    id: 'profissional',
    nome: 'Profissional',
    descricao: 'Para contadores e escritórios com múltiplos clientes.',
    precoMensal: 'R$ 89,90',
    precoAnualMensal: 'R$ 69,90',
    precoAnualTotal: 'R$ 838,80/ano',
    sufixoMensal: '/mês',
    recomendado: false,
    recursos: [
      'Até 30 clientes / CPFs gerenciados',
      'Portal do cliente com upload individual',
      'Exportação pré-formatada para o PGD',
      'Log de auditoria para escritório contábil',
      'Suporte prioritário via WhatsApp',
    ],
  },
};

/** Preço a exibir conforme o faturamento (mensal/anual). */
export function precoPlano(plano: Plano, anual: boolean): { valor: string; sufixo: string } {
  if (anual && plano.precoAnualMensal) {
    return {
      valor: plano.precoAnualMensal,
      sufixo: `/mês (${plano.precoAnualTotal})`,
    };
  }
  return { valor: plano.precoMensal, sufixo: plano.sufixoMensal };
}
