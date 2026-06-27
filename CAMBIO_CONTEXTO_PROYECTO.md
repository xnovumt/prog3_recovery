# Cambios y actualizaciones — Entregas-prog3

Registro cronológico de cambios para mantener trazabilidad entre conversaciones.

---

## Formato de cada entrada

```
### [FECHA] — [Autor/Sesión]
**Descripción:** qué se hizo
**Archivos afectados:** lista de archivos
**Estado:** ✅ completado | ⚠️ parcial | ❌ bloqueado
**Notas:** contexto extra
```

---

## 2026-06-26 — Sesión Claude (reorganización y rename de modelos)

**Descripción:** Renames de clases de modelos de español a inglés en el frontend para consistencia con el resto del código en inglés. Remoción de dependencia circular en `ms-negocio/package.json`.

**Archivos afectados:**
- `frontend/src/app/models/service.model.ts`: `Servicio` → `Service`; se removió `Evidence[]` (era referencia circular)
- `frontend/src/app/models/evidence.model.ts`: `Evidencia` → `Evidence`; import de `Service` (antes `Servicio`)
- `frontend/src/app/models/construction.model.ts`: `Construccion` → `Construction`
- `frontend/src/app/models/combo.model.ts`: import `Construccion` → `Construction`
- `frontend/src/app/models/quotas.model.ts`: import `Servicio` → `Service`
- `frontend/src/app/models/combo-machinery.model.ts`: `ComboMaquinaria` → `ComboMachinery`
- `frontend/src/app/models/department-ruler.model.ts`: `GobernanteDepartamento` → `DepartmentRuler`; `Departamento` → `Department`
- `frontend/src/app/models/department.model.ts`: `Departamento` → `Department`
- `frontend/src/app/models/machinery-speciality.model.ts`: `EspecialidadMaquinaria` → `MachinerySpeciality`
- `frontend/src/app/models/maintenance.model.ts`: `Mantenimiento` → `Maintenance`; imports `Maquinaria` → `Machinery`, `Procedimiento` → `Procedure`
- `frontend/src/app/models/procedure.model.ts`: `Procedimiento` → `Procedure`; import `Mantenimiento` → `Maintenance`
- `frontend/src/app/models/speciality.model.ts`: `Especialidad` → `Speciality`
- `frontend/src/app/pages/ms-pages/service/list/list.component.ts`: usa `Service` en lugar de `Servicio`
- `frontend/src/app/pages/ms-pages/service/manage/manage.component.ts`: usa `Service` en lugar de `Servicio`
- `frontend/src/app/services/serviceService/service.service.ts`: usa `Service` en lugar de `Servicio`
- `ms-negocio/package.json`: se removió `"ms-cinema": "file:"` (auto-referencia que causaba error en install)

**Estado:** ✅ completado

---

## 2026-06-27 — Sesión Claude (corrección de bugs bloqueantes, puesta en marcha)

**Descripción:** Corrección de bugs que impedían levantar el proyecto. El backend y frontend quedaron corriendo.

### Bug 1 — .env con credenciales MySQL incorrectas

**Archivo:** `ms-negocio/.env`

**Problema:** La base de datos estaba mal configurada — `MYSQL_DB_NAME=lucid` (debería ser `ms_cinema`) y `MYSQL_PASSWORD=` (vacía, debería ser `lucid`). Además faltaban las variables de entorno para los microservicios.

**Solución aplicada:** Se corrigió `.env` a:
```
MYSQL_PASSWORD=lucid
MYSQL_DB_NAME=ms_cinema
MS_SECURITY=http://localhost:5000
MS_NOTIFICATIONS=http://localhost:8081
MS_PAYMENTS=http://localhost:8082
```

**Archivos afectados:** `ms-negocio/.env`
**Estado:** ✅ corregido

---

### Bug 2 — Merge conflicts sin resolver en ms-negocio

**Archivos con conflictos:**
- `ms-negocio/app/Validators/EspecialidadesValidator.ts`
- `ms-negocio/database/migrations/1744900000000_gobernantes.ts`
- `ms-negocio/database/migrations/1744931897252_servicios.ts`

**Problema:** Tres archivos tenían marcadores `<<<<<<< HEAD` / `>>>>>>>` de un merge de Git no resuelto. Esto causaba error de compilación TypeScript en todo el backend.

**Resolución aplicada:**
- `EspecialidadesValidator.ts`: Se mantuvo la versión HEAD (sin espacio extra).
- `gobernantes.ts`: Se hizo merge manual — se incluye `id_departamento` (de HEAD) + `defaultTo(this.now())` en los timestamps (de la rama feature). Resultado final incluye ambas mejoras.
- `servicios.ts`: Se tomó la versión de la rama feature — usa `dateTime` en lugar de `date` para las fechas (`f_inicio`, `f_fin`), incluye `.primary()` y `.defaultTo(this.now())`.

