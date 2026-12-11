// [IA] inicio · ia/2026-12-09_tilin67-67_modelos-siembra.md
import { DataTypes } from 'sequelize';
import db from '../db.js';

const Usuario = db.define('Usuario', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    nombre: {
        type: DataTypes.STRING,
        allowNull: false,
        validate: {
            notEmpty: true
        }
    },
    correo: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true,
        validate: {
            isEmail: true
        }
    },
    claveHash: {
        type: DataTypes.STRING,
        allowNull: false
    },
    rol: {
        type: DataTypes.STRING,
        allowNull: false,
        defaultValue: 'usuario',
        validate: {
            isIn: [[
                'usuario',
                'administrador',
                'Evaluador',
                'Critico Senior',
                'Critico Junior'
            ]]
        }
    },
    reputacion: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 10,
        validate: {
            min: 0
        }
    }
}, {
    tableName: 'usuarios',
    timestamps: false,
    defaultScope: {
        attributes: {
            exclude: ['claveHash']
        }
    }
});

export default Usuario;
// [IA] fin