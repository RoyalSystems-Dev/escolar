import { InstitucionData } from './institucional.model';
import { validarEmail } from '../../estudiantes/shared/identidad-documento';
import { validarNombrePersona } from '../../matricula/nueva/nueva-matricula.model';

export type ErroresDatosGenerales = Record<string, string>;

export const ANIOS_ESCOLARES_DATOS_GENERALES = ['2024', '2025', '2026', '2027'] as const;

const TIPOS_GESTION = ['privada', 'publica', 'parroquial', 'convenio'] as const;
const SISTEMAS_EVAL = ['numerico', 'literal', 'mixto'] as const;
const TIPOS_PERIODO = ['bimestre', 'trimestre', 'semestre'] as const;

const CAMPOS = [
  'nombre',
  'siglas',
  'ruc',
  'codigoModular',
  'tipoGestion',
  'ugel',
  'dre',
  'resolucion',
  'direccion',
  'distrito',
  'provincia',
  'region',
  'codigoPostal',
  'telefono',
  'telefono2',
  'email',
  'web',
  'facebook',
  'director',
  'subdirector',
  'administrador',
  'anio',
  'sistemaEval',
  'tipoPeriodo',
  'notaMinima',
  'escalaAD',
  'escalaA',
  'escalaB',
] as const;

function texto(value: unknown): string {
  return String(value ?? '').trim();
}

function largo(
  value: string,
  key: string,
  etiqueta: string,
  max: number,
  errors: ErroresDatosGenerales,
  min = 0,
): boolean {
  if (value.length > max) {
    errors[key] = `${etiqueta} no puede superar ${max} caracteres.`;
    return false;
  }
  if (min > 0 && value.length < min) {
    errors[key] = `${etiqueta} debe tener al menos ${min} caracteres.`;
    return false;
  }
  return true;
}

function validarTelefono(
  value: string,
  key: string,
  etiqueta: string,
  requerido: boolean,
  errors: ErroresDatosGenerales,
): void {
  if (!value) {
    if (requerido) errors[key] = `Ingresa el ${etiqueta}.`;
    return;
  }
  if (!/^(?=.*\d)[\d\s+()-]{6,30}$/.test(value)) {
    errors[key] = `El ${etiqueta} solo admite números, espacios, + o guiones (entre 6 y 30 caracteres).`;
  }
}

