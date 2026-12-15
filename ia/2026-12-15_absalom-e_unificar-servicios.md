# Unificación y limpieza de la capa de servicios HTTP

- **Fecha:** 2026-12-15
- **Integrante:** Gabriel Echenique (@absalom-e)
- **Herramienta y modelo:** Antigravity (Gemini)
- **Archivos afectados:** `js/http.js` (nuevo), `js/auth.js` (modificado), `js/resenas.js` (modificado), `js/api.js` (modificado), `index.html` (modificado)

## Objetivo
Eliminar la duplicación de `solicitar()` entre `js/api.js`, `js/auth.js` y `js/resenas.js` mediante un cliente común `js/http.js` configurable por `.env`, limpiar claves residuales de mocks en `localStorage` y usar `verificarSesion()` en `index.html`.

## Conversación (texto completo, sin editar)

### Prompt 1
Ahora quiero que me enseñes y guies a unificar y limpiar la capa de servicios

### Respuesta 1
Actualmente tu capa de servicios tiene **tres copias casi iguales de `solicitar()`** repartidas entre `js/api.js`, `js/auth.js` y `js/resenas.js` (además de que `auth.js` y `resenas.js` tienen `'/api'` fijo sin leer `.env`).

Vamos a unificar toda la comunicación HTTP en **un solo archivo base (`js/http.js`)**, limpiar restos de mocks en `localStorage` y conectar `index.html` a la verificación real de sesión.

---

### Qué vas a crear y qué vas a limpiar
1. **Crear `js/http.js`:** centraliza `VITE_API_MODO`, `VITE_API_URL`, el token/usuario en `localStorage`, la limpieza de claves viejas de la Entrega 2 y **una única función `solicitar()`** para todo el frontend.
2. **Simplificar `js/auth.js` y `js/resenas.js`:** eliminan su `solicitar()` repetido y pasan a usar `js/http.js`.
3. **Simplificar `js/api.js`:** usa `js/http.js` para películas/géneros y re-exporta `auth.js` y `resenas.js` como punto único de entrada.
4. **Limpiar `index.html`:** hacer que "Tus reseñas publicadas" use `verificarSesion()` en vez de confiar a ciegas en `localStorage`.

---

### Paso 1: Crear `js/http.js` (cliente HTTP único)

Crea **`js/http.js`**:

```javascript
// [IA] inicio · ia/2026-12-15_absalom-e_unificar-servicios.md
const API_MODO = import.meta.env?.VITE_API_MODO || 'http';
const API_URL = (import.meta.env?.VITE_API_URL || '/api').replace(/\/+$/, '');

export const TOKEN_KEY = 'cubes_auth_token';
export const USER_KEY = 'cubes_auth_user';

const CLAVES_MOCK_VIEJAS = [
  'peliculas',
  'resenas',
  'usuarios',
  'mocks_version',
  'usuarios_version',
  'usuario_activo',
  'forzar_error'
];

export function obtenerToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function guardarUsuario(usuario) {
  localStorage.setItem(USER_KEY, JSON.stringify(usuario));
}

export function guardarSesion(token, usuario) {
  localStorage.setItem(TOKEN_KEY, token);
  guardarUsuario(usuario);
  CLAVES_MOCK_VIEJAS.forEach((clave) => localStorage.removeItem(clave));
}

export function limpiarSesion() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
  CLAVES_MOCK_VIEJAS.forEach((clave) => localStorage.removeItem(clave));
}

export async function solicitar(ruta, { metodo = 'GET', datos = undefined, conToken = false } = {}) {
  if (API_MODO !== 'http') {
    return {
      ok: false,
      status: 500,
      error: 'Configura VITE_API_MODO=http para usar el backend.',
      errores: null,
      data: null,
      meta: null
    };
  }

  const headers = {
    Accept: 'application/json'
  };

  if (conToken) {
    const token = obtenerToken();
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }
  }

  const opciones = { method: metodo, headers };

  if (datos !== undefined) {
    headers['Content-Type'] = 'application/json';
    opciones.body = JSON.stringify(datos);
  }

  try {
    const respuesta = await fetch(`${API_URL}${ruta}`, opciones);

    let cuerpo = null;

    if (respuesta.status !== 204) {
      const texto = await respuesta.text();
      if (texto) {
        try {
          cuerpo = JSON.parse(texto);
        } catch {
          return {
            ok: false,
            status: respuesta.status,
            error: 'El servidor devolvió una respuesta no válida.',
            errores: null,
            data: null,
            meta: null
          };
        }
      }
    }

    if (!respuesta.ok) {
      if (respuesta.status === 401 && conToken) {
        limpiarSesion();
      }

      return {
        ok: false,
        status: respuesta.status,
        error: cuerpo?.error || `Error del servidor (${respuesta.status}).`,
        errores: cuerpo?.errores || null,
        data: null,
        meta: null
      };
    }

    return {
      ok: true,
      status: respuesta.status,
      data: cuerpo?.data ?? null,
      meta: cuerpo?.meta ?? null,
      error: null,
      errores: null
    };
  } catch {
    return {
      ok: false,
      status: 0,
      error: 'No se pudo conectar con el servidor.',
      errores: null,
      data: null,
      meta: null
    };
  }
}
// [IA] fin
```

