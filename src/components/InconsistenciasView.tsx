import React, { memo, useMemo, useState } from 'react';
import { 
  AlertTriangle, 
  CheckCircle2, 
  FileText, 
  HelpCircle, 
  ShieldAlert, 
  ArrowRight, 
  RotateCcw,
  ExternalLink,
  Info
} from 'lucide-react';
import { Inconsistencia } from '../types';

interface InconsistenciasViewProps {
  inconsistencias: Inconsistencia[];
  onToggleResolver: (id: string) => void;
  onOpenRegras: () => void;
}

/** Linha memoizada: só re-renderiza quando o item muda. */
const InconsistenciaCard = memo(function InconsistenciaCard({
  item,
  onToggleResolver,
}: {
  item: Inconsistencia;
  onToggleResolver: (id: string) => void;
}) {
  return (

          <div
            key={item.id}
            className={`p-5 rounded-2xl border transition-all ${
              item.resolvido
                ? 'bg-[#FFFFFF]/40 border-[#E5E5E0] opacity-80'
                : item.severidade === 'alta'
                ? 'bg-[#FFFFFF] border-[#EF4444]/60 shadow-xs'
                : 'bg-[#FFFFFF] border-[#E5E5E0]'
            }`}
          >
            <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
              <div className="space-y-2 flex-1">
                <div className="flex items-center gap-2 flex-wrap">
                  {item.resolvido ? (
                    <span className="text-[10px] px-2 py-0.5 rounded-md bg-[#22C55E]/20 text-[#22C55E] font-bold flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3" /> Resolvido
                    </span>
                  ) : item.severidade === 'alta' ? (
                    <span className="text-[10px] px-2 py-0.5 rounded-md bg-[#EF4444]/20 text-[#EF4444] font-bold flex items-center gap-1">
                      <AlertTriangle className="w-3 h-3" /> Prioridade Alta
                    </span>
                  ) : (
                    <span className="text-[10px] px-2 py-0.5 rounded-md bg-[#EAB308]/20 text-[#EAB308] font-bold flex items-center gap-1">
                      <AlertTriangle className="w-3 h-3" /> Atenção
                    </span>
                  )}

                  <span className="text-xs font-mono text-[#5E6F6A]">
                    Categoria: {item.categoria}
                  </span>
                </div>

                <h3 className="text-base font-serif font-bold text-[#235451]">
                  {item.titulo}
                </h3>

                <p className="text-xs text-[#5E6F6A] leading-relaxed">
                  {item.descricao}
                </p>

                {/* Impact callout */}
                <div className="p-3 rounded-xl bg-[#FFFFFF] border border-[#E5E5E0] text-xs">
                  <span className="text-[#C74324] font-semibold block mb-0.5">
                    Impacto Estimado na Declaração:
                  </span>
                  <span className="text-[#235451]/90">
                    {item.impactoEstimado}
                  </span>
                </div>

                {/* Involved documents */}
                <div className="flex flex-wrap items-center gap-2 pt-1 text-[11px] text-[#5E6F6A]">
                  <span>Documentos vinculados:</span>
                  {item.documentosEnvolvidos.map((doc, idx) => (
                    <span
                      key={idx}
                      className="px-2 py-0.5 rounded-md bg-[#FFFFFF] border border-[#E5E5E0] font-mono text-[#235451]"
                    >
                      📄 {doc}
                    </span>
                  ))}
                </div>
              </div>

              {/* Action column */}
              <div className="flex flex-col sm:flex-row md:flex-col items-stretch md:items-end gap-2 shrink-0 pt-3 md:pt-0 border-t md:border-t-0 border-[#E5E5E0]">
                <button
                  onClick={() => onToggleResolver(item.id)}
                  className={`px-4 py-2.5 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                    item.resolvido
                      ? 'bg-[#FFFFFF] text-[#5E6F6A] hover:text-[#235451] border border-[#E5E5E0]'
                      : 'bg-[#EC5D3D] hover:bg-[#F07A5A] text-white shadow-sm'
                  }`}
                >
                  {item.resolvido ? (
                    <>
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>Reabrir Pendência</span>
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Marcar como Resolvido</span>
                    </>
                  )}
                </button>

                <div className="text-[11px] text-[#5E6F6A] text-center md:text-right max-w-[180px] italic">
                  {item.sugestaoAcao}
                </div>
              </div>
            </div>
          </div>
          );
});

