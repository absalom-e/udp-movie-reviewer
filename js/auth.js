// [IA] inicio · ia/2026-12-12_tilin67-67_integracion-auth-hito3.md

const API_BASE = '/api';

const TOKEN_KEY = 'cubes_auth_token';
const USER_KEY = 'cubes_auth_user';

// Obtiene el token de autenticación almacenado.
export function obtenerToken() {
  return localStorage.getItem(TOKEN_KEY);
}

// Guarda los datos públicos del usuario.
function guardarUsuario(usuario) {
  localStorage.setItem(USER_KEY, JSON.stringify(usuario));
}

// Elimina la sesión local y cualquier sesión simulada anterior.
function limpiarSesion() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
  localStorage.removeItem('usuario_activo');
}

// Función común para comunicarse con el backend.
async function solicitar(ruta, opciones = {}, token = null) {
  const headers = {
    Accept: 'application/json',
    ...opciones.headers
  };

  if (opciones.body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  try {
    const respuesta = await fetch(`${API_BASE}${ruta}`, {
      ...opciones,
      headers
    });

    let cuerpo = null;

    // Las respuestas HTTP 204 no contienen cuerpo.
    if (respuesta.status !== 204) {
      const texto = await respuesta.text();

      if (texto) {
        try {
          cuerpo = JSON.parse(texto);
        } catch {
          return {
            ok: false,
            status: respuesta.status,
            error: 'El servidor devolvió una respuesta no válida.'
          };
        }
      }
    }

    if (!respuesta.ok) {
      return {
        ok: false,
        status: respuesta.status,
        error: cuerpo?.error || `Error del servidor (${respuesta.status}).`,
        errores: cuerpo?.errores || null
      };
    }

    return {
      ok: true,
      status: respuesta.status,
      data: cuerpo?.data ?? null
    };

  } catch {
    return {
      ok: false,
      status: 0,
      error: 'No se pudo conectar con el servidor.'
    };
  }
}

// Registra un usuario en la base de datos real.
export async function registrarUsuario({
  nombre = '',
  correo = '',
  clave = ''
} = {}) {
  return solicitar('/auth/registro', {
    method: 'POST',
    body: JSON.stringify({ nombre, correo, clave })
  });
}

// Inicia sesión y almacena el JWT recibido.
export async function login(correo, clave) {
  const resultado = await solicitar('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ correo, clave })
  });

  if (!resultado.ok) {
    return resultado;
  }

  const { token, usuario } = resultado.data || {};

  if (!token || !usuario) {
    return {
      ok: false,
      status: 502,
      error: 'La respuesta del servidor no contiene una sesión válida.'
    };
  }

  localStorage.setItem(TOKEN_KEY, token);
  guardarUsuario(usuario);

  // Evita mantener una sesión ficticia anterior.
  localStorage.removeItem('usuario_activo');

  return resultado;
}

// Devuelve el usuario guardado en la sesión local.
export function obtenerUsuario() {
  try {
    if (!obtenerToken()) {
      return null;
    }

    return JSON.parse(localStorage.getItem(USER_KEY) || 'null');
  } catch {
    return null;
  }
}

// Comprueba que el token siga siendo válido en el backend.
export async function verificarSesion() {
  const token = obtenerToken();

  if (!token) {
    limpiarSesion();

    return {
      ok: false,
      status: 401,
      error: 'No hay una sesión iniciada.'
    };
  }

  const resultado = await solicitar('/auth/yo', {
    method: 'GET'
  }, token);

  if (resultado.ok) {
    guardarUsuario(resultado.data);
  } else if (resultado.status === 401) {
    limpiarSesion();
  }

  return resultado;
}

// Cierra la sesión y elimina los datos guardados en el navegador.
export async function logout() {
  const token = obtenerToken();

  // Se elimina la sesión local incluso si falla la conexión.
  limpiarSesion();

  if (!token) {
    return {
      ok: true,
      status: 204,
      data: null
    };
  }

  return solicitar('/auth/logout', {
    method: 'POST'
  }, token);
}

// [IA] fin
