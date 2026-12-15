# Integración HTTP de películas, géneros y paginación en el frontend

- **Fecha:** 2026-12-14
- **Integrante:** Gabriel Echenique (@absalom-e)
- **Herramienta y modelo:** Antigravity (Gemini)
- **Archivos afectados:** `.env.example` (nuevo), `js/api.js` (modificado), `htmls/catalogo.html` (modificado), `htmls/resena.html` (modificado)

## Objetivo
Conectar la capa de servicios `js/api.js` al backend real por configuración (`VITE_API_MODO`, `VITE_API_URL`) eliminando los mocks y el `localStorage` de entidades, y conectar la paginación real del servidor (`pagina`, `limite`, `meta.total`) en `htmls/catalogo.html` y el selector de `htmls/resena.html`.

## Conversación (texto completo, sin editar)

### Prompt 1
Bien, entonces quiero que me ayudes, guies y enseñes a como conectar las peliculas y generos al backend real

### Respuesta 1
En esta parte vas a terminar de sacar los `mocks/*.json` y el `localStorage` de las películas y géneros, conectando **`js/api.js`** al backend real (`/api/peliculas`, `/api/peliculas/:id` y `/api/generos`) y adaptando la paginación de **`htmls/catalogo.html`** para usar `pagina`, `limite` y `meta.total` del servidor.

*(Antes de editar, asegúrate de estar en tu rama nueva desde `main`: `git switch -c absalom-e-hito3-peliculas-ui`).*

---

### Qué se modifica y qué queda igual
1. **`index.html`:** **no necesita cambios**, porque ya llama a `obtenerPeliculas({ orden: 'rating_desc' })` desde `/js/api.js`; apenas actualicemos `js/api.js`, automáticamente leerá el Top 3 desde SQLite.
2. **`.env.example` (nuevo en la raíz):** deja declaradas las variables de configuración del frontend (`VITE_API_MODO` y `VITE_API_URL`) como pide la sección 8 de la pauta.
3. **`js/api.js` (modificado):** reemplaza la lectura de `/mocks/*.json`, `localStorage` y `LATENCIA` por llamadas reales con `fetch` al backend (y re-exporta `js/auth.js` y `js/resenas.js` para no duplicar código).
4. **`htmls/catalogo.html` (modificado):** conecta el botón **"Ver más películas"** a la paginación real del backend (`pagina`, `limite` y `meta.total`) en lugar de cortar el arreglo en JS.
5. **`htmls/resena.html` (modificado mínimo):** pasa `limite: 50` en `obtenerPeliculas({ orden: 'az', limite: 50 })` para que si agregan más de 12 películas en la base de datos sigan saliendo todas en el `<select>`.

---

### Paso 1: Crear `.env.example` en la raíz del proyecto (frontend)

Crea el archivo `.env.example` en la **raíz** (`/workspaces/udp-movie-reviewer/.env.example`, fuera de `backend/`):

```dotenv
VITE_API_MODO=http
VITE_API_URL=/api
```

Luego en tu terminal (desde la raíz) cópialo a tu `.env` local (que ya está ignorado por `.gitignore`):
```bash
cp -n .env.example .env
```
*(Usamos `/api` por defecto porque `vite.config.js` ya tiene el proxy hacia `http://localhost:3000`, así funciona tanto en local como en GitHub Codespaces sin problemas de CORS).*

---

### Paso 2: Pasar `js/api.js` a HTTP real (sin mocks ni `localStorage` para datos)

Reemplaza el contenido de **`js/api.js`** por esta capa HTTP limpia:

