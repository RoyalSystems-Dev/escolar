import {
  interpretarNotaRegistro,
  isNotaEnRango,
  MENSAJE_NOTA_FUERA_DE_0_A_20,
  validateNotaInRange,
} from './grading-range.validation';

describe('grading-range.validation', () => {
  it('acepta notas válidas', () => {
    expect(validateNotaInRange(15, 0, 20).valid).toBe(true);
    expect(isNotaEnRango(null, 0, 20)).toBe(true);
  });

  it('rechaza notas fuera de rango', () => {
    expect(validateNotaInRange(21, 0, 20).valid).toBe(false);
    expect(isNotaEnRango(-1, 0, 20)).toBe(false);
  });

  it('solo acepta notas de 0 a 20 al escribir', () => {
    expect(interpretarNotaRegistro('').estado).toBe('vacio');
    expect(interpretarNotaRegistro('0')).toEqual({ estado: 'ok', nota: 0, texto: '0' });
    expect(interpretarNotaRegistro('20')).toEqual({ estado: 'ok', nota: 20, texto: '20' });
    expect(interpretarNotaRegistro('15.5')).toEqual({ estado: 'ok', nota: 15.5, texto: '15.5' });
    expect(interpretarNotaRegistro('15.').estado).toBe('parcial');
    expect(interpretarNotaRegistro('21').estado).toBe('rechazo');
    expect(interpretarNotaRegistro('-1').estado).toBe('rechazo');
    expect(interpretarNotaRegistro('20.5').estado).toBe('rechazo');
    expect(interpretarNotaRegistro('abc').estado).toBe('rechazo');
    expect(MENSAJE_NOTA_FUERA_DE_0_A_20).toBe('No se aceptan notas fuera de 0 a 20.');
  });
});
