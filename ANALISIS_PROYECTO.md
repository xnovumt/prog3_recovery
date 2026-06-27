# Entregas-prog3 — Análisis y estructura del proyecto

> Universidad — Programación 3 — Ingeniería de Sistemas
> Repositorio: https://github.com/SergioVelasquez23/Entregas-prog3.git

---

## 1. Contexto general

Es un sistema distribuido basado en **microservicios** orientado a la gestión de operaciones de infraestructura/construcción municipal. Incluye frontend, backend central (API Gateway lógico), seguridad, notificaciones, pagos y un servicio de catálogo geográfico.

Tecnologías principales:
- Frontend: **Angular 14** (Argon Dashboard).
- Backend central: **AdonisJS 5** + TypeScript + **MySQL** + Lucid ORM.
- Seguridad: **Spring Boot** + Java + **MongoDB** (Atlas).
- Notificaciones: servicio en **Python**.
- Pagos: servicio en **Python**.
- Catálogo Colombia: **Express** + Node.js.

---

## 2. Arquitectura y comunicación

```
Frontend (Angular)
   │
   ▼
ms-negocio (AdonisJS) — MySQL
   ├─ valida auth/permisos ──▶ ms-security (Spring Boot / MongoDB)
   ├─ procesa pagos     ──▶ ms-payment (Python)
   └─ envía eventos     ──▶ ms-notification (Python)
   └─ consulta catálogo ──▶ api-colombia (Express)

```

**Patrón**: El `ms-negocio` actúa como orquestador / API central. Todas las rutas protegidas pasan por el middleware de seguridad y pueden encadenar llamadas a pagos y notificaciones antes de alcanzar los controladores del dominio.
Puertos por defecto:
- Frontend: `ng serve` (4200 por defecto).
- ms-negocio: `http://localhost:3333`.
- ms-security: `http://localhost:5000`.
- api-colombia: `http://localhost:3000`.
- ms-notification: `http://localhost:8081`.

---

## 3. Estructura del repositorio

```
Entregas-prog3/
├─ frontend/                  # Angular 14
├─ ms-negocio/                # AdonisJS 5 + TS
├─ ms_security/               # Spring Boot + Java
├─ ms-notification/           # Python
├─ ms-payment/                # Python
├─ api-colombia/              # Express
├─ README.md                  # No presente en el repo actual
└─ .gitignore
```

### 3.1 Frontend (`frontend/`)

- **Tecnología**: Angular 14.
- **Config base**: `frontend/src/environments/environment.ts`
  - `url_ms_cinema = 'http://localhost:3333'` (ms-negocio).
- **Routing** (`frontend/src/app/app.routing.ts`):
  - Layout admin (`AdminLayoutComponent`) con rutas:
    - `dashboard`
    - `user-profile`
    - `tables`
    - `icons`
    - `maps`
    - Módulos lazy-loaded por entidad (ej.: `theaters`, `factura`, `chats`, `construction`, `evidence`, `gps`, `insurance`, `machinery`, `maintenance`, `message`, `operator`, `quotas`, `ruler`, `service`, `shift`, `spare`, `specialities`, etc.).
  - Layout auth (`AuthLayoutComponent`) con rutas de login / registro.
- **Servicios** (`frontend/src/app/services/*Service`):
  - Cada entidad tiene un servicio Angular que consume endpoints de `ms-negocio` usando `HttpClient`.
  - Ejemplo constructivo:
    ```ts
    // construction.service.ts
    list(): Observable<Construction[]> {
      return this.http.get<Construction[]>(`${url_ms_cinema}/constructions`);
    }
    ```
- **Models** (`frontend/src/app/models/*.model.ts`): interfaces TypeScript que reflejan el dominio.
- **Layouts** (`frontend/src/app/layouts/`):
  - `admin-layout` (panel administrativo).
  - `auth-layout` (login / registro).
- **Componentes UI**: sidebar, navbar, footer.

### 3.2 ms-negocio (`ms-negocio/`)

- **Tecnología**: AdonisJS v5 + TypeScript.
- **Puerto/default env**: `3333` (ver `.env.example`).
- **Base de datos**: MySQL (Lucid ORM).
- **Configuración**:
  - `start/kernel.ts`: registra `MsSecMid` como middleware named (`MsSecMid`).
  - `.env.example`: define puerto, host, variables para MySQL, APP_KEY, etc.
