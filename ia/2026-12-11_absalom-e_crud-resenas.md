# CRUD de reseñas, permisos de autoría y ruta anidada

- **Fecha:** 2026-12-11
- **Integrante:** Gabriel Echenique (@absalom-e)
- **Herramienta y modelo:** Antigravity (Gemini)
- **Archivos afectados:** `backend/src/utils/validacion.js` (modificado), `backend/src/middlewares/permisos.js` (modificado), `backend/src/controladores/resenas.js` (nuevo), `backend/src/rutas/resenas.js` (nuevo), `backend/src/rutas/peliculas.js` (modificado), `backend/src/app.js` (modificado), `backend/peticiones.http` (modificado)

## Objetivo
Implementar el CRUD completo de reseñas (`/api/resenas`), la validación de sus campos, el middleware de permisos por autoría o rol administrativo (`soloAutorOAdmin`), la ruta anidada `GET /api/peliculas/:id/resenas` usando `include` de `Usuario`, y sus pruebas en `backend/peticiones.http`.

## Conversación (texto completo, sin editar)

### Prompt 1
Bien, ahora quiero que aun refiriendose a la ampliacion del backend explicame que deberia de hacer con la parte 4B y como proseguir con la misma

### Respuesta 1
En esta **Parte 4B** vas a completar el segundo recurso obligatorio de la API (**Reseñas**), el permiso de autoría (`soloAutorOAdmin`) y la **ruta anidada** (`GET /api/peliculas/:id/resenas`). Con esto el backend queda 100% terminado.

---

### Qué vas a crear y qué vas a modificar
1. **Añadir** `validarResena` al final de `backend/src/utils/validacion.js` (sin tocar `parsearId`, `validarPelicula` ni `normalizarGenero`).
2. **Añadir** `soloAutorOAdmin` al final de `backend/src/middlewares/permisos.js` (sin tocar `soloAdmin`).
3. **Crear** `backend/src/controladores/resenas.js` (CRUD + `listarPorPelicula`, usando `include` de `Usuario` para traer `autor` sin hacer consultas dentro de ciclos).
4. **Crear** `backend/src/rutas/resenas.js` y **añadir** la ruta anidada en `backend/src/rutas/peliculas.js`.
5. **Montar** `/api/resenas` en `backend/src/app.js` y **añadir** las pruebas en `backend/peticiones.http`.

---

### Paso 4B.1: Añadir `validarResena` en `backend/src/utils/validacion.js`

No borres nada de lo que ya tienes en `backend/src/utils/validacion.js`; solo **añade al final** del archivo:

```javascript
// [IA] inicio · ia/2026-12-11_absalom-e_crud-resenas.md

export function validarResena(datos, { exigirPeliculaId = true } = {}) {
    const body = datos ?? {};
    const errores = {};

    let peliculaId = null;
    if (exigirPeliculaId) {
        peliculaId = parsearId(body.peliculaId);
        if (!peliculaId) {
            errores.peliculaId = 'La película es obligatoria y debe ser un ID válido.';
        }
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

    const comentario = typeof body.comentario === 'string' ? body.comentario.trim() : '';
    if (!comentario) {
        errores.comentario = 'El comentario es obligatorio.';
    }

    if (Object.keys(errores).length > 0) {
        return { errores, datosLimpios: null };
    }

    const datosLimpios = { calificacion, comentario };
    if (exigirPeliculaId) {
        datosLimpios.peliculaId = peliculaId;
    }

    return { errores: null, datosLimpios };
}
// [IA] fin
```
*(Usamos `{ exigirPeliculaId = true }` para exigir `peliculaId` al crear en `POST`, y pasarlo en `false` al editar en `PUT`, donde solo se modifican `calificacion` y `comentario`).*

---

### Paso 4B.2: Añadir `soloAutorOAdmin` en `backend/src/middlewares/permisos.js`

En `backend/src/middlewares/permisos.js`, **añade** los imports arriba y la función `soloAutorOAdmin` abajo (conservando `soloAdmin` intacto):

