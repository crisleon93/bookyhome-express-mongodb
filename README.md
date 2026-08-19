# BookyHome API

API REST para una plataforma de compra y venta de libros. El backend está construido con Node.js, Express y MongoDB mediante Mongoose.

## Tecnologías

- Node.js
- Express 5
- MongoDB y Mongoose
- JWT para autenticación
- bcryptjs para cifrado de contraseñas
- express-validator para validar datos de entrada
- CORS para permitir peticiones desde un frontend
- Nodemon para desarrollo

## Requisitos

- Node.js instalado
- MongoDB local ejecutándose o una conexión de MongoDB Atlas
- npm

## Instalación

Clona el proyecto y entra en su carpeta:

```bash
git clone <URL_DEL_REPOSITORIO>
cd bookyhome-express
```

Instala las dependencias:

```bash
npm install
```

## Variables de entorno

Crea un archivo `.env` en la raíz del proyecto:

```env
PORT=3000
MONGO_URI=mongodb://localhost:27017/bookyhome_db
JWT_SECRET=una_clave_secreta_larga_y_segura
```

Si no defines `MONGO_URI`, la aplicación usa por defecto `mongodb://localhost:27017/bookyhome_db`. Si no defines `JWT_SECRET`, el código usa una clave de desarrollo; en producción debes configurar una clave propia y segura.

## Ejecución

Inicia MongoDB y después ejecuta el servidor:

```bash
node server.js
```

Para desarrollo con reinicio automático:

```bash
npx nodemon server.js
```

La API estará disponible en:

```text
http://localhost:3000
```

La ruta raíz permite comprobar que el servidor está activo:

```http
GET /
```

Respuesta esperada:

```json
{
  "mensaje": "BookyHome API Express + MongoDB funcionando"
}
```

## Datos de prueba

El archivo `seed.js` crea usuarios, tiendas, categorías, libros, reseñas, órdenes y carritos.

```bash
node seed.js
```

**Advertencia:** el seed ejecuta `deleteMany({})` sobre todas las colecciones antes de insertar los datos. Úsalo solamente en una base de datos de desarrollo o después de hacer un respaldo.

Los usuarios de prueba se crean con la contraseña:

```text
123456
```

Entre los correos disponibles están `carlos@gmail.com`, `ana@gmail.com` y `luis@gmail.com`. Los usuarios con rol `vendedor` tienen una tienda asociada.

## Autenticación

Registra o inicia sesión mediante `/api/auth`. El login devuelve un JWT:

```http
Authorization: Bearer <access_token>
```

Roles disponibles:

- `comprador`
- `vendedor`
- `admin`

## Endpoints

### Autenticación

| Método | Ruta | Acceso | Descripción |
|---|---|---|---|
| POST | `/api/auth/register` | Público | Registra un comprador o vendedor |
| POST | `/api/auth/login` | Público | Inicia sesión y devuelve un token |

Ejemplo de registro:

```json
{
  "nombre": "Carlos Gomez",
  "email": "carlos@example.com",
  "password": "123456",
  "telefono": "3011111111",
  "rol": "comprador"
}
```

### Usuarios

| Método | Ruta | Acceso | Descripción |
|---|---|---|---|
| GET | `/api/usuarios` | Admin | Lista usuarios sin contraseñas |
| PATCH | `/api/usuarios/:id/bloquear` | Admin | Bloquea o activa un usuario |

Para bloquear:

```json
{
  "bloqueado": true
}
```

### Libros

| Método | Ruta | Acceso | Descripción |
|---|---|---|---|
| GET | `/api/libros` | Público | Lista libros visibles con stock |
| GET | `/api/libros/:id` | Público | Obtiene el detalle de un libro |
| POST | `/api/libros` | Vendedor/Admin | Publica un libro en una tienda |
| PUT | `/api/libros/:id` | Vendedor/Admin | Actualiza un libro |
| DELETE | `/api/libros/:id` | Autenticado | Elimina un libro propio o cualquiera como admin |
| PATCH | `/api/libros/:id/stock` | Vendedor | Actualiza el stock de un libro propio |

Parámetros disponibles en `GET /api/libros`:

```text
pagina, limite, q, categoria
```

### Catálogo

| Método | Ruta | Acceso | Descripción |
|---|---|---|---|
| GET | `/api/catalogo/busqueda-avanzada` | Público | Busca y filtra libros |
| GET | `/api/catalogo/categorias` | Público | Lista categorías ordenadas |

Parámetros de `busqueda-avanzada`:

```text
q, categoria_id, precio_min, precio_max, disponible, ordenar_por, pagina, limite
```

Valores de `ordenar_por`: `precio_asc`, `precio_desc` y `recientes`.

### Tiendas

| Método | Ruta | Acceso | Descripción |
|---|---|---|---|
| GET | `/api/tiendas` | Público | Lista tiendas |
| POST | `/api/tiendas` | Público | Registra una librería y su vendedor |
| GET | `/api/tiendas/mi-tienda` | Vendedor | Obtiene la tienda del usuario autenticado |

### Carrito y compras

| Método | Ruta | Acceso | Descripción |
|---|---|---|---|
| GET | `/api/carrito` | Autenticado | Obtiene el carrito del usuario |
| POST | `/api/carrito` | Autenticado | Agrega un libro al carrito |
| DELETE | `/api/carrito/:id_libro` | Autenticado | Elimina un libro del carrito |
| POST | `/api/carrito/checkout` | Autenticado | Crea una orden y vacía el carrito |

## Modelos de datos

La aplicación utiliza estas colecciones de MongoDB:

- `usuarios`: cuentas, roles, direcciones y métodos de cobro.
- `categorias`: categorías de libros.
- `tiendas`: librerías asociadas a un usuario vendedor.
- `libros`: catálogo, imágenes, reseñas y ofertas.
- `carritos`: carrito único por usuario.
- `ordens`: órdenes de compra y sus artículos.

Los libros referencian una tienda y una categoría. Los carritos y las órdenes referencian usuarios y libros mediante `ObjectId`.

## Estructura del proyecto

```text
bookyhome-express/
├── config/db.js              # Conexión con MongoDB
├── middleware/               # JWT y autorización por rol
├── models/                   # Esquemas Mongoose
├── routes/                   # Rutas de la API
├── seed.js                   # Datos de prueba
├── server.js                 # Punto de entrada de Express
├── .env                      # Variables locales, no se versiona
└── package.json
```

## Notas de seguridad

- No subas `.env` al repositorio.
- Cambia `JWT_SECRET` antes de desplegar.
- No uses los usuarios ni la contraseña del seed en producción.
- Haz respaldos antes de ejecutar `node seed.js`.

## Estado del proyecto

El backend está preparado para conectar con MongoDB y exponer la API REST. No hay una suite de pruebas automatizadas definida todavía en `package.json`.