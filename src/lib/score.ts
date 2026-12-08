/**
 * Declarô — Score de Risco de Malha Fina (Incremento 3).
 *
 * Diferencial de venda: um número único (0–100) que responde "qual é o
 * meu risco de cair na malha fina?" — calculado SÓ a partir dos dados
 * reais do cliente (inconsistências, checklist, documentos e gastos).
 * Resolver uma pendência ou enviar um documento muda o score na hora,
 * porque ele é derivado do estado, nunca um número fixo.
 *
 * Regras de pontuação (heurística do Declarô, NÃO é o critério da
 * Receita Federal — a Receita não divulga fórmula de malha fina):
 * começa em 100 e perde pontos por fator de risco. Cada fator traz o
 * que pesa, por quê e a ação para resolver, com a tela de destino.
 *
 * Só dados fictícios nos testes. Estimativa — não é uma garantia de
 * que a declaração não será retida.
 */
import type { Cliente } from '../data/clients';
import type { ViewTab } from '../components/Navbar';
import { REGRAS_IRPF } from './irpf';

export type NivelRisco = 'Baixo' | 'Médio' | 'Alto';

export interface FatorRisco {
  id: string;
  titulo: string;
  /** Pontos perdidos por este fator. */
  peso: number;
  descricao: string;
  acao: string;
  destino: ViewTab;
}

export interface ScoreMalhaFina {
  score: number; // 0–100, quanto maior, menor o risco
  nivel: NivelRisco;
  pontosPerdidos: number;
  fatores: FatorRisco[];
}

/** Rendimento estimado do cliente: valor do informe de rendimentos, se houver. */
export function rendimentoEstimado(cliente: Cliente): number | null {
  const informe = cliente.documentos.find(
    (d) => d.tipo === 'informe_rendimento' && d.statusProcessamento === 'concluido',
  );
  const valor = informe?.camposExtraidos.valorPrincipal ?? 0;
  return valor > 0 ? valor : null;
}

function somaCategoria(cliente: Cliente, categoria: string): number {
  return cliente.gastos
    .filter((g) => g.categoria === categoria && g.status === 'confirmado')
    .reduce((acc, g) => acc + g.valor, 0);
}

export function nivelDoScore(score: number): NivelRisco {
  if (score >= 80) return 'Baixo';
  if (score >= 55) return 'Médio';
  return 'Alto';
}

