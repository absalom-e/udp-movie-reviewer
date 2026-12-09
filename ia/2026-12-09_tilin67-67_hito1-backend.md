# Backend del Hito 1: servidor Express, variables de entorno y CORS

- **Fecha:** 2026-12-09

- **Integrante:** Moises Collarte (@tilin67-67)

- **Herramienta y modelo:** ChatGPT (GPT-6.2 en alto)

- **Enlace a la conversación:** (no disponible)

- **Archivos afectados:** backend/src/app.js, backend/src/servidor.js, backend/.env.example, .gitignore, backend/package.json (scripts)


## Objetivo

La Entrega 3 pide reemplazar los datos simulados por un backend real (Node.js, Express, Sequelize y SQLite) dentro de la carpeta `backend/`. Consulté a la IA para estimar el trabajo de la entrega y para construir el Hito 1: la estructura de `backend/`, las dependencias, las variables de entorno, la configuración de CORS y un servidor Express mínimo que responda en `/api/estado`.

Esta conversación continúa en el registro `2026-12-09_tilin67-67_modelos-siembra.md`, donde se incorporó la base de datos.

## Conversación (texto completo, sin editar)

### Prompt 1

Entrega3_requerimientos_y_rubrica.pdf
PDF
haceme un resumen de todo lo fundamental, cuanto crees que se puede demorar el trabajo si se hace entre 2 personas

### Respuesta 1

``````
Kimosabi, revisando la pauta completa de la Entrega 3 de Desarrollo Web y Móvil, considero que entre dos personas es un trabajo bastante abordable, especialmente porque ustedes ya construyeron la capa de servicios, los mocks y parte de las validaciones durante la Entrega 2.

El objetivo principal no es rehacer la página web, sino construir un backend real que reemplace los datos simulados y conectarlo con el frontend existente.

1. ¿Cuánto se pueden demorar entre dos personas?
Con asistencia de IA
12–18 h
De trabajo por persona
Sin asistencia de IA
22–32 h
De trabajo por persona
Tiempo recomendado
5–7 días
Distribuyendo el trabajo
Dificultad estimada
7/10
Principalmente backend y seguridad
Estas son estimaciones propias, suponiendo que la Entrega 2 funciona correctamente, que ambos trabajan en paralelo y que utilizan IA de manera consultiva y documentada.

Técnicamente podrían avanzar casi todo en dos o tres jornadas intensivas, pero no les conviene hacerlo, porque la rúbrica exige que cada integrante tenga commits propios en al menos cinco días distintos y penaliza considerablemente el trabajo de última hora.

2. ¿En qué se concentra la nota?
Backend y API REST

28 pts

Autenticación y seguridad

18 pts

Integración con frontend

15 pts

Trabajo continuo

15 pts

Base de datos y ORM

14 pts

README y documentación

10 pts

Total

100 puntos

La rúbrica de las páginas 12 a 14 establece estos seis criterios. Backend, base de datos y seguridad concentran por sí solos 60 de los 100 puntos. 
Entrega3_requerimientos_y_rubrica.pdf

3. Todo lo que tienen que implementar
Bloque 1. Construir el backend (28 puntos)
Crear una carpeta backend/ dentro del repositorio actual y utilizar las siguientes tecnologías:

Tecnología

Función

Node.js 22

Ejecutar JavaScript en el servidor

Express 5

Construir la API REST

Sequelize 6

Comunicarse con la base de datos

SQLite

Almacenar los datos reales

bcryptjs

Proteger las contraseñas

jsonwebtoken

Gestionar las sesiones

cors

Permitir la comunicación frontend-backend

La arquitectura debe separar cuatro capas:

Frontend existente

HTML, Alpine.js y capa de servicios
Peticiones HTTP
Rutas

Determinan qué endpoint se ejecuta
Middlewares

Comprueban sesiones y permisos
Controladores

Validan datos y ejecutan la lógica
Modelos — Sequelize

Gestionan los datos y relaciones
Base de datos SQLite

Deben implementar todos los endpoints prometidos en el README anterior, CRUD completo sobre al menos dos recursos, una ruta anidada, validaciones en el servidor, búsqueda, filtros, ordenamiento y paginación. 
Entrega3_requerimientos_y_rubrica.pdf

Para su proyecto de películas, una posible implementación mínima sería:

Método

Ruta

Función

GET

/api/peliculas

Listar películas

GET

/api/peliculas/:id

Obtener película

POST

/api/peliculas

Crear película

PUT

/api/peliculas/:id

Editar película

DELETE

/api/peliculas/:id

Eliminar película

GET

/api/resenas

Listar reseñas

GET

/api/resenas/:id

Obtener reseña

POST

/api/resenas

Crear reseña

PUT

/api/resenas/:id

Editar reseña

DELETE

/api/resenas/:id

Eliminar reseña

GET

/api/peliculas/:id/resenas

Reseñas de una película

POST

/api/auth/registro

Registrar usuario

POST

/api/auth/login

Iniciar sesión

GET

/api/auth/yo

Consultar sesión

POST

/api/auth/logout

Cerrar sesión

