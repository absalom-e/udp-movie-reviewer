# Base de datos con Sequelize y SQLite: modelos, relaciones y script de siembra

- **Fecha:** 2026-12-09

- **Integrante:** Moises Collarte (@tilin67-67)

- **Herramienta y modelo:** ChatGPT (GPT-6.2 en alto)

- **Enlace a la conversación:** (no disponible)

- **Archivos afectados:** backend/src/db.js, backend/src/modelos/Usuario.js, backend/src/modelos/Pelicula.js, backend/src/modelos/Resena.js, backend/src/modelos/index.js, backend/scripts/sembrar.js, backend/src/servidor.js, backend/package.json (script `sembrar`)


## Objetivo

Continuación de la conversación del registro `2026-12-09_tilin67-67_hito1-backend.md`. Una vez funcionando el servidor Express, necesitaba conectar la base de datos SQLite con Sequelize, crear los modelos Usuario, Película y Reseña con sus relaciones, y escribir el script `npm run sembrar` que carga en la base los datos de los JSON de `mocks/` con las contraseñas protegidas con bcrypt, como pide el Hito 1 de la Entrega 3.

El prompt 1 ("si aparece") confirma la prueba de `/api/estado` del registro anterior.

## Conversación (texto completo, sin editar)

### Prompt 1

si aparece

### Respuesta 1

``````
Excelente, kimosabi. Express está funcionando correctamente. Ya superamos la primera parte del Hito 1.

Ahora vamos a construir la base de datos real de Cubes. Esta parte tiene bastante relación con lo que aprendiste en Bases de Datos, solo que utilizaremos JavaScript en lugar de escribir directamente en SQL.

Progreso actual
Instalación de dependencias
Configuración del entorno
Servidor Express funcionando
Conexión con SQLite
Creación de modelos
Relaciones entre modelos
Siembra de datos
 Pruebas y documentación final

Siguiente bloque: base de datos completa.
Paso 8. Configurar Sequelize y SQLite
Primero, detén el servidor con Ctrl + C.

Dentro de backend/src/, crea un archivo llamado db.js.

// [IA] inicio · ia/2026-12-09_tilin67-67_modelos-siembra.md
import { Sequelize } from 'sequelize';
import { fileURLToPath } from 'node:url';
import { mkdirSync } from 'node:fs';

const carpetaDatos = new URL('../datos/', import.meta.url);

mkdirSync(carpetaDatos, { recursive: true });

const db = new Sequelize({
    dialect: 'sqlite',
    storage: fileURLToPath(
        new URL('app.sqlite', carpetaDatos)
    ),
    logging: false
});

export default db;
// [IA] fin

¿Qué hace este archivo?
Instrucción

Función

Sequelize

Importa el ORM

mkdirSync

Crea la carpeta de datos si no existe

dialect: 'sqlite'

Define el motor de base de datos

storage

Define dónde se almacena la base de datos

logging: false

Evita mostrar cada consulta SQL en consola

export default db

Permite utilizar la conexión desde otros archivos

La base de datos será un archivo llamado app.sqlite dentro de backend/datos/.

A diferencia de PostgreSQL, no necesitamos levantar otro servidor para gestionar la base de datos.

Paso 9. Crear los modelos
Dentro de backend/src/, crea una carpeta llamada modelos.

Puedes hacerlo desde la terminal, estando dentro de backend/:

mkdir -p src/modelos

Utilizaremos los campos reales de los JSON que revisé en tu repositorio.


Modelo relacional de Cubes.
9.1. Modelo Usuario
Crea backend/src/modelos/Usuario.js.

// [IA] inicio · ia/2026-12-09_tilin67-67_modelos-siembra.md
import { DataTypes } from 'sequelize';
import db from '../db.js';

const Usuario = db.define('Usuario', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    nombre: {
        type: DataTypes.STRING,
        allowNull: false,
        validate: {
            notEmpty: true
        }
    },
    correo: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true,
        validate: {
            isEmail: true
        }
    },
    claveHash: {
        type: DataTypes.STRING,
        allowNull: false
    },
    rol: {
        type: DataTypes.STRING,
        allowNull: false,
        defaultValue: 'usuario',
        validate: {
            isIn: [[
                'usuario',
                'administrador',
                'Evaluador',
                'Critico Senior',
                'Critico Junior'
            ]]
        }
    },
    reputacion: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 10,
        validate: {
            min: 0
        }
    }
}, {
    tableName: 'usuarios',
    timestamps: false,
    defaultScope: {
        attributes: {
            exclude: ['claveHash']
        }
    }
});