- **Estructura clave**:
  - `app/Models/*.ts`: entidades del dominio.
  - `app/Controllers/Http/*Controller.ts`: controladores REST por entidad.
  - `app/Validators/*.ts`: validaciones de request.
  - `app/Middleware/`:
    - `MsSecMid.ts`: valida token/permiso contra `ms-security`.
    - `MsPayMid.ts`: integra pagos con `ms-payment`.
    - `MsNotMid.ts`: dispara notificaciones con `ms-notification`.
  - `app/Services/`:
    - `ColombiaApiService.ts`: wrappea endpoints de `api-colombia`.
    - `NotificationService.ts`: cliente HTTP hacia `ms-notification`.
    - `PaymentService.ts`: cliente HTTP hacia `ms-payment`.
  - `start/routes/*.ts`: rutas REST por entidad (constructions, operators, machinery, maintenance, evidence, insurance, quotas, chats, messengers, gobernantes, departamentos, municipios, etc.).
  - `database/migrations/*.ts`, `database/factories/*.ts`, `database/seeders/*.ts`: esquema y datos de prueba.

**Entidades representativas** (models + controllers + rutas):
- Maquinaria (`Maquinas`)
- Obras / Construcciones (`Obras`)
- Mantenimientos (`Mantenimientos`)
- Procedimientos / Repuestos
- Operarios (`Operarios`)
- Especialidades / EspecialidadMaquinaria
- Servicios / Tipos de servicio / Turnos / Cuotas (`Servicios`, `TipoServicios`, `Turnos`, `Cuotas`)
- Seguros / Pólizas (`Seguros`, `Polizas`)
- Facturación (`Facturas`)
- Gobernantes / Departamentos / Municipios
- GPS (`Gps`)
- Evidencias (`Evidencias`)
- Chat / Mensajes (`Chats`, `Mensajes`)

### 3.3 ms_security (`ms_security/`)

- **Tecnología**: Spring Boot + Java + MongoDB + JWT.
- **Puerto**: `5000` (`application.properties`).
- **Base**: MongoDB Atlas (`db_security`).
- **Ruta base**: `/api/public/security`.
- **Controladores**:
  - `SecurityController`:
    - `POST /login`: valida credenciales, genera código 2FA, crea Session, envía código por email.
    - `POST /login/validate/{twoFactorCode}`: valida código y devuelve JWT final.
    - `POST /login-no-auth`: login directo sin 2FA (para desarrollo/casos internos).
    - `POST /permissions-validation`: valida método + URL normalizada contra permisos del rol del usuario autenticado.
    - `PUT /{userId}/matchSession/{sessionId}` y `unmatchSession`: asignación/desasignación de sesiones a usuarios.
    - `GET /user/{userId}/numeroDeSesiones`: contador de sesiones activas.
  - `UsersControllers`, `UsersRolesControllers`, `RolesControllers`, `RolePermissionController`, `PermissionsController`, `SessionsControllers`: gestión de entidades de seguridad.
- **Modelos**:
  - `User`, `Role`, `Permission`, `UserRole`, `RolePermission`, `Session`, `numberSessions`.
- **Servicios**:
  - `JwtService` / `JwUtil`: generación y manejo de JWT.
  - `EncryptionService`: hashing (SHA-256), generación de códigos de verificación 2FA.
  - `ValidatorsService`: lógica de comprobación de permisos por rol/ruta/método.
  - `RequestURL`: utilidades para URL.
- **Interceptores**:
  - `SecurityInterceptor`: permite interceptar requests y aplicar reglas de seguridad JWT/permisos.

**Flujo de autenticación**:
1. `login`:
   - Recibe `email` + `password`.
   - Si coincide con `User` en MongoDB, crea `Session` con `validationCode` y expiración 1h.
   - Envía código 2FA a `http://localhost:8081/send2fa` (servicio de notificaciones).
   - Devuelve `{ twoFactorCode, user }` (en esta implementación con fines académicos se devuelve el código; en un flujo real debería enviarse solo por email).
2. `validate/{twoFactorCode}`:
   - Busca una sesión activa para ese usuario que tenga ese código.
   - Si es válido, borra el código, asigna el JWT a la sesión y devuelve `{ user, token, expiration }`.
   - Incrementa `NumeroDeSesiones` del usuario.
