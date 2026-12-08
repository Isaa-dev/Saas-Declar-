/**
 * Declarô — Declaração Guiada por Perfil, "em 15 minutos" (Incremento 3).
 *
 * Wizard em 4 passos dentro de um modal:
 *  1. Quem é você? (CLT, autônomo, MEI, investidor ou misto)
 *  2. De onde veio sua renda? (checkboxes filtrados pelo perfil)
 *  3. O que você pode deduzir? (checkboxes de deduções)
 *  4. Seu roteiro pronto — checklist personalizado gerado.
 *
 * Ao concluir, gera os itens no checklist do cliente e salva o perfil +
 * progresso no Cliente (localStorage). Reabrir o wizard mostra o estado
 * salvo e permite refazer. Só dados fictícios nos exemplos.
 */
import React, { useState } from 'react';
import { X, ArrowLeft, ArrowRight, CheckCircle2, Clock, Map, Sparkles } from 'lucide-react';
import {
  PERFIS_DECLARACAO,
  OPCOES_RENDIMENTOS,
  OPCOES_DEDUCOES,
  gerarChecklistGuia,
  roteiroDaGuia,
  type PerfilDeclaracao,
  type GuiaProgresso,
} from '../lib/guia';
import type { Cliente } from '../data/clients';

interface GuiaDeclaracaoProps {
  isOpen: boolean;
  cliente: Cliente;
  onClose: () => void;
  /** Salva guia + itens gerados no cliente ativo. */
  onConcluir: (guia: GuiaProgresso, novosItens: ReturnType<typeof gerarChecklistGuia>) => void;
}

const PASSOS = ['Seu perfil', 'Sua renda', 'Suas deduções', 'Seu roteiro'];