export default Usuario;
// [IA] fin

Fíjate en que conservamos los roles que ya existen en tu proyecto.

Equivalencia con SQL
Lo que acabamos de hacer es conceptualmente equivalente a crear una tabla mediante:

CREATE TABLE usuarios (
    id INTEGER PRIMARY KEY,
    nombre VARCHAR(255) NOT NULL,
    correo VARCHAR(255) NOT NULL UNIQUE,
    claveHash VARCHAR(255) NOT NULL,
    rol VARCHAR(255) NOT NULL,
    reputacion INTEGER NOT NULL
);

La diferencia es que Sequelize se encarga de generar la tabla y proporciona validaciones adicionales.

Sequelize

Equivalencia o función

primaryKey: true

PRIMARY KEY

allowNull: false

NOT NULL

unique: true

UNIQUE

autoIncrement: true

ID autoincremental

defaultValue

DEFAULT

validate

Validaciones del ORM

defaultScope

Configuración predeterminada de las consultas

defaultScope ayuda a evitar que el hash de la contraseña aparezca en las consultas normales de usuarios. Más adelante, durante el login, accederemos expresamente a ese campo para comprobar la contraseña.

9.2. Modelo Película
Crea backend/src/modelos/Pelicula.js.

// [IA] inicio · ia/2026-12-09_tilin67-67_modelos-siembra.md
import { DataTypes } from 'sequelize';
import db from '../db.js';

const Pelicula = db.define('Pelicula', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    titulo: {
        type: DataTypes.STRING,
        allowNull: false,
        validate: {
            notEmpty: true
        }
    },
    director: {
        type: DataTypes.STRING,
        allowNull: false,
        validate: {
            notEmpty: true
        }
    },
    anio: {
        type: DataTypes.INTEGER,
        allowNull: false,
        validate: {
            min: 1888
        }
    },
    genero: {
        type: DataTypes.STRING,
        allowNull: false,
        validate: {
            notEmpty: true
        }
    },
    calificacion: {
        type: DataTypes.FLOAT,
        allowNull: false,
        validate: {
            min: 0,
            max: 10
        }
    },
    sinopsis: {
        type: DataTypes.TEXT,
        allowNull: false
    },
    poster: {
        type: DataTypes.STRING,
        allowNull: false
    }
}, {
    tableName: 'peliculas',
    timestamps: false
});

export default Pelicula;
// [IA] fin

Este modelo contiene los mismos campos que tu archivo mocks/peliculas.json. Por eso no será necesario cambiar la estructura de las películas que utiliza el frontend.

9.3. Modelo Reseña
Crea backend/src/modelos/Resena.js.

// [IA] inicio · ia/2026-12-09_tilin67-67_modelos-siembra.md
import { DataTypes } from 'sequelize';
import db from '../db.js';

const Resena = db.define('Resena', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    peliculaId: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    autorId: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    calificacion: {
        type: DataTypes.FLOAT,
        allowNull: false,
        validate: {
            min: 0,
            max: 10
        }
    },
    comentario: {
        type: DataTypes.TEXT,
        allowNull: false,
        validate: {
            notEmpty: true
        }
    },
    fecha: {
        type: DataTypes.DATEONLY,
        allowNull: false,
        defaultValue: DataTypes.NOW
    }
}, {
    tableName: 'resenas',
    timestamps: false
});

export default Resena;
// [IA] fin

Aquí tenemos un cambio importante respecto a la Entrega 2.

Antes tenías:

{
    "id": 1,
    "peliculaId": 1,
    "autor": "Anton Ego",
    "calificacion": 8.9
}

Ahora almacenaremos:

{
    "id": 1,
    "peliculaId": 1,
    "autorId": 4,
    "calificacion": 8.9
}

El ID 4 corresponde realmente a Anton Ego en tu archivo de usuarios.

De esta manera podremos identificar quién creó una reseña, incluso si posteriormente cambia su nombre. Cuando implementemos la API, recuperaremos el nombre del autor mediante su relación para mantener la compatibilidad con el frontend.

Paso 10. Establecer las relaciones
Dentro de backend/src/modelos/, crea index.js.

