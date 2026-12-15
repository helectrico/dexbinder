# AGENTS.md — DexBinder

## Proyecto y objetivo
DexBinder es una PWA personal, no oficial, para coleccionar una carta física de Pokémon TCG por especie de la Pokédex Nacional. Interfaz en español (es-CL), pensada primero para teléfono y también escritorio. El repositorio es público y se sirve mediante GitHub Pages; la colección personal nunca debe publicarse.
Lee también PROJECT_CONTEXT.md antes de implementar cambios.

## Reglas funcionales no negociables
- Catálogo base de 1.025 especies en orden nacional (Bulbasaur #0001 a Pecharunt #1025); validar contra fuentes autorizadas antes de actualizarlo.
- Binder de 1.344 posiciones, 84 páginas, 16 espacios por página (4 columnas × 4 filas), sin alterar correspondencia número nacional / posición. Página de posición n = ceil(n/16).
- Las posiciones 1026–1344 (319 extras) se reservan para futuras especies o cartas especiales. No cuentan en el porcentaje de Pokédex completada.
- Una carta principal por especie. Confirmar sustituciones, movimientos y eliminaciones; no duplicar por error.
- Flujo de alta: cámara o galería → foto → sugerencias OCR → confirmación humana → guardar y actualizar binder/avance. Alta manual disponible incluso sin conexión.
- Mantener fotos, metadatos, filtros, estadísticas, respaldos JSON y exportación CSV. El respaldo de versión 1 sigue siendo compatible con la app 2.0.
- No enviar fotos, notas, respaldos ni datos personales a servicios externos sin una decisión explícita del propietario. Nunca guardar tokens o datos reales en Git.

## Arquitectura y despliegue
- index.html: HTML/CSS/JS sin framework ni build, catálogo DEX, UI, registro, IndexedDB, OCR.
- manifest.webmanifest, sw.js, iconos PNG: instalación PWA y modo offline. Conservar rutas relativas (./) para el subdirectorio de GitHub Pages.
- IndexedDB: DexBinderTCG v1, object store collection, clave records; fallback localStorage dexbinder-fallback. No cambiar estos identificadores ni el esquema sin migración compatible y pruebas de conservación de datos.
- GitHub Pages: https://helectrico.github.io/dexbinder/ ; rama principal main. No introducir secretos en frontend ni depender de un servidor que Pages no puede ejecutar.
- OCR actual: Tesseract.js 5.1.1 por CDN, eng+spa, usa la parte superior de la foto. OCR requiere red inicialmente, falla de manera recuperable y no confirma automáticamente.
- Cuando cambien recursos cacheados, revisar y versionar CACHE de sw.js. Validar actualización desde una instalación previa y modo offline.

## Forma de trabajar
1. Revisar el código actual y git diff antes de proponer cambios; el repositorio es la fuente de verdad.
2. Priorizar cambios pequeños, sin reescribir toda la app innecesariamente. No introducir dependencias o infraestructura sin justificar beneficio y coste.
3. Crear una rama por mejora y proponer PR con objetivo, cambios, pruebas, riesgos y plan de reversión. No fusionar ni desplegar cambios funcionales sin aprobación explícita.
4. Usar datos sintéticos de prueba; preservar colección local y exportaciones. No borrar almacenamiento para actualizar.
5. Probar al menos catálogo y límites, binder, alta/edición/borrado, duplicados, búsqueda, filtros, backup/restauración, CSV, instalación Chrome y Safari, offline y actualización cuando corresponda.
6. Actualizar README/PROJECT_CONTEXT cuando cambie la arquitectura o el estado. Diferenciar pruebas realizadas de pendientes; no afirmar compatibilidad móvil no probada.
7. Comunicarse en español y explicar resultados con pasos reproducibles.
