/**
 * Declarô — modelo por cliente/contribuinte.
 *
 * Antes: um único perfil/gastos/documentos/checklist global em App.tsx.
 * Agora: cada cliente tem seu próprio conjunto. O modo pessoa física usa
 * 1 cliente ("Meu IRPF"); o modo contador usa N clientes.
 *
 * Só dados fictícios. Os clientes-semente abaixo reaproveitam o mock atual
 * (Lucas Cavalcanti Silva, fictício) e um segundo cliente de exemplo.
 */
import {
  PerfilUsuario,
  GastoRegistro,
  DocumentoUpload,
  ItemChecklist,
  Inconsistencia,
} from '../types';
import type { GuiaProgresso } from '../lib/guia';

export type TipoCliente = 'pessoa_fisica' | 'contador_cliente';

export interface Cliente {
  id: string;
  tipo: TipoCliente;
  nomeExibicao: string;
  perfil: PerfilUsuario;
  gastos: GastoRegistro[];
  documentos: DocumentoUpload[];
  checklist: ItemChecklist[];
  inconsistencias: Inconsistencia[];
  criadoEm: string;
  /** Declaração Guiada (Incremento 3) — perfil + progresso do wizard. */
  guia?: GuiaProgresso;
}

export function novoClienteFicticio(
  seq: number,
  base: {
    perfil: PerfilUsuario;
    gastos: GastoRegistro[];
    documentos: DocumentoUpload[];
    checklist: ItemChecklist[];
    inconsistencias: Inconsistencia[];
  },
  opts?: { copiarDadosMock?: boolean },
): Cliente {
  const copiar = opts?.copiarDadosMock ?? false;
  return {
    id: `cli-${Date.now()}-${seq}`,
    tipo: 'contador_cliente',
    nomeExibicao: `Cliente Exemplo ${String(seq).padStart(2, '0')}`,
    perfil: {
      ...base.perfil,
      nome: `Cliente Exemplo ${String(seq).padStart(2, '0')}`,
      cpf: '000.***.***-00',
      email: `cliente${seq}@exemplo.com.br`,
      telefone: '(11) 90000-0000',
      dependentes: [],
      planoAtual: 'gratis',
      onboardingCompleto: false,
    },
    gastos: copiar ? base.gastos : [],
    documentos: copiar ? base.documentos : [],
    checklist: copiar ? base.checklist : [],
    inconsistencias: copiar ? base.inconsistencias : [],
    criadoEm: new Date().toISOString(),
  };
}

export function clienteMeuIRPF(base: {
  perfil: PerfilUsuario;
  gastos: GastoRegistro[];
  documentos: DocumentoUpload[];
  checklist: ItemChecklist[];
  inconsistencias: Inconsistencia[];
}): Cliente {
  return {
    id: 'cli-meu-irpf',
    tipo: 'pessoa_fisica',
    nomeExibicao: 'Meu IRPF',
    perfil: base.perfil,
    gastos: base.gastos,
    documentos: base.documentos,
    checklist: base.checklist,
    inconsistencias: base.inconsistencias,
    criadoEm: new Date().toISOString(),
  };
}

export function pendenciasDoCliente(c: Cliente): number {
  return c.inconsistencias.filter((i) => !i.resolvido).length;
}