// [IA] inicio · ia/2026-12-09_tilin67-67_modelos-siembra.md
import Usuario from './Usuario.js';
import Pelicula from './Pelicula.js';
import Resena from './Resena.js';

Usuario.hasMany(Resena, {
    foreignKey: 'autorId',
    as: 'resenas',
    onDelete: 'RESTRICT'
});

Resena.belongsTo(Usuario, {
    foreignKey: 'autorId',
    as: 'usuario'
});

Pelicula.hasMany(Resena, {
    foreignKey: 'peliculaId',
    as: 'resenas',
    onDelete: 'CASCADE'
});

Resena.belongsTo(Pelicula, {
    foreignKey: 'peliculaId',
    as: 'pelicula'
});

export { Usuario, Pelicula, Resena };
// [IA] fin

¿Cómo funcionan estas relaciones?

Ejemplo con algunas de las reseñas reales de Anton Ego.
hasMany: un usuario puede tener muchas reseñas.

belongsTo: cada reseña pertenece a un usuario.

foreignKey: indica la clave foránea.

as: permite asignarle un nombre a la relación.

RESTRICT: evita eliminar un usuario que todavía tiene reseñas.

CASCADE: al eliminar una película, también se eliminan sus reseñas asociadas.

He elegido estas dos últimas políticas para mantener la integridad referencial. Son decisiones de diseño que podremos revisar si su proyecto requiere otro comportamiento.

Paso 11. Crear el script de siembra
La siembra consiste en poblar automáticamente la base de datos con los datos que ya tenemos en los JSON.

usuarios.json

peliculas.json

resenas.json

sembrar.js

Lee los JSON, genera hashes y relaciona los datos
app.sqlite

5 usuarios · 10 películas · 10 reseñas
Crea el archivo backend/scripts/sembrar.js.

// [IA] inicio · ia/2026-12-09_tilin67-67_modelos-siembra.md
import { readFile } from 'node:fs/promises';
import bcrypt from 'bcryptjs';

import db from '../src/db.js';
import {
    Usuario,
    Pelicula,
    Resena
} from '../src/modelos/index.js';

async function leerJSON(archivo) {
    const ruta = new URL(
        `../../mocks/${archivo}`,
        import.meta.url
    );

    const contenido = await readFile(ruta, 'utf8');

    return JSON.parse(contenido);
}

function normalizarFecha(fecha) {
    const [anio, mes, dia] = fecha.split('-');

    return `${anio}-${mes.padStart(2, '0')}-${dia.padStart(2, '0')}`;
}

async function sembrar() {
    try {
        const usuarios = await leerJSON('usuarios.json');
        const peliculas = await leerJSON('peliculas.json');
        const resenas = await leerJSON('resenas.json');

        await db.sync({ force: true });

        await db.transaction(async (transaction) => {
            // Sembrar usuarios con contraseñas protegidas.
            for (const usuario of usuarios) {
                const { clave, ...datos } = usuario;

                const claveHash = await bcrypt.hash(clave, 10);

                await Usuario.create({
                    ...datos,
                    correo: datos.correo.trim().toLowerCase(),
                    claveHash
                }, { transaction });
            }

            // Sembrar películas.
            await Pelicula.bulkCreate(peliculas, {
                validate: true,
                transaction
            });

            // Sembrar reseñas relacionadas con sus autores.
            for (const resena of resenas) {
                const { autor, fecha, ...datos } = resena;

                const usuario = usuarios.find(
                    u => u.nombre === autor
                );

                if (!usuario) {
                    throw new Error(
                        `Autor no encontrado: ${autor}`
                    );
                }

                await Resena.create({
                    ...datos,
                    autorId: usuario.id,
                    fecha: normalizarFecha(fecha)
                }, { transaction });
            }
        });

        console.log('Base de datos sembrada correctamente.');
        console.log(`Usuarios: ${await Usuario.count()}`);
        console.log(`Películas: ${await Pelicula.count()}`);
        console.log(`Reseñas: ${await Resena.count()}`);

    } catch (error) {
        console.error('Error durante la siembra:', error.message);
        process.exitCode = 1;
    } finally {
        await db.close();
    }
}

sembrar();
// [IA] fin

Las instrucciones más importantes
Instrucción

¿Qué hace?

readFile()

Lee los archivos JSON

JSON.parse()

Transforma texto JSON en objetos JavaScript

db.sync()

