# Spec 017 — Redirección de raíz a /home y retirada de indicadores de desarrollo

**Estado:** implementada

## Contexto y objetivo
Preparar la aplicación para producción. (a) La ruta raíz `/` hoy sirve la plantilla por defecto de
Next.js (logo + texto "To get started, edit the page.tsx file..."); debe redirigir a la pantalla de
inicio real `/home` y no servir contenido propio, quedando `/` inaccesible como página. (b) Retirar
el indicador/globito flotante de desarrollo de Next.js (movible, muestra errores/avisos de desarrollo).

Proyecto: EET N° 3100 Staff Web Application. Stack: Next.js 16.4.6 (App Router), React 19,
TypeScript strict, Tailwind v4, pnpm. La pantalla principal vive en `app/home` → ruta `/home`.

## Usuarios
- **PÚBLICO** (sin auth): cualquiera que abra `/` debe terminar en `/home`.
- **Roles autenticados**: idem; la redirección no depende de sesión.
- **Operador/Dev**: no debe ver la plantilla por defecto de Next.js en raíz ni el globito de desarrollo.

## Historias de usuario
- HU-1. Como visitante, quiero que al entrar en `/` se me redirija a `/home` para ver la pantalla de inicio institucional.
- HU-2. Como operador, quiero que `/` no sirva ninguna página propia (inaccesible como contenido) para no exponer la plantilla por defecto de Next.js.
- HU-3. Como operador, quiero eliminar el globito flotante de desarrollo de Next.js para una app lista para producción.

## Requisitos funcionales (EARS - español)
- RF-1: CUANDO un cliente solicita `GET /`, EL SISTEMA responde con redirección **307** con destino `/home`. (HU-1)
- RF-2: CUANDO un cliente solicita `GET /`, EL SISTEMA NO devuelve contenido de página en la raíz; siempre redirige. (HU-2)
- RF-3: EL SISTEMA no registra ninguna página/plantilla por defecto de Next.js en la raíz; la pantalla principal vive únicamente en `/home`. (HU-2)
- RF-4: CUANDO la navegación es client-side hacia `/`, EL SISTEMA también redirige a `/home`. (HU-1)
- RF-5: EL SISTEMA no renderiza el indicador de desarrollo (globito) de Next.js en ningún modo; los errores de compilación/runtime se siguen reportando por canales normales. (HU-3)
- RF-6: CUANDO la app se sirve en producción (`next build` + `next start`), `/` redirige a `/home` y no aparece ningún indicador de desarrollo. (HU-1, HU-3)

## Requisitos no funcionales
- RNF-1: Sin dependencias externas nuevas; `next.config.ts` tipado con `NextConfig`; TypeScript estricto sin `any`.
- RNF-2: `pnpm build`, `pnpm typecheck`, `pnpm lint` y `pnpm test` en verde.
- RNF-3: No romper `proxy.ts` (`matcher` `/login` + `/dashboard/:path*`) ni las rutas existentes.
- RNF-4: No cambiar el comportamiento global de trailing slash; no activar `trailingSlash`.
- RNF-5: Conservar configuración existente de `next.config.ts` (`experimental.serverActions.bodySizeLimit`, `turbopack`).

## Casos límite
- CL-1: `GET /?foo=bar` redirige a `/home` (los query params se propagan; el destino sigue siendo `/home`).
- CL-2: `GET /home/` se normaliza a `/home` (trailingSlash por defecto `false`); no hay bucle de redirección porque el destino es `/home`, no `/`.
- CL-3: tras borrar `app/page.tsx`, `/` solo existe como redirección; `LayoutProps<"/">` sigue válido (root layout siempre presente); se regeneran tipos con `pnpm build`.
- CL-4: las Server Actions / RSC sobre otras rutas no se ven afectadas; `matcher` de `proxy.ts` no incluye `/`.
- CL-5: los errores de compilación/runtime siguen notificándose pese a `devIndicators: false`.

## Fuera de alcance
- Metadata/SEO de `/home` (pendiente conocido: `app/metadata.ts` no importado; título "Create Next App").
- Enlace `href="/courses"` en `/home` sin ruta `app/courses` (404); ver observaciones de la planificación.
- `trailingSlash` global, headers de seguridad, cambios en `proxy.ts`, resto de pulido de producción.

## Criterios de finalización (Definition of Done)
- [ ] `GET /` responde 307 con `Location: /home`; no hay contenido propio en la raíz.
- [ ] No existe `app/page.tsx` de plantilla Next.js en la raíz.
- [ ] `devIndicators: false`; sin globito en desarrollo; nada extra en producción; errores siguen visibles.
- [ ] `pnpm build`, `pnpm typecheck`, `pnpm lint`, `pnpm test` en verde.
- [ ] Verificación runtime (dev + `next build && next start`) documentada.
- [ ] `MEMORY.md` actualizado; spec marcada implementada.

## Dudas abiertas
- (Resueltas por el usuario, 2026-12-01) nombre `017-production-root-redirect`; `permanent: false` (307); destino `/home` (no `/home/`).
