# Plan — Spec 016: Alumnos a cargo en el detalle de usuario

**Spec:** `specs/016-detallestudent/spec.md` (Estado: aprobada)  
**Constitución:** `docs/constitution.md`  
**Skill:** `sdd`

## 1. Archivos y responsabilidades

| Acción | Archivo | Responsabilidad | RF/RNF |
|---|---|---|---|
| Modificar | `app/lib/users/types.ts` | Agregar tipos de dominio para alumno a cargo (`UserStudent`, o nombre equivalente) y extender `UserDetail` con la colección tipada de alumnos. Sin `any`. | RF-1, RF-4, RF-8 |
| Modificar | `app/lib/api/users.ts` | Parsear y normalizar `students` dentro de `parseUserDetail`. Extraer parser puro para alumno; tolerar colección ausente/no array como vacía; omitir entradas inválidas sin invalidar el detalle completo. | RF-3, RF-4, RF-13, RNF-5, CL-1, CL-4, CL-6 |
| Modificar | `app/lib/users/profile.ts` | Agregar función pura que compone los campos visibles del detalle expandido de un alumno, reutilizando formateadores existentes (`formatOptionalValue`, `formatProfileDate`, `formatProfileDateTime`) y etiqueta «No informado». | RF-8, RF-9, RF-10, RNF-5 |
| Modificar | `app/lib/users/labels.ts` | Agregar etiquetas necesarias para la sección/campos de alumno solo si no existen; mantener textos UI en español. | RF-8, P7/P16 |
| Crear | `app/ui/users/user-students-section.tsx` | Componente de UI para la sección «Hijos/alumnos a cargo»: estado vacío, lista nombre+apellido, acción «Ver más detalles» por alumno, expansión/colapso debajo del alumno, detalle con todos los campos. Interactividad mínima (`use client`) solo si se requiere estado local de expansión. | RF-1, RF-3, RF-4, RF-5, RF-6, RF-7, RF-8, RF-9, RF-10, RF-11, RF-12, RNF-1, RNF-2, RNF-3 |
| Modificar | `app/ui/users/user-detail.tsx` | Incorporar la nueva sección sin alterar las cuatro secciones existentes. La composición debe preservar el comportamiento actual de `getUserDetailSections` y el render de secciones existentes. | RF-1, RF-2, RNF-1, RNF-5 |
| Modificar | `app/ui/users/user-detail-skeleton.tsx` | Ajustar el esqueleto para contemplar la nueva sección, manteniendo accesibilidad y sin datos ficticios; evitar regresión visual significativa. | RNF-1, RNF-5 |
| Modificar (si aplica) | `app/dashboard/users/[userId]/page.tsx` | Solo si la composición requiere pasar datos ya disponibles; no cambiar guardias, estados de error, acceso denegado, not found ni acciones existentes. | RF-13, RNF-5 |
| Crear/Modificar tests | `tests/api/users.test.ts` | Cubrir parseo de `students` en detalle: presente, vacío, ausente, campos nulos, entradas inválidas omitidas, auditoría. | RF-3, RF-4, RF-8, RF-9, RF-13 |
| Modificar tests | `tests/users/user-detail.test.ts` | Verificar que las secciones existentes siguen iguales y agregar cobertura de composición de campos del alumno. | RF-2, RF-8, RF-9, RF-10, RNF-5 |
| Crear tests UI/lógica (según patrón repo) | `tests/users/user-students-section.test.ts` o equivalente | Cubrir estado vacío, lista, expansión/colapso, atributos accesibles y formato de campos. | RF-3, RF-4, RF-5, RF-6, RF-7, RF-11, RF-12 |

## 2. Funciones de lógica pura

| Función propuesta | Ubicación | Descripción | RF |
|---|---|---|---|
| `parseUserStudent(value)` | `app/lib/api/users.ts` | Valida/normaliza un alumno del contrato backend. Requiere campos mínimos identificables (`id`, `firstName`, `lastName`); normaliza opcionales a `string | null`; ignora entrada inválida devolviendo `null`. | RF-4, RF-8, RF-9, CL-4 |
| `parseUserStudents(value)` | `app/lib/api/users.ts` | Convierte `value` en arreglo de alumnos válidos. Si no es array, devuelve `[]`. Filtra entradas inválidas para no romper el detalle. | RF-3, RF-13, CL-1, CL-6, RNF-5 |
| `getUserStudentFullName(student)` | `app/lib/users/profile.ts` o `labels.ts` | Devuelve nombre visible `firstName + lastName` recortado; fallback seguro si falta dato inesperado. | RF-4 |
| `getUserStudentDetailFields(student)` | `app/lib/users/profile.ts` | Devuelve arreglo ordenado de campos del detalle expandido: DNI, CUIL, correo, teléfono, fecha nacimiento, género, lugar nacimiento, domicilio, fecha creación, última actualización. Usa `formatOptionalValue`, `formatProfileDate`, `formatProfileDateTime`. | RF-8, RF-9, RF-10 |
| `hasUserStudents(user/students)` | `app/lib/users/profile.ts` o componente | Indica si hay alumnos válidos para mostrar lista; simplifica render de vacío/lista. | RF-3, RF-4 |

## 3. Decisiones justificadas