Genera las tablas de los modelos

force: true

Elimina y recrea las tablas

bcrypt.hash(clave, 10)

Genera el hash de la contraseña

Usuario.create()

Inserta un usuario

Pelicula.bulkCreate()

Inserta múltiples películas

usuarios.find()

Busca al autor original de la reseña

db.transaction()

Agrupa las inserciones en una transacción

db.close()

Cierra la conexión

Recuerda que en Bases de Datos utilizábamos INSERT INTO. Aquí Sequelize realiza esa operación por nosotros.

La función normalizarFecha() corrige las fechas que encontré en tus mocks, por ejemplo:

2025-8-01 → 2025-08-01.

2016-8-31 → 2016-08-31.

2025-12-4 → 2025-12-04.

También normalizamos los correos a minúsculas para facilitar posteriormente el login y la detección de correos duplicados.

Advertencia: ejecutar la siembra elimina los datos existentes de la base de datos y vuelve a cargar los originales. Es precisamente el comportamiento que solicita la pauta.

Paso 12. Ejecutar la siembra
Desde la terminal, dentro de backend/, ejecuta:

npm pkg set "scripts.sembrar=node --env-file=.env scripts/sembrar.js"

Con esto agregamos un nuevo comando al package.json.

Ahora ejecuta:

npm run sembrar

El resultado esperado es:

Terminal Codespaces
$ npm run sembrar

> backend@1.0.0 sembrar
> node --env-file=.env scripts/sembrar.js

Base de datos sembrada correctamente.
Usuarios: 5
Películas: 10
Reseñas: 10

Si aparecen esos tres valores, significa que hemos conseguido almacenar correctamente los 25 registros originales del proyecto.

Paso 13. Conectar el servidor con la base de datos
Ahora modifica el archivo backend/src/servidor.js que creamos anteriormente. Déjalo así:

// [IA] inicio · ia/2026-12-09_tilin67-67_modelos-siembra.md
import app from './app.js';
import db from './db.js';

const puerto = Number(process.env.PUERTO);

try {
    await db.authenticate();

    console.log('Base de datos conectada correctamente.');

    app.listen(puerto, () => {
        console.log(
            `Servidor funcionando en http://localhost:${puerto}`
        );
    });

} catch (error) {
    console.error(
        'No se pudo conectar con la base de datos:',
        error.message
    );

    process.exitCode = 1;
}
// [IA] fin

La diferencia es que ahora comprobamos la conexión con la base de datos antes de levantar el servidor.

Ejecuta nuevamente:

npm run dev

Deberías recibir:

Base de datos conectada correctamente.
Servidor funcionando en http://localhost:3000

Paso 14. Comprobar la estructura final
Tu carpeta backend debería verse así:

backend/
├── .env
├── .env.example
├── package.json
├── package-lock.json
├── node_modules/
├── datos/
│   └── app.sqlite
├── scripts/
│   └── sembrar.js
└── src/
    ├── app.js
    ├── db.js
    ├── servidor.js
    └── modelos/
        ├── Usuario.js
        ├── Pelicula.js
        ├── Resena.js
        └── index.js
¿Cuánto nos faltaría del Hito 1?
Progreso del Hito 1

44%

Instalar dependencias

Crear estructura inicial

Configurar variables de entorno

Configurar .gitignore

Crear app.js

Crear servidor.js

Comprobar Express

Configurar Sequelize y SQLite

Crear modelo Usuario

Crear modelo Pelicula

Crear modelo Resena

Establecer relaciones

Ejecutar siembra correctamente

Realizar pruebas de base de datos

Actualizar README

Documentar IA, commit y pull request
7 de 16 tareas completadas. Todas las tareas tienen el mismo peso en este indicador.
Cuando termines los pasos de esta respuesta, tendremos aproximadamente el 81% de las tareas del Hito 1 completadas, quedando principalmente las pruebas, la documentación y la subida a GitHub.

Todavía no he ejecutado este código en tu Codespace, por lo que debemos confirmar los resultados antes de darlo por válido. Tampoco he realizado cambios remotos en tu repositorio.

Realiza los pasos hasta ejecutar npm run sembrar y envíame el resultado de la terminal. Después comprobaremos las relaciones, la protección de contraseñas y prepararemos el commit con toda la documentación de IA correspondiente.
``````

### Prompt 2

la estructura final se ve igual

### Respuesta 2