```javascript
// [IA] inicio · ia/2026-12-11_absalom-e_crud-resenas.md
import { Resena } from '../modelos/index.js';
import { parsearId } from '../utils/validacion.js';

// [IA] fin
// [IA] inicio · ia/2026-12-11_absalom-e_autenticacion-jwt.md
export function soloAdmin(req, res, next) {
    if (!req.usuario || req.usuario.rol !== 'administrador') {
        return res.status(403).json({ error: 'No tienes permiso para realizar esta acción.' });
    }

    next();
}
// [IA] fin
// [IA] inicio · ia/2026-12-11_absalom-e_crud-resenas.md

export async function soloAutorOAdmin(req, res, next) {
    const id = parsearId(req.params.id);
    if (!id) {
        return res.status(400).json({ error: 'El ID de la reseña no es válido.' });
    }

    const resena = await Resena.findByPk(id);
    if (!resena) {
        return res.status(404).json({ error: 'Reseña no encontrada.' });
    }

    if (resena.autorId !== req.usuario.id && req.usuario.rol !== 'administrador') {
        return res.status(403).json({ error: 'No tienes permiso para modificar esta reseña.' });
    }

    req.resena = resena;
    next();
}
// [IA] fin
```
*(Guardar la reseña encontrada en `req.resena` evita tener que buscarla dos veces después en el controlador).*

---

### Paso 4B.3: Crear `backend/src/controladores/resenas.js`

Crea el archivo `backend/src/controladores/resenas.js`:

```javascript
// [IA] inicio · ia/2026-12-11_absalom-e_crud-resenas.md
import { Pelicula, Resena, Usuario } from '../modelos/index.js';
import { parsearId, validarResena } from '../utils/validacion.js';

const INCLUIR_AUTOR = {
    model: Usuario,
    as: 'usuario',
    attributes: ['id', 'nombre']
};

function serializarResena(resena) {
    return {
        id: resena.id,
        peliculaId: resena.peliculaId,
        autorId: resena.autorId,
        autor: resena.usuario?.nombre ?? 'Usuario',
        calificacion: resena.calificacion,
        comentario: resena.comentario,
        fecha: resena.fecha
    };
}

export async function listar(req, res) {
    const where = {};

    if (req.query.peliculaId !== undefined && req.query.peliculaId !== '') {
        const peliculaId = parsearId(req.query.peliculaId);
        if (!peliculaId) {
            return res.status(400).json({ error: 'El parámetro peliculaId debe ser un entero positivo.' });
        }
        where.peliculaId = peliculaId;
    }

    const resenas = await Resena.findAll({
        where,
        include: [INCLUIR_AUTOR],
        order: [['fecha', 'DESC'], ['id', 'DESC']]
    });

    return res.status(200).json({ data: resenas.map(serializarResena) });
}

export async function listarPorPelicula(req, res) {
    const peliculaId = parsearId(req.params.id);
    if (!peliculaId) {
        return res.status(400).json({ error: 'El ID de la película no es válido.' });
    }

    const pelicula = await Pelicula.findByPk(peliculaId);
    if (!pelicula) {
        return res.status(404).json({ error: 'Película no encontrada.' });
    }

    const resenas = await Resena.findAll({
        where: { peliculaId },
        include: [INCLUIR_AUTOR],
        order: [['fecha', 'DESC'], ['id', 'DESC']]
    });

    return res.status(200).json({ data: resenas.map(serializarResena) });
}

export async function obtenerPorId(req, res) {
    const id = parsearId(req.params.id);
    if (!id) {
        return res.status(400).json({ error: 'El ID de la reseña no es válido.' });
    }

    const resena = await Resena.findByPk(id, {
        include: [INCLUIR_AUTOR]
    });
    if (!resena) {
        return res.status(404).json({ error: 'Reseña no encontrada.' });
    }

    return res.status(200).json({ data: serializarResena(resena) });
}

export async function crear(req, res) {
    const { errores, datosLimpios } = validarResena(req.body, { exigirPeliculaId: true });
    if (errores) {
        return res.status(422).json({ error: 'Revisa los datos.', errores });
    }

    const pelicula = await Pelicula.findByPk(datosLimpios.peliculaId);
    if (!pelicula) {
        return res.status(404).json({ error: 'Película no encontrada.' });
    }

    const nueva = await Resena.create({
        peliculaId: datosLimpios.peliculaId,
        autorId: req.usuario.id,
        calificacion: datosLimpios.calificacion,
        comentario: datosLimpios.comentario,
        fecha: new Date().toISOString().slice(0, 10)
    });

    await nueva.reload({ include: [INCLUIR_AUTOR] });
    return res.status(201).json({ data: serializarResena(nueva) });
}

export async function actualizar(req, res) {
    const { errores, datosLimpios } = validarResena(req.body, { exigirPeliculaId: false });
    if (errores) {
        return res.status(422).json({ error: 'Revisa los datos.', errores });
    }

    await req.resena.update(datosLimpios);
    await req.resena.reload({ include: [INCLUIR_AUTOR] });

    return res.status(200).json({ data: serializarResena(req.resena) });
}

export async function eliminar(req, res) {
    await req.resena.destroy();
    return res.status(204).send();
}
// [IA] fin
```

