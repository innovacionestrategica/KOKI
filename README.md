# KOKI: Juguemos Limpio — videojuego HTML5 (prototipo)

Juego de tres misiones para la campaña Juguemos Limpio del CFIA, pensado para abrirse dentro de la WebView de la app CFIA.

- **Misión 1 — Calle limpia:** calle 3D en tercera persona (Three.js). Joystick, botones «Recoger» y «Liberar desagüe», minimapa, 15 residuos y 3 desagües, cierre con lluvia.
- **Misión 2 — Clasifica los residuos:** 4 contenedores, 4 rondas de 6 residuos. Se juega arrastrando, tocando (tarjeta y luego contenedor) o con teclado. 3 pistas por ronda.
- **Misión 3 — Trivia de KOKI:** 10 preguntas de 4 respuestas. 100 puntos al primer intento, 50 al segundo; tras dos errores se muestra la respuesta correcta y la explicación de KOKI.

**Navegación:** Portada (un botón «¡Jugar!») → Mapa con un camino y tres estaciones (KOKI y un banderín señalan la misión sugerida; arriba, el total de estrellas) → Ficha de la misión (objetivo, cómo se juega, estrellas y «¡Jugar!») → Misión → Resultado (volver al mapa, jugar otra vez o pasar a la siguiente). La pausa tiene Continuar, Reiniciar, Misiones y tres interruptores: sonido, música y menos movimiento.

## Comandos

```bash
npm install
npm run dev            # servidor local; abrir la IP que muestra desde el celular en la misma Wi-Fi
npm run build          # carpeta estática en dist/ para alojar en el dominio del CFIA
npm run build:single   # un único index.html autocontenido en dist-single/ (sin red)
```

`docs/index.html` es el juego ya compilado en un solo archivo: es lo que publica GitHub Pages. Después de cada cambio, ejecutar `npm run build:single` y copiar `dist-single/index.html` a `docs/index.html`.

## Estructura

| Ruta | Contenido |
| --- | --- |
| `src/config.js` | Colores, puntos, tiempos de estrellas, nombre del puente |
| `src/i18n.js` | Todos los textos visibles |
| `src/data/mission1.js` | Posiciones de residuos y desagües |
| `src/data/wastes.js` | Residuos de la misión 2 y su contenedor |
| `src/data/quiz.js` | Preguntas, respuestas y explicaciones de la trivia |
| `src/mission1/` | Mundo 3D, KOKI 3D (`koki3d.js`), minimapa, joystick |
| `src/mission2/` | Lógica de clasificación |
| `src/mission3/` | Trivia e ilustraciones de las respuestas |
| `src/koki2d.js` | KOKI en SVG (menús y misión 2) |
| `src/bridge.js` | Puente con la app nativa |
| `src/assets/` | Logos y fuentes |

## Integración en la app

**Android (WebView)**
- `settings.javaScriptEnabled = true` y `settings.domStorageEnabled = true`.
- Si se carga local, servir `dist-single/index.html` con `WebViewAssetLoader` (origen https) en lugar de `file://`.
- Fijar la actividad en horizontal (`screenOrientation="sensorLandscape"`). El juego muestra «Gira tu teléfono» si está en vertical.
- Botón atrás: `webView.evaluateJavascript("CFIAGame.handleBack()")`. Si devuelve `false`, la app puede cerrar el juego.
- Al pasar a segundo plano: `CFIAGame.pause()`.

**iOS (WKWebView)**
- `configuration.allowsInlineMediaPlayback = true`.
- Local: `loadFileURL(_:allowingReadAccessTo:)` con la carpeta de `dist-single`.
- Registrar el manejador de mensajes con el nombre `cfiaBridge` (o cambiar `BRIDGE_NAME` en `src/config.js`).
- Sonido con el interruptor de silencio activado: lo decide la app con `AVAudioSession` (categoría `.playback` = suena siempre; `.ambient` = respeta el silencio).

**Sonido:** efectos y música de fondo sintetizados con Web Audio (sin archivos). Se activan con el primer toque. En Pausa hay interruptores de Sonido y Música.

**Requisitos:** WebGL 2 para la misión 1 (iOS 15+, Android System WebView 100+). Sin WebGL 2, el juego avisa y ofrece la misión 2.

## Eventos que envía el juego

Mensaje JSON: `{ "source": "koki-juguemos-limpio", "event": "...", "data": {...}, "ts": 1733700000000 }`

| Evento | Datos |
| --- | --- |
| `game_ready` | `version` |
| `mission_start` | `mission` |
| `mission_complete` | `mission`, `points`, `stars`, `duration` (s) |
| `game_exit` | `to` |

Orden de detección: `window.ReactNativeWebView.postMessage`, `window.webkit.messageHandlers.cfiaBridge.postMessage`, `window.cfiaBridge.postMessage` (Android). Sin puente, solo se registra en consola. No se envían datos personales.

## API para la app

`window.CFIAGame`: `pause()`, `resume()`, `mute(bool)`, `handleBack()` → `true | false`, `getState()`.

## Pendientes del CFIA (buscar `TODO CFIA` en el código)

- Mensaje central de la campaña (pantalla de resultados).
- Logo oficial «Juguemos Limpio» (hoy es un distintivo de texto) y logos en SVG.
- Modelo 3D oficial de KOKI (`.glb`) para reemplazar el procedural en `src/mission1/koki3d.js`.
- Licencia web de Noir Pro y Myriad Pro; hoy se usan Outfit y Source Sans 3.
- Confirmar los HEX de amarillo, rojo y Cool Gray 7C (el libro de marca no coincide con su RGB).
- Validar el código de colores de contenedores y la lista de residuos.
- Validar las 10 preguntas de la trivia, sus respuestas y explicaciones (`src/data/quiz.js`).
- Nombre real del manejador del puente.

## Depuración

Agregar `#debug` a la URL: muestra los FPS y un botón para completar la misión 1.