Son 15 endpoints como mínimo, considerando esta estructura propuesta. Si su README anterior contiene más, también deben implementarlos respetando sus nombres y formatos.

Bloque 2. Base de datos (14 puntos)
Esta parte debería resultarles relativamente familiar por lo que ya estudiaron en Bases de Datos.

Necesitan al menos tres modelos relacionados. Para su proyecto propondría:


Modelo relacional ilustrativo, sujeto a los campos de su proyecto actual.
Además, deben crear un script de siembra que se ejecute con:

npm run sembrar

Este comando debe recrear la base de datos, incorporar los datos de los JSON anteriores, guardar al menos 10 películas, cifrar mediante hash las contraseñas y generar cuentas de administrador y usuario normal.

Las consultas se realizan utilizando métodos del ORM como findAll, findByPk, create, update, destroy e include. 
Entrega3_requerimientos_y_rubrica.pdf

Bloque 3. Autenticación y seguridad (18 puntos)
Probablemente será la parte más novedosa para ustedes.

Usuario inicia sesión

Correo y contraseña
Backend verifica con bcrypt

Compara la contraseña con su hash
Backend genera JWT

Token con ID, rol y expiración
Frontend almacena el token

Lo envía en cada petición privada
Middleware comprueba el token y los permisos

200 / 2xx

Autorizado
401

Sin sesión válida
403

Sin permiso
Lo fundamental es que un usuario no pueda editar o eliminar reseñas ajenas, mientras que un administrador sí pueda hacerlo. Los permisos se comprueban en el servidor, no simplemente ocultando botones.

También deberán configurar .env, .env.example, expiración de tokens y CORS restringido al frontend. 
Entrega3_requerimientos_y_rubrica.pdf

Bloque 4. Conectar el frontend (15 puntos)
Aquí debería servir bastante el trabajo que hicimos anteriormente con la capa de servicios y la eliminación de accesos directos a localStorage.

Idealmente, el cambio de configuración será algo así:

VITE_API_MODO=http
VITE_API_URL=http://localhost:3000/api
Entrega 2

Entrega 3

Datos simulados

Datos reales

Archivos JSON

SQLite

Mocks

API REST

Sesión simulada

JWT

Validaciones simuladas

Validaciones del servidor

Persistencia local

Persistencia en base de datos

Las vistas deben seguir utilizando la capa de servicios, sin incorporar fetch directamente.

También deben comprobar los estados de carga, vacío, error, errores por campo y expiración de sesión. 
Entrega3_requerimientos_y_rubrica.pdf

Bloque 5. Documentación y pruebas (10 puntos)
Actualizar el README con las tecnologías y versiones, instrucciones de instalación, variables de entorno, credenciales de prueba, modelos, relaciones y tabla de endpoints.

Además, crear backend/peticiones.http para probar todos los endpoints, incluyendo sus casos de error.

Estos son los códigos HTTP que deben manejar:

Código

Significado

200

Consulta o edición exitosa

201

Creación exitosa

204

Eliminación o logout exitoso

400

Petición mal formada

401

Sesión inválida o inexistente

403

Sin permisos

404

Recurso inexistente

409

Conflicto, como correo duplicado

422

Error de validación

500

Error interno

La prueba definitiva consiste en clonar el repositorio en una carpeta nueva y comprobar que absolutamente todo funciona siguiendo únicamente las instrucciones del README. 
Entrega3_requerimientos_y_rubrica.pdf

4. Lo más peligroso de la entrega: los descuentos
Esta es la parte de la pauta que más me preocuparía.

Trabajo subido en las últimas 48 horas

Descuento

Nota máxima posible

Hasta 30%

0 puntos

7,0

Más de 30% hasta 50%

−10 puntos

6,3

Más de 50% hasta 70%

−20 puntos

5,5

Más de 70%

−35 puntos

4,4

Incluso si entregan un proyecto perfecto, podrían terminar con un 4,4 por concentrar el trabajo al final, sin considerar los puntos adicionales que podrían perder por los hitos.

Además, el descuento se calcula tanto individualmente como grupalmente, aplicándose el mayor de los dos. Se considera la fecha del push, no la fecha del commit. 
Entrega3_requerimientos_y_rubrica.pdf

Simulador de nota de la Entrega 3
Puntaje obtenido en la rúbrica
100/100

Trabajo subido en las últimas 48 horas
6%

0%30%50%70%100%
Descuento
0 pts
Puntaje final
100/100
Nota final
7,0
5. Los tres hitos obligatorios
Hito 1: Base del backend — 3 puntos

Express funcionando, base de datos conectada, modelos, relaciones, siembra y README inicial.

Hito 2: API y autenticación — 3 puntos

CRUD principal, validaciones, registro, login, bcrypt, JWT, middleware y archivo de peticiones.

Hito 3: Integración — 3 puntos

Frontend conectado mediante HTTP, login real, permisos funcionando y persistencia de los datos.

Los otros 6 puntos del trabajo continuo corresponden a los commits propios de cada integrante en cinco días diferentes, mensajes descriptivos, ramas y pull requests.

Las fechas exactas de los hitos se publicarán en Canvas y no aparecen en el PDF. 
Entrega3_requerimientos_y_rubrica.pdf
Entrega3_requerimientos_y_rubrica.pdf

