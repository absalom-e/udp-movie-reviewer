// [IA] inicio · ia/2026-12-09_tilin67-67_modelos-siembra.md
import { DataTypes } from 'sequelize';
import db from '../db.js';

const Pelicula = db.define('Pelicula', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    titulo: {
        type: DataTypes.STRING,
        allowNull: false,
        validate: {
            notEmpty: true
        }
    },
    director: {
        type: DataTypes.STRING,
        allowNull: false,
        validate: {
            notEmpty: true
        }
    },
    anio: {
        type: DataTypes.INTEGER,
        allowNull: false,
        validate: {
            min: 1888
        }
    },
    genero: {
        type: DataTypes.STRING,
        allowNull: false,
        validate: {
            notEmpty: true
        }
    },
    calificacion: {
        type: DataTypes.FLOAT,
        allowNull: false,
        validate: {
            min: 0,
            max: 10
        }
    },
    sinopsis: {
        type: DataTypes.TEXT,
        allowNull: false
    },
    poster: {
        type: DataTypes.STRING,
        allowNull: false
    }
}, {
    tableName: 'peliculas',
    timestamps: false
});

export default Pelicula;
// [IA] fin