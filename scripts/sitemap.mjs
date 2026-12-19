// Crea dist/sitemap.xml (el mapa del sitio para los buscadores) después de construir la web, sin instalar nada.
// Recorre las páginas generadas y deja fuera la página 404 y las que solo redirigen.
// Cada dirección lista también sus versiones en los demás idiomas (hreflang), como recomienda Google.
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, relative, sep } from 'node:path';

const WEB = 'https://feministweb.com';
const SALIDA = 'dist';

const paginas = readdirSync(SALIDA, { recursive: true })
  .map((f) => join(SALIDA, f))
  .filter((f) => f.endsWith(`${sep}index.html`))
  .filter((f) => !readFileSync(f, 'utf8').includes('http-equiv="refresh"'))
  .map((f) => `${WEB}/${relative(SALIDA, f).split(sep).slice(0, -1).join('/')}/`)
  .sort();

// Código oficial de cada idioma para hreflang (el valenciano y el aranés llevan el suyo; ver src/i18n/index.ts)
const ETIQUETAS = { es: 'es', ca: 'ca', va: 'ca-valencia', gl: 'gl', eu: 'eu', oc: 'oc-aranes', en: 'en' };
const IDIOMAS = Object.keys(ETIQUETAS);
const existentes = new Set(paginas);
// «https://feministweb.com/es/glosario/» → «glosario/»
const sinIdioma = (u) => u.slice(WEB.length + 1).split('/').slice(1).join('/');

// Todas las versiones de una página (incluida ella misma) y la de castellano como x-default
function alternativas(u) {
  const resto = sinIdioma(u);
  const filas = IDIOMAS.map((l) => ({ l, url: `${WEB}/${l}/${resto}` }))
    .filter((v) => existentes.has(v.url))
    .map((v) => `    <xhtml:link rel="alternate" hreflang="${ETIQUETAS[v.l]}" href="${encodeURI(v.url)}"/>`);
  const es = `${WEB}/es/${resto}`;
  if (existentes.has(es)) {
    filas.push(`    <xhtml:link rel="alternate" hreflang="x-default" href="${encodeURI(es)}"/>`);
  }
  return filas.join('\n');
}

const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${paginas.map((u) => `  <url>\n    <loc>${encodeURI(u)}</loc>\n${alternativas(u)}\n  </url>`).join('\n')}
</urlset>
`;
writeFileSync(join(SALIDA, 'sitemap.xml'), xml);
console.log(`sitemap.xml: ${paginas.length} páginas`);