**Puntos clave:**
* **`INCLUIR_AUTOR` con `as: 'usuario'`:** coincide con la relación definida por Moisés en `modelos/index.js` y trae solo `['id', 'nombre']` en una única consulta SQL (sin exponer `correo` ni `claveHash`).
* **`autorId: req.usuario.id`:** el autor se toma siempre del JWT verificado, ignorando si el cliente manda un `autor` o `autorId` falso en el JSON.

---

### Paso 4B.4: Crear `backend/src/rutas/resenas.js`, actualizar `peliculas.js` y montar en `app.js`

1. **Crea `backend/src/rutas/resenas.js`:**
```javascript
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
```

2. **Añade la ruta anidada en `backend/src/rutas/peliculas.js`:**
   * En los imports (conservando los de películas):
     ```javascript
     // [IA] inicio · ia/2026-12-11_absalom-e_crud-resenas.md
     import { listarPorPelicula } from '../controladores/resenas.js';
     // [IA] fin
     ```
   * Debajo de `router.get('/:id', obtenerPorId);`:
     ```javascript
     // [IA] inicio · ia/2026-12-11_absalom-e_crud-resenas.md
     router.get('/:id/resenas', listarPorPelicula);
     // [IA] fin
     ```

3. **Monta `rutasResenas` en `backend/src/app.js`:**
   * En los imports:
     ```javascript
     // [IA] inicio · ia/2026-12-11_absalom-e_crud-resenas.md
     import rutasResenas from './rutas/resenas.js';
     // [IA] fin
     ```
   * Debajo de `app.use('/api/generos', rutasGeneros);` (antes de `rutaNoEncontrada`):
     ```javascript
     // [IA] inicio · ia/2026-12-11_absalom-e_crud-resenas.md
     app.use('/api/resenas', rutasResenas);
     // [IA] fin
     ```

---

### Paso 4B.5: Añadir las pruebas a `backend/peticiones.http`

Agrega este bloque al final de `backend/peticiones.http` y ejecútalo en orden con **`Send Request`** (asegurándote primero de haber corrido `loginAdmin` y `loginNormal` de arriba):

