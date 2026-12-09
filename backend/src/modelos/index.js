// [IA] inicio · ia/2026-12-09_tilin67-67_modelos-siembra.md
import Usuario from './Usuario.js';
import Pelicula from './Pelicula.js';
import Resena from './Resena.js';

Usuario.hasMany(Resena, {
    foreignKey: 'autorId',
    as: 'resenas',
    onDelete: 'RESTRICT'
});

Resena.belongsTo(Usuario, {
    foreignKey: 'autorId',
    as: 'usuario'
});

Pelicula.hasMany(Resena, {
    foreignKey: 'peliculaId',
    as: 'resenas',
    onDelete: 'CASCADE'
});

Resena.belongsTo(Pelicula, {
    foreignKey: 'peliculaId',
    as: 'pelicula'
});

export { Usuario, Pelicula, Resena };
// [IA] fin