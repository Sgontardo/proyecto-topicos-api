# API de manipulación de imágenes

API en Node.js/TypeScript para autenticación (JWT) y manipulación de imágenes (Sharp) mediante endpoints HTTP.

## Requisitos

- Node.js + npm
- Docker Desktop (para MongoDB)

## Variables de entorno

1) Copia `.env.example` a `.env`

2) Valores recomendados para desarrollo local:

```env
PORT=3001
JWT_SECRET=change-me
MONGODB_URI=mongodb://root:example@localhost:27017/proyecto_topicos?authSource=admin
```

Notas:

- El servidor actualmente escucha en `3001` (aunque exista `PORT` en `.env`).
- `JWT_SECRET` debe ser el mismo para login y para consumir endpoints protegidos.

## Levantar el proyecto (flujo recomendado)

### 1) Levantar MongoDB (contenedor con persistencia)

En la raíz del repo:

```bash
docker compose up -d
```

Persistencia:

- MongoDB guarda datos en un volumen Docker (`mongo_data`), así que **usuarios** y **logs en Mongo** persisten aunque apagues el contenedor.

Para ver el estado:

```bash
docker compose ps
```

### 2) Instalar dependencias y correr el servidor

```bash
npm install
npm run dev
```

Servidor:

- Base URL: `http://localhost:3001`

## Autenticación (JWT)

Los endpoints de imágenes requieren:

```http
Authorization: Bearer <TOKEN>
```

El token se obtiene con `/auth/login`.

### POST /auth/register

Registra un usuario.

- Content-Type: `application/json`
- Body:

```json
{
	"email": "usuario@ejemplo.com",
	"password": "minimo6"
}
```

- Reglas:
	- `email` debe tener formato válido.
	- `password` mínimo 6 caracteres.

Ejemplo (cURL):

```bash
curl -X POST http://localhost:3001/auth/register \
	-H "Content-Type: application/json" \
	-d "{\"email\":\"usuario@ejemplo.com\",\"password\":\"minimo6\"}"
```

Respuestas:

- `201` crea usuario y devuelve `{ user }`
- `409` si el email ya existe
- `400` si falta o es inválido

### POST /auth/login

Inicia sesión y devuelve token JWT.

- Content-Type: `application/json`
- Body:

```json
{
	"email": "usuario@ejemplo.com",
	"password": "minimo6"
}
```

Ejemplo (cURL):

```bash
curl -X POST http://localhost:3001/auth/login \
	-H "Content-Type: application/json" \
	-d "{\"email\":\"usuario@ejemplo.com\",\"password\":\"minimo6\"}"
```

Respuestas:

- `200` devuelve `{ user, token }`
- `401` credenciales inválidas

## API de Imágenes (todas requieren JWT)

### Formato de request (subida de imagen)

Todos los endpoints de imágenes son:

- Método: `POST`
- Path: `/images/...`
- Content-Type: `multipart/form-data`
- Campo del archivo: `image`

Restricciones de upload:

- Tamaño máximo: **10MB**
- Tipos MIME permitidos:
	- `image/jpeg` (extensiones `.jpg`, `.jpeg`)
	- `image/png` (extensión `.png`)
	- `image/webp` (extensión `.webp`)
	- `image/avif` (extensión `.avif`)
	- `image/tiff` (extensiones `.tiff`, `.tif`)

Errores comunes (upload):

- `413 FILE_TOO_LARGE`: archivo > 10MB
- `415 UNSUPPORTED_MEDIA_TYPE`: tipo de archivo no permitido

### Respuesta (imagen procesada)

Los endpoints responden con un **archivo de imagen** (no JSON), con:

- `Content-Type: image/...`
- `Content-Disposition: attachment; filename="..."`

### POST /images/resize

Redimensiona la imagen.

- Auth: `Authorization: Bearer <TOKEN>`
- Form-data:
	- `image` (archivo) **obligatorio**
	- `width` (number) **obligatorio**
	- `height` (number) **obligatorio**
	- `fit` (string) opcional: `cover | contain | fill | inside | outside`
