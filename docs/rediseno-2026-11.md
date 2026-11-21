# Rediseño de Todo Derecho Vecino (noviembre de 2026)

19 de noviembre de 2026. Propuesta para revisar, sin implementar. **Todo lo que propone se hace sin modificar el backend:** el sitio manda el mismo pedido a Cloud Run y recibe el mismo HTML, y lo que cambia es cómo el navegador lo limpia, lo ordena y lo muestra. Sigue el método del rediseño del Boletín Judicial (`tsj-cdmx/docs/rediseno-2026-11.md` y `perfil-usuario-2026-11.md`): qué se ve hoy, con mediciones, principios, propuesta por pantalla, orden y decisiones pendientes. La demo navegable está en `docs/demo-rediseno-2026-11.html`.

## Con qué datos

- **No hay analítica en el sitio.** `index.html` no carga GA ni ningún contador, así que no se sabe cuántas personas llegan, desde dónde ni qué hacen. Es la diferencia principal con el análisis del Boletín, que partió de GA y de 48 respuestas a la pregunta de intención.
- **Lo único medido de afuera:** desde el Boletín Judicial salieron 6 clics a TDV de 5 personas entre el 23 de octubre y el 18 de noviembre, y el evento `ir_tdv` registró 1 (`tsj-cdmx/docs/perfil-usuario-2026-11.md`).
- **Revisión del sitio** en Chrome headless a 390 × 844 (celular) y 1366 × 768 (laptop), sobre la copia local de `main` (`153ebc3`, igual a lo publicado).
- **Pedidos de prueba al backend** (`tdv-rag-app-…run.app`) el 19 de noviembre, con problemas inventados: bar con música fuerte, construcción que cuartea paredes, mesas en la banqueta y demanda de un banco por tarjeta de crédito. Además, dos GET para medir el arranque en frío.
- **Medición desde ahora:** la copia local ya tiene GTM (`GTM-W8CN86NZ`, el contenedor de bandatos.org, que manda a `G-MDSF2GN2ME`) y los eventos `tdv_consulta`, `tdv_respuesta` y `tdv_error`. TDV se separa en los informes por la ruta `/todo-derecho-vecino/`. Publicado, dos semanas dan la línea de base que hoy falta.

Sin datos de uso, el perfil de quien usa TDV es una hipótesis. Se toma del Boletín, que es la fuente de tráfico conocida y comparte público: persona sin formación jurídica, con un problema concreto, con el celular.

## El caso que manda

Una persona vecina con un problema que la afecta hoy (ruido, una obra, un local sin permiso), que escribe con sus palabras y quiere saber **a quién acudir y cómo hacer el trámite**. El sitio ya tiene las dos mitades de esa respuesta, el chatbot que fundamenta y las guías paso a paso de PAOT y SUAC, pero no las une: el modelo responde y termina con "haz clic en el botón de SUAC, ignora los demás botones".

El rediseño pone un solo recorrido adelante, **contar el problema → saber qué vía tiene → hacer la denuncia paso a paso → guardar el folio**, y deja el plan general del antro y las otras guías como consulta.

## Lo que se ve hoy

**En el celular la primera pantalla no tiene dónde escribir.**

- El título ocupa dos líneas a 40 px, después viene el subtítulo, el logo de 150 px, una barra y la instrucción a 26 px en siete líneas. El campo de texto empieza en y = 879, por debajo de los 844 px de la pantalla.
- El campo tiene `cols="100"` y mide 717 px en una pantalla de 390. La página entera queda de 738 px de ancho, con scroll horizontal.
- El botón Enviar mide 54 × 21 px, con el estilo por defecto del navegador. El mínimo recomendado para tocar es 44 × 44.
- Los cuatro botones de guía tienen letra de 32 px y miden de 118 a 229 px de alto cada uno. Entre los cuatro ocupan casi 800 px.

**La espera es de casi un minuto sin señal.**

- Las respuestas tardaron 46,6, 47,8 y 45,5 s. La última se pidió con el servidor ya despierto, así que unos 45 s son lo que tarda en generarse. Aparte, un GET con el servidor dormido tardó 56,9 s y el siguiente 0,1 s: cuando Cloud Run está en cero, despertarlo suma casi un minuto más.
- El texto de la página avisa "30-60 segundos", pero mientras tanto solo aparece "Processing your text..." (en inglés), fijo y sin región `aria-live`.
- Con datos móviles, un minuto sin progreso es abandono `[hipótesis]`. No se puede medir sin analítica.