export const InconsistenciasView: React.FC<InconsistenciasViewProps> = ({
  inconsistencias,
  onToggleResolver,
  onOpenRegras
}) => {
  const [filtro, setFiltro] = useState<'todas' | 'pendentes' | 'resolvidas'>('todas');
  const [itemDetalhado, setItemDetalhado] = useState<Inconsistencia | null>(null);

  // Memoizados: a lista e a contagem só recalculam quando os dados mudam.
  const listaFiltrada = useMemo(
    () =>
      inconsistencias.filter((item) => {
        if (filtro === 'pendentes') return !item.resolvido;
        if (filtro === 'resolvidas') return item.resolvido;
        return true;
      }),
    [inconsistencias, filtro],
  );

  const totalPendentes = useMemo(
    () => inconsistencias.filter((i) => !i.resolvido).length,
    [inconsistencias],
  );

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Title & Advisory Tone Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-mono uppercase tracking-wider text-[#C74324]">
            Prevenção de Malha Fina
          </span>
          <h1 className="text-2xl font-serif font-bold text-[#235451]">
            Painel de Inconsistências
          </h1>
          <p className="text-xs text-[#5E6F6A] mt-1">
            Encontramos possíveis divergências ou requisitos pendentes. Confira cada item antes de transmitir sua declaração oficial.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="px-3.5 py-1.5 rounded-xl bg-[#FFFFFF] border border-[#E5E5E0] text-xs font-mono text-[#5E6F6A]">
            Pendentes: <strong className="text-[#EF4444]">{totalPendentes}</strong>
          </div>
        </div>
      </div>

      {/* Advisory Tone Box */}
      <div className="p-4 rounded-xl bg-[#FFFFFF] border border-[#E5E5E0] flex items-start gap-3">
        <Info className="w-5 h-5 text-[#C74324] shrink-0 mt-0.5" />
        <div className="text-xs text-[#5E6F6A] space-y-1">
          <p className="text-[#235451] font-medium">
            Tom orientativo e neutro do Declarô:
          </p>
          <p>
            &quot;Encontramos uma possível inconsistência, confira antes de continuar.&quot; O objetivo deste painel é alertar preventivamente sobre cruzamentos de dados que a Receita Federal realiza automaticamente via DIRF, DMED e e-Financeira.
          </p>
        </div>
      </div>

      {/* FILTERS */}
      <div className="flex items-center gap-2">
        <button
          type="button"
          aria-pressed={filtro === 'todas'}
          onClick={() => setFiltro('todas')}
          className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
            filtro === 'todas'
              ? 'bg-[#EC5D3D] text-white font-bold'
              : 'bg-[#FFFFFF] text-[#5E6F6A] hover:text-[#235451] border border-[#E5E5E0]'
          }`}
        >
          Todas ({inconsistencias.length})
        </button>
        <button
          type="button"
          aria-pressed={filtro === 'pendentes'}
          onClick={() => setFiltro('pendentes')}
          className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
            filtro === 'pendentes'
              ? 'bg-[#EC5D3D] text-white font-bold'
              : 'bg-[#FFFFFF] text-[#5E6F6A] hover:text-[#235451] border border-[#E5E5E0]'
          }`}
        >
          Pendentes ({totalPendentes})
        </button>
        <button
          type="button"
          aria-pressed={filtro === 'resolvidas'}
          onClick={() => setFiltro('resolvidas')}
          className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
            filtro === 'resolvidas'
              ? 'bg-[#EC5D3D] text-white font-bold'
              : 'bg-[#FFFFFF] text-[#5E6F6A] hover:text-[#235451] border border-[#E5E5E0]'
          }`}
        >
          Resolvidas ({inconsistencias.length - totalPendentes})
        </button>
      </div>

      {/* INCONSISTENCY CARDS */}
      <div className="space-y-4">
        {listaFiltrada.map((item) => (
          <InconsistenciaCard key={item.id} item={item} onToggleResolver={onToggleResolver} />
        ))}
      </div>
    </div>
  );
};
