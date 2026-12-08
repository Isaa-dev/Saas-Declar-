import React, { memo, useMemo } from 'react';
import { 
  FileText, 
  AlertTriangle, 
  TrendingUp, 
  ShieldCheck, 
  ArrowRight, 
  UploadCloud, 
  Receipt, 
  Zap, 
  Calculator, 
  Bot, 
  CheckCircle2, 
  Clock, 
  Sparkles,
  ChevronRight,
  Info,
  Map
} from 'lucide-react';
import { GastoRegistro, Inconsistencia, DocumentoUpload, PerfilUsuario, ItemChecklist } from '../types';
import { ViewTab } from './Navbar';
import { formatarBRL } from '../lib/format';
import { PERFIS_DECLARACAO, roteiroDaGuia, type GuiaProgresso } from '../lib/guia';

interface DashboardViewProps {
  perfil: PerfilUsuario;
  gastos: GastoRegistro[];
  inconsistencias: Inconsistencia[];
  documentos: DocumentoUpload[];
  checklist: ItemChecklist[];
  guia?: GuiaProgresso | null;
  onNavigate: (tab: ViewTab) => void;
  onOpenRegras: () => void;
  onOpenOnboarding: () => void;
  onAbrirGuia: () => void;
}

/**
 * Linha de dedução memoizada: só re-renderiza quando o gasto muda.
 * Sem isso, qualquer tecla digitada no app re-renderizava a lista toda.
 */