**Fuera de lo vecinal el modelo responde que no tiene nada, y el servidor falla a veces sin importar el tema.** Validado el 19 de noviembre con seis consultas en paralelo (banco dos veces, divorcio, despido, capital de Francia y ruido de un vecino como control):

- **Fuera de alcance no da error.** El modelo responde normal (200) y dice que no tiene información: "no contiene artículos o disposiciones relacionadas con deudas de tarjetas de crédito" o "no se encontró información relevante". Igual termina con el párrafo fijo que manda a la guía del 311. Esa respuesta empieza con "Estimado ciudadano" y deja `\n` literales a la vista.
- **El 500 es intermitente.** El mismo texto del banco dio 500 en una consulta y 200 en otra (y 500 en 5,8 s en una prueba anterior). Tres de las seis dieron 500, todas cerca de los 60 s (58,8 a 59,9 s). Las que respondieron tardaron de 84 a 96 s, el doble que una consulta sola. Parece un límite de tiempo del backend con consultas simultáneas `[hipótesis, no se vieron los logs]`.
- La persona ve "Error: HTTP status 500: An internal server error occurred.".

**La respuesta del modelo no conecta con la guía que corresponde.**

- Las tres respuestas terminan con el mismo párrafo pegado: "el próximo paso podría ser presentar tu denuncia… Pasos para denunciar con un SUAC… Ignora los demás botones". En la de la construcción el cuerpo nombra a la PAOT y a la Alcaldía, y el cierre manda igual a SUAC. Parece un texto fijo del backend `[hipótesis, el código del backend no está en el repo]`.
- Hay restos de formato a la vista: un `"` suelto antes del cierre y comillas escapadas (`\"Presentar quejas…\"`) en la primera respuesta.
- El modelo trata de "usted" y el sitio de "tú" (el rediseño pasa todo el sitio a usted). La respuesta empieza con "Disclaimer legal" y habla del "contexto legal que usted ha compartido", que es el contexto del RAG y no lo que escribió la persona.
- La sigla LRA aparece como Ley de Responsabilidad Ambiental en la respuesta de la obra y como Ley de Responsabilidad Administrativa en la de la banqueta.
- Se muestra dentro de un `<pre>` con estilos en línea, y no se puede copiar como texto para la denuncia, compartir ni guardar. Al recargar se pierde.

**Las guías son capturas que no entran en ninguna pantalla.**

- Las imágenes tienen `height="600"` fijo y miden de 588 a 1282 px de ancho. Con la guía de SUAC abierta la página llega a 1355 px de ancho en el celular y a 1501 px en la laptop.
- En el celular la guía de SUAC mide 7404 px de alto (unas nueve pantallas) y no dice en qué paso vas.
- El diagrama del plan del antro es un SVG de 900 px reducido a 245: el texto queda en 3,8 px, ilegible.
- Las capturas no tienen `alt`. El logo tampoco.
- "Otras denuncias" dice "En constucción.".

**Problemas de código que afectan lo que se ve.**

- Dentro de `#infoBox1` hay un `<head>` y un `<body>` con un `<style>` que pisa los estilos de toda la página (márgenes del `body`, `h1` a `h4`).
- Tres botones comparten `id="btnProblemaNuevo"`.
- El campo no tiene etiqueta, solo placeholder. Los mensajes de error y de estado están en inglés ("Please enter some text before processing.").
- La respuesta del modelo se inserta con `innerHTML` sin sanitizar. Hoy el único que puede inyectar es quien escribe, pero si la respuesta algún día cita fuentes externas o se comparte por enlace pasa a ser un XSS.

**Privacidad.** La persona escribe su problema, que puede llevar su domicilio, el de su vecino o nombres, y eso va a un servicio de Cloud Run y de ahí a un modelo de lenguaje que el sitio no nombra. No hay aviso de privacidad ni advertencia de no escribir datos personales. El Boletín ya tiene una política (`tsj-cdmx/docs/politica-datos-personales-2026-11.md`) que puede servir de base.