6. Cómo repartiría el trabajo entre dos personas
Persona 1

Backend y base de datos

Configuración de Express.

Sequelize y SQLite.

Modelos y relaciones.

Script de siembra.

CRUD de películas.

CRUD de reseñas.

Búsqueda y paginación.

Validación de recursos.

13–17 horas
Estimación con asistencia de IA
Persona 2

Seguridad e integración

Registro y login.

bcrypt y JWT.

Middlewares.

Permisos de usuarios.

CORS y configuración.

Conexión del frontend.

Manejo de errores y sesión.

Pruebas de integración.

12–16 horas
Estimación con asistencia de IA
Ambos deberían documentar sus propias funcionalidades y realizar pruebas cruzadas.

Por lo que hemos trabajado anteriormente, creo que podrías encargarte de la persona 1, aprovechando tus conocimientos de bases de datos, relaciones y consultas.

7. Cronograma recomendado para aspirar al 100/100
Distribución propuesta de trabajo efectivo por persona
Día 1

3 h
Arquitectura, configuración y modelos

Día 2

3 h
Siembra, CRUD y autenticación

Día 3

3 h
Endpoints, seguridad y validaciones

Día 4

3 h
Integración, filtros y paginación

Día 5

3 h
Pruebas, documentación y correcciones

Día 6

2 h
Auditoría final y clon limpio

Día 7

1 h
Margen para imprevistos

Total por persona

18 horas

Total entre ambos

36 horas-persona

El cronograma debe ajustarse a las fechas oficiales de los hitos y procurar que más del 70% del trabajo esté subido antes de las últimas 48 horas.

8. Cuidado con el uso de IA
Esta vez el profesor es especialmente estricto. Por cada consulta a una IA que aporte código:

Guardar los prompts y respuestas completos, sin editar.

Crear el archivo correspondiente en ia/.

Actualizar ia/README.md.

Marcar el código con [IA] inicio y [IA] fin.

Subir el registro y el código en el mismo commit.

Incluir [IA] en el mensaje del commit.

No modificar posteriormente los registros.

Desactivar el autocompletado con IA del editor.

El uso de IA correctamente documentado no descuenta puntaje. 
Entrega3_requerimientos_y_rubrica.pdf

9. Checklist completo de entrega
Requisitos completados
0/22


Express funcionando y capas separadas

Todos los endpoints del README implementados

CRUD completo de dos recursos

Ruta anidada

Búsqueda, filtros, orden y paginación

Validaciones y códigos HTTP correctos

Tres modelos relacionados como mínimo

Siembra automática con al menos 10 películas

Contraseñas protegidas con bcrypt

Autenticación JWT con expiración

Permisos de usuario, autor y administrador

CORS restringido y secretos protegidos

Frontend conectado completamente a la API

Persistencia después de reiniciar

Manejo de estados y expiración de sesión

README actualizado

Archivo peticiones.http completo

Documentación de IA y marcas en código

Tres hitos entregados a tiempo

Commits propios en cinco días diferentes

Menos del 30% de trabajo en las últimas 48 horas

Prueba exitosa desde un clon nuevo
10. Mi conclusión
Considerando todo lo que hicimos en la Entrega 2, no están empezando desde cero. Gran parte de la lógica, las validaciones y la comunicación mediante la capa de servicios deberían poder reutilizarse.

Estimaría lo siguiente:

Objetivo

Horas por persona

Proyecto funcional básico

8–12 h

Proyecto completo y bien probado

12–18 h

Aspirar al 100/100 con margen

18–22 h

Aprender todas las tecnologías desde cero

25–35 h

No he auditado el estado actual de su repositorio para esta estimación, por lo que los tiempos podrían aumentar si existen errores pendientes de la Entrega 2.

Yo reservaría siete días, trabajando aproximadamente tres horas diarias cada uno. Debería darles un margen razonable para implementar todo, entender el código, corregir errores y cumplir la rúbrica sin exponerse a los descuentos por trabajo de última hora.
``````

### Prompt 2

por que cosa podria empezar

### Respuesta 2

``````
Kimosabi, yo empezaría directamente por el Hito 1: construir la base del backend. Es la parte de la que depende prácticamente todo lo demás.

No tocaría todavía el frontend, el login ni los JWT.

1. Orden en el que realizaría el proyecto
1

Revisar la Entrega 2

Identificar endpoints, servicios y archivos JSON.
Empezar aquí
2

Crear el servidor Express

Conseguir que el backend funcione.
3

Configurar Sequelize y SQLite

Conectar el servidor con la base de datos.
4

Crear modelos y relaciones

Usuarios, películas y reseñas.
5

Crear el script de siembra

Importar los datos de los mocks.
6

Implementar la API REST

CRUD, validaciones, filtros y paginación.
7

Implementar autenticación

bcrypt, JWT y permisos.
8

Conectar el frontend

Reemplazar los mocks por peticiones HTTP.
9

Pruebas y documentación

Verificar el cumplimiento de toda la rúbrica.
2. ¿Qué haría hoy específicamente?
Tarea

Tiempo estimado

