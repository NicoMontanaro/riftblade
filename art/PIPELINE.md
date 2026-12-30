# Riftblade — pipeline de arte actual

El juego publicado en dist es una aplicación estática Three.js/WebGL2. El movimiento y las colisiones de actores se resuelven en extraction/world.js; no usa Rapier para esa simulación. Los experimentos anteriores, sus decodificadores y fuentes están en archive/legacy. Las indicaciones de esa versión no describen el runtime actual.

El operador detallado es field-operator.glb, adaptado del soldado Grab3D CC0, con rig compartido de 13 articulaciones, reajuste de proporciones y guantes de V53/V54. operative.glb aporta el modelo simplificado, las armas originales y el LOD de distancia. field-carbine.glb contiene la carabina tevy CC0 ya decodificada a glTF estándar. El origen de estos recursos está registrado en dist/extraction/ASSET-CREDITS.txt.

Conservar las fuentes y scripts de transformación en art y publicar sólo los derivados optimizados en dist. No aplicar refit_operator.py al GLB ya reajustado: ese script exige la fuente V52 sin modificar. La ausencia de esa fuente impide reproducir el reajuste inicial a partir de cero; no deformar otra vez la malla V54 para simularlo.

Para comparar poses sin servidor ni GPU, ejecutar:

```sh
node art/pose_review.mjs /tmp/poses-antes.json
# Aplicar los cambios de animación y exportar el después:
node art/pose_review.mjs /tmp/poses-despues.json
python3 art/render_pose_review.py /tmp/poses-antes.json /tmp/poses-despues.json art/reviews/comparativa.png
```

La imagen es una revisión de geometría deformada, sin texturas o iluminación del juego. Ejecutar las pruebas con Node 24 mediante `node --test tests/*.test.mjs`. La verificación final de materiales, estabilidad de cuadros y control Nimbus requiere jugar en el navegador del dispositivo.

Ver [criterios de locomoción](LOCOMOTION.md) y [evaluación de recursos](RECURSOS.md) para la siguiente migración de rig y modelos. Mesh2Motion, Infinigen, Blosm y Poly Haven son recursos evaluados, no dependencias instaladas en este proyecto.

V59 agrega diseño visual por código en dist/extraction/field-design.js y derivados GLB en art/exports. Ver [diseño y reproducción](DESIGN.md). La malla base y el rig siguen siendo los anteriores; no confundir estos exports con un rig nuevo ni sustituir directamente la fuente sin quitar el equipo que agrega buildOperator.

V60: la apariencia V59 fue rechazada. La fuente actual restaura mapas PBR y retira overlays; el exportador ahora embebe las imágenes originales en los derivados V60. Ver art/FREE-ASSETS.md. No confundir las muestras candidatas o el importador con recursos realmente descargados.
