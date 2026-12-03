// Configuración de Astro para la web Feminist.
// Idiomas publicados: deben coincidir con «idiomas» de src/i18n/index.ts. Las 7 lenguas previstas (Mireia, 01-12-2026)
// ya tienen la interfaz traducida: va = valenciano, oc = aranés (sus códigos oficiales están en infoIdiomas).
import { defineConfig } from 'astro/config';

export default defineConfig({
  // Dirección definitiva de la web (dominio comprado el 03-12-2026)
  site: 'https://feministweb.com',
  i18n: {
    locales: ['es', 'ca', 'va', 'gl', 'eu', 'oc', 'en'],
    defaultLocale: 'es',
    routing: {
      // Todas las páginas llevan el idioma en la ruta (/es/, /ca/, /en/)
      prefixDefaultLocale: true,
    },
  },
});
