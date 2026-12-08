/**
 * Declarô — testes leves (Incremento 2).
 *
 * Sem framework de testes: o repo não tem runner e a tarefa pede para
 * não instalar um pesado. Roda com `npm test` (tsx).
 *
 *   npm test
 *
 * Cobre:
 *  - src/lib/irpf.ts: vetor oficial fictício (168400/15030/23800/15000/
 *    2 dependentes/IRRF 26500 → restituição 3.491,56 / a pagar 4.348,78),
 *    tetos (educação, PGBL, simplificado), isenção e limites de faixa.
 *  - src/lib/persistence.ts: separação por cliente, índice, remover
 *    cliente e limpar demonstração (só chaves `declaro:*`).
 *
 * Só dados fictícios. Nada de rede, nada de backend.
 */

// --- Stub de localStorage (o Node não tem) — antes dos imports dinâmicos ---
class LocalStorageStub {
  private store = new Map<string, string>();
  get length(): number {
    return this.store.size;
  }
  key(i: number): string | null {
    return [...this.store.keys()][i] ?? null;
  }
  getItem(k: string): string | null {
    return this.store.has(k) ? this.store.get(k)! : null;
  }
  setItem(k: string, v: string): void {
    this.store.set(k, String(v));
  }
  removeItem(k: string): void {
    this.store.delete(k);
  }
  clear(): void {
    this.store.clear();
  }
  keys(): string[] {
    return [...this.store.keys()];
  }
}
const storageStub = new LocalStorageStub();
(globalThis as unknown as { localStorage: LocalStorageStub }).localStorage = storageStub;

let pass = 0;
let fail = 0;
const falhas: string[] = [];

function assert(cond: boolean, nome: string, detalhe = ''): void {
  if (cond) {
    pass++;
    console.log(`  ✓ ${nome}`);
  } else {
    fail++;
    falhas.push(nome);
    console.log(`  ✗ ${nome}${detalhe ? ` — ${detalhe}` : ''}`);
  }
}

/** Compara valores monetários com tolerância de 1 centavo. */
function assertBRL(real: number, esperado: number, nome: string): void {
  assert(
    Math.abs(real - esperado) < 0.01,
    nome,
    `esperado ${esperado.toFixed(2)}, obtido ${real.toFixed(2)}`,
  );
}

const { simularIRPF, impostoPorTabela, reducaoMensal2026, EXEMPLO_TESTE } = await import(
  '../src/lib/irpf.ts'
);
const {
  saveCliente,
  loadCliente,
  saveTodos,
  loadIndice,
  removerCliente,
  limparDadosDemonstracao,
} = await import('../src/lib/persistence.ts');
const { formatarBRL, mascararCpf, validarCpf, validarDataBR, formatarDataBR } = await import(
  '../src/lib/format.ts'
);
const { PLANOS, precoPlano } = await import('../src/lib/planos.ts');

console.log('\n== planos.ts — fonte única de preços ==');
assert(PLANOS.premium.precoMensal === 'R$ 29,90', 'premium mensal é R$ 29,90');
assert(PLANOS.premium.precoAnualMensal === 'R$ 19,90', 'premium anual é R$ 19,90/mês');
assert(PLANOS.premium.precoAnualTotal === 'R$ 238,80/ano', 'premium anual total é R$ 238,80/ano');
assert(PLANOS.profissional.precoMensal === 'R$ 89,90', 'profissional mensal é R$ 89,90');
assert(PLANOS.profissional.precoAnualMensal === 'R$ 69,90', 'profissional anual é R$ 69,90/mês');
assert(PLANOS.gratis.precoMensal === 'R$ 0', 'grátis é R$ 0');
assert(PLANOS.premium.recomendado === true, 'premium é o plano recomendado');
assert(precoPlano(PLANOS.premium, false).valor === 'R$ 29,90', 'precoPlano mensal usa o valor mensal');
assert(precoPlano(PLANOS.premium, true).valor === 'R$ 19,90', 'precoPlano anual usa o valor anual');
assert(
  precoPlano(PLANOS.premium, true).sufixo.includes('238,80'),
  'precoPlano anual mostra o total do ano',
);

console.log('\n== IRPF — vetor oficial fictício ==');
const r = simularIRPF(EXEMPLO_TESTE);
assertBRL(r.totalDeducoesCompleto, 45264.66, 'completo: total de deduções');
assertBRL(r.baseCompleto, 123135.34, 'completo: base de cálculo');
assertBRL(r.impostoCompleto, 23008.44, 'completo: imposto devido');
assertBRL(r.saldoCompleto, 3491.56, 'completo: restituição');
assertBRL(r.descontoSimplificado, 16754.34, 'simplificado: desconto (teto)');
assertBRL(r.baseSimplificado, 151645.66, 'simplificado: base de cálculo');
assertBRL(r.impostoSimplificado, 30848.78, 'simplificado: imposto devido');
assertBRL(r.saldoSimplificado, -4348.78, 'simplificado: a pagar');
assert(r.melhorModelo === 'completo', 'melhor modelo é o completo');
assertBRL(r.diferencaVantagem, 7840.34, 'vantagem do completo');

console.log('\n== IRPF — tetos e limites ==');
const zero = simularIRPF({
  rendimentosTributaveisAnuais: 0,
  despesasSaude: 0,
  despesasEducacao: 0,
  previdenciaPgbl: 0,
  numDependentes: 0,
  impostoRetidoFonte: 0,
});
assert(zero.impostoCompleto === 0 && zero.impostoSimplificado === 0, 'rendimento zero → imposto zero');