**Archivos afectados:**
- `ms-negocio/app/Validators/EspecialidadesValidator.ts`
- `ms-negocio/database/migrations/1744900000000_gobernantes.ts`
- `ms-negocio/database/migrations/1744931897252_servicios.ts`

**Estado:** ✅ corregido

---

### Bug 3 — Spec files con imports de clases renombradas

**Problema:** Los archivos de test todavía importaban los nombres en español (de antes del rename de la sesión anterior).

**Solución:** Se actualizaron los imports en los 4 spec files.

**Archivos afectados:**
- `frontend/src/app/models/combo-machinery.model.spec.ts`: `ComboMaquinaria` → `ComboMachinery`
- `frontend/src/app/models/construction.model.spec.ts`: `Construccion` → `Construction`
- `frontend/src/app/models/department-ruler.model.spec.ts`: `GobernanteDepartamento` → `DepartmentRuler`
- `frontend/src/app/models/procedure.model.spec.ts`: `Procedimiento` → `Procedure`

**Estado:** ✅ corregido

---

### Bug 4 — CAMBIO_CONTEXTO_PROYECTO.md truncado/corrupto

**Problema:** El archivo `CAMBIO_CONTEXTO_PROYECTO.md` solo tenía 157 bytes — el contenido estaba truncado en `## Form...[truncated]`.

**Solución:** Se reconstruyó el archivo completo con historial de cambios desde cero.

**Estado:** ✅ corregido (este archivo)

---

## 2026-06-27 (cont.) — Corrección de migraciones duplicadas y buggy

**Descripción:** Las migraciones tenían múltiples problemas que impedían que `node ace migration:run` completara.

### Bug 5 — Migraciones numeradas antiguas (1-12) duplicadas con las de timestamp

**Problema:** Al correr las migraciones, las 12 numeradas antiguas (`1_maquinas` … `12_combos`) corrían primero y creaban las tablas. Luego las de timestamp intentaban recrear las mismas tablas y fallaban.

**Solución:** El usuario ejecutó `node ace db:wipe` (DB era nueva, sin datos). Se eliminaron las 12 migraciones numeradas del filesystem. Las de timestamp son la versión definitiva.

**Archivos eliminados:**
`1_maquinas.ts`, `2_operarios.ts`, `3_turnos.ts`, `4_mantenimientos.ts`, `5_novedades.ts`, `6_especialidades.ts`, `7_operario_especialidades.ts`, `8_departamentos.ts`, `9_municipios.ts`, `10_gobernantes.ts`, `11_servicios.ts`, `12_combos.ts`

**Estado:** ✅ corregido

---

### Bug 6 — FK incompatible: `municipio_id` declarado como `string` en lugar de `integer unsigned`

**Problema:** Dos migraciones declaraban `municipio_id` como `string`, pero `municipios.id` es `int unsigned`. MySQL rechazaba el constraint de FK con error "incompatible types".

**Archivos corregidos:**
- `database/migrations/1744932067004_obras_municipios.ts`: `table.string('municipio_id')` → `table.integer('municipio_id').unsigned()`
- `database/migrations/1745700905987_gobernante_municipios.ts`: misma corrección

**Estado:** ✅ corregido

---

### Bug 7 — Migraciones de timestamp duplicadas entre sí

**Problema:** Varios pares de migraciones de timestamp también intentaban crear la misma tabla:
- `gobernante_municipios`: `1745700905987` (completa) y `1746034005609` (bare)
- `gobernante_departamentos`: `1745700774539` (completa) y `1746034124939` (bare)
- `repuestos`: `1745853107381` (con marca, precio) y `1747139706088` (minimalista)

**Solución:** Se eliminaron las versiones duplicadas más recientes y simples.

**Archivos eliminados:**
`1746034005609_gobernante_municipios.ts`, `1746034124939_gobernante_departamentos.ts`, `1747139706088_repuestos.ts`

**Estado:** ✅ corregido

---

## Estado actual del proyecto (2026-06-27 — final de sesión)

| Servicio | Estado | URL | Notas |
|---|---|---|---|
| Frontend (Angular 14) | ✅ corriendo | http://localhost:4200 | Compila sin errores TS |
| ms-negocio (AdonisJS) | ✅ corriendo | http://localhost:3333 | DB y endpoints funcionando |
| MySQL (ms_cinema) | ✅ operativo | 127.0.0.1:3306 | Todas las tablas creadas |
| ms_security (Spring Boot) | ❌ no iniciado | http://localhost:5000 | Requiere inicio manual |
| ms-notification (Python) | ❌ no iniciado | http://localhost:8081 | Requiere inicio manual |
| ms-payment (Python) | ❌ no iniciado | http://localhost:8082 | Requiere inicio manual |
| api-colombia (Express) | ❌ no iniciado | http://localhost:3000 | Requiere inicio manual |

**Verificación:** `GET http://localhost:3333/servicios` → `[]` ✅ | `GET http://localhost:3333/maquinas` → `[]` ✅

---

Última actualización: 2026-06-27
