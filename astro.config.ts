import { defineConfig } from 'astro/config';

import tailwindcss from '@tailwindcss/vite';

// https://astro.build/config
export default defineConfig({
  // Ingresos pasó a ser parte del paso 1.
  redirects: {
    '/ingresos': '/',
  },
  vite: {
    plugins: [tailwindcss()],
  },
});
