// [IA] inicio · ia/2026-12-11_absalom-e_crud-peliculas.md
import { Pelicula } from '../modelos/index.js';
import { parsearId, validarPelicula } from '../utils/validacion.js';

export async function listar(req, res) {
    const peliculas = await Pelicula.findAll({
        order: [['id', 'ASC']]
    });

    return res.status(200).json({ data: peliculas });
}

export async function obtenerPorId(req, res) {
    const id = parsearId(req.params.id);
    if (!id) {
        return res.status(400).json({ error: 'El ID de la película no es válido.' });
    }

    const pelicula = await Pelicula.findByPk(id);
    if (!pelicula) {
        return res.status(404).json({ error: 'Película no encontrada.' });
    }

    return res.status(200).json({ data: pelicula });
}

export async function crear(req, res) {
    const { errores, datosLimpios } = validarPelicula(req.body);
    if (errores) {
        return res.status(422).json({ error: 'Revisa los datos.', errores });
    }

    const pelicula = await Pelicula.create(datosLimpios);
    return res.status(201).json({ data: pelicula });
}

export async function actualizar(req, res) {
    const id = parsearId(req.params.id);
    if (!id) {
        return res.status(400).json({ error: 'El ID de la película no es válido.' });
    }

    const pelicula = await Pelicula.findByPk(id);
    if (!pelicula) {
        return res.status(404).json({ error: 'Película no encontrada.' });
    }

    const { errores, datosLimpios } = validarPelicula(req.body);
    if (errores) {
        return res.status(422).json({ error: 'Revisa los datos.', errores });
    }

    await pelicula.update(datosLimpios);
    return res.status(200).json({ data: pelicula });
}

export async function eliminar(req, res) {
    const id = parsearId(req.params.id);
    if (!id) {
        return res.status(400).json({ error: 'El ID de la película no es válido.' });
    }

    const pelicula = await Pelicula.findByPk(id);
    if (!pelicula) {
        return res.status(404).json({ error: 'Película no encontrada.' });
    }

    await pelicula.destroy();
    return res.status(204).send();
}
// [IA] fin