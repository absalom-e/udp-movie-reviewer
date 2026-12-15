# udp-movie-reviewer (Cubes)

Plataforma web para reseñar películas, series y otros medios audiovisuales. Proyecto de Desarrollo Web y Móvil (CIT2008), Universidad Diego Portales. **Entrega 3:** API REST en Node.js y Express, persistencia en SQLite con Sequelize, autenticación con `bcryptjs` y JWT, e integración completa con el frontend.

**Integrantes:** Gabriel Echenique ([@absalom-e](https://github.com/absalom-e)) y Moises Collarte ([@tilin67-67](https://github.com/tilin67-67)).

## Tecnologías y versiones
- **Runtime:** Node.js 22 o superior (compatible con `--env-file` y `--watch`) y npm.
- **Backend (`backend/`):** Express `^5.3.0`, Sequelize `^6.37.8`, SQLite (`sqlite3 ^5.1.7`), `bcryptjs ^3.0.3`, `jsonwebtoken ^9.0.3`, `cors ^2.8.6`.
- **Frontend (raíz):** HTML, CSS, JavaScript (ES Modules), Tailwind CSS y Alpine.js 3 (CDN), Vite `^8.2.2` con proxy `/api` → `http://localhost:3000`.

## Instalación y ejecución (desde un clon nuevo)

### 1. Clonar el repositorio
```bash
git clone https://github.com/tilin67-67/udp-movie-reviewer.git
cd udp-movie-reviewer
```

### 2. Levantar el backend (`http://localhost:3000`)
En la **Terminal 1**:
```bash
cd backend
npm install
cp .env.example .env
```
Genera un secreto local aleatorio y pégalo en `JWT_SECRETO=` dentro de `backend/.env`:
```bash
node --input-type=module -e "import {randomBytes} from 'node:crypto'; console.log(randomBytes(32).toString('hex'))"
```
Luego siembra la base de datos SQLite y arranca el servidor:
```bash
npm run sembrar
npm run dev
```
> **Nota:** `npm run sembrar` recrea las tablas desde cero (`sync({ force: true })`) con los datos iniciales de `mocks/` y contraseñas encriptadas con `bcrypt`.

### 3. Levantar el frontend (`http://localhost:5173`)
En una **Terminal 2** (desde la raíz `udp-movie-reviewer/`):
```bash
npm install
cp .env.example .env
npm run dev
```
Abrir la URL que muestra Vite (normalmente `http://localhost:5173`, o el puerto reenviado `5173` en GitHub Codespaces).

## Variables de entorno

### Backend (`backend/.env.example`)
| Variable | Ejemplo | Descripción |
|---|---|---|
| `PUERTO` | `3000` | Puerto HTTP en el que escucha Express. |
| `JWT_SECRETO` | *(generado localmente)* | Clave secreta usada para firmar y verificar tokens JWT (`HS256`). |
| `JWT_EXPIRA` | `2h` | Tiempo de expiración de los tokens emitidos en login. |
| `ORIGEN_FRONTEND` | `http://localhost:5173` | Origen permitido en CORS para peticiones directas desde el navegador. |

### Frontend (`.env.example` en raíz)
| Variable | Ejemplo | Descripción |
|---|---|---|
| `VITE_API_MODO` | `http` | Activa el consumo real de la API REST desde la capa de servicios (`js/http.js`). |
| `VITE_API_URL` | `/api` | URL base de la API (`/api` usa el proxy de Vite hacia `http://localhost:3000`; también admite `http://localhost:3000/api` en local). |

## Credenciales de prueba
Disponibles inmediatamente después de ejecutar `npm run sembrar`:

| Rol | Correo | Contraseña | Permisos |
|---|---|---|---|
| `administrador` | `Gabriel.Echenique@cubes.cl` | `admin1234` | CRUD de películas y gestión de reseñas |
| `Critico Senior` | `A.Ego@LaCritique.fr` | `12345678` | Crear, editar y eliminar reseñas propias |
| `Critico Junior` | `U.Normal@gmail.com` | `12345678` | Crear, editar y eliminar reseñas propias |

También se puede registrar una cuenta nueva desde la vista **Cuenta > Crear cuenta** (se asigna `rol: 'usuario'` en el servidor).

## Modelo de datos (Sequelize + SQLite)
La base se almacena en `backend/datos/app.sqlite` (ignorada en Git):

- **`Usuario` (`usuarios`):** `id` (PK), `nombre`, `correo` (único, email válido), `claveHash` (hash bcrypt, excluido por `defaultScope` y nunca expuesto en respuestas), `rol` (`usuario`, `administrador`, `Evaluador`, `Critico Senior`, `Critico Junior`), `reputacion` (entero ≥ 0).
- **`Pelicula` (`peliculas`):** `id` (PK), `titulo`, `director`, `anio` (entero ≥ 1888), `genero`, `calificacion` (0 a 10), `sinopsis`, `poster`.
- **`Resena` (`resenas`):** `id` (PK), `peliculaId` (FK), `autorId` (FK), `calificacion` (0 a 10), `comentario`, `fecha` (`YYYY-MM-DD`).

**Relaciones:**
- `Usuario` **1 : N** `Resena` (`autorId`, `onDelete: 'RESTRICT'` — impide eliminar usuarios con reseñas).
- `Pelicula` **1 : N** `Resena` (`peliculaId`, `onDelete: 'CASCADE'` — elimina sus reseñas asociadas al borrar la película).

## Documentación de la API (`/api`)
Todas las respuestas exitosas usan `{ "data": ... }` (o `{ "data": [...], "meta": { "pagina", "limite", "total" } }` en listados paginados), las eliminaciones/logout devuelven `204` sin cuerpo, y los errores devuelven `{ "error": "...", "errores": { "campo": "mensaje" } }`.

| Método | Ruta | Sesión / Rol | Descripción | Códigos HTTP |
|---|---|---|---|---|
| `POST` | `/api/auth/registro` | Pública | Registra una cuenta nueva con hash bcrypt. | `201`, `400`, `409`, `422` |
| `POST` | `/api/auth/login` | Pública | Verifica credenciales y emite JWT. | `200`, `400`, `401`, `422` |
| `GET` | `/api/auth/yo` | Sesión válida | Devuelve los datos públicos del usuario autenticado. | `200`, `401` |
| `POST` | `/api/auth/logout` | Sesión válida | Cierra sesión (`204`; el cliente borra el token). | `204`, `401` |
| `GET` | `/api/peliculas` | Pública | Lista con `?busqueda=`, `?genero=`, `?orden=` (`rating_desc`, `rating_asc`, `anio_desc`, `az`), `?pagina=` y `?limite=`. | `200`, `400` |
| `GET` | `/api/peliculas/:id` | Pública | Obtiene una película por ID. | `200`, `400`, `404` |
| `POST` | `/api/peliculas` | `administrador` | Crea una película nueva. | `201`, `400`, `401`, `403`, `422` |
| `PUT` | `/api/peliculas/:id` | `administrador` | Edita una película existente. | `200`, `400`, `401`, `403`, `404`, `422` |
| `DELETE` | `/api/peliculas/:id` | `administrador` | Elimina una película y sus reseñas en cascada. | `204`, `400`, `401`, `403`, `404` |
| `GET` | `/api/peliculas/:id/resenas` | Pública | Ruta anidada: lista las reseñas de una película. | `200`, `400`, `404` |
| `GET` | `/api/generos` | Pública | Lista géneros únicos normalizados y ordenados. | `200` |
| `GET` | `/api/resenas` | Pública | Lista reseñas (filtro opcional `?peliculaId=`). | `200`, `400` |
| `GET` | `/api/resenas/:id` | Pública | Obtiene una reseña por ID. | `200`, `400`, `404` |
| `POST` | `/api/resenas` | Sesión válida | Crea una reseña asociando el autor desde el JWT. | `201`, `400`, `401`, `404`, `422` |
| `PUT` | `/api/resenas/:id` | Autor o admin | Edita calificación y comentario de una reseña. | `200`, `400`, `401`, `403`, `404`, `422` |
| `DELETE` | `/api/resenas/:id` | Autor o admin | Elimina una reseña. | `204`, `400`, `401`, `403`, `404` |

*(Compatibilidad con Entrega 2: `/api/usuarios`, `/api/login`, `/api/sesion` y `/api/logout` funcionan como alias directos de los mismos controladores de `/api/auth/*`).*

## Pruebas de la API (`backend/peticiones.http`)
El archivo [`backend/peticiones.http`](backend/peticiones.http) contiene peticiones para la extensión **REST Client** de VS Code cubriendo todos los endpoints, incluidos casos negativos (`400`, `401`, `403`, `404`, `409`, `422`):
1. Levantar el backend con `cd backend && npm run sembrar && npm run dev`.
2. Abrir `backend/peticiones.http` en VS Code con la extensión **REST Client** (`humao.rest-client`) instalada.
3. Ejecutar en orden haciendo clic en **Send Request** (los bloques `# @name loginAdmin`, `loginNormal`, `loginOtroUsuario`, `crearPelicula` y `crearResena` encadenan automáticamente los tokens e IDs).

## Vistas del frontend
| Vista | Ruta | Descripción |
|---|---|---|
| Inicio | `/index.html` | Top 3 mejor calificadas y dashboard de reseñas del usuario autenticado. |
| Catálogo | `/htmls/catalogo.html` | Búsqueda, filtro por género, orden, paginación del servidor y modal de reseñas (ver, editar y eliminar). |
| Crear reseña | `/htmls/resena.html` | Formulario protegido por sesión real para publicar reseñas. |
| Crear cuenta | `/htmls/Cre.html` | Registro de usuario con validación por campo (`422` y `409`). |
| Iniciar sesión | `/htmls/Se.html` | Login con JWT y aviso de sesión expirada (`401`). |
| Cuenta creada | `/htmls/exito.html` | Confirmación tras registrar cuenta. |

## Uso de inteligencia artificial
El uso consultivo de IA está documentado con prompts y respuestas completos en [ia/README.md](ia/README.md).