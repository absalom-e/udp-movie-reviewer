// [IA] inicio · ia/2026-12-15_absalom-e_unificar-servicios.md
const API_MODO = import.meta.env?.VITE_API_MODO || 'http';
const API_URL = (import.meta.env?.VITE_API_URL || '/api').replace(/\/+$/, '');

export const TOKEN_KEY = 'cubes_auth_token';
export const USER_KEY = 'cubes_auth_user';

const CLAVES_MOCK_VIEJAS = [
  'peliculas',
  'resenas',
  'usuarios',
  'mocks_version',
  'usuarios_version',
  'usuario_activo',
  'forzar_error'
];

export function obtenerToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function guardarUsuario(usuario) {
  localStorage.setItem(USER_KEY, JSON.stringify(usuario));
}

export function guardarSesion(token, usuario) {
  localStorage.setItem(TOKEN_KEY, token);
  guardarUsuario(usuario);
  CLAVES_MOCK_VIEJAS.forEach((clave) => localStorage.removeItem(clave));
}

export function limpiarSesion() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
  CLAVES_MOCK_VIEJAS.forEach((clave) => localStorage.removeItem(clave));
}

export async function solicitar(ruta, { metodo = 'GET', datos = undefined, conToken = false } = {}) {
  if (API_MODO !== 'http') {
    return {
      ok: false,
      status: 500,
      error: 'Configura VITE_API_MODO=http para usar el backend.',
      errores: null,
      data: null,
      meta: null
    };
  }

  const headers = {
    Accept: 'application/json'
  };

  if (conToken) {
    const token = obtenerToken();
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }
  }

  const opciones = { method: metodo, headers };

  if (datos !== undefined) {
    headers['Content-Type'] = 'application/json';
    opciones.body = JSON.stringify(datos);
  }

  try {
    const respuesta = await fetch(`${API_URL}${ruta}`, opciones);

    let cuerpo = null;

    if (respuesta.status !== 204) {
      const texto = await respuesta.text();
      if (texto) {
        try {
          cuerpo = JSON.parse(texto);
        } catch {
          return {
            ok: false,
            status: respuesta.status,
            error: 'El servidor devolvió una respuesta no válida.',
            errores: null,
            data: null,
            meta: null
          };
        }
      }
    }

    if (!respuesta.ok) {
      if (respuesta.status === 401 && conToken) {
        limpiarSesion();
      }

      return {
        ok: false,
        status: respuesta.status,
        error: cuerpo?.error || `Error del servidor (${respuesta.status}).`,
        errores: cuerpo?.errores || null,
        data: null,
        meta: null
      };
    }

    return {
      ok: true,
      status: respuesta.status,
      data: cuerpo?.data ?? null,
      meta: cuerpo?.meta ?? null,
      error: null,
      errores: null
    };
  } catch {
    return {
      ok: false,
      status: 0,
      error: 'No se pudo conectar con el servidor.',
      errores: null,
      data: null,
      meta: null
    };
  }
}
// [IA] fin