## Principios

1. **Celular primero.** Se diseña a 360 px. Nada más ancho que la pantalla, imágenes incluidas.
2. **Escribir en la primera pantalla.** La pregunta, el campo y el botón se ven sin hacer scroll.
3. **La respuesta lleva a la acción.** Lo que dice el modelo termina en un botón a la guía que corresponde, no en "ignora los demás botones".
4. **Una espera explicada o una espera útil.** Si va a tardar 45 s, se dice qué está pasando y se ofrece algo para leer mientras tanto.
5. **Decir para qué no sirve.** Si el problema no es vecinal, decirlo en una frase y derivar, sin mandar a denunciar. Un error del servidor es otra cosa y se dice como falla.
6. **Usted en todo el sitio, neutro y sin inglés.** Es el registro que ya usa el modelo, así sitio y respuesta hablan igual sin tocar el backend. "Personas vecinas" en vez de "ciudadanos" o "un vecino".

## Propuesta por pantalla

### Inicio

```
[logo chico] Todo Derecho Vecino            Guías · Mis trámites

¿Qué problema tiene con un vecino,
una obra o un local?

[ Cuéntelo con sus palabras          ]
[                                    ]
[         Buscar qué puedo hacer      ]
Tarda cerca de un minuto. Aviso de privacidad

Ejemplos: [Ruido de un bar] [Una obra daña mi casa] [Invaden la banqueta]

O vaya directo a una guía:
PAOT · 311 (SUAC) · Plan para un local sin permiso
```

- Encabezado de una línea con el logo a 40 px. El logo grande sale de la primera pantalla.
- Campo a ancho completo con etiqueta visible, botón grande debajo.
- Debajo del botón, el tiempo de espera y el enlace al "Aviso de privacidad". Sin aviso previo sobre datos personales: lo cubre la política de privacidad.
- **Pedir más detalle a los textos cortos:** con menos de 8 palabras, antes de enviar aparece "Cuéntenos un poco más: qué pasa, dónde y desde cuándo", con "Agregar detalle" o "Enviar así".
- Ejemplos que llenan el campo al tocarlos. Enseñan qué tipo de problema sirve y bajan la página en blanco.
- Las guías pasan a enlaces al final y a una sección propia, no a botones de 32 px.

### Mientras espera

- **Despertar el servidor al tocar el campo:** el navegador manda un GET a Cloud Run (responde 405, pero lo despierta). Así el arranque en frío, de casi un minuto, corre mientras la persona escribe. Los 45 s de generación no los baja.

- Al enviar, el campo queda arriba con el texto y debajo aparece una barra de progreso con mensajes que cambian en una región `role="status"`: "Leyendo su problema", "Buscando en las leyes de la CDMX", "Armando su ruta". Los tiempos son estimados, no reales, y se dice.
- Debajo, "Mientras tanto, prepare esto": tres cosas que sirven para cualquier denuncia (fotos con fecha, la dirección exacta del lugar, una bitácora de cuándo pasa). Sale del plan del antro que ya está en el sitio.
- Botón para cancelar (`AbortController` en el `fetch`).
- **La respuesta encuentra a la persona:** al llegar, aviso fijo "Su respuesta está lista", "(1)" en el título de la pestaña, vibración en el celular y un sonido corto si la persona ya tocó la página. Viene de SociedadGPT, donde la mitad no veía la respuesta en el momento.
- **La respuesta queda guardada** en `sessionStorage`: si la persona recarga o vuelve atrás, la ve sin esperar otro minuto.

### Respuesta

Orden en el celular:

```
Lo que nos contó: "Junto a mi casa abrieron un bar…" [Editar]

(TDV) Respuesta del modelo, limpia y recortada
      Leer toda la respuesta
▸ En qué leyes se basa (3)
▸ Esto no es asesoría legal

Texto para su denuncia (editable)
[ Junto a mi casa abrieron un bar…  ]
[ Copiar ]

Cómo presentar su denuncia
┌ Denuncia en el 311 (SUAC)                  ┐
│ [Ver los pasos aquí] → paso 1 de 7, en el  │
│ lugar, sin salir de la respuesta           │
└────────────────────────────────────────────┘

¿Le sirvió?  Sí · No
```

