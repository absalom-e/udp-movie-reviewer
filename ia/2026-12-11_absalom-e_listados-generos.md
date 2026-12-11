# Listados reales de películas (búsqueda, filtro, orden, paginación) y géneros

- **Fecha:** 2026-12-11
- **Integrante:** Gabriel Echenique (@absalom-e)
- **Herramienta y modelo:** Antigravity (Gemini)
- **Archivos afectados:** `backend/src/utils/validacion.js` (modificado), `backend/src/controladores/peliculas.js` (modificado), `backend/src/controladores/generos.js` (nuevo), `backend/src/rutas/generos.js` (nuevo), `backend/src/app.js` (modificado), `backend/peticiones.http` (modificado)

## Objetivo
Implementar búsqueda (`busqueda`), filtro por género normalizado (`genero`), orden (`orden`) y paginación en servidor (`pagina`, `limite` y `meta`) en `GET /api/peliculas` usando Sequelize, junto con el endpoint `GET /api/generos` y sus casos de prueba en `backend/peticiones.http`.

## Conversación (texto completo, sin editar)

### Prompt 1
bien, es momento de avanzar con el paso 4. Que es la ampliacion del backend, explicame que deberia de hacer y como debo de proseguir

### Respuesta 1
La ampliación del backend para dejar lista la API completa de la Entrega 3 se divide en **dos partes**:
* **Parte 4A (esta guía):** listados reales en el servidor para películas (`busqueda`, `genero`, `orden`, `pagina`, `limite` + `meta`) y el endpoint `GET /api/generos`.
* **Parte 4B (la siguiente):** CRUD completo de **Reseñas** (`/api/resenas`), permisos de autoría (`soloAutorOAdmin`) y la ruta anidada `GET /api/peliculas/:id/resenas`.

Hacerlo en estas dos partes te permite probar cada una por separado y mantener los registros de `ia/` limpios y fáciles de explicar.

---

### Qué hace la Parte 4A y por qué se hace así
* **Paginación, búsqueda, filtro y orden en el servidor (criterio A4, 5 pts):** en vez de descargar todas las películas y filtrar en JavaScript, usamos Sequelize (`findAndCountAll` con `where`, `Op`, `order`, `limit`, `offset`) para devolver únicamente la página solicitada y un objeto `meta: { pagina, limite, total }` (donde `total` cuenta todos los resultados que cumplen los filtros antes de paginar).
* **Desempate estable:** si dos películas empatan en calificación o año al paginar, agregamos `['id', 'ASC']` como segundo criterio de orden para que ninguna película se repita ni se salte entre páginas.
* **Normalización de géneros (`GET /api/generos` y `?genero=`):** en `mocks/peliculas.json` hay géneros con tildes y punto final (ej. `"Ciencia Ficción."`, `"Acción"`). Para que filtrar por `?genero=Ciencia Ficción` o `?genero=accion` funcione igual que en el frontend sin tocar el modelo de Moisés, consultamos solo los valores distintos de `genero` en SQLite, los comparamos con `normalizarGenero` y pasamos los que coinciden con `Op.in` a `findAndCountAll`.
* **Parámetros inválidos (`400`):** si alguien manda `?pagina=0`, `?limite=abc` o `?orden=inventado`, respondemos `400 Bad Request`.

---

### Paso 4A.1: Agregar `normalizarGenero` a `backend/src/utils/validacion.js`

Conserva lo que ya tienes en `backend/src/utils/validacion.js` y agrega `normalizarGenero` al final (conservando tus marcas anteriores y marcando solo lo nuevo):

```javascript
// [IA] inicio · ia/2026-12-11_absalom-e_crud-peliculas.md
// ... (tu código anterior de parsearId y validarPelicula se mantiene igual) ...
// [IA] fin
// [IA] inicio · ia/2026-12-11_absalom-e_listados-generos.md

export function normalizarGenero(texto) {
    return String(texto ?? '')
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .trim()
        .replace(/[.\s]+$/, '');
}
// [IA] fin
```

**Qué hace `normalizarGenero`:** descompone tildes (`NFD`) y las borra con la expresión regular, pasa a minúsculas, recorta espacios y quita puntos finales (igual que en `js/api.js` de la Entrega 2).

---

### Paso 4A.2: Actualizar `listar` en `backend/src/controladores/peliculas.js`

