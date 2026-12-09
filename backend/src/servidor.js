// [IA] inicio · ia/2026-12-09_tilin67-67_modelos-siembra.md
import app from './app.js';
import db from './db.js';

const puerto = Number(process.env.PUERTO);

try {
    await db.authenticate();

    console.log('Base de datos conectada correctamente.');

    app.listen(puerto, () => {
        console.log(
            `Servidor funcionando en http://localhost:${puerto}`
        );
    });

} catch (error) {
    console.error(
        'No se pudo conectar con la base de datos:',
        error.message
    );

    process.exitCode = 1;
}
// [IA] fin