Revisar el README y los endpoints anteriores

20 min

Revisar la capa de servicios y los mocks

25 min

Crear la rama de trabajo

5 min

Instalar las dependencias del backend

10 min

Crear la estructura de carpetas

15 min

Levantar Express

30 min

Configurar SQLite y Sequelize

30 min

Crear los modelos y relaciones

45 min

Crear el script de siembra

45 min

Pruebas, documentación y push

25 min

Total estimado

3 h 50 min

Entre dos personas, repartiendo correctamente las tareas, podrían completar este bloque en aproximadamente 2–3 horas de trabajo simultáneo.

3. ¿Qué estructura deben construir?
La propia pauta proporciona una estructura sugerida. Adaptándola a su proyecto de películas, utilizaría esta:

 udp-movie-reviewer/

 Frontend existente

 backend/

package.json

.env.example

peticiones.http

 datos/

 scripts/

 sembrar.js

 src/

servidor.js

app.js

db.js

modelos/

rutas/

controladores/

middlewares/

utils/

 ia/

 README.md

 .gitignore

No es necesario implementar todos esos archivos hoy. La estructura está basada en la sección 4 de la pauta.

4. ¿Cómo repartiría las tareas iniciales?
Tú

Base de datos
Configurar Sequelize.

Configurar SQLite.

Crear los modelos.

Establecer relaciones.

Crear el script de siembra.

Tu compañero

Servidor
Configurar Node.js.

Instalar Express.

Crear la arquitectura.

Configurar CORS.

Configurar variables de entorno.

Te asignaría la base de datos porque ya tienes conocimientos de tablas, claves primarias, claves foráneas y relaciones gracias al ramo de Bases de Datos.

5. Objetivo mínimo para terminar hoy
Hito 1

0/8


Servidor Express funcionando

Conexión con SQLite funcionando

Tres modelos definidos y relacionados

Script npm run sembrar funcionando

README con instrucciones iniciales

Commits propios de ambos integrantes

Pull requests hacia main

Uso de IA documentado si corresponde
6. ¿Qué haría antes de escribir código?
Revisaría el repositorio completo de la Entrega 2. Es fundamental porque el README anterior constituye el contrato que debe cumplir la nueva API.

Si me proporcionas el ZIP actualizado del proyecto o el enlace de GitHub, podemos identificar exactamente:

Qué código podemos reutilizar.

Qué endpoints debemos implementar.

Qué modelos necesitamos realmente.

Qué archivos debemos crear y modificar.

Qué tareas puedes hacer tú sin interferir con tu compañero.

Así podemos construir el proyecto paso a paso, explicando qué hace cada archivo y cada línea de código, sin realizar trabajo innecesario y apuntando directamente al 100/100 de la rúbrica.
``````

### Prompt 3

este bloque para una sola persona con ayuda de ia cuanto me demoraria y cuanso seria en porcentaje del trrabajo final, ademas son 5 diasd entre ambos integrantes o por cada uno

### Respuesta 3

``````
Kimosabi, si tú solo realizas todo el Hito 1 con ayuda de IA, considero que podrías terminarlo en una tarde, siempre que la Entrega 2 esté funcionando correctamente.

1. Tiempo estimado para una sola persona
Tarea

Tiempo con IA

Revisar el repositorio y los endpoints

20–30 min

Crear la estructura del backend

10–15 min

Instalar y configurar Express

15–20 min

Configurar Sequelize y SQLite

15–25 min

Crear modelos y relaciones

30–45 min

Crear el script de siembra

30–45 min

Configurar .env y .gitignore

10–15 min

Actualizar README

15–20 min

Pruebas y corrección de errores

20–40 min

Documentar el uso de IA

20–30 min

Total

3–5 horas aprox.

Si aparecen problemas de compatibilidad o errores importantes en el proyecto anterior, podría extenderse a 6 horas.

2. ¿Qué porcentaje del trabajo final representa?
Mi estimación de la carga de trabajo es la siguiente:

Avance al completar el Hito 1
25%

Hito 1: infraestructura y base de datos

25%

API REST y CRUD

25%

Autenticación y seguridad

20%

Integración con frontend

15%

Pruebas y documentación final

15%

Ese 25% corresponde a una estimación del esfuerzo de desarrollo, no al puntaje oficial de la rúbrica ni al porcentaje de líneas de código.

Lo bueno es que estarías construyendo los cimientos que permitirán desarrollar el resto mucho más rápido.

3. ¿Los cinco días son entre ambos o por cada integrante?
Son cinco días distintos por cada integrante.

La rúbrica, en la página 14, criterio F2, dice textualmente:

Todos los integrantes con commits propios en al menos cinco días distintos del período, mensajes descriptivos y trabajo integrado con ramas y pull requests.

Entrega3_requerimientos_y_rubrica.pdf
Por ejemplo, esto sería válido:

Día 1
Día 2
Día 3
Día 4
Día 5
Día 6
Día 7
Fila superior: tú. Fila inferior: tu compañero.
Tú

5/5 días

Tu compañero

5/5 días

No tienen que ser cinco días consecutivos ni necesariamente los mismos días. Tampoco se exige una cantidad determinada de horas diarias, pero los aportes deben ser reales.

