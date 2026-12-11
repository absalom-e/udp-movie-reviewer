// [IA] inicio · ia/2026-12-11_absalom-e_crud-peliculas.md
export function parsearId(valor) {
    if (!/^[1-9]\d*$/.test(String(valor ?? ''))) {
        return null;
    }
    return Number(valor);
}

export function validarPelicula(datos) {
    const body = datos ?? {};
    const errores = {};

    const titulo = typeof body.titulo === 'string' ? body.titulo.trim() : '';
    const director = typeof body.director === 'string' ? body.director.trim() : '';
    const genero = typeof body.genero === 'string' ? body.genero.trim() : '';
    const sinopsis = typeof body.sinopsis === 'string' ? body.sinopsis.trim() : '';
    const poster = typeof body.poster === 'string' ? body.poster.trim() : '';

    if (!titulo) {
        errores.titulo = 'El título es obligatorio.';
    }

    if (!director) {
        errores.director = 'El director es obligatorio.';
    }

    const anioInvalido =
        body.anio === '' ||
        body.anio === null ||
        body.anio === undefined ||
        typeof body.anio === 'boolean';
    const anio = Number(body.anio);

    if (anioInvalido || !Number.isInteger(anio) || anio < 1888) {
        errores.anio = 'El año debe ser un entero mayor o igual a 1888.';
    }

    if (!genero) {
        errores.genero = 'El género es obligatorio.';
    }

    const calificacionInvalida =
        body.calificacion === '' ||
        body.calificacion === null ||
        body.calificacion === undefined ||
        typeof body.calificacion === 'boolean';
    const calificacion = Number(body.calificacion);

    if (
        calificacionInvalida ||
        !Number.isFinite(calificacion) ||
        calificacion < 0 ||
        calificacion > 10
    ) {
        errores.calificacion = 'La calificación debe ser un número entre 0 y 10.';
    }

    if (!sinopsis) {
        errores.sinopsis = 'La sinopsis es obligatoria.';
    }

    if (!poster) {
        errores.poster = 'La URL del póster es obligatoria.';
    }

    if (Object.keys(errores).length > 0) {
        return { errores, datosLimpios: null };
    }

    return {
        errores: null,
        datosLimpios: {
            titulo,
            director,
            anio,
            genero,
            calificacion,
            sinopsis,
            poster
        }
    };
}
// [IA] fin

// [IA] inicio · ia/2026-12-11_absalom-e_listados-generos.md
export function normalizarGenero(texto) {
    return String(texto ?? '')
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .trim()
        .replace(/[.\s]+$/, '');
}
// [IA] fin

// [IA] inicio · ia/2026-12-11_absalom-e_crud-resenas.md

export function validarResena(datos, { exigirPeliculaId = true } = {}) {
    const body = datos ?? {};
    const errores = {};

    let peliculaId = null;
    if (exigirPeliculaId) {
        peliculaId = parsearId(body.peliculaId);
        if (!peliculaId) {
            errores.peliculaId = 'La película es obligatoria y debe ser un ID válido.';
        }
    }

    const calificacionInvalida =
        body.calificacion === '' ||
        body.calificacion === null ||
        body.calificacion === undefined ||
        typeof body.calificacion === 'boolean';
    const calificacion = Number(body.calificacion);

    if (
        calificacionInvalida ||
        !Number.isFinite(calificacion) ||
        calificacion < 0 ||
        calificacion > 10
    ) {
        errores.calificacion = 'La calificación debe ser un número entre 0 y 10.';
    }

    const comentario = typeof body.comentario === 'string' ? body.comentario.trim() : '';
    if (!comentario) {
        errores.comentario = 'El comentario es obligatorio.';
    }

    if (Object.keys(errores).length > 0) {
        return { errores, datosLimpios: null };
    }

    const datosLimpios = { calificacion, comentario };
    if (exigirPeliculaId) {
        datosLimpios.peliculaId = peliculaId;
    }

    return { errores: null, datosLimpios };
}
// [IA] fin