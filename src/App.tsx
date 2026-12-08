/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef, useState } from 'react';
import { Navbar, ViewTab } from './components/Navbar';
import { LandingPage } from './components/LandingPage';
import { DashboardView } from './components/DashboardView';
import { UploadView } from './components/UploadView';
import { GastosView } from './components/GastosView';
import { InconsistenciasView } from './components/InconsistenciasView';
import { RaioXView } from './components/RaioXView';
import { SimuladorView } from './components/SimuladorView';
import { ChecklistView } from './components/ChecklistView';
import { AssistentChat } from './components/AssistentChat';
import { PlanosView } from './components/PlanosView';
import { PerfilView } from './components/PerfilView';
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

export default function App() {
  const [currentTab, setCurrentTab] = useState<ViewTab>('landing');

  // Estado por cliente — carregado do localStorage ou semeado (fictício)
  const [estadoInicial] = useState(carregarEstadoInicial);
  const [clientes, setClientes] = useState<Cliente[]>(estadoInicial.clientes);
  const [clienteAtivoId, setClienteAtivoId] = useState<string>(estadoInicial.ativoId);
  const [modo, setModo] = useState<ModoDeclarô>(estadoInicial.modo);

  const clienteAtivo = clientes.find((c) => c.id === clienteAtivoId) ?? clientes[0];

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

  // Atualiza SOMENTE o cliente ativo — nunca mistura dados entre clientes
  const atualizarClienteAtivo = (
    patch: Partial<Cliente> | ((c: Cliente) => Partial<Cliente>),
  ) => {
    setClientes((prev) =>
      prev.map((c) =>
        c.id === clienteAtivoId
          ? { ...c, ...(typeof patch === 'function' ? patch(c) : patch) }
          : c,
      ),
    );
  };

  // Handlers — todos operam sobre o cliente ativo
  const handleAdicionarDocumento = (novoDoc: DocumentoUpload) => {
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
  };

  const handleExcluirDocumento = (id: string) => {
    atualizarClienteAtivo((c) => ({
      documentos: c.documentos.filter((d) => d.id !== id),
    }));
  };

  const handleAdicionarGasto = (novoGasto: GastoRegistro) => {
    atualizarClienteAtivo((c) => ({ gastos: [novoGasto, ...c.gastos] }));
  };

  const handleToggleInconsistencia = (id: string) => {
    atualizarClienteAtivo((c) => ({
      inconsistencias: c.inconsistencias.map((inc) =>
        inc.id === id ? { ...inc, resolvido: !inc.resolvido } : inc,
      ),
    }));
  };

  const handleToggleChecklistStatus = (id: string) => {
    atualizarClienteAtivo((c) => ({
      checklist: c.checklist.map((item) => {
        if (item.id === id) {
          const nextStatus = item.status === 'concluido' ? 'pendente' : 'concluido';
          return { ...item, status: nextStatus };
        }
        return item;
      }),
    }));
  };

  const handleAtualizarPlano = (novoPlano: 'gratis' | 'premium' | 'profissional') => {
    atualizarClienteAtivo((c) => ({
      perfil: { ...c.perfil, planoAtual: novoPlano },
    }));
  };

  const handleSalvarPerfil = (perfilAtualizado: PerfilUsuario) => {
    atualizarClienteAtivo({ perfil: perfilAtualizado });
  };

  const handleAuthSuccess = (email: string, nome?: string) => {
    atualizarClienteAtivo((c) => ({
      perfil: { ...c.perfil, email, ...(nome ? { nome } : {}) },
    }));
    setCurrentTab('dashboard');
  };

  // Troca de cliente / modo (PF <-> contador)
  const handleTrocarModo = (novoModo: ModoDeclarô) => {
    setModo(novoModo);
    if (novoModo === 'pf') {
      const meu = clientes.find((c) => c.id === 'cli-meu-irpf');
      if (meu) setClienteAtivoId(meu.id);
    }
  };

  const handleCriarCliente = (copiarDadosMock: boolean) => {
    const novo = novoClienteFicticio(clientes.length + 1, baseMock, {
      copiarDadosMock,
    });
    setClientes((prev) => [...prev, novo]);
    setClienteAtivoId(novo.id);
    setModo('contador');
  };

  const handleRemoverCliente = (id: string) => {
    if (clientes.length <= 1) return;
    removerClienteStorage(id);
    const restantes = clientes.filter((c) => c.id !== id);
    setClientes(restantes);
    if (clienteAtivoId === id && restantes.length > 0) {
      setClienteAtivoId(restantes[0].id);
    }
  };

  const handleLimparDemonstracao = () => {
    limparDadosDemonstracao();
    const semente = semearClientes();
    setClientes(semente.clientes);
    setClienteAtivoId(semente.ativoId);
    setModo(semente.modo);
  };

  if (!clienteAtivo) {
    return (
      <div className="min-h-screen bg-[#172E22] text-[#F7F2E9] flex items-center justify-center">
        Carregando Declarô…
      </div>
    );
  }

  const perfil = clienteAtivo.perfil;
  const gastos = clienteAtivo.gastos;
  const inconsistencias = clienteAtivo.inconsistencias;
  const documentos = clienteAtivo.documentos;
  const checklist = clienteAtivo.checklist;
  const numInconsistenciasPendentes = inconsistencias.filter((i) => !i.resolvido).length;

  return (
    <div className="min-h-screen bg-[#172E22] text-[#F7F2E9] flex flex-col font-sans selection:bg-[#D4873F]/30 selection:text-[#F7F2E9]">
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
            {currentTab === 'dashboard' && (
              <DashboardView
                perfil={perfil}
                gastos={gastos}
                inconsistencias={inconsistencias}
                documentos={documentos}
                onNavigate={setCurrentTab}
                onOpenRegras={() => setRegrasModalOpen(true)}
                onOpenOnboarding={() => setOnboardingOpen(true)}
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
                onOpenRegras={() => setRegrasModalOpen(true)}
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
    </div>
  );
}
