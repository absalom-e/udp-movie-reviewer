// [IA] inicio · ia/2026-12-09_tilin67-67_modelos-siembra.md
import { DataTypes } from 'sequelize';
import db from '../db.js';

const Resena = db.define('Resena', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    peliculaId: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    autorId: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    calificacion: {
        type: DataTypes.FLOAT,
        allowNull: false,
        validate: {
            min: 0,
            max: 10
        }
    },
    comentario: {
        type: DataTypes.TEXT,
        allowNull: false,
        validate: {
            notEmpty: true
        }
    },
    fecha: {
        type: DataTypes.DATEONLY,
        allowNull: false,
        defaultValue: DataTypes.NOW
    }
}, {
    tableName: 'resenas',
    timestamps: false
});

export default Resena;
// [IA] fin