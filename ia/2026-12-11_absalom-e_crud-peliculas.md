# CRUD de películas y validaciones en servidor

- **Fecha:** 2026-12-11
- **Integrante:** Gabriel Echenique (@absalom-e)
- **Herramienta y modelo:** Antigravity (Gemini)
- **Archivos afectados:** `backend/src/utils/validacion.js` (nuevo), `backend/src/controladores/peliculas.js` (nuevo), `backend/src/rutas/peliculas.js` (nuevo), `backend/src/app.js` (modificado)

## Objetivo
Implementar el CRUD completo de `Pelicula` (`GET`, `POST`, `PUT`, `DELETE` bajo `/api/peliculas`), la validación de ID y campos en servidor (`400`, `422`), la protección administrativa en rutas de escritura (`autenticar` + `soloAdmin`) y los códigos HTTP esperados (`200`, `201`, `204`, `400`, `401`, `403`, `404`, `422`).

## Conversación (texto completo, sin editar)

### Prompt 1
Bien, ahora con el paso 2 terminado necesito que me ayudes a continuar con el paso 3. Me gustaria una guia para saber que deberia de hacer, que cosas añadir, y asi

### Respuesta 1
En este **Paso 3** vamos a implementar el **CRUD completo del recurso principal (`Pelicula`)** con sus validaciones en servidor, protección por rol (`administrador`) para crear/editar/borrar, y los códigos HTTP que exige la rúbrica (`200`, `201`, `204`, `400`, `401`, `403`, `404`, `422`).

---

### Qué se construye y por qué en ese orden
1. **`backend/src/utils/validacion.js`:** centraliza las funciones para validar un `:id` entero positivo (`400` si viene mal formado como `/peliculas/abc`) y todos los campos de una película (`422` con errores por campo), filtrando únicamente los campos permitidos (para que nadie pueda inyectar un `id` falso).
2. **`backend/src/controladores/peliculas.js`:** implementa las 5 acciones usando Sequelize (`findAll`, `findByPk`, `create`, `update`, `destroy`), devolviendo siempre `{ data }` o `{ error, errores }`.
3. **`backend/src/rutas/peliculas.js`:** conecta cada método HTTP y URL con sus middlewares en orden (`autenticar` → `soloAdmin` → controlador) para las rutas de escritura, dejando la lectura pública.
4. **`backend/src/app.js`:** monta el router en `/api/peliculas` (antes de `rutaNoEncontrada` y `manejarErrores`).

---

### Paso 3.1: Crear `backend/src/utils/validacion.js`

Crea el archivo `backend/src/utils/validacion.js`:

```javascript
// [IA] inicio · ia/2026-12-11_absalom-e_crud-peliculas.md
export function parsearId(valor) {
    if (!/^[1-9]\d*$/.test(String(valor ?? ''))) {
        return null;
    }
    return Number(valor);
}

export function validarPelicula(datos) {
    const body = datos ?? {};
    const errores = {};

    const titulo = typeof body.titulo === 'string' ? body.titulo.trim() : '';
    const director = typeof body.director === 'string' ? body.director.trim() : '';
    const genero = typeof body.genero === 'string' ? body.genero.trim() : '';
    const sinopsis = typeof body.sinopsis === 'string' ? body.sinopsis.trim() : '';
    const poster = typeof body.poster === 'string' ? body.poster.trim() : '';

    if (!titulo) {
        errores.titulo = 'El título es obligatorio.';
    }

    if (!director) {
        errores.director = 'El director es obligatorio.';
    }

    const anioInvalido =
        body.anio === '' ||
        body.anio === null ||
        body.anio === undefined ||
        typeof body.anio === 'boolean';
    const anio = Number(body.anio);

    if (anioInvalido || !Number.isInteger(anio) || anio < 1888) {
        errores.anio = 'El año debe ser un entero mayor o igual a 1888.';
    }

    if (!genero) {
        errores.genero = 'El género es obligatorio.';
    }

    const calificacionInvalida =
        body.calificacion === '' ||
        body.calificacion === null ||
        body.calificacion === undefined ||
        typeof body.calificacion === 'boolean';
    const calificacion = Number(body.calificacion);

    if (
        calificacionInvalida ||
        !Number.isFinite(calificacion) ||
        calificacion < 0 ||
        calificacion > 10
    ) {
        errores.calificacion = 'La calificación debe ser un número entre 0 y 10.';
    }

    if (!sinopsis) {
        errores.sinopsis = 'La sinopsis es obligatoria.';
    }

    if (!poster) {
        errores.poster = 'La URL del póster es obligatoria.';
    }

    if (Object.keys(errores).length > 0) {
        return { errores, datosLimpios: null };
    }

    return {
        errores: null,
        datosLimpios: {
            titulo,
            director,
            anio,
            genero,
            calificacion,
            sinopsis,
            poster
        }
    };
}
// [IA] fin
```

