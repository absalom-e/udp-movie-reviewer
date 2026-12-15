
// [IA] inicio · ia/2026-12-12_tilin67-67_integracion-auth-hito3.md

import { obtenerToken } from './auth.js';

const API_BASE = '/api';

// Comunicación común con el backend.
async function solicitar(ruta, metodo = 'GET', datos = undefined) {
  const headers = {
    Accept: 'application/json'
  };

  const token = obtenerToken();

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const opciones = {
    method: metodo,
    headers
  };

  if (datos !== undefined) {
    headers['Content-Type'] = 'application/json';
    opciones.body = JSON.stringify(datos);
  }

  try {
    const respuesta = await fetch(`${API_BASE}${ruta}`, opciones);

    let cuerpo = null;

    if (respuesta.status !== 204) {
      const texto = await respuesta.text();
      if (texto) cuerpo = JSON.parse(texto);
    }

    if (!respuesta.ok) {
      return {
        ok: false,
        status: respuesta.status,
        error: cuerpo?.error || `Error del servidor (${respuesta.status}).`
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

// Obtener reseñas, opcionalmente filtradas por película.
export async function obtenerResenas(peliculaId = null) {
  const consulta = peliculaId
    ? `?peliculaId=${encodeURIComponent(peliculaId)}`
    : '';

  return solicitar(`/resenas${consulta}`);
}

// Publicar una reseña usando la identidad del JWT.
export async function crearResena(datos) {
  return solicitar('/resenas', 'POST', {
    peliculaId: Number(datos.peliculaId),
    calificacion: Number(datos.calificacion),
    comentario: String(datos.comentario || '').trim()
  });
}

// Modificar una reseña propia o permitida por el backend.
export async function actualizarResena(id, cambios) {
  return solicitar(`/resenas/${id}`, 'PUT', {
    calificacion: Number(cambios.calificacion),
    comentario: String(cambios.comentario || '').trim()
  });
}

// Eliminar una reseña propia o permitida por el backend.
export async function eliminarResena(id) {
  return solicitar(`/resenas/${id}`, 'DELETE');
}

// [IA] fin
