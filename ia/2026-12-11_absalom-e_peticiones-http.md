# Colección de pruebas HTTP del backend (REST Client)

- **Fecha:** 2026-12-11
- **Integrante:** Gabriel Echenique (@absalom-e)
- **Herramienta y modelo:** Antigravity (Gemini)
- **Archivos afectados:** `backend/peticiones.http` (nuevo)

## Objetivo
Crear el archivo `backend/peticiones.http` para la extensión REST Client de VS Code con peticiones encadenadas (`# @name`) que prueben autenticación, CRUD de películas y manejo global de errores, incluyendo casos negativos (`400`, `401`, `403`, `404`, `409`, `422`).

## Conversación (texto completo, sin editar)

### Prompt 1
Okey entonces ahora vayamos por lo que es el paso 4, guiame y explicame que deberia de hacer para lo que son las pruebas en backend y el readme y su actualizacion lo dejaremos para el final, final de todo para hacerlo todo del tiron y no tener que actualizarlo 100 veces

### Respuesta 1
Perfecto — tiene todo el sentido dejar el `README.md` para el final para escribirlo de una sola vez con todos los endpoints definitivos (solo asegúrate de actualizarlo antes de cerrar el Hito 2 para que no quede pendiente).

En este **Paso 4** vamos a crear **`backend/peticiones.http`** para probar de forma visual y reproducible todos los endpoints que ya implementaste (casos exitosos y todos los casos de error), usando la extensión **REST Client** de VS Code / Codespaces.

---

### Paso 4.1: Instalar la extensión REST Client en Codespaces
1. En el menú vertical izquierdo de Codespaces haz clic en el ícono de **Extensions** (los 4 cuadraditos, o `Ctrl+Shift+X`).
2. Busca **`REST Client`** (del autor **Huachao Mao**, id `humao.rest-client`) y haz clic en **Install**.
3. Una vez instalada, cada vez que abras un archivo `.http`, encima de cada bloque `###` aparecerá un botón clickable que dice **`Send Request`**.

---

### Paso 4.2: Crear `backend/peticiones.http`

Crea el archivo `backend/peticiones.http` con el siguiente contenido:

```http
# [IA] inicio · ia/2026-12-11_absalom-e_peticiones-http.md
@api = http://localhost:3000/api

# ==========================================================
# 1. AUTENTICACIÓN Y USUARIOS
# ==========================================================

### Registro inválido: campos vacíos/cortos (esperado: 422 con errores por campo)
POST {{api}}/auth/registro
Content-Type: application/json

{
  "nombre": "",
  "correo": "correo-invalido",
  "clave": "123"
}

### Registro válido: ignora rol enviado por cliente y fuerza "usuario" (esperado: 201, sin claveHash)
# Nota: si ya registraste este correo antes, cambia el correo o re-siembra con npm run sembrar
POST {{api}}/auth/registro
Content-Type: application/json

{
  "nombre": "Usuario Prueba HTTP",
  "correo": "PruebaHTTP@Cubes.cl",
  "clave": "clave12345",
  "rol": "administrador"
}

### Registro con correo repetido y distinto casing (esperado: 409)
POST {{api}}/auth/registro
Content-Type: application/json

{
  "nombre": "Duplicado",
  "correo": "pruebahttp@cubes.cl",
  "clave": "clave12345"
}

### Login con contraseña incorrecta (esperado: 401)
POST {{api}}/auth/login
Content-Type: application/json

{
  "correo": "U.Normal@gmail.com",
  "clave": "clave-incorrecta"
}

### Login como administrador sembrado (esperado: 200, guarda token en loginAdmin)
# @name loginAdmin
POST {{api}}/auth/login
Content-Type: application/json

{
  "correo": "Gabriel.Echenique@cubes.cl",
  "clave": "admin1234"
}

### Login como usuario normal sembrado (esperado: 200, guarda token en loginNormal)
# @name loginNormal
POST {{api}}/auth/login
Content-Type: application/json

{
  "correo": "U.Normal@gmail.com",
  "clave": "12345678"
}

### Consultar usuario actual sin token (esperado: 401)
GET {{api}}/auth/yo

### Consultar usuario actual con token alterado (esperado: 401)
GET {{api}}/auth/yo
Authorization: Bearer token.falso.invalido

### Consultar usuario actual con token válido (esperado: 200, sin claveHash)
GET {{api}}/auth/yo
Authorization: Bearer {{loginNormal.response.body.data.token}}

### Alias de compatibilidad Entrega 2: GET /api/sesion (esperado: 200)
GET {{api}}/sesion
Authorization: Bearer {{loginNormal.response.body.data.token}}

### Cerrar sesión con token válido (esperado: 204 sin cuerpo)
POST {{api}}/auth/logout
Authorization: Bearer {{loginNormal.response.body.data.token}}

# ==========================================================
# 2. PELÍCULAS (CRUD)
# ==========================================================

### Listar todas las películas (esperado: 200)
GET {{api}}/peliculas

### Obtener una película existente (esperado: 200)
GET {{api}}/peliculas/1

### Obtener película con ID mal formado (esperado: 400)
GET {{api}}/peliculas/abc

### Obtener película con ID inexistente (esperado: 404)
GET {{api}}/peliculas/9999

### Crear película sin token (esperado: 401)
POST {{api}}/peliculas
Content-Type: application/json

{
  "titulo": "Sin sesión"
}

### Crear película con usuario normal sin rol admin (esperado: 403)
POST {{api}}/peliculas
Authorization: Bearer {{loginNormal.response.body.data.token}}
Content-Type: application/json

{
  "titulo": "Intento sin permiso",
  "director": "Alguien",
  "anio": 2024,
  "genero": "Drama",
  "calificacion": 7,
  "sinopsis": "Texto",
  "poster": "https://ejemplo.com/poster.jpg"
}

### Crear película como admin con datos inválidos (esperado: 422 con errores por campo)
POST {{api}}/peliculas
Authorization: Bearer {{loginAdmin.response.body.data.token}}
Content-Type: application/json

{
  "titulo": "",
  "director": "",
  "anio": 1800,
  "genero": "",
  "calificacion": 15,
  "sinopsis": "",
  "poster": ""
}

### Crear película temporal válida como admin (esperado: 201, guarda ID en crearPelicula)
# @name crearPelicula
POST {{api}}/peliculas
Authorization: Bearer {{loginAdmin.response.body.data.token}}
Content-Type: application/json

{
  "titulo": "Película Temporal de Prueba",
  "director": "Directora Prueba",
  "anio": 2024,
  "genero": "Ciencia Ficción",
  "calificacion": 8.4,
  "sinopsis": "Creada para probar POST, PUT y DELETE sin alterar las 10 originales.",
  "poster": "https://ejemplo.com/poster-prueba.jpg"
}

### Actualizar la película temporal como admin (esperado: 200)
PUT {{api}}/peliculas/{{crearPelicula.response.body.data.id}}
Authorization: Bearer {{loginAdmin.response.body.data.token}}
Content-Type: application/json

{
  "titulo": "Película Temporal Editada",
  "director": "Directora Prueba",
  "anio": 2025,
  "genero": "Drama",
  "calificacion": 9.0,
  "sinopsis": "Sinopsis actualizada en la prueba PUT.",
  "poster": "https://ejemplo.com/poster-editado.jpg"
}

### Eliminar la película temporal como admin (esperado: 204 sin cuerpo)
DELETE {{api}}/peliculas/{{crearPelicula.response.body.data.id}}
Authorization: Bearer {{loginAdmin.response.body.data.token}}

### Comprobar que la película temporal ya no existe tras eliminarla (esperado: 404)
GET {{api}}/peliculas/{{crearPelicula.response.body.data.id}}

# ==========================================================
# 3. ERRORES GLOBALES DE LA API
# ==========================================================

### Ruta inexistente (esperado: 404 JSON uniforme)
GET {{api}}/ruta-que-no-existe

### JSON mal formado (esperado: 400 sin botar el servidor)
POST {{api}}/auth/login
Content-Type: application/json

{ "correo": "roto"
# [IA] fin
```