**Detalles importantes para explicar:**
* **`parsearId`:** usa la expresión regular `/^[1-9]\d*$/` para aceptar únicamente enteros positivos (`1`, `2`, `10`...). Si alguien pide `/api/peliculas/abc`, `/api/peliculas/0` o `/api/peliculas/-5`, devuelve `null` para responder `400` antes de consultar la base de datos.
* **Cuidado con `""`, `null` y `0` en JavaScript:** en JS, `Number("")` y `Number(null)` dan `0`. Si no comprobáramos `body.calificacion === '' || body.calificacion === null`, una calificación vacía pasaría como `0` válido. Y al revés, un `0` real (`calificacion: 0`) sí es válido porque `!0` sería falso, así que se valida explícitamente con `< 0 || > 10`.
* **`datosLimpios`:** solo extrae los 7 campos válidos de `Pelicula`, ignorando cualquier campo extra o `id` que envíe el cliente.

---

### Paso 3.2: Crear `backend/src/controladores/peliculas.js`

Crea el archivo `backend/src/controladores/peliculas.js`:

```javascript
// [IA] inicio · ia/2026-12-11_absalom-e_crud-peliculas.md
import { Pelicula } from '../modelos/index.js';
import { parsearId, validarPelicula } from '../utils/validacion.js';

export async function listar(req, res) {
    const peliculas = await Pelicula.findAll({
        order: [['id', 'ASC']]
    });

    return res.status(200).json({ data: peliculas });
}

export async function obtenerPorId(req, res) {
    const id = parsearId(req.params.id);
    if (!id) {
        return res.status(400).json({ error: 'El ID de la película no es válido.' });
    }

    const pelicula = await Pelicula.findByPk(id);
    if (!pelicula) {
        return res.status(404).json({ error: 'Película no encontrada.' });
    }

    return res.status(200).json({ data: pelicula });
}

export async function crear(req, res) {
    const { errores, datosLimpios } = validarPelicula(req.body);
    if (errores) {
        return res.status(422).json({ error: 'Revisa los datos.', errores });
    }

    const pelicula = await Pelicula.create(datosLimpios);
    return res.status(201).json({ data: pelicula });
}

export async function actualizar(req, res) {
    const id = parsearId(req.params.id);
    if (!id) {
        return res.status(400).json({ error: 'El ID de la película no es válido.' });
    }

    const pelicula = await Pelicula.findByPk(id);
    if (!pelicula) {
        return res.status(404).json({ error: 'Película no encontrada.' });
    }

    const { errores, datosLimpios } = validarPelicula(req.body);
    if (errores) {
        return res.status(422).json({ error: 'Revisa los datos.', errores });
    }

    await pelicula.update(datosLimpios);
    return res.status(200).json({ data: pelicula });
}

export async function eliminar(req, res) {
    const id = parsearId(req.params.id);
    if (!id) {
        return res.status(400).json({ error: 'El ID de la película no es válido.' });
    }

    const pelicula = await Pelicula.findByPk(id);
    if (!pelicula) {
        return res.status(404).json({ error: 'Película no encontrada.' });
    }

    await pelicula.destroy();
    return res.status(204).send();
}
// [IA] fin
```

**Por qué `eliminar` usa `res.status(204).send()`:** el código `204 No Content` de la pauta exige no enviar cuerpo JSON. Además, como el modelo `Pelicula` tiene `onDelete: 'CASCADE'` hacia `Resena`, si se borra una película se eliminan automáticamente sus reseñas asociadas sin dejar huérfanas.

---

### Paso 3.3: Crear `backend/src/rutas/peliculas.js`

Crea el archivo `backend/src/rutas/peliculas.js`:

```javascript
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

const router = Router();

router.get('/', listar);
router.get('/:id', obtenerPorId);
router.post('/', autenticar, soloAdmin, crear);
router.put('/:id', autenticar, soloAdmin, actualizar);
router.delete('/:id', autenticar, soloAdmin, eliminar);

export default router;
// [IA] fin
```

**Orden de los middlewares en `POST`, `PUT` y `DELETE`:** primero va `autenticar` (si no hay token válido corta con `401`) y recién después `soloAdmin` (si el usuario autenticado no es `'administrador'`, corta con `403`).

---

### Paso 3.4: Montar las rutas en `backend/src/app.js`

Edita `backend/src/app.js` para importar y montar `rutasPeliculas` en `/api/peliculas` conservando todas las marcas `[IA]` previas:

```javascript
// [IA] inicio · ia/2026-12-09_tilin67-67_hito1-backend.md
import express from 'express';
import cors from 'cors';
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
// [IA] fin
// [IA] inicio · ia/2026-12-11_absalom-e_autenticacion-jwt.md

app.use('/api', rutasAuth);
// [IA] fin
// [IA] inicio · ia/2026-12-11_absalom-e_crud-peliculas.md
app.use('/api/peliculas', rutasPeliculas);
// [IA] fin
// [IA] inicio · ia/2026-12-10_absalom-e_arquitectura-errores.md

app.use(rutaNoEncontrada);
app.use(manejarErrores);
// [IA] fin
// [IA] inicio · ia/2026-12-09_tilin67-67_hito1-backend.md

export default app;
// [IA] fin
```

---

### Paso 3.5: Cómo probar el CRUD de Películas