Todo sale de la respuesta actual, procesada en el navegador. La demo lo hace en vivo con dos respuestas reales.

- **Limpiar:** cortar el párrafo fijo que empieza con "Dependiendo el fundamento legal citado arriba", el `"` suelto del final y las barras de las comillas escapadas.
- **Sanitizar:** quedarse solo con `p`, `ul`, `ol`, `li`, `strong`, `em` y `br`, sin atributos, en lugar del `innerHTML` directo de hoy.
- **Elegir la guía por lo que dice la respuesta:** si nombra a la PAOT, la guía de la PAOT. Si nombra a la Alcaldía, el 311 o una queja, la del 311. En la respuesta de la obra salen las dos, con la PAOT primero. Si no aparece ninguna, la del 311.
- **Sacar las citas:** el modelo las pone entre paréntesis y en cursiva ("Ley LDUDF Artículo 94 Bis"). Pasan a "En qué leyes se basa": 3 en la respuesta del bar, 9 en la de la obra.
- **Mover el aviso legal:** el primer párrafo ("Disclaimer legal" o "Descargo de responsabilidad legal") pasa a un plegable, con una línea propia en español.
- **Texto para su denuncia:** el relato de la persona más las citas, en un campo visible y editable, con el botón Copiar debajo. Lo arma el navegador, no el modelo, así que no agrega hechos que la persona no contó. Las dos guías ya le piden eso ("pon la misma descripción junto con el fundamento legal").
- **Primero la respuesta, después la acción.** La respuesta del modelo va como mensaje de TDV, sin un título que la presente como "lo que dicen las leyes", recortada con "Leer toda la respuesta". Debajo, el texto para la denuncia y "Cómo presentar su denuncia".
- **Los pasos se abren en el lugar** ("Ver los pasos aquí"), sin salir de la respuesta, para ir y volver entre el texto para copiar y los pasos. El sitio oficial abre en otra pestaña.
- **"¿Le sirvió?"** manda un evento sin el texto de la consulta.

Lo que no se arregla sin tocar el backend: frases como "el contexto legal que usted ha compartido" y las siglas ambiguas. La elección de guía depende de palabras sueltas: si el modelo cambia de formato, la limpieza deja de encontrar lo que busca y se muestra la respuesta completa, como hoy.

### Variante con respuesta estructurada

La demo tiene un selector para ver las pantallas 3 y 4 en dos variantes:

- **Respuesta actual:** lo de arriba, sin tocar el backend.
- **Respuesta estructurada:** el backend devuelve JSON con `fuera_de_alcance`, una lista de `vias` (título, para qué, qué necesitas, guía y citas con el nombre completo de la ley) y un `texto_denuncia` escrito por el modelo, con trato de usted. Ese texto se muestra en un campo editable antes de copiarlo, con el aviso de revisarlo, porque el modelo puede agregar hechos que la persona no contó. El sitio arma las tarjetas y escapa el texto. Resuelve lo que la variante actual no puede: la elección de guía por palabras sueltas, las siglas ambiguas y el reconocimiento de las respuestas vacías por frases. Requiere cambiar el prompt y la respuesta del servicio. En la demo, las tarjetas de esta variante están reescritas a mano a partir de las dos respuestas reales, sin agregar vías que el modelo no dio.

La variante actual se puede publicar ya y la estructurada se puede sumar después sin rehacer el diseño: las pantallas son las mismas.

### Fuera de alcance

- **Antes de enviar**, una lista de palabras en el navegador (deuda, banco, tarjeta de crédito, embargo, divorcio, pensión alimenticia, custodia, despido, herencia) muestra una línea bajo el campo: "Parece un tema de deudas. Aquí orientamos sobre problemas vecinales". No bloquea el envío.
- **Después de enviar, sin tocar el backend:** el navegador reconoce la respuesta vacía por las frases que usa el modelo cuando no encuentra nada ("no se encontró información relevante", "no contiene artículos o disposiciones", "no son aplicables", "no podemos determinar") y, debajo de la respuesta del modelo (limpia, como mensaje de TDV), agrega "No encontramos leyes vecinales para su caso" con adónde ir, sin ofrecer guías de denuncia. Es frágil: si el modelo cambia de frase, se muestra la respuesta normal.
- **Con la respuesta estructurada:** el backend devuelve `fuera_de_alcance: true` y el sitio no adivina.
- A quién derivar es una decisión pendiente, la misma que tiene abierta el Boletín.

