// [IA] inicio · ia/2026-12-14_absalom-e_integracion-peliculas-generos.md
import * as auth from './auth.js';
import * as resenas from './resenas.js';

const API_MODO = import.meta.env?.VITE_API_MODO || 'http';
const API_URL = (import.meta.env?.VITE_API_URL || '/api').replace(/\/+$/, '');

async function solicitar(ruta) {
  if (API_MODO !== 'http') {
    return {
      ok: false,
      status: 500,
      error: 'Configura VITE_API_MODO=http para usar el backend.'
    };
  }

  try {
    const respuesta = await fetch(`${API_URL}${ruta}`, {
      headers: { Accept: 'application/json' }
    });

    let cuerpo = null;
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
      data: cuerpo?.data ?? null,
      meta: cuerpo?.meta ?? null
    };
  } catch {
    return {
      ok: false,
      status: 0,
      error: 'No se pudo conectar con el servidor.'
    };
  }
}

// ---------- Películas y géneros ----------
export async function obtenerPeliculas({
  busqueda = '',
  genero = '',
  orden = '',
  pagina = 1,
  limite = 12
} = {}) {
  const params = new URLSearchParams();

  if (String(busqueda).trim() !== '') params.set('busqueda', String(busqueda).trim());
  if (String(genero).trim() !== '') params.set('genero', String(genero).trim());
  if (String(orden).trim() !== '') params.set('orden', String(orden).trim());
  if (pagina) params.set('pagina', String(pagina));
  if (limite) params.set('limite', String(limite));

  const query = params.toString();
  return solicitar(`/peliculas${query ? `?${query}` : ''}`);
}

export async function obtenerPelicula(id) {
  return solicitar(`/peliculas/${encodeURIComponent(id)}`);
}

export async function obtenerGeneros() {
  return solicitar('/generos');
}

// Re-exportaciones para conservar compatibilidad sin duplicar lógica
export const {
  obtenerResenas,
  crearResena,
  actualizarResena,
  eliminarResena
} = resenas;

export const {
  registrarUsuario,
  login,
  obtenerUsuario,
  verificarSesion,
  logout
} = auth;
// [IA] fin