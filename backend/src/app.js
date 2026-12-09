// [IA] inicio · ia/2026-12-09_tilin67-67_hito1-backend.md
import express from 'express';
import cors from 'cors';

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

export default app;
// [IA] fin