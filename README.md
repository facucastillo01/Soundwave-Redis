SoundWave + Redis

Aplicación de catálogo de música con paginación y caché.

¿Qué hace?


Muestra un catálogo de canciones de a 20 por página (paginación)
Usa Redis como caché para no consultar PostgreSQL en cada request (patrón Cache-Aside)
Si la página ya fue pedida antes, Redis la sirve directo desde RAM sin tocar la base de datos


Tecnologías


Backend: Node.js + Express
Base de datos: PostgreSQL
Caché: Redis
Frontend: HTML + Bootstrap


Cómo correrlo

1. Instalar dependencias

bashcd backend
npm install

2. Configurar la conexión en backend/app.js

jsconst pool = new Pool({
  user: 'postgres',
  host: 'localhost',       // o el nombre de tu servidor
  database: 'soundwave_db',
  password: 'tu_password',
  port: 5432
});

const url = "redis://127.0.0.1:6379"; // ajustar puerto si es necesario

3. Asegurarse de que Redis esté corriendo

bashredis-cli ping  // tiene que responder PONG

4. Arrancar el backend

bashnode app.js

5. Abrir el frontend

Abrir frontend/index.html con Live Server.

Cómo funciona el Cache-Aside


El frontend pide /api/catalogo?page=1&limit=20
El backend busca la clave catalogo:page:1:limit:20 en Redis
Si existe → responde desde Redis 
Si no existe → consulta PostgreSQL, guarda el resultado en Redis con TTL de 60 segundos, y responde
La próxima vez que se pida la misma página, Redis responde sin tocar la DB


Estructura del proyecto

├── backend/
│   ├── app.js          # Servidor Express con rutas y lógica de caché
│   └── package.json
└── frontend/
    ├── index.html      # Interfaz de usuario
    └── app.js          # Lógica de paginación y fetch
