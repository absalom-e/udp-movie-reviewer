// [IA] inicio · ia/2026-12-11_absalom-e_crud-resenas.md
import { Pelicula, Resena, Usuario } from '../modelos/index.js';
import { parsearId, validarResena } from '../utils/validacion.js';

const INCLUIR_AUTOR = {
    model: Usuario,
    as: 'usuario',
    attributes: ['id', 'nombre']
};

function serializarResena(resena) {
    return {
        id: resena.id,
        peliculaId: resena.peliculaId,
        autorId: resena.autorId,
        autor: resena.usuario?.nombre ?? 'Usuario',
        calificacion: resena.calificacion,
        comentario: resena.comentario,
        fecha: resena.fecha
    };
}

export async function listar(req, res) {
    const where = {};

    if (req.query.peliculaId !== undefined && req.query.peliculaId !== '') {
        const peliculaId = parsearId(req.query.peliculaId);
        if (!peliculaId) {
            return res.status(400).json({ error: 'El parámetro peliculaId debe ser un entero positivo.' });
        }
        where.peliculaId = peliculaId;
    }

    const resenas = await Resena.findAll({
        where,
        include: [INCLUIR_AUTOR],
        order: [['fecha', 'DESC'], ['id', 'DESC']]
    });

    return res.status(200).json({ data: resenas.map(serializarResena) });
}

export async function listarPorPelicula(req, res) {
    const peliculaId = parsearId(req.params.id);
    if (!peliculaId) {
        return res.status(400).json({ error: 'El ID de la película no es válido.' });
    }

    const pelicula = await Pelicula.findByPk(peliculaId);
    if (!pelicula) {
        return res.status(404).json({ error: 'Película no encontrada.' });
    }

    const resenas = await Resena.findAll({
        where: { peliculaId },
        include: [INCLUIR_AUTOR],
        order: [['fecha', 'DESC'], ['id', 'DESC']]
    });

    return res.status(200).json({ data: resenas.map(serializarResena) });
}

export async function obtenerPorId(req, res) {
    const id = parsearId(req.params.id);
    if (!id) {
        return res.status(400).json({ error: 'El ID de la reseña no es válido.' });
    }

    const resena = await Resena.findByPk(id, {
        include: [INCLUIR_AUTOR]
    });
    if (!resena) {
        return res.status(404).json({ error: 'Reseña no encontrada.' });
    }

    return res.status(200).json({ data: serializarResena(resena) });
}

export async function crear(req, res) {
    const { errores, datosLimpios } = validarResena(req.body, { exigirPeliculaId: true });
    if (errores) {
        return res.status(422).json({ error: 'Revisa los datos.', errores });
    }

    const pelicula = await Pelicula.findByPk(datosLimpios.peliculaId);
    if (!pelicula) {
        return res.status(404).json({ error: 'Película no encontrada.' });
    }

    const nueva = await Resena.create({
        peliculaId: datosLimpios.peliculaId,
        autorId: req.usuario.id,
        calificacion: datosLimpios.calificacion,
        comentario: datosLimpios.comentario,
        fecha: new Date().toISOString().slice(0, 10)
    });

    await nueva.reload({ include: [INCLUIR_AUTOR] });
    return res.status(201).json({ data: serializarResena(nueva) });
}

export async function actualizar(req, res) {
    const { errores, datosLimpios } = validarResena(req.body, { exigirPeliculaId: false });
    if (errores) {
        return res.status(422).json({ error: 'Revisa los datos.', errores });
    }

    await req.resena.update(datosLimpios);
    await req.resena.reload({ include: [INCLUIR_AUTOR] });

    return res.status(200).json({ data: serializarResena(req.resena) });
}

export async function eliminar(req, res) {
    await req.resena.destroy();
    return res.status(204).send();
}
// [IA] fin