**Qué ganas con esto:**
* **Cero duplicación:** si cambias `VITE_API_URL` en `.env`, **todo** el frontend (películas, reseñas, login, registro) cambia de servidor automáticamente.
* **Limpieza de `localStorage`:** borra cualquier clave heredada de los mocks (`peliculas`, `resenas`, `usuarios`, `usuario_activo`, etc.).
* **`401` inteligente:** solo borra la sesión si `conToken: true` (en `/auth/login` es `false`, así que una clave mal escrita nunca borra nada ni redirige).

---

### Paso 2: Dejar `js/auth.js`, `js/resenas.js` y `js/api.js` limpios

1. **En `js/auth.js`** (conservando los créditos de Moisés y marcando el refactor):

```javascript
// [IA] inicio · ia/2026-12-12_tilin67-67_integracion-auth-hito3.md
// [IA] inicio · ia/2026-12-15_absalom-e_unificar-servicios.md
import {
  USER_KEY,
  obtenerToken,
  guardarUsuario,
  guardarSesion,
  limpiarSesion,
  solicitar
} from './http.js';

export { obtenerToken, limpiarSesion };

export async function registrarUsuario({ nombre = '', correo = '', clave = '' } = {}) {
  return solicitar('/auth/registro', {
    metodo: 'POST',
    datos: { nombre, correo, clave }
  });
}

export async function login(correo, clave) {
  const resultado = await solicitar('/auth/login', {
    metodo: 'POST',
    datos: { correo, clave }
  });

  if (!resultado.ok) return resultado;

  const { token, usuario } = resultado.data || {};
  if (!token || !usuario) {
    return {
      ok: false,
      status: 502,
      error: 'La respuesta del servidor no contiene una sesión válida.',
      errores: null,
      data: null,
      meta: null
    };
  }

  guardarSesion(token, usuario);
  return resultado;
}

export function obtenerUsuario() {
  try {
    if (!obtenerToken()) return null;
    return JSON.parse(localStorage.getItem(USER_KEY) || 'null');
  } catch {
    return null;
  }
}

export async function verificarSesion() {
  if (!obtenerToken()) {
    limpiarSesion();
    return {
      ok: false,
      status: 401,
      error: 'No hay una sesión iniciada.',
      errores: null,
      data: null,
      meta: null
    };
  }

  const resultado = await solicitar('/auth/yo', { conToken: true });
  if (resultado.ok) {
    guardarUsuario(resultado.data);
  }
  return resultado;
}

export async function logout() {
  if (!obtenerToken()) {
    limpiarSesion();
    return { ok: true, status: 204, data: null, meta: null, error: null, errores: null };
  }

  try {
    return await solicitar('/auth/logout', { metodo: 'POST', conToken: true });
  } finally {
    limpiarSesion();
  }
}
// [IA] fin
// [IA] fin
```
*(Nota: `try ... finally` en `logout()` manda el token al backend mientras aún existe y siempre limpia la sesión local al terminar).*

2. **En `js/resenas.js`:**