```javascript
// [IA] inicio · ia/2026-12-14_absalom-e_integracion-peliculas-generos.md
import * as auth from './auth.js';
import * as resenas from './resenas.js';

const API_MODO = import.meta.env?.VITE_API_MODO || 'http';
const API_URL = (import.meta.env?.VITE_API_URL || '/api').replace(/\/+$/, '');

async function solicitar(ruta) {
  if (API_MODO !== 'http') {
    return {
      ok: false,
      status: 500,
      error: 'Configura VITE_API_MODO=http para usar el backend.'
    };
  }

  try {
    const respuesta = await fetch(`${API_URL}${ruta}`, {
      headers: { Accept: 'application/json' }
    });

    let cuerpo = null;
    const texto = await respuesta.text();

    if (texto) {
      try {
        cuerpo = JSON.parse(texto);
      } catch {
        return {
          ok: false,
          status: respuesta.status,
          error: 'El servidor devolvió una respuesta no válida.'
        };
      }
    }

    if (!respuesta.ok) {
      return {
        ok: false,
        status: respuesta.status,
        error: cuerpo?.error || `Error del servidor (${respuesta.status}).`,
        errores: cuerpo?.errores || null
      };
    }

    return {
      ok: true,
      status: respuesta.status,
      data: cuerpo?.data ?? null,
      meta: cuerpo?.meta ?? null
    };
  } catch {
    return {
      ok: false,
      status: 0,
      error: 'No se pudo conectar con el servidor.'
    };
  }
}

// ---------- Películas y géneros ----------
export async function obtenerPeliculas({
  busqueda = '',
  genero = '',
  orden = '',
  pagina = 1,
  limite = 12
} = {}) {
  const params = new URLSearchParams();

  if (String(busqueda).trim() !== '') params.set('busqueda', String(busqueda).trim());
  if (String(genero).trim() !== '') params.set('genero', String(genero).trim());
  if (String(orden).trim() !== '') params.set('orden', String(orden).trim());
  if (pagina) params.set('pagina', String(pagina));
  if (limite) params.set('limite', String(limite));

  const query = params.toString();
  return solicitar(`/peliculas${query ? `?${query}` : ''}`);
}

export async function obtenerPelicula(id) {
  return solicitar(`/peliculas/${encodeURIComponent(id)}`);
}

export async function obtenerGeneros() {
  return solicitar('/generos');
}

// Re-exportaciones para conservar compatibilidad sin duplicar lógica
export const {
  obtenerResenas,
  crearResena,
  actualizarResena,
  eliminarResena
} = resenas;

export const {
  registrarUsuario,
  login,
  obtenerUsuario,
  verificarSesion,
  logout
} = auth;
// [IA] fin
```

---

### Paso 3: Conectar paginación real en `htmls/catalogo.html`

En **`htmls/catalogo.html`** solo tienes que modificar **tres partes puntuales** (todo el resto de la página, filtros y modal de reseñas se quedan igual):

1. **En el HTML de las tarjetas y del botón "Ver más"** (alrededor de las **líneas 109 y 136–141**):
   * En la línea `109`, cambia `peliculasVisibles` por `peliculas`:
     ```html
     <template x-for="p in peliculas" :key="p.id">
     ```
   * En las líneas `136–141`, cambia el bloque del botón "Ver más" para usar `total` (viene de `meta.total` del servidor):
     ```html
     <!-- [IA] inicio · ia/2026-12-14_absalom-e_integracion-peliculas-generos.md -->
     <div x-show="!cargando && !error && peliculas.length < total" style="margin-top: 25px;">
       <button class="index" @click="verMas()" :disabled="cargandoMas" x-text="cargandoMas ? 'Cargando...' : 'Ver más películas'"></button>
       <p style="font-size: 13px; color: #666;">
         Mostrando <span x-text="peliculas.length"></span> de <span x-text="total"></span>
       </p>
     </div>
     <!-- [IA] fin -->
     ```

2. **En el `<script type="module">` de abajo**, reemplaza **únicamente** las líneas de `visibles` / `peliculasVisibles` / `verMas` (alrededor de **líneas 313–320**) por:
   ```javascript
   // [IA] inicio · ia/2026-12-14_absalom-e_integracion-peliculas-generos.md
   pagina: 1,
   total: 0,
   cargandoMas: false,

   async verMas() {
     if (this.cargandoMas || this.peliculas.length >= this.total) return;
     this.cargandoMas = true;

     const siguiente = this.pagina + 1;
     const res = await obtenerPeliculas({
       busqueda: this.busqueda,
       genero: this.genero,
       orden: this.orden,
       pagina: siguiente,
       limite: POR_PAGINA
     });

     if (res.ok) {
       this.peliculas.push(...res.data);
       this.pagina = siguiente;
       this.total = res.meta?.total ?? this.peliculas.length;
     } else {
       mostrarToast(res.error || 'No se pudieron cargar más películas.', 'error');
     }

     this.cargandoMas = false;
   },
   // [IA] fin
   ```

