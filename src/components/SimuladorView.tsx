import React, { useState, useMemo } from 'react';
import { 
  Calculator, 
  HelpCircle, 
  TrendingUp, 
  CheckCircle2, 
  AlertCircle, 
  Scale, 
  RotateCcw,
  Sparkles,
  ArrowRight
} from 'lucide-react';
import { simularIRPF, REGRAS_IRPF } from '../lib/irpf';
import { formatarBRL } from '../lib/format';
import { OtimizadorRestituicao } from './OtimizadorRestituicao';
import type { Cliente } from '../data/clients';

interface SimuladorViewProps {
  cliente?: Cliente;
}

export const SimuladorView: React.FC<SimuladorViewProps> = ({ cliente }) => {
  // Valores iniciais: somados dos gastos do cliente ativo; fallback para os
  // valores-padrão de exemplo quando o cliente não tem gastos registrados.
  const somaPorCategoria = (categoria: string) =>
    (cliente?.gastos ?? [])
      .filter((g) => g.categoria === categoria)
      .reduce((acc, g) => acc + g.valor, 0);
  const saudeInicial = somaPorCategoria('Saúde') || 15030;
  const educacaoInicial = somaPorCategoria('Educação') || 23800;
  const pgblInicial = somaPorCategoria('Previdência PGBL') || 15000;

  // Simulator inputs (pre-filled with the active client's data / sample)
  const [rendimentos, setRendimentos] = useState<number>(168400);
  const [despesasSaude, setDespesasSaude] = useState<number>(saudeInicial);
  const [despesasEducacao, setDespesasEducacao] = useState<number>(educacaoInicial);
  const [previdenciaPgbl, setPrevidenciaPgbl] = useState<number>(pgblInicial);
  const [numDependentes, setNumDependentes] = useState<number>(
    cliente?.perfil.dependentes.length || 2,
  );
  const [irrfPago, setIrrfPago] = useState<number>(26500);

  // Sanitização: valores negativos ou inválidos viram 0; dependentes
  // ficam entre 0 e 10. Sem isso, um campo apagado gerava NaN no cálculo.
  const sanitizar = (v: number) => (Number.isFinite(v) && v > 0 ? v : 0);
  const sanitizarDependentes = (v: number) =>
    Math.min(10, Math.max(0, Number.isFinite(v) ? Math.floor(v) : 0));
  const calculo = useMemo(
    () =>
      simularIRPF({
        rendimentosTributaveisAnuais: rendimentos,
        despesasSaude,
        despesasEducacao,
        previdenciaPgbl,
        numDependentes,
        impostoRetidoFonte: irrfPago,
      }),
    [rendimentos, despesasSaude, despesasEducacao, previdenciaPgbl, numDependentes, irrfPago],
  );

  const handleResetValores = () => {
    setRendimentos(168400);
    setDespesasSaude(15030);
    setDespesasEducacao(23800);
    setPrevidenciaPgbl(15000);
    setNumDependentes(2);
    setIrrfPago(26500);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-mono uppercase tracking-wider text-[#C74324]">
            Simulação — estimativa
          </span>
          <h1 className="text-2xl font-serif font-bold text-[#235451]">
            Simulador de Imposto & Restituição
          </h1>
          <p className="text-xs text-[#5E6F6A] mt-1">
            Compare o Modelo Simplificado (desconto de 20%) contra o Modelo Completo (deduções legais comprovadas).
            {cliente ? ` Valores iniciais somados dos gastos de ${cliente.nomeExibicao}.` : ''}
          </p>
          <p className="text-[11px] text-[#5E6F6A] mt-1">
            {REGRAS_IRPF.fonteTabelaAnual}. {REGRAS_IRPF.baseLegal}. Estimativa — não é o cálculo oficial; o valor definitivo é apurado pelo PGD.
          </p>
        </div>

        <button
          onClick={handleResetValores}
          className="text-xs text-[#5E6F6A] hover:text-[#235451] border border-[#E4DDC6] bg-[#FFFFFF] px-3 py-1.5 rounded-xl flex items-center gap-1.5 self-start transition-colors cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Restaurar Valores Padrão</span>
        </button>
      </div>

      {/* Mandatory Disclaimer Alert */}
      <div className="p-4 rounded-xl bg-[#FFFFFF] border border-[#E4DDC6] flex items-start gap-3">
        <Scale className="w-5 h-5 text-[#C74324] shrink-0 mt-0.5" />
        <div className="text-xs text-[#5E6F6A] leading-relaxed">
          <strong className="text-[#235451]">Aviso Legal Obrigatório:</strong> Esta ferramenta é uma simulação — estimativa — baseada nas alíquotas da tabela progressiva e limites vigentes do IRPF ({REGRAS_IRPF.fonteTabelaAnual}). O valor final definitivo e os lotes de pagamento são apurados e homologados exclusivamente pelo <em>Programa Gerador da Declaração (PGD)</em> da Receita Federal do Brasil.
        </div>
      </div>

      {/* WINNER RECOMMENDATION BANNER */}
      <div className="p-6 rounded-2xl bg-gradient-to-r from-[#235451] to-[#1E4A44] border-2 border-[#EC5D3D] flex flex-col md:flex-row items-start md:items-center justify-between gap-4 shadow-lg">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-[#C74324]" />
            <span className="text-xs font-mono uppercase tracking-wider font-bold text-[#C74324]">
              Opção Mais Vantajosa para seu Perfil
            </span>
          </div>
          <h2 className="text-xl font-serif font-bold text-[#235451]">
            {calculo.melhorModelo === 'completo' ? 'Declaração por Deduções Legais (Completa)' : 'Declaração por Desconto Simplificado'}
          </h2>
          <p className="text-xs text-[#5E6F6A]">
            Suas deduções comprovadas somam <strong className="text-[#235451]">{formatarBRL(calculo.totalDeducoesCompleto)}</strong>, superando o teto do desconto simplificado ({formatarBRL(REGRAS_IRPF.limiteDescontoSimplificado)}).
          </p>
        </div>

        <div className="p-4 rounded-xl bg-[#FDFBEF] border border-[#E4DDC6] text-left md:text-right shrink-0">
          <span className="text-[11px] text-[#5E6F6A] block">Vantagem Financeira Adicional</span>
          <span className="text-xl font-mono font-bold text-[#22C55E]">
            + {formatarBRL(calculo.diferencaVantagem)}
          </span>
          <span className="text-[10px] text-[#5E6F6A] block mt-0.5">a mais na sua restituição</span>
        </div>
      </div>

      {/* TWO COLUMNS: INPUTS VS RESULTS */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* INPUTS COLUMN (5 cols) */}
        <div className="lg:col-span-5 p-6 rounded-2xl bg-[#FFFFFF] border border-[#E4DDC6] space-y-4">
          <h3 className="text-sm font-serif font-bold text-[#235451] pb-2 border-b border-[#E4DDC6]">
            Parâmetros da Sua Declaração
          </h3>

          <div>
            <label htmlFor="sim-rendimentos" className="block text-xs font-medium text-[#5E6F6A] mb-1">
              Rendimentos Tributáveis Anuais (R$)
            </label>
            <input
              id="sim-rendimentos"
              type="number"
              min={0}
              value={rendimentos}
              onChange={(e) => setRendimentos(sanitizar(Number(e.target.value)))}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#FDFBEF] border border-[#E4DDC6] text-xs font-mono font-bold text-[#235451] focus:outline-hidden focus:border-[#EC5D3D]"
            />
          </div>

          <div>
            <label htmlFor="sim-saude" className="block text-xs font-medium text-[#5E6F6A] mb-1 flex items-center justify-between">
              <span>Gastos com Saúde (Sem Teto Legal)</span>
              <span className="text-[10px] text-[#22C55E]">100% elegível</span>
            </label>
            <input
              id="sim-saude"
              type="number"
              min={0}
              value={despesasSaude}
              onChange={(e) => setDespesasSaude(sanitizar(Number(e.target.value)))}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#FDFBEF] border border-[#E4DDC6] text-xs font-mono text-[#235451] focus:outline-hidden focus:border-[#EC5D3D]"
            />
          </div>

          <div>
            <label htmlFor="sim-educacao" className="block text-xs font-medium text-[#5E6F6A] mb-1 flex items-center justify-between">
              <span>Gastos com Instrução / Educação</span>
              <span className="text-[10px] text-[#C74324]">Teto R$ 3.561,50 / dependente</span>
            </label>
            <input
              id="sim-educacao"
              type="number"
              min={0}
              value={despesasEducacao}
              onChange={(e) => setDespesasEducacao(sanitizar(Number(e.target.value)))}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#FDFBEF] border border-[#E4DDC6] text-xs font-mono text-[#235451] focus:outline-hidden focus:border-[#EC5D3D]"
            />
          </div>

          <div>
            <label htmlFor="sim-pgbl" className="block text-xs font-medium text-[#5E6F6A] mb-1 flex items-center justify-between">
              <span>Previdência Complementar PGBL</span>
              <span className="text-[10px] text-[#5E6F6A]">Limite 12% da renda</span>
            </label>
            <input
              id="sim-pgbl"
              type="number"
              min={0}
              value={previdenciaPgbl}
              onChange={(e) => setPrevidenciaPgbl(sanitizar(Number(e.target.value)))}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#FDFBEF] border border-[#E4DDC6] text-xs font-mono text-[#235451] focus:outline-hidden focus:border-[#EC5D3D]"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="sim-dependentes" className="block text-xs font-medium text-[#5E6F6A] mb-1">
                Número de Dependentes
              </label>
              <input
                id="sim-dependentes"
                type="number"
                min={0}
                max={10}
                value={numDependentes}
                onChange={(e) => setNumDependentes(sanitizarDependentes(Number(e.target.value)))}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FDFBEF] border border-[#E4DDC6] text-xs font-mono text-[#235451] focus:outline-hidden focus:border-[#EC5D3D]"
              />
            </div>

            <div>
              <label htmlFor="sim-irrf" className="block text-xs font-medium text-[#5E6F6A] mb-1">
                IR Retido na Fonte (IRRF)
              </label>
              <input
                id="sim-irrf"
                type="number"
                min={0}
                value={irrfPago}
                onChange={(e) => setIrrfPago(sanitizar(Number(e.target.value)))}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FDFBEF] border border-[#E4DDC6] text-xs font-mono text-[#235451] focus:outline-hidden focus:border-[#EC5D3D]"
              />
            </div>
          </div>
        </div>

        {/* COMPARATIVE RESULTS COLUMN (7 cols) */}
        <div className="lg:col-span-7 grid grid-cols-1 md:grid-cols-2 gap-4 items-stretch">
          {/* CARD SIMPLIFICADO */}
          <div className={`p-6 rounded-2xl border flex flex-col justify-between transition-all ${
            calculo.melhorModelo === 'simplificado'
              ? 'bg-[#FFFFFF] border-[#EC5D3D]'
              : 'bg-[#FFFFFF]/60 border-[#E4DDC6]'
          }`}>
            <div className="space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-[#E4DDC6]">
                <div>
                  <h4 className="text-base font-serif font-bold text-[#235451]">
                    Modelo Simplificado
                  </h4>
                  <span className="text-[11px] text-[#5E6F6A]">Desconto padrão fixo de 20%</span>
                </div>
                {calculo.melhorModelo === 'simplificado' && (
                  <span className="text-[10px] px-2 py-0.5 rounded-md bg-[#EC5D3D] text-white font-bold">
                    Recomendado
                  </span>
                )}
              </div>

              <div className="space-y-2 text-xs">
                <div className="flex justify-between text-[#5E6F6A]">
                  <span>Desconto padrão aplicado:</span>
                  <span className="font-mono text-[#235451]">
                    {formatarBRL(calculo.descontoSimplificado)}
                  </span>
                </div>
                <div className="flex justify-between text-[#5E6F6A]">
                  <span>Base tributável apurada:</span>
                  <span className="font-mono text-[#235451]">
                    {formatarBRL(calculo.baseSimplificado)}
                  </span>
                </div>
                <div className="flex justify-between text-[#5E6F6A]">
                  <span>Imposto devido calculado:</span>
                  <span className="font-mono text-[#235451]">
                    {formatarBRL(calculo.impostoSimplificado)}
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-[#E4DDC6]">
              <span className="text-[11px] text-[#5E6F6A] block">
                {calculo.saldoSimplificado >= 0 ? 'Restituição Estimada' : 'Imposto a Pagar'}
              </span>
              <span className={`text-2xl font-serif font-bold font-mono-val ${
                calculo.saldoSimplificado >= 0 ? 'text-[#22C55E]' : 'text-[#EF4444]'
              }`}>
                {formatarBRL(Math.abs(calculo.saldoSimplificado))}
              </span>
            </div>
          </div>

          {/* CARD COMPLETO */}
          <div className={`p-6 rounded-2xl border flex flex-col justify-between transition-all ${
            calculo.melhorModelo === 'completo'
              ? 'bg-[#FFFFFF] border-[#22C55E] shadow-md'
              : 'bg-[#FFFFFF]/60 border-[#E4DDC6]'
          }`}>
            <div className="space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-[#E4DDC6]">
                <div>
                  <h4 className="text-base font-serif font-bold text-[#235451]">
                    Modelo Completo
                  </h4>
                  <span className="text-[11px] text-[#5E6F6A]">Deduções Legais Comprovadas</span>
                </div>
                {calculo.melhorModelo === 'completo' && (
                  <span className="text-[10px] px-2 py-0.5 rounded-md bg-[#22C55E] text-white font-bold">
                    Mais Vantajoso
                  </span>
                )}
              </div>

              <div className="space-y-2 text-xs">
                <div className="flex justify-between text-[#5E6F6A]">
                  <span>Total deduções válidas:</span>
                  <span className="font-mono text-[#235451]">
                    {formatarBRL(calculo.totalDeducoesCompleto)}
                  </span>
                </div>
                <div className="flex justify-between text-[#5E6F6A]">
                  <span>Base tributável apurada:</span>
                  <span className="font-mono text-[#235451]">
                    {formatarBRL(calculo.baseCompleto)}
                  </span>
                </div>
                <div className="flex justify-between text-[#5E6F6A]">
                  <span>Imposto devido calculado:</span>
                  <span className="font-mono text-[#235451]">
                    {formatarBRL(calculo.impostoCompleto)}
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-[#E4DDC6]">
              <span className="text-[11px] text-[#5E6F6A] block">
                {calculo.saldoCompleto >= 0 ? 'Restituição Estimada' : 'Imposto a Pagar'}
              </span>
              <span className={`text-2xl font-serif font-bold font-mono-val ${
                calculo.saldoCompleto >= 0 ? 'text-[#22C55E]' : 'text-[#EF4444]'
              }`}>
                {formatarBRL(Math.abs(calculo.saldoCompleto))}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* OTIMIZADOR DE RESTITUIÇÃO "E SE…" (Incremento 3) */}
      <OtimizadorRestituicao
        entrada={{
          rendimentosTributaveisAnuais: rendimentos,
          despesasSaude,
          despesasEducacao,
          previdenciaPgbl,
          numDependentes,
          impostoRetidoFonte: irrfPago,
        }}
      />
    </div>
  );
};
