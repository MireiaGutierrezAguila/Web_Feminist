# Web Feminist — Documento del proyecto

> Documento de producto de la web. Recoge objetivos, secciones, actividades y decisiones.
> Origen: página de Confluence "Documentación web Mujeres de la Historia" (espacio IC).
> Cuando cambie algo importante, se actualiza aquí.

---

## 1. Objetivos

1. **Dar continuidad al videojuego *Feminist*** (juego móvil hecho en Unreal Engine, publicado en itch.io y próximamente en Google Play). El juego enlazará a esta web y la web servirá también para dar a conocer el juego.
2. **Concienciar sobre la importancia del feminismo**, llegando al máximo de personas: mujeres y hombres, jóvenes, niñas y niños. Que conozcan su historia y reflexionen sobre ella.
3. **Educar.** Mireia fue maestra durante años y le apasiona educar. La web debe tener un enfoque didáctico, adaptado a distintas edades.
4. **Ser un ejemplo de que las mujeres podemos ser lo que queramos.** Debe quedar claro que toda la web la ha hecho una mujer, en un sector (la informática) donde las mujeres son una clara minoría. Mireia pasó de la educación a la informática, un trabajo que en su momento ni se había planteado.
5. **Ser una web fiable.** Todo, absolutamente todo, debe tener referencias visibles de dónde sale la información.

## 2. Público
- Muy amplio: niñas y niños, adolescentes y adultos.
- Uso desde móvil (prioritario) y desde ordenador.
- Puede usarse en colegios e institutos.
- Como hay menores, la web no pide ni guarda datos personales. Los anuncios sí usan cookies: solo se cargan tras aceptar el aviso de consentimiento y son no personalizados (ver 5.8).

## 3. Especificaciones generales
- **Responsive**, pensada primero para móvil y uso táctil.
- **Idiomas:** castellano, catalán e inglés.
  - *Decisión (Mireia, 2026-12-01):* añadir **todas las lenguas oficiales de España**: gallego, euskera, valenciano (como variante del catalán) y aranés. Por fases: 1) preparar la web para muchos idiomas; 2) gallego y euskera; 3) valenciano y aranés. En cada lengua, primero la interfaz y después los datos. Las traducciones son de Claude y quedan pendientes de revisión (euskera y aranés, no van a tener revision, hay una frase en la web que lo juestifica e inica donde puedes mandar sugerencias o mejoras). Lo que falte se muestra en castellano.
  - *Selector de idioma:* desplegable. Fuera del desplegable se ven siempre el idioma seleccionado, castellano y catalán (decisión de Mireia). Un idioma no se ofrece hasta tener al menos la interfaz traducida.
  - *Lenguaje:* toda la web se dirige a quien la lee en **femenino genérico**, como reivindicación (también en las traducciones); solo la actividad «¿Qué anuncios te salen?» usa lenguaje neutro.
- **Sin cuentas ni servidor.** El progreso se guarda en el navegador.
- **Fuentes visibles en todo el contenido.** Forma de mostrarlas: [POR DECIDIR — p. ej. botón "Fuentes" en cada ficha y actividad, y una página general de fuentes].
- **Firma** en el pie de todas las páginas: "Diseñada, programada y probada por Mireia Gutiérrez".

---

## 4. Entrada a la web
*Hecha el 2026-12-02 (decisión de Mireia). Sustituye a las ideas anteriores: el logo dibujándose y el túnel con un personaje.*
- **Qué se ve:** se trazan dos círculos, aparece «mujer» en 12 lenguas siguiendo el círculo, después la chica de Feminist (dibujo de Mireia) apareciendo suavemente, sin cambiar de tamaño, cuatro estrellas, y todo se ilumina en violeta. A los 6,2 segundos se abre la portada. Estilo parecido a la entrada del portfolio de Mireia.
- **Cuándo sale:** al abrir o recargar la portada. No sale al volver atrás, al llegar a una sección concreta, al venir de otra página de la web (logo «Feminist», cambio de idioma) ni con «reducir movimiento».
- **Cómo se salta:** con un clic, un toque, una tecla o la rueda. Nunca bloquea la web: a los 15 segundos se quita pase lo que pase.
- **Archivos:** `src/components/portada/Entrada.astro`, `public/js/entrada.js`, `public/css/entrada.css`, `public/img/entrada/mujer.png` y las palabras en `src/data/entrada.json`.

