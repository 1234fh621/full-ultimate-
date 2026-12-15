# Análisis de Asistencias Docentes — TecNM / ITM Mexicali

Herramienta web para detectar automáticamente faltas, retardos y omisiones de checada del personal docente, a partir de los registros del reloj checador y las justificaciones (permisos, incapacidades, comisiones) correspondientes al periodo.

🔗 **Demo en vivo:** https://1234fh621.github.io/asistencias-2.999/

## ¿Qué hace?

1. **Carga de datos** — Se pegan las checadas del reloj y, opcionalmente, las justificaciones, utilizando el formato exportado por el sistema Ambar.

2. **Configuración de horarios** — Se define el horario de entrada y salida de cada docente. El sistema permite utilizar un horario fijo, horarios diferentes por día o hasta dos bloques en un mismo día (por ejemplo, turno matutino y vespertino).

3. **Análisis de asistencias** — El sistema compara automáticamente las checadas de cada día hábil del periodo con el horario configurado y clasifica las incidencias correspondientes:

   * **Falta** — sin ninguna checada ese día.
   * **Retardo menor** — llegada dentro del rango establecido para retardo menor.
   * **Retardo mayor** — llegada dentro del rango establecido para retardo mayor.
   * **Omisión de entrada/salida** — cuando falta una de las checadas correspondientes al horario.

El periodo considera automáticamente los días laborables del calendario configurado, excluyendo sábados, domingos y días no laborables, como vacaciones, suspensiones y días festivos. También toma en cuenta las justificaciones registradas para evitar marcar como falta los días cubiertos por permisos o incapacidades.

### Suspensión parcial de un día (ej. calor)

En el calendario del Paso 1 se puede elegir el modo **"Suspensión parcial desde las HH:MM"** y dar clic en el día. Ese día se sigue trabajando, pero solo hasta la hora indicada (por defecto 13:00, editable):

* Si un docente **solo tiene clase antes de esa hora** y no asistió, **sí se le cuenta la falta**.
* Si todo su horario de ese día **empieza a esa hora o después**, **no se le cuenta falta** ni retardo.
* Si tiene varios bloques, solo cuentan los que empiezan antes de la hora de corte.
* Si su bloque termina después de la hora de corte, no se le exige la checada de salida.

Los días con suspensión parcial se ven mitad verde / mitad negro. Dar clic de nuevo en el mismo día (con la misma hora) quita la marca.

### Días inhábiles cargados por defecto (agosto – noviembre 2026)

Estos días vienen en negro y no aparecen en el reporte (se pueden volver a activar con un clic): 28/08 y 31/08 (falta de energía), 10/09 y 11/09 (altas temperaturas, GobBC), 16/09 (Independencia), 25/09 (Día del Administrativo) y 12/10 (suspensión de labores físicas por la gobernadora de BC).

También vienen marcados, y se pueden quitar con un clic:

* **09/09 — solo turno vespertino** (altas temperaturas, GobBC). Quien tenga *todo* su horario de ese día desde las 13:00 no cuenta falta ni retardo. Quien tenga algún horario antes (matutino, jornada corrida o mixto) se revisa normal, incluida la omisión de salida. En el calendario se ve mitad verde, mitad ámbar.
* **30/10 — checador E desincronizado de 07:00 a 08:00** y **03/11 — checadores desincronizados de 07:00 a 09:00** (cambio de hora). El día se revisa normal, pero no se cuentan retardos ni omisión de entrada en los horarios que *empiezan* dentro de esa ventana. Las faltas por ausencia total y la omisión de salida se siguen contando. En el calendario llevan un triángulo azul en la esquina.

Se pueden marcar otros días con los modos "Suspensión solo del turno vespertino" y "Checador desincronizado" del panel del calendario.

**Pendiente:** el 15/09 solo se justifica al personal administrativo del turno vespertino que esté en la lista `FESTEJO15.PDF`; eso se hace capturando sus justificaciones (no es un día completo sin labores).

### Nombres en memos y reportes

Si el sistema entrega el segundo nombre dentro de los apellidos, se corrige automáticamente: cuando hay 4 o más palabras, las dos primeras son el nombre. Las partículas ("De", "De La", "Del"…) se mantienen unidas a su apellido.

## Exportación de resultados

Los resultados del análisis pueden exportarse en **PDF**.

Además, las incidencias registradas pueden incorporarse automáticamente al **memo oficial en Word**, y el sistema puede generar una **constancia de excelencia** en los casos correspondientes.