Recuerda que también deben hacer push oportunamente y evitar concentrar más del 30% del trabajo en las últimas 48 horas.

4. ¿Qué te recomiendo hacer hoy?
Si tienes unas cuatro horas disponibles, intentaría completar el Hito 1 entero.

Primera hora

Express y configuración

Segunda hora

Modelos y relaciones

Tercera hora

Siembra y base de datos

Cuarta hora

Pruebas, documentación y push

Mientras tanto, tu compañero podría revisar los endpoints de la Entrega 2 y comenzar a preparar la autenticación.

En definitiva, trabajando cuatro horas hoy podrías dejar aproximadamente una cuarta parte del proyecto completo realizada tú solo. Eso sí, necesitaría revisar el repositorio actualizado para afinar la estimación y asegurar que no estén haciendo trabajo innecesario.
``````

### Prompt 4

okei vamos con el hito 1, este es mi repositorio: https://github.com/tilin67-67/udp-movie-reviewer

### Respuesta 4

``````
Perfecto, kimosabi. Ya pude acceder a tu repositorio udp-movie-reviewer (Cubes) y revisar la rama main, el README, la capa de servicios y los tres archivos JSON.

Vamos a construir el Hito 1 paso a paso, entendiendo qué estamos haciendo, respetando la pauta y evitando modificar archivos innecesariamente.

1. Diagnóstico de tu repositorio
tilin67-67/udp-movie-reviewer

Proyecto Cubes · Rama main
Frontend construido con Alpine.js, Tailwind y Vite

Capa de servicios en js/api.js

README con contrato de endpoints

10 películas en formato JSON

10 reseñas en formato JSON

5 usuarios en formato JSON

Documentación anterior del uso de IA

Backend todavía inexistente

Base de datos todavía inexistente

Autenticación real pendiente

Tenemos una buena base para comenzar. De hecho, ya tienen exactamente las 10 películas que exige la pauta para la siembra.

Archivos que podremos reutilizar
Archivo

Utilidad

mocks/peliculas.json

Sembrar películas

mocks/resenas.json

Sembrar reseñas

mocks/usuarios.json

Sembrar usuarios

js/api.js

Reutilizar lógica y validaciones

README.md

Contrato de la API

Problemas que detecté antes de empezar
Las reseñas identifican a su autor mediante su nombre, no mediante su ID. Tendremos que establecer una clave foránea para controlar correctamente los permisos.

Algunas fechas de las reseñas no cumplen el formato AAAA-MM-DD. Las normalizaremos al sembrar la base de datos.

Las contraseñas de prueba están en texto plano en los mocks. Utilizaremos bcrypt durante la siembra y evitaremos que esos archivos de usuarios se sirvan públicamente al integrar el frontend.

El README y la pauta nueva difieren en algunas rutas de autenticación y códigos HTTP. Tendremos que compatibilizar ambos contratos en el Hito 2.

Actualmente, .gitignore no excluye expresamente .env ni los archivos SQLite.

Ninguno de estos problemas impide comenzar el Hito 1.

2. Nuestra planificación del Hito 1
Progreso del Hito 1

0%

1.1 — Crear la rama e instalar dependencias
20 min

1.2 — Construir el servidor Express
25 min

1.3 — Conectar Sequelize y SQLite
20 min

1.4 — Construir los tres modelos
35 min

1.5 — Establecer las relaciones
20 min

1.6 — Construir el script de siembra
40 min

1.7 — Pruebas de funcionamiento
30 min

1.8 — Documentación y pull request
30 min
Tiempo estimado

3 h 40 min

La estimación es orientativa; todavía no hemos ejecutado el proyecto en tu computador.

3. Paso 1.1 — Preparar el entorno
Abre tu proyecto en Visual Studio Code y abre la terminal. Trabajaremos utilizando PowerShell.

A. Comprobar Node.js
Ejecuta:

node -v
npm -v

La pauta recomienda Node.js 22. Si no tienes instalada esa versión, conviene actualizar antes de continuar.

B. Crear tu rama de trabajo
Primero comprueba que no tengas cambios pendientes:

git status
git remote -v

Si está todo limpio y origin corresponde al repositorio correcto, ejecuta:

git switch main
git pull --ff-only origin main
git switch -c 067-hito1-backend

He elegido el nombre 067-hito1-backend para mantener una identificación similar a la que utilizabas anteriormente.

C. Crear el backend e instalar las dependencias
Desde la raíz del proyecto:

mkdir backend
cd backend
npm init -y

Ahora instala las tecnologías recomendadas en la pauta:

npm install express@5 sequelize@6 sqlite3@5 bcryptjs jsonwebtoken cors

¿Qué estamos instalando?

Dependencia

Para qué sirve

express

Construir el servidor y la API

sequelize

Trabajar con tablas y relaciones mediante JavaScript

sqlite3

Motor de base de datos

bcryptjs

Proteger las contraseñas mediante hash

jsonwebtoken

Gestionar sesiones reales

cors

Permitir la comunicación con el frontend

Configura el proyecto para utilizar módulos ES, igual que tu frontend:

