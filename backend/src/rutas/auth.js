// [IA] inicio · ia/2026-12-11_absalom-e_autenticacion-jwt.md
import { Router } from 'express';
import { registrar, login, yo, logout } from '../controladores/auth.js';
import { autenticar } from '../middlewares/autenticar.js';

const router = Router();

// Rutas oficiales de Entrega 3
router.post('/auth/registro', registrar);
router.post('/auth/login', login);
router.get('/auth/yo', autenticar, yo);
router.post('/auth/logout', autenticar, logout);

// Alias compatibles del contrato anterior (Entrega 2) sin duplicar lógica
router.post('/usuarios', registrar);
router.post('/login', login);
router.get('/sesion', autenticar, yo);
router.post('/logout', autenticar, logout);

export default router;
// [IA] fin