import { InstitucionData } from './institucional.model';
import { validarDatosGenerales } from './datos-generales.validation';

function base(): InstitucionData {
  return {
    nombre: 'I.E.P. San Martin de Porres',
    siglas: 'IEP SMP',
    ruc: '20512345678',
    codigoModular: '0654321',
    tipoGestion: 'privada',
    ugel: 'UGEL 01',
    dre: 'DRELM',
    resolucion: 'RD N 1234-2005',
    direccion: 'Av. Los Heroes 123',
    distrito: 'San Juan de Miraflores',
    provincia: 'Lima',
    region: 'Lima',
    codigoPostal: '15800',
    telefono: '01-5551234',
    telefono2: '987654321',
    email: 'info@sanmartin.edu.pe',
    web: 'https://www.sanmartin.edu.pe',
    facebook: 'facebook.com/colegio',
    director: 'Juan Carlos Perez Torres',
    subdirector: 'Maria Elena Quispe Huanca',
    administrador: 'Carlos Mamani Flores',
    anio: '2026',
    sistemaEval: 'mixto',
    tipoPeriodo: 'bimestre',
    notaMinima: 11,
    escalaLogro: { AD: 17.5, A: 14, B: 11 },
  };
}

describe('validarDatosGenerales', () => {
  it('acepta los datos de ejemplo con el tipo de cada campo', () => {
    expect(validarDatosGenerales(base())).toEqual({});
  });

  it('rechaza RUC, correo, teléfono, web, código postal y nota que no coinciden con el input', () => {
    const errors = validarDatosGenerales({
      ...base(),
      ruc: '20A123',
      email: 'correo-sin-arroba',
      telefono: 'abc',
      web: 'www.colegio.edu.pe',
      codigoPostal: 'Lima',
      codigoModular: 'MOD-1',
      notaMinima: 25,
      director: 'Juan 2',
    });
    expect(errors['ruc']).toMatch(/11 dígitos/);
    expect(errors['email']).toMatch(/no es válido/);
    expect(errors['telefono']).toMatch(/números/);
    expect(errors['web']).toMatch(/https/);
    expect(errors['codigoPostal']).toMatch(/numérico/);
    expect(errors['codigoModular']).toMatch(/dígitos/);
    expect(errors['notaMinima']).toMatch(/entero/);
    expect(errors['director']).toMatch(/letras/);
  });

  it('exige los campos marcados como obligatorios', () => {
    const errors = validarDatosGenerales({
      ...base(),
      nombre: '  ',
      ruc: '',
      direccion: '',
      telefono: '',
      email: '',
      anio: '',
    });
    expect(errors['nombre']).toMatch(/nombre/);
    expect(errors['ruc']).toMatch(/RUC/);
    expect(errors['direccion']).toMatch(/dirección/);
    expect(errors['telefono']).toMatch(/teléfono/);
    expect(errors['email']).toMatch(/correo/);
    expect(errors['anio']).toMatch(/año/);
  });

  it('exige el orden de la escala cuando el sistema no es numérico', () => {
    const errors = validarDatosGenerales({
      ...base(),
      sistemaEval: 'literal',
      escalaLogro: { AD: 10, A: 14, B: 11 },
    });
    expect(errors['escalaAD']).toMatch(/AD/);
  });
});
