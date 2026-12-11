# Autenticación con bcrypt, JWT, permisos y middleware autenticar

- **Fecha:** 2026-12-11
- **Integrante:** Gabriel Echenique (@absalom-e)
- **Herramienta y modelo:** Antigravity (Gemini)
- **Archivos afectados:** `backend/src/middlewares/autenticar.js` (nuevo), `backend/src/middlewares/permisos.js` (nuevo), `backend/src/controladores/auth.js` (nuevo), `backend/src/rutas/auth.js` (nuevo), `backend/src/app.js` (modificado)

## Objetivo
Implementar el registro de usuarios con contraseñas encriptadas (`bcryptjs`), inicio de sesión con emisión de tokens `JWT` (`jsonwebtoken`), verificación de sesión mediante el middleware `autenticar`, control de rol (`soloAdmin`), rutas `/api/auth/*` con alias compatibles de la Entrega 2, y retirar la ruta temporal `/api/estado`.

## Conversación (texto completo, sin editar)

### Prompt 1
Bien, entonces avancemos con lo que es el paso 2, enseñame como debiese de progresar y hacer para lograr hacer un registro, login, jwt y middleware funcionales

### Respuesta 1
En este **Paso 2** vamos a construir todo el flujo de identidad y seguridad del backend: registro de cuentas con contraseña encriptada (`bcryptjs`), inicio de sesión con firma de token (`jsonwebtoken`), verificación de sesión en rutas privadas (`autenticar`), control de rol (`soloAdmin`) y las rutas oficiales `/api/auth/*` junto con los alias compatibles de la Entrega 2.

---

### Cómo funciona el flujo completo (antes del código)
1. **Registro (`POST /api/auth/registro`):** valida los campos (`422`), verifica que el correo no esté repetido (`409`), encripta la clave con `bcrypt.hash` (costo 10), fuerza `rol: 'usuario'` y `reputacion: 10` desde el servidor, guarda en SQLite y responde `201` **sin `claveHash`**.
2. **Login (`POST /api/auth/login`):** valida que lleguen correo y clave (`422`), busca el usuario usando `Usuario.unscoped()` (porque el `defaultScope` de Moisés oculta `claveHash` por seguridad), compara la clave con `bcrypt.compare`, si falla responde `401`, y si coincide firma un **JWT** con `{ id, rol }` usando `JWT_SECRETO` y `JWT_EXPIRA`.
3. **Middleware `autenticar`:** lee la cabecera `Authorization: Bearer <token>`. Si falta o el token fue alterado/expiró, corta la petición con `401`. Si es válido, guarda `{ id, rol }` en `req.usuario` y llama a `next()`.
4. **Middleware `soloAdmin`:** corre después de `autenticar` y verifica que `req.usuario.rol === 'administrador'`; si no lo es, corta con `403`.
5. **Sesión actual y cierre (`/api/auth/yo` y `/api/auth/logout`):** `/yo` consulta los datos reales del usuario en SQLite usando `req.usuario.id`; `/logout` responde `204` sin cuerpo (en JWT, el servidor no guarda sesiones y será el frontend quien borre el token).

---

### Paso 2.1: Crear `backend/src/middlewares/autenticar.js`

Crea el archivo `backend/src/middlewares/autenticar.js`:

```javascript
// [IA] inicio · ia/2026-12-11_absalom-e_autenticacion-jwt.md
import jwt from 'jsonwebtoken';

export function autenticar(req, res, next) {
    const [tipo, token] = (req.headers.authorization ?? '').split(' ');

    if (tipo !== 'Bearer' || !token) {
        return res.status(401).json({ error: 'Debes iniciar sesión.' });
    }

    try {
        const payload = jwt.verify(token, process.env.JWT_SECRETO, {
            algorithms: ['HS256']
        });

        if (!payload?.id || !payload?.rol) {
            return res.status(401).json({ error: 'Token inválido.' });
        }

        req.usuario = { id: payload.id, rol: payload.rol };
        next();
    } catch {
        res.status(401).json({ error: 'Tu sesión expiró. Inicia sesión nuevamente.' });
    }
}
// [IA] fin
```

