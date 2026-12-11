// [IA] inicio · ia/2026-12-09_tilin67-67_modelos-siembra.md
import { Sequelize } from 'sequelize';
import { fileURLToPath } from 'node:url';
import { mkdirSync } from 'node:fs';

const carpetaDatos = new URL('../datos/', import.meta.url);

mkdirSync(carpetaDatos, { recursive: true });

const db = new Sequelize({
    dialect: 'sqlite',
    storage: fileURLToPath(
        new URL('app.sqlite', carpetaDatos)
    ),
    logging: false
});

export default db;
// [IA] fin