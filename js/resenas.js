// [IA] inicio · ia/2026-12-12_tilin67-67_integracion-auth-hito3.md
// [IA] inicio · ia/2026-12-15_absalom-e_unificar-servicios.md
import { solicitar } from './http.js';

function numeroOValorVacio(valor) {
  return valor === '' || valor === null || valor === undefined ? '' : Number(valor);
}

export async function obtenerResenas(peliculaId = null) {
  const consulta = peliculaId ? `?peliculaId=${encodeURIComponent(peliculaId)}` : '';
  return solicitar(`/resenas${consulta}`);
}

export async function crearResena(datos) {
  return solicitar('/resenas', {
    metodo: 'POST',
    conToken: true,
    datos: {
      peliculaId: numeroOValorVacio(datos.peliculaId),
      calificacion: numeroOValorVacio(datos.calificacion),
      comentario: String(datos.comentario || '').trim()
    }
  });
}

export async function actualizarResena(id, cambios) {
  return solicitar(`/resenas/${id}`, {
    metodo: 'PUT',
    conToken: true,
    datos: {
      calificacion: numeroOValorVacio(cambios.calificacion),
      comentario: String(cambios.comentario || '').trim()
    }
  });
}

export async function eliminarResena(id) {
  return solicitar(`/resenas/${id}`, {
    metodo: 'DELETE',
    conToken: true
  });
}
// [IA] fin
// [IA] fin