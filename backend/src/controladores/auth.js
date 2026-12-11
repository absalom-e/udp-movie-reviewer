// [IA] inicio · ia/2026-12-11_absalom-e_autenticacion-jwt.md
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { Usuario } from '../modelos/index.js';
const REGEX_CORREO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
function usuarioPublico(usuario) {
    return {
        id: usuario.id,
        nombre: usuario.nombre,
        correo: usuario.correo,
        rol: usuario.rol,
        reputacion: usuario.reputacion
    };
}
export async function registrar(req, res) {
    const { nombre, correo, clave } = req.body ?? {};
    const errores = {};
    const nombreLimpio = typeof nombre === 'string' ? nombre.trim() : '';
    const emailLimpio = typeof correo === 'string' ? correo.trim().toLowerCase() : '';
    if (!nombreLimpio) {
        errores.nombre = 'El nombre es obligatorio.';
    }
    if (!emailLimpio || !REGEX_CORREO.test(emailLimpio)) {
        errores.correo = 'Ingresa un correo válido.';
    }
    if (typeof clave !== 'string' || clave.length < 8) {
        errores.clave = 'La contraseña debe tener al menos 8 caracteres.';
    } else if (Buffer.byteLength(clave, 'utf8') > 72) {
        errores.clave = 'La contraseña no puede superar los 72 bytes.';
    }
    if (Object.keys(errores).length > 0) {
        return res.status(422).json({ error: 'Revisa los datos.', errores });
    }
    const existente = await Usuario.findOne({ where: { correo: emailLimpio } });
    if (existente) {
        return res.status(409).json({ error: 'Este correo ya tiene una cuenta registrada.' });
    }
    const claveHash = await bcrypt.hash(clave, 10);
    try {
        const nuevo = await Usuario.create({
            nombre: nombreLimpio,
            correo: emailLimpio,
            claveHash,
            rol: 'usuario',
            reputacion: 10
        });
        return res.status(201).json({ data: usuarioPublico(nuevo) });
    } catch (err) {
        if (err.name === 'SequelizeUniqueConstraintError') {
            return res.status(409).json({ error: 'Este correo ya tiene una cuenta registrada.' });
        }
        throw err;
    }
}
export async function login(req, res) {
    const { correo, clave } = req.body ?? {};
    const errores = {};
    const emailLimpio = typeof correo === 'string' ? correo.trim().toLowerCase() : '';
    if (!emailLimpio || !REGEX_CORREO.test(emailLimpio)) {
        errores.correo = 'Ingresa un correo válido.';
    }
    if (typeof clave !== 'string' || clave.length === 0) {
        errores.clave = 'La contraseña es obligatoria.';
    }
    if (Object.keys(errores).length > 0) {
        return res.status(422).json({ error: 'Revisa los datos.', errores });
    }
    const usuario = await Usuario.unscoped().findOne({ where: { correo: emailLimpio } });
    const coincide = usuario ? await bcrypt.compare(clave, usuario.claveHash) : false;
    if (!coincide) {
        return res.status(401).json({ error: 'Correo o clave incorrecta.' });
    }
    const token = jwt.sign(
        { id: usuario.id, rol: usuario.rol },
        process.env.JWT_SECRETO,
        { algorithm: 'HS256', expiresIn: process.env.JWT_EXPIRA || '2h' }
    );
    return res.status(200).json({
        data: {
            token,
            usuario: usuarioPublico(usuario)
        }
    });
}
export async function yo(req, res) {
    const usuario = await Usuario.findByPk(req.usuario.id);
    if (!usuario) {
        return res.status(401).json({ error: 'Sesión no válida.' });
    }
    return res.status(200).json({ data: usuarioPublico(usuario) });
}
export async function logout(req, res) {
    return res.status(204).send();
}
// [IA] fin