3. `permissions-validation`:
   - Recibe permiso normalizado (`url` con IDs reemplazados por `:id`, `method`) y token.
   - Devuelve `true` si el rol del usuario tiene permiso para esa ruta; si no, `false`.
4. `login-no-auth`:
   - Flujo alternativo que salta el 2FA y entrega un JWT directo. Conveniente para pruebas y entornos internos.

### 3.4 ms-notification (`ms-notification/`)

- Servicio en **Python** encargado de enviar correos.
- Punto de entrada: `src/send_email.py`.
- Consumido por:
  - `ms-negocio` (middleware `MsNotMid`) para notificar acciones del sistema.
  - `ms_security` para enviar el código 2FA en el flujo de login.

### 3.5 ms-payment (`ms-payment/`)

- Servicio en **Python** para procesamiento de pagos.
- Punto de entrada: `src/SendEmailService.py` (u otro script orientado a cobros según entornos).
- Consumido por `ms-negocio` desde el middleware `MsPayMid.ts`:
  - Solo se activa cuando corresponde pagar una **Cuota**.
  - Consulta la cuota en MySQL; si no está pagada, consulta `ms-payment` con `userId`, `amount`, `currency=COP`, datos del cliente y método de pago.
  - Si el pago es exitoso, marca la cuota como `pagada = true`.

### 3.6 api-colombia (`api-colombia/`)

- **Tecnología**: Express 4 + Node.js.
- **Endpoints**:
  - `GET /departamentos`
  - `GET /municipios?departamento={nombre}`
- Devuelve catálogo oficial de departamentos y municipios de Colombia.
- Consumido por `ColombiaApiService` en `ms-negocio`.

---

## 4. Dominio del sistema (entidades principales)

Según modelos, controladores y rutas, el sistema maneja la operación de:

- **Infraestructura**:
  - `Obra` / `Construction`: obras o construcciones municipales.
  - `Municipio` / `Municipality`: municipios asociados a departamentos.
  - `Departamento` / `Department`: división política y filtros geográficos.
  - `Gobernante`: entidad asociada a departamentos/municipios.
- **Maquinaria ypersonal**:
  - `Maquina`: maquinaria pesada o de construcción.
  - `Operario`: personal asignado.
  - `Especialidad`: rubros o perfiles (operarios/maquinarias).
  - `EspecialidadMaquinaria`: relación entre especialidades y maquinarias.
  - `OperarioEspecialidad`: relación entre operarios y especialidades.
- **Mantenimiento**:
  - `Mantenimiento`: registros de mantenimiento.
  - `Procedimiento`: pasos o procedimientos para mantenimientos.
  - `Repuesto`: insumos o repuestos.
  - `ProcedimientoMantenimiento` / `RepuestoProcedimientoMantenimiento`: tablas intermedias.
- **Servicios comerciales**:
  - `Servicio` / `TipoServicio`: catálogo de servicios y tipos.
  - `Turno` / `Shift`: turnos de servicio.
  - `Cuota` / `Quota`: cuotas asociadas que pueden pagarse a través de `ms-payment`.
- **Seguros y facturación**:
  - `Seguro` / `Poliza`: pólizas de seguros.
  - `Factura`: facturación.
- **Seguimiento y comunicación**:
  - `GPS`: registros de ubicación de maquinaria.
  - `Evidencia`: registros probatorios (fotos, docs, etc.).
  - `Chat` / `Mensaje`: mensajería interna.
  - `Novedad` / `Novelty`: incidencias o novedades.

---

## 5. Flujos principales

### 5.1 Flujo de autenticación y autorización

```mermaid
flowchart LR
  A[Usuario] -->|1. POST /login| B[ms-security]
  B -->|2. Validación| C[MongoDB]
  C -->|3. Código 2FA| D[Email (ms-notification)]
  A -->|4. POST /login/validate/{code}| B
  B -->|5. JWT| A
  A -->|6. Request Authorization: Bearer| E[ms-negocio]
  E -->|7. POST permissions-validation| B
  B -->|8. true/false| E
  E -->|9. Controlador de dominio| F[MySQL]
```

### 5.2 Flujo de request protegida

