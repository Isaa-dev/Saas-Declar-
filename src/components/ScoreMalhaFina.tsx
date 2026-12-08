/**
 * Declarô — Score de Risco de Malha Fina (Incremento 3).
 *
 * Seção do Raio-X: o score (0–100) com nível, barra e a lista de fatores
 * que pesam — cada um com o porquê e a ação, que leva à tela certa.
 * O score é derivado dos dados do cliente, então muda sozinho quando
 * uma pendência é resolvida ou um documento é enviado.
 */
import React, { useMemo } from 'react';
import { ShieldCheck, ShieldAlert, AlertTriangle, ArrowRight } from 'lucide-react';
import { calcularScore, type NivelRisco } from '../lib/score';
import type { Cliente } from '../data/clients';
import type { ViewTab } from './Navbar';

interface ScoreMalhaFinaProps {
  cliente: Cliente;
  onNavigate: (tab: ViewTab) => void;
}

const COR_NIVEL: Record<NivelRisco, string> = {
  Baixo: '#22C55E',
  Médio: '#EC5D3D',
  Alto: '#EF4444',
};

export const ScoreMalhaFina: React.FC<ScoreMalhaFinaProps> = ({ cliente, onNavigate }) => {
  const score = useMemo(() => calcularScore(cliente), [cliente]);
  const cor = COR_NIVEL[score.nivel];

  return (
    <section aria-label="Score de risco de malha fina" className="p-6 rounded-2xl bg-[#FFFFFF] border border-[#E5E5E0] space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="p-2 rounded-xl bg-[#EC5D3D]/15 text-[#C74324] shrink-0">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-serif font-bold text-[#235451] flex items-center gap-2">
              Score de Risco de Malha Fina
              <span className="text-[10px] px-2 py-0.5 rounded-md bg-[#EC5D3D] text-white font-bold uppercase">
                Novo
              </span>
            </h3>
            <p className="text-xs text-[#5E6F6A] mt-1 leading-relaxed max-w-xl">
              Quanto maior o score, menor o risco estimado de a declaração ser retida.
              Ele é calculado dos seus dados — resolva um item e veja o score subir.
            </p>
          </div>
        </div>

        <div className="text-center sm:text-right shrink-0" role="status" aria-label={`Score ${score.score} de 100, risco ${score.nivel}`}>
          <span className="text-5xl font-serif font-bold" style={{ color: cor }}>
            {score.score}
          </span>
          <span className="text-sm text-[#5E6F6A]"> / 100</span>
          <span
            className="block mt-1 text-xs font-bold uppercase tracking-wider"
            style={{ color: cor }}
          >
            Risco {score.nivel}
          </span>
        </div>
      </div>

      {/* Barra do score */}
      <div
        className="h-3 rounded-full bg-[#FFFFFF] overflow-hidden border border-[#E5E5E0]"
        role="progressbar"
        aria-valuenow={score.score}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label="Score de risco de malha fina"
      >
        <div
          className="h-full rounded-full transition-all duration-500"
          style={{ width: `${score.score}%`, backgroundColor: cor }}
        />
      </div>

      {score.fatores.length === 0 ? (
        <p className="text-xs text-[#5E6F6A] flex items-center gap-2 card p-4">
          <ShieldCheck className="w-4 h-4 text-[#22C55E] shrink-0" />
          Nenhum fator de risco detectado nos seus dados. Mantenha os comprovantes em dia.
        </p>
      ) : (
        <div className="space-y-2.5">
          <h4 className="text-xs font-bold text-[#235451]">
            O que está pesando no seu score ({score.pontosPerdidos} {score.pontosPerdidos === 1 ? 'ponto perdido' : 'pontos perdidos'})
          </h4>
          {score.fatores.map((f) => (
            <div
              key={f.id}
              className="p-4 rounded-xl bg-[#FFFFFF] border border-[#E5E5E0] flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-[#C74324] shrink-0" />
                  <span className="text-xs font-semibold text-[#235451]">{f.titulo}</span>
                  <span className="text-[10px] px-2 py-0.5 rounded-md bg-[#EF4444]/15 text-[#EF4444] font-bold">
                    −{f.peso} pts
                  </span>
                </div>
                <p className="text-[11px] text-[#5E6F6A] leading-relaxed pl-6">{f.descricao}</p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate(f.destino)}
                className="shrink-0 text-xs font-bold text-[#C74324] hover:underline flex items-center gap-1 self-start sm:self-center"
              >
                {f.acao}
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}

      <p className="text-[11px] text-[#5E6F6A] flex items-start gap-1.5">
        <ShieldAlert className="w-3.5 h-3.5 shrink-0 mt-0.5" />
        <span>
          Heurística do Declarô — a Receita Federal não divulga a fórmula da malha fina.
          O score é uma estimativa e não garante que a declaração não será retida.
        </span>
      </p>
    </section>
  );
};