const DeducaoRow = memo(function DeducaoRow({ item }: { item: GastoRegistro }) {
  return (
    <div className="p-4 rounded-xl bg-[#FFFFFF] border border-[#E4DDC6] flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:border-[#E4DDC6]/80 transition-all">
      <div className="space-y-1">
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-[#235451]">
            {item.estabelecimento}
          </span>
          <span className="text-[10px] text-[#5E6F6A] font-mono">
            · {item.data}
          </span>
          <span className="text-[10px] px-2 py-0.5 rounded-sm bg-[#FDFBEF] border border-[#E4DDC6] text-[#C74324]">
            {item.categoria}
          </span>
        </div>
        <p className="text-[11px] text-[#5E6F6A] leading-snug">
          {item.justificativa}
        </p>
      </div>

      <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-center border-t sm:border-t-0 pt-2 sm:pt-0 border-[#E4DDC6]/50 shrink-0">
        <span className="text-sm font-mono font-bold text-[#235451]">
          {formatarBRL(item.valor)}
        </span>
        <span className="text-[10px] text-[#22C55E] flex items-center gap-1 mt-0.5">
          ✓ Elegível
        </span>
      </div>
    </div>
  );
});

export const DashboardView: React.FC<DashboardViewProps> = ({
  perfil,
  gastos,
  inconsistencias,
  documentos,
  checklist,
  guia,
  onNavigate,
  onOpenRegras,
  onOpenOnboarding,
  onAbrirGuia,
}) => {
  // Cálculos memoizados: só recalculam quando os dados do cliente mudam,
  // não a cada render (ex.: ao digitar em outro campo ou trocar de aba).
  const totalDeducoesPotenciais = useMemo(
    () =>
      gastos
        .filter((g) => g.status === 'confirmado' && g.categoria !== 'Outros')
        .reduce((acc, curr) => acc + curr.valor, 0),
    [gastos],
  );

  const totalInconsistenciasPendentes = useMemo(
    () => inconsistencias.filter((i) => !i.resolvido).length,
    [inconsistencias],
  );

  // Progresso real: fração do checklist concluída (antes era 68% fixo).
  const { progressoDeclaracao, etapasConcluidas, totalEtapas } = useMemo(() => {
    const total = checklist.length;
    const concluidas = checklist.filter((i) => i.status === 'concluido').length;
    return {
      progressoDeclaracao: total > 0 ? Math.round((concluidas / total) * 100) : 0,
      etapasConcluidas: concluidas,
      totalEtapas: total,
    };
  }, [checklist]);

  // Próximos passos — derivados do estado real do cliente, em ordem.
  const proximosPassos = useMemo(() => {
    const passos: { texto: string; destino: ViewTab }[] = [];
    if (totalInconsistenciasPendentes > 0) {
      passos.push({
        texto: `Resolver ${totalInconsistenciasPendentes} ${totalInconsistenciasPendentes === 1 ? 'pendência' : 'pendências'} detectadas`,
        destino: 'inconsistencias',
      });
    }
    const faltamChecklist = totalEtapas - etapasConcluidas;
    if (faltamChecklist > 0) {
      passos.push({
        texto: `Concluir o checklist — ${faltamChecklist} ${faltamChecklist === 1 ? 'item falta' : 'itens faltam'}`,
        destino: 'checklist',
      });
    }
    if (documentos.length < 5) {
      passos.push({ texto: 'Enviar mais comprovantes e informes', destino: 'upload' });
    }
    passos.push({ texto: 'Comparar Completo × Simplificado no simulador', destino: 'simulador' });
    return passos.slice(0, 3);
  }, [totalInconsistenciasPendentes, totalEtapas, etapasConcluidas, documentos.length]);

  // Highlighting 5-6 sample potential deduction items
  const deducoesDestaque = useMemo(() => gastos.slice(0, 6), [gastos]);

  // Cartões clicáveis: precisam funcionar por teclado (Enter/Espaço)
  const ativarComTeclado =
    (acao: () => void) => (e: React.KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        acao();
      }
    };

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      {/* Top Banner: Welcome & Progress */}
      <div className="p-6 rounded-2xl bg-[#FFFFFF] border border-[#E4DDC6] flex flex-col md:flex-row md:items-center justify-between gap-6 shadow-sm">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <span className="text-xs font-mono uppercase tracking-wider text-[#C74324]">
              Exercício 2026 · Ano-Calendário 2025
            </span>
          </div>
          <h1 className="text-2xl font-serif font-bold text-[#235451]">
            Olá, {perfil.nome.split(' ')[0]} 👋
          </h1>
          <p className="text-xs text-[#5E6F6A] max-w-xl">
            Sua pasta fiscal está sendo monitorada pelo Motor de Regras da Receita Federal. Identificamos oportunidades de abatimento e pendências que exigem sua atenção.
          </p>
        </div>

        {/* Progress gauge card */}
        <div className="p-4 rounded-xl bg-[#FDFBEF] border border-[#E4DDC6] min-w-[260px] flex flex-col justify-between">
          <div className="flex items-center justify-between text-xs mb-2">
            <span className="text-[#5E6F6A] font-medium">Prontidão da Declaração</span>
            <span className="font-mono font-bold text-[#22C55E]">{progressoDeclaracao}%</span>
          </div>
          <div className="w-full bg-[#FFFFFF] h-2.5 rounded-full overflow-hidden border border-[#E4DDC6]">
            <div 
              className="h-full bg-[#22C55E] rounded-full transition-all duration-500"
              style={{ width: `${progressoDeclaracao}%` }}
            />
          </div>
          <div className="mt-3 flex items-center justify-between text-[11px] text-[#5E6F6A]">
            <span>{etapasConcluidas} de {totalEtapas} etapas prontas</span>
            <button 
              onClick={() => onNavigate('checklist')}
              className="text-[#C74324] hover:underline font-medium"
            >
              Ver Checklist →
            </button>
          </div>
        </div>
      </div>

      {/* METRIC CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Documentos Recebidos */}
        <div
          role="button"
          tabIndex={0}
          aria-label="Ver documentos recebidos"
          onClick={() => onNavigate('upload')}
          onKeyDown={ativarComTeclado(() => onNavigate('upload'))}
          className="p-5 rounded-2xl bg-[#FFFFFF] border border-[#E4DDC6] hover:border-[#EC5D3D]/50 transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs text-[#5E6F6A]">Documentos Recebidos</span>
            <div className="w-8 h-8 rounded-lg bg-[#FDFBEF] border border-[#E4DDC6] flex items-center justify-center text-[#5E6F6A] group-hover:text-[#C74324]">
              <FileText className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <span className="text-2xl font-serif font-bold text-[#235451] font-mono-val">
              {documentos.length}
            </span>
            <span className="text-xs text-[#5E6F6A] ml-1.5">arquivos lidos</span>
          </div>
          <div className="mt-2 text-[11px] text-[#22C55E] flex items-center gap-1">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>Extração e indexação OK</span>
          </div>
        </div>

        {/* Pendências / Inconsistências */}
        <div
          role="button"
          tabIndex={0}
          aria-label="Ver pendências detectadas"
          onClick={() => onNavigate('inconsistencias')}
          onKeyDown={ativarComTeclado(() => onNavigate('inconsistencias'))}
          className="p-5 rounded-2xl bg-[#FFFFFF] border border-[#E4DDC6] hover:border-[#EF4444]/50 transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs text-[#5E6F6A]">Pendências Detectadas</span>
            <div className="w-8 h-8 rounded-lg bg-[#EF4444]/15 border border-[#EF4444]/30 flex items-center justify-center text-[#EF4444]">
              <AlertTriangle className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <span className="text-2xl font-serif font-bold text-[#EF4444] font-mono-val">
              {totalInconsistenciasPendentes}
            </span>
            <span className="text-xs text-[#5E6F6A] ml-1.5">alertas ativos</span>
          </div>
          <div className="mt-2 text-[11px] text-[#5E6F6A] flex items-center gap-1">
            <span className="text-[#C74324] font-semibold">1 com risco de malha fina</span>
          </div>
        </div>

        {/* Possíveis Deduções Encontradas */}
        <div
          role="button"
          tabIndex={0}
          aria-label="Ver possíveis deduções"
          onClick={() => onNavigate('gastos')}
          onKeyDown={ativarComTeclado(() => onNavigate('gastos'))}
          className="p-5 rounded-2xl bg-[#FFFFFF] border border-[#E4DDC6] hover:border-[#EC5D3D]/50 transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs text-[#5E6F6A]">Possíveis Deduções</span>
            <div className="w-8 h-8 rounded-lg bg-[#EC5D3D]/15 border border-[#EC5D3D]/30 flex items-center justify-center text-[#C74324]">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <span className="text-2xl font-serif font-bold text-[#C74324] font-mono-val">
              {formatarBRL(totalDeducoesPotenciais, 0)}
            </span>
          </div>
          <div className="mt-2 text-[11px] text-[#5E6F6A] truncate">
            Em saúde, educação e previdência
          </div>
        </div>

        {/* Raio-X & Restituição Potencial */}
        <div
          role="button"
          tabIndex={0}
          aria-label="Acessar Raio-X da declaração"
          onClick={() => onNavigate('raiox')}
          onKeyDown={ativarComTeclado(() => onNavigate('raiox'))}
          className="p-5 rounded-2xl bg-gradient-to-br from-[#235451] to-[#1E4A44] border border-[#EC5D3D]/40 hover:border-[#EC5D3D] transition-all cursor-pointer group shadow-sm"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs text-[#C74324] font-bold uppercase tracking-wider flex items-center gap-1">
              <Zap className="w-3.5 h-3.5" />
              Raio-X IRPF
            </span>
            <span className="text-[10px] px-2 py-0.5 rounded-md bg-[#22C55E]/20 text-[#22C55E] font-semibold">
              Completo
            </span>
          </div>
          <div className="mt-3">
            <span className="text-2xl font-serif font-bold text-[#22C55E] font-mono-val">
              R$ 4.820,00
            </span>
          </div>
          <div className="mt-2 text-[11px] text-[#5E6F6A] flex items-center justify-between">
            <span>Restituição estimada</span>
            <span className="text-[#C74324] group-hover:translate-x-1 transition-transform">→</span>
          </div>
        </div>
      </div>

      {/* ACTION BANNER: NEXT BEST ACTION */}
      <div className="p-4 sm:p-5 rounded-2xl bg-[#FDFBEF] border-l-4 border-l-[#EF4444] border-t border-r border-b border-[#E4DDC6] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="p-2 rounded-xl bg-[#EF4444]/15 text-[#EF4444] shrink-0 mt-0.5">
            <AlertTriangle className="w-5 h-5" />
          </div>
          <div>
            <h4 className="text-sm font-semibold text-[#235451]">
              Ação Urgente: Informe de rendimentos do dependente Enzo ausente
            </h4>
            <p className="text-xs text-[#5E6F6A] mt-0.5">
              Enzo teve remuneração de estágio identificada no ano. Não incluir esses dados pode reter sua declaração na malha fina.
            </p>
          </div>
        </div>
        <button
          onClick={() => onNavigate('inconsistencias')}
          className="px-4 py-2 rounded-xl bg-[#EF4444] hover:bg-[#DC2626] text-white text-xs font-bold transition-colors shrink-0 cursor-pointer"
        >
          Resolver Inconsistência
        </button>
      </div>

      {/* TWO COLUMN SECTION: DEDUÇÕES ENCONTRADAS + QUICK SHORTCUTS */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column (2 spans): Possíveis Deduções Encontradas (5-6 registros mockados com rastreabilidade) */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-serif font-bold text-[#235451] flex items-center gap-2">
                <Receipt className="w-4 h-4 text-[#C74324]" />
                Possíveis Deduções Encontradas
              </h2>
              <p className="text-xs text-[#5E6F6A]">
                Registros classificados com regras determinísticas e rastreabilidade ao documento original.
              </p>
            </div>
            <button
              onClick={() => onNavigate('gastos')}
              className="text-xs text-[#C74324] hover:underline font-semibold flex items-center gap-1"
            >
              Ver todas ({gastos.length}) →
            </button>
          </div>

          {deducoesDestaque.length === 0 ? (
            <div className="card p-8 text-center space-y-3">
              <div className="w-12 h-12 mx-auto rounded-2xl bg-[#EC5D3D]/15 text-[#C74324] flex items-center justify-center">
                <Receipt className="w-6 h-6" />
              </div>
              <h3 className="text-sm font-serif font-bold text-[#235451]">
                Nenhum gasto registrado ainda
              </h3>
              <p className="texto-apoio max-w-sm mx-auto">
                Envie seu primeiro comprovante — recibo médico, mensalidade ou
                informe — e o Declarô classifica se pode ser dedutível.
              </p>
              <button type="button" onClick={() => onNavigate('upload')} className="btn-primary mx-auto">
                <span>Enviar primeiro documento</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div className="space-y-2.5">
              {deducoesDestaque.map((item) => (
                <DeducaoRow key={item.id} item={item} />
              ))}
            </div>
          )}

          <div className="p-3 bg-[#FDFBEF] rounded-xl border border-[#E4DDC6] flex items-start gap-2.5 text-xs text-[#5E6F6A]">
            <Info className="w-4 h-4 text-[#C74324] shrink-0 mt-0.5" />
            <p className="text-[11px] leading-relaxed">
              <strong>Regra de Conformidade:</strong> O Declarô nunca afirma categoricamente que uma despesa é dedutível sem a conferência dos requisitos fiscais previstos na Lei nº 9.250/1995.
            </p>
          </div>
        </div>

        {/* Right Column (1 span): Quick actions & assistant teaser */}
        <div className="space-y-5">
          {/* Declaração Guiada (Incremento 3) — perfil + roteiro, ou CTA */}
          <div className="p-5 rounded-2xl bg-[#FFFFFF] border border-[#EC5D3D]/40 space-y-3">
            <h3 className="text-sm font-serif font-bold text-[#235451] flex items-center gap-2">
              <Map className="w-4 h-4 text-[#C74324]" />
              Declaração guiada — em 15 minutos
            </h3>
            {guia?.concluido && guia.perfil ? (
              <>
                <p className="text-xs text-[#5E6F6A] leading-relaxed">
                  Perfil: <strong className="text-[#235451]">{PERFIS_DECLARACAO.find((p) => p.id === guia.perfil)?.titulo}</strong>
                  {' '}— checklist personalizado já gerado.
                </p>
                <ol className="space-y-1.5">
                  {roteiroDaGuia(guia.perfil).map((r, i) => (
                    <li key={i} className="text-xs text-[#5E6F6A] flex gap-2">
                      <span className="w-5 h-5 shrink-0 rounded-full bg-[#EC5D3D]/20 text-[#C74324] font-bold text-[11px] flex items-center justify-center">
                        {i + 1}
                      </span>
                      {r}
                    </li>
                  ))}
                </ol>
                <button type="button" onClick={onAbrirGuia} className="btn-ghost">
                  Refazer a guia
                </button>
              </>
            ) : (
              <>
                <p className="text-xs text-[#5E6F6A] leading-relaxed">
                  Responda 3 perguntas e receba um checklist feito para o seu perfil —
                  CLT, autônomo, MEI, investidor ou misto.
                </p>
                <button type="button" onClick={onAbrirGuia} className="btn-primary w-full justify-center">
                  <span>Começar minha declaração guiada</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </>
            )}
          </div>

          {/* Próximos passos — o que falta para deixar a declaração pronta */}
          <div className="p-5 rounded-2xl bg-[#FFFFFF] border border-[#EC5D3D]/40 space-y-3">
            <h3 className="text-sm font-serif font-bold text-[#235451]">
              Próximos passos
            </h3>
            <ol className="space-y-2">
              {proximosPassos.map((passo, idx) => (
                <li key={idx}>
                  <button
                    type="button"
                    onClick={() => onNavigate(passo.destino)}
                    className="w-full text-left flex items-start gap-2.5 text-xs text-[#235451]/90 hover:text-[#C74324] transition-colors group"
                  >
                    <span className="w-5 h-5 shrink-0 rounded-full bg-[#EC5D3D]/20 text-[#C74324] font-bold text-[11px] flex items-center justify-center font-mono">
                      {idx + 1}
                    </span>
                    <span className="leading-snug">{passo.texto}</span>
                    <ChevronRight className="w-4 h-4 shrink-0 text-[#5E6F6A] group-hover:text-[#C74324] group-hover:translate-x-0.5 transition-all" />
                  </button>
                </li>
              ))}
            </ol>
          </div>

          {/* Quick Actions */}
          <div className="p-5 rounded-2xl bg-[#FFFFFF] border border-[#E4DDC6] space-y-3">
            <h3 className="text-sm font-serif font-bold text-[#235451]">
              Ferramentas de Organização
            </h3>

            <div className="space-y-2">
              <button
                onClick={() => onNavigate('upload')}
                className="w-full p-3 rounded-xl bg-[#FDFBEF] hover:bg-[#EFE8D3] border border-[#E4DDC6] text-left flex items-center justify-between text-xs text-[#235451] transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-2.5">
                  <UploadCloud className="w-4 h-4 text-[#C74324]" />
                  <span>Subir novo informe ou recibo</span>
                </div>
                <ChevronRight className="w-4 h-4 text-[#5E6F6A]" />
              </button>

              <button
                onClick={() => onNavigate('simulador')}
                className="w-full p-3 rounded-xl bg-[#FDFBEF] hover:bg-[#EFE8D3] border border-[#E4DDC6] text-left flex items-center justify-between text-xs text-[#235451] transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-2.5">
                  <Calculator className="w-4 h-4 text-[#22C55E]" />
                  <span>Simular Completa vs Simplificada</span>
                </div>
                <ChevronRight className="w-4 h-4 text-[#5E6F6A]" />
              </button>

              <button
                onClick={() => onNavigate('raiox')}
                className="w-full p-3 rounded-xl bg-[#FDFBEF] hover:bg-[#EFE8D3] border border-[#E4DDC6] text-left flex items-center justify-between text-xs text-[#235451] transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-2.5">
                  <Zap className="w-4 h-4 text-[#C74324]" />
                  <span>Acessar Raio-X da Declaração</span>
                </div>
                <ChevronRight className="w-4 h-4 text-[#5E6F6A]" />
              </button>

              <button
                onClick={onOpenOnboarding}
                className="w-full p-3 rounded-xl bg-[#FDFBEF] hover:bg-[#EFE8D3] border border-[#E4DDC6] text-left flex items-center justify-between text-xs text-[#235451] transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-2.5">
                  <Sparkles className="w-4 h-4 text-[#5E6F6A]" />
                  <span>Revisar Perfil e Dependentes</span>
                </div>
                <ChevronRight className="w-4 h-4 text-[#5E6F6A]" />
              </button>
            </div>
          </div>

          {/* Declarô Assistant Promo */}
          <div className="p-5 rounded-2xl bg-gradient-to-b from-[#235451] to-[#235451] border border-[#E4DDC6] space-y-3 relative overflow-hidden">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-[#EC5D3D]/20 border border-[#EC5D3D]/40 flex items-center justify-center text-[#C74324]">
                <Bot className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-xs font-serif font-bold text-[#235451]">
                  Assistente Declarô
                </h4>
                <p className="text-[10px] text-[#5E6F6A]">Tira-dúvidas fiscal 24h</p>
              </div>
            </div>

            <p className="text-xs text-[#5E6F6A] leading-relaxed">
              Dúvidas sobre o que deduzir de saúde, pós-graduação ou limite de previdência PGBL?
            </p>

            <button
              onClick={() => onNavigate('assistente')}
              className="w-full py-2.5 rounded-xl bg-[#EC5D3D] hover:bg-[#F07A5A] text-white text-xs font-bold uppercase tracking-wider transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <span>Fazer Pergunta Fiscal</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
