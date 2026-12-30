# Riftblade

Juego de acción y mundo abierto en tercera persona, ambientado en los Esteros de Corrientes. Un ex agente vuelve al monte cuando una facción inventada ocupa la provincia: sigilo, tiros, machete, caballos, canoa, pueblos que se liberan y vecinos que ayudan.

Corre en el navegador con JavaScript y [Three.js](https://threejs.org). No hay que compilar ni instalar dependencias. Es para un jugador y está en desarrollo.

## Jugar

1. **[Descargar Riftblade.zip](https://github.com/NicoMontanaro/riftblade/releases/latest/download/Riftblade.zip)** y descomprimirlo entero.
2. En Mac, doble clic en `Iniciar.command`. En Windows, doble clic en `Iniciar-Windows.bat`.
3. Se abre el navegador con el juego. Hay que dejar la otra ventana abierta mientras se juega.

No hay que instalar nada. Como el juego no está firmado, el sistema puede pedir confirmación la primera vez:

- **Mac:** Ajustes del Sistema → Privacidad y seguridad → **Abrir de todos modos**.
- **Windows:** Más información → **Ejecutar de todas formas**.

Se juega con teclado y mouse o con mando. La partida se guarda en el navegador.

En Linux, o desde el código: `python3 servidor.py` (Python 3.9 o posterior).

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
