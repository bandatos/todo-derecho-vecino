# Política de privacidad y cookies

## 1. Responsable

Bandatos, como parte del proyecto Todo Derecho Vecino. Correo para temas de datos personales: [cdmx.bandatos@gmail.com](mailto:cdmx.bandatos@gmail.com).

## 2. Qué hace Todo Derecho Vecino

Es una herramienta de orientación para personas con un problema vecinal en la Ciudad de México: ruido, obras, locales sin permiso, uso de la calle. Usted escribe su problema y un programa busca en leyes de la Ciudad de México y arma una respuesta con las vías que tiene y los artículos en los que se basa. También tiene guías paso a paso para denunciar en el 311 (SUAC) y en la PAOT.

La respuesta la redacta un modelo de lenguaje (inteligencia artificial). Es orientación general, no asesoría legal para su caso, y puede equivocarse.

## 3. Datos de quienes usan el sitio

* **Lo que escribe en la consulta:** se manda a un servicio de Bandatos en Google Cloud Run para armar la respuesta. **No hace falta que escriba su nombre, su teléfono ni su dirección**, ni los de otras personas. Si los escribe, viajan con la consulta.
* **Registro de envíos:** guardamos el texto de cada consulta, la respuesta, la fecha y hora, la página desde la que llegó y cuánto tardó, sin su dirección IP. Sirve para revisar si las respuestas son correctas y mejorar la herramienta. [Dónde se guarda.]
* **Registros técnicos:** Google Cloud Run registra cada consulta al servicio con la fecha y hora, el resultado y datos de la conexión. [Confirmar si incluye la dirección IP y el texto.]
* **Analítica:** Google Analytics 4, a través de Google Tag Manager, registra las páginas que visita, su tipo de dispositivo, su ciudad aproximada y cuándo envía una consulta, si llegó la respuesta y cuánto tardó. **No manda el texto de su consulta.** Puede bloquearlo en su navegador y el sitio funciona igual.
* **Mis trámites:** los folios que anota se guardan solo en su navegador. No pedimos cuenta ni correo.

El sitio no muestra publicidad. No recabamos a sabiendas datos de menores de edad.

## 4. Proveedores

* **Google Cloud Run:** servidor donde corre el programa que arma las respuestas, en la región us-central1 de Google Cloud, en Estados Unidos.
* **Google Analytics 4 y Google Tag Manager:** estadísticas de uso. Es la misma medición del resto de bandatos.org.
* **GitHub Pages:** aloja las páginas del sitio.
* **[Servicio del registro de envíos]:** guarda el registro de envíos.

## 5. Cookies y almacenamiento local

| Nombre | Proveedor | Finalidad | Duración |
| ----- | ----- | ----- | ----- |
| `_ga`, `_ga_MDSF2GN2ME` | Google Analytics 4 | Estadísticas de uso | 400 días (unos 13 meses) |
| `tdv-tramites` (almacenamiento local) | Este sitio | Su lista de Mis trámites | Hasta que la borres |

No hay cookies de publicidad. Puede borrar todo esto desde la configuración de su navegador. Si borra los datos del sitio, pierde su lista de Mis trámites.

## 6. Conservación

* Registro de envíos: [plazo].
* Registros técnicos de Cloud Run: [plazo].
* Analítica: el plazo configurado en Google Analytics para la propiedad de bandatos.org.

## 7. Sus derechos

Puede pedir acceso, rectificación, cancelación u oposición (derechos ARCO) sobre sus datos escribiendo a [cdmx.bandatos@gmail.com](mailto:cdmx.bandatos@gmail.com). Incluye:

1. Su nombre y un medio para responderle.
2. Una identificación. Puede tapar todo menos el nombre y la foto.
3. La fecha y hora aproximadas de su consulta.
4. Qué pide: acceder, corregir, borrar u oponerte.

Le respondemos en un plazo máximo de 20 días hábiles. Si procede, lo aplicamos en los 15 días hábiles siguientes. Es gratis (arts. 31 y 34 de la [Ley Federal de Protección de Datos Personales en Posesión de los Particulares](https://www.diputados.gob.mx/LeyesBiblio/pdf/LFPDPPP.pdf)).

Si no está de acuerdo con nuestra respuesta, puede iniciar un procedimiento de protección de derechos ante la Secretaría Anticorrupción y Buen Gobierno, que es la autoridad de esa ley.

## 8. Contacto

Para cualquier duda sobre esta política, escriba a [cdmx.bandatos@gmail.com](mailto:cdmx.bandatos@gmail.com).

*\---*

*Última revisión: [fecha de publicación]*

<!--
NOTAS PARA EL EQUIPO (no se publican)

Base: tsj-cdmx/docs/politica-datos-personales-2026-11.md (19/11/2026), que sale de la política de Pídala. Misma ley, mismo responsable y mismo correo. Las secciones 7 y 8 se copian casi igual.

Verificado:
- URL del servicio: tdv-rag-app-693380294336.us-central1.run.app (script.js). La región sale del nombre del host.
- GTM-W8CN86NZ es el contenedor de bandatos.org (bandatos.github.io/_config.yml). El gtm.js publicado manda a G-MDSF2GN2ME (bajado el 19/11/2026), así que la cookie es _ga_MDSF2GN2ME y no la del Boletín (_ga_C5TLEW76Y3).
- Eventos que manda script.js: tdv_consulta, tdv_respuesta y tdv_error, con los segundos de espera. Ninguno lleva el texto.

Pendiente:
- Registro de envíos: dónde se guarda, quién lo lee y el plazo. El servicio que lo guarde se suma como proveedor en la sección 4 (opciones en docs/rediseno-2026-11.md).
- Si el backend llama a la API de un modelo externo (Vertex AI, Gemini, OpenAI u otro) además de Cloud Run. Si es así, sumarlo como proveedor en la sección 4, con su país, y en la 3.
- Si el backend ya guarda las consultas además del registro de envíos. Los registros de Cloud Run guardan por defecto datos de la conexión. Confirmar si incluyen la IP y si la app escribe el texto en sus logs.
- Plazo de retención configurado en GA4 para la propiedad de bandatos.org.
- La clave tdv-tramites solo existe si se implementa Mis trámites. Si no, sacar la fila.
- El art. 15, fr. I, pide identidad y domicilio del responsable. Mismo riesgo que en el Boletín.
- Si Google es encargado o tercero (art. 35), igual que en el Boletín.
- Una consulta puede traer datos de terceros (el vecino) y datos sensibles (salud, por ejemplo por el ruido). Revisar con una persona abogada si hace falta consentimiento expreso antes de enviar.
-->