## 5. Secciones

### 5.1 Portada
- Presentación y explicación de la web.
- **Una mujer cada día:** una mujer que nació o hizo algo importante un día como hoy. Da motivos para volver.

### 5.2 Mujeres de la historia (fichas en carrusel)
- Carrusel de tarjetas.
- Cada tarjeta muestra el **dibujo de la mujer moviendo la cabeza, como en el juego**. Al tocarla, la tarjeta **gira y muestra la foto de la mujer real**.
- **El texto de las fichas lo escribe Mireia** (ya hay 11 y habrá más). **No se cambian sus palabras.**
- Mujeres que ya aparecen en el juego, entre otras: Ada Lovelace, Rosa Parks, Frida Kahlo, Hedy Lamarr, Emma Goldman e Hipatia de Alejandría.
- Formato de animación del dibujo: [POR DECIDIR — vídeo WebM con transparencia, sprite sheet o animación por partes].

**Estructura de una ficha** (datos de cada mujer):
| Campo | Ejemplo |
|---|---|
| Nombre completo | Hipatia de Alejandría |
| Nombre corto | Hipatia |
| Fechas | 355/370 - 415 |
| Profesión | Astrónoma, matemática y filósofa |
| Lugar | Alejandría (Egipto) |
| Logro | Texto breve |
| ¿Quién fue? | Texto largo |
| Fuentes | Lista de referencias |
| Imágenes | Dibujo, animación y foto real (con autor y licencia) |

**Ejemplo de ficha (texto de Mireia):**

> # Hipatia de Alejandría
> **Hipatia** (355/370 - 415)
>
> Astrónoma, matemática y filosofa - Alejandría (Egipto)
>
> LOGRO:
>
> Mejoró y construyó instrumentos astronómicos como el astrolabio o el planisferio.
>
> ### ¿Quién fue ?
> Hipatia de Alejandría fue una brillante filósofa, matemática y astrónoma griega que vivió en Egipto a finales del siglo IV y principios del V. Es la primera mujer matemática de la que se conserva un registro biográfico e histórico detallado, además destacó por sus profundos conocimientos en geometría, álgebra y astronomía. Su figura se convirtió en un símbolo universal de la razón, el libre pensamiento y la erudición. Su trágica muerte, a manos de una multitud de cristianos extremistas que atacaban la ciencia y el paganismo clásico, la consagró definitivamente como un icono histórico de la defensa del conocimiento y la libertad intelectual. Para algunos historiadores su muerte supuso el principio del fin del paganismo en la Antigüedad.

### 5.2 bis Mujeres de hoy (idea de Mireia, 2026-11-27)
- Sección nueva justo debajo de «Mujeres de la historia», **igual que esa** (cartas que giran, ficha), pero con **mujeres actuales conocidas en el mundo del feminismo**.
- Título de la sección y nombres: [POR DECIDIR — los elige Mireia].
- Ojo: son mujeres vivas → solo datos públicos de su trayectoria, fotos con licencia libre y revisar los textos con cuidado.

### 5.3 El juego Feminist
- Explicación detallada de cómo se juega.
- Enlace a Google Play.
- Enlace al portfolio de Mireia, que tiene una explicación más general.

### 5.4 Actividades interactivas
- [POR DECIDIR] Sección propia o actividades visibles directamente en la portada.
- **Insignias:** cada actividad completada da un sello, guardado en el navegador sin cuentas. Mantiene el espíritu de juego.
- Agrupadas en dos bloques: **Descubrir** y **Reflexionar** (ver apartado 6).

