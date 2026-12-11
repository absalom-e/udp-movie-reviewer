# Arquitectura por capas y manejo global de errores

- **Fecha:** 2026-12-10
- **Integrante:** Gabriel Echenique (@absalom-e)
- **Herramienta y modelo:** Antigravity (Gemini)
- **Archivos afectados:** `backend/src/middlewares/errores.js` (nuevo), `backend/src/app.js` (modificado)

## Objetivo
Organizar la estructura de carpetas por capas en `backend/src/` (`rutas/`, `controladores/`, `middlewares/`, `utils/`) e implementar el manejo uniforme en JSON para rutas no encontradas (`404`), JSON mal formado (`400`) y errores inesperados del servidor (`500`).

## Conversación (texto completo, sin editar)

### Prompt 1
Okay. Quiero que en respecto a la arquitectura por capas y manejo de errores me expliques el como podria crear las carpetas y contenido necesario

### Respuesta 1
Para armar la arquitectura por capas y el manejo uniforme de errores de la Entrega 3, el objetivo es organizar `backend/src/` separando responsabilidades (rutas, middlewares, controladores, modelos y utilidades) y agregar una capa final que responda siempre en JSON limpio ante rutas inexistentes (`404`), JSON mal formado (`400`) o fallos inesperados (`500`).

---

### 1. Crear las carpetas de la arquitectura por capas

En `backend/src/` ya existen `modelos/`, `app.js`, `db.js` y `servidor.js`. Para completar las capas que pide la pauta (sección 4.1 y 4.2), desde la **raíz del repositorio** (`/workspaces/udp-movie-reviewer`) en GitHub Codespaces ejecuta:

```bash
mkdir -p backend/src/rutas backend/src/controladores backend/src/middlewares backend/src/utils
```

**Para qué sirve cada carpeta:**
* **`rutas/`:** define los métodos HTTP (`GET`, `POST`, `PUT`, `DELETE`), las URLs y qué middlewares se ejecutan antes del controlador. No contiene lógica ni consultas a la base de datos.
* **`middlewares/`:** funciones intermedias que revisan aspectos transversales (sesión JWT, permisos por rol/autoría, rutas no encontradas y errores globales) antes o después de llegar al controlador.
* **`controladores/`:** valida los datos recibidos, llama a los modelos de Sequelize y arma la respuesta HTTP con su código de estado y formato JSON (`{ data }`, `{ data, meta }` o `{ error, errores }`).
* **`utils/`:** funciones auxiliares reutilizables (por ejemplo, validaciones de campos).
* **`modelos/`:** (ya creada en el Hito 1) es la única capa que define las tablas, restricciones y relaciones con Sequelize.

*(Nota: Git no guarda carpetas vacías por sí solas; irán quedando registradas en Git conforme crees archivos dentro de cada una).*

---

### 2. Crear el middleware de errores (`backend/src/middlewares/errores.js`)

Crea el archivo `backend/src/middlewares/errores.js` con el siguiente contenido:

```javascript
// [IA] inicio · ia/2026-12-10_absalom-e_arquitectura-errores.md
export function rutaNoEncontrada(req, res) {
    res.status(404).json({ error: 'Ruta no encontrada.' });
}

export function manejarErrores(err, req, res, next) {
    if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
        return res.status(400).json({ error: 'El cuerpo de la petición no es un JSON válido.' });
    }

    console.error(err);
    res.status(500).json({ error: 'Ocurrió un error inesperado.' });
}
// [IA] fin
```

**Cómo funciona cada parte:**
1. **`rutaNoEncontrada(req, res)`:** se coloca **después de todas las rutas** en `app.js`. Si una petición no coincidió con ningún endpoint, cae aquí y devuelve `404` en JSON uniforme en vez del HTML por defecto de Express (`Cannot GET ...`).
2. **`manejarErrores(err, req, res, next)`:** Express identifica que es un middleware de manejo de errores exclusivamente porque recibe **4 parámetros** (empezando por `err`). Además, Express 5 envía automáticamente aquí cualquier error lanzado dentro de controladores `async`.
   * **`if (err instanceof SyntaxError && err.status === 400 && 'body' in err)`:** cuando `express.json()` intenta leer un cuerpo con JSON mal formado, lanza un `SyntaxError` con `status = 400`. Aquí lo interceptamos para responder `400 Bad Request` en JSON en lugar de responder `500`.
   * **`console.error(err)` y `res.status(500)...`:** registra el error técnico únicamente en la terminal del servidor para depuración y envía al cliente un mensaje genérico (`500`) sin exponer *stack traces* ni detalles internos de la base de datos.