3. **Y en `cargar()` al final** (alrededor de **líneas 410–429**), reemplaza `cargar()` por este para pedir la página 1 con `limite: POR_PAGINA` y guardar `meta.total`:
   ```javascript
   // [IA] inicio · ia/2026-12-14_absalom-e_integracion-peliculas-generos.md
   async cargar() {
     this.cargando = true;
     this.error = null;
     this.pagina = 1;
     this.total = 0;

     const res = await obtenerPeliculas({
       busqueda: this.busqueda,
       genero: this.genero,
       orden: this.orden,
       pagina: 1,
       limite: POR_PAGINA
     });

     if (res.ok) {
       this.peliculas = res.data;
       this.total = res.meta?.total ?? res.data.length;
     } else {
       this.error = res.error;
       this.peliculas = [];
     }

     this.cargando = false;
   }
   // [IA] fin
   ```

---

### Paso 4: Ajustar `htmls/resena.html` (1 línea)

En **`htmls/resena.html`** (alrededor de la **línea 107**), cambia:
```javascript
const res = await obtenerPeliculas({ orden: 'az' });
```
por:
```javascript
// [IA] inicio · ia/2026-12-14_absalom-e_integracion-peliculas-generos.md
const res = await obtenerPeliculas({ orden: 'az', limite: 50 });
// [IA] fin
```
Así el desplegable de películas carga hasta 50 películas reales desde SQLite (no se queda cortado en las primeras 12 si el profesor agrega nuevas).

---

### Paso 5: Probar ambos servidores funcionando juntos

1. **Terminal 1 (Backend):**
   ```bash
   cd backend
   npm run dev
   ```
2. **Terminal 2 (Frontend Vite en la raíz):**
   ```bash
   npm run dev
   ```
3. Abre la URL del puerto `5173` en Codespaces y revisa en **F12 → Network / Console**:
   * **`index.html`:** el Top 3 carga desde `/api/peliculas?orden=rating_desc...` (sin peticiones a `/mocks/*.json`).
   * **`catalogo.html`:**
     * Muestra `Mostrando 6 de 10` al cargar y al hacer clic en **`Ver más películas`** pide `pagina=2` y muestra las 10.
     * Prueba buscar por título/director, filtrar por género (ej. `Ciencia Ficción` / `Acción`) y cambiar orden (`A-Z`, `Más recientes`): en Network debes ver llamadas a `/api/peliculas?...` y `/api/generos`.
     * Prueba apagar un momento la Terminal 1 (`Ctrl+C`) y darle a **Reintentar** o recargar: debe mostrar el mensaje de error real sin colgarse, y al volver a encender `npm run dev` y pulsar **Reintentar**, vuelve a cargar.
   * **`resena.html`:** el `<select>` carga las 10 películas desde la API real.

---

Cuando compruebes que todo carga desde la API real sin tocar `mocks/`, avísame y pasamos al siguiente bloque: **manejar sesión expirada (`401` → limpiar sesión y llevar al login) y errores `422` por campo en los formularios!**

## Qué se incorporó al proyecto
- `.env.example`: configuración del modo HTTP y URL base de la API para el frontend.
- `js/api.js`: consumo real de `/api/peliculas`, `/api/peliculas/:id` y `/api/generos`, sin mocks ni latencia simulada.
- `htmls/catalogo.html`: paginación real conectada con `pagina`, `limite` y `meta.total` del backend.
- `htmls/resena.html`: carga de hasta 50 películas desde la API para el selector.

## Verificación
- Con el backend detenido mostró el error real (`Error del servidor (502).`) y al sembrar y levantar el backend cargó las películas reales desde SQLite.
- [Anotar aquí la verificación de paginación, filtros en `catalogo.html` y selector en `resena.html`].