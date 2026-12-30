# Riftblade

Juego de acción y mundo abierto en tercera persona, ambientado en los Esteros de Corrientes. Un ex agente vuelve al monte cuando una facción inventada ocupa la provincia: sigilo, tiros, machete, caballos, canoa, pueblos que se liberan y vecinos que ayudan.

Corre en el navegador con JavaScript y [Three.js](https://threejs.org). No hay que compilar ni instalar dependencias. Es para un jugador y está en desarrollo.

## Jugar

Hace falta Python 3.9 o posterior y un navegador con WebGL2.

```sh
git clone https://github.com/NicoMontanaro/riftblade.git
cd riftblade
python3 servidor.py
```

Se abre en http://127.0.0.1:8787. Se juega con teclado y mouse o con mando. La partida se guarda en el navegador.

## Pruebas

Con Node 24:

```sh
node --test tests/*.test.mjs
```

## Qué hay en cada carpeta

| Carpeta | Contenido |
| --- | --- |
| `dist/` | El juego. La lógica está en `dist/extraction/` |
| `tests/` | Pruebas automáticas |
| `art/` | Fuentes de modelos, texturas y sonidos, y los programas que los preparan |
| `archive/` | Versiones viejas |

[LEEME.md](LEEME.md) tiene los controles y las novedades de cada versión. [ROADMAP.md](ROADMAP.md), el historial de desarrollo.

## Créditos

Los modelos, texturas y sonidos de terceros conservan su propia licencia (CC0, CC BY y MIT, entre otras). Autores y enlaces: [ASSET-CREDITS.txt](dist/extraction/ASSET-CREDITS.txt) y [FREE-ASSETS.md](art/FREE-ASSETS.md).
