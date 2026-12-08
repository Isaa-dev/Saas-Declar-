/**
 * Declarô — Otimizador de Restituição "E se…" (Incremento 3).
 *
 * Seção do Simulador: cenários prontos + aportes personalizados, com
 * imposto antes/depois, restituição adicional estimada e retorno por
 * real aportado. Usa `simularIRPF()` + a regra da doação incentivada
 * (6% do imposto) de `src/lib/otimizador.ts` — nenhuma regra nova.
 */
import React, { useMemo, useState } from 'react';
import { TrendingUp, Sparkles, Info } from 'lucide-react';
import { simularCenario, cenariosProntos, type CenarioOtimizacao } from '../lib/otimizador';
import type { EntradaSimulacao } from '../lib/irpf';
import { formatarBRL } from '../lib/format';

interface OtimizadorProps {
  entrada: EntradaSimulacao;
}

export const OtimizadorRestituicao: React.FC<OtimizadorProps> = ({ entrada }) => {
  const prontos = useMemo(() => cenariosProntos(entrada), [entrada]);
  const [selecionado, setSelecionado] = useState<string>('combinado');
  const [pgblExtra, setPgblExtra] = useState(0);
  const [saudeExtra, setSaudeExtra] = useState(0);
  const [educacaoExtra, setEducacaoExtra] = useState(0);
  const [doacaoExtra, setDoacaoExtra] = useState(0);

  const resultados = useMemo(
    () => prontos.map((c) => simularCenario(entrada, c)),
    [prontos, entrada],
  );
  const melhor = useMemo(
    () => resultados.reduce((a, b) => (b.ganhoAdicional > a.ganhoAdicional ? b : a), resultados[0]),
    [resultados],
  );

  const cenarioPersonalizado: CenarioOtimizacao = {
    id: 'personalizado',
    titulo: 'Cenário personalizado',
    descricao: 'Aportes digitados por você abaixo.',
    pgblExtra,
    saudeExtra,
    educacaoExtra,
    doacaoExtra,
  };
  const resultadoPersonalizado = useMemo(
    () => simularCenario(entrada, cenarioPersonalizado),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [entrada, pgblExtra, saudeExtra, educacaoExtra, doacaoExtra],
  );
  const selecionadoResultado =
    selecionado === 'personalizado'
      ? resultadoPersonalizado
      : resultados.find((r) => r.cenario.id === selecionado) ?? melhor;

  const sanitizar = (v: number) => (Number.isFinite(v) && v > 0 ? Math.floor(v) : 0);
  const campo = (
    id: string,
    rotulo: string,
    valor: number,
    set: (v: number) => void,
    ajuda: string,
  ) => (
    <div>
      <label htmlFor={id} className="block text-xs font-medium text-[#5E6F6A] mb-1">
        {rotulo}
        <span className="block text-[10px] text-[#5E6F6A]/80 font-normal">{ajuda}</span>
      </label>
      <input
        id={id}
        type="number"
        min={0}
        value={valor}
        onChange={(e) => set(sanitizar(Number(e.target.value)))}
        className="w-full px-3.5 py-2.5 rounded-xl bg-[#FDFBEF] border border-[#E4DDC6] text-xs font-mono text-[#235451] focus:outline-hidden focus:border-[#EC5D3D]"
      />
    </div>
  );

  return (
    <section aria-label="Otimizador de restituição — E se…" className="p-6 rounded-2xl bg-[#FFFFFF] border border-[#EC5D3D]/40 space-y-5">
      <div className="flex items-start gap-3">
        <div className="p-2 rounded-xl bg-[#EC5D3D]/15 text-[#C74324] shrink-0">
          <TrendingUp className="w-5 h-5" />
        </div>
        <div>
          <h3 className="text-base font-serif font-bold text-[#235451] flex items-center gap-2">
            Otimizador de Restituição — “E se…”
            <span className="text-[10px] px-2 py-0.5 rounded-md bg-[#EC5D3D] text-white font-bold uppercase">
              Novo
            </span>
          </h3>
          <p className="text-xs text-[#5E6F6A] mt-1 leading-relaxed">
            Simule aportes antes de fazê-los: quanto da sua restituição cresce e quanto cada
            real aportado devolve. Estimativa — o valor definitivo é apurado pelo PGD.
          </p>
        </div>
      </div>

      {/* Cenários prontos */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3" role="group" aria-label="Cenários prontos">
        {resultados.map((r) => (
          <button
            key={r.cenario.id}
            type="button"
            onClick={() => setSelecionado(r.cenario.id)}
            aria-pressed={selecionado === r.cenario.id}
            className={`p-4 rounded-xl border text-left transition-all ${
              selecionado === r.cenario.id
                ? 'border-[#EC5D3D] bg-[#EC5D3D]/10'
                : 'border-[#E4DDC6] bg-[#FDFBEF] hover:border-[#EC5D3D]/50'
            }`}
          >
            <span className="text-xs font-semibold text-[#235451] block">{r.cenario.titulo}</span>
            <span className="text-[11px] text-[#5E6F6A] block mt-1 leading-snug">{r.cenario.descricao}</span>
            <span className="text-xs font-mono font-bold text-[#22C55E] block mt-2">
              + {formatarBRL(r.ganhoAdicional)} de restituição
            </span>
            <span className="text-[10px] text-[#5E6F6A] block">
              Aporte {formatarBRL(r.aporteTotal, 0)} · retorno {r.retornoPorReal > 0 ? `${(r.retornoPorReal * 100).toFixed(0)}%` : '—'}
            </span>
            {r.cenario.id === melhor.cenario.id && r.ganhoAdicional > 0 && (
              <span className="inline-flex items-center gap-1 mt-2 text-[10px] px-2 py-0.5 rounded-md bg-[#22C55E] text-white font-bold">
                <Sparkles className="w-3 h-3" /> Maior ganho
              </span>
            )}
          </button>
        ))}
        <button
          type="button"
          onClick={() => setSelecionado('personalizado')}
          aria-pressed={selecionado === 'personalizado'}
          className={`p-4 rounded-xl border text-left transition-all ${
            selecionado === 'personalizado'
              ? 'border-[#EC5D3D] bg-[#EC5D3D]/10'
              : 'border-[#E4DDC6] bg-[#FDFBEF] hover:border-[#EC5D3D]/50'
          }`}
        >
          <span className="text-xs font-semibold text-[#235451] block">Montar meu cenário</span>
          <span className="text-[11px] text-[#5E6F6A] block mt-1 leading-snug">
            Digite os aportes extras abaixo e veja o resultado na hora.
          </span>
          <span className="text-xs font-mono font-bold text-[#22C55E] block mt-2">
            + {formatarBRL(resultadoPersonalizado.ganhoAdicional)} de restituição
          </span>
        </button>
      </div>

      {/* Aportes personalizados */}
      {selecionado === 'personalizado' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {campo('ot-pgbl', 'PGBL extra (R$)', pgblExtra, setPgblExtra, 'Até 12% da renda bruta')}
          {campo('ot-saude', 'Saúde extra (R$)', saudeExtra, setSaudeExtra, 'Sem teto de dedução')}
          {campo('ot-educacao', 'Educação extra (R$)', educacaoExtra, setEducacaoExtra, 'Teto R$ 3.561,50 por pessoa')}
          {campo('ot-doacao', 'Doação incentivada (R$)', doacaoExtra, setDoacaoExtra, 'Abate até 6% do imposto devido')}
        </div>
      )}

      {/* Resultado do cenário selecionado */}
      <div className="p-4 rounded-xl bg-[#FDFBEF] border border-[#E4DDC6]">
        <h4 className="text-xs font-bold text-[#235451] mb-3">
          {selecionadoResultado.cenario.titulo}
        </h4>
        <dl className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs">
          <div>
            <dt className="text-[#5E6F6A]">Imposto hoje</dt>
            <dd className="font-mono font-bold text-[#235451] mt-0.5">{formatarBRL(selecionadoResultado.impostoAntes)}</dd>
          </div>
          <div>
            <dt className="text-[#5E6F6A]">Imposto no cenário</dt>
            <dd className="font-mono font-bold text-[#235451] mt-0.5">{formatarBRL(selecionadoResultado.impostoDepois)}</dd>
          </div>
          <div>
            <dt className="text-[#5E6F6A]">Restituição adicional</dt>
            <dd className="font-mono font-bold text-[#22C55E] mt-0.5">+ {formatarBRL(selecionadoResultado.ganhoAdicional)}</dd>
          </div>
          <div>
            <dt className="text-[#5E6F6A]">Retorno por real aportado</dt>
            <dd className="font-mono font-bold text-[#C74324] mt-0.5">
              {selecionadoResultado.aporteTotal > 0
                ? `${formatarBRL(selecionadoResultado.ganhoAdicional / selecionadoResultado.aporteTotal, 2).replace('R$ ', '')} por R$ 1`
                : '—'}
            </dd>
          </div>
        </dl>
        <p className="text-[11px] text-[#5E6F6A] mt-3 flex items-start gap-1.5">
          <Info className="w-3.5 h-3.5 shrink-0 mt-0.5" />
          <span>
            Aporte total do cenário: {formatarBRL(selecionadoResultado.aporteTotal)} · modelo usado depois: {' '}
            {selecionadoResultado.melhorModeloDepois === 'completo' ? 'Completo' : 'Simplificado'}.
            Doações incentivadas abatendo até 6% do imposto devido (ECA, art. 260).
          </span>
        </p>
      </div>
    </section>
  );
};