### Error del servidor

- Mensaje de falla, sin mencionar el tema: "No pudimos armar su respuesta. Fue una falla nuestra, no de lo que escribió". Reintentar sin volver a escribir.
- Debajo, las guías del 311 y de la PAOT, que no dependen del backend.
- `tdv_error` con los segundos de espera y una alerta personalizada de GA4 sobre ese evento. Los segundos van a mostrar si los errores se juntan cerca de los 60 s.

### Guía paso a paso (PAOT y SUAC)

- Una página por guía, con "Paso 3 de 7" y botones Anterior y Siguiente. Cada paso tiene una frase, una captura recortada a la parte que importa y ancho máximo 100 %.
- Arriba, "Antes de empezar necesitas": cuenta (SUAC), dirección exacta, descripción, fotos.
- El enlace oficial siempre a la vista, en un botón fijo abajo: "Abrir el sitio de la PAOT".
- El último paso pide el folio: "Anote su folio aquí" y se guarda en el navegador, en Mis trámites.

### Mis trámites

- Lista de folios guardados en el navegador, sin cuenta ni servidor: autoridad, folio, fecha y una nota.
- Vacía: dos líneas sobre qué es y cómo se llena.
- Junto a cada folio, el enlace para consultarlo (311 tiene consulta de reportes, según la guía actual).
- Es la versión de "Mis casos" del Boletín para TDV, con el mismo criterio: privado, en el navegador.

### Plan para un local sin permiso

- El contenido del plan se queda, pero el diagrama pasa a una lista numerada vertical que se lee a 360 px. El SVG de 900 px no entra.

### Llegada desde el Boletín Judicial

Quien llega desde el Boletín tiene su juicio en la cabeza y TDV no lo ve. En SociedadGPT todas las preguntas fueron sobre lo que la persona tenía enfrente, nunca sobre el producto. Con `utm_source=boletin-judicial` y el tipo de juicio en el enlace:

- **Tipo vecinal** (arrendamiento, interdictos, los que defina TDV): el campo llega con "Tengo un juicio de arrendamiento." escrito y editable, así el modelo responde en ese contexto sin tocar el backend.
- **Tipo no vecinal** (deuda, familiar): no hay formulario. Deriva directo, sin hacer esperar un minuto para un error, y deja "Es otro problema, con un vecino" plegado para quien sí lo tenga.
- **"Volver a su expediente"** siempre arriba, porque la persona vino a mitad de una tarea en el Boletín.
- Evento `tdv_desde_boletin` con el tipo.

Requiere que el Boletín mande el tipo de juicio en el enlace (decisión conjunta).

### Registro de envíos

GA cuenta consultas pero no dice qué se preguntó. Para revisar si las respuestas sirven hace falta leerlas, como se hizo con SociedadGPT.

- **Qué guarda:** fecha y hora, texto enviado, respuesta (HTML del modelo o JSON en la variante estructurada), segundos de espera, resultado (respuesta, error o abandono), página de origen y `utm_source`, y la respuesta a "¿Le sirvió?". Sin IP ni identificadores del navegador.
- **Dónde, sin tocar el backend (recomendado para empezar):** el navegador manda un segundo POST a un Apps Script de Google que escribe una fila en una hoja de cálculo de Bandatos. Con `navigator.sendBeacon` también registra los abandonos.
- **Dónde, tocando el backend:** que Cloud Run guarde cada consulta con su respuesta. Registra aunque el navegador falle y no suma un proveedor. Puede que ya lo haga en sus logs `[sin verificar]`.
- **Uso:** lectura semanal del equipo para encontrar respuestas equivocadas y temas que faltan.
- La política de privacidad lo declara, con el servicio y el plazo como pendientes.

### Privacidad

- **Aviso de privacidad:** el completo está en `docs/politica-datos-personales-2026-11.md`, con la estructura y el responsable de la política del Boletín. Nombra a Google Cloud Run (región us-central1, en Estados Unidos, según la URL del servicio) como el servidor que recibe lo que escribe la persona y donde un modelo de IA lo procesa, a Google Analytics 4 con Tag Manager y a GitHub Pages. Declara el registro de envíos (texto, respuesta y fecha, sin IP) y deja claro que Analytics no recibe el texto de la consulta.
- En `/privacidad` van las dos: la simplificada arriba y la completa debajo (pantalla 8 de la demo). Enlaza a "Cómo funciona".

