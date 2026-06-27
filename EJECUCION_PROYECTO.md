# Ejecución del proyecto — Entregas-prog3

> Ruta del proyecto: `C:\Users\xnovu\OneDrive\Desktop\Analisis-prog3`
> Universidad — Programación 3 — Ingeniería de Sistemas

---

## 1. Prerrequisitos

- Tener instalado **Docker Desktop** en Windows.
- Tener instalado **Node.js 16+** y **npm**.
- Tener **Angular CLI 14+** (para el frontend).
- Tener **Java 17+** (para ms_security).
- Tener **Python 3.10+** (para ms-notification y ms-payment, si se van a ejecutar localmente).
- Tener **Git** (opcional, si se clona).

---

## 2. Orden recomendado de arranque

### 2.1 Levantar MySQL con Docker

1. Abrir una terminal en `C:\Users\xnovu\OneDrive\Desktop\Analisis-prog3`.
2. Levantar el contenedor:

```bash
docker compose -f docker-compose.mysql.yml up -d
```

3. Verificar que esté corriendo:

```bash
docker compose -f docker-compose.mysql.yml ps
```

> Debería mostrar `ms_cinema-mysql-1` en estado `Up`.
> Host: `127.0.0.1:3306` — Usuario: `lucid` — Password: `lucid` — DB: `ms_cinema`.

### 2.2 Levantar `api-colombia` (Express)

```bash
cd C:\Users\xnovu\OneDrive\Desktop\Analisis-prog3\api-colombia
npm install
npm run dev
```

Queda en `http://localhost:3000`.
Endpoints útiles:
- `GET http://localhost:3000/departamentos`
- `GET http://localhost:3000/municipios?departamento=Antioquia`

### 2.3 Levantar `ms-negocio` (AdonisJS)

1. Ir a la carpeta:

```bash
cd C:\Users\xnovu\OneDrive\Desktop\Analisis-prog3\ms-negocio
```

2. Instalar dependencias:

```bash
npm install --legacy-peer-deps
```

3. Asegurarse de que exista el archivo `.env` (puede copiarse desde `.env.example`) y que contenga al menos:

```env
PORT=3333
HOST=0.0.0.0
NODE_ENV=development
APP_KEY=<una_key_generada>
DRIVE_DISK=local
DB_CONNECTION=mysql
MYSQL_HOST=127.0.0.1
MYSQL_PORT=3306
MYSQL_USER=lucid
MYSQL_PASSWORD=lucid
MYSQL_DB_NAME=ms_cinema

MS_SECURITY=http://localhost:5000
MS_NOTIFICATIONS=http://localhost:8081
MS_PAYMENTS=http://localhost:8082
```

4. Correr migraciones (si aplica):

```bash
node ace migration:run
```

5. Iniciar el servidor:

```bash
npm run dev
```

Queda en `http://localhost:3333`.

### 2.4 Levantar `ms_security` (Spring Boot)

1. Ir a la carpeta:

```bash
cd C:\Users\xnovu\OneDrive\Desktop\Analisis-prog3\ms_security
```

2. Asegurarse de que `application.properties` tenga configurado:
   - `server.port=5000`
   - `spring.data.mongodb.uri=...` apuntando a un MongoDB accesible (Atlas o local).
   - `jwt.secret=...`
   - `jwt.expiration=2505600000`

3. Correr desde el IDE (Spring Boot) o con Maven:

```bash
./mvnw spring-boot:run
```

Queda en `http://localhost:5000`.

### 2.5 Levantar `ms-notification` (Python)

1. Ir a la carpeta:

```bash
cd C:\Users\xnovu\OneDrive\Desktop\Analisis-prog3\ms-notification
```

2. Instalar dependencias (si hay `requirements.txt`):

```bash
pip install -r requirements.txt
```

3. Iniciar el servicio en `http://localhost:8081` según el archivo `src/send_email.py`.

### 2.6 Levantar `ms-payment` (Python)

