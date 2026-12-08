# MEMORY.md — EET N° 3100 Staff Web Application

> Memoria encendida del agente (máx. 40 líneas). Estado operativo y decisiones recientes.

## 1. Estado del Proyecto
- **Stack**: Next.js 16.4.6 (App Router), React 19, TS strict, Tailwind v4, pnpm. Env: `LARAVEL_API_URL`.
- **Dependencias aprobadas**: `react-day-picker@10.0.2` (con date-fns). Sin otras dependencias externas.
- **Calidad**: Suite **1075/1075** en verde, `pnpm typecheck`, `pnpm lint` (0 errores) y `pnpm build` limpios. Script `pnpm test` corregido a `--test "tests/**/*.test.ts"`.

## 2. Estado de Especificaciones
- **Specs 001 a 012**: ✅ **Implementadas y cerradas** (Home, Icons, Footer, Register, Verify-Email, Login, Password-Recovery, Dashboard, Sidebar, Cursos, Staff, Alumnos).
- **Spec 013 (evaluación de inscripciones)**: ✅ **Implementada y cerrada** (2026-11-15; act. 2026-12-08: `fileNumber`, `book`, `folio` en fila de 3 columnas al inicio de aprobar/reasignar). 103 RF / 19 RNF / 34 CL.
  - *Alcance*: módulo «Inscripciones» para `ADMINISTRATIVO`/`ADMINISTRADOR`; listado único con pestañas (`?status=`, `all`), búsqueda en vivo, filtros (DNI/CUIL con máscara), orden y paginación editable (15); detalle en 2 columnas (web) / FABs (móvil) con tutor, certificados, PDF embebido (ver/descargar/imprimir) y 4 dictámenes con alertas de elección/confirmación; contador de pendientes en el dashboard.
  - *Arquitectura*: lógica pura en `app/lib/registrations/*`, red en `app/lib/api/registrations{,-form}.ts`, Server Actions en `app/lib/actions/registrations.ts`, UI en `app/ui/registrations/*`, rutas en `app/dashboard/registrations/*`.
  - *Fases A–L (T1–T58) completadas*: dominio → lógica de listado → validación/API → estados/guardias/acciones → navegación → listado UI → detalle UI → PDF → dictámenes → contador → pruebas → E2E/cierre.
  - *Fase L (cierre)*: se cableó `PdfModal` en el detalle (botón «Ver formulario PDF» en web y móvil, cerrando RF-50/51). E2E real con Chromium headless + backend Laravel (MariaDB) verificó: pestañas (Todas=6, Pendientes=2, Observadas=1, Reasignadas=1, Aprobadas=1, Rechazadas=1), búsqueda en vivo, orden, paginación; detalle completo + PDF (Descargar/Imprimir); dictámenes (aprobar elección→confirmación, rechazar, reasignar con selector, devolver con validación y mutación `OBSERVED`); contador 2→1; tutor denegado (`Próximamente`); responsive sin desborde 320–1920; sin datos sensibles en URL/consola; smoke de Cursos/Alumnos/Usuarios en verde.
- **Spec 015 (reportes del personal)**: ✅ **Spec, plan y tasks aprobadas y alineadas (R1/S1/V1/G1)** (2026-11-19, act. 2026-11-20). Módulo «Reportes» para `ADMINISTRATIVO`/`ADMINISTRADOR`. Artefactos en `specs/015-staff-reports/`. Pendiente: implementación (aprobación explícita).
- **Spec 017 (producción: raíz→home + sin indicadores dev)**: ✅ **Implementada y cerrada** (2026-12-01). `next.config.ts`: `devIndicators:false` + `async redirects()` `{ source:"/", destination:"/home", permanent:false }` (**307**); **`app/page.tsx` borrado** (plantilla Next raíz); `/home` intacto; `proxy.ts` sin cambios. Artefactos `specs/017-production-root-redirect/`. Verificado: `GET /`→307 `/home`, `GET /?x=1`→`/home?x=1`, `GET /home`→200, `GET /home/`→308→`/home`, sin contenido raíz, sin marcadores dev; build/typecheck/lint(0 err)/test **1072/1072** verde; `pnpm build` requirió `rm -rf .next` por tipos stale. Visual del globito no verificable (sin Chrome/Playwright Chromium).
- **Spec 016 (alumnos a cargo en detalle de usuario)**: ✅ **Implementada y cerrada** (2026-11-30). Agrega sección «Hijos/alumnos a cargo» en detalle `/dashboard/users/[userId]` para `ADMINISTRATIVO`/`ADMINISTRADOR`: mensaje vacío, lista nombre+apellido, «Ver más detalles» expandible con 10 campos (incl. auditoría), formato «No informado» y accesibilidad por teclado/ARIA. Parseo de `students` resiliente en API. Tests 1072/1072, lint/typecheck/build en verde.

