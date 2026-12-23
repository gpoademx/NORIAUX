import { defineConfig } from 'astro/config';

import tailwindcss from '@tailwindcss/vite';

// https://astro.build/config
export default defineConfig({
  redirects: {
    // Ingresos pasó a ser parte del paso 1.
    '/ingresos': '/',
    // Portal de clientes regresó a Tesorería, como en NORIA.
    '/directorio/portal': '/tesoreria/portal',
  },
  vite: {
    plugins: [tailwindcss()],
  },
});