export const GuiaDeclaracao: React.FC<GuiaDeclaracaoProps> = ({
  isOpen,
  cliente,
  onClose,
  onConcluir,
}) => {
  const guiaSalva = cliente.guia;
  const [passo, setPasso] = useState(1);
  const [perfil, setPerfil] = useState<PerfilDeclaracao | null>(guiaSalva?.perfil ?? null);
  const [rendimentos, setRendimentos] = useState<string[]>(guiaSalva?.respostas.rendimentos ?? []);
  const [deducoes, setDeducoes] = useState<string[]>(guiaSalva?.respostas.deducoes ?? []);
  const [concluido, setConcluido] = useState(false);

  if (!isOpen) return null;

  const toggle = (lista: string[], id: string, set: (v: string[]) => void) => {
    set(lista.includes(id) ? lista.filter((x) => x !== id) : [...lista, id]);
  };

  const opcoesRenda = OPCOES_RENDIMENTOS.filter((o) => !perfil || o.perfis.includes(perfil));
  const novosItens = perfil ? gerarChecklistGuia(perfil, deducoes, cliente.checklist) : [];
  const roteiro = perfil ? roteiroDaGuia(perfil) : [];

  const handleConcluir = () => {
    if (!perfil) return;
    const guia: GuiaProgresso = {
      perfil,
      passoAtual: 4,
      concluido: true,
      respostas: { rendimentos, deducoes },
      atualizadoEm: new Date().toISOString(),
    };
    onConcluir(guia, novosItens);
    setConcluido(true);
  };

  const handleFechar = () => {
    setPasso(1);
    setConcluido(false);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70"
      role="dialog"
      aria-modal="true"
      aria-label="Declaração guiada em 15 minutos"
    >
      <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl bg-[#FFFFFF] border border-[#E5E5E0] shadow-2xl">
        <div className="sticky top-0 bg-[#FFFFFF] border-b border-[#E5E5E0] px-6 py-4 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-serif font-bold text-[#235451] flex items-center gap-2">
              <Map className="w-5 h-5 text-[#C74324]" />
              Declaração guiada — em 15 minutos
            </h2>
            <p className="text-xs text-[#5E6F6A] flex items-center gap-1.5 mt-0.5">
              <Clock className="w-3.5 h-3.5" />
              {concluido ? 'Roteiro pronto' : `Passo ${passo} de 4 — ${PASSOS[passo - 1]}`}
              {guiaSalva?.concluido ? ' · guia já feita antes — dá para refazer' : ''}
            </p>
          </div>
          <button
            type="button"
            onClick={handleFechar}
            aria-label="Fechar declaração guiada"
            className="p-2 rounded-lg text-[#5E6F6A] hover:text-[#235451] hover:bg-[#FFFFFF] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Barra de progresso */}
        <div className="px-6 pt-4" aria-hidden="true">
          <div className="h-2 rounded-full bg-[#FFFFFF] overflow-hidden border border-[#E5E5E0]">
            <div
              className="h-full bg-[#EC5D3D] rounded-full transition-all duration-300"
              style={{ width: `${concluido ? 100 : (passo / 4) * 100}%` }}
            />
          </div>
          <ol className="flex justify-between mt-2 text-[10px] text-[#5E6F6A]">
            {PASSOS.map((p, i) => (
              <li key={p} className={i + 1 <= passo || concluido ? 'text-[#C74324] font-semibold' : ''}>
                {p}
              </li>
            ))}
          </ol>
        </div>

        <div className="px-6 py-6 space-y-5">
          {concluido ? (
            <div className="space-y-4 text-center py-4" role="status">
              <CheckCircle2 className="w-12 h-12 text-[#22C55E] mx-auto" />
              <h3 className="text-lg font-serif font-bold text-[#235451]">
                Seu roteiro está pronto!
              </h3>
              <p className="text-xs text-[#5E6F6A] max-w-md mx-auto leading-relaxed">
                {novosItens.length > 0
                  ? `${novosItens.length} ${novosItens.length === 1 ? 'item novo entrou' : 'itens novos entraram'} no seu checklist personalizado.`
                  : 'Seu checklist já tinha esses itens — nada duplicado.'}{' '}
                Siga o roteiro no Dashboard e marque cada item ao enviar o documento.
              </p>
              <div className="card p-4 text-left space-y-2">
                <h4 className="text-xs font-bold text-[#235451]">Seu roteiro</h4>
                <ol className="space-y-1.5">
                  {roteiro.map((r, i) => (
                    <li key={i} className="text-xs text-[#5E6F6A] flex gap-2">
                      <span className="w-5 h-5 shrink-0 rounded-full bg-[#EC5D3D]/20 text-[#C74324] font-bold text-[11px] flex items-center justify-center">
                        {i + 1}
                      </span>
                      {r}
                    </li>
                  ))}
                </ol>
              </div>
              <button type="button" onClick={handleFechar} className="btn-primary mx-auto">
                Ver meu checklist
              </button>
            </div>
          ) : passo === 1 ? (
            <fieldset>
              <legend className="text-sm font-semibold text-[#235451] mb-3">
                Quem é você na declaração deste ano?
              </legend>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {PERFIS_DECLARACAO.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setPerfil(p.id)}
                    aria-pressed={perfil === p.id}
                    className={`p-4 rounded-xl border text-left transition-all ${
                      perfil === p.id
                        ? 'border-[#EC5D3D] bg-[#EC5D3D]/10'
                        : 'border-[#E5E5E0] bg-[#FFFFFF] hover:border-[#EC5D3D]/50'
                    }`}
                  >
                    <span className="text-sm font-semibold text-[#235451] block">{p.titulo}</span>
                    <span className="text-xs text-[#5E6F6A] block mt-1 leading-snug">{p.descricao}</span>
                    <span className="text-[11px] text-[#C74324] block mt-2 font-semibold">{p.destaque}</span>
                  </button>
                ))}
              </div>
            </fieldset>
          ) : passo === 2 ? (
            <fieldset>
              <legend className="text-sm font-semibold text-[#235451] mb-1">
                De onde veio sua renda neste ano?
              </legend>
              <p className="text-xs text-[#5E6F6A] mb-3">Marque todas as fontes — dá para marcar mais de uma.</p>
              <div className="space-y-2">
                {opcoesRenda.length === 0 ? (
                  <p className="text-xs text-[#5E6F6A]">Escolha um perfil no passo anterior para ver as fontes de renda.</p>
                ) : (
                  opcoesRenda.map((o) => (
                    <label key={o.id} className="flex items-center gap-3 p-3 rounded-xl border border-[#E5E5E0] bg-[#FFFFFF] cursor-pointer hover:border-[#EC5D3D]/50">
                      <input
                        type="checkbox"
                        checked={rendimentos.includes(o.id)}
                        onChange={() => toggle(rendimentos, o.id, setRendimentos)}
                        className="w-4 h-4 accent-[#EC5D3D]"
                      />
                      <span className="text-xs text-[#235451]">{o.titulo}</span>
                    </label>
                  ))
                )}
              </div>
            </fieldset>
          ) : passo === 3 ? (
            <fieldset>
              <legend className="text-sm font-semibold text-[#235451] mb-1">
                O que você pode deduzir?
              </legend>
              <p className="text-xs text-[#5E6F6A] mb-3">
                Marque o que se aplica — cada item vira um documento pedido no seu checklist.
              </p>
              <div className="space-y-2">
                {OPCOES_DEDUCOES.map((o) => (
                  <label key={o.id} className="flex items-center gap-3 p-3 rounded-xl border border-[#E5E5E0] bg-[#FFFFFF] cursor-pointer hover:border-[#EC5D3D]/50">
                    <input
                      type="checkbox"
                      checked={deducoes.includes(o.id)}
                      onChange={() => toggle(deducoes, o.id, setDeducoes)}
                      className="w-4 h-4 accent-[#EC5D3D]"
                    />
                    <span className="text-xs text-[#235451]">{o.titulo}</span>
                  </label>
                ))}
              </div>
            </fieldset>
          ) : (
            <div className="space-y-4">
              <h3 className="text-sm font-semibold text-[#235451] flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#C74324]" />
                Seu roteiro personalizado
              </h3>
              <p className="text-xs text-[#5E6F6A] leading-relaxed">
                Com base no perfil{' '}
                <strong className="text-[#235451]">
                  {PERFIS_DECLARACAO.find((p) => p.id === perfil)?.titulo}
                </strong>
                , estes itens entram no seu checklist:
              </p>
              {novosItens.length === 0 ? (
                <p className="text-xs text-[#5E6F6A] card p-4">
                  Todos esses itens já estão no seu checklist — ao concluir, nada será duplicado.
                </p>
              ) : (
                <ul className="space-y-2">
                  {novosItens.map((item) => (
                    <li key={item.id} className="p-3 rounded-xl border border-[#E5E5E0] bg-[#FFFFFF]">
                      <span className="text-xs font-semibold text-[#235451] block">{item.titulo}</span>
                      <span className="text-[11px] text-[#5E6F6A] block mt-0.5">{item.acaoRecomendada}</span>
                    </li>
                  ))}
                </ul>
              )}
              <div className="card p-4 space-y-2">
                <h4 className="text-xs font-bold text-[#235451]">Roteiro de próximos passos</h4>
                <ol className="space-y-1.5">
                  {roteiro.map((r, i) => (
                    <li key={i} className="text-xs text-[#5E6F6A] flex gap-2">
                      <span className="w-5 h-5 shrink-0 rounded-full bg-[#EC5D3D]/20 text-[#C74324] font-bold text-[11px] flex items-center justify-center">
                        {i + 1}
                      </span>
                      {r}
                    </li>
                  ))}
                </ol>
              </div>
            </div>
          )}
        </div>

        {!concluido && (
          <div className="px-6 pb-6 flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => (passo > 1 ? setPasso(passo - 1) : handleFechar())}
              className="btn-ghost"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>{passo === 1 ? 'Cancelar' : 'Voltar'}</span>
            </button>
            {passo < 4 ? (
              <button
                type="button"
                onClick={() => setPasso(passo + 1)}
                disabled={passo === 1 && !perfil}
                className="btn-primary"
              >
                <span>Continuar</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button type="button" onClick={handleConcluir} disabled={!perfil} className="btn-primary">
                <CheckCircle2 className="w-4 h-4" />
                <span>Gerar meu checklist</span>
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
