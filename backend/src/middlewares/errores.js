// [IA] inicio · ia/2026-12-10_absalom-e_arquitectura-errores.md

export function rutaNoEncontrada(req, res) {
    res.status(404).json({ error: 'Ruta no encontrada.' });
}

export function manejarErrores(err, req, res, next) {
    if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
        return res.status(400).json({ error: 'El cuerpo de la petición no es un JSON válido.' });
    }

    console.error(err);
    res.status(500).json({ error: 'Ocurrió un error inesperado.' });
}
// [IA] fin