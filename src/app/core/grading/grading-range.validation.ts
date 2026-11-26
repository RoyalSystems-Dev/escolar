export const MENSAJE_NOTA_FUERA_DE_0_A_20 = 'No se aceptan notas fuera de 0 a 20.';

export type NotaRegistroInterpretada =
  | { estado: 'vacio' }
  | { estado: 'parcial'; texto: string }
  | { estado: 'ok'; nota: number; texto: string }
  | { estado: 'rechazo' };

/** Vacío borra la celda. Un entero y un decimal entre 0 y 20 se aceptan. El resto no. */
export function interpretarNotaRegistro(raw: string): NotaRegistroInterpretada {
  const texto = raw.trim();
  if (texto === '') return { estado: 'vacio' };
  if (/^\d{1,2}\.$/.test(texto)) {
    const entero = Number(texto.slice(0, -1));
    if (entero >= 0 && entero <= 20) return { estado: 'parcial', texto };
    return { estado: 'rechazo' };
  }
  if (!/^\d{1,2}(\.\d)?$/.test(texto)) return { estado: 'rechazo' };
  const nota = Number(texto);
  if (!Number.isFinite(nota) || nota < 0 || nota > 20) return { estado: 'rechazo' };
  return { estado: 'ok', nota, texto };
}

export interface NotaRangeValidationResult {
  valid: boolean;
  message?: string;
}

export function validateNotaInRange(
  nota: number,
  min: number,
  max: number,
): NotaRangeValidationResult {
  if (Number.isNaN(nota) || !Number.isFinite(nota)) {
    return { valid: false, message: 'La nota debe ser un número válido.' };
  }
  if (nota < min || nota > max) {
    return {
      valid: false,
      message: `La nota ${nota} está fuera del rango permitido (${min}–${max}).`,
    };
  }
  return { valid: true };
}

export function isNotaEnRango(
  nota: number | null | undefined,
  min: number,
  max: number,
): boolean {
  if (nota === null || nota === undefined) return true;
  return validateNotaInRange(nota, min, max).valid;
}

export function cellKey(studentId: number, codigo: string): string {
  return `${studentId}:${codigo}`;
}
