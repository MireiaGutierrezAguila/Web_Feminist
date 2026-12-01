// Configuración de Astro para la web Feminist.
// Idiomas publicados: deben coincidir con «idiomas» de src/i18n/index.ts. Previstos (Mireia, 01-12-2026):
// va (valenciano), eu (euskera) y oc (aranés); se añaden aquí cuando su interfaz esté traducida (gl, desde el 01-12-2026).
import { defineConfig } from 'astro/config';

export default defineConfig({
  i18n: {
    locales: ['es', 'ca', 'gl', 'en'],
    defaultLocale: 'es',
    routing: {
      // Todas las páginas llevan el idioma en la ruta (/es/, /ca/, /en/)
      prefixDefaultLocale: true,
    },
  },
});
