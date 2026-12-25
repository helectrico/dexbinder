# DexBinder 2.2

PWA estática para una colección personal Pokémon TCG. 1.025 especies, 319 posiciones adicionales, 84 páginas de 16 cartas.

## Publicación
1. Crea un repositorio público `dexbinder` en GitHub.
2. Extrae el ZIP y sube todos los archivos a la raíz de la rama main (Add file > Upload files). No subas respaldos JSON personales.
3. Settings > Pages > Deploy from a branch > main > /(root) > Save.
4. Abre la URL HTTPS indicada por Pages cuando termine el despliegue.

## iPhone
Safari > Compartir > Agregar a inicio > Abrir como app web > Agregar. Instala primero y luego importa tu respaldo V1 desde Datos. El almacenamiento puede ser distinto en Safari y la app instalada.

## Datos
Fotos y registros locales en IndexedDB, sin sincronización. Exporta respaldos JSON regularmente. OCR con Tesseract.js desde CDN, requiere internet y confirmación manual. El binder y registro manual funcionan offline tras una primera visita conectada.

Herramienta no oficial; no incluye imágenes oficiales de cartas.

## Cambiar de binder

Usa los botones de la parte superior. La app recuerda tu última selección en este navegador. Cada binder admite una carta principal por especie, con sus propias fotos, ediciones y estadísticas.

- **Full Pokédex** conserva las 84 páginas de 4×4 ordenadas por número nacional.
- **30.º aniversario** tiene 40 caras de 3×3. Toca un espacio libre y busca cualquier especie. Puedes cambiar su posición al editar. El avance principal mide espacios ocupados sobre 360.

Para escanear páginas del aniversario, abre primero la página de destino y elige las fotos en orden. Los espacios sin marcar quedan sin cambios. Si ya hay otra especie en una posición, desmarca la nueva o libera el espacio antes de repetir el escaneo. El escaneo de cartas individuales busca lugares libres desde la página actual.

En **Datos**, exporta un JSON por cada binder. Los respaldos antiguos se restauran desde Full Pokédex. El CSV refleja las posiciones físicas del binder activo.
