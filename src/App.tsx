/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Navbar, ViewTab } from './components/Navbar';
import { LandingPage } from './components/LandingPage';
// Incremento 2 — code splitting: as telas do app só entram no bundle
// quando o usuário navega até elas. A LandingPage fica eager porque é
// a primeira tela. Cada view é named export, por isso o `.then` mapeia
// para `default` (exigência do React.lazy).
const DashboardView = lazy(() =>
  import('./components/DashboardView').then((m) => ({ default: m.DashboardView })),
);
const UploadView = lazy(() =>
  import('./components/UploadView').then((m) => ({ default: m.UploadView })),
);
const GastosView = lazy(() =>
  import('./components/GastosView').then((m) => ({ default: m.GastosView })),
);
const InconsistenciasView = lazy(() =>
  import('./components/InconsistenciasView').then((m) => ({ default: m.InconsistenciasView })),
);
const RaioXView = lazy(() =>
  import('./components/RaioXView').then((m) => ({ default: m.RaioXView })),
);
const SimuladorView = lazy(() =>
  import('./components/SimuladorView').then((m) => ({ default: m.SimuladorView })),
);
const ChecklistView = lazy(() =>
  import('./components/ChecklistView').then((m) => ({ default: m.ChecklistView })),
);
const AssistentChat = lazy(() =>
  import('./components/AssistentChat').then((m) => ({ default: m.AssistentChat })),
);
const PlanosView = lazy(() =>
  import('./components/PlanosView').then((m) => ({ default: m.PlanosView })),
);
const PerfilView = lazy(() =>
  import('./components/PerfilView').then((m) => ({ default: m.PerfilView })),
);
const GuiaDeclaracao = lazy(() =>
  import('./components/GuiaDeclaracao').then((m) => ({ default: m.GuiaDeclaracao })),
);
import { AuthModal } from './components/AuthModal';
import { OnboardingModal } from './components/OnboardingModal';
import { RegrasEngineModal } from './components/RegrasEngineModal';
import { ClientSwitcher } from './components/ClientSwitcher';
import {
  MOCK_PERFIL_INICIAL,
  MOCK_GASTOS,
  MOCK_INCONSISTENCIAS,
  MOCK_DOCUMENTOS_INICIAIS,
  MOCK_CHECKLIST
} from './data/mockData';
import { Cliente, clienteMeuIRPF, novoClienteFicticio } from './data/clients';
import {
  loadCliente,
  loadIndice,
  limparDadosDemonstracao,
  removerCliente as removerClienteStorage,
  saveTodos,
} from './lib/persistence';
import type { ModoDeclarô } from './lib/persistence';
import {
  PerfilUsuario,
  GastoRegistro,
  Inconsistencia,
  DocumentoUpload,
  ItemChecklist
} from './types';
import type { GuiaProgresso } from './lib/guia';

// Incremento 1: estado por cliente (PF + contador), persistido em
// localStorage namespaced por cliente. Só dados fictícios/de demonstração.
const baseMock = {
  perfil: MOCK_PERFIL_INICIAL,
  gastos: MOCK_GASTOS,
  documentos: MOCK_DOCUMENTOS_INICIAIS,
  checklist: MOCK_CHECKLIST,
  inconsistencias: MOCK_INCONSISTENCIAS,
};

function semearClientes(): { clientes: Cliente[]; ativoId: string; modo: ModoDeclarô } {
  const meu = clienteMeuIRPF(baseMock);
  const exemplo = novoClienteFicticio(2, baseMock, { copiarDadosMock: false });
  return { clientes: [meu, exemplo], ativoId: meu.id, modo: 'pf' };
}

function carregarEstadoInicial(): { clientes: Cliente[]; ativoId: string; modo: ModoDeclarô } {
  try {
    const indice = loadIndice();
    if (indice && indice.ids.length > 0) {
      const carregados = indice.ids
        .map((id) => loadCliente(id))
        .filter((c): c is Cliente => c !== null);
      if (carregados.length > 0) {
        return {
          clientes: carregados,
          ativoId: carregados.some((c) => c.id === indice.ativoId)
            ? indice.ativoId
            : carregados[0].id,
          modo: indice.modo,
        };
      }
    }
  } catch {
    // storage indisponível: cai para os dados-semente em memória
  }
  return semearClientes();
}

