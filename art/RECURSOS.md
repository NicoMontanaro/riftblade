# Estado actual de recursos

Ver [selección tras feedback V60](FREE-ASSETS.md) para personajes 3D y pasos gratuitos concretos, enlaces oficiales, licencias y estado de descarga. La búsqueda web funciona; la descarga binaria local falló por DNS. No hay nuevos modelos o grabaciones externas incorporados en V60.

---

# Recursos evaluados para Riftblade

Revisión: 27/12/2026. Esta iteración consulta documentación; no instala estos proyectos ni incorpora sus bibliotecas o modelos a la distribución.

| Recurso | Aplicación concreta | Decisión para este proyecto |
| --- | --- | --- |
| [Mesh2Motion](https://github.com/Mesh2Motion/mesh2motion-app) | Ajustar un esqueleto humano al modelo, probar animaciones y exportar un GLB. El README declara código MIT y recursos artísticos CC0. | Primera opción para preparar un nuevo rig con muñecas y más articulación de columna. Exportar una prueba de agachado, agarre y marcha antes de reemplazar el rig actual. La exportación debe pasar nuestras pruebas de manos, pies y silueta. |
| [Quaternius Universal Animation Library](https://quaternius.com/packs/universalanimationlibrary.html) | Referencias y clips de locomoción/combate retargetables; CC0. Hay una parte gratuita y versiones con contenido adicional. | Ya usamos 15 clips de la biblioteca Standard. Evaluar los clips de agachado del paquete concreto y retargetear sólo los necesarios. Conservar movimiento del actor en la simulación y desactivar root motion de traslación en los clips. |
| [Quaternius Universal Base Characters](https://quaternius.com/packs/universalbasecharacters.html) | Topología y rig preparados para animación; modelos base de distintas proporciones, CC0. | Candidato de referencia para topología de rodillas, caderas y manos. Evaluar la apariencia junto al soldado actual antes de cambiarlo por una figura más estilizada. |
| [tevy: carabina](https://tevy.dev/models/assault-rifle) | Arma CC0, con versiones y LOD identificables. | Ya está integrada como field-carbine.glb. Mantener puntos de agarre, culata, cargador y dirección del cañón al revisar diseño o materiales. No descargar otra copia sin una mejora concreta. |
| [Kenney Blaster Kit](https://kenney.nl/assets/blaster-kit) | Armas y accesorios CC0. | Útil para variantes de silueta; su estilo simplificado exige comparar con el operador actual. No reemplazar automáticamente la carabina por un arma de otro estilo. |
| [Infinigen](https://github.com/princeton-vl/infinigen) | Generación procedural de exteriores, interiores y objetos. El repositorio identifica licencia BSD-3-Clause. | Futura producción de rocas, vegetación y módulos fuera del juego. Crear una pieza, simplificar geometría, hornear materiales y exportar GLB con collider propio antes de generar escenas grandes. No resuelve directamente las manos o la locomoción. |
| [Blosm](https://github.com/vvoovv/blosm) | Importación de edificios, carreteras, terreno y datos geográficos en Blender. El README distingue versiones base y Pro y licencia GPL del complemento. | Referencia para manzanas y proporciones urbanas. La licencia del complemento no sustituye la de sus fuentes geográficas. Para Riftblade, priorizar escenarios originales y registrar la fuente de cada dato que se incorpore. |
| [Poly Haven Assets](https://github.com/Poly-Haven/polyhavenassets) | Complemento de Blender para explorar materiales, modelos e iluminación. | Los [recursos de Poly Haven son CC0](https://polyhaven.com/license); el repositorio del complemento usa GPL-3.0. Seleccionar mapas individuales pequeños, como ya hacemos con el pavimento. No hace falta instalar el complemento ni descargar el catálogo entero para mejorar un material. |
| [Flyaroundbkk](https://github.com/pk-code-pk/flyaroundbkk) | Referencia de ciudades en Three.js, separación de datos y detalles urbanos añadidos a mano. | Estudiar organización y representación distante cuando retomemos escenarios. Su README declara código MIT, datos OSM bajo ODbL y restricciones comerciales para imágenes del suelo de Bangkok; revisar [DATA.md](https://github.com/pk-code-pk/flyaroundbkk/blob/main/DATA.md) antes de usar cualquier dato. No copiar la ciudad a nuestra distribución. |

## Próxima entrega de personajes y armas

Mantener una dirección de explorador táctico con equipo industrial, proporciones humanas y siluetas distintas para operador, patrulla, élite y guardián. Mejorar la topología en articulaciones antes de sumar polígonos o texturas más grandes. Revisar desde el encuadre real de tercera persona: manos sobre empuñadura/guardamanos, mochila que no atraviese brazos, cadera que conserve volumen al agacharse y arma legible al apuntar.

El rig publicado tiene 13 articulaciones y no tiene huesos de muñeca o dedos. Para límites de desviación de muñeca y seguimiento independiente de manos, hace falta un nuevo rig y pesos; mover solamente el antebrazo no crea esa articulación. La rama de diseño siguiente debe conservar ataques, anclajes de cortes y LOD durante esa migración.

## Validación antes de incorporar un recurso

Guardar origen, versión y licencia junto al archivo fuente. Mantener fuentes fuera de dist, comparar silueta y deformación, verificar escala y colisiones, y revisar coste de geometría/materiales en el dispositivo. Las pruebas offline y los renders de geometría no reemplazan la revisión de WebGL, materiales y respuesta del Nimbus durante una partida.
