import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Oculta el indicador/globito flotante de desarrollo de Next.js (los errores siguen visibles).
  devIndicators: false,

  // La raíz "/" siempre redirige a la pantalla de inicio; no sirve contenido propio. 307 temporal.
  async redirects() {
    return [{ source: "/", destination: "/home", permanent: false }];
  },

  experimental: {
    serverActions: {
      bodySizeLimit: "6mb",
    },
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
