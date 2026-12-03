import zipfile
from xml.sax.saxutils import escape
filas=[['Nº','Tema','Imagen','Texto para copiar','Publicado'],
['1','Presentación','1-que-es-color.png',"""✨ ¡Bienvenida a Feminist! ✨

Una web donde te esperan mujeres referentes de ayer y de hoy, actividades interactivas para darle vueltas a lo que vemos cada día, un videojuego para móvil y un glosario para resolver tus dudas.

Mujeres que hicieron historia. Mujeres que haremos historia. 💜

🔗 feministweb.com (enlace en el perfil)

#Feminist #MujeresEnLaHistoria #MujeresReferentes #Feminismo #Igualdad #Coeducación #HistoriaDeLasMujeres #EducarEnIgualdad""",''],
['2','Actividad: pancarta o camiseta','3-camiseta.png',"""🔥 El aquelarre siempre vuelve. 🔥

¿Qué mensaje llevarías tú? En «Crea tu pancarta o camiseta» eliges el modelo y el color, añades dibujos y frases (o escribes la tuya) y descargas tu diseño. 💜

✊ Ideal para preparar el 8M, en casa o en clase.

🔗 feministweb.com (enlace en el perfil)

#Feminist #Feminismo #8M #Pancartas8M #CamisetaFeminista #Igualdad #Coeducación #CreaTuMensaje""",''],
['3', 'Ficha: Emma Goldman', '4-ficha-emma-goldman.png', '🖤 Emma Goldman (1869-1940)\n\nFue conocida como «La mujer más peligrosa de América» por su intensa lucha anarcofeminista e ideas revolucionarias.\n\nEn su ficha puedes leer quién fue y de dónde sale la información. ¿La conocías?\n\n🔗 feministweb.com (enlace en el perfil)\n\n#Feminist #Feminismo #MujeresEnLaHistoria #Igualdad #Coeducación #EmmaGoldman #Anarcofeminismo', ''],
['4', 'Ficha: Hedy Lamarr', '5-ficha-hedy-lamarr.png', '📡 Hedy Lamarr (1914-2000)\n\nEstrella de Hollywood y también inventora: creó la tecnología de salto de frecuencia que hoy hace posibles el Wi-Fi, el Bluetooth y el GPS.\n\n¿Lo sabías? Descubre su ficha, con sus fuentes.\n\n🔗 feministweb.com (enlace en el perfil)\n\n#Feminist #Feminismo #MujeresEnLaHistoria #Igualdad #Coeducación #HedyLamarr #MujeresEnLaCiencia #Inventoras', ''],
['5', 'Cartas: mujeres de la historia', '6-cartas-historia.png', '🃏 Gira las cartas\n\nDetrás de cada dibujo hay una mujer real. Tócala, descúbrela y abre su ficha.\n\n📷 Foto de Lynn Margulis: Javier Pedreira, CC BY 2.0.\n\n🔗 feministweb.com (enlace en el perfil)\n\n#Feminist #Feminismo #MujeresEnLaHistoria #Igualdad #Coeducación #AglaoniceDeTesalia #AdaLovelace #LynnMargulis', ''],
['6', 'Mujeres de hoy (fotos)', '7-mujeres-de-hoy.png', '💜 Voces de hoy\n\nLa historia también se está escribiendo ahora. En «Mujeres de hoy» encontrarás a mujeres actuales y su trayectoria.\n\n📷 Fotos: HenarAlvarez2023 (CC BY-SA 4.0) y Mario A. P. (CC BY-SA 2.0).\n\n🔗 feministweb.com (enlace en el perfil)\n\n#Feminist #Feminismo #MujeresDeHoy #MujeresReferentes #Igualdad', ''],
['7', 'Mujeres de ayer y de hoy', '8-de-ayer-y-de-hoy.png', '✨ De ayer y de hoy\n\nMujeres que hicieron historia y mujeres que la están haciendo, cada una con su carta y su ficha.\n\n¿A quién añadirías tú? Cuéntanoslo en comentarios. 👇\n\n🔗 feministweb.com (enlace en el perfil)\n\n#Feminist #Feminismo #MujeresEnLaHistoria #Igualdad #Coeducación #MujeresReferentes', ''],
['8', 'Secciones de la web', '9-secciones.png', '🧭 ¿Por dónde empiezas?\n\nMujeres, el juego, actividades, glosario y quién lo hizo. Elige tu camino en Feminist. 💜\n\n🔗 feministweb.com (enlace en el perfil)\n\n#Feminist #Feminismo #Igualdad #Coeducación #EducarEnIgualdad', ''],
['9', 'Actividad: ¿Quién dijo qué?', '10-quien-dijo-que.png', '💬 «Requiere menos esfuerzo intelectual el condenar que el pensar.»\n\n¿Quién crees que lo dijo? Responde en comentarios y compruébalo jugando a «¿Quién dijo qué?». 👇\n\n📷 Fotos en dominio público: Takuma Kajiwara (Emma Goldman), Jay Godwin, LBJ Library (Gloria Steinem) y autoría desconocida, archivo Bettmann (Indira Gandhi).\n\n🔗 feministweb.com (enlace en el perfil)\n\n#Feminist #Feminismo #MujeresEnLaHistoria #Igualdad #Coeducación #QuiénDijoQué #FrasesFeministas', ''],
['10', 'Ficha: Ada Lovelace', '11-ficha-ada-lovelace.png', '💻 Ada Lovelace (1815-1852)\n\nPrimera persona programadora de la historia. Creó el primer algoritmo informático.\n\nDescubre su ficha, con sus fuentes. ¿La conocías?\n\n🔗 feministweb.com (enlace en el perfil)\n\n#Feminist #AdaLovelace #MujeresEnLaCiencia #MujeresProgramadoras #MujeresEnLaHistoria #Igualdad', ''],
['11', 'Ficha: Helena Sotoca', '12-ficha-helena-sotoca.png', '📖 Mujeres de hoy: Helena Sotoca\n\nHistoriadora del arte, comunicadora y divulgadora. Reinterpreta la historia del arte con ironía y perspectiva feminista.\n\nDescubre su ficha en Feminist. 💜\n\n🔗 feministweb.com (enlace en el perfil)\n\n#Feminist #Feminismo #MujeresDeHoy #HistoriaDelArte #Divulgación #HelenaSotoca', ''],
['12', 'Ficha: Rigoberta Bandini', '13-ficha-rigoberta-bandini.png', '🎤 Mujeres de hoy: Rigoberta Bandini\n\nCantante, compositora, actriz y escritora. Himnos como «Ay mamá» se han convertido en fenómenos culturales masivos.\n\nDescubre su ficha en Feminist. 💜\n\n🔗 feministweb.com (enlace en el perfil)\n\n#Feminist #Feminismo #MujeresDeHoy #RigobertaBandini #AyMamá #MujeresEnLaMúsica', ''],
['13', 'Ficha: Henar Álvarez', '14-ficha-henar-alvarez.png', '🛋️ Mujeres de hoy: Henar Álvarez\n\nHumorista, guionista y comunicadora, con una mirada fresca, directa y sin filtros al feminismo contemporáneo.\n\nDescubre su ficha en Feminist. 💜\n\n🔗 feministweb.com (enlace en el perfil)\n\n#Feminist #Feminismo #MujeresDeHoy #HenarÁlvarez #Humor #Comunicación', ''],
['14', 'Actividad: línea del tiempo', '15-linea-del-tiempo.png', '🕰️ ¿En qué año crees que votó por primera vez una mujer en España? ¿Y en el mundo?\n\nEscribe tu respuesta en comentarios y compruébala en «La línea del tiempo». 👇\n\n🔗 feministweb.com (enlace en el perfil)\n\n#Feminist #Feminismo #Igualdad #Coeducación #AprenderJugando #HistoriaDeLasMujeres #SufragioFemenino', ''],
['15', 'Actividad: La mujer en el mundo', '16-mapa-del-mundo.png', '🌍 ¿Dónde ha mandado una mujer?\n\nColorea el mundo respondiendo preguntas y descubre en qué países manda hoy una mujer, dónde ya ha mandado alguna y dónde no ha pasado desde 1960.\n\n🔗 feministweb.com (enlace en el perfil)\n\n#Feminist #Feminismo #Igualdad #Coeducación #AprenderJugando #MujeresEnElPoder #Geografía', ''],
['16', 'Actividad: ruleta de porcentajes', '17-ruleta.png', '🎡 Gira la ruleta\n\nEn «Adivina el porcentaje» la suerte decide cómo respondes: Pinta gente, Contador loco, Cara a cara o Cuentakilómetros.\n\n¿Acertarás o te llevarás una sorpresa?\n\n🔗 feministweb.com (enlace en el perfil)\n\n#Feminist #Feminismo #Igualdad #Coeducación #AprenderJugando #JuegosEducativos', ''],
['17', 'Actividad: pinta a la gente (deporte)', '18-pinta-a-la-gente.png', '⚽ De todo el deporte que sale en los medios de comunicación, ¿qué porcentaje crees que es de deportes femeninos?\n\nDeja tu apuesta en comentarios y compruébala jugando. 👇\n\n🔗 feministweb.com (enlace en el perfil)\n\n#Feminist #Feminismo #Igualdad #Coeducación #AprenderJugando #DeporteFemenino #MujeresEnElDeporte', '']]
cols='ABCDE'; anchos=[6,28,24,90,12]
def celda(f,c,v,st): return f'<c r="{cols[c]}{f}" s="{st}" t="inlineStr"><is><t xml:space="preserve">{escape(v)}</t></is></c>'
datos=''.join(f'<row r="{i}"'+(f' ht="{max(60,16*(sum(len(l)//85+1 for l in r[3].split(chr(10)))+1))}" customHeight="1"' if i>1 else '')+'>'+''.join(celda(i,c,v,2 if i==1 else 1) for c,v in enumerate(r))+'</row>' for i,r in enumerate(filas,1))
M='http://schemas.openxmlformats.org/spreadsheetml/2006/main'; R='http://schemas.openxmlformats.org/officeDocument/2006/relationships'; P='http://schemas.openxmlformats.org/package/2006'; CT='application/vnd.openxmlformats-officedocument.spreadsheetml'
arch={
'[Content_Types].xml':f'<Types xmlns="{P}/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="{CT}.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="{CT}.worksheet+xml"/><Override PartName="/xl/styles.xml" ContentType="{CT}.styles+xml"/></Types>',
'_rels/.rels':f'<Relationships xmlns="{P}/relationships"><Relationship Id="rId1" Type="{R}/officeDocument" Target="xl/workbook.xml"/></Relationships>',
'xl/workbook.xml':f'<workbook xmlns="{M}" xmlns:r="{R}"><sheets><sheet name="Publicaciones" sheetId="1" r:id="rId1"/></sheets></workbook>',
'xl/_rels/workbook.xml.rels':f'<Relationships xmlns="{P}/relationships"><Relationship Id="rId1" Type="{R}/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="{R}/styles" Target="styles.xml"/></Relationships>',
'xl/styles.xml':f'<styleSheet xmlns="{M}"><fonts count="2"><font><sz val="12"/><name val="Calibri"/></font><font><b/><sz val="12"/><color rgb="FFFFFFFF"/><name val="Calibri"/></font></fonts><fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF6B2D8C"/></patternFill></fill></fills><borders count="1"><border/></borders><cellStyleXfs count="1"><xf/></cellStyleXfs><cellXfs count="3"><xf/><xf applyAlignment="1"><alignment vertical="top" wrapText="1"/></xf><xf fontId="1" fillId="2" applyFont="1" applyFill="1" applyAlignment="1"><alignment vertical="center"/></xf></cellXfs></styleSheet>',
'xl/worksheets/sheet1.xml':f'<worksheet xmlns="{M}"><sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" state="frozen"/></sheetView></sheetViews><cols>'+''.join(f'<col min="{i}" max="{i}" width="{w}" customWidth="1"/>' for i,w in enumerate(anchos,1))+f'</cols><sheetData>{datos}</sheetData></worksheet>'}
with zipfile.ZipFile('docs/instagram/textos-instagram.xlsx','w',zipfile.ZIP_DEFLATED) as z:
    for n,x in arch.items():
        import xml.dom.minidom; xml.dom.minidom.parseString(x.encode()); z.writestr(n,'<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'+x)
