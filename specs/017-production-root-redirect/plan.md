# Plan — Spec 017 (redirección de raíz a /home + retirada de indicadores de desarrollo)

## Archivos y responsabilidades

| Archivo | Cambio | RF que cubre |
|---|---|---|
| `next.config.ts` | Añadir `devIndicators: false`. Añadir `async redirects()` con `{ source: "/", destination: "/home", permanent: false }`. Conservar `experimental.serverActions.bodySizeLimit` y `turbopack`. Tipado `NextConfig`. | RF-1, RF-4, RF-5, RF-6, RNF-1, RNF-3, RNF-4, RNF-5 |
| `app/page.tsx` | **Eliminar** la plantilla por defecto de Next.js en la raíz. | RF-2, RF-3, CL-3 |
| `app/layout.tsx` | Sin cambios. `LayoutProps<"/">` sigue válido; regenerar tipos con `pnpm build`. | CL-3 |
| `app/home/page.tsx` | Sin cambios. | RF-1, RF-3 |
| `proxy.ts` | Sin cambios. `matcher` no incluye `/`; config `redirects` se evalúa antes que proxy. | RNF-3, CL-4 |
| `MEMORY.md` | Actualizar al cerrar; ≤ 40 líneas. | Constitución (memoria encendida) |

## Decisiones justificadas (con alternativa descartada)

1. **`redirects` en `next.config` vs `redirect()`/`permanentRedirect()` en `app/page.tsx` vs proxy.**
   Elegido `next.config.redirects`. Recomendado por la documentación Next 16 para redirigir una ruta
   entrante; se evalúa **antes** que proxy y que el filesystem; cubre carga completa y navegación
   client-side en App Router; permite **borrar** `app/page.tsx`. `redirect()` en page exigiría mantener
   un archivo en raíz (funciona, 307; `permanentRedirect` → 308); proxy es más pesado y su matcher no
   incluye `/`. No se combinan mecanismos (redundante). **Doc:**
   `node_modules/next/dist/docs/01-app/03-api-reference/05-config/01-next-config-js/redirects.md`.
2. **`permanent: false` (307) vs `permanent: true` (308).** Elegido **307** (`permanent:false`) para no
   cachear permanentemente en navegadores durante el rollout; 308 es un cambio de un valor si se quiere
   permanencia/SEO. Decisión del usuario.
3. **destino `/home` vs `/home/`.** Elegido **`/home`** canónico. Con `trailingSlash` por defecto
   `false`, `/home/` se normaliza a `/home`. **No** activar `trailingSlash: true` global (afectaría todas
   las rutas, `proxy` matchers, enlaces y tests). `/` deja de servir contenido; "inaccesible" = siempre
   redirección. Decisión del usuario.
4. **`devIndicators: false`.** Mecanismo documentado en Next 16; no toca runtime; sigue reportando
   errores de compilación/runtime. En `next build && next start` el indicador no se renderiza igualmente.
   Alternativas descartadas: `position` (solo reubica el globito); opciones removidas en v16
   (`appIsrStatus`, `buildActivity`, `buildActivityPosition`). **Doc:**
   `node_modules/next/dist/docs/01-app/03-api-reference/05-config/01-next-config-js/devIndicators.md`.
5. **Conservar `experimental` y `turbopack`.** No alterar config existente. No instalar dependencias
   (Constitución #8). TS estricto sin `any` (#2); comentarios en español (#7/#16).

## Lógica pura y funciones
No se introduce lógica de negocio nueva. El cambio es configuración declarativa de Next.js. No hay
función pura que añadir. (Opcional, no requerido: un test ligero que `import` la config y verifique
forma del array de `redirects`; no se incluye para mantener el alcance.)

## Estrategia de tests / verificación
- `pnpm build` (`next build` + typegen) + `pnpm typecheck` + `pnpm lint` + `pnpm test` en verde.
- Runtime **dev** (`pnpm dev`): `GET /` → aterriza en `/home`; sin globito; errores siguen visibles.
- Runtime **producción** (`pnpm build && pnpm start`): `GET /` → 307 `Location: /home`; sin cuerpo
  propio en raíz; `GET /home` → 200; `GET /home/` → `/home`; `GET /?x=1` redirige; sin bucle.
- No se añaden tests unitarios porque no hay lógica pura nueva; la verificación es de config + runtime.

## Diff aplicado
```ts
// next.config.ts
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Oculta el indicador/globito flotante de desarrollo de Next.js (errores siguen visibles).
  devIndicators: false,

  // La raíz "/" siempre redirige a la pantalla de inicio; no sirve contenido propio. 307 temporal.
  async redirects() {
    return [
      { source: "/", destination: "/home", permanent: false },
    ];
  },

  experimental: { serverActions: { bodySizeLimit: "6mb" } },
  turbopack: { rules: { "*.css": { loaders: ["@tailwindcss/turbopack"], as: "*.css" } } },
};

export default nextConfig;
```
`app/page.tsx` eliminado.
