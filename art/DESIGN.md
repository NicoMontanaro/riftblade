# Estado actual: V60

El usuario rechazó el resultado visual de V59. La máscara, placas, hombreras y equipo geométrico se retiraron; la textura PBR original está restaurada. La simulación y las poses mejoradas se conservan. Los recursos candidatos y el bloqueo de descarga están en [FREE-ASSETS.md](FREE-ASSETS.md).

La fuente actual está en dist/extraction/field-design.js. Exportar con `node art/export_field_design.mjs` genera variantes V60 con imágenes PBR embebidas. V59 se conserva como histórico; no reintroducir sus overlays automáticamente.

Para comparar con el prototipo rechazado:

```sh
node art/pose_review.mjs /tmp/roles-v60.json --roles
python3 art/render_pose_review.py art/reviews/baseline-v59-graphics.json.gz /tmp/roles-v60.json art/reviews/repair-v60.png V60 V59
```

La revisión CPU usa geometría deformada, normales geométricas suavizadas y texturas de color. No reproduce normal maps, iluminación PBR o GPU. La inspección de una partida WebGL sigue pendiente.

---

# ORIÓN — diseño visual V59

## Dirección

Recuperadores industriales en una frontera urbana: tejido azul petróleo, cerámica grafito y marcas pequeñas de latón. Las patrullas usan arena/óxido; el explorador lleva menos protección, la élite lleva dos hombreras y el guardián suma cuello protector y distintivo de tres barras. La máscara/visor y el equipo dan identidad propia sobre la anatomía licenciada existente.

El cambio incluye materiales y geometría conectados a buildOperator. No cambia el rig, las físicas, los contratos o los guardados. El cuerpo conserva sus posiciones y pesos: todavía requiere una futura mejora de topología y articulación de manos. La hoja es nueva; la carabina conserva su malla tevy y suma un kit original.

## Organización y presupuesto

Fuente: dist/extraction/field-design.js. designedSkin comparte buffers originales y crea colores por rol sin deformar otra vez el modelo. Los colores se asignan en pose de enlace, por zonas de botas/guantes, pantalón, rodillera, portaequipo, casco y tejido. El cuerpo usa los mapas de detalle existentes con una nueva paleta, sin añadir descargas de imágenes.

El equipo se agrupa en tres materiales y comparte geometría por rol. Los vértices de cada accesorio tienen peso rígido para cuerpo, cabeza o brazo; siguen la misma animación y pueden caer con el actor. Presupuesto adicional: 340 triángulos operador; 264 patrulla; 236 explorador; 364 élite; 432 guardián. Katana: 340 triángulos/cuatro materiales. Kit de carabina: 96 triángulos/dos materiales. El coste de draw calls aumenta y requiere medición en hardware; estos números no equivalen a FPS.

## Reproducción

```sh
node art/export_field_design.mjs
node art/pose_review.mjs /tmp/poses-v59.json
python3 art/render_pose_review.py art/reviews/baseline-v58.json.gz /tmp/poses-v59.json art/reviews/redesign-v59.png V59
node art/pose_review.mjs /tmp/roles-v59.json --roles
node art/pose_review.mjs /tmp/roles-bajos-v59.json --roles --low
python3 art/render_pose_review.py /tmp/roles-v59.json /tmp/roles-bajos-v59.json art/reviews/roles-v59.png AGACHADO 'DE PIE'
node --test tests/*.test.mjs
```

Los renders CPU usan geometría deformada, colores y cámara comunes; omiten texturas y luz del juego. La baseline V58 preserva poses geométricas sin camuflaje texturado. No presentar el comparativo como una captura PBR. Los GLB de art/exports son derivados para revisión y reutilización, no nuevos archivos descargados por la partida.

## Revisión siguiente en juego

Comprobar frente, espalda y tres cuartos; agachado quieto y en marcha; mira alta/baja; recarga; cambio a katana, guardia, cortes alternados, rodada y caída. Revisar manos/culata, máscara/casco, hombreras/brazos y funda/mochila. Ajustar el presupuesto si los lotes adicionales dañan tiempos de cuadro. Las pruebas automáticas verifican datos y poses; la aprobación visual WebGL y la asignación física Nimbus siguen pendientes.
