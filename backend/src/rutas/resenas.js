// [IA] inicio · ia/2026-12-11_absalom-e_crud-resenas.md
import { Router } from 'express';
import {
    listar,
    obtenerPorId,
    crear,
    actualizar,
    eliminar
} from '../controladores/resenas.js';
import { autenticar } from '../middlewares/autenticar.js';
import { soloAutorOAdmin } from '../middlewares/permisos.js';

const router = Router();

router.get('/', listar);
router.get('/:id', obtenerPorId);
router.post('/', autenticar, crear);
router.put('/:id', autenticar, soloAutorOAdmin, actualizar);
router.delete('/:id', autenticar, soloAutorOAdmin, eliminar);

export default router;
// [IA] fin