Modifica `backend/src/controladores/peliculas.js` reemplazando únicamente la función `listar` y agregando los imports necesarios (conserva intactas `obtenerPorId`, `crear`, `actualizar` y `eliminar` bajo su marca anterior):

```javascript
// [IA] inicio · ia/2026-12-11_absalom-e_listados-generos.md
import { Op } from 'sequelize';
// [IA] fin
// [IA] inicio · ia/2026-12-11_absalom-e_crud-peliculas.md
import { Pelicula } from '../modelos/index.js';
import {
    parsearId,
    validarPelicula,
// [IA] fin
// [IA] inicio · ia/2026-12-11_absalom-e_listados-generos.md
    normalizarGenero
// [IA] fin
// [IA] inicio · ia/2026-12-11_absalom-e_crud-peliculas.md
} from '../utils/validacion.js';
// [IA] fin
// [IA] inicio · ia/2026-12-11_absalom-e_listados-generos.md

const ORDENES_PELICULAS = {
    '': [['id', 'ASC']],
    rating_desc: [['calificacion', 'DESC'], ['id', 'ASC']],
    rating_asc: [['calificacion', 'ASC'], ['id', 'ASC']],
    anio_desc: [['anio', 'DESC'], ['id', 'ASC']],
    az: [['titulo', 'ASC'], ['id', 'ASC']]
};

export async function listar(req, res) {
    const busqueda = typeof req.query.busqueda === 'string' ? req.query.busqueda.trim() : '';
    const genero = typeof req.query.genero === 'string' ? req.query.genero.trim() : '';
    const orden = typeof req.query.orden === 'string' ? req.query.orden.trim() : '';

    if (!Object.hasOwn(ORDENES_PELICULAS, orden)) {
        return res.status(400).json({ error: 'El parámetro orden no es válido.' });
    }

    let pagina = 1;
    if (req.query.pagina !== undefined && req.query.pagina !== '') {
        pagina = parsearId(req.query.pagina);
        if (!pagina) {
            return res.status(400).json({ error: 'El parámetro pagina debe ser un entero positivo.' });
        }
    }

    let limite = 12;
    if (req.query.limite !== undefined && req.query.limite !== '') {
        limite = parsearId(req.query.limite);
        if (!limite || limite > 50) {
            return res.status(400).json({ error: 'El parámetro limite debe ser un entero entre 1 y 50.' });
        }
    }

    const where = {};

    if (busqueda) {
        const patron = `%${busqueda}%`;
        where[Op.or] = [
            { titulo: { [Op.like]: patron } },
            { director: { [Op.like]: patron } }
        ];
    }

    if (genero) {
        const objetivo = normalizarGenero(genero);
        if (objetivo) {
            const filasGenero = await Pelicula.findAll({
                attributes: ['genero'],
                group: ['genero']
            });

            const coincidentes = filasGenero
                .map((fila) => fila.genero)
                .filter((g) => normalizarGenero(g) === objetivo);

            if (coincidentes.length === 0) {
                return res.status(200).json({
                    data: [],
                    meta: { pagina, limite, total: 0 }
                });
            }

            where.genero = { [Op.in]: coincidentes };
        }
    }

    const offset = (pagina - 1) * limite;
    const { count, rows } = await Pelicula.findAndCountAll({
        where,
        order: ORDENES_PELICULAS[orden],
        limit: limite,
        offset
    });

    return res.status(200).json({
        data: rows,
        meta: {
            pagina,
            limite,
            total: count
        }
    });
}
// [IA] fin
// [IA] inicio · ia/2026-12-11_absalom-e_crud-peliculas.md

// ... (aquí siguen obtenerPorId, crear, actualizar y eliminar sin cambios) ...
// [IA] fin
```

**Por qué `Object.hasOwn` y `Op.like`:**
* `Object.hasOwn(ORDENES_PELICULAS, orden)` verifica que `orden` sea exactamente uno de los 5 valores válidos (evita aceptar propiedades internas de JS como `toString`).
* `Op.like` con `where` usa parámetros seguros dentro de Sequelize (no concatena SQL como texto, previniendo inyección SQL).

---

### Paso 4A.3: Crear controlador y ruta de géneros

1. Crea **`backend/src/controladores/generos.js`**:

```javascript
// [IA] inicio · ia/2026-12-11_absalom-e_listados-generos.md
import { Pelicula } from '../modelos/index.js';
import { normalizarGenero } from '../utils/validacion.js';

export async function listar(req, res) {
    const filas = await Pelicula.findAll({
        attributes: ['genero'],
        group: ['genero']
    });

    const vistos = new Map();
    for (const fila of filas) {
        const clave = normalizarGenero(fila.genero);
        if (clave && !vistos.has(clave)) {
            vistos.set(clave, String(fila.genero).trim().replace(/[.\s]+$/, ''));
        }
    }

    const data = [...vistos.values()].sort((a, b) => a.localeCompare(b, 'es'));
    return res.status(200).json({ data });
}
// [IA] fin
```

2. Crea **`backend/src/rutas/generos.js`**:

```javascript
// [IA] inicio · ia/2026-12-11_absalom-e_listados-generos.md
import { Router } from 'express';
import { listar } from '../controladores/generos.js';

const router = Router();

router.get('/', listar);

export default router;
// [IA] fin
```

3. Móntalo en **`backend/src/app.js`** junto a `rutasPeliculas` (antes de `rutaNoEncontrada` y `manejarErrores`), conservando todas las marcas `[IA]` anteriores:
* En los imports:
  ```javascript
  // [IA] inicio · ia/2026-12-11_absalom-e_listados-generos.md
  import rutasGeneros from './rutas/generos.js';
  // [IA] fin
  ```
* Debajo de `app.use('/api/peliculas', rutasPeliculas);`:
  ```javascript
  // [IA] inicio · ia/2026-12-11_absalom-e_listados-generos.md
  app.use('/api/generos', rutasGeneros);
  // [IA] fin
  ```

---

### Paso 4A.4: Agregar las pruebas a `backend/peticiones.http`

Agrega este bloque al final de `backend/peticiones.http` (antes del `# [IA] fin` o en su propio bloque `# [IA] inicio · ia/2026-12-11_absalom-e_listados-generos.md`) y pruébalos con **`Send Request`**:

```http
# ==========================================================
# 4. LISTADOS REALES, GÉNEROS Y PAGINACIÓN
# ==========================================================

### Listar géneros únicos normalizados y ordenados (esperado: 200)
GET {{api}}/generos

### Buscar películas por título o director (esperado: 200, meta.total reducido)
GET {{api}}/peliculas?busqueda=Sonic

### Filtrar por género ignorando tildes/punto final y ordenar por calificación (esperado: 200)
GET {{api}}/peliculas?genero=Ciencia%20Ficcion&orden=rating_desc

### Paginación real en servidor: página 2 con límite 3 (esperado: 200, 3 items, meta.total=10)
GET {{api}}/peliculas?orden=az&pagina=2&limite=3

### Parámetros de consulta inválidos (esperado: 400)
GET {{api}}/peliculas?pagina=0&limite=100

### Orden desconocido (esperado: 400)
GET {{api}}/peliculas?orden=invalido
```

---

### Documentación IA de este bloque
Cuando compruebes con REST Client que las 6 pruebas responden `200` / `400` con `meta` correcto:
1. Guarda tu prompt y esta respuesta completos y sin editar en `ia/2026-12-11_absalom-e_listados-generos.md`.
2. Actualiza `ia/README.md` agregando la fila y los archivos modificados/creados (`backend/src/utils/validacion.js`, `backend/src/controladores/peliculas.js`, `backend/src/controladores/generos.js`, `backend/src/rutas/generos.js`, `backend/src/app.js`, `backend/peticiones.http`).
3. Haz commit con `[IA]` y `git push -u origin HEAD`.

Avísame cuando hayas probado estos 6 requests y seguimos al tiro con la **Parte 4B: CRUD de Reseñas, permisos de autoría y ruta anidada**!

## Qué se incorporó al proyecto
- `backend/src/utils/validacion.js`: función `normalizarGenero`.
- `backend/src/controladores/peliculas.js`: actualización de `listar` con `busqueda`, `genero`, `orden`, `pagina`, `limite` y respuesta `{ data, meta }`.
- `backend/src/controladores/generos.js` y `backend/src/rutas/generos.js`: endpoint `GET /api/generos` con géneros únicos normalizados y ordenados.
- `backend/src/app.js`: montaje de `rutasGeneros` en `/api/generos`.
- `backend/peticiones.http`: peticiones de prueba para listados, géneros y parámetros inválidos.

## Verificación
[Anotar aquí los resultados reales observados al probar los endpoints de `/api/generos` y `/api/peliculas?...` en REST Client].