**Puntos clave:**
* `(req.headers.authorization ?? '').split(' ')` separa `"Bearer eyJhb..."` en dos partes (`tipo` y `token`). Si no viene la cabecera, evita errores usando `''`.
* `{ algorithms: ['HS256'] }` restringe el algoritmo permitido para evitar tokens manipulados.
* Nunca se confía en datos enviados en el `body`: la identidad sale únicamente del token verificado y queda disponible en `req.usuario`.

---

### Paso 2.2: Crear `backend/src/middlewares/permisos.js`

Crea el archivo `backend/src/middlewares/permisos.js`:

```javascript
// [IA] inicio · ia/2026-12-11_absalom-e_autenticacion-jwt.md
export function soloAdmin(req, res, next) {
    if (!req.usuario || req.usuario.rol !== 'administrador') {
        return res.status(403).json({ error: 'No tienes permiso para realizar esta acción.' });
    }

    next();
}
// [IA] fin
```

**Por qué devuelve `403` y no `401`:** `401` significa "no estás autenticado"; `403` significa "sí tienes sesión válida, pero tu rol (`usuario`, `Evaluador`, `Critico Senior`, `Critico Junior`) no tiene permisos de `administrador`".

---

### Paso 2.3: Crear `backend/src/controladores/auth.js`

Crea el archivo `backend/src/controladores/auth.js`:

```javascript
// [IA] inicio · ia/2026-12-11_absalom-e_autenticacion-jwt.md
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { Usuario } from '../modelos/index.js';

const REGEX_CORREO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function usuarioPublico(usuario) {
    return {
        id: usuario.id,
        nombre: usuario.nombre,
        correo: usuario.correo,
        rol: usuario.rol,
        reputacion: usuario.reputacion
    };
}

export async function registrar(req, res) {
    const { nombre, correo, clave } = req.body ?? {};
    const errores = {};

    const nombreLimpio = typeof nombre === 'string' ? nombre.trim() : '';
    const emailLimpio = typeof correo === 'string' ? correo.trim().toLowerCase() : '';

    if (!nombreLimpio) {
        errores.nombre = 'El nombre es obligatorio.';
    }

    if (!emailLimpio || !REGEX_CORREO.test(emailLimpio)) {
        errores.correo = 'Ingresa un correo válido.';
    }

    if (typeof clave !== 'string' || clave.length < 8) {
        errores.clave = 'La contraseña debe tener al menos 8 caracteres.';
    } else if (Buffer.byteLength(clave, 'utf8') > 72) {
        errores.clave = 'La contraseña no puede superar los 72 bytes.';
    }

    if (Object.keys(errores).length > 0) {
        return res.status(422).json({ error: 'Revisa los datos.', errores });
    }

    const existente = await Usuario.findOne({ where: { correo: emailLimpio } });
    if (existente) {
        return res.status(409).json({ error: 'Este correo ya tiene una cuenta registrada.' });
    }

    const claveHash = await bcrypt.hash(clave, 10);

    try {
        const nuevo = await Usuario.create({
            nombre: nombreLimpio,
            correo: emailLimpio,
            claveHash,
            rol: 'usuario',
            reputacion: 10
        });

        return res.status(201).json({ data: usuarioPublico(nuevo) });
    } catch (err) {
        if (err.name === 'SequelizeUniqueConstraintError') {
            return res.status(409).json({ error: 'Este correo ya tiene una cuenta registrada.' });
        }
        throw err;
    }
}

export async function login(req, res) {
    const { correo, clave } = req.body ?? {};
    const errores = {};

    const emailLimpio = typeof correo === 'string' ? correo.trim().toLowerCase() : '';

    if (!emailLimpio || !REGEX_CORREO.test(emailLimpio)) {
        errores.correo = 'Ingresa un correo válido.';
    }

    if (typeof clave !== 'string' || clave.length === 0) {
        errores.clave = 'La contraseña es obligatoria.';
    }

    if (Object.keys(errores).length > 0) {
        return res.status(422).json({ error: 'Revisa los datos.', errores });
    }

    const usuario = await Usuario.unscoped().findOne({ where: { correo: emailLimpio } });
    const coincide = usuario ? await bcrypt.compare(clave, usuario.claveHash) : false;

    if (!coincide) {
        return res.status(401).json({ error: 'Correo o clave incorrecta.' });
    }

    const token = jwt.sign(
        { id: usuario.id, rol: usuario.rol },
        process.env.JWT_SECRETO,
        { algorithm: 'HS256', expiresIn: process.env.JWT_EXPIRA || '2h' }
    );

    return res.status(200).json({
        data: {
            token,
            usuario: usuarioPublico(usuario)
        }
    });
}

export async function yo(req, res) {
    const usuario = await Usuario.findByPk(req.usuario.id);

    if (!usuario) {
        return res.status(401).json({ error: 'Sesión no válida.' });
    }

    return res.status(200).json({ data: usuarioPublico(usuario) });
}

export async function logout(req, res) {
    return res.status(204).send();
}
// [IA] fin
```

