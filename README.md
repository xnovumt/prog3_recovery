# Prog3 Recovery — Sistema de gestión de infraestructura municipal

> Programación 3 — Ingeniería de Sistemas

Sistema distribuido basado en microservicios para la gestión de operaciones de infraestructura y construcción municipal. Cada servicio está implementado en una tecnología distinta como práctica académica de arquitecturas heterogéneas.

---

## ¿Qué hace el sistema?

Permite gestionar el ciclo completo de obras municipales:

- **Maquinaria y operarios**: registro de equipos de construcción, asignación de operarios, especialidades, pólizas de seguro y mantenimientos.
- **Obras y construcciones**: proyectos de construcción asociados a municipios y departamentos, con gobernantes responsables.
- **Servicios y cuotas**: catálogo de servicios con turnos, cuotas y procesamiento de pagos integrado.
- **Seguimiento**: GPS de maquinaria, evidencias fotográficas, novedades e incidencias.
- **Comunicación**: chat interno y mensajería entre usuarios del sistema.
- **Autenticación**: login con doble factor (2FA vía email) y autorización por roles y permisos.

---

## Arquitectura

```
Frontend (Angular 14)  →  ms-negocio (AdonisJS)  →  MySQL
                                │
                     ┌──────────┼──────────────┐
                     ▼          ▼              ▼
              ms_security   ms-payment   ms-notification
           (Spring Boot)    (Python)      (Python)
           MongoDB Atlas
                     │
                     ▼
              api-colombia (Express)
```

`ms-negocio` actúa como API Gateway lógico. Todas las peticiones del frontend pasan por él. Tiene tres middlewares encadenados:

1. `MsSecMid` — valida el JWT y los permisos del rol contra `ms_security`.
2. `MsPayMid` — ejecuta pagos a través de `ms-payment` cuando corresponde.
3. `MsNotMid` — dispara notificaciones vía `ms-notification`.

---

## Stack tecnológico

| Servicio | Tecnología | Puerto | Base de datos |
|---|---|---|---|
| `frontend` | Angular 14 + Argon Dashboard | 4200 | — |
| `ms-negocio` | AdonisJS 5 + TypeScript + Lucid ORM | 3333 | MySQL 8 |
| `ms_security` | Spring Boot + Java + JWT | 5000 | MongoDB Atlas |
| `ms-notification` | Python | 8081 | — |
| `ms-payment` | Python | 8082 | — |
| `api-colombia` | Express + Node.js | 3000 | JSON estático |

---

## Requisitos previos

- **Node.js 16+** y npm
- **Java 17+** (para ms_security)
- **Python 3.10+** (para ms-notification y ms-payment)
- **MySQL 8** local (o Docker Desktop)
- **Angular CLI 14+**: `npm install -g @angular/cli@14`

---

## Cómo correr el proyecto

### 1. MySQL — crear usuario y base de datos

Ejecutar una sola vez en MySQL Workbench o consola con acceso root:

```sql
CREATE DATABASE IF NOT EXISTS ms_cinema;
CREATE USER IF NOT EXISTS 'lucid'@'localhost' IDENTIFIED BY 'lucid';
GRANT ALL PRIVILEGES ON ms_cinema.* TO 'lucid'@'localhost';
FLUSH PRIVILEGES;
```

> Alternativa con Docker:
> ```bash
> docker compose -f docker-compose.mysql.yml up -d
> ```

### 2. ms-negocio (Backend principal)

```bash
cd ms-negocio
cp .env.example .env        # solo la primera vez
npm install
node ace migration:run      # solo la primera vez
node ace serve --watch
```

Queda en `http://localhost:3333`.

### 3. ms_security (Autenticación)

```bash
cd ms_security
./mvnw spring-boot:run
```

Requiere credenciales de MongoDB Atlas en `application.properties`. Queda en `http://localhost:5000`.

### 4. api-colombia (Catálogo geográfico)

```bash
cd api-colombia
npm install
npm run dev
```

Queda en `http://localhost:3000`.

### 5. ms-notification (Emails)

```bash
cd ms-notification
pip install -r requirements.txt
python src/send_email.py
```

Queda en `http://localhost:8081`.

### 6. ms-payment (Pagos)

```bash
cd ms-payment
pip install -r requirements.txt
python src/SendEmailService.py
```

Queda en `http://localhost:8082`.

### 7. Frontend (Angular)

```bash
cd frontend
npm install --legacy-peer-deps
npm start
```

Queda en `http://localhost:4200`.

---

## Flujo mínimo de prueba

1. Abrir `http://localhost:4200`
2. Hacer login en `ms_security`:
   ```http
   POST http://localhost:5000/api/public/security/login
   { "email": "...", "password": "..." }
   ```
3. Validar el código 2FA:
   ```http
   POST http://localhost:5000/api/public/security/login/validate/{twoFactorCode}
   ```
4. Usar el JWT recibido como `Authorization: Bearer <token>` en los requests a `ms-negocio`.
5. Probar un endpoint:
   ```http
   GET http://localhost:3333/servicios
   ```

---

## Estructura del repositorio

```
prog3_recovery/
├─ frontend/                     # Angular 14 (Argon Dashboard)
│  └─ src/app/
│     ├─ models/                 # Interfaces TypeScript por entidad
│     ├─ services/               # HttpClient → ms-negocio
│     └─ pages/ms-pages/         # Módulos lazy-loaded por entidad
│
├─ ms-negocio/                   # AdonisJS 5 — API Gateway
│  ├─ app/
│  │  ├─ Controllers/Http/       # Un controlador REST por entidad
│  │  ├─ Models/                 # Lucid ORM models
│  │  ├─ Middleware/             # MsSecMid, MsPayMid, MsNotMid
│  │  ├─ Services/               # ColombiaApiService, PaymentService, NotificationService
│  │  └─ Validators/             # Validaciones de request
│  ├─ database/migrations/       # Migraciones MySQL
│  └─ start/routes/              # Rutas REST por entidad
│
├─ ms_security/                  # Spring Boot — JWT + 2FA + roles
├─ ms-notification/              # Python — envío de emails
├─ ms-payment/                   # Python — procesamiento de pagos
├─ api-colombia/                 # Express — catálogo departamentos/municipios
│
├─ docker-compose.mysql.yml      # MySQL 8 dockerizado (alternativa local)
├─ ANALISIS_PROYECTO.md          # Análisis completo de arquitectura y dominio
├─ ESTRUCTURA_PROYECTO.md        # Estructura detallada del repositorio
├─ EJECUCION_PROYECTO.md         # Guía de ejecución y troubleshooting
├─ CAMBIO_CONTEXTO_PROYECTO.md   # Log de cambios por sesión
└─ README.md                     # Este archivo
```

---

## Entidades del dominio

| Módulo | Entidades |
|---|---|
| Infraestructura | Obras, Departamentos, Municipios, Gobernantes |
| Maquinaria | Maquinas, Operarios, Especialidades, GPS |
| Mantenimiento | Mantenimientos, Procedimientos, Repuestos |
| Servicios | Servicios, TipoServicios, Turnos, Cuotas, Combos |
| Seguros | Seguros, Polizas |
| Facturación | Facturas |
| Comunicación | Chats, Mensajes, Novedades, Evidencias |

---

## Variables de entorno (ms-negocio)

Copiar `.env.example` a `.env` y completar:

```env
PORT=3333
HOST=0.0.0.0
NODE_ENV=development
APP_KEY=<generar con: node ace generate:key>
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
