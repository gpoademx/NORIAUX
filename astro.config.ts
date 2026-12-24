import { defineConfig } from 'astro/config';

import tailwindcss from '@tailwindcss/vite';

// https://astro.build/config
export default defineConfig({
  redirects: {
    // Ingresos pasó a ser parte del paso 1.
    '/ingresos': '/',
    // Portal de clientes regresó a Tesorería, como en NORIA.
    '/directorio/portal': '/tesoreria/portal',
    // Fondeos, efectivos y saldos a favor pasaron de Tesorería al apartado Fondos.
    '/tesoreria/fondeos': '/fondos/fondeos',
    '/tesoreria/efectivos': '/fondos/efectivos',
    '/tesoreria/custodia': '/fondos/saldos-a-favor',
  },
  vite: {
    plugins: [tailwindcss()],
  },
});