---

## Editor de plantillas Word (`editor-plantillas/index.html`)

Permite cambiar el diseño de memos, constancias u otros documentos **sin tocar código**.

1. Abre `editor-plantillas/index.html` y sube el documento en **.docx** (un PDF no puede convertirse en plantilla).
2. Los textos en **rojo** se proponen como campos (puedes nombrarlos uno por uno o con «Marcar todos los rojos»). Cualquier otro texto también se puede marcar: tócalo, escribe el fragmento y el nombre del campo.
3. Para una tabla, toca un texto de la fila de ejemplo y elige «Repetir esta fila»: se repetirá una vez por registro.
4. «Validar» revisa llaves sin cerrar, marcadores partidos y textos rojos sin marcar. «Vista previa» genera un Word de ejemplo. «Descargar plantilla» entrega el .docx listo.
5. Guarda la plantilla descargada en `plantillas/` (reemplaza la anterior o crea una subcarpeta por semestre).

Solo cambia el texto de los campos: imágenes, fuentes, encabezado, pie, tablas y espaciado se conservan. Al marcar se quita únicamente el color rojo; otros colores y resaltados se respetan.
Los campos automáticos de Word (índice, número de página) se respetan pero no se recalculan: actualiza el índice en Word (clic derecho → Actualizar campo).

### Pruebas automáticas (`pruebas/`)
`npm i pizzip docxtemplater @xmldom/xmldom jsdom` y luego `node pruebas/calendario.test.js`, `node pruebas/probar.js <memo.docx>`, `node pruebas/ui.test.js` (estas dos últimas requieren documentos de ejemplo con datos ficticios).

### Marcas por defecto agregadas
* **17/11/2026** — todo el personal queda libre después de las 17:00 (suspensión parcial con corte 17:00; se puede quitar o cambiar con un clic).

## Plantillas dentro del programa (botón «📄 Plantillas y respaldo», abajo a la derecha)
* **Versiones:** sube un .docx nuevo (memo o constancia); queda guardado y activo. Puedes volver a una anterior o a la original del programa. Se guardan en el navegador (IndexedDB).
* **Campos manuales:** si la plantilla tiene un campo que el programa no conoce (p. ej. `{folio}`), al exportar se pide en un cuadro y se escribe a mano. Una *lista* desconocida da un error claro.
* **Respaldo:** «Descargar respaldo» guarda un .json con las plantillas y los ajustes del calendario; «Restaurar respaldo» los recupera en otra computadora o navegador. **Hazlo al cierre de cada semestre y guarda el archivo junto al repo.**
* Para crear la plantilla desde un Word nuevo usa el editor (enlace dentro del panel).

## Pruebas
`node pruebas/calendario.test.js`, `node pruebas/plantillas.test.js`, `node pruebas/ui.test.js`, `node pruebas/ui-sin-librerias.test.js`, `node pruebas/probar.js <memo.docx>` (algunas requieren documentos de ejemplo con datos ficticios).

## Formatos de noviembre 2026
Las plantillas `plantillas/memo_plantilla.docx` y `plantillas/constancia_plantilla.docx` se generaron a partir de `FORMATO_DE_EJEMPLO_*_NOV_26.docx`. **Solo lo que estaba en rojo cambia** (memo: nombre, número de memo y las filas de la tabla; constancia: nombre y número de memo). **Todo lo demás —fecha, periodo, año, textos— queda exactamente como está en el formato.** Cuando cambie el diseño, la fecha o el periodo, se sube un formato nuevo desde «Plantillas y respaldo» (o se regenera con `node pruebas/generar-plantillas-nov26.js`).

### Si sale «NetworkError when attempting to fetch resource»
Ocurría al abrir `index.html` con doble clic: el navegador no deja leer archivos locales con `fetch`. Desde la versión actual la plantilla original viaja en `js/plantilla-base-*.js` y no hace falta servidor. **Si cambias `plantillas/*.docx` a mano, ejecuta `node pruebas/empaquetar-plantillas.js`** (o sube la plantilla desde «Plantillas y respaldo», que no lo necesita).

### Periodo con fechas mal escritas
Al escribir un año a mano, el campo de fecha pasa por años como 0002 o 0020. El programa ahora valida el periodo (fechas completas, años 2000–2100, inicio antes del fin, máximo ~13 meses): si algo está mal muestra un aviso en rojo bajo las fechas, no guarda ese periodo y no se bloquea. Prueba: `node pruebas/periodo.test.js`.