1. Frontend envía request a `ms-negocio` con `Authorization: Bearer <jwt>`.
2. `MsSecMid`:
   - Extrae token.
   - Normaliza URL reemplazando IDs enteros por `:id`.
   - Envía método + URL + token a `ms-security/permissions-validation`.
   - Si `true` → continúa; si `false` → `403 Forbidden`.
3. Si aplica, `MsPayMid` verifica/ejecuta pago de Cuota y corta el flujo si hay error.
4. Controlador de `ms-negocio` ejecuta operación sobre MySQL.
5. `MsNotMid` puede disparar email notificando la acción.

### 5.3 Flujo de pago de cuota

- El frontend solicita pago de cuota con `cuotaId` (y datos del cliente).
- `ms-negocio` consulta la `Cuota` en MySQL.
- Si no fue pagada, llama a `ms-payment`.
- Si el pago responde `success=true`, marca `cuota.pagada = true`.

---

## 6. Configuración y variables de entorno

### 6.1 ms-negocio (`.env.example`)

```env
PORT=3333
HOST=0.0.0.0
NODE_ENV=development
APP_KEY=<app_key>
DRIVE_DISK=local
DB_CONNECTION=mysql
MYSQL_HOST=127.0.0.1
MYSQL_PORT=3306
MYSQL_USER=<usuario>
MYSQL_PASSWORD=<password>
MS_SECURITY=http://localhost:5000
MS_NOTIFICATIONS=http://localhost:8081
MS_PAYMENTS=<url_ms_payment>
```

### 6.2 ms_security (`application.properties`)

```properties
spring.application.name=security
server.port=5000
spring.data.mongodb.uri=mongodb://<usuario>:<pass>@cluster0-shard-00-00.aqnxt.mongodb.net:27017,...,.../?ssl=true&replicaSet=...&authSource=admin&retryWrites=true&w=majority&appName=Cluster0
spring.data.mongodb.database=db_security
jwt.secret=<clave_jwt>
jwt.expiration=2505600000
logging.level.org.springframework.data.mongodb.core.MongoTemplate=DEBUG
```

> Nota: en el archivo del repo aparecen con ciertos valores; para running local se requieren credenciales válidas de MongoDB Atlas.

### 6.3 api-colombia

Se ejecuta con `npm run dev` y sirve datos estáticos en `/departamentos` y `/municipios`.

### 6.4 Frontend

El único host configurado en `environment.ts` es `http://localhost:3333` (ms-negocio). El propio frontend se sirve en `ng serve` (normalmente `http://localhost:4200`).

---

## 7. Stack por componente

| Componente | Tecnología | Puerto | Persistencia |
|---|---|---|---|
| `frontend` | Angular 14 | 4200 | — |
| `ms-negocio` | AdonisJS 5 + TS | 3333 | MySQL |
| `ms_security` | Spring Boot + Java | 5000 | MongoDB Atlas |
| `ms-notification` | Python | 8081 | — |
| `ms-payment` | Python | — | — |
| `api-colombia` | Express + Node.js | 3000 | Datos estáticos JSON |

---

## 8. Notas y buenas prácticas

- El proyecto está fuertemente orientado a la materia **Programación 3**: práctica de microservicios, JWT, 2FA, arquitectura por capas, frameworks heterogéneos y consumo de APIs.
- La arquitectura es **académica pero realista**: cada pieza está implementada (aunque algunas rutas puedan requerir más pruebas y cierre de credenciales reales).
- Para hacerlo correr localmente se necesita:
  1. MySQL accesible para `ms-negocio`.
  2. MongoDB Atlas con base `db_security` para `ms_security`.
  3. Ejecutar cada servicio en su puerto y tener configurados los endpoints cruzados en `.env`.
- La seguridad está presente en varias capas: JWT, 2FA, permisos por rol, middleware y logging en cada inter-servicio.
- El microservicio de notificaciones y pagos en Python indica diversidad tecnológica intencional para la comparación de stacks en la materia.

---

## 9. Posibles mejoras sugeridas

- Reemplazar el envío del código 2FA en la respuesta de `/login` por un mecanismo seguro (solo email).
- Centralizar configuración de URLs de servicios en un registro de descubrimiento o variables documentadas.
- Añadir tests unitarios/integrados por servicio.
- Documentar endpoints en un `README.md` por servicio.

---

Generado automáticamente a partir de la exploración del repositorio `SergioVelasquez23/Entregas-prog3`.