- Respuesta: `200` **PNG** (`resized.png`)

Ejemplo (cURL):

```bash
curl -X POST http://localhost:3001/images/resize \
	-H "Authorization: Bearer <TOKEN>" \
	-F "image=@./input.jpg" \
	-F "width=300" \
	-F "height=300" \
	-o resized.png
```

### POST /images/crop

Recorta un área rectangular.

- Auth: `Authorization: Bearer <TOKEN>`
- Form-data:
	- `image` (archivo) **obligatorio**
	- `width` (number) **obligatorio**
	- `height` (number) **obligatorio**
	- `left` (number) **obligatorio**
	- `top` (number) **obligatorio**
- Respuesta: `200` **PNG** (`cropped.png`)

Ejemplo (cURL):

```bash
curl -X POST http://localhost:3001/images/crop \
	-H "Authorization: Bearer <TOKEN>" \
	-F "image=@./input.jpg" \
	-F "width=200" \
	-F "height=200" \
	-F "left=50" \
	-F "top=50" \
	-o cropped.png
```

### POST /images/rotate

Rota la imagen.

- Auth: `Authorization: Bearer <TOKEN>`
- Form-data:
	- `image` (archivo) **obligatorio**
	- `angle` (number) **obligatorio**
		- Permitidos: `0, 90, 180, 270, -90, -180, -270`
- Respuesta: `200` **PNG** (`rotated.png`)

Ejemplo (cURL):

```bash
curl -X POST http://localhost:3001/images/rotate \
	-H "Authorization: Bearer <TOKEN>" \
	-F "image=@./input.jpg" \
	-F "angle=90" \
	-o rotated.png
```

### POST /images/format

Convierte el formato de salida.

- Auth: `Authorization: Bearer <TOKEN>`
- Form-data:
	- `image` (archivo) **obligatorio**
	- `format` (string) **obligatorio**:
		- `jpg | png | webp | avif | tiff`
- Respuesta: `200` en el formato solicitado
	- `jpg` se responde como `Content-Type: image/jpeg`

Ejemplo (cURL):

```bash
curl -X POST http://localhost:3001/images/format \
	-H "Authorization: Bearer <TOKEN>" \
	-F "image=@./input.png" \
	-F "format=webp" \
	-o converted.webp
```

### POST /images/filter

Aplica un filtro.

- Auth: `Authorization: Bearer <TOKEN>`
- Form-data:
	- `image` (archivo) **obligatorio**
	- `type` (string) **obligatorio**:
		- `grayscale | blur | sharpen`
- Respuesta: `200` **PNG** (`filter-<type>.png`)

Ejemplo (cURL):

```bash
curl -X POST http://localhost:3001/images/filter \
	-H "Authorization: Bearer <TOKEN>" \
	-F "image=@./input.jpg" \
	-F "type=grayscale" \
	-o filter-grayscale.png
```

### Errores comunes (images)

- `401 UNAUTHORIZED`: falta `Authorization: Bearer ...` o el JWT no es válido
- `400 MISSING_FILE`: no enviaste el campo `image`
- `400 INVALID_PARAMETERS`: parámetros faltantes/ inválidos
- `500 PROCESSING_ERROR`: falló Sharp u otro error de procesamiento

## Logs y persistencia

Para endpoints de imágenes (`/images/*`) los logs se guardan en 2 lugares:

1) Archivo local: `./logs/app.log` (JSON Lines: una línea JSON por evento)
2) MongoDB: colección `auditlogs` (modelo `AuditLog`)

Persistencia:

- Mongo (incluye usuarios y logs) persiste por `mongo_data`
- El archivo `./logs/app.log` persiste en tu disco (carpeta `logs/` en la raíz del proyecto)


## Comandos útiles

- Levantar Mongo: `docker compose up -d`
- Ver logs de Mongo: `docker compose logs -f mongo`
- Apagar contenedores (sin borrar datos): `docker compose down`
- Reset total (borra el volumen): `docker compose down -v`