``````
Perfecto, kimosabi. Si la estructura coincide, ya tenemos construida prácticamente toda la parte técnica del Hito 1. Ahora debemos verificar que no solamente existan los archivos, sino que funcionen correctamente.

Progreso del Hito 1
Avance estimado, pendiente de validación
80%
Servidor Express
Variables de entorno
Configuración de Sequelize y SQLite
Modelo Usuario
Modelo Pelicula
Modelo Resena
Relaciones entre modelos
Script de siembra
Validación de la base de datos
Actualizar README
Documentación del uso de IA
Commit, push y pull request
Paso 15. Verificar que la siembra funcionó
Abre otra terminal o detén el servidor con Ctrl + C.

Desde la carpeta backend/, ejecuta:

npm run sembrar

Deberías obtener:

Base de datos sembrada correctamente.
Usuarios: 5
Películas: 10
Reseñas: 10

Recuerda que la siembra reinicia la base de datos.

Paso 16. Comprobar las tablas y relaciones
Vamos a realizar una prueba más profunda, sin necesidad de crear archivos adicionales.

Copia y pega todo este bloque directamente en la terminal, estando dentro de backend/:

node --env-file=.env --input-type=module <<'JS'
import db from './src/db.js';
import { Usuario, Pelicula, Resena } from './src/modelos/index.js';

try {
    await db.authenticate();

    console.log('Usuarios:', await Usuario.count());
    console.log('Películas:', await Pelicula.count());
    console.log('Reseñas:', await Resena.count());

    const resena = await Resena.findByPk(1, {
        include: [
            { model: Usuario, as: 'usuario' },
            { model: Pelicula, as: 'pelicula' }
        ]
    });

    console.log('Autor:', resena.usuario.nombre);
    console.log('Película:', resena.pelicula.titulo);
    console.log('Calificación:', resena.calificacion);
} finally {
    await db.close();
}
JS

El resultado esperado, según los datos originales de tu repositorio, es:

Usuarios: 5
Películas: 10
Reseñas: 10
Autor: Anton Ego
Película: Avengers : Endgame.
Calificación: 8.9

¿Qué estamos comprobando?
La instrucción include de Sequelize funciona de manera similar a un JOIN de SQL.


Si conseguimos recuperar correctamente el nombre del usuario y el título de la película, significa que las relaciones están funcionando.

Paso 17. Comprobar la protección de contraseñas
Ejecuta este otro bloque:

node --env-file=.env --input-type=module <<'JS'
import bcrypt from 'bcryptjs';
import db from './src/db.js';
import { Usuario } from './src/modelos/index.js';

try {
    const usuario = await Usuario.unscoped().findByPk(1);

    const coincide = await bcrypt.compare(
        'admin1234',
        usuario.claveHash
    );

    const usuarioPublico = await Usuario.findByPk(1);

    console.log('Contraseña válida:', coincide);
    console.log('Hash protegido:', usuarioPublico.claveHash === undefined);
    console.log('Contraseña no almacenada en texto plano:',
        usuario.claveHash !== 'admin1234'
    );
} finally {
    await db.close();
}
JS

Resultado esperado:

Contraseña válida: true
Hash protegido: true
Contraseña no almacenada en texto plano: true

Esto verifica el hash de la cuenta de prueba y que las consultas normales no lo devuelven. Más adelante comprobaremos también que ninguna respuesta de la API exponga ese campo.

Paso 18. Comprobar que no subiremos archivos privados
Ejecuta:

git check-ignore -v .env datos/app.sqlite

Ambos archivos deberían aparecer como ignorados.

Después:

git ls-files -- .env datos/app.sqlite

Este último comando no debería devolver nada, porque ninguno de estos archivos debe estar registrado en Git.

¿Cuánto nos queda?
Tarea pendiente

Tiempo estimado

Ejecutar estas pruebas

5–10 min

Actualizar README

10–15 min

Documentar las consultas de IA

15–25 min

Commit, push y pull request

5–10 min

Total

35–60 min

Envíame los resultados de las pruebas anteriores. Si todo funciona como esperamos, pasaremos directamente a actualizar tu README y documentar las consultas de IA, para cerrar oficialmente el Hito 1 cumpliendo la rúbrica.
``````

