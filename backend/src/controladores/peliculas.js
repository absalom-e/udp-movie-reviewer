// [IA] inicio · ia/2026-12-11_absalom-e_listados-generos.md
import { Op } from 'sequelize';
// [IA] fin

// [IA] inicio · ia/2026-12-11_absalom-e_crud-peliculas.md
import { Pelicula } from '../modelos/index.js';
import { parsearId, validarPelicula } from '../utils/validacion.js';

// [IA] inicio · ia/2026-12-11_absalom-e_listados-generos.md
    
// [IA] inicio · ia/2026-12-12_tilin67-67_integracion-http.md
import { normalizarGenero } from '../utils/validacion.js';
// [IA] fin
// [IA] fin

// [IA] inicio · ia/2026-12-11_absalom-e_listados-generos.md
const ORDENES_PELICULAS = {
    '': [['id', 'ASC']],
    rating_desc: [['calificacion', 'DESC'], ['id', 'ASC']],
    rating_asc: [['calificacion', 'ASC'], ['id', 'ASC']],
    anio_desc: [['anio', 'DESC'], ['id', 'ASC']],
    az: [['titulo', 'ASC'], ['id', 'ASC']]
};
export async function listar(req, res) {
    const busqueda = typeof req.query.busqueda === 'string' ? req.query.busqueda.trim() : '';
    const genero = typeof req.query.genero === 'string' ? req.query.genero.trim() : '';
    const orden = typeof req.query.orden === 'string' ? req.query.orden.trim() : '';
    if (!Object.hasOwn(ORDENES_PELICULAS, orden)) {
        return res.status(400).json({ error: 'El parámetro orden no es válido.' });
    }
    let pagina = 1;
    if (req.query.pagina !== undefined && req.query.pagina !== '') {
        pagina = parsearId(req.query.pagina);
        if (!pagina) {
            return res.status(400).json({ error: 'El parámetro pagina debe ser un entero positivo.' });
        }
    }
    let limite = 12;
    if (req.query.limite !== undefined && req.query.limite !== '') {
        limite = parsearId(req.query.limite);
        if (!limite || limite > 50) {
            return res.status(400).json({ error: 'El parámetro limite debe ser un entero entre 1 y 50.' });
        }
    }
    const where = {};
    if (busqueda) {
        const patron = `%${busqueda}%`;
        where[Op.or] = [
            { titulo: { [Op.like]: patron } },
            { director: { [Op.like]: patron } }
        ];
    }
    if (genero) {
        const objetivo = normalizarGenero(genero);
        if (objetivo) {
            const filasGenero = await Pelicula.findAll({
                attributes: ['genero'],
                group: ['genero']
            });
            const coincidentes = filasGenero
                .map((fila) => fila.genero)
                .filter((g) => normalizarGenero(g) === objetivo);
            if (coincidentes.length === 0) {
                return res.status(200).json({
                    data: [],
                    meta: { pagina, limite, total: 0 }
                });
            }
            where.genero = { [Op.in]: coincidentes };
        }
    }
    const offset = (pagina - 1) * limite;
    const { count, rows } = await Pelicula.findAndCountAll({
        where,
        order: ORDENES_PELICULAS[orden],
        limit: limite,
        offset
    });
    return res.status(200).json({
        data: rows,
        meta: {
            pagina,
            limite,
            total: count
        }
    });
}
// [IA] fin
// [IA] inicio · ia/2026-12-11_absalom-e_crud-peliculas.md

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