npm pkg set "type=module"
npm pkg set "scripts.dev=node --env-file=.env --watch src/servidor.js"

D. Crear las carpetas iniciales
Estando dentro de backend/, ejecuta:

mkdir src
mkdir datos
mkdir scripts

Deberías tener lo siguiente:

 backend/

src/
datos/
scripts/
node_modules/
 package.json

 package-lock.json

4. Paso 1.2 — Configurar las variables de entorno
Dentro de backend/, crea un archivo llamado .env.example:

PUERTO=3000
JWT_SECRETO=reemplazar-por-un-secreto-local
JWT_EXPIRA=2h
ORIGEN_FRONTEND=http://localhost:5173
Ahora crea una copia:

Copy-Item .env.example .env

Genera un secreto local con este comando y reemplaza el valor de JWT_SECRETO únicamente en .env:

node --input-type=module -e "import {randomBytes} from 'node:crypto'; console.log(randomBytes(32).toString('hex'))"

En el .gitignore que ya existe en la raíz del repositorio, agrega al final:

# Backend
.env
backend/datos/*.sqlite
backend/datos/*.sqlite-*
No elimines nada de lo que ya contiene.

Importante: .env.example sí se sube a GitHub. .env nunca debe subirse.

5. Paso 1.3 — Crear nuestro primer servidor
Dentro de backend/src/, crea el archivo app.js.

// [IA] inicio · ia/2026-12-09_tilin67-67_hito1-backend.md
import express from 'express';
import cors from 'cors';

const app = express();

app.use(cors({
    origin: process.env.ORIGEN_FRONTEND
}));

app.use(express.json());

// Ruta temporal para comprobar el funcionamiento.
app.get('/api/estado', (req, res) => {
    res.status(200).json({
        data: {
            mensaje: 'Backend de Cubes funcionando'
        }
    });
});

export default app;
// [IA] fin

¿Qué hace cada cosa?
Código

Explicación

import express

Importa Express

const app = express()

Crea nuestra aplicación

app.use(cors(...))

Autoriza las peticiones desde nuestro frontend

express.json()

Permite recibir datos JSON

app.get()

Define una ruta que responde a peticiones GET

res.status(200)

Indica que la petición fue exitosa

res.json()

Devuelve una respuesta JSON

export default app

Permite utilizar la aplicación desde otro archivo

Ahora, en la misma carpeta, crea servidor.js:

// [IA] inicio · ia/2026-12-09_tilin67-67_hito1-backend.md
import app from './app.js';

const puerto = process.env.PUERTO;

app.listen(puerto, () => {
    console.log(`Servidor funcionando en http://localhost:${puerto}`);
});
// [IA] fin

Separamos ambos archivos porque la pauta exige una arquitectura organizada. app.js configura la aplicación y servidor.js se encarga de levantarla.

6. Primera prueba de funcionamiento
Desde la terminal, dentro de backend/, ejecuta:

npm run dev

Deberías obtener algo parecido a esto:

Terminal — Resultado esperado
PS ...\udp-movie-reviewer\backend> npm run dev

 > backend@1.0.0 dev
 > node --env-file=.env --watch src/servidor.js

Servidor funcionando en http://localhost:3000

Después, abre en tu navegador:

http://localhost:3000/api/estado

Deberías ver:

{
    "data": {
        "mensaje": "Backend de Cubes funcionando"
    }
}

Esta ruta es temporal y la retiraremos cuando tengamos los endpoints reales.

7. ¿Qué construiremos después?
El siguiente bloque será crear la base de datos utilizando los campos reales que encontré en tus archivos JSON.


Modelo relacional propuesto a partir de los JSON de tu repositorio.
Mantendremos la información original, agregando las claves foráneas necesarias y reemplazando la contraseña por su hash. No necesitamos inventar nuevos datos.

Por ahora realiza hasta la primera prueba de funcionamiento. No he modificado ningún archivo de tu repositorio ni realizado commits remotamente.

Antes de subir el código, recuerda que tendremos que registrar esta consulta completa en ia/2026-12-09_tilin67-67_hito1-backend.md, actualizar el índice de IA y subir el registro junto con el código en el mismo commit.

Cuando te aparezca el mensaje del servidor funcionando, envíame una captura o el resultado de la terminal y pasamos a Sequelize, SQLite y los modelos.
``````

### Prompt 5

estoy en este paso:
Copy-Item .env.example .env

me tiro comando invalido en consola, sera porque estamos en linux?, podemos rehacer este paso y de aqui continuar hacia abajo

### Respuesta 5

``````
Sí, kimosabi. Copy-Item es un comando exclusivo de PowerShell. Si estás utilizando Linux, WSL o Git Bash, debes utilizar cp.

Retomaremos desde ese punto y, de ahora en adelante, utilizaremos comandos compatibles con Linux. No necesitas repetir los pasos anteriores.

Paso 1. Copiar las variables de entorno
Asegúrate de estar dentro de backend/. Puedes comprobarlo con:

pwd

Ahora ejecuta:

cp .env.example .env

Para comprobar que se creó correctamente:

ls -la

Deberían aparecer ambos archivos:

 backend/

 .env
Configuración privada

 .env.example
Plantilla pública

 package.json

 package-lock.json

 node_modules/

 src/

 datos/

 scripts/

El parámetro -a permite visualizar archivos ocultos, como .env.

Paso 2. Generar el secreto JWT
Ejecuta el siguiente comando:

node --input-type=module -e "import {randomBytes} from 'node:crypto'; console.log(randomBytes(32).toString('hex'))"

Esto generará una cadena aleatoria de 64 caracteres.

Copia esa cadena y abre el archivo .env desde Visual Studio Code.

PUERTO=3000
JWT_SECRETO=PEGA_AQUI_EL_SECRETO_GENERADO
JWT_EXPIRA=2h
ORIGEN_FRONTEND=http://localhost:5173
Reemplaza únicamente PEGA_AQUI_EL_SECRETO_GENERADO por el resultado del comando.

Variable

Función

PUERTO

Puerto donde funcionará el backend

JWT_SECRETO

Clave privada para firmar y verificar tokens

JWT_EXPIRA

Duración de la sesión

ORIGEN_FRONTEND

Dirección autorizada del frontend

No modifiques el secreto de .env.example ni compartas el secreto generado.

Paso 3. Modificar el .gitignore
Regresa visualmente a la raíz del proyecto en el explorador de Visual Studio Code.

Busca el archivo .gitignore que ya existe y agrega al final:

# Backend
.env
backend/datos/*.sqlite
backend/datos/*.sqlite-*
No borres su contenido anterior.

Para comprobar que Git ignora correctamente el archivo privado, ejecuta desde la carpeta backend/:

git check-ignore -v .env

Si aparece la regla correspondiente del .gitignore, está funcionando.

Paso 4. Crear app.js
Dentro de backend/src/, crea un archivo llamado app.js.

Pega lo siguiente:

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

¿Qué estamos haciendo?
Instrucción

Función

import express

Importamos Express

import cors

Importamos CORS

express()

Creamos la aplicación

app.use()

Incorporamos middlewares

express.json()

Permitimos recibir datos JSON

app.get()

Creamos una ruta GET

req

Petición recibida

res

Respuesta que enviamos

res.status(200)

Indicamos que todo salió correctamente

export default app

Exportamos la aplicación

La ruta /api/estado solamente nos servirá para comprobar que el servidor funciona. La eliminaremos posteriormente.

Paso 5. Crear servidor.js
Dentro de backend/src/, crea otro archivo llamado servidor.js.

// [IA] inicio · ia/2026-12-09_tilin67-67_hito1-backend.md
import app from './app.js';

const puerto = Number(process.env.PUERTO);

app.listen(puerto, () => {
    console.log(`Servidor funcionando en http://localhost:${puerto}`);
});
// [IA] fin

La diferencia entre ambos archivos es fundamental:

.env

Almacena la configuración
servidor.js

Inicia el servidor en el puerto 3000
app.js

Configura Express, middlewares y rutas
Respuesta HTTP

El navegador recibe los datos
Paso 6. Comprobar la estructura
En este punto deberías tener:

backend/
├── .env
├── .env.example
├── package.json
├── package-lock.json
├── node_modules/
├── datos/
├── scripts/
└── src/
    ├── app.js
    └── servidor.js
Comprueba también que en el package.json del backend tengas configurado:

"type": "module",
"scripts": {
    "dev": "node --env-file=.env --watch src/servidor.js"
}

No reemplaces todo el package.json, ya que contiene las dependencias que instalamos anteriormente.

Paso 7. Levantar el servidor
Desde la terminal, estando dentro de backend/, ejecuta:

npm run dev

El resultado esperado es:

Terminal Linux
usuario@linux:~/udp-movie-reviewer/backend$ npm run dev

> backend@1.0.0 dev
> node --env-file=.env --watch src/servidor.js

Servidor funcionando en http://localhost:3000

Ahora abre en tu navegador:

http://localhost:3000/api/estado

Deberías recibir:

{
    "data": {
        "mensaje": "Backend de Cubes funcionando"
    }
}

También puedes comprobarlo desde una segunda terminal utilizando:

curl http://localhost:3000/api/estado

Para detener el servidor, presiona Ctrl + C.

Progreso del Hito 1
Marca los pasos conforme los vayas completando.

Hito 1

13%
2 de 16 tareas completadas (no ponderadas por dificultad)

Instalar dependencias

Crear estructura inicial

Configurar .env y .env.example

Configurar .gitignore

Crear app.js

Crear servidor.js

Comprobar funcionamiento de Express

Configurar Sequelize y SQLite

Crear modelo Usuario

Crear modelo Pelicula

Crear modelo Resena

Establecer relaciones

Crear script de siembra

Realizar pruebas de base de datos

Actualizar README

Documentar IA, commit y pull request
Cuando confirmemos que Express funciona, pasaremos a la parte más interesante: crear la base de datos con Sequelize y SQLite, construir las tres tablas de Cubes y establecer sus relaciones, aplicando lo que aprendiste en Bases de Datos.
``````

### Prompt 6

"No se puede obtener /"
https://cuddly-giggle-77rgv65p59w52qrj-3000.app.github.dev/

### Respuesta 6

``````
¡Perfecto, kimosabi! Eso es una buena señal. Tu servidor Express está funcionando, pero estás intentando acceder a la ruta raíz /, que todavía no hemos definido.

Además, veo que estás trabajando en GitHub Codespaces, por lo que utilizaremos Linux de ahora en adelante.

1. Accede a la ruta correcta
En lugar de entrar a la dirección principal, agrega /api/estado al final.

Probar el backend de Cubes

Deberías obtener:

{
    "data": {
        "mensaje": "Backend de Cubes funcionando"
    }
}

2. ¿Por qué ocurre esto?
En nuestro app.js definimos únicamente esta ruta:

app.get('/api/estado', (req, res) => {
    res.status(200).json({
        data: {
            mensaje: 'Backend de Cubes funcionando'
        }
    });
});

Por lo tanto:

Ruta

Resultado esperado

/

❌ 404 — Ruta no definida

/api/estado

✅ 200 — Backend funcionando

/api/peliculas

❌ Todavía no implementada

/api/resenas

❌ Todavía no implementada

No necesitas modificar ningún código para solucionar esto.

3. Progreso actual
Hito 1

38% aprox.
Instalación de dependencias
Estructura de carpetas
Variables de entorno
Configuración de .gitignore
Creación de app.js
Creación de servidor.js
 Confirmar respuesta de /api/estado

Conexión Sequelize y SQLite
Modelos
Relaciones
Script de siembra
Pruebas
Documentación y entrega
Avance estimado, suponiendo que completaste los pasos anteriores.
Entra al enlace que te dejé arriba. Si aparece el JSON esperado, damos por superada la construcción del servidor y pasamos directamente a crear nuestra base de datos con Sequelize y SQLite.
``````

## Qué se incorporó al proyecto
- `backend/src/app.js`: aplicación Express con `cors` (origen tomado de `ORIGEN_FRONTEND`), `express.json()` y una ruta temporal `GET /api/estado`. El código de la respuesta 4 y el de la respuesta 5 es el mismo.
- `backend/src/servidor.js`: se usó la versión de la respuesta 5, que convierte el puerto con `Number(process.env.PUERTO)`. Reemplaza a la versión de la respuesta 4, que usaba `process.env.PUERTO` sin convertir. Más adelante este archivo fue modificado en el registro `2026-12-09_tilin67-67_modelos-siembra.md`.
- `backend/.env.example` con las variables `PUERTO`, `JWT_SECRETO`, `JWT_EXPIRA` y `ORIGEN_FRONTEND`, y un `.env` local copiado de él con un secreto generado con `node`. El `.env` no se sube a GitHub.
- `.gitignore` con las reglas `.env`, `backend/datos/*.sqlite` y `backend/datos/*.sqlite-*`.
- `backend/package.json`: `"type": "module"` y el script `dev` (`node --env-file=.env --watch src/servidor.js`).
- Error al aplicar la respuesta 4: el paso de copiar las variables usaba `Copy-Item`, que es de PowerShell, y en la consola de mi Codespace (Linux) dio comando inválido. La respuesta 5 lo corrigió con `cp .env.example .env`.
- Las estimaciones de tiempo y el reparto del trabajo de las respuestas 1 a 3 son solo planificación y no entraron como código.
- Solo `app.js` y `servidor.js` tienen marcas `[IA]`, porque los archivos de configuración no llevan marcas en las respuestas.


## Verificación

**Cómo lo probé**
- Al ejecutar `Copy-Item .env.example .env` la consola me dio comando inválido, y seguí con los comandos de Linux de la respuesta 5.
- Levanté el servidor con `npm run dev` en GitHub Codespaces. Al abrir la dirección raíz del servidor apareció "No se puede obtener /", y al entrar a `/api/estado` apareció el JSON esperado con el mensaje "Backend de Cubes funcionando".

**Qué entiendo del código**
- `const app = express()` crea la aplicación. `app.use(cors({ origin: process.env.ORIGEN_FRONTEND }))` hace que el navegador solo permita llamadas a la API desde el origen del frontend (`http://localhost:5173`), y `express.json()` convierte el cuerpo JSON de cada petición en `req.body`.
- `app.get('/api/estado', ...)` define una ruta GET que responde con código 200 y `{ data: { mensaje } }`. Es temporal, para comprobar que el servidor funciona. Por eso la raíz `/` da 404: no hay ninguna ruta definida ahí.
- `export default app` permite separar la configuración (`app.js`) del arranque (`servidor.js`), como pide la pauta para ordenar la arquitectura.
- En `servidor.js`, `Number(process.env.PUERTO)` convierte a número el puerto, porque las variables de entorno siempre llegan como texto, y `app.listen(puerto, ...)` deja el servidor escuchando.
- `node --env-file=.env` carga las variables del archivo `.env` y `--watch` reinicia el servidor cada vez que guardo un archivo.
- El `.env` guarda la configuración privada, como el secreto con el que se firmarán los tokens, y por eso está en `.gitignore`. El `.env.example` es la plantilla pública sin secretos.
- `"type": "module"` en `package.json` permite usar `import` y `export` en vez de `require`.