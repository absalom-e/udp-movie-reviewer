// [IA] inicio · ia/2026-12-09_tilin67-67_hito1-backend.md
import express from 'express';
import cors from 'cors';
// [IA] fin

// [IA] inicio · ia/2026-12-11_absalom-e_listados-generos.md
import rutasGeneros from './rutas/generos.js';
// [IA] fin

// [IA] inicio · ia/2026-12-11_absalom-e_crud-resenas.md
import rutasResenas from './rutas/resenas.js';
// [IA] fin

// [IA] inicio · ia/2026-12-10_absalom-e_arquitectura-errores.md
import { rutaNoEncontrada, manejarErrores } from './middlewares/errores.js';
// [IA] fin

// [IA] inicio · ia/2026-12-11_absalom-e_autenticacion-jwt.md
import rutasAuth from './rutas/auth.js';
// [IA] fin

// [IA] inicio · ia/2026-12-11_absalom-e_crud-peliculas.md
import rutasPeliculas from './rutas/peliculas.js';
// [IA] fin

// [IA] inicio · ia/2026-12-09_tilin67-67_hito1-backend.md
const app = express();

app.use(cors({
    origin: process.env.ORIGEN_FRONTEND
}));

app.use(express.json());

app.get('/api/estado', (req, res) => {
    res.status(200).json({
        data: {
            mensaje: 'Backend de Cubes funcionando'
        }
    });
});
// [IA] fin

// [IA] inicio · ia/2026-12-11_absalom-e_autenticacion-jwt.md
app.use('/api', rutasAuth);
// [IA] fin

// [IA] inicio · ia/2026-12-11_absalom-e_crud-peliculas.md
app.use('/api/peliculas', rutasPeliculas);
// [IA] fin

// [IA] inicio · ia/2026-12-11_absalom-e_listados-generos.md
app.use('/api/generos', rutasGeneros);
// [IA] fin

// [IA] inicio · ia/2026-12-11_absalom-e_crud-resenas.md
app.use('/api/resenas', rutasResenas);
// [IA] fin

// [IA] inicio · ia/2026-12-10_absalom-e_arquitectura-errores.md
app.use(rutaNoEncontrada);
app.use(manejarErrores);
// [IA] fin

// [IA] inicio · ia/2026-12-09_tilin67-67_hito1-backend.md
export default app;
// [IA] fin