- **Spec 014 (notificaciones)**: ✅ **Implementada y cerrada** (2026-11-19b). 130 RF / 16 RNF / 71 CL.
  - *Alcance*: bandeja propia para los tres roles, filtros «Todas»/«No leídas», detalle en modal, lectura automática, descarga de adjuntos y creación para `ADMINISTRATIVO`/`ADMINISTRADOR` (individual, curso, todos los tutores).
  - *Decisiones*: badge numérico junto a «Notificaciones» (oculto en 0/desconocido, «99+» desde 100, también contraído) vía Server Action + evento; lectura no optimista; detalle con cierre por fondo; alta en modal único y amplio (92vw); selectores de curso/tutor con lupa, filtro por tecla y máximo 4 con total/refinar; tutores con nombre, apellido, DNI, CUIL y correo; título recortado y puntos de código; errores `5xx`/`413` conservando redacción.
  - *Arquitectura*: dominio/reglas en `app/lib/notifications/*`, validación en `app/lib/validation/notifications.ts`, red en `app/lib/api/notifications.ts`, acciones en `app/lib/actions/notifications.ts`, UI en `app/ui/notifications/*`, ruta en `app/dashboard/notifications/*`.
  - *E2E real*: selectores con búsqueda por tecla (curso por especialidad/código, tutor por apellido/DNI), máximo 4 y total, teclado Enter/Escape, modal al 92% en 320/1280; bandeja, lectura, filtros, badge y descarga siguen en verde.
  - *Técnica*: `bodySizeLimit: "6mb"` para 5 MB; descarga por Server Action base64; directorio completo de tutores y filtro local; `ico-bell.svg` reutilizado; campana móvil retirada.

## 3. Decisiones Arquitectónicas y Convenciones
- **Auth y Sesión**: Cookies `httpOnly`, `sameSite: "lax"`, `secure` (prod). Tokens y credenciales nunca expuestos al cliente, DOM ni logs.
- **Backend Laravel**: Consumo exclusivo vía Server Actions (`app/lib/api/` y `app/lib/actions/`).
- **Privacidad UI**: DNI y CUIL se manejan en memoria/`sessionStorage`, nunca en parámetros de URL.
- **Idioma**: identificadores/tipos/rutas en inglés; textos UI y comentarios en español.

## 4. Deuda Técnica y Pendientes
- Backend `eet3100-inscripciones-api`: se corrigió `CourseController::available` (doble envoltura en `CourseResource`) para que `/api/courses/available` devuelva cursos; quedó sembrado el entorno de pruebas (users `admin@`/`administrativo@`/`tutor@eet3100.edu.ar`, password `password`; 4 cursos 2026; 6 inscripciones en todos los estados).
- Revalidar contratos HTTP reales de Laravel al conectar con el backend definitivo.
- **Filtros de usuarios**: el backend usa `first_name`/`last_name`/`email`; el módulo de Gestión de usuarios sigue enviando `name`/`lastname`/`dni`/`cuil`, por lo que esos filtros podrían no aplicarse. La búsqueda de tutores usa `first_name`/`last_name` y filtra DNI/CUIL en cliente.
- Pendientes menores spec 001: contraste de texto secundario en hero y metadata de `/home`.