export function calcularScore(cliente: Cliente): ScoreMalhaFina {
  const fatores: FatorRisco[] = [];
  const add = (f: FatorRisco) => {
    if (f.peso > 0) fatores.push(f);
  };

  // 1. Inconsistências pendentes — o maior peso: são divergências já detectadas.
  const pendentes = cliente.inconsistencias.filter((i) => !i.resolvido);
  const altas = pendentes.filter((i) => i.severidade === 'alta').length;
  const moderadas = pendentes.filter((i) => i.severidade === 'moderada').length;
  const atencao = pendentes.filter((i) => i.severidade === 'atencao').length;
  add({
    id: 'inconsistencias-altas',
    titulo: `${altas} ${altas === 1 ? 'inconsistência grave pendente' : 'inconsistências graves pendentes'}`,
    peso: Math.min(altas * 15, 30),
    descricao:
      'Divergências de alta severidade são as que mais chamam a atenção no cruzamento da Receita (ex.: rendimento de dependente não somado).',
    acao: 'Resolver as inconsistências graves',
    destino: 'inconsistencias',
  });
  add({
    id: 'inconsistencias-moderadas',
    titulo: `${moderadas} ${moderadas === 1 ? 'inconsistência moderada pendente' : 'inconsistências moderadas pendentes'}`,
    peso: Math.min(moderadas * 8, 16),
    descricao: 'Divergências moderadas (ex.: comprovante sem registro profissional) pedem correção antes do envio.',
    acao: 'Revisar as inconsistências moderadas',
    destino: 'inconsistencias',
  });
  add({
    id: 'inconsistencias-atencao',
    titulo: `${atencao} ${atencao === 1 ? 'alerta pendente' : 'alertas pendentes'}`,
    peso: Math.min(atencao * 4, 8),
    descricao: 'Alertas de atenção não bloqueiam, mas valem uma conferência rápida.',
    acao: 'Conferir os alertas',
    destino: 'inconsistencias',
  });

  // 2. Checklist: documento faltando pesa mais que pendente.
  const faltando = cliente.checklist.filter((i) => i.status === 'faltando').length;
  const pendenteChk = cliente.checklist.filter((i) => i.status === 'pendente').length;
  add({
    id: 'checklist-faltando',
    titulo: `${faltando} ${faltando === 1 ? 'documento essencial faltando' : 'documentos essenciais faltando'}`,
    peso: Math.min(faltando * 6, 18),
    descricao: 'Itens marcados como faltando no checklist deixam a declaração incompleta.',
    acao: 'Completar o checklist',
    destino: 'checklist',
  });
  add({
    id: 'checklist-pendente',
    titulo: `${pendenteChk} ${pendenteChk === 1 ? 'item do checklist pendente' : 'itens do checklist pendentes'}`,
    peso: Math.min(pendenteChk * 3, 9),
    descricao: 'Itens pendentes ainda aguardam conferência ou envio do comprovante.',
    acao: 'Revisar o checklist',
    destino: 'checklist',
  });

  // 3. Informe de rendimentos ausente: sem ele não há base para cruzar nada.
  const temInforme = cliente.documentos.some(
    (d) => d.tipo === 'informe_rendimento' && d.statusProcessamento === 'concluido',
  );
  add({
    id: 'sem-informe',
    titulo: 'Informe de rendimentos não enviado',
    peso: temInforme ? 0 : 12,
    descricao: 'Sem o informe da fonte pagadora, a Receita não consegue cruzar seus rendimentos.',
    acao: 'Enviar o informe de rendimentos',
    destino: 'upload',
  });

  // 4. Dependente com rendimento próprio: precisa ter o rendimento somado.
  const depComRendimento = cliente.perfil.dependentes.filter((d) => d.rendimentoProprio).length;
  add({
    id: 'dependente-rendimento',
    titulo: `${depComRendimento} ${depComRendimento === 1 ? 'dependente com rendimento próprio' : 'dependentes com rendimento próprio'}`,
    peso: depComRendimento > 0 ? 8 : 0,
    descricao:
      'Rendimentos de dependentes precisam ser somados na declaração conjunta — omitir é uma das causas clássicas de malha fina.',
    acao: 'Conferir os rendimentos dos dependentes',
    destino: 'inconsistencias',
  });

  // 5. Gastos em revisão/alerta: dedução sem comprovante válido.
  const gastosAlerta = cliente.gastos.filter(
    (g) => g.status === 'em_revisao' || g.status === 'alerta',
  ).length;
  add({
    id: 'gastos-alerta',
    titulo: `${gastosAlerta} ${gastosAlerta === 1 ? 'gasto aguardando revisão' : 'gastos aguardando revisão'}`,
    peso: Math.min(gastosAlerta * 5, 10),
    descricao: 'Deduções com comprovante em revisão podem ser glosadas se o documento não for regularizado.',
    acao: 'Revisar os gastos com alerta',
    destino: 'gastos',
  });

  // 6. Proporções fora do padrão (só quando há rendimento estimado).
  const rendimentos = rendimentoEstimado(cliente);
  if (rendimentos !== null && rendimentos > 0) {
    const saude = somaCategoria(cliente, 'Saúde');
    add({
      id: 'saude-acima-padrao',
      titulo: 'Despesas de saúde muito acima da renda',
      peso: saude > rendimentos * 0.25 ? 8 : 0,
      descricao: `Saúde soma ${(100 * (saude / rendimentos)).toFixed(0)}% dos rendimentos — acima do padrão usual. Não é erro, mas vale conferir se todos os comprovantes estão nominais e com registro profissional.`,
      acao: 'Conferir os comprovantes de saúde',
      destino: 'gastos',
    });
    const educacao = somaCategoria(cliente, 'Educação');
    const tetoEducacao =
      (cliente.perfil.dependentes.length + 1) * REGRAS_IRPF.limiteEducacaoIndividual;
    add({
      id: 'educacao-acima-teto',
      titulo: 'Educação acima do teto dedutível',
      peso: educacao > tetoEducacao ? 5 : 0,
      descricao: `Você declarou mais em educação do que o teto de ${REGRAS_IRPF.limiteEducacaoIndividual.toFixed(2).replace('.', ',')} por pessoa permite deduzir — o excedente não abate imposto.`,
      acao: 'Revisar as despesas de educação',
      destino: 'gastos',
    });
    const pgbl = somaCategoria(cliente, 'Previdência PGBL');
    add({
      id: 'pgbl-acima-teto',
      titulo: 'PGBL acima do teto de 12% da renda',
      peso: pgbl > rendimentos * REGRAS_IRPF.limitePgblRendaBruta ? 5 : 0,
      descricao: 'Aportes de PGBL acima de 12% da renda bruta não são dedutíveis — o excedente não abate imposto.',
      acao: 'Revisar os aportes de PGBL',
      destino: 'gastos',
    });
  }

  const pontosPerdidos = fatores.reduce((acc, f) => acc + f.peso, 0);
  const score = Math.max(0, Math.min(100, 100 - pontosPerdidos));
  return { score, nivel: nivelDoScore(score), pontosPerdidos, fatores };
}
