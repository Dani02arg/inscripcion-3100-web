# Tareas — Spec 017

Orden de dependencia; cada tarea ≤ 20–30 min. Estado inicial: T1 hecho (spec aprobada).

- [x] **T1. Spec 017 aprobada.** RF-1..RF-6
  - Hecho cuando: `spec.md` aprobada por el usuario; dudas abiertas resueltas (nombre `017-production-root-redirect`, 307, `/home`).
- [x] **T2. Redirección de raíz.** RF-1, RF-4, CL-1, CL-2
  - `next.config.ts`: `async redirects()` con `{ source: "/", destination: "/home", permanent: false }`.
  - Hecho cuando: `pnpm build` ok; `GET /` → 307 `Location: /home`; `GET /?x=1` redirige; `GET /home` → 200; `GET /home/` → `/home`; sin bucle.
- [x] **T3. Quitar plantilla raíz.** RF-2, RF-3, CL-3
  - Borrar `app/page.tsx`.
  - Hecho cuando: no existe el archivo; `pnpm build` regenera tipos; `/` no sirve contenido propio; `pnpm typecheck` verde.
- [x] **T4. Ocultar indicador de desarrollo.** RF-5, RF-6, CL-5
  - `next.config.ts`: `devIndicators: false`.
  - Hecho cuando: `pnpm dev` sin globito; errores de compilación/runtime siguen visibles; producción sin indicador.
  - Verificación: `devIndicators:false` (doc Next 16); producción sin marcadores dev; `pnpm dev` `/`→307 `/home`. Visual del globito no verificable en este entorno (sin Chrome/Playwright Chromium).
- [x] **T5. Verificación completa.** RNF-1..RNF-5
  - `pnpm build`, `pnpm typecheck`, `pnpm lint`, `pnpm test` en verde; verificación runtime dev + `next build && next start`.
  - Hecho cuando: comandos en verde y checks runtime documentados; sin dependencias nuevas.
- [x] **T6. Cierre.** Constitución #10, SDD
  - Actualizar `MEMORY.md` (≤ 40 líneas); marcar spec 017 implementada.
  - Hecho cuando: `MEMORY.md` actualizado; `spec.md` Estado → implementada; tareas marcadas.
