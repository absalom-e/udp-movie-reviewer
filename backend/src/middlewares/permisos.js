// [IA] inicio · ia/2026-12-11_absalom-e_crud-resenas.md
import { Resena } from '../modelos/index.js';
import { parsearId } from '../utils/validacion.js';
// [IA] fin

// [IA] inicio · ia/2026-12-11_absalom-e_autenticacion-jwt.md
export function soloAdmin(req, res, next) {
    if (!req.usuario || req.usuario.rol !== 'administrador') {
        return res.status(403).json({ error: 'No tienes permiso para realizar esta acción.' });
    }

    next();
}
// [IA] fin

// [IA] inicio · ia/2026-12-11_absalom-e_crud-resenas.md
export async function soloAutorOAdmin(req, res, next) {
    const id = parsearId(req.params.id);
    if (!id) {
        return res.status(400).json({ error: 'El ID de la reseña no es válido.' });
    }
    const resena = await Resena.findByPk(id);
    if (!resena) {
        return res.status(404).json({ error: 'Reseña no encontrada.' });
    }
    if (resena.autorId !== req.usuario.id && req.usuario.rol !== 'administrador') {
        return res.status(403).json({ error: 'No tienes permiso para modificar esta reseña.' });
    }
    req.resena = resena;
    next();
}
// [IA] fin