### 5.5 Glosario feminista ilustrado
- Términos como sororidad, techo de cristal, brecha salarial o micromachismo, en tarjetas sencillas.

### 5.6 Hecha por una mujer en la informática
- **"Quién ha hecho esto":** la historia de Mireia, de maestra a informática, contada en primera persona.
- **"Cómo se hizo":** el making of de la web y del juego (Unreal, código, agentes de IA y pruebas). Enseña que detrás de la tecnología también hay mujeres.
- **Mujeres que programaron el mundo:** Ada Lovelace, Grace Hopper, las programadoras del ENIAC, Margaret Hamilton (Apolo 11), Katherine Johnson…

### 5.7 Fuentes de información
- Página que reúne todas las referencias, además de las que se muestran en cada ficha y actividad.

### 5.8 Publicidad (decisión de Mireia, 2026-11-27)
- **Red de anuncios automática** (propuesta: Google AdSense, a confirmar), configurada para **público infantil** (anuncios no personalizados).
- **Escritorio:** banners a los lados de la pantalla. **Ninguno** en las actividades que ocupan la pantalla entera.
- **Móvil:** [POR DECIDIR — banner entre secciones de la portada o franja fina abajo].
- **Banners que se puedan cerrar**, si las normas de la red lo permiten.
- Necesita: aviso de cookies con consentimiento, política de privacidad y de cookies, aviso legal, y hosting que admita fines comerciales (no GitHub Pages).
- Todo el contenido debe tener licencia que permita uso comercial (nada «NC»).

---

## 6. Actividades

### Descubrir
| Actividad | Descripción | Herramienta prevista |
|---|---|---|
| **Memory** | Juego de parejas o de relación: dibujo del personaje + nombre + foto de la mujer real. | JS / componente propio |
| **Línea del tiempo** | Colocar tarjetas con años y hechos concretos (voto de la mujer en España, divorcio, lo mismo en otros países…). La línea ya incluye eventos guía (Revolución Francesa, guerras mundiales, grandes hitos históricos). Es larga y no cabe en pantalla: se desplaza de lado a lado. *Vídeos (Mireia, 2026-12-01):* cada evento guía (isla) tiene un vídeo explicativo del canal de YouTube **Memorias de Pez**, que se ve dentro de su ventana de detalle y solo se carga al pulsar «Ver el vídeo» (con aviso de cookies). Al ampliar la isla aparece un símbolo de play. Logo del canal: pendiente de pedir permiso cuando la web esté acabada (de momento, un pez 🐡). | SortableJS o dnd-kit + scroll horizontal |
| **La mujer en el mundo** | Globo terráqueo que se puede girar y que colorea los países según la opción elegida: ha tenido una mujer presidenta, la mujer puede votar, la mujer puede conducir, matrimonio infantil… Idea: deslizador de años para ver la evolución. | globe.gl + GeoJSON de países |
| **¿De quién es la frase?** | Una cita y 2 o 3 tarjetas de mujeres (dibujo, nombre y mayor logro). Hay que arrastrar la tarjeta al hueco de respuesta y ver si se acierta. Ejemplo: "El feminismo es la idea radical de que las mujeres son personas" (se suele atribuir a Cheris Kramarae, pero es de Marie Shear, 1986 — verificar con fuente). | Misma librería de arrastre |
| **Pancarta 8M** | Diseñar tu propia pancarta con frases a elegir, dibujos, colores… y descargarla como imagen. | Konva.js o Fabric.js |
| **Inventos de mujeres** | "¿Quién inventó…?": el limpiaparabrisas (Mary Anderson), el lavavajillas (Josephine Cochrane), el kevlar (Stephanie Kwolek), la base del wifi y el bluetooth (Hedy Lamarr). | JS / componente propio |
| **¿Quién se llevó el mérito?** (efecto Matilda) | Descubrimientos de mujeres que se atribuyeron a hombres: Rosalind Franklin, Lise Meitner, Jocelyn Bell… | JS / componente propio |

