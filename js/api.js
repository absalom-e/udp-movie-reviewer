// [IA] inicio · ia/2026-12-14_absalom-e_integracion-peliculas-generos.md
// [IA] inicio · ia/2026-12-15_absalom-e_unificar-servicios.md
import { solicitar } from './http.js';
import * as auth from './auth.js';
import * as resenas from './resenas.js';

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

export const {
  obtenerResenas,
  crearResena,
  actualizarResena,
  eliminarResena
} = resenas;

export const {
  obtenerToken,
  limpiarSesion,
  registrarUsuario,
  login,
  obtenerUsuario,
  verificarSesion,
  logout
} = auth;
// [IA] fin
// [IA] fin