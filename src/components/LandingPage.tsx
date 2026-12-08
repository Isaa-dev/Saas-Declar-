import React, { useState } from 'react';
import { 
  ArrowRight, 
  ShieldCheck, 
  FileCheck2, 
  TrendingUp, 
  Zap, 
  Check, 
  Sparkles, 
  ChevronRight,
  ChevronDown,
  Calculator,
  Lock,
  UploadCloud,
  Search,
  CheckCircle2,
  Award,
} from 'lucide-react';
import { Logo } from './Logo';
import { ViewTab } from './Navbar';
import { formatarBRL } from '../lib/format';
import { PLANOS } from '../lib/planos';

interface LandingPageProps {
  onGoToApp: (tab?: ViewTab) => void;
  onOpenAuth: () => void;
  onOpenRegras: () => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({ onGoToApp, onOpenAuth, onOpenRegras }) => {
  const [activeFaq, setActiveFaq] = useState<number | null>(0);
  const [interactiveHeroTab, setInteractiveHeroTab] = useState<'resumo' | 'documentos' | 'inconsistencias'>('resumo');
  const [simRenda, setSimRenda] = useState(140000);
  const [simSaude, setSimSaude] = useState(12000);
  const [simEducacao, setSimEducacao] = useState(8500);

  // Quick live math for the landing mini-simulator
  const tetoEdu = 3561.50 * 2;
  const eduEfetiva = Math.min(simEducacao, tetoEdu);
  const deducoesLegais = simSaude + eduEfetiva + 4550.16; // 2 deps
  const descSimplificado = Math.min(simRenda * 0.20, 16754.34);
  const vantagemCompleta = Math.max(0, deducoesLegais - descSimplificado) * 0.275;

  const faqs = [
    {
      p: 'O Declarô substitui o programa oficial da Receita Federal?',
      r: 'Não. O Declarô é um assistente inteligente de organização, auditoria e conferência prévia. Ele reúne seus informes de bancos, recibos médicos e despesas, aplicando as regras fiscais oficiais para que você saiba exatamente o que preencher no Programa Gerador da Declaração (PGD) da Receita sem erros ou esquecimentos.'
    },
    {
      p: 'Como o Declarô evita que eu caia na malha fina?',
      r: 'Nosso Motor de Regras cruza seus comprovantes com as mesmas regras que a Receita Federal utiliza nos cruzamentos eletrônicos (DIRF, DMED e e-Financeira). Alertamos sobre recibos duplicados, limites excedidos em educação, despesas médicas sem CPF/CRM válido e rendimentos de dependentes não informados.'
    },
    {
      p: 'Por que o Declarô não "afirma" que uma despesa é dedutível?',
      r: 'Por rigor ético e conformidade legal. Nenhuma IA séria deve garantir dedutibilidade absoluta sem a avaliação dos comprovantes fiscais hábeis. O Declarô classifica como "pode ser elegível, confira os requisitos" e sempre vincula o documento de origem e a lei aplicável (Lei nº 9.250/1995).'
    },
    {
      p: 'Posso usar o Declarô gratuitamente?',
      r: 'Sim! Nosso plano Grátis permite enviar até 5 documentos, acessar o checklist de conferência e testar o simulador completo. Você só faz o upgrade para o Premium se desejar documentos ilimitados, o Raio-X completo e a detecção avançada de inconsistências.'
    },
    {
      p: 'Meus dados bancários e de saúde estão seguros?',
      r: 'Com certeza. Os dados e comprovantes são armazenados em ambiente isolado com criptografia em trânsito e em repouso. Nós não comercializamos dados nem compartilhamos seus arquivos com terceiros.'
    }
  ];

  const solucoes = [
    {
      icone: ShieldCheck,
      titulo: 'Score de Malha Fina',
      texto: 'Um score de 0 a 100 que mostra o risco real da sua declaração cair na malha fina — com cada fator explicado e a ação exata para resolver.',
      tab: 'raiox' as ViewTab,
      destaque: true,
    },
    {
      icone: TrendingUp,
      titulo: 'Otimizador “E se…”',
      texto: 'Simule aportes em PGBL e doações e veja quanto a mais de restituição cada cenário devolve — antes de você gastar.',
      tab: 'simulador' as ViewTab,
      destaque: false,
    },
    {
      icone: Sparkles,
      titulo: 'Declaração Guiada',
      texto: 'Um roteiro em passos para CLT, autônomo, MEI ou investidor, com checklist personalizado. A promessa: declarar em 15 minutos.',
      tab: 'dashboard' as ViewTab,
      destaque: false,
    },
    {
      icone: Calculator,
      titulo: 'Simulador IRPF',
      texto: 'Completo × Simplificado lado a lado, com a tabela do exercício 2026 e os tetos de educação, PGBL e dependentes aplicados.',
      tab: 'simulador' as ViewTab,
      destaque: false,
    },
    {
      icone: CheckCircle2,
      titulo: 'Checklist Inteligente',
      texto: 'A lista do que falta para a sua declaração, por perfil — sem documento esquecido na última semana de abril.',
      tab: 'checklist' as ViewTab,
      destaque: false,
    },
    {
      icone: Zap,
      titulo: 'Raio-X da Declaração',
      texto: 'O painel executivo: deduções mapeadas, inconsistências e a restituição estimada em uma única tela.',
      tab: 'raiox' as ViewTab,
      destaque: false,
    },
  ];

  const processo = [
    { icone: UploadCloud, titulo: 'Enviar documentos', texto: 'Informes, recibos médicos, notas de educação e previdência em uma pasta única, com rastreabilidade ao original.' },
    { icone: Search, titulo: 'Cruzar com as regras', texto: 'O motor de regras confere tetos, duplicidades e rendimentos de dependentes com as regras da Receita.' },
    { icone: Calculator, titulo: 'Ver a restituição', texto: 'Compare os modelos Completo e Simplificado e descubra qual devolve mais para você.' },
    { icone: ShieldCheck, titulo: 'Revisar o risco', texto: 'O Score de Malha Fina aponta o que ainda pesa contra você — e o que fazer para resolver.' },
    { icone: FileCheck2, titulo: 'Declarar no PGD', texto: 'Exporte o resumo pré-formatado e preencha o programa oficial com confiança, sem digitar no escuro.' },
  ];

  return (
    <div className="min-h-screen bg-[#FDFBEF] text-[#235451]">
      {/* HERO ESCURO — verde, headline grande, palavra em destaque laranja */}
      <section className="relative overflow-hidden bg-[#235451] text-white">
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-[#EC5D3D]/15 blur-[120px] pointer-events-none rounded-full" />
        <div className="absolute bottom-0 left-0 w-[400px] h-[300px] bg-white/5 blur-[100px] pointer-events-none rounded-full" />

        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 pt-12 pb-16 lg:pt-20 lg:pb-24 text-center">
          {/* Top Announcement Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/10 border border-white/20 text-xs text-[#FDFBEF] mb-8 shadow-sm">
            <span className="w-2 h-2 rounded-full bg-[#22C55E] animate-pulse" />
            <span className="text-white font-medium">IRPF 2026</span>
            <span className="text-white/50">·</span>
            <span>Motor Tributário da Receita Federal Atualizado</span>
            <ChevronRight className="w-3.5 h-3.5 text-white/70" />
          </div>

          {/* Hero Main Headline — a palavra em laranja vai num selo de fundo
              laranja com texto branco: laranja como texto sobre verde dá só
              2,52:1; no selo, o branco em negrito sobre laranja é a
              combinação mais legível da paleta. */}
          <h1 className="text-4xl sm:text-5xl lg:text-7xl font-sans font-extrabold text-white tracking-tight max-w-4xl mx-auto leading-[1.08]">
            A malha fina pega quem declara no escuro.{' '}
            <span className="inline-block bg-[#EC5D3D] text-white px-3 py-1 rounded-2xl">Declare com o Declarô</span>{' '}
            e receba sua maior restituição.
          </h1>

          <p className="mt-6 text-base sm:text-lg text-[#C9D6D2] max-w-2xl mx-auto leading-relaxed font-normal">
            Envie informes, recibos e notas fiscais. O Declarô organiza tudo,
            cruza com as regras da Receita Federal, aponta inconsistências e
            compara os modelos Completo e Simplificado — para você enviar a
            declaração certa, sem medo.
          </p>

          {/* Action CTAs — principal laranja, secundário outline branco */}
          <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-4">
            <button
              onClick={onOpenAuth}
              className="btn-primary w-full sm:w-auto px-8 py-3.5 text-sm normal-case tracking-normal group"
            >
              <span>Criar conta grátis</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </button>

            <button
              onClick={() => onGoToApp('simulador')}
              className="w-full sm:w-auto px-6 py-3.5 text-sm rounded-xl border border-white/40 text-white font-semibold hover:bg-white/10 transition-colors flex items-center justify-center gap-2 cursor-pointer"
            >
              <Calculator className="w-4 h-4" />
              <span>Simular minha restituição</span>
            </button>
          </div>

          {/* Faixa de confiança imediata abaixo dos CTAs */}
          <p className="mt-5 text-[11px] text-[#C9D6D2]">
            Sem cartão de crédito · Cancele quando quiser · Seus dados não são vendidos (LGPD)
          </p>
          <p className="mt-1 text-[11px]">
            <button onClick={() => onGoToApp('dashboard')} className="text-white font-medium hover:underline">
              ou explore o painel demonstrativo →
            </button>
          </p>

          {/* Faixa de prova — só fatos do produto, nenhum número inventado */}
          <div className="mt-12 grid grid-cols-2 lg:grid-cols-4 gap-3 max-w-4xl mx-auto text-left">
            <div className="p-4 rounded-2xl bg-white/5 border border-white/10">
              <p className="text-xl font-mono font-bold text-white">2026</p>
              <p className="text-xs text-[#C9D6D2] mt-1 leading-relaxed">Tabela IRPF do exercício 2026, ano-calendário 2025</p>
            </div>
            <div className="p-4 rounded-2xl bg-white/5 border border-white/10">
              <p className="text-xl font-mono font-bold text-white">2 modelos</p>
              <p className="text-xs text-[#C9D6D2] mt-1 leading-relaxed">Completo × Simplificado comparados lado a lado</p>
            </div>
            <div className="p-4 rounded-2xl bg-white/5 border border-white/10">
              <p className="text-xl font-mono font-bold text-white">5 docs grátis</p>
              <p className="text-xs text-[#C9D6D2] mt-1 leading-relaxed">Comece sem pagar; ilimitado no Premium</p>
            </div>
            <div className="p-4 rounded-2xl bg-white/5 border border-white/10">
              <p className="text-xl font-mono font-bold text-white">30 clientes</p>
              <p className="text-xs text-[#C9D6D2] mt-1 leading-relaxed">No plano Profissional, para contadores</p>
            </div>
          </div>

          {/* INTERACTIVE MOCKUP HERO CARD */}
          <div className="mt-12 max-w-4xl mx-auto rounded-2xl bg-[#FFFFFF] border border-[#E4DDC6] shadow-2xl overflow-hidden text-left">
            {/* Window bar */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between px-5 py-3.5 border-b border-[#E4DDC6] bg-[#FDFBEF]/90 gap-3">
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-1.5">
                  <div className="w-3 h-3 rounded-full bg-[#EF4444]" />
                  <div className="w-3 h-3 rounded-full bg-[#EAB308]" />
                  <div className="w-3 h-3 rounded-full bg-[#22C55E]" />
                </div>
                <div className="h-4 w-px bg-[#E4DDC6] mx-1 hidden sm:block" />
                <span className="text-xs font-mono text-[#5E6F6A]">declaro.app/painel-fiscal</span>
              </div>

              {/* Mockup tabs */}
              <div className="flex items-center gap-1 bg-[#FFFFFF] p-1 rounded-lg border border-[#E4DDC6] text-xs">
                <button
                  type="button"
                  onClick={() => setInteractiveHeroTab('resumo')}
                  className={`px-3 py-1 rounded-md transition-all font-medium ${
                    interactiveHeroTab === 'resumo'
                      ? 'bg-[#FDFBEF] text-[#235451] shadow-xs'
                      : 'text-[#5E6F6A] hover:text-[#235451]'
                  }`}
                >
                  Visão Geral
                </button>
                <button
                  type="button"
                  onClick={() => setInteractiveHeroTab('documentos')}
                  className={`px-3 py-1 rounded-md transition-all font-medium ${
                    interactiveHeroTab === 'documentos'
                      ? 'bg-[#FDFBEF] text-[#235451] shadow-xs'
                      : 'text-[#5E6F6A] hover:text-[#235451]'
                  }`}
                >
                  5 Documentos Lidos
                </button>
                <button
                  type="button"
                  onClick={() => setInteractiveHeroTab('inconsistencias')}
                  className={`px-3 py-1 rounded-md transition-all font-medium flex items-center gap-1 ${
                    interactiveHeroTab === 'inconsistencias'
                      ? 'bg-[#FDFBEF] text-[#EF4444] shadow-xs font-bold'
                      : 'text-[#5E6F6A] hover:text-[#235451]'
                  }`}
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-[#EF4444]" />
                  Pendências (4)
                </button>
              </div>
            </div>

            {/* Mockup Body Content */}
            <div className="p-5 sm:p-6 bg-[#FFFFFF]">
              {interactiveHeroTab === 'resumo' && (
                <div className="space-y-5 animate-in fade-in duration-200">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="p-4 rounded-xl bg-[#FDFBEF] border border-[#E4DDC6]">
                      <span className="text-xs text-[#5E6F6A]">Transações Mapeadas</span>
                      <p className="text-2xl font-bold font-mono text-[#235451] mt-1">1.247</p>
                      <span className="text-[11px] text-[#22C55E] flex items-center gap-1 mt-1">
                        ✓ 100% comprovadas
                      </span>
                    </div>

                    <div className="p-4 rounded-xl bg-[#FDFBEF] border border-[#E4DDC6]">
                      <span className="text-xs text-[#5E6F6A]">Possíveis Deduções</span>
                      <p className="text-2xl font-bold font-mono text-[#C74324] mt-1">R$ 38.640</p>
                      <span className="text-[11px] text-[#5E6F6A] mt-1 block">
                        Saúde, Educação, PGBL
                      </span>
                    </div>

                    <div className="p-4 rounded-xl bg-[#FDFBEF] border border-[#E4DDC6]">
                      <span className="text-xs text-[#5E6F6A]">Restituição Estimada</span>
                      <p className="text-2xl font-bold font-mono text-[#22C55E] mt-1">R$ 4.820,00</p>
                      <span className="text-[11px] text-[#C74324] mt-1 block font-semibold">
                        Modelo Completo é + vantajoso
                      </span>
                    </div>
                  </div>

                  <div className="p-3.5 rounded-xl bg-[#FDFBEF] border border-[#E4DDC6] flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-[#EF4444]" />
                      <span className="text-[#235451]">
                        <strong>Alerta Preventivo:</strong> Recibo de consulta odontológica identificado em duplicidade (R$ 1.800,00).
                      </span>
                    </div>
                    <button
                      onClick={() => onGoToApp('inconsistencias')}
                      className="text-[#C74324] font-bold hover:underline shrink-0 ml-3"
                    >
                      Auditar →
                    </button>
                  </div>
                </div>
              )}

              {interactiveHeroTab === 'documentos' && (
                <div className="space-y-3 animate-in fade-in duration-200 text-xs">
                  <div className="p-3 rounded-xl bg-[#FDFBEF] border border-[#E4DDC6] flex items-center justify-between">
                    <div>
                      <strong className="text-[#235451] block">Informe_Rendimentos_TechSolutions.pdf</strong>
                      <span className="text-[#5E6F6A] text-[11px]">Rendimento Tributável: R$ 168.400,00 · CNPJ 14.288.901/0001-44</span>
                    </div>
                    <span className="text-[10px] px-2 py-0.5 rounded-sm bg-[#22C55E]/20 text-[#22C55E] font-bold">
                      Processado
                    </span>
                  </div>

                  <div className="p-3 rounded-xl bg-[#FDFBEF] border border-[#E4DDC6] flex items-center justify-between">
                    <div>
                      <strong className="text-[#235451] block">Extrato_Anual_Bradesco_Saude.pdf</strong>
                      <span className="text-[#5E6F6A] text-[11px]">Despesas Médicas: R$ 8.940,00 · Titular e Dependentes</span>
                    </div>
                    <span className="text-[10px] px-2 py-0.5 rounded-sm bg-[#22C55E]/20 text-[#22C55E] font-bold">
                      Elegível
                    </span>
                  </div>

                  <div className="p-3 rounded-xl bg-[#FDFBEF] border border-[#E4DDC6] flex items-center justify-between">
                    <div>
                      <strong className="text-[#235451] block">Declaracao_Colegio_Santo_Agostinho.pdf</strong>
                      <span className="text-[#5E6F6A] text-[11px]">Mensalidades: R$ 14.200,00 (limitado a R$ 3.561,50 por lei)</span>
                    </div>
                    <span className="text-[10px] px-2 py-0.5 rounded-sm bg-[#EC5D3D]/20 text-[#C74324] font-bold">
                      Teto Aplicado
                    </span>
                  </div>
                </div>
              )}

              {interactiveHeroTab === 'inconsistencias' && (
                <div className="space-y-3 animate-in fade-in duration-200 text-xs">
                  <div className="p-3.5 rounded-xl bg-[#FDFBEF] border-l-4 border-l-[#EF4444] border-t border-r border-b border-[#E4DDC6]">
                    <div className="flex items-center justify-between">
                      <strong className="text-[#EF4444]">Rendimento de estágio do dependente ausente</strong>
                      <span className="text-[10px] text-[#5E6F6A]">Risco DIRF</span>
                    </div>
                    <p className="text-[11px] text-[#5E6F6A] mt-1">
                      O dependente Enzo recebeu R$ 8.400,00 no ano. Inclua nos rendimentos para não cair em malha fina.
                    </p>
                  </div>

                  <div className="p-3.5 rounded-xl bg-[#FDFBEF] border-l-4 border-l-[#EAB308] border-t border-r border-b border-[#E4DDC6]">
                    <div className="flex items-center justify-between">
                      <strong className="text-[#EAB308]">Recibo de fisioterapia sem CREFITO do profissional</strong>
                      <span className="text-[10px] text-[#5E6F6A]">Exigência RFB</span>
                    </div>
                    <p className="text-[11px] text-[#5E6F6A] mt-1">
                      Comprovante de R$ 1.450,00 necessita de número de conselho regional para respaldo da dedução.
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* Bottom bar inside mockup */}
            <div className="px-5 py-3 border-t border-[#E4DDC6] bg-[#FDFBEF]/90 flex items-center justify-between text-xs">
              <span className="text-[#5E6F6A]">
                Status da Pasta Fiscal: <strong className="text-[#22C55E]">68% Pronta para o PGD</strong>
              </span>
              <button
                onClick={() => onGoToApp('dashboard')}
                className="px-3 py-1 rounded-lg bg-[#EC5D3D] text-white font-bold hover:bg-[#F07A5A] transition-colors"
              >
                Abrir Painel Completo →
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* SOLUÇÕES — bento de funcionalidades */}
      <section className="py-20 bg-[#FDFBEF]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-xs font-mono uppercase tracking-wider text-[#C74324]">
              Soluções do Declarô
            </span>
            <h2 className="text-3xl sm:text-4xl font-sans font-bold text-[#235451] mt-2">
              Tudo o que a sua declaração precisa, em um só lugar
            </h2>
            <p className="text-sm text-[#5E6F6A] mt-3">
              Não deixe para reunir papéis na última semana de abril. Tenha controle fiscal contínuo e sem estresse.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {solucoes.map((solucao) => {
              const Icone = solucao.icone;
              return (
                <article
                  key={solucao.titulo}
                  className={`p-6 rounded-2xl border flex flex-col justify-between gap-4 transition-colors ${
                    solucao.destaque
                      ? 'bg-[#235451] border-[#235451] text-white shadow-xl md:col-span-2 lg:col-span-1'
                      : 'bg-[#FFFFFF] border-[#E4DDC6] hover:border-[#EC5D3D]/40'
                  }`}
                >
                  <div className="space-y-3">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                      solucao.destaque ? 'bg-[#EC5D3D] text-white' : 'bg-[#EC5D3D]/15 text-[#C74324]'
                    }`}>
                      <Icone className="w-5 h-5" />
                    </div>
                    <h3 className={`text-base font-bold ${solucao.destaque ? 'text-white' : 'text-[#235451]'}`}>
                      {solucao.titulo}
                    </h3>
                    <p className={`text-xs leading-relaxed ${solucao.destaque ? 'text-[#C9D6D2]' : 'text-[#5E6F6A]'}`}>
                      {solucao.texto}
                    </p>
                  </div>
                  <button
                    onClick={() => onGoToApp(solucao.tab)}
                    className={`inline-flex items-center gap-1 text-xs font-bold cursor-pointer ${
                      solucao.destaque ? 'text-white hover:underline' : 'text-[#C74324] hover:underline'
                    }`}
                  >
                    Saiba mais <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* NOSSO PROCESSO — 5 passos */}
      <section className="py-20 bg-[#F5EFE0] border-y border-[#E4DDC6]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="selo">Nosso processo</span>
            <h2 className="text-3xl sm:text-4xl font-sans font-bold text-[#235451] mt-2">
              Do recibo solto à declaração enviada em 5 passos
            </h2>
            <p className="texto-apoio mt-3 text-sm">
              Sem instalar nada, sem planilha e sem decorar regra fiscal.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6">
            {processo.map((passo, idx) => {
              const Icone = passo.icone;
              return (
                <div key={passo.titulo} className="card card-hover space-y-3 relative">
                  <div className="flex items-center justify-between">
                    <div className="w-10 h-10 rounded-xl bg-[#EC5D3D]/15 text-[#C74324] flex items-center justify-center">
                      <Icone className="w-5 h-5" />
                    </div>
                    <span className="text-3xl font-mono font-bold text-[#235451]/30">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-[#235451]">{passo.titulo}</h3>
                  <p className="texto-apoio">{passo.texto}</p>
                </div>
              );
            })}
          </div>

          <div className="text-center mt-10">
            <button onClick={onOpenAuth} className="btn-primary">
              <span>Começar agora — é grátis</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>

      {/* MINI SIMULADOR INTERATIVO DIRETO NA LANDING */}
      <section className="py-20 bg-[#FDFBEF]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-xs font-mono uppercase tracking-wider text-[#C74324]">
              Simulação Prévia Instantânea
            </span>
            <h2 className="text-3xl font-sans font-bold text-[#235451] mt-2">
              Descubra qual modelo vale mais a pena para você
            </h2>
            <p className="text-sm text-[#5E6F6A] mt-2">
              Ajuste sua estimativa anual e compare o desconto padrão de 20% com as deduções completas.
            </p>
          </div>

          <div className="p-6 sm:p-8 rounded-3xl bg-[#FFFFFF] border border-[#E4DDC6] shadow-xl grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
            {/* Controls */}
            <div className="space-y-5 text-xs">
              <div>
                <div className="flex justify-between mb-1.5">
                  <span className="text-[#5E6F6A] font-medium">Rendimento Tributável Anual</span>
                  <span className="font-mono font-bold text-[#235451]">{formatarBRL(simRenda, 0)}</span>
                </div>
                <input
                  type="range"
                  min="40000"
                  max="400000"
                  step="5000"
                  value={simRenda}
                  onChange={(e) => setSimRenda(Number(e.target.value))}
                  className="w-full accent-[#EC5D3D] cursor-pointer"
                />
              </div>

              <div>
                <div className="flex justify-between mb-1.5">
                  <span className="text-[#5E6F6A] font-medium">Despesas Médicas e Plano de Saúde</span>
                  <span className="font-mono font-bold text-[#235451]">{formatarBRL(simSaude, 0)}</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="60000"
                  step="1000"
                  value={simSaude}
                  onChange={(e) => setSimSaude(Number(e.target.value))}
                  className="w-full accent-[#EC5D3D] cursor-pointer"
                />
              </div>

              <div>
                <div className="flex justify-between mb-1.5">
                  <span className="text-[#5E6F6A] font-medium">Despesas com Instrução / Escolas</span>
                  <span className="font-mono font-bold text-[#235451]">{formatarBRL(simEducacao, 0)}</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="50000"
                  step="1000"
                  value={simEducacao}
                  onChange={(e) => setSimEducacao(Number(e.target.value))}
                  className="w-full accent-[#EC5D3D] cursor-pointer"
                />
              </div>

              <div className="pt-2 text-[11px] text-[#5E6F6A] flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-[#22C55E]" />
                <span>Considerando 2 dependentes legais (R$ 4.550,16 dedutíveis).</span>
              </div>
            </div>

            {/* Results card */}
            <div className="p-6 rounded-2xl bg-[#FDFBEF] border border-[#E4DDC6] flex flex-col justify-between space-y-4">
              <div>
                <span className="text-[10px] font-mono uppercase tracking-wider text-[#C74324] font-bold">
                  Diagnóstico Automático
                </span>
                <h3 className="text-xl font-bold text-[#235451] mt-1">
                  {deducoesLegais > descSimplificado ? 'Modelo Completo é o Vencedor' : 'Modelo Simplificado é mais vantajoso'}
                </h3>
                <p className="text-xs text-[#5E6F6A] mt-1">
                  Suas deduções comprovadas somam <strong className="text-[#235451]">{formatarBRL(deducoesLegais)}</strong> contra o limite de R$ 16.754,34 do simplificado.
                </p>
              </div>

              <div className="p-4 rounded-xl bg-[#FFFFFF] border border-[#E4DDC6] flex items-center justify-between">
                <span className="text-xs text-[#5E6F6A]">Economia estimada no imposto:</span>
                <span className="text-2xl font-mono font-bold text-[#22C55E]">
                  + {formatarBRL(vantagemCompleta, 0)}
                </span>
              </div>

              <button
                onClick={() => onGoToApp('simulador')}
                className="w-full py-3 rounded-xl bg-[#EC5D3D] hover:bg-[#F07A5A] text-white font-bold text-xs uppercase tracking-wider transition-colors flex items-center justify-center gap-2 cursor-pointer shadow-md"
              >
                <span>Abrir Simulador Detalhado com Gráficos</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* BLOCO DE IMPACTO — verde, com área visual e barra laranja de estatísticas */}
      <section className="py-20 bg-[#235451] text-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
            <div className="space-y-4">
              <span className="text-xs font-mono uppercase tracking-wider text-white font-bold flex items-center gap-1.5">
                <Zap className="w-4 h-4 fill-[#EC5D3D]" />
                O Diferencial Exclusivo
              </span>
              <h2 className="text-3xl sm:text-4xl font-sans font-bold text-white">
                O “Raio-X da Declaração”
              </h2>
              <p className="text-sm text-[#C9D6D2] leading-relaxed">
                Um painel executivo com números consolidados de alto impacto que comprova quanto você vai economizar legalmente e quais riscos foram eliminados antes do envio à Receita Federal.
              </p>
              <div className="pt-2 flex flex-wrap items-center gap-3">
                <button
                  onClick={() => onGoToApp('raiox')}
                  className="px-6 py-3 rounded-xl bg-[#EC5D3D] hover:bg-[#F07A5A] text-white font-bold text-xs uppercase tracking-wider transition-all flex items-center gap-2 cursor-pointer shadow-md"
                >
                  <span>Explorar Raio-X Interativo</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  onClick={onOpenRegras}
                  className="px-4 py-3 rounded-xl bg-white/10 hover:bg-white/20 border border-white/25 text-xs text-white transition-colors cursor-pointer"
                >
                  Entenda nossa Arquitetura Anti-Alucinação
                </button>
              </div>
            </div>

            {/* Área visual — exemplo do painel, com dados fictícios de demonstração */}
            <div className="rounded-3xl bg-[#FFFFFF] text-[#235451] p-6 sm:p-8 shadow-2xl space-y-4">
              <p className="text-[10px] font-mono uppercase tracking-wider text-[#5E6F6A]">
                Exemplo de painel — dados fictícios de demonstração
              </p>
              <div className="grid grid-cols-2 gap-3 font-mono text-xs">
                <div className="p-3 rounded-xl bg-[#FDFBEF] border border-[#E4DDC6]">
                  <span className="text-[10px] text-[#5E6F6A] uppercase block">Volume</span>
                  <span className="text-base font-bold text-[#235451]">1.247</span>
                  <span className="text-[10px] text-[#5E6F6A] block">transações</span>
                </div>
                <div className="p-3 rounded-xl bg-[#FDFBEF] border border-[#E4DDC6]">
                  <span className="text-[10px] text-[#5E6F6A] uppercase block">Ganhos</span>
                  <span className="text-base font-bold text-[#C74324]">8</span>
                  <span className="text-[10px] text-[#5E6F6A] block">oportunidades</span>
                </div>
                <div className="p-3 rounded-xl bg-[#FDFBEF] border border-[#E4DDC6]">
                  <span className="text-[10px] text-[#5E6F6A] uppercase block">Restituição</span>
                  <span className="text-base font-bold text-[#22C55E]">R$ 4.820</span>
                  <span className="text-[10px] text-[#5E6F6A] block">estimada</span>
                </div>
                <div className="p-3 rounded-xl bg-[#FDFBEF] border border-[#E4DDC6]">
                  <span className="text-[10px] text-[#5E6F6A] uppercase block">Risco</span>
                  <span className="text-base font-bold text-[#22C55E]">Zero</span>
                  <span className="text-[10px] text-[#5E6F6A] block">crítico</span>
                </div>
              </div>
              <div className="p-3.5 rounded-xl bg-[#FDFBEF] border border-[#E4DDC6] flex items-center justify-between text-xs">
                <span className="text-[#235451]">
                  <strong>Score de Malha Fina:</strong> risco calculado em tempo real, fator a fator.
                </span>
                <span className="text-[#22C55E] font-bold shrink-0 ml-3">Ver score →</span>
              </div>
            </div>
          </div>

          {/* Barra laranja de estatísticas — só fatos reais do produto */}
          <div className="mt-12 rounded-2xl bg-[#EC5D3D] text-white grid grid-cols-2 lg:grid-cols-4 gap-6 p-6 sm:p-8 shadow-xl">
            <div>
              <p className="text-2xl sm:text-3xl font-mono font-bold">2026</p>
              <p className="text-xs text-white/85 mt-1 leading-relaxed">Tabela IRPF do exercício 2026, ano-calendário 2025</p>
            </div>
            <div>
              <p className="text-2xl sm:text-3xl font-mono font-bold">2 modelos</p>
              <p className="text-xs text-white/85 mt-1 leading-relaxed">Completo × Simplificado comparados lado a lado</p>
            </div>
            <div>
              <p className="text-2xl sm:text-3xl font-mono font-bold">5 docs grátis</p>
              <p className="text-xs text-white/85 mt-1 leading-relaxed">Comece sem pagar; ilimitado no Premium</p>
            </div>
            <div>
              <p className="text-2xl sm:text-3xl font-mono font-bold">30 clientes</p>
              <p className="text-xs text-white/85 mt-1 leading-relaxed">No plano Profissional, para contadores</p>
            </div>
          </div>
        </div>
      </section>

      {/* PROJETOS / TELAS DO APP — grade bento */}
      <section className="py-20 bg-[#FDFBEF]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-xs font-mono uppercase tracking-wider text-[#C74324]">
              Por dentro do app
            </span>
            <h2 className="text-3xl sm:text-4xl font-sans font-bold text-[#235451] mt-2">
              Veja as telas do Declarô
            </h2>
            <p className="text-sm text-[#5E6F6A] mt-3">
              Telas de demonstração com dados fictícios — clique para abrir cada uma no app.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {/* Dashboard — destaque, ocupa 2 colunas */}
            <article className="p-6 rounded-2xl bg-[#235451] text-white shadow-xl md:col-span-2 flex flex-col justify-between gap-6">
              <div>
                <div className="w-10 h-10 rounded-xl bg-[#EC5D3D] text-white flex items-center justify-center">
                  <TrendingUp className="w-5 h-5" />
                </div>
                <h3 className="text-lg font-bold text-white mt-4">Dashboard</h3>
                <p className="text-xs text-[#C9D6D2] leading-relaxed mt-1">
                  Progresso real da declaração, próximos passos e os números que importam — por cliente.
                </p>
              </div>
              <div>
                <div className="flex items-end gap-2 h-16">
                  <div className="flex-1 rounded-t-md bg-white/15 h-6" />
                  <div className="flex-1 rounded-t-md bg-white/25 h-10" />
                  <div className="flex-1 rounded-t-md bg-[#EC5D3D] h-14" />
                  <div className="flex-1 rounded-t-md bg-white/25 h-9" />
                  <div className="flex-1 rounded-t-md bg-white/15 h-12" />
                </div>
                <button onClick={() => onGoToApp('dashboard')} className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-white hover:underline cursor-pointer">
                  Ver Dashboard <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </article>

            {/* Simulador */}
            <article className="p-6 rounded-2xl bg-[#FFFFFF] border border-[#E4DDC6] flex flex-col justify-between gap-6 hover:border-[#EC5D3D]/40 transition-colors">
              <div>
                <div className="w-10 h-10 rounded-xl bg-[#EC5D3D]/15 text-[#C74324] flex items-center justify-center">
                  <Calculator className="w-5 h-5" />
                </div>
                <h3 className="text-lg font-bold text-[#235451] mt-4">Simulador IRPF</h3>
                <p className="text-xs text-[#5E6F6A] leading-relaxed mt-1">
                  Arraste os valores e veja na hora qual modelo devolve mais — com o Otimizador “E se…”.
                </p>
              </div>
              <div className="p-3 rounded-xl bg-[#FDFBEF] border border-[#E4DDC6] flex items-center justify-between text-xs">
                <span className="text-[#5E6F6A]">Restituição estimada</span>
                <span className="font-mono font-bold text-[#22C55E]">R$ 3.491,56</span>
              </div>
              <button onClick={() => onGoToApp('simulador')} className="inline-flex items-center gap-1 text-xs font-bold text-[#C74324] hover:underline cursor-pointer">
                Ver Simulador <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </article>

            {/* Raio-X */}
            <article className="p-6 rounded-2xl bg-[#FFFFFF] border border-[#E4DDC6] flex flex-col justify-between gap-6 hover:border-[#EC5D3D]/40 transition-colors">
              <div>
                <div className="w-10 h-10 rounded-xl bg-[#EC5D3D]/15 text-[#C74324] flex items-center justify-center">
                  <Zap className="w-5 h-5" />
                </div>
                <h3 className="text-lg font-bold text-[#235451] mt-4">Raio-X + Score</h3>
                <p className="text-xs text-[#5E6F6A] leading-relaxed mt-1">
                  O Score de Malha Fina de 0 a 100 e cada fator que pesa contra a sua declaração.
                </p>
              </div>
              <div className="space-y-2 text-xs">
                <div className="flex justify-between"><span className="text-[#5E6F6A]">Score de risco</span><span className="font-mono font-bold text-[#235451]">0–100</span></div>
                <div className="h-2 rounded-full bg-[#F5EFE0] overflow-hidden"><div className="h-full w-3/4 rounded-full bg-[#EC5D3D]" /></div>
              </div>
              <button onClick={() => onGoToApp('raiox')} className="inline-flex items-center gap-1 text-xs font-bold text-[#C74324] hover:underline cursor-pointer">
                Ver Raio-X <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </article>

            {/* Planos — ocupa 2 colunas */}
            <article className="p-6 rounded-2xl bg-[#FFFFFF] border border-[#E4DDC6] flex flex-col justify-between gap-6 hover:border-[#EC5D3D]/40 transition-colors md:col-span-2">
              <div>
                <div className="w-10 h-10 rounded-xl bg-[#EC5D3D]/15 text-[#C74324] flex items-center justify-center">
                  <Award className="w-5 h-5" />
                </div>
                <h3 className="text-lg font-bold text-[#235451] mt-4">Planos e preços</h3>
                <p className="text-xs text-[#5E6F6A] leading-relaxed mt-1">
                  Grátis para começar, Premium para pessoa física e Profissional para contadores com até 30 clientes.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="px-3 py-1.5 rounded-full bg-[#F5EFE0] border border-[#E4DDC6] font-semibold text-[#235451]">Grátis · R$ 0</span>
                <span className="px-3 py-1.5 rounded-full bg-[#EC5D3D] font-bold text-white">Premium · {PLANOS.premium.precoMensal}/mês</span>
                <span className="px-3 py-1.5 rounded-full bg-[#F5EFE0] border border-[#E4DDC6] font-semibold text-[#235451]">Profissional · {PLANOS.profissional.precoMensal}/mês</span>
              </div>
              <button onClick={() => onGoToApp('planos')} className="inline-flex items-center gap-1 text-xs font-bold text-[#C74324] hover:underline cursor-pointer">
                Ver Planos <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </article>
          </div>
        </div>
      </section>

      {/* QUEM USA — DEPOIMENTO ILUSTRATIVO */}
      <section className="py-20 bg-[#F5EFE0] border-y border-[#E4DDC6]">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <span className="selo">Quem usa o Declarô</span>
          <h2 className="text-3xl font-sans font-bold text-[#235451] mt-2">
            Feito para quem declara — e para quem declara pelos outros
          </h2>

          <figure className="card mt-10 p-8 text-left max-w-2xl mx-auto">
            <span className="text-[10px] px-2 py-1 rounded-md bg-[#EAB308]/15 text-[#EAB308] font-bold uppercase tracking-wider">
              Exemplo — depoimento ilustrativo
            </span>
            <blockquote className="text-sm text-[#235451]/90 leading-relaxed mt-4">
              “Eu sempre deixava a declaração para a última semana e morria de
              medo da malha fina. Com o Declarô, organizei tudo ao longo do
              ano e vi antes de enviar que o modelo completo me devolvia mais.”
            </blockquote>
            <figcaption className="texto-apoio mt-4">
              Cliente exemplo — nome fictício. Este espaço é reservado para
              depoimentos reais de clientes.
            </figcaption>
          </figure>

          <p className="texto-apoio mt-6">
            Pessoa física organizando a própria declaração, ou contador
            acompanhando até 30 clientes no plano Profissional.
          </p>
        </div>
      </section>

      {/* PLANOS E PREÇOS */}
      <section className="py-20 bg-[#FDFBEF]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <span className="text-xs font-mono uppercase tracking-wider text-[#C74324]">
              Planos & Preços
            </span>
            <h2 className="text-3xl font-sans font-bold text-[#235451] mt-2">
              Escolha a tranquilidade ideal para o seu IRPF
            </h2>
            <p className="text-sm text-[#5E6F6A] mt-3">
              Comece grátis para organizar seus primeiros comprovantes ou desbloqueie o assistente completo.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-stretch">
            {/* Grátis */}
            <div className="p-7 rounded-2xl bg-[#FFFFFF] border border-[#E4DDC6] flex flex-col justify-between">
              <div>
                <h3 className="text-xl font-bold text-[#235451]">Grátis</h3>
                <p className="text-xs text-[#5E6F6A] mt-1">Para quem tem declaração simples e poucos comprovantes.</p>
                <div className="mt-6 flex items-baseline gap-1">
                  <span className="text-4xl font-sans font-bold text-[#235451]">R$ 0</span>
                  <span className="text-xs text-[#5E6F6A]">/para sempre</span>
                </div>

                <ul className="mt-6 space-y-3 text-xs text-[#235451]/80">
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-[#22C55E]" /> Até 5 documentos processados
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-[#22C55E]" /> Checklist básico de documentos
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-[#22C55E]" /> Simulador IRPF simplificado
                  </li>
                  <li className="flex items-center gap-2 text-[#5E6F6A]/50 line-through">
                    Detecção de inconsistências fiscais
                  </li>
                  <li className="flex items-center gap-2 text-[#5E6F6A]/50 line-through">
                    Assistente Declarô interativo
                  </li>
                </ul>
              </div>

              <button
                onClick={() => onGoToApp('dashboard')}
                className="mt-8 w-full py-3 rounded-xl bg-[#FDFBEF] hover:bg-[#EFE8D3] border border-[#E4DDC6] text-[#235451] text-xs font-semibold transition-colors cursor-pointer"
              >
                Começar Grátis
              </button>
            </div>

            {/* Premium - Destaque */}
            <div className="p-7 rounded-2xl bg-[#FFFFFF] border-2 border-[#EC5D3D] flex flex-col justify-between relative shadow-xl">
              <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-[#EC5D3D] text-white text-[10px] font-bold uppercase tracking-wider flex items-center gap-1 shadow-sm">
                <Sparkles className="w-3 h-3 fill-[#235451]" />
                Mais Escolhido · Recomendado
              </div>

              <div>
                <h3 className="text-xl font-bold text-[#235451]">Premium</h3>
                <p className="text-xs text-[#5E6F6A] mt-1">O pacote completo para pessoa física maximizar a restituição.</p>
                <div className="mt-6 flex items-baseline gap-1">
                  <span className="text-4xl font-sans font-bold text-[#C74324]">{PLANOS.premium.precoMensal}</span>
                  <span className="text-xs text-[#5E6F6A]">/mês</span>
                </div>
                <p className="text-[11px] text-[#5E6F6A] mt-1">
                  ou {PLANOS.premium.precoAnualMensal}/mês no plano anual ({PLANOS.premium.precoAnualTotal})
                </p>

                <ul className="mt-6 space-y-3 text-xs text-[#235451]/90">
                  <li className="flex items-center gap-2 font-semibold">
                    <Check className="w-4 h-4 text-[#C74324]" /> Documentos ilimitados
                  </li>
                  <li className="flex items-center gap-2 font-semibold">
                    <Check className="w-4 h-4 text-[#C74324]" /> Assistente Declarô especializado 24/7
                  </li>
                  <li className="flex items-center gap-2 font-semibold">
                    <Check className="w-4 h-4 text-[#C74324]" /> Detecção proativa de inconsistências
                  </li>
                  <li className="flex items-center gap-2 font-semibold">
                    <Check className="w-4 h-4 text-[#C74324]" /> Raio-X da Declaração completo
                  </li>
                  <li className="flex items-center gap-2 font-semibold">
                    <Check className="w-4 h-4 text-[#C74324]" /> Exportação de relatório em PDF
                  </li>
                </ul>
              </div>

              <button
                onClick={() => onGoToApp('planos')}
                className="mt-8 w-full py-3 rounded-xl bg-[#EC5D3D] hover:bg-[#F07A5A] text-white text-xs font-bold uppercase tracking-wider transition-colors shadow-md cursor-pointer"
              >
                Experimentar Premium
              </button>
            </div>

            {/* Profissional */}
            <div className="p-7 rounded-2xl bg-[#FFFFFF] border border-[#E4DDC6] flex flex-col justify-between">
              <div>
                <h3 className="text-xl font-bold text-[#235451]">Profissional</h3>
                <p className="text-xs text-[#5E6F6A] mt-1">Para contadores e escritórios com múltiplos clientes.</p>
                <div className="mt-6 flex items-baseline gap-1">
                  <span className="text-4xl font-sans font-bold text-[#235451]">{PLANOS.profissional.precoMensal}</span>
                  <span className="text-xs text-[#5E6F6A]">/mês</span>
                </div>
                <p className="text-[11px] text-[#5E6F6A] mt-1">
                  ou {PLANOS.profissional.precoAnualMensal}/mês no plano anual
                </p>

                <ul className="mt-6 space-y-3 text-xs text-[#235451]/80">
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-[#22C55E]" /> Até 30 CPFs / clientes gerenciados
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-[#22C55E]" /> Exportação avançada pré-formatada para o PGD
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-[#22C55E]" /> Portal do cliente com upload individual
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-[#22C55E]" /> Suporte prioritário via WhatsApp
                  </li>
                </ul>
              </div>

              <button
                onClick={() => onGoToApp('planos')}
                className="mt-8 w-full py-3 rounded-xl bg-[#FDFBEF] hover:bg-[#EFE8D3] border border-[#E4DDC6] text-[#235451] text-xs font-semibold transition-colors cursor-pointer"
              >
                Conhecer Solução para Contadores
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ SECTION */}
      <section className="py-20 bg-[#FDFBEF] border-t border-[#E4DDC6]">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <span className="text-xs font-mono uppercase tracking-wider text-[#C74324]">
              Tire suas Dúvidas
            </span>
            <h2 className="text-3xl font-sans font-bold text-[#235451] mt-2">
              Perguntas Frequentes
            </h2>
          </div>

          <div className="space-y-3">
            {faqs.map((faq, idx) => {
              const isOpen = activeFaq === idx;
              return (
                <div
                  key={idx}
                  className="rounded-2xl bg-[#FFFFFF] border border-[#E4DDC6] overflow-hidden transition-all"
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={`faq-resposta-${idx}`}
                    onClick={() => setActiveFaq(isOpen ? null : idx)}
                    className="w-full p-5 text-left flex items-center justify-between text-sm font-semibold text-[#235451] hover:text-[#C74324] transition-colors cursor-pointer"
                  >
                    <span>{faq.p}</span>
                    <ChevronDown
                      className={`w-4 h-4 text-[#5E6F6A] transition-transform duration-200 shrink-0 ml-3 ${
                        isOpen ? 'rotate-180 text-[#C74324]' : ''
                      }`}
                    />
                  </button>

                  {isOpen && (
                    <div id={`faq-resposta-${idx}`} className="px-5 pb-5 pt-1 text-xs text-[#5E6F6A] leading-relaxed border-t border-[#E4DDC6]/50 animate-in fade-in duration-200">
                      {faq.r}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* CTA FINAL — grande, em Orange */}
      <section className="py-20 bg-[#EC5D3D] text-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-5">
          <h2 className="text-3xl sm:text-5xl font-sans font-extrabold text-white tracking-tight">
            Pronto para declarar sem medo da malha fina?
          </h2>
          <p className="text-base text-white/90 max-w-xl mx-auto leading-relaxed">
            Crie sua conta grátis, envie seus primeiros documentos e veja hoje
            quanto você pode restituir — antes de enviar à Receita.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-2">
            <button
              onClick={onOpenAuth}
              className="w-full sm:w-auto px-8 py-3.5 rounded-xl bg-[#FFFFFF] text-[#235451] text-sm font-bold hover:bg-[#FDFBEF] transition-colors flex items-center justify-center gap-2 cursor-pointer shadow-md"
            >
              <span>Criar conta grátis</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              onClick={() => onGoToApp('simulador')}
              className="w-full sm:w-auto px-6 py-3.5 rounded-xl border border-white/60 text-white text-sm font-semibold hover:bg-white/10 transition-colors flex items-center justify-center gap-2 cursor-pointer"
            >
              <Calculator className="w-4 h-4" />
              <span>Simular minha restituição</span>
            </button>
          </div>
          <p className="text-[11px] text-white/85">
            Sem cartão de crédito · Seus dados não são vendidos (LGPD)
          </p>
        </div>
      </section>

      {/* FOOTER — produto + confiança */}
      <footer className="py-12 bg-[#235451] border-t border-white/10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-8">
            <div className="space-y-3">
              <Logo size="sm" showSubtitle variant="light" />
              <p className="text-xs leading-relaxed text-[#C9D6D2]">
                Assistente de organização fiscal para o Imposto de Renda.
              </p>
            </div>
            <nav aria-label="Produto" className="space-y-2 text-xs">
              <h3 className="text-[11px] font-mono uppercase tracking-wider text-white/70 font-semibold">Produto</h3>
              <button onClick={() => onGoToApp('simulador')} className="block text-[#C9D6D2] hover:text-white transition-colors">
                Simulador de IRPF
              </button>
              <button onClick={() => onGoToApp('planos')} className="block text-[#C9D6D2] hover:text-white transition-colors">
                Planos e preços
              </button>
              <button onClick={() => onGoToApp('raiox')} className="block text-[#C9D6D2] hover:text-white transition-colors">
                Raio-X da Declaração
              </button>
              <button onClick={onOpenRegras} className="block text-[#C9D6D2] hover:text-white transition-colors">
                Regras fiscais aplicadas
              </button>
            </nav>
            <div className="space-y-2 text-xs">
              <h3 className="text-[11px] font-mono uppercase tracking-wider text-white/70 font-semibold">Confiança</h3>
              <p className="text-xs leading-relaxed text-[#C9D6D2] flex items-start gap-1.5">
                <Lock className="w-3.5 h-3.5 shrink-0 mt-0.5 text-[#22C55E]" />
                <span>Seus dados não são vendidos nem compartilhados com terceiros (LGPD, Lei nº 13.709/2018).</span>
              </p>
              <p className="text-xs leading-relaxed text-[#C9D6D2]">
                O Declarô é uma ferramenta auxiliar de organização e conferência
                prévia — não substitui o Programa Gerador da Declaração (PGD)
                da Receita Federal.
              </p>
            </div>
          </div>

          <div className="mt-10 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3">
            <p className="text-xs text-[#C9D6D2]">
              © 2026 Declarô. Todos os direitos reservados.
            </p>
            <p className="text-[11px] text-[#C9D6D2]">
              Demonstração — os dados exibidos são fictícios.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
};
