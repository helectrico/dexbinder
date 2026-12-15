# DexBinder — contexto de continuidad

## Visión y origen
El proyecto nació para completar la Full Pokédex física de Pokémon TCG: una carta por cada especie, fotografía de cada carta y un binder digital idéntico en capacidad al físico (4×4, 1.344 espacios). El objetivo es visualizar avance, localizar cartas y saber cuáles faltan desde el teléfono. No se pretende inicialmente un marketplace, valoración monetaria o catálogo de todas las expansiones.

## Historial
- V1.0: aplicación HTML autónoma; catálogo de 1.025 especies, binder, dashboard por generación, filtros, alta manual/fotográfica, OCR, metadatos, control de duplicados, CSV y respaldo JSON.
- V2.0: transformación a PWA estática instalable, manifest, iconos propios, service worker, IndexedDB, protección de almacenamiento y estado de conectividad. Compatible con respaldos anteriores.
- El propietario publicó el sitio en GitHub Pages y solicitó abrirlo como webapp en Chrome, además de usarlo en iPhone. Se explicó instalación desde el menú de Chrome y compartir/agregar a inicio en móvil. No se ha confirmado instalación efectiva ni sincronización.
- Handoff a Codex: 13 de diciembre de 2026. El repositorio helectrico/dexbinder, público, rama main, fue inspeccionado. No se modificó el código funcional al preparar este contexto.

## Estado técnico inspeccionado
| Archivo | Función |
| --- | --- |
| index.html | Interfaz responsive oscura con acento dorado, lógica JS, catálogo incrustado, cámara/galería, editor, estadísticas y persistencia |
| manifest.webmanifest | start_url y scope relativos, display standalone, iconos 192/512/maskable |
| sw.js | Caché de app shell, CACHE dexbinder-v2.0.1, navegación network-first con fallback a index.html |
| README.md | Publicación, instalación y privacidad |
| icon-180.png / icon-192.png / icon-512.png / icon-maskable.png | Recursos referenciados por manifest y service worker (verificar su presencia al probar) |

No hay necesidad de backend para las funciones actuales. El OCR se carga bajo demanda de jsDelivr; no confundir caché del shell con OCR offline. Las fotos se redimensionan a máximo 1000 px y JPEG calidad .84.

## Modelo de datos actual
records es un objeto cuyas claves son posiciones numéricas 1..1344. Cada registro contiene photo (data URL o vacío), extraName, setName, cardNo, lang, date, notes, updated (timestamp). 
Persistencia: IndexedDB DexBinderTCG versión 1 → collection → records; fallback localStorage dexbinder-fallback.
Exportación JSON: {app:"DexBinder", version:1, exported: ISO timestamp, records: {...}}. La restauración valida posiciones y fotos, y reemplaza toda la colección tras confirmación. CSV con separador punto y coma, BOM y todas las posiciones.
Límites generaciones: 151, 251, 386, 493, 649, 721, 809, 905, 1025. Estadísticas de Pokédex solo contabilizan las especies base; extras separados.

## Validación pendiente (no verificada en dispositivos reales)
- Chrome escritorio: instalar, abrir standalone, comprobar rutas y persistencia.
- iPhone (Safari y Chrome cuando ofrezca instalación): cámara, galería, icono, navegación y respaldo; comparar almacenamiento entre contextos.
- Fotografías reales de cartas en español, inglés y otros idiomas; comprobar falsos positivos y corrección manual.
- Offline después de primera visita; alta manual, recuperación de red, actualización del service worker.
- Prueba con muchos registros y fotos (hasta 1.344), rendimiento, cuota de almacenamiento y exportación/restauración.
- No asumir que las colecciones de distintos dispositivos están sincronizadas: actualmente son independientes.

## Roadmap propuesto (no aprobado aún)
| Prioridad | Versión orientativa | Mejora |
| --- | --- | --- |
| P0 | 2.1 | Auditoría de PWA, pruebas reproducibles, persistencia y actualización sin pérdida |
| P1 | 2.1 | Mejorar OCR: recorte guiado, sugerencias con confianza, estados/cancelación y registro rápido de varias cartas |
| P1 | 2.2 | Mejorar binder: navegación por generación, salto a siguiente faltante, visualización ampliada |
| P1 | 2.2 | Lista de pendientes y exportación de lista de búsqueda/intercambio |
| P2 | 3.0 | Diseñar sincronización opt-in y respaldo remoto seguro, con resolución de conflictos; evaluar backend antes de implementarlo |
| P2 | posterior | Integración opcional con catálogo de cartas/expansiones, respetando licencias, privacidad y límites de API |

## Primer encargo sugerido para Codex
Lee AGENTS.md y este archivo. Audita el repositorio actual sin modificarlo: revisa instalación PWA en Chrome/iPhone, caché y estrategia de actualización, IndexedDB y respaldo, flujo OCR, compatibilidad con GitHub Pages. Enumera hallazgos verificables por severidad y propone una V2.1 incremental, con pruebas de aceptación y sin comprometer datos existentes. No afirmes haber probado dispositivos reales si no los tienes.