### Reflexionar
| Actividad | Descripción |
|---|---|
| **¿Machismo o no?** | Situaciones cotidianas para clasificar, con una explicación después de cada una. Por niveles de edad. |
| **¿Y si fuera al revés?** | Situaciones con los roles invertidos, para que se note lo que normalmente pasa desapercibido. |
| **La brecha en cifras** | Datos interactivos: reparto de tareas domésticas, brecha salarial convertida en "desde qué día del año las mujeres trabajan gratis"… |
| **Las calles de tu ciudad** | Qué porcentaje de calles lleva nombre de mujer. Enlazar o inspirarse en los mapas del proyecto Geochicas. |
| **Crea la ficha de una mujer importante de tu vida** | Tu madre, tu abuela, tu profesora… con el mismo formato que las fichas del juego. Se descarga como imagen y no se publica en la web, así que no necesita moderación. |

### Ideas para más adelante
- **"¿Qué quieres ser?":** para niñas y niños, mujeres reales en profesiones donde hay pocas (programadora, piloto, ingeniera, bombera…).
- **Sección para docentes y familias:** guías didácticas por edad, actividades imprimibles y propuestas para el 8M, el 25N o el 11F.
- **Itinerarios por edad:** recorridos recomendados según la edad de quien visita la web.
- **"¿En qué año?" (idea de Mireia, 2026-11-11):** se muestra un hecho histórico (por ejemplo, "se aprueba el voto de las mujeres") con **dos tarjetas de países** y, en cada una, un hueco para escribir el año. Al pulsar "Resultado" se ve el año real y **por cuántos años te has equivocado en cada país**. Objetivo: buscar datos que impacten y hagan pensar ("¡allí se votó en 1918 y aquí en…!"). Herramienta prevista: JS / componente propio, que funcione con el dedo y teclado numérico en móvil.
  - **Datos:** se reutilizan los de las efemérides del calendario (hitos y derechos con país, año y fuentes) para tener una sola base de datos verificada, también útil para la línea del tiempo.
  - **A definir:** qué fecha cuenta (ley aprobada, primer voto real o voto universal), puntuación o insignia, niveles por edad, y si se muestra la fuente tras el resultado (sí: todo dato lleva fuente visible).
  - **Cuidado:** elegir parejas de países con datos contrastados en dos fuentes, y redactar sin juzgar a ningún país; que sorprenda sin humillar.

### Descartado
- **Mural colaborativo de frases:** descartado porque requiere moderación continua. Alternativa posible sin moderación: elegir entre frases predefinidas y mostrar cuántas personas apoyan cada una.

---

## 7. Decisiones pendientes
- [x] Nombre definitivo y dominio de la web: **Feminist**, https://feministweb.com (comprado el 2026-12-03; correo de contacto hola@feministweb.com).
- [x] Framework y hosting: **Astro** y **Cloudflare**. Publicada el 2026-12-03, todavía sin publicidad; cada cambio en `main` se publica solo.
- [ ] Publicidad: confirmar la red (AdSense u otra), si permite banners cerrables y dónde van en móvil.
- [ ] Actividades en sección propia o en la portada.
- [ ] Formato de la animación de la cabeza de cada mujer.
- [ ] Cómo se muestran las fuentes (diseño).
- [ ] Quién hace las traducciones al catalán y al inglés y cómo se revisan.
- [x] ¿Añadir más lenguas? **Sí (2026-12-01):** gallego, euskera, valenciano y aranés (ver apartado 3). Pendiente dentro de esto: el glosario del Ayuntamiento solo existe en castellano y catalán; en otros idiomas sería traducción propia, indicándolo, y hay que comprobar que su aviso legal lo permite.
- [ ] Fuentes de datos para el globo terráqueo y la brecha en cifras.
- [ ] Orden de desarrollo de las actividades.
