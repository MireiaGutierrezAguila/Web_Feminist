// Crea dist/sitemap.xml (el mapa del sitio para los buscadores) después de construir la web, sin instalar nada.
// Recorre las páginas generadas y deja fuera la página 404 y las que solo redirigen.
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

const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${paginas.map((u) => `  <url><loc>${encodeURI(u)}</loc></url>`).join('\n')}
</urlset>
`;
writeFileSync(join(SALIDA, 'sitemap.xml'), xml);
console.log(`sitemap.xml: ${paginas.length} páginas`);
