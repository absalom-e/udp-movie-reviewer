// [IA] inicio · ia/2026-12-12_tilin67-67_integracion-auth-hito3.md
// [IA] inicio · ia/2026-12-15_absalom-e_unificar-servicios.md
import {
  USER_KEY,
  obtenerToken,
  guardarUsuario,
  guardarSesion,
  limpiarSesion,
  solicitar
} from './http.js';

export { obtenerToken, limpiarSesion };

export async function registrarUsuario({ nombre = '', correo = '', clave = '' } = {}) {
  return solicitar('/auth/registro', {
    metodo: 'POST',
    datos: { nombre, correo, clave }
  });
}

export async function login(correo, clave) {
  const resultado = await solicitar('/auth/login', {
    metodo: 'POST',
    datos: { correo, clave }
  });

  if (!resultado.ok) return resultado;

  const { token, usuario } = resultado.data || {};
  if (!token || !usuario) {
    return {
      ok: false,
      status: 502,
      error: 'La respuesta del servidor no contiene una sesión válida.',
      errores: null,
      data: null,
      meta: null
    };
  }

  guardarSesion(token, usuario);
  return resultado;
}

export function obtenerUsuario() {
  try {
    if (!obtenerToken()) return null;
    return JSON.parse(localStorage.getItem(USER_KEY) || 'null');
  } catch {
    return null;
  }
}

export async function verificarSesion() {
  if (!obtenerToken()) {
    limpiarSesion();
    return {
      ok: false,
      status: 401,
      error: 'No hay una sesión iniciada.',
      errores: null,
      data: null,
      meta: null
    };
  }

  const resultado = await solicitar('/auth/yo', { conToken: true });
  if (resultado.ok) {
    guardarUsuario(resultado.data);
  }
  return resultado;
}

export async function logout() {
  if (!obtenerToken()) {
    limpiarSesion();
    return { ok: true, status: 204, data: null, meta: null, error: null, errores: null };
  }

  try {
    return await solicitar('/auth/logout', { metodo: 'POST', conToken: true });
  } finally {
    limpiarSesion();
  }
}
// [IA] fin
// [IA] fin