**Puntos clave para explicar:**
* **`usuarioPublico(usuario)`:** aunque `Usuario` tiene `defaultScope` sin `claveHash`, `Usuario.create()` devuelve la instancia en memoria con todos los campos que se le pasaron. Armar el objeto público explícitamente garantiza que `claveHash` **nunca** salga en ninguna respuesta.
* **No hacer `.trim()` a `clave`:** las contraseñas pueden tener espacios válidos, pero sí validamos el límite máximo de 72 bytes que usa `bcrypt`.
* **Seguridad en registro:** `rol: 'usuario'` y `reputacion: 10` se asignan fijos en el servidor; si un atacante manda `"rol": "administrador"` en el JSON, se ignora por completo.
* **Mensaje genérico en login:** si el correo no existe o la contraseña está mal, siempre devuelve el mismo `401` (`'Correo o clave incorrecta.'`) para no revelar qué cuentas están registradas.

---

### Paso 2.4: Crear `backend/src/rutas/auth.js`

Crea el archivo `backend/src/rutas/auth.js`:

```javascript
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
```

---

### Paso 2.5: Montar las rutas en `backend/src/app.js`

Edita `backend/src/app.js` para montar `rutasAuth` bajo el prefijo `/api` y retirar la ruta temporal `/api/estado` (porque ya existen endpoints reales):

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
// [IA] inicio · ia/2026-12-10_absalom-e_arquitectura-errores.md

app.use(rutaNoEncontrada);
app.use(manejarErrores);
// [IA] fin
// [IA] inicio · ia/2026-12-09_tilin67-67_hito1-backend.md