| # | Decisión | Justificación | Alternativa descartada | RF/RNF |
|---|---|---|---|---|
| D1 | **Extender `UserDetail` con `students: readonly UserStudent[]` normalizado a arreglo vacío.** El parser acepta `students` ausente/no array como `[]`. | El detalle ya carga por `GET /api/users/{userId}`; agregar el campo al contrato existente evita solicitudes extra y cumple la sección en la misma pantalla. Normalizar a vacío simplifica el UI y cubre CL-1. | Hacer un fetch separado de alumnos: descartado por complejidad innecesaria, más estados de error y riesgo de inconsistencia con el detalle. | RF-1, RF-3, RF-13, RNF-5 |
| D2 | **Omitir entradas de alumno inválidas en vez de fallar todo `parseUserDetail`.** | Una entrada malformada no debe impedir ver las secciones existentes del usuario (regresión). La pantalla ya tiene datos válidos del usuario; se prioriza resiliencia y no regresión. | Rechazar todo el detalle si un alumno es inválido: descartado porque convertiría un problema parcial en fallo total de la pantalla, afectando RF-2/RNF-5. | RF-2, RF-13, RNF-5, CL-6 |
| D3 | **Implementar expansión con estado local en un componente cliente hoja, usando `<button>` con `aria-expanded` y `aria-controls`.** Cada alumno tendrá un panel con id estable derivado del id del alumno. | Cumple RF-6/RF-7/RF-11/RF-12 con semántica accesible nativa. La interactividad es local y no requiere cambiar la ruta ni exponer datos en URL. | Usar `<details>/<summary>`: viable, pero el control de etiqueta/estado y composición visual puede ser menos alineable con el patrón de botón/acción del sistema; se puede evaluar en implementación, pero el plan fija el requisito accesible. Modal: descartado por decisión del usuario (A). | RF-6, RF-7, RF-11, RF-12, RNF-2, RNF-4 |
| D4 | **Renderizar la sección de alumnos como sección adicional, sin modificar `getUserDetailSections`.** `UserDetailView` mantendrá el grid actual y agregará la sección de alumnos como bloque separado (o sección adicional con el mismo estilo), preservando la salida de las cuatro secciones existentes. | Minimiza riesgo de regresión en tests y UI existente; las secciones actuales ya están cubiertas por pruebas. | Modificar `getUserDetailSections` para incluir alumnos: posible, pero mezcla responsabilidades y obliga a adaptar tests/contratos existentes; mayor superficie de regresión. | RF-1, RF-2, RNF-1, RNF-5 |
| D5 | **Reutilizar formateadores existentes de fecha/valor.** Fecha de nacimiento con `formatProfileDate`; `created_at`/`updated_at` con `formatProfileDateTime`; texto opcional con `formatOptionalValue`. | Consistencia visual/formato con el detalle actual (RNF-1, RF-10) y menor duplicación. | Crear formateadores nuevos para alumnos: descartado por duplicación y riesgo de inconsistencia. | RF-9, RF-10, RNF-1 |
| D6 | **No exponer datos de alumnos en URL ni almacenamiento persistente.** La expansión es estado efímero de UI. | Cumple privacidad y el alcance: detalle en la misma pantalla, sin navegación adicional. | Persistir expansión en query params/localStorage: descartado por innecesario y por RNF-4. | RNF-4 |

## 4. Estrategia de tests

### 4.1 Principios

- TDD por tarea en implementación: primero test, luego código, luego verde.
- Cobertura enfocada en RF/RNF de la spec 016, sin tocar comportamiento no relacionado.
- Mantener suite existente en verde; agregar regresión para las cuatro secciones actuales.

### 4.2 Casos

| Nivel | Caso | Cubre |
|---|---|---|
| Unitario API | `parseUserDetail` incluye `students` normalizados con todos los campos. | RF-4, RF-8 |
| Unitario API | `students` ausente, null o no array => `[]`. | RF-3, CL-1 |
| Unitario API | Campos opcionales de alumno nulos/vacíos se normalizan a `null`. | RF-9, CL-4 |
| Unitario API | Entrada de alumno inválida se omite sin invalidar detalle. | RF-13, RNF-5 |
| Unitario perfil | Campos del detalle expandido incluyen los 10 campos en orden y usan «No informado». | RF-8, RF-9 |
| Unitario perfil | Fechas usan formato de fecha y fecha-hora consistente. | RF-10 |
| Regresión perfil/UI | `getUserDetailSections` sigue devolviendo las 4 secciones existentes con mismos valores. | RF-2, RNF-5 |
| UI/componente | Sin alumnos muestra mensaje informativo. | RF-3, CL-1 |
| UI/componente | Con alumnos muestra nombre/apellido y botón «Ver más detalles». | RF-4, RF-5, CL-2 |
| UI/componente | Activar «Ver más detalles» expande debajo del alumno; activar de nuevo colapsa. | RF-6, RF-7, CL-3 |
| Accesibilidad | Botón tiene nombre accesible, `aria-expanded`, `aria-controls` y es operable por teclado. | RF-11, RF-12, RNF-2 |
| Regresión visual/estructura | Skeleton/detail no rompe layout responsive básico; sin desborde obvio en markup. | RNF-3 |

### 4.3 Verificación final

- `pnpm lint`
- `pnpm typecheck`
- `pnpm build`
- `pnpm test` (o subconjunto relevante primero, luego suite completa según impacto)

## 5. Trazabilidad

- **Sección y ubicación**: RF-1, RF-2 → `user-detail.tsx`, `user-students-section.tsx`.
- **Vacío/lista**: RF-3, RF-4, RF-5 → parser + componente.
- **Expandir/colapsar**: RF-6, RF-7, RF-11, RF-12 → componente cliente con semántica ARIA.
- **Campos y formato**: RF-8, RF-9, RF-10 → tipos, parser, `profile.ts`, formateadores existentes.
- **Error del detalle**: RF-13 → sin cambios de flujo de error; parser resiliente; página mantiene comportamiento actual.
- **No regresión**: RNF-1 a RNF-5 → composición aditiva, tests de regresión, reutilización de patrones.