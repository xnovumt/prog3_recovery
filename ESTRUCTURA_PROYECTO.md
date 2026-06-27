# Estructura, arquitectura y sentido del proyecto
# Entregas-prog3 — Programación 3 — Ingeniería de Sistemas

---

## 1. Sentido del proyecto

Es un sistema distribuido orientado a la gestión de operaciones de infraestructura/construcción municipal. El objetivo académico es aplicar conceptos de Programación 3:
- Arquitectura de microservicios
- Frontend/Backend
- JWT y autenticación
- Factor doble autenticación (2FA)
- Comunicación entre servicios

---

## 2. Arquitectura general

### 2.1 Patrón
- **API Gateway lógico**: `ms-negocio` (AdonisJS) centraliza las peticiones del frontend y orquesta llamadas a otros microservicios.
- **Microservicios especializados**:
  - `ms_security`: seguridad, JWT, 2FA, roles, permisos
  - `ms-payment`: procesamiento de pagos
  - `ms-notification`: envío de correos/notificaciones
  - `api-colombia`: catálogo de departamentos/municipios

### 2.2 Flujo de comunicación

```
Frontend (Angular)
   │
   ▼
ms-negocio (AdonisJS) ──► MySQL
   │
   ├──► ms_security (Spring Boot) ──► MongoDB Atlas
   │         └──► ms-notification (Python) ──► Email
   │
   ├──► ms-payment (Python)
   │
   └──► api-colombia (Express) ──► JSON estático
```

---

## 3. Estructura del repositorio

```
Entregas-prog3/
├─ frontend/                  # Angular 14 + Argon Dashboard
├─ ms-negocio/                # AdonisJS 5 + TypeScript
├─ ms_security/               # Spring Boot + Java
├─ ms-notification/           # Python
├─ ms-payment/                # Python
├─ api-colombia/              # Express + Node.js
└─ ARCHIVOS_GENERADOS.md      # Este documento
```

### 3.1 Frontend

**Tecnología**: Angular 14 (Argon Dashboard)

- **Configuración**: `frontend/src/environments/environment.ts`
  - URL base del backend: `http://localhost:3333`
- **Routing**: Lazy loading por módulos de entidad
- **Entidades con módulo propio**:
  - `theaters`, `factura`, `chats`, `combomachinery`, `combos`, `construction`, `departmentruler`, `evidence`, `gps`, `insurance`, `machinery`, `maintenance`, `message`, `municipalityconstruction`, `municipalityruler`, `novelty`, `operator`, `policy`, `procedure`, `quotas`, `ruler`, `service`, `shift`, `spare`, `specialities`, `specialityoperator`, `typeservice`
- **Servicios**: Cada entidad tiene su servicio Angular que consume el `ms-negocio`

**Puerto**: 4200 (por defecto en `ng serve`)

### 3.2 ms-negocio (Backend central)

**Tecnología**: AdonisJS 5 + TypeScript + Lucid ORM + MySQL

- **Puerto**: 3333
- **Base de datos**: MySQL
- **Configuración**: `ms-negocio/.env`
- **Estructura**:
  - `app/Models/*.ts`: entidades del dominio
  - `app/Controllers/Http/*Controller.ts`: controladores REST
  - `app/Validators/*.ts`: validaciones
  - `app/Middleware/`:
    - `MsSecMid.ts`: valida token/permisos contra ms_security
    - `MsPayMid.ts`: integra pagos con ms-payment
    - `MsNotMid.ts`: integra notificaciones con ms-notification
  - `app/Services/`:
    - `ColombiaApiService.ts`: consume api-colombia
    - `NotificationService.ts`: consume ms-notification
    - `PaymentService.ts`: consume ms-payment
  - `start/routes/*.ts`: rutas REST

### 3.3 ms_security (Seguridad)

**Tecnología**: Spring Boot + Java + MongoDB (Atlas)

- **Puerto**: 5000
- **Base de datos**: MongoDB Atlas (`db_security`)
- **Ruta base**: `/api/public/security`
- **Controladores**:
  - `SecurityController`: login, 2FA, validate, permissions-validation, login-no-auth
  - `UsersControllers`: gestión de usuarios
  - `RolesControllers`: gestión de roles
  - `PermissionsController`: gestión de permisos
  - `SessionsControllers`: gestión de sesiones