---

### 3. Conectarlo en `backend/src/app.js`

En `backend/src/app.js`, **el orden de `app.use(...)` es fundamental** porque Express ejecuta todo de arriba hacia abajo:
1. `cors(...)` y `express.json()` (procesan cabeceras y leen el cuerpo JSON antes de las rutas).
2. Las rutas de la API (temporalmente conservamos `/api/estado` hasta montar las rutas reales de autenticación y películas, momento en el cual se deberá eliminar `/api/estado`).
3. `rutaNoEncontrada` (atrapa cualquier URL que no haya hecho match arriba).
4. `manejarErrores` (siempre al final, atrapa errores de `express.json()` o de cualquier ruta).

Edita `backend/src/app.js` conservando las marcas `[IA]` previas de Moisés y delimitando tus líneas agregadas:

```javascript
// [IA] inicio · ia/2026-12-09_tilin67-67_hito1-backend.md
import express from 'express';
import cors from 'cors';
// [IA] fin
// [IA] inicio · ia/2026-12-10_absalom-e_arquitectura-errores.md
import { rutaNoEncontrada, manejarErrores } from './middlewares/errores.js';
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
// [IA] inicio · ia/2026-12-10_absalom-e_arquitectura-errores.md

app.use(rutaNoEncontrada);
app.use(manejarErrores);
// [IA] fin
// [IA] inicio · ia/2026-12-09_tilin67-67_hito1-backend.md

export default app;
// [IA] fin
```

---

### 4. Cómo verificar que quedó funcionando

Con el servidor corriendo en la Terminal 1 (`cd backend && npm run dev`, que se recarga automáticamente con `--watch`), ejecuta en tu **Terminal 2**:

1. **Comprobar `404` en ruta inexistente:**
   ```bash
   curl -i http://localhost:3000/api/no-existe
   ```
   Esperado: `HTTP/1.1 404 Not Found` y `{"error":"Ruta no encontrada."}`.

2. **Comprobar `400` ante JSON mal formado (sin botar el servidor):**
   ```bash
   curl -i -X POST http://localhost:3000/api/estado -H "Content-Type: application/json" -d "{mal-json"
   ```
   Esperado: `HTTP/1.1 400 Bad Request` y `{"error":"El cuerpo de la petición no es un JSON válido."}`.

3. **Comprobar que el servidor siguió operativo (`200`):**
   ```bash
   curl -i http://localhost:3000/api/estado
   ```
   Esperado: `HTTP/1.1 200 OK` y `{"data":{"mensaje":"Backend de Cubes funcionando"}}`.

---

### 5. Cómo documentar este bloque antes del commit
Cuando hayas probado los 3 comandos y verificado que funcionan:
1. Crea `ia/2026-12-10_absalom-e_arquitectura-errores.md` siguiendo la plantilla de la sección 12.3 (copiando tu prompt y esta respuesta completos y sin editar, indicando en **Verificación** lo que te respondieron los `curl`).
2. Agrega la nueva fila y los archivos afectados (`backend/src/middlewares/errores.js` y `backend/src/app.js`) en `ia/README.md` sin modificar los registros anteriores de Moisés.
3. Revisa con `git status` y `git diff`, y haz el commit junto con el registro IA incluyendo `[IA]` en el mensaje (por ejemplo, `git commit -m "[IA] Agregar arquitectura de capas y manejo global de errores"`).

## Qué se incorporó al proyecto
- Se crearon las carpetas `backend/src/rutas/`, `backend/src/controladores/`, `backend/src/middlewares/` y `backend/src/utils/`.
- Se creó `backend/src/middlewares/errores.js` con `rutaNoEncontrada` (`404`) y `manejarErrores` (`400` para JSON mal formado y `500` genérico).
- Se conectaron ambos middlewares al final de `backend/src/app.js`.

## Verificación
[Anotar aquí los resultados reales observados al probar en Codespaces / REST Client: respuesta 404 en ruta inexistente, 400 ante JSON mal formado y que el servidor siguió operativo].

## Observaciones Personales.

Por temas de comodidad y rapidez se decidio dejar lo que respectaba a la documentacion de IA despues de haber realizado todos los comits por temas de comidad y rapidez. Algunos comits carecen de la etiqueta [IA] puesto a que se me olvido incorporarlas mientras hacia los comits.