## Qué se incorporó al proyecto
- `backend/src/db.js`: conexión de Sequelize a SQLite, con el archivo `backend/datos/app.sqlite`.
- `backend/src/modelos/Usuario.js`, `Pelicula.js` y `Resena.js`: los tres modelos, con los campos de los JSON de `mocks/`. `Usuario` guarda `claveHash` en vez de la contraseña y la oculta con un `defaultScope`, y `Resena` guarda `autorId` en vez del nombre del autor.
- `backend/src/modelos/index.js`: las relaciones entre los tres modelos. Un usuario tiene muchas reseñas (`RESTRICT`) y una película tiene muchas reseñas (`CASCADE`).
- `backend/scripts/sembrar.js` y el script `sembrar` de `package.json`: recrean las tablas, cargan los JSON, aplican `bcrypt` a las contraseñas, normalizan las fechas de las reseñas y relacionan cada reseña con su autor por nombre.
- `backend/src/servidor.js`: se reemplazó la versión del registro `2026-12-09_tilin67-67_hito1-backend.md` por la de la respuesta 1 de este registro, que además comprueba la conexión con la base de datos antes de levantar el servidor.
- Los pasos 15 a 18 de la respuesta 2 (comprobar la siembra, las relaciones, el hash y que `.env` y `app.sqlite` no se suban) son comandos de prueba y no se incorporaron como código.


## Verificación

**Cómo lo probé**
- Comparé la estructura de la carpeta `backend/` con la que muestra la respuesta, y es igual.
- Probe las comprobaciones que me dijo la ia, y en todas obtuve lo esperado.

**Qué entiendo del código**
- `db.js` crea la conexión con `new Sequelize({ dialect: 'sqlite', storage })`. SQLite guarda todo en un solo archivo (`backend/datos/app.sqlite`), así que no hace falta levantar un servidor de base de datos. `mkdirSync` crea la carpeta `datos/` si no existe y `logging: false` evita imprimir cada consulta SQL.
- `db.define('Usuario', {...}, { tableName })` define una tabla. `primaryKey` y `autoIncrement` son la clave primaria autoincremental, `allowNull: false` es `NOT NULL`, `unique: true` es `UNIQUE` y `defaultValue` es `DEFAULT`. `validate` (`isEmail`, `min`, `max`, `isIn`, `notEmpty`) son las validaciones del ORM antes de guardar. `timestamps: false` evita que Sequelize agregue las columnas `createdAt` y `updatedAt`.
- En `Usuario`, `defaultScope: { attributes: { exclude: ['claveHash'] } }` hace que las consultas normales no devuelvan el hash de la contraseña. Para el login habrá que pedirlo expresamente con `Usuario.unscoped()`.
- En `Resena`, `peliculaId` y `autorId` son las claves foráneas, y `fecha` es de tipo `DATEONLY` (solo año-mes-día).
- En `modelos/index.js`, `hasMany` y `belongsTo` declaran los dos lados de cada relación uno a muchos, `foreignKey` indica la columna que las une y `as` es el nombre con el que luego uso `include`. `onDelete: 'RESTRICT'` impide borrar un usuario que tiene reseñas y `onDelete: 'CASCADE'` borra las reseñas de una película cuando se elimina la película.
- En `sembrar.js`, `leerJSON` lee los archivos de `mocks/` y `JSON.parse` los convierte en objetos. `db.sync({ force: true })` borra y recrea todas las tablas, y por eso cada siembra empieza de cero.
- Dentro de `db.transaction(...)` todas las inserciones forman una sola unidad: si una falla, se deshace todo y la base no queda a medias.
- A cada usuario se le separa `clave` del resto con `const { clave, ...datos }`, se genera `bcrypt.hash(clave, 10)` y se guarda solo `claveHash`. El correo se guarda en minúsculas para facilitar el login y detectar correos duplicados.
- `Pelicula.bulkCreate(peliculas, { validate: true })` inserta las películas de una vez validándolas. Para cada reseña se busca al autor por su nombre con `usuarios.find` y se guarda su `id` como `autorId`; `normalizarFecha` rellena con ceros el mes y el día (por ejemplo `2025-8-01` pasa a `2025-08-01`).
- Si algo falla, `process.exitCode = 1` marca el error, y `finally { await db.close() }` cierra la conexión en cualquier caso.
- En `servidor.js`, `await db.authenticate()` comprueba que la base responde antes de ejecutar `app.listen`; el `await` en la parte superior del archivo funciona porque el proyecto usa módulos ES.