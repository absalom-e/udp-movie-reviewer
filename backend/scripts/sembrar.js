// [IA] inicio · ia/2026-12-09_tilin67-67_modelos-siembra.md
import { readFile } from 'node:fs/promises';
import bcrypt from 'bcryptjs';

import db from '../src/db.js';
import {
    Usuario,
    Pelicula,
    Resena
} from '../src/modelos/index.js';

async function leerJSON(archivo) {
    const ruta = new URL(
        `../../mocks/${archivo}`,
        import.meta.url
    );

    const contenido = await readFile(ruta, 'utf8');

    return JSON.parse(contenido);
}

function normalizarFecha(fecha) {
    const [anio, mes, dia] = fecha.split('-');

    return `${anio}-${mes.padStart(2, '0')}-${dia.padStart(2, '0')}`;
}

async function sembrar() {
    try {
        const usuarios = await leerJSON('usuarios.json');
        const peliculas = await leerJSON('peliculas.json');
        const resenas = await leerJSON('resenas.json');

        await db.sync({ force: true });

        await db.transaction(async (transaction) => {
            // Sembrar usuarios con contraseñas protegidas.
            for (const usuario of usuarios) {
                const { clave, ...datos } = usuario;

                const claveHash = await bcrypt.hash(clave, 10);

                await Usuario.create({
                    ...datos,
                    correo: datos.correo.trim().toLowerCase(),
                    claveHash
                }, { transaction });
            }

            // Sembrar películas.
            await Pelicula.bulkCreate(peliculas, {
                validate: true,
                transaction
            });

            // Sembrar reseñas relacionadas con sus autores.
            for (const resena of resenas) {
                const { autor, fecha, ...datos } = resena;

                const usuario = usuarios.find(
                    u => u.nombre === autor
                );

                if (!usuario) {
                    throw new Error(
                        `Autor no encontrado: ${autor}`
                    );
                }

                await Resena.create({
                    ...datos,
                    autorId: usuario.id,
                    fecha: normalizarFecha(fecha)
                }, { transaction });
            }
        });

        console.log('Base de datos sembrada correctamente.');
        console.log(`Usuarios: ${await Usuario.count()}`);
        console.log(`Películas: ${await Pelicula.count()}`);
        console.log(`Reseñas: ${await Resena.count()}`);

    } catch (error) {
        console.error('Error durante la siembra:', error.message);
        process.exitCode = 1;
    } finally {
        await db.close();
    }
}

sembrar();
// [IA] fin