```http
# ==========================================================
# 5. RESEÑAS (CRUD, PERMISOS DE AUTORÍA Y RUTA ANIDADA)
# ==========================================================

### Listar todas las reseñas (esperado: 200, con campo "autor")
GET {{api}}/resenas

### Filtrar reseñas por peliculaId (esperado: 200)
GET {{api}}/resenas?peliculaId=1

### Ruta anidada: reseñas de una película existente (esperado: 200)
GET {{api}}/peliculas/1/resenas

### Ruta anidada: película inexistente (esperado: 404)
GET {{api}}/peliculas/9999/resenas

### Login de segundo usuario (Anton Ego) para probar 403 en reseña ajena (esperado: 200)
# @name loginOtroUsuario
POST {{api}}/auth/login
Content-Type: application/json

{
  "correo": "A.Ego@LaCritique.fr",
  "clave": "12345678"
}

### Crear reseña sin token (esperado: 401)
POST {{api}}/resenas
Content-Type: application/json

{
  "peliculaId": 1,
  "calificacion": 8,
  "comentario": "Sin sesión"
}

### Crear reseña con datos inválidos (esperado: 422)
POST {{api}}/resenas
Authorization: Bearer {{loginNormal.response.body.data.token}}
Content-Type: application/json

{
  "peliculaId": 1,
  "calificacion": 15,
  "comentario": ""
}

### Crear reseña en película inexistente (esperado: 404)
POST {{api}}/resenas
Authorization: Bearer {{loginNormal.response.body.data.token}}
Content-Type: application/json

{
  "peliculaId": 9999,
  "calificacion": 8,
  "comentario": "No existe la película"
}

### Crear reseña válida como Usuario Normal; ignora autor falso del body (esperado: 201)
# @name crearResena
POST {{api}}/resenas
Authorization: Bearer {{loginNormal.response.body.data.token}}
Content-Type: application/json

{
  "peliculaId": 1,
  "autor": "Anton Ego",
  "calificacion": 8.5,
  "comentario": "Reseña de prueba creada por Usuario Normal."
}

### Intentar editar reseña ajena con Anton Ego (esperado: 403)
PUT {{api}}/resenas/{{crearResena.response.body.data.id}}
Authorization: Bearer {{loginOtroUsuario.response.body.data.token}}
Content-Type: application/json

{
  "calificacion": 1,
  "comentario": "Intento de edición ajena"
}

### Editar la reseña con su propio autor (esperado: 200)
PUT {{api}}/resenas/{{crearResena.response.body.data.id}}
Authorization: Bearer {{loginNormal.response.body.data.token}}
Content-Type: application/json

{
  "calificacion": 9.2,
  "comentario": "Reseña editada por su autor."
}

### Intentar borrar reseña ajena con Anton Ego (esperado: 403)
DELETE {{api}}/resenas/{{crearResena.response.body.data.id}}
Authorization: Bearer {{loginOtroUsuario.response.body.data.token}}

### Borrar la reseña con su autor o con admin (esperado: 204 sin cuerpo)
DELETE {{api}}/resenas/{{crearResena.response.body.data.id}}
Authorization: Bearer {{loginNormal.response.body.data.token}}

### Verificar que la reseña eliminada ya no existe (esperado: 404)
GET {{api}}/resenas/{{crearResena.response.body.data.id}}
```

---

### Documentación IA de este bloque
Cuando confirmes que todas las pruebas pasan:
1. Guarda el prompt y esta respuesta completos en `ia/2026-12-11_absalom-e_crud-resenas.md` con los resultados reales en `## Verificación`.
2. Agrega la fila y los archivos afectados en `ia/README.md`.
3. Haz commit con `[IA]` y `git push -u origin HEAD`.

Cuando pruebes todo esto me cuentas cómo te fue, y si ya está todo andando pasamos a cerrar el **`README.md`** de una sola vez!

## Qué se incorporó al proyecto
- `backend/src/utils/validacion.js`: función `validarResena`.
- `backend/src/middlewares/permisos.js`: middleware `soloAutorOAdmin` (`400`, `404`, `403`).
- `backend/src/controladores/resenas.js`: CRUD de reseñas y `listarPorPelicula` usando `include` de `Usuario`.
- `backend/src/rutas/resenas.js`: rutas `/api/resenas`.
- `backend/src/rutas/peliculas.js`: ruta anidada `GET /api/peliculas/:id/resenas`.
- `backend/src/app.js`: montaje de `rutasResenas` en `/api/resenas`.
- `backend/peticiones.http`: pruebas completas de reseñas y permisos de autoría.

## Verificación
[Anotar aquí los resultados reales observados al probar los endpoints de `/api/resenas` y `/api/peliculas/:id/resenas` en REST Client].