Con el servidor corriendo en Terminal 1 (`npm run dev`), puedes probar todo desde Terminal 2 (y en el Paso 4 pasaremos estas mismas pruebas a `backend/peticiones.http` para que queden permanentes):

1. **Lecturas públicas (`200`, `400`, `404`):**
   ```bash
   curl -i http://localhost:3000/api/peliculas
   curl -i http://localhost:3000/api/peliculas/1
   curl -i http://localhost:3000/api/peliculas/abc
   curl -i http://localhost:3000/api/peliculas/9999
   ```
   *(Esperado: `200`, `200`, `400`, `404`).*

2. **Seguridad al crear sin token (`401`) y con usuario normal (`403`):**
   ```bash
   curl -i -X POST http://localhost:3000/api/peliculas -H "Content-Type: application/json" -d '{}'

   TOKEN_USER=$(curl -s -X POST http://localhost:3000/api/auth/login -H "Content-Type: application/json" -d '{"correo":"U.Normal@gmail.com","clave":"12345678"}' | node -e "const d=JSON.parse(require('fs').readFileSync(0,'utf8')); console.log(d.data.token)")

   curl -i -X POST http://localhost:3000/api/peliculas \
     -H "Authorization: Bearer $TOKEN_USER" \
     -H "Content-Type: application/json" \
     -d '{"titulo":"Intento"}'
   ```
   *(Esperado: `401` sin token y `403` con usuario normal).*

3. **Login como admin y pruebas de validación (`422`), creación (`201`), edición (`200`) y borrado (`204`):**
   ```bash
   TOKEN_ADMIN=$(curl -s -X POST http://localhost:3000/api/auth/login -H "Content-Type: application/json" -d '{"correo":"Gabriel.Echenique@cubes.cl","clave":"admin1234"}' | node -e "const d=JSON.parse(require('fs').readFileSync(0,'utf8')); console.log(d.data.token)")

   # 1) Datos inválidos -> 422 con errores por campo
   curl -i -X POST http://localhost:3000/api/peliculas \
     -H "Authorization: Bearer $TOKEN_ADMIN" \
     -H "Content-Type: application/json" \
     -d '{"titulo":"","director":"","anio":1800,"genero":"","calificacion":15,"sinopsis":"","poster":""}'

   # 2) Crear película temporal de prueba -> 201 (anota el id devuelto, por ej. 11)
   curl -i -X POST http://localhost:3000/api/peliculas \
     -H "Authorization: Bearer $TOKEN_ADMIN" \
     -H "Content-Type: application/json" \
     -d '{"titulo":"Pelicula Prueba","director":"Director Prueba","anio":2024,"genero":"Drama","calificacion":7.5,"sinopsis":"Sinopsis de prueba.","poster":"https://ejemplo.com/poster.jpg"}'
   ```
   Luego reemplaza `11` por el ID que te devolvió la creación para probar `PUT` (`200`), `DELETE` (`204`) y confirmar `404` después de borrar (sin tocar las 10 películas originales):
   ```bash
   curl -i -X PUT http://localhost:3000/api/peliculas/11 \
     -H "Authorization: Bearer $TOKEN_ADMIN" \
     -H "Content-Type: application/json" \
     -d '{"titulo":"Pelicula Editada","director":"Director Prueba","anio":2025,"genero":"Ciencia Ficción","calificacion":8.2,"sinopsis":"Sinopsis editada.","poster":"https://ejemplo.com/poster.jpg"}'

   curl -i -X DELETE http://localhost:3000/api/peliculas/11 \
     -H "Authorization: Bearer $TOKEN_ADMIN"

   curl -i http://localhost:3000/api/peliculas/11
   ```

---

### Documentación IA de este bloque
Cuando confirmes que todas las pruebas pasan:
1. Guarda el prompt y esta respuesta completos y sin editar en `ia/2026-12-11_absalom-e_crud-peliculas.md` (con las respuestas reales observadas en `## Verificación`).
2. Agrega la fila y los archivos afectados (`backend/src/utils/validacion.js`, `backend/src/controladores/peliculas.js`, `backend/src/rutas/peliculas.js`, `backend/src/app.js`) en `ia/README.md`.
3. Haz commit con etiqueta `[IA]` y `git push -u origin HEAD`.

Cuando lo pruebes me avisas cómo te fue, y en el **Paso 4** armamos `backend/peticiones.http` y actualizamos el `README.md` para dejar cerrado el mínimo oficial del Hito 2!

## Qué se incorporó al proyecto
- `backend/src/utils/validacion.js`: funciones `parsearId` y `validarPelicula`.
- `backend/src/controladores/peliculas.js`: controladores `listar`, `obtenerPorId`, `crear`, `actualizar` y `eliminar` usando Sequelize.
- `backend/src/rutas/peliculas.js`: rutas de `/api/peliculas` con `autenticar` y `soloAdmin` en `POST`, `PUT` y `DELETE`.
- `backend/src/app.js`: montaje de `rutasPeliculas` en `/api/peliculas`.

## Verificación
Se hicieron pruebas y observaciones en REST Client para los codigos: 200, 201, 204, 400, 401, 403, 404 y 422. Asegurando el correcto funcionamiento del codigo.