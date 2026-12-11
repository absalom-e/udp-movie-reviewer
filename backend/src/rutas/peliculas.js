// [IA] inicio · ia/2026-12-11_absalom-e_crud-peliculas.md
import { Router } from 'express';
import {
    listar,
    obtenerPorId,
    crear,
    actualizar,
    eliminar
} from '../controladores/peliculas.js';
import { autenticar } from '../middlewares/autenticar.js';
import { soloAdmin } from '../middlewares/permisos.js';

// [IA] inicio · ia/2026-12-11_absalom-e_crud-resenas.md
import { listarPorPelicula } from '../controladores/resenas.js';
// [IA] fin

const router = Router();

router.get('/', listar);
router.get('/:id', obtenerPorId);

// [IA] inicio · ia/2026-12-11_absalom-e_crud-resenas.md
router.get('/:id/resenas', listarPorPelicula);
// [IA] fin

router.post('/', autenticar, soloAdmin, crear);
router.put('/:id', autenticar, soloAdmin, actualizar);
router.delete('/:id', autenticar, soloAdmin, eliminar);

export default router;
// [IA] fin