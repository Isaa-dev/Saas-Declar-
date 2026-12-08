import React, { useState } from 'react';
import { Users, User, Plus, Trash2, Search } from 'lucide-react';
import type { Cliente } from '../data/clients';
import { pendenciasDoCliente } from '../data/clients';
import type { ModoDeclarô } from '../lib/persistence';

interface ClientSwitcherProps {
  clientes: Cliente[];
  clienteAtivo: Cliente;
  modo: ModoDeclarô;
  onTrocarCliente: (id: string) => void;
  onCriarCliente: (copiarDadosMock: boolean) => void;
  onRemoverCliente: (id: string) => void;
  onTrocarModo: (modo: ModoDeclarô) => void;
  onLimparDemonstracao: () => void;
}

/**
 * Seletor de cliente do Declarô.
 * - PF: mostra "Meu IRPF" e o atalho para ativar o modo contador.
 * - Contador: lista todos os clientes, com busca, pendências por cliente,
 *   criação de cliente fictício e remoção (nunca remove o último).
 * A troca só muda o cliente ativo; os dados de cada cliente ficam
 * separados (persistência namespaced por clientId).
 */
export const ClientSwitcher: React.FC<ClientSwitcherProps> = ({
  clientes,
  clienteAtivo,
  modo,
  onTrocarCliente,
  onCriarCliente,
  onRemoverCliente,
  onTrocarModo,
  onLimparDemonstracao,
}) => {
  const [aberto, setAberto] = useState(false);
  const [busca, setBusca] = useState('');

  const filtrados = clientes.filter((c) =>
    c.nomeExibicao.toLowerCase().includes(busca.toLowerCase()) ||
    c.perfil.nome.toLowerCase().includes(busca.toLowerCase()),
  );

  return (
    <div className="relative">
      <button
        onClick={() => setAberto((v) => !v)}
        className="flex items-center gap-2 px-3 py-2 rounded-xl bg-[#1E3A2B] border border-[#2A4A37] text-xs text-[#F7F2E9] hover:border-[#D4873F] transition-colors cursor-pointer"
      >
        {modo === 'contador' ? <Users className="w-4 h-4 text-[#D4873F]" /> : <User className="w-4 h-4 text-[#D4873F]" />}
        <span className="font-semibold">{clienteAtivo.nomeExibicao}</span>
        {pendenciasDoCliente(clienteAtivo) > 0 && (
          <span className="px-1.5 py-0.5 rounded-md bg-[#EF4444] text-white text-[10px] font-bold">
            {pendenciasDoCliente(clienteAtivo)} pend.
          </span>
        )}
        <span className="text-[#A9BEB0]">▾</span>
      </button>

      {aberto && (
        <div className="absolute right-0 mt-2 w-80 rounded-2xl bg-[#1E3A2B] border border-[#2A4A37] shadow-2xl p-3 z-50 space-y-3">
          <div className="flex gap-1 p-1 bg-[#172E22] border border-[#2A4A37] rounded-xl">
            <button
              onClick={() => onTrocarModo('pf')}
              className={`flex-1 py-1.5 text-xs font-semibold rounded-lg ${modo === 'pf' ? 'bg-[#D4873F] text-[#172E22]' : 'text-[#A9BEB0]'}`}
            >
              Meu IRPF
            </button>
            <button
              onClick={() => onTrocarModo('contador')}
              className={`flex-1 py-1.5 text-xs font-semibold rounded-lg ${modo === 'contador' ? 'bg-[#D4873F] text-[#172E22]' : 'text-[#A9BEB0]'}`}
            >
              Sou contador(a)
            </button>
          </div>

          {modo === 'contador' && (
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-[#A9BEB0] absolute left-3 top-2.5" />
              <input
                value={busca}
                onChange={(e) => setBusca(e.target.value)}
                placeholder="Buscar cliente…"
                className="w-full pl-8 pr-3 py-2 rounded-xl bg-[#172E22] border border-[#2A4A37] text-xs text-[#F7F2E9] placeholder-[#A9BEB0]/60 focus:outline-none focus:border-[#D4873F]"
              />
            </div>
          )}

          <div className="max-h-64 overflow-y-auto space-y-1">
            {filtrados.map((c) => (
              <div
                key={c.id}
                className={`flex items-center justify-between gap-2 p-2.5 rounded-xl border cursor-pointer ${c.id === clienteAtivo.id ? 'bg-[#172E22] border-[#D4873F]' : 'border-transparent hover:bg-[#172E22]'}`}
                onClick={() => { onTrocarCliente(c.id); setAberto(false); }}
              >
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-[#F7F2E9] truncate">{c.nomeExibicao}</p>
                  <p className="text-[11px] text-[#A9BEB0] truncate">{c.perfil.nome} · {c.perfil.planoAtual}</p>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  {pendenciasDoCliente(c) > 0 && (
                    <span className="text-[10px] px-1.5 py-0.5 rounded-md bg-[#EF4444]/20 text-[#EF4444] font-bold">
                      {pendenciasDoCliente(c)} pend.
                    </span>
                  )}
                  {clientes.length > 1 && c.id !== 'cli-meu-irpf' && (
                    <button
                      title="Remover este cliente (demonstração)"
                      onClick={(e) => { e.stopPropagation(); onRemoverCliente(c.id); }}
                      className="p-1 rounded-md text-[#A9BEB0] hover:text-[#EF4444]"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>

          <button
            onClick={() => { onCriarCliente(false); setAberto(false); }}
            className="w-full py-2 rounded-xl bg-[#D4873F] text-[#172E22] text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4" /> Novo cliente (fictício)
          </button>
          <button
            onClick={() => { onCriarCliente(true); setAberto(false); }}
            className="w-full py-2 rounded-xl border border-[#2A4A37] text-[#A9BEB0] text-xs flex items-center justify-center gap-1.5 cursor-pointer hover:text-[#F7F2E9]"
          >
            <Plus className="w-4 h-4" /> Novo cliente com dados de exemplo
          </button>

          <button
            onClick={() => { if (confirm('Apagar todos os dados de demonstração e voltar aos clientes de exemplo?')) { onLimparDemonstracao(); setAberto(false); } }}
            className="w-full text-[11px] text-[#A9BEB0] hover:text-[#EF4444] py-1"
          >
            Limpar dados de demonstração
          </button>
          <p className="text-[10px] text-[#A9BEB0] text-center">
            Dados salvos só neste navegador, separados por cliente. Demonstração — sem dados reais.
          </p>
        </div>
      )}
    </div>
  );
};
