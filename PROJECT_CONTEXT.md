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


## V2.1 propuesta — escaneo múltiple
Issue #1; rama feature/batch-card-scan. Cambios pendientes de aprobación y validación real.
- Nuevo batch-scan.js (JavaScript clásico, sin build): lote de hasta 12 fotos, modos 4×4 o carta individual, vista previa con márgenes comunes, OCR local de título y número de colección (eng+spa), revisión de cada celda antes de guardar. Las fotos deben ser rectas y bien iluminadas; no hay corrección automática de perspectiva ni detección arbitraria de cartas.
- TCGdex REST v2 (es/en/ja) recibe nombre para buscar cartas; se filtra localmente el número leído, se consulta la ficha y el usuario confirma la edición. Japonés: selección manual de especie; OCR actual no reconoce escritura japonesa. No identifica holo/reverse ni autenticidad. El catálogo puede tener lagunas y errores; no se guarda una coincidencia sin confirmación.
- Los recortes del lote son temporales. Cada registro nuevo añade artwork (URL validada de assets.tcgdex.net) y catalogId; si no hay edición seleccionada, la vista usa ilustración de especie de PokéAPI. El binder y lista ahora prefieren imágenes digitales; las fotos previas se conservan en registros y editor (extras pueden mostrar su foto). Imágenes externas requieren conexión; no se promete caché offline de imágenes. No se suben fotografías a TCGdex.
- El guardado por lote omite especies ya existentes y repeticiones dentro del lote; se conservan IndexedDB, clave records, JSON v1 y CSV. Importación restaura artwork solo si es una URL permitida.
- sw.js: caché dexbinder-v2.1.0 incluye batch-scan.js. Verificar actualización en dispositivos ya instalados antes de publicar.
- Pruebas efectuadas: sintaxis JS y funciones puras de cuadrícula, márgenes, número de colección, validación URL, fallback de especie, registro sin foto, edición y búsqueda manual. Pendiente: ejecución integrada en navegador, fotos reales de 16 cartas, varias fotos, catálogo en directo, duplicados/restore real, Chrome/iPhone y actualización PWA.

## V2.2 — segundo binder

V2.1 ya se integró en main. V2.2 añade dos colecciones independientes dentro de la misma PWA, sin migración del almacén de la primera. Las reglas de orden nacional y los 319 extras fijos corresponden a Full Pokédex.

- El selector recuerda el último binder con dexbinder-active. IndexedDB conserva collection/records y agrega la clave records-30 en el mismo almacén. El respaldo local alternativo usa dexbinder-fallback-30.
- En el segundo binder cada clave identifica una especie o un extra y el campo slot identifica una posición única de 1 a 360. Las páginas del lote se asignan desde la cara visible, nueve posiciones por foto. La Pokédex y las generaciones miden especies únicas y el indicador principal mide ocupación.
- JSON v1 para Full Pokédex, v2 con binder "30" para aniversario. La importación rechaza cruces y posiciones repetidas o inválidas. El CSV se ordena por posición física.
- Caché dexbinder-v2.2.0 con URL versionada para batch-scan.js. Probar instalación, actualización, fotos reales y uso sin conexión en Chrome e iPhone antes de dar por validada la experiencia móvil.