- **Modelos**: User, Role, Permission, UserRole, RolePermission, Session
- **Servicios**: JwtService, EncryptionService, ValidatorsService, RequestURL

### 3.4 ms-notification

**Tecnología**: Python

- **Función**: Envío de correos electrónicos
- **Consumidores**:
  - ms_security (envío código 2FA)
  - ms-negocio (notificaciones de acciones del sistema)

### 3.5 ms-payment

**Tecnología**: Python

- **Función**: Procesamiento de pagos
- **Consumidor**: ms-negocio (pago de cuotas)

### 3.6 api-colombia

**Tecnología**: Express + Node.js

- **Función**: Catálogo estático de departamentos y municipios de Colombia
- **Endpoints**:
  - `GET /departamentos`
  - `GET /municipios`

---

## 4. Dominio del sistema

El sistema gestiona operaciones de infraestructura municipal:

### 4.1 Infraestructura
- **Obras/Construcciones**: proyectos de construcción
- **Departamentos/Municipios**: división política
- **Gobernantes**: entidades de gobierno

### 4.2 Maquinaria y Personal
- **Maquinaria**: equipos de construcción
- **Operarios**: personal asignado
- **Especialidades**: rubros/profesiones

### 4.3 Mantenimiento
- **Mantenimientos**: registros de mantenimiento
- **Procedimientos**: pasos de mantenimiento
- **Repuestos**: insumos

### 4.4 Servicios Comerciales
- **Servicios/Tipos de servicio**: catálogo
- **Turnos**: asignación horaria
- **Cuotas**: pagos asociados

### 4.5 Seguros y Facturación
- **Seguros/Pólizas**: cobertura
- **Facturas**: facturación

### 4.6 Seguimiento
- **GPS**: ubicación de maquinaria
- **Evidencias**: registros probatorios
- **Chat/Mensajes**: comunicación interna
- **Novedades**: incidencias

---

## 5. Flujos principales

### 5.1 Autenticación con 2FA

1. Usuario envía credenciales a `ms_security/login`
2. Sistema valida usuario/contraseña
3. Genera código 2FA, crea sesión temporal, envía código por email
4. Usuario envía código a `ms_security/login/validate/{code}`
5. Sistema devuelve JWT
6. Usuario usa JWT en peticiones a `ms-negocio`

### 5.2 Request protegida

1. Frontend envía request con `Authorization: Bearer <token>`
2. `ms-negocio` intercepta con `MsSecMid`
3. Consulta a `ms_security/permissions-validation`
4. Si autorizado, continúa al controlador
5. Si aplica, ejecuta `MsPayMid` o `MsNotMid`

### 5.3 Pago de cuota

1. Usuario solicita pago de cuota
2. `ms-negocio` consulta Cuota en MySQL
3. Si no pagada, llama a `ms-payment`
4. Si exitoso, marca cuota como pagada
5. Notifica acción por email

---

## 6. Stack tecnológico

| Componente | Tecnología | Puerto | Base de datos |
|---|---|---|---|
| frontend | Angular 14 | 4200 | — |
| ms-negocio | AdonisJS 5 + TS | 3333 | MySQL |
| ms_security | Spring Boot + Java | 5000 | MongoDB Atlas |
| ms-notification | Python | 8081 | — |
| ms-payment | Python | — | — |
| api-colombia | Express + Node.js | 3000 | JSON estático |

---

## 7. Puertos y endpoints clave

| Servicio | URL base | Endpoint principal |
|---|---|---|
| Frontend | http://localhost:4200 | — |
| ms-negocio | http://localhost:3333 | /api/* |
| ms_security | http://localhost:5000 | /api/public/security/* |
| api-colombia | http://localhost:3000 | /departamentos, /municipios |
| ms-notification | http://localhost:8081 | /send_email, /send2fa |

---

## 8. Notas importantes

- **MySQL**: Se requiere instalación local o Docker (recomendado Docker Desktop en Windows)
- **MongoDB Atlas**: Se usa en la nube, requiere conexión a internet y credenciales válidas
- **2FA**: En desarrollo, el código se devuelve en la respuesta; en producción debería enviarse solo por email
- **Frontend**: Angular 14 con lazy loading por entidad
- **Backend**: AdonisJS 5 con Lucid ORM y MySQL

---

Generado automáticamente a partir del análisis del repositorio.
Actualizado: 2026-06-26
