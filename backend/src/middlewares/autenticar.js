// [IA] inicio · ia/2026-12-11_absalom-e_autenticacion-jwt.md
import jwt from 'jsonwebtoken';
export function autenticar(req, res, next) {
    const [tipo, token] = (req.headers.authorization ?? '').split(' ');
    if (tipo !== 'Bearer' || !token) {
        return res.status(401).json({ error: 'Debes iniciar sesión.' });
    }
    try {
        const payload = jwt.verify(token, process.env.JWT_SECRETO, {
            algorithms: ['HS256']
        });
        if (!payload?.id || !payload?.rol) {
            return res.status(401).json({ error: 'Token inválido.' });
        }
        req.usuario = { id: payload.id, rol: payload.rol };
        next();
    } catch {
        res.status(401).json({ error: 'Tu sesión expiró. Inicia sesión nuevamente.' });
    }
}
// [IA] fin