```javascript
// [IA] inicio · ia/2026-12-12_tilin67-67_integracion-auth-hito3.md
// [IA] inicio · ia/2026-12-15_absalom-e_unificar-servicios.md
import { solicitar } from './http.js';

function numeroOValorVacio(valor) {
  return valor === '' || valor === null || valor === undefined ? '' : Number(valor);
}

export async function obtenerResenas(peliculaId = null) {
  const consulta = peliculaId ? `?peliculaId=${encodeURIComponent(peliculaId)}` : '';
  return solicitar(`/resenas${consulta}`);
}

export async function crearResena(datos) {
  return solicitar('/resenas', {
    metodo: 'POST',
    conToken: true,
    datos: {
      peliculaId: numeroOValorVacio(datos.peliculaId),
      calificacion: numeroOValorVacio(datos.calificacion),
      comentario: String(datos.comentario || '').trim()
    }
  });
}

export async function actualizarResena(id, cambios) {
  return solicitar(`/resenas/${id}`, {
    metodo: 'PUT',
    conToken: true,
    datos: {
      calificacion: numeroOValorVacio(cambios.calificacion),
      comentario: String(cambios.comentario || '').trim()
    }
  });
}

export async function eliminarResena(id) {
  return solicitar(`/resenas/${id}`, {
    metodo: 'DELETE',
    conToken: true
  });
}
// [IA] fin
// [IA] fin
```

3. **En `js/api.js`:** reemplaza su `solicitar` interno importando desde `./http.js` y deja las funciones de películas + re-exportaciones en un archivo corto:

```javascript
// [IA] inicio · ia/2026-12-14_absalom-e_integracion-peliculas-generos.md
// [IA] inicio · ia/2026-12-15_absalom-e_unificar-servicios.md
import { solicitar } from './http.js';
import * as auth from './auth.js';
import * as resenas from './resenas.js';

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

export const {
  obtenerResenas,
  crearResena,
  actualizarResena,
  eliminarResena
} = resenas;

export const {
  obtenerToken,
  limpiarSesion,
  registrarUsuario,
  login,
  obtenerUsuario,
  verificarSesion,
  logout
} = auth;
// [IA] fin
// [IA] fin
```

---

### Paso 3: Usar `verificarSesion()` en `index.html`

En **`index.html`**:
1. En el `<script type="module">` de arriba (alrededor de las **líneas 34–47**), importa y expone también `verificarSesion`:
   ```javascript
   // [IA] inicio · ia/2026-12-15_absalom-e_unificar-servicios.md
   import {
     obtenerUsuario,
     verificarSesion,
     logout,
     obtenerPeliculas,
     obtenerResenas
   } from '/js/api.js';

   window.obtenerUsuario = obtenerUsuario;
   window.verificarSesion = verificarSesion;
   window.logout = logout;
   window.obtenerPeliculas = obtenerPeliculas;
   window.obtenerResenas = obtenerResenas;
   // [IA] fin
   ```
2. En la sección `#mis-resenas-usuario` (alrededor de la **línea 261**), cambia:
   ```javascript
   this.usuario = window.obtenerUsuario();
   ```
   por:
   ```javascript
   // [IA] inicio · ia/2026-12-15_absalom-e_unificar-servicios.md
   const sesion = await window.verificarSesion();
   this.usuario = sesion.ok ? sesion.data : null;
   // [IA] fin
   ```
   Así `index.html` tampoco muestra un panel de sesión vieja si el token expiró.

---

### Paso 4: Auditoría rápida de limpieza (Sección 9)

Cuando guardes todo, corre estos dos comandos en la raíz del proyecto en Codespaces para verificar que no quedó basura:
```bash
grep -rn "mocks/" js/ htmls/ index.html
grep -rn "console\.log" js/ htmls/ index.html backend/src/
```
* El primer comando **no debe devolver nada** (ninguna vista ni servicio lee mocks).
* El segundo **no debe mostrar `console.log` de depuración** (solo los dos mensajes normales de arranque en `backend/src/servidor.js`).

Y prueba rápido en el navegador:
1. Inicio (`index.html`): Top 3 + tus reseñas si estás logueado.
2. Catálogo (`catalogo.html`): filtros, "Ver más", abrir reseñas, editar/borrar una propia, cerrar sesión (`logout`) desde el menú.

Apenas verifiques eso, ¡quedamos listos para el cierre documental (`ia/` + `README.md` + PR)!

## Qué se incorporó al proyecto
- `js/http.js`: cliente HTTP unificado (`VITE_API_MODO`, `VITE_API_URL`), manejo de sesión y limpieza de claves mock.
- `js/auth.js`, `js/resenas.js` y `js/api.js`: refactorizados para usar `js/http.js` sin lógica duplicada.
- `index.html`: uso de `verificarSesion()` para el dashboard de reseñas del usuario.

## Verificación
Se hicieron pruebas en navegador para verificar el correcto funcionamiento de el codigo.