### Cómo funciona

- **Página propia** (`/como-funciona`, pantalla 9), separada del aviso de privacidad, como en el Boletín. El aviso es un documento legal con contenido definido por la ley, y esta página explica el método.
- Qué hace: el texto se compara con leyes de la CDMX y un modelo de lenguaje redacta la respuesta citándolas. En las pruebas citó la LOACDMX, la LDUDF, la Ley de Responsabilidad Ambiental, la Ley Ambiental y la de Cultura Cívica de la CDMX.
- Qué no hace: no presenta la denuncia, no es asesoría legal, no conoce el caso ni el juicio, puede equivocarse y no sirve fuera de lo vecinal.
- Un resumen de privacidad de tres líneas, con enlace al aviso completo.
- Se enlaza desde el pie, el menú de escritorio y "Esto no es asesoría legal" en la respuesta.

## Aprendizajes de SociedadGPT que aplican acá

SociedadGPT fue un chat en sociedad.info que estuvo un día en producción (18 de noviembre de 2026), con 44 versiones entre las 18:33 y las 23:55 UTC y respuestas humanas asistidas. Fuente: `sociedad-web-front/docs/2026-11-18-sociedadgpt.md`. Allá la gente llegaba desde Google a un perfil sin buscar un chat, y acá llega a una página que es el chat.

Se adoptan (revisado con Martín el 19 de noviembre):

1. **La respuesta encuentra a la persona.** Allá, con respuestas de 1 a 3,5 minutos, 4 de 8 personas no vieron la respuesta en el momento. Acá: aviso de respuesta lista, "(1)" en el título, vibración y sonido, respuesta guardada en `sessionStorage`, y los eventos `tdv_respuesta_vista` y `tdv_abandono` (pantalla 2).
2. **Pedir más detalle a los textos cortos.** Allá escribieron "Contratos", "Que información", un número suelto. Acá, con menos de 8 palabras, "Cuéntenos un poco más" antes de enviar (pantalla 1).
3. **Registro de envíos.** Lo que permitió aprender de SociedadGPT fue leer cada conversación. Acá hace falta guardar texto y respuesta (sección "Registro de envíos").
4. **Preguntan por lo que tienen enfrente.** Acá, quien llega desde el Boletín pregunta por su juicio: el contexto entra en la consulta y los tipos no vecinales derivan sin formulario (pantalla 7).
5. **Un registro en todo el sitio.** Allá se pasó a usted desde la versión .35. Acá el modelo ya responde de usted, así que todo el sitio pasa a usted y queda consistente sin tocar el backend.
6. **Apagado y monitoreo.** Allá un watchdog apagaba el chat si un mensaje pasaba 15 minutos sin respuesta. Acá, si la consulta falla se muestran las guías, y una alerta de GA4 sobre `tdv_error` avisa si Cloud Run deja de responder (pantalla 4b).

Descartados:

- Aclarar que escribir en TDV no presenta la denuncia: no hace falta por ahora. El registro de envíos va a mostrar si esa confusión existe.
- Avisar antes de enviar si el texto trae datos personales: alcanza con la política de privacidad.
- Cambiar el texto del enlace del Boletín a TDV.
- Comparar el tráfico de TDV con el de SociedadGPT: no tenemos el de TDV hasta publicar GTM.

No aplican: el modo manual (cada respuesta la redactaba Claude y la aprobaba una persona), porque TDV ya responde solo, y el sorteo de anuncios, porque TDV no tiene publicidad.

## Fuera de este rediseño

Todo lo que requiere tocar el backend:

- **Los 45 s de generación.** Con el servidor despierto la respuesta igual tarda eso. Bajarlo es cambiar de modelo, de búsqueda o de prompt.
- **El 500 intermitente.** Revisar en los logs de Cloud Run por qué falla cerca de los 60 s con consultas simultáneas, y los límites de tiempo y concurrencia del servicio y del modelo.
- **Formato y elección de guía en la respuesta.** Hoy el navegador los aproxima. Hacerlo bien es un cambio del prompt o una salida estructurada.
- **Mantener una instancia despierta** (`min-instances=1`), que elimina el arranque en frío con un costo fijo. Es configuración de Cloud Run, no código.