/** Fallback do lazy loading — anunciado por leitores de tela. */
function CarregandoTela() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex flex-col items-center justify-center gap-3 py-24 text-[#5E6F6A]"
    >
      <div
        className="w-8 h-8 rounded-full border-2 border-[#E4DDC6] border-t-[#EC5D3D] animate-spin"
        aria-hidden="true"
      />
      <span className="text-xs">Carregando tela…</span>
    </div>
  );
}

export default function App() {
  const [currentTab, setCurrentTab] = useState<ViewTab>('landing');

  // Estado por cliente — carregado do localStorage ou semeado (fictício)
  const [estadoInicial] = useState(carregarEstadoInicial);
  const [clientes, setClientes] = useState<Cliente[]>(estadoInicial.clientes);
  const [clienteAtivoId, setClienteAtivoId] = useState<string>(estadoInicial.ativoId);
  const [modo, setModo] = useState<ModoDeclarô>(estadoInicial.modo);

  const clienteAtivo = useMemo(
    () => clientes.find((c) => c.id === clienteAtivoId) ?? clientes[0],
    [clientes, clienteAtivoId],
  );

  // Persistência com debounce (~300ms) — só local, nada sai do navegador
  const persistTimer = useRef<number | null>(null);
  useEffect(() => {
    if (clientes.length === 0) return;
    if (persistTimer.current) window.clearTimeout(persistTimer.current);
    persistTimer.current = window.setTimeout(() => {
      saveTodos(clientes, {
        ids: clientes.map((c) => c.id),
        ativoId: clienteAtivoId,
        modo,
      });
    }, 300);
    return () => {
      if (persistTimer.current) window.clearTimeout(persistTimer.current);
    };
  }, [clientes, clienteAtivoId, modo]);

  // Modals state
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authMode, setAuthMode] = useState<'login' | 'cadastro'>('login');
  const [onboardingOpen, setOnboardingOpen] = useState(false);
  const [regrasModalOpen, setRegrasModalOpen] = useState(false);
  const [guiaOpen, setGuiaOpen] = useState(false);

  // Atualiza SOMENTE o cliente ativo — nunca mistura dados entre clientes.
  // useCallback: as views memoizadas não recebem uma função nova a cada
  // render do App, então não re-renderizam à toa.
  const atualizarClienteAtivo = useCallback(
    (patch: Partial<Cliente> | ((c: Cliente) => Partial<Cliente>)) => {
      setClientes((prev) =>
        prev.map((c) =>
          c.id === clienteAtivoId
            ? { ...c, ...(typeof patch === 'function' ? patch(c) : patch) }
            : c,
        ),
      );
    },
    [clienteAtivoId],
  );

  // Handlers — todos operam sobre o cliente ativo
  const handleAdicionarDocumento = useCallback(
    (novoDoc: DocumentoUpload) => {
      setClientes((prev) =>
        prev.map((c) => {
          if (c.id !== clienteAtivoId) return c;
          let gastos = c.gastos;
          if (novoDoc.camposExtraidos.potencialDeducao) {
            const novoGasto: GastoRegistro = {
              id: `gasto-auto-${Date.now()}`,
              data: '05/03/2025',
              estabelecimento: novoDoc.camposExtraidos.emissor,
              documentoOrigem: novoDoc.nomeArquivo,
              categoria: novoDoc.camposExtraidos.categoriaSugerida,
              valor: novoDoc.camposExtraidos.valorPrincipal,
              classificacao: `Extração de ${novoDoc.nomeArquivo}`,
              justificativa: `Pode ser elegível, confira os requisitos fiscais e se o comprovante possui CPF/CNPJ idôneo (Doc: ${novoDoc.nomeArquivo}).`,
              status: 'confirmado',
              cnpjCpfEmissor: novoDoc.camposExtraidos.cnpjCpf,
              beneficiario: 'Titular / Dependente',
            };
            gastos = [novoGasto, ...c.gastos];
          }
          return { ...c, documentos: [novoDoc, ...c.documentos], gastos };
        }),
      );
    },
    [clienteAtivoId],
  );

  const handleExcluirDocumento = useCallback(
    (id: string) => {
      atualizarClienteAtivo((c) => ({
        documentos: c.documentos.filter((d) => d.id !== id),
      }));
    },
    [atualizarClienteAtivo],
  );

  const handleAdicionarGasto = useCallback(
    (novoGasto: GastoRegistro) => {
      atualizarClienteAtivo((c) => ({ gastos: [novoGasto, ...c.gastos] }));
    },
    [atualizarClienteAtivo],
  );

  const handleToggleInconsistencia = useCallback(
    (id: string) => {
      atualizarClienteAtivo((c) => ({
        inconsistencias: c.inconsistencias.map((inc) =>
          inc.id === id ? { ...inc, resolvido: !inc.resolvido } : inc,
        ),
      }));
    },
    [atualizarClienteAtivo],
  );

  const handleToggleChecklistStatus = useCallback(
    (id: string) => {
      atualizarClienteAtivo((c) => ({
        checklist: c.checklist.map((item) => {
          if (item.id === id) {
            const nextStatus = item.status === 'concluido' ? 'pendente' : 'concluido';
            return { ...item, status: nextStatus };
          }
          return item;
        }),
      }));
    },
    [atualizarClienteAtivo],
  );

  const handleAtualizarPlano = useCallback(
    (novoPlano: 'gratis' | 'premium' | 'profissional') => {
      atualizarClienteAtivo((c) => ({
        perfil: { ...c.perfil, planoAtual: novoPlano },
      }));
    },
    [atualizarClienteAtivo],
  );

  const handleSalvarPerfil = useCallback(
    (perfilAtualizado: PerfilUsuario) => {
      atualizarClienteAtivo({ perfil: perfilAtualizado });
    },
    [atualizarClienteAtivo],
  );

  const handleAuthSuccess = useCallback(
    (email: string, nome?: string) => {
      atualizarClienteAtivo((c) => ({
        perfil: { ...c.perfil, email, ...(nome ? { nome } : {}) },
      }));
      setCurrentTab('dashboard');
    },
    [atualizarClienteAtivo],
  );

  // Troca de cliente / modo (PF <-> contador)
  const handleTrocarModo = useCallback(
    (novoModo: ModoDeclarô) => {
      setModo(novoModo);
      if (novoModo === 'pf') {
        const meu = clientes.find((c) => c.id === 'cli-meu-irpf');
        if (meu) setClienteAtivoId(meu.id);
      }
    },
    [clientes],
  );

  const handleCriarCliente = useCallback(
    (copiarDadosMock: boolean) => {
      const novo = novoClienteFicticio(clientes.length + 1, baseMock, {
        copiarDadosMock,
      });
      setClientes((prev) => [...prev, novo]);
      setClienteAtivoId(novo.id);
      setModo('contador');
    },
    [clientes.length],
  );

  const handleRemoverCliente = useCallback(
    (id: string) => {
      if (clientes.length <= 1) return;
      removerClienteStorage(id);
      const restantes = clientes.filter((c) => c.id !== id);
      setClientes(restantes);
      if (clienteAtivoId === id && restantes.length > 0) {
        setClienteAtivoId(restantes[0].id);
      }
    },
    [clientes, clienteAtivoId],
  );

  const handleLimparDemonstracao = useCallback(() => {
    limparDadosDemonstracao();
    const semente = semearClientes();
    setClientes(semente.clientes);
    setClienteAtivoId(semente.ativoId);
    setModo(semente.modo);
  }, []);

  // Declaração Guiada (Incremento 3): salva o perfil/progresso e os itens
  // gerados no cliente ativo — a persistência existente (localStorage)
  // grava tudo na próxima batida do debounce.
  const handleConcluirGuia = useCallback(
    (guia: GuiaProgresso, novosItens: ItemChecklist[]) => {
      atualizarClienteAtivo((c) => ({
        guia,
        checklist: [...c.checklist, ...novosItens],
      }));
      setGuiaOpen(false);
      setCurrentTab('checklist');
    },
    [atualizarClienteAtivo],
  );

  if (!clienteAtivo) {
    return (
      <div className="min-h-screen bg-[#FDFBEF] text-[#235451] flex items-center justify-center">
        Carregando Declarô…
      </div>
    );
  }

  const perfil = clienteAtivo.perfil;
  const gastos = clienteAtivo.gastos;
  const inconsistencias = clienteAtivo.inconsistencias;
  const documentos = clienteAtivo.documentos;
  const checklist = clienteAtivo.checklist;
  const numInconsistenciasPendentes = useMemo(
    () => inconsistencias.filter((i) => !i.resolvido).length,
    [inconsistencias],
  );

  return (
    <div className="min-h-screen bg-[#FDFBEF] text-[#235451] flex flex-col font-sans selection:bg-[#EC5D3D]/30 selection:text-[#235451]">
      {/* Top Navigation */}
      <Navbar
        currentTab={currentTab}
        onSelectTab={setCurrentTab}
        perfil={perfil}
        numInconsistenciasPendentes={numInconsistenciasPendentes}
        onOpenAuth={() => {
          setAuthMode('login');
          setAuthModalOpen(true);
        }}
        onOpenRegras={() => setRegrasModalOpen(true)}
        onOpenUpgrade={() => setCurrentTab('planos')}
        clientSwitcher={
          <ClientSwitcher
            clientes={clientes}
            clienteAtivo={clienteAtivo}
            modo={modo}
            onTrocarCliente={setClienteAtivoId}
            onCriarCliente={handleCriarCliente}
            onRemoverCliente={handleRemoverCliente}
            onTrocarModo={handleTrocarModo}
            onLimparDemonstracao={handleLimparDemonstracao}
          />
        }
      />

      {/* Main Content Area */}
      <main className="flex-1">
        {currentTab === 'landing' ? (
          <LandingPage
            onGoToApp={(tab) => setCurrentTab(tab || 'dashboard')}
            onOpenAuth={() => {
              setAuthMode('cadastro');
              setAuthModalOpen(true);
            }}
            onOpenRegras={() => setRegrasModalOpen(true)}
          />
        ) : (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <Suspense fallback={<CarregandoTela />}>
              {currentTab === 'dashboard' && (
              <DashboardView
                perfil={perfil}
                gastos={gastos}
                inconsistencias={inconsistencias}
                documentos={documentos}
                checklist={checklist}
                guia={clienteAtivo.guia ?? null}
                onNavigate={setCurrentTab}
                onOpenRegras={() => setRegrasModalOpen(true)}
                onOpenOnboarding={() => setOnboardingOpen(true)}
                onAbrirGuia={() => setGuiaOpen(true)}
              />
            )}

            {currentTab === 'upload' && (
              <UploadView
                documentos={documentos}
                onAdicionarDocumento={handleAdicionarDocumento}
                onExcluirDocumento={handleExcluirDocumento}
                onOpenRegras={() => setRegrasModalOpen(true)}
              />
            )}

            {currentTab === 'gastos' && (
              <GastosView
                gastos={gastos}
                onAdicionarGasto={handleAdicionarGasto}
                onOpenRegras={() => setRegrasModalOpen(true)}
              />
            )}

            {currentTab === 'inconsistencias' && (
              <InconsistenciasView
                inconsistencias={inconsistencias}
                onToggleResolver={handleToggleInconsistencia}
                onOpenRegras={() => setRegrasModalOpen(true)}
              />
            )}

            {currentTab === 'raiox' && (
              <RaioXView
                gastos={gastos}
                cliente={clienteAtivo}
                onOpenRegras={() => setRegrasModalOpen(true)}
                onNavigate={setCurrentTab}
              />
            )}

            {currentTab === 'simulador' && (
              <SimuladorView key={clienteAtivo.id} cliente={clienteAtivo} />
            )}

            {currentTab === 'checklist' && (
              <ChecklistView
                itens={checklist}
                onToggleStatus={handleToggleChecklistStatus}
                onNavigateToUpload={() => setCurrentTab('upload')}
              />
            )}

            {currentTab === 'assistente' && (
              <AssistentChat />
            )}

            {currentTab === 'planos' && (
              <PlanosView
                perfil={perfil}
                onAtualizarPlano={handleAtualizarPlano}
              />
            )}

            {currentTab === 'perfil' && (
              <PerfilView
                perfil={perfil}
                onSalvarPerfil={handleSalvarPerfil}
              />
            )}
            </Suspense>
          </div>
        )}
      </main>

      {/* Global Modals */}
      <AuthModal
        isOpen={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        onSuccess={handleAuthSuccess}
        initialMode={authMode}
      />

      <OnboardingModal
        isOpen={onboardingOpen}
        onClose={() => setOnboardingOpen(false)}
        onComplete={(dados) => {
          atualizarClienteAtivo((c) => ({ perfil: { ...c.perfil, ...dados } }));
        }}
      />

      <RegrasEngineModal
        isOpen={regrasModalOpen}
        onClose={() => setRegrasModalOpen(false)}
      />

      <Suspense fallback={<CarregandoTela />}>
        <GuiaDeclaracao
          isOpen={guiaOpen}
          cliente={clienteAtivo}
          onClose={() => setGuiaOpen(false)}
          onConcluir={handleConcluirGuia}
        />
      </Suspense>
    </div>
  );
}
