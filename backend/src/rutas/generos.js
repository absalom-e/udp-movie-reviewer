// [IA] inicio · ia/2026-12-11_absalom-e_listados-generos.md
import { Router } from 'express';
import { listar } from '../controladores/generos.js';

const router = Router();

router.get('/', listar);

export default router;
// [IA] fin