## Orden propuesto

| Paso | Qué | Esfuerzo |
|---|---|---|
| 1 | Medición: publicar el GTM y los eventos que ya están en la copia local, y crear en GTM las etiquetas de evento GA4 | horas |
| 2 | Arreglos: `cols` del campo, imágenes a `max-width: 100%`, sacar el `<head>` y el `<style>` de `#infoBox1`, ids duplicados, textos en español, `alt` | horas |
| 3 | Aviso de privacidad simplificado en el sitio | horas |
| 4 | Inicio con el campo en la primera pantalla, ejemplos, aviso de alcance, pedido de más detalle y despertar el servidor | medio día |
| 5 | Espera con progreso, "mientras tanto", cancelar, aviso de respuesta lista y respuesta guardada | medio día |
| 6 | Respuesta procesada en el navegador: limpiar, sanitizar, guía por vía, citas, copiar | 1 día |
| 7 | Fuera de alcance reconocido en la respuesta, error con reintento y guías, alerta de GA4 sobre `tdv_error` | medio día |
| 7b | Registro de envíos con Apps Script y hoja de cálculo | horas |
| 8 | Guías paso a paso y Mis trámites | 1 a 2 días |

El paso 1 va primero: sin medir dos semanas el sitio como está, no hay contra qué comparar el rediseño.

## Cómo saber si funcionó

Con GTM publicado, dos semanas con el sitio como está y dos con el rediseño, filtrando por `/todo-derecho-vecino/`:

- `tdv_consulta` sobre visitas al inicio.
- `tdv_respuesta` sobre `tdv_consulta`: cuántas consultas llegan a respuesta. La diferencia son abandonos durante la espera y errores (`tdv_error`).
- Mediana de `tdv_segundos`, para ver cuánto pesa el arranque en frío y si despertar el servidor al tocar el campo lo baja.
- Con el rediseño: `tdv_guia` y `tdv_copiar` sobre `tdv_respuesta`, y `tdv_util` con sí sobre el total.
- `tdv_respuesta_vista` sobre `tdv_respuesta`: cuántas respuestas ve la persona, no solo cuántas llegan. `tdv_abandono` con los segundos en que se fue.
- `tdv_texto_corto`: cuántas personas agregan detalle y cuántas envían igual.
- Clics desde el Boletín (`ir_tdv`) que terminan en una consulta.

En GTM hace falta una etiqueta de evento GA4 por evento, o una sola con `{{Event}}` como nombre y un activador de evento personalizado con la expresión regular `^tdv_`, y registrar `tdv_segundos` como métrica personalizada en GA4.

## Decisiones pendientes

1. **Fuera de alcance:** a quién derivar los problemas que no son vecinales. Es la misma decisión 3 del Boletín y conviene tomarla junta.
2. **Datos para el aviso de privacidad:** si el backend llama a la API de un modelo externo además de Cloud Run, si ya guarda las consultas, y si los registros de Cloud Run guardan la IP. Lo tiene que confirmar quien armó el backend.
3. **Registro de envíos:** dónde (Apps Script y hoja de cálculo, o el backend), quién lo lee y por cuánto tiempo se guarda.
4. **Mis trámites:** si entra en esta tanda o después.
5. **Plan del antro:** si se mantiene como guía propia o se convierte en una respuesta tipo.
6. **Instancia despierta en Cloud Run:** si vale el costo fijo. Conviene decidirlo con la mediana de `tdv_segundos` medida.
7. **Revisión legal** de los textos fijos (guías, aviso legal, "mientras tanto", lista de palabras fuera de alcance), del aviso de privacidad y de una muestra de respuestas del modelo. Una consulta puede traer datos de terceros o de salud: revisar si hace falta consentimiento antes de enviar.

Resueltas el 19 de noviembre: la medición usa la misma propiedad de bandatos.org filtrando por ruta, el rediseño no modifica el backend, todo el sitio va de usted y no hay aviso previo sobre datos personales (alcanza con la política).
