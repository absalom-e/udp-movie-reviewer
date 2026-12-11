// [IA] inicio · ia/2026-12-11_absalom-e_listados-generos.md
import { Pelicula } from '../modelos/index.js';
import { normalizarGenero } from '../utils/validacion.js';

export async function listar(req, res) {
    const filas = await Pelicula.findAll({
        attributes: ['genero'],
        group: ['genero']
    });

    const vistos = new Map();
    for (const fila of filas) {
        const clave = normalizarGenero(fila.genero);
        if (clave && !vistos.has(clave)) {
            vistos.set(clave, String(fila.genero).trim().replace(/[.\s]+$/, ''));
        }
    }

    const data = [...vistos.values()].sort((a, b) => a.localeCompare(b, 'es'));
    return res.status(200).json({ data });
}
// [IA] fin