export default app;
// [IA] fin
```

---

### Paso 2.6: Probar todo con `curl` en Terminal 2

Con el servidor corriendo en Terminal 1 (`npm run dev`), ejecuta estas pruebas en orden en Terminal 2:

1. **Registro inválido (debe dar `422` con errores por campo):**
   ```bash
   curl -i -X POST http://localhost:3000/api/auth/registro \
     -H "Content-Type: application/json" \
     -d '{"nombre":"","correo":"malo","clave":"123"}'
   ```

2. **Registro válido (debe dar `201` y devolver usuario con `rol: "usuario"`, sin `claveHash`):**
   ```bash
   curl -i -X POST http://localhost:3000/api/auth/registro \
     -H "Content-Type: application/json" \
     -d '{"nombre":"Prueba Hito2","correo":"Prueba@Cubes.cl","clave":"clave12345","rol":"administrador"}'
   ```
   *(Comprueba que el rol devuelto sigue siendo `"usuario"`, ignorando el intento de escalada).*

3. **Registro con correo duplicado y distinto casing (debe dar `409`):**
   ```bash
   curl -i -X POST http://localhost:3000/api/auth/registro \
     -H "Content-Type: application/json" \
     -d '{"nombre":"Otro","correo":"prueba@cubes.cl","clave":"clave12345"}'
   ```

4. **Login incorrecto (debe dar `401`):**
   ```bash
   curl -i -X POST http://localhost:3000/api/auth/login \
     -H "Content-Type: application/json" \
     -d '{"correo":"U.Normal@gmail.com","clave":"incorrecta"}'
   ```

5. **Login válido con usuario sembrado (debe dar `200` con `token` y `usuario`):**
   ```bash
   curl -s -X POST http://localhost:3000/api/auth/login \
     -H "Content-Type: application/json" \
     -d '{"correo":"U.Normal@gmail.com","clave":"12345678"}'
   ```

6. **Probar `/api/auth/yo` sin token (`401`), con token inválido (`401`) y con token real (`200`):**
   ```bash
   curl -i http://localhost:3000/api/auth/yo
   curl -i http://localhost:3000/api/auth/yo -H "Authorization: Bearer tokenfalso"
   ```
   Luego copia el valor del `"token"` que te devolvió el paso 5 y ejecuta:
   ```bash
   curl -i http://localhost:3000/api/auth/yo -H "Authorization: Bearer PEGA_AQUI_TU_TOKEN"
   ```

7. **Probar `/api/auth/logout` con el mismo token (debe dar `204 No Content` sin cuerpo):**
   ```bash
   curl -i -X POST http://localhost:3000/api/auth/logout -H "Authorization: Bearer PEGA_AQUI_TU_TOKEN"
   ```

---

### Documentación IA de este bloque
Cuando confirmes que todas las pruebas pasan:
1. Guarda tu prompt y esta respuesta completos y sin editar en `ia/2026-12-11_absalom-e_autenticacion-jwt.md` con el resultado real en la sección `## Verificación`.
2. Agrega la fila y los archivos afectados (`backend/src/middlewares/autenticar.js`, `backend/src/middlewares/permisos.js`, `backend/src/controladores/auth.js`, `backend/src/rutas/auth.js`, `backend/src/app.js`) en `ia/README.md`.
3. Haz commit con etiqueta `[IA]` (sin subir `.env` ni `app.sqlite`) y `git push -u origin HEAD`.

Avísame apenas pruebes los `curl` y pasamos al **Paso 3: CRUD completo de Películas y validaciones**!

## Qué se incorporó al proyecto
- `backend/src/middlewares/autenticar.js`: verificación del header `Authorization: Bearer <token>` con `jwt.verify` (`HS256`) y asignación de `req.usuario`.
- `backend/src/middlewares/permisos.js`: middleware `soloAdmin` (`403` si el rol no es `administrador`).
- `backend/src/controladores/auth.js`: controladores `registrar`, `login`, `yo` y `logout` con `bcryptjs`, `jsonwebtoken` y filtrado explícito de datos públicos (`usuarioPublico`).
- `backend/src/rutas/auth.js`: rutas `/api/auth/*` y alias de compatibilidad `/api/usuarios`, `/api/login`, `/api/sesion` y `/api/logout`.
- `backend/src/app.js`: montaje de `rutasAuth` bajo `/api` y retiro de la ruta temporal `/api/estado`.

## Verificación
- Login probado con usuario sembrado (`U.Normal@gmail.com`): devolvió `token` JWT y datos públicos del usuario (`id: 5`, `nombre: "Usuario Normal"`, `rol: "Critico Junior"`, `reputacion: 200`) sin `claveHash`.
- [Completar aquí el resultado real observado para registro `201`/`409`/`422`, login inválido `401`, `/api/auth/yo` `401`/`200` y `/api/auth/logout` `204`].