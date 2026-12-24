# Michis a la vista

Juego de encontrar gatos de verdad por la calle, sobre el mapa real dibujado en píxeles.

- `mapa.js`, `obrero.js`: descargan las calles y las dibujan
- `juego.js`: personaje, GPS, gestos, día y noche, música
- `gatos.js`: cámara, captura, Gatálogo, paseo y peleas
- `ia.js`, `seg.bin`, `emb.bin`: reconocen al gato dentro del móvil; las fotos no salen de él

Los gatos, sus fotos y la casa se guardan solo en cada móvil, nunca en este repositorio.

Para probar sin salir de casa, añade `?prueba` al enlace: esos gatos van a un álbum aparte.

Mapa: [OpenFreeMap](https://openfreemap.org) © [OpenMapTiles](https://www.openmaptiles.org/). Datos de [OpenStreetMap](https://www.openstreetmap.org/copyright).
Modelos: YOLOv8n-seg de Ultralytics (AGPL-3.0), EfficientNet-Lite0. Motor: ONNX Runtime Web (MIT).
