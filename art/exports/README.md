# Estado actual V60

`node art/export_field_design.mjs` genera los archivos *-v60.glb con texturas PBR embebidas y el cuerpo sin las superposiciones primitivas que el usuario rechazó. Los *-v59.glb son históricos. No asumir que los colores/equipo de V59 siguen activos en el juego. El kit de carabina exportado se conserva como prototipo; el runtime V60 usa la carabina original sin él.

---

# Derivados ORIÓN V59

Generación: `node art/export_field_design.mjs` desde la raíz, con Node 24. Estos archivos se generan a partir de las mismas funciones que usa buildOperator en el juego; no son conceptos desconectados del runtime.

- orion-operator/patrol/scout/elite/boss-v59.glb: cuerpo derivado y equipo, rig de 13 articulaciones, pesos y colores de vértice.
- orion-blade-v59.glb: hoja original; origen en el agarre, eje +Z, punto de estela (.055, .016, .97).
- orion-carbine-trim-v59.glb: sólo el kit original de la carabina, para superponer al arma existente; no contiene el rifle tevy completo.

Los derivados exportan geometría, skin y materiales PBR constantes con paletas. Las imágenes de normal/roughness/AO originales no se duplican aquí; el juego las conserva desde field-operator.glb. Al migrar a un editor, configurar esos mapas usando las fuentes y sus UV. Los cinco actores incluyen ya el equipo: no sustituir field-operator.glb por uno de estos archivos sin adaptar buildOperator, que agrega el equipo por código.

Cuerpo: adaptación del Soldier rigged de Grab3D, CC0; ver ../GRAB3D-LICENSE.txt y ../../dist/extraction/ASSET-CREDITS.txt. Equipo, paletas, katana y kit de carabina son originales del proyecto Riftblade. Los scripts, licencias y archivos fuente permanecen junto al proyecto. Unidades: metros, Y arriba, pose de enlace del juego; los sistemas de coordenadas y escalas de cada motor deben ajustarse en la importación.

La importación/exportación se verifica con GLTFLoader en tests/field-design.test.mjs. No hay clips de animación dentro de estos derivados: la animación actual se resuelve en los módulos del juego.
