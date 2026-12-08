/**
 * Declarô — formatação centralizada (Incremento 2).
 *
 * Antes cada tela formatava moeda/data/CPF à mão com `toLocaleString`
 * repetido. Centralizar aqui evita divergência (ex.: umas telas com
 * 2 casas, outras sem) e deixa os componentes mais baratos de renderizar:
 * os `Intl.NumberFormat` são criados uma única vez no módulo.
 */

const formatoBRL2 = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const formatoBRL0 = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
});

const formatoNumero = new Intl.NumberFormat('pt-BR');

/** R$ 1.234,56 — padrão para valores monetários nas telas. */
export function formatarBRL(valor: number, casasDecimais: 0 | 2 = 2): string {
  const v = Number.isFinite(valor) ? valor : 0;
  return casasDecimais === 0 ? formatoBRL0.format(v) : formatoBRL2.format(v);
}

/** 1.234 — números sem moeda (contagens, quantidades). */
export function formatarNumeroBR(valor: number): string {
  return formatoNumero.format(Number.isFinite(valor) ? valor : 0);
}

/**
 * Normaliza uma data para dd/mm/aaaa.
 * Aceita 'aaaa-mm-dd' (input date / ISO) e devolve como está se já
 * estiver em dd/mm/aaaa. Devolve '' para valores inválidos/vazios.
 */
export function formatarDataBR(data: string): string {
  if (!data) return '';
  const iso = /^(\d{4})-(\d{2})-(\d{2})$/.exec(data);
  if (iso) return `${iso[3]}/${iso[2]}/${iso[1]}`;
  return /^\d{2}\/\d{2}\/\d{4}$/.test(data) ? data : '';
}

/** 'dd/mm/aaaa' válido? Checa formato e dia/mês plausíveis. */
export function validarDataBR(data: string): boolean {
  const m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(data);
  if (!m) return false;
  const dia = Number(m[1]);
  const mes = Number(m[2]);
  const ano = Number(m[3]);
  if (ano < 1900 || ano > 2100 || mes < 1 || mes > 12 || dia < 1 || dia > 31) return false;
  const diasNoMes = new Date(ano, mes, 0).getDate();
  return dia <= diasNoMes;
}

/**
 * Mascara um CPF para exibição em listas: '123.456.789-09' vira
 * '123.***.***-09'. Nunca exibir o CPF completo em listas/tabelas.
 */
export function mascararCpf(cpf: string): string {
  const digitos = (cpf || '').replace(/\D/g, '');
  if (digitos.length !== 11) return cpf || '';
  return `${digitos.slice(0, 3)}.***.***-${digitos.slice(9)}`;
}

/** CPF tem exatamente 11 dígitos? (só formato — não valida dígito verificador) */
export function validarCpf(cpf: string): boolean {
  return (cpf || '').replace(/\D/g, '').length === 11;
}

/**
 * Converte texto digitado em número: aceita '1.234,56' e '1234.56'.
 * Devolve NaN quando não é número.
 */
export function parseValorBR(texto: string): number {
  const limpo = (texto || '').trim().replace(/\s/g, '').replace(/\./g, '').replace(',', '.');
  return Number(limpo);
}
