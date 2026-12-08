/**
 * Declarô — persistência local namespaced por cliente.
 *
 * Cada cliente tem sua própria chave; trocar de cliente nunca mistura dados.
 * Chaves:
 *   declaro:clientes:v1        -> { ids, ativoId, modo }
 *   declaro:cliente:<id>:v1    -> Cliente (perfil, gastos, documentos, checklist, inconsistências)
 *
 * Isto é demonstração local (navegador). Não há backend, auth real nem
 * sincronização. Dados fiscais são sensíveis — não usar dados reais aqui.
 */
import type { Cliente } from '../data/clients';

export type ModoDeclarô = 'pf' | 'contador';

export interface IndiceClientes {
  ids: string[];
  ativoId: string;
  modo: ModoDeclarô;
}

const PREFIXO = 'declaro:';
const CHAVE_INDICE = `${PREFIXO}clientes:v1`;
const chaveCliente = (id: string) => `${PREFIXO}cliente:${id}:v1`;

function ler<T>(chave: string): T | null {
  try {
    const raw = localStorage.getItem(chave);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

function gravar(chave: string, valor: unknown): void {
  try {
    localStorage.setItem(chave, JSON.stringify(valor));
  } catch {
    // storage cheio / indisponível: o app continua em memória
  }
}

export function loadIndice(): IndiceClientes | null {
  return ler<IndiceClientes>(CHAVE_INDICE);
}

export function saveIndice(indice: IndiceClientes): void {
  gravar(CHAVE_INDICE, indice);
}

export function loadCliente(id: string): Cliente | null {
  return ler<Cliente>(chaveCliente(id));
}

export function saveCliente(cliente: Cliente): void {
  gravar(chaveCliente(cliente.id), cliente);
}

export function saveTodos(clientes: Cliente[], indice: IndiceClientes): void {
  saveIndice(indice);
  clientes.forEach(saveCliente);
}

export function removerCliente(id: string): void {
  try {
    localStorage.removeItem(chaveCliente(id));
  } catch {
    // ignorar
  }
}

/** Apaga TODOS os dados de demonstração e deixa o app pronto para re-semear. */
export function limparDadosDemonstracao(): void {
  const chaves: string[] = [];
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i);
    if (k && k.startsWith(PREFIXO)) chaves.push(k);
  }
  chaves.forEach((k) => localStorage.removeItem(k));
}
