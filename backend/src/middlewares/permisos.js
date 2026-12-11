// [IA] inicio · ia/2026-12-11_absalom-e_autenticacion-jwt.md
export function soloAdmin(req, res, next) {
    if (!req.usuario || req.usuario.rol !== 'administrador') {
        return res.status(403).json({ error: 'No tienes permiso para realizar esta acción.' });
    }

    next();
}
// [IA] fin