1. Ir a la carpeta:

```bash
cd C:\Users\xnovu\OneDrive\Desktop\Analisis-prog3\ms-payment
```

2. Instalar dependencias (si hay `requirements.txt`):

```bash
pip install -r requirements.txt
```

3. Iniciar el servicio en `http://localhost:8082` según `src/SendEmailService.py`.

### 2.7 Levantar el `frontend` (Angular)

1. Ir a la carpeta:

```bash
cd C:\Users\xnovu\OneDrive\Desktop\Analisis-prog3\frontend
```

2. Instalar dependencias:

```bash
npm install --legacy-peer-deps
```

3. Iniciar el servidor de desarrollo:

```bash
npm start
```

Queda disponible en `http://localhost:4200` (en adelante referido como `4200`).
El frontend consume las APIs desde `http://localhost:3333` (ms-negocio) tal como está configurado en `environment.ts`.

---

## 3. Flujo de prueba mínimo para validar que todo funciona

1. Abrir `http://localhost:4200`.
2. Ir a la pantalla de **login** (auth-layout).
3. Desde `ms-security`, ejecutar el flujo:
   - `POST http://localhost:5000/api/public/security/login`
     - Body: `{ "email": "...", "password": "..." }`
   - Obtener el `twoFactorCode`.
   - `POST http://localhost:5000/api/public/security/login/validate/{twoFactorCode}`
     - Body igual que el anterior.
   - Obtener el `token` JWT.
4. Usar el `token` en los requests hacia `http://localhost:3333` como:
   - `Authorization: Bearer <token>`
5. Probar algún endpoint de dominio, por ejemplo:
   - `GET http://localhost:3333/constructions`
   - `GET http://localhost:3333/machineries`
   - `GET http://localhost:3333/operators`

Si todo responde correctamente, el sistema está funcional.

---

## 4. Troubleshooting rápido

| Síntoma | Acción |
|---|---|
| `npm install` falla por peer conflicts en frontend | Re-ejecutar `npm install --legacy-peer-deps` |
| Puerto `3333` ya en uso | Cambiar `PORT` en `.env` de `ms-negocio` |
| Error de conexión a MySQL (Docker) | Verificar que `docker compose -f docker-compose.mysql.yml ps` muestre el contenedor `Up` |
| Error `Access denied for user 'lucid'` | El usuario no existe en MySQL local. Ejecutar en MySQL Workbench/consola como root: `CREATE DATABASE IF NOT EXISTS ms_cinema; CREATE USER IF NOT EXISTS 'lucid'@'localhost' IDENTIFIED BY 'lucid'; GRANT ALL PRIVILEGES ON ms_cinema.* TO 'lucid'@'localhost'; FLUSH PRIVILEGES;` |
| `MYSQL_DB_NAME` o `MYSQL_PASSWORD` incorrectos en `.env` | Corregir `ms-negocio/.env`: `MYSQL_DB_NAME=ms_cinema` y `MYSQL_PASSWORD=lucid` |
| `ms-security` no responde | Confirmar que `server.port=5000` en `application.properties` y que la URI de MongoDB sea válida |
| Error CORS desde frontend | Verificar que `ms-negocio` tenga CORS habilitado o agregarlo en `kernel.ts` |
| No llega el código 2FA | Confirmar que `ms-notification` esté disponible en `http://localhost:8081/send2fa` |

---

## 5. Arquitectura rápida de referencia

```
Frontend (Angular, 4200)
   │
   ▼
ms-negocio (AdonisJS, 3333) — MySQL
   ├─ valida auth ──▶ ms-security (Spring Boot, 5000) — MongoDB
   ├─ notifica    ──▶ ms-notification (Python, 8081)
   └─ pagos       ──▶ ms-payment (Python, 8082)
   └─ catálogo    ──▶ api-colombia (Express, 3000)
```

---

Última actualización: 2026-06-27
Generado en contexto de recuperación y puesta en marcha del proyecto Entregas-prog3.