const isento = simularIRPF({
  rendimentosTributaveisAnuais: 28000,
  despesasSaude: 0,
  despesasEducacao: 0,
  previdenciaPgbl: 0,
  numDependentes: 0,
  impostoRetidoFonte: 0,
});
assert(isento.impostoCompleto === 0, 'abaixo da isenção anual (R$ 28.467,20) → imposto zero');

const tetoEducacao = simularIRPF({
  rendimentosTributaveisAnuais: 100000,
  despesasSaude: 0,
  despesasEducacao: 999999,
  previdenciaPgbl: 0,
  numDependentes: 1,
  impostoRetidoFonte: 0,
});
assertBRL(tetoEducacao.educacaoDeducao, 2 * 3561.5, 'educação limitada a R$ 3.561,50 por pessoa (titular + 1 dep.)');

const tetoPgbl = simularIRPF({
  rendimentosTributaveisAnuais: 100000,
  despesasSaude: 0,
  despesasEducacao: 0,
  previdenciaPgbl: 999999,
  numDependentes: 0,
  impostoRetidoFonte: 0,
});
assertBRL(tetoPgbl.pgblDeducao, 12000, 'PGBL limitado a 12% da renda bruta');

const tetoSimplificado = simularIRPF({
  rendimentosTributaveisAnuais: 500000,
  despesasSaude: 0,
  despesasEducacao: 0,
  previdenciaPgbl: 0,
  numDependentes: 0,
  impostoRetidoFonte: 0,
});
assertBRL(tetoSimplificado.descontoSimplificado, 16754.34, 'simplificado limitado ao teto de R$ 16.754,34');

assert(impostoPorTabela(28467.2, (await import('../src/lib/irpf.ts')).TABELA_ANUAL_EXERCICIO_2026) === 0, 'faixa 1: isenção no limite');
assert(reducaoMensal2026(5000) === 312.89, 'redução 2026: até R$ 5.000');
assert(reducaoMensal2026(8000) === 0, 'redução 2026: acima de R$ 7.350 é zero');

console.log('\n== format.ts ==');
assert(formatarBRL(3491.56) === 'R$ 3.491,56' || formatarBRL(3491.56).includes('3.491,56'), 'formatarBRL(3491.56)');
assert(mascararCpf('12345678909') === '123.***.***-09', 'mascararCpf esconde o meio');
assert(validarCpf('123.456.789-09') === true, 'validarCpf aceita 11 dígitos');
assert(validarCpf('12345') === false, 'validarCpf rejeita CPF curto');
assert(validarDataBR('15/07/2025') === true, 'validarDataBR aceita 15/07/2025');
assert(validarDataBR('32/13/2025') === false, 'validarDataBR rejeita dia/mês inválido');
assert(validarDataBR('2025-07-15') === false, 'validarDataBR rejeita formato ISO');
assert(formatarDataBR('2025-07-15') === '15/07/2025', 'formatarDataBR converte ISO → BR');

console.log('\n== persistence.ts — separação por cliente ==');
storageStub.clear();
storageStub.setItem('app:outra-chave', 'manter');

const clienteA = {
  id: 'cli-a',
  tipo: 'pessoa_fisica',
  nomeExibicao: 'Cliente A (fictício)',
  perfil: { nome: 'Cliente A' },
  gastos: [{ id: 'g1', valor: 100 }],
  documentos: [],
  checklist: [],
  inconsistencias: [],
  criadoEm: '2026-12-08',
};
const clienteB = {
  id: 'cli-b',
  tipo: 'contador_cliente',
  nomeExibicao: 'Cliente B (fictício)',
  perfil: { nome: 'Cliente B' },
  gastos: [],
  documentos: [],
  checklist: [],
  inconsistencias: [],
  criadoEm: '2026-12-08',
};
saveTodos([clienteA, clienteB] as never, { ids: ['cli-a', 'cli-b'], ativoId: 'cli-a', modo: 'contador' });
assert(loadIndice()?.ativoId === 'cli-a', 'índice guarda o cliente ativo');
assert(loadCliente('cli-a')?.gastos.length === 1, 'cliente A carrega seus gastos');
assert(loadCliente('cli-b')?.gastos.length === 0, 'cliente B não herda gastos do A');

const aEditado = { ...clienteA, gastos: [{ id: 'g1', valor: 999.99 }] };
saveCliente(aEditado as never);
assert(loadCliente('cli-a')?.gastos[0].valor === 999.99, 'edição do A persiste após reload');
assert(loadCliente('cli-b')?.gastos.length === 0, 'edição do A não vaza para o B');

removerCliente('cli-b');
assert(loadCliente('cli-b') === null, 'removerCliente apaga só o cliente B');
assert(loadCliente('cli-a') !== null, 'removerCliente não toca no cliente A');

limparDadosDemonstracao();
assert(loadCliente('cli-a') === null, 'limpar demonstração apaga o cliente A');
assert(loadIndice() === null, 'limpar demonstração apaga o índice');
assert(storageStub.getItem('app:outra-chave') === 'manter', 'limpar demonstração preserva chaves fora do prefixo declaro:');
assert(storageStub.keys().filter((k) => k.startsWith('declaro:')).length === 0, 'nenhuma chave declaro:* restante');

console.log(`\n${pass} passaram, ${fail} falharam.`);
if (fail > 0) {
  console.log('Falhas:', falhas.join(' | '));
  process.exit(1);
}
