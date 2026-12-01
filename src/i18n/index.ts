// Textos de interfaz por idioma.
// Idiomas previstos (decisión de Mireia, 01-12-2026): castellano, catalán, valenciano, gallego, euskera, aranés e inglés.
// Para PUBLICAR uno nuevo: crear su archivo .json (con la interfaz traducida), importarlo en «textos» y añadir su ruta
// a «idiomas» y a astro.config.mjs. Hasta entonces no se generan sus páginas ni sale en el selector.
import es from './es.json';
import ca from './ca.json';
import en from './en.json';
import gl from './gl.json';
import eu from './eu.json';
import va from './va.json';
import oc from './oc.json';

// Idiomas publicados (los que tienen al menos la interfaz traducida). Es la parte de la URL: /es/, /ca/…
// Este orden es también el del desplegable del selector. Gallego, euskera, valenciano y aranés publicados el 01-12-2026
// (traducciones de Claude pendientes de revisión; va.json solo lleva lo que cambia respecto al catalán).
export const idiomas = ['es', 'ca', 'va', 'gl', 'eu', 'oc', 'en'] as const;
export type Idioma = (typeof idiomas)[number];

// Todos los idiomas previstos:
//  · etiqueta: código oficial (BCP 47) que va en <html lang>; así el lector de pantalla y los buscadores saben qué lengua es.
//  · nombre: escrito en ese mismo idioma (no se traduce: así lo reconoce quien lo habla).
//  · respaldo: de qué idiomas se toma un texto que falte (al final, siempre el castellano).
//    El valenciano es una variante del catalán: lo que no tenga propio, en catalán.
export const infoIdiomas: Record<string, { etiqueta: string; nombre: string; respaldo: string[] }> = {
  es: { etiqueta: 'es', nombre: 'Castellano', respaldo: [] },
  ca: { etiqueta: 'ca', nombre: 'Català', respaldo: [] },
  va: { etiqueta: 'ca-valencia', nombre: 'Valencià', respaldo: ['ca'] },
  gl: { etiqueta: 'gl', nombre: 'Galego', respaldo: [] },
  eu: { etiqueta: 'eu', nombre: 'Euskara', respaldo: [] },
  oc: { etiqueta: 'oc-aranes', nombre: 'Aranés', respaldo: [] },
  en: { etiqueta: 'en', nombre: 'English', respaldo: [] },
};

// Nombre de cada idioma en su lengua (lo usa el selector de idioma)
export const nombreIdioma: Record<string, string> = Object.fromEntries(
  Object.entries(infoIdiomas).map(([ruta, info]) => [ruta, info.nombre]),
);

// Código oficial de un idioma para <html lang> y hreflang (p. ej. 'va' → 'ca-valencia')
export function etiquetaIdioma(lang: string): string {
  return infoIdiomas[lang]?.etiqueta ?? lang;
}

// Orden en que se busca un texto: el idioma pedido, sus respaldos y el castellano
export function cadenaIdiomas(lang: string): string[] {
  const lista = [lang, ...(infoIdiomas[lang]?.respaldo ?? []), 'es'];
  return lista.filter((l, i) => lista.indexOf(l) === i);
}

const textos: Record<string, unknown> = { es, ca, va, gl, eu, oc, en };

// Busca una clave con puntos ("juego.titulo") dentro de un archivo de idioma
function buscar(archivo: unknown, clave: string): string | undefined {
  let valor: unknown = archivo;
  for (const parte of clave.split('.')) {
    if (valor === null || typeof valor !== 'object') return undefined;
    valor = (valor as Record<string, unknown>)[parte];
  }
  return typeof valor === 'string' ? valor : undefined;
}

// Devuelve una función t('clave') para el idioma pedido. Si al idioma le falta un texto, se busca en sus
// respaldos y en el castellano (nunca un hueco); si tampoco existe, la propia clave, para verlo enseguida.
export function usarTextos(lang: string) {
  const cadena = cadenaIdiomas(lang);
  return (clave: string): string => {
    for (const l of cadena) {
      const v = buscar(textos[l], clave);
      if (v !== undefined) return v;
    }
    return clave;
  };
}

// Todos los textos de una sección ("scripts"), con el castellano debajo para rellenar lo que falte.
// Se usa para pasar a los scripts del navegador (public/js/) los textos que escriben.
// (Una sección puede llevar también listas u objetos, como los nombres de los meses.)
export function seccion(lang: string, nombre: string): Record<string, unknown> {
  const de = (archivo: unknown) =>
    ((archivo as Record<string, unknown>)?.[nombre] ?? {}) as Record<string, unknown>;
  // del castellano al idioma pedido: cada capa tapa a la anterior
  return Object.assign({}, ...cadenaIdiomas(lang).reverse().map((l) => de(textos[l])));
}

// Para los datos con un campo por idioma ({ es: '…', ca: '…' }): el idioma pedido, sus respaldos o el castellano
export function enIdioma(o: Record<string, string>, lang: string): string {
  for (const l of cadenaIdiomas(lang)) {
    if (o[l] !== undefined) return o[l];
  }
  return o.es;
}