function validarLugar(
  value: string,
  key: string,
  etiqueta: string,
  errors: ErroresDatosGenerales,
): void {
  if (!value) return;
  if (!largo(value, key, etiqueta, 80, errors, 2)) return;
  if (!/^[\p{L}\s'.-]+$/u.test(value)) {
    errors[key] = `${etiqueta} solo puede contener letras.`;
  }
}

function validarNota(value: unknown, errors: ErroresDatosGenerales): void {
  if (value === '' || value == null || (typeof value === 'number' && Number.isNaN(value))) {
    errors['notaMinima'] = 'Ingresa la nota mínima aprobatoria.';
    return;
  }
  const n = typeof value === 'number' ? value : Number(value);
  if (!Number.isFinite(n) || !Number.isInteger(n) || n < 1 || n > 20) {
    errors['notaMinima'] = 'La nota mínima debe ser un número entero entre 1 y 20.';
  }
}

function validarEscala(form: InstitucionData, errors: ErroresDatosGenerales): void {
  if (form.sistemaEval === 'numerico') return;
  const escala = form.escalaLogro;
  const leer = (key: 'AD' | 'A' | 'B', campo: string, etiqueta: string): number | null => {
    const raw = escala?.[key];
    if (raw === undefined || raw === null || Number.isNaN(Number(raw))) {
      errors[campo] = `Ingresa el umbral ${etiqueta}.`;
      return null;
    }
    const n = Number(raw);
    if (!Number.isFinite(n) || n < 0 || n > 20) {
      errors[campo] = `El umbral ${etiqueta} debe ser un número entre 0 y 20.`;
      return null;
    }
    return n;
  };
  const ad = leer('AD', 'escalaAD', 'AD');
  const a = leer('A', 'escalaA', 'A');
  const b = leer('B', 'escalaB', 'B');
  if (ad == null || a == null || b == null) return;
  if (!(ad >= a && a >= b)) {
    errors['escalaAD'] = 'La escala debe cumplir AD mayor o igual que A, y A mayor o igual que B.';
  }
}

export function validarDatosGenerales(form: InstitucionData): ErroresDatosGenerales {
  const errors: ErroresDatosGenerales = {};

  const nombre = texto(form.nombre);
  if (!nombre) errors['nombre'] = 'Ingresa el nombre completo.';
  else largo(nombre, 'nombre', 'El nombre', 200, errors, 3);

  const siglas = texto(form.siglas);
  if (siglas) largo(siglas, 'siglas', 'Las siglas', 40, errors, 2);

  const ruc = texto(form.ruc);
  if (!ruc) errors['ruc'] = 'Ingresa el RUC.';
  else if (!/^\d{11}$/.test(ruc)) errors['ruc'] = 'El RUC debe tener 11 dígitos.';

  const modular = texto(form.codigoModular);
  if (modular && !/^\d{6,8}$/.test(modular)) {
    errors['codigoModular'] = 'El código modular debe tener de 6 a 8 dígitos.';
  }

  if (!TIPOS_GESTION.includes(form.tipoGestion as (typeof TIPOS_GESTION)[number])) {
    errors['tipoGestion'] = 'Selecciona un tipo de gestión válido.';
  }

  const ugel = texto(form.ugel);
  if (ugel) largo(ugel, 'ugel', 'La UGEL', 80, errors, 2);
  const dre = texto(form.dre);
  if (dre) largo(dre, 'dre', 'La DRE', 80, errors, 2);
  const resolucion = texto(form.resolucion);
  if (resolucion) largo(resolucion, 'resolucion', 'La resolución', 120, errors, 2);

  const direccion = texto(form.direccion);
  if (!direccion) errors['direccion'] = 'Ingresa la dirección.';
  else largo(direccion, 'direccion', 'La dirección', 200, errors, 5);

  validarLugar(texto(form.distrito), 'distrito', 'El distrito', errors);
  validarLugar(texto(form.provincia), 'provincia', 'La provincia', errors);
  validarLugar(texto(form.region), 'region', 'La región', errors);

  const postal = texto(form.codigoPostal);
  if (postal && !/^\d{4,10}$/.test(postal)) {
    errors['codigoPostal'] = 'El código postal debe ser numérico (de 4 a 10 dígitos).';
  }

  validarTelefono(texto(form.telefono), 'telefono', 'teléfono principal', true, errors);
  validarTelefono(texto(form.telefono2), 'telefono2', 'teléfono secundario', false, errors);

  const email = texto(form.email);
  if (!email) errors['email'] = 'Ingresa el correo institucional.';
  else {
    const emailErr = validarEmail(email);
    if (emailErr) errors['email'] = emailErr;
    else if (email.length > 120) errors['email'] = 'El correo no puede superar 120 caracteres.';
  }

  const web = texto(form.web);
  if (web) {
    if (web.length > 200) errors['web'] = 'La página web no puede superar 200 caracteres.';
    else if (!/^https?:\/\/\S+$/i.test(web)) {
      errors['web'] = 'La página web debe comenzar con http:// o https://.';
    }
  }

  const facebook = texto(form.facebook);
  if (facebook) {
    if (!largo(facebook, 'facebook', 'Facebook', 200, errors, 3)) {
      /* largo ya registró el error */
    } else if (!/^[\p{L}\d./:@_?=&+-]+$/u.test(facebook)) {
      errors['facebook'] = 'Facebook debe ser una página o un enlace, sin espacios.';
    }
  }

  const director = validarNombrePersona(texto(form.director), 'el nombre del director', false);
  if (director) errors['director'] = director;
  else if (texto(form.director).length > 120) errors['director'] = 'El director no puede superar 120 caracteres.';

  const subdirector = validarNombrePersona(texto(form.subdirector), 'el nombre del subdirector', false);
  if (subdirector) errors['subdirector'] = subdirector;
  else if (texto(form.subdirector).length > 120) {
    errors['subdirector'] = 'El subdirector no puede superar 120 caracteres.';
  }

  const administrador = validarNombrePersona(texto(form.administrador), 'el nombre del administrador', false);
  if (administrador) errors['administrador'] = administrador;
  else if (texto(form.administrador).length > 120) {
    errors['administrador'] = 'El administrador no puede superar 120 caracteres.';
  }

  const anio = texto(form.anio);
  if (!anio) errors['anio'] = 'Selecciona el año escolar.';
  else if (!ANIOS_ESCOLARES_DATOS_GENERALES.includes(anio as (typeof ANIOS_ESCOLARES_DATOS_GENERALES)[number])) {
    errors['anio'] = 'El año escolar seleccionado no es válido.';
  }

  if (!SISTEMAS_EVAL.includes(form.sistemaEval as (typeof SISTEMAS_EVAL)[number])) {
    errors['sistemaEval'] = 'Selecciona un sistema de evaluación válido.';
  }
  if (!TIPOS_PERIODO.includes(form.tipoPeriodo as (typeof TIPOS_PERIODO)[number])) {
    errors['tipoPeriodo'] = 'Selecciona una estructura de periodos válida.';
  }

  validarNota(form.notaMinima, errors);
  validarEscala(form, errors);
  return errors;
}

export function validarCampoDatosGenerales(form: InstitucionData, key: string): string | null {
  return validarDatosGenerales(form)[key] ?? null;
}

export function primerErrorDatosGenerales(errors: ErroresDatosGenerales): string | null {
  for (const key of CAMPOS) {
    if (errors[key]) return errors[key];
  }
  return null;
}