---

### Cómo funciona y cómo ejecutar las pruebas en orden

1. **Asegúrate de que el servidor esté corriendo** en Terminal 1 (`cd backend && npm run dev`).
2. **Encadenamiento automático (`# @name`):**
   * Cuando haces clic en **`Send Request`** sobre `loginAdmin`, REST Client guarda en memoria la respuesta completa bajo el nombre `loginAdmin`.
   * Las peticiones de abajo usan `{{loginAdmin.response.body.data.token}}`, así que **no tienes que copiar y pegar ningún token manualmente**.
   * Lo mismo pasa con `loginNormal` y con `crearPelicula` (que guarda el `id` recién creado en `{{crearPelicula.response.body.data.id}}` para luego editarlo con `PUT`, borrarlo con `DELETE` y verificar `404` sin tocar las 10 películas sembradas).
3. **Orden recomendado de clics:**
   * Ejecuta de arriba hacia abajo haciendo clic en `Send Request` en cada bloque `###`.
   * *(Ojo: si re-ejecutas `Registro válido` una segunda vez con el mismo correo, te devolverá `409` porque ya quedó guardado en SQLite — eso es normal; si quieres repetir la suite desde cero limpio, detén o deja correr `npm run sembrar` en Terminal 2 y vuelve a disparar los requests).*
4. **Qué revisar en la pestaña de respuesta de cada prueba:**
   * Que el **código HTTP** coincida con el esperado (`200`, `201`, `204`, `400`, `401`, `403`, `404`, `409`, `422`).
   * Que en ninguna respuesta de usuario aparezca `claveHash` o `clave`.
   * Que `204 No Content` llegue vacío (sin cuerpo JSON).
   * Que después del último caso (`JSON mal formado`), el servidor en Terminal 1 **no se haya caído** y `GET /api/peliculas` siga respondiendo `200`.

---

### Documentación IA de este bloque
Cuando termines de probar todas las peticiones en `backend/peticiones.http`:
1. Guarda tu prompt y esta respuesta completos y sin editar en `ia/2026-12-11_absalom-e_peticiones-http.md` anotando en `## Verificación` los resultados reales observados.
2. Agrega la fila y el archivo `backend/peticiones.http` en `ia/README.md`.
3. Haz commit con `[IA]` y `git push -u origin HEAD`.

Avísame cuando hayas corrido las pruebas en `peticiones.http`! Y de ahí vemos si quieres avanzar altiro con el **Paso 5** (listados reales con búsqueda/filtro/orden/paginación + reseñas) o cerrar con el `README.md`.

## Qué se incorporó al proyecto
- `backend/peticiones.http`: colección de pruebas HTTP para REST Client cubriendo autenticación, CRUD de películas y errores globales.

## Verificación
Se hicieron pruebas y observaron cambios ejecutados en REST Client.