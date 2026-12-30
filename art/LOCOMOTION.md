# Criterios de locomoción y postura

## Referencias consultadas antes de modificar la postura

- [Muscle activity during crouched walking](https://onlinelibrary.wiley.com/doi/full/10.1002/ajpa.24834): el agachado requiere coordinar flexión de cadera, rodilla y tronco; la postura no se obtiene bajando una raíz rígida.
- [Modular Control of Limb Movements during Human Locomotion](https://pmc.ncbi.nlm.nih.gov/articles/PMC6672838/): referencia experimental de marcha voluntariamente agachada y orientación del tronco. No se traslada una medida clínica directamente al operador del juego.
- [Coordinación de piernas, pelvis y tórax durante la marcha](https://pubmed.ncbi.nlm.nih.gov/17669652/): la coordinación cambia con la velocidad; evitar imponer una contrarrotación idéntica a todos los movimientos.
- [3D Animation, University of Maryland](https://www.cs.umd.edu/class/spring2024/cmsc838C/LEC/3DAnimation.pdf): referencia de restricciones biomecánicas y resolución de IK de brazo.

## Parámetros de V58

Valores de animación para nuestro rig, no medidas universales de anatomía. La física conserva velocidades, salto, colisiones, altura de cobertura y asistencia del mando.

| Parámetro | Erguido | Agachado |
| --- | --- | --- |
| Semiancho neutral de apoyo | 0,131 m | 0,176 m |
| Desfase longitudinal por pie | 0 m | 0,075 m |
| Alcance longitudinal antes del límite suave | 0,355 m | 0,225 m |
| Cadencia relativa a igual velocidad | 1 | 1,16 |
| Elevación relativa de pie | 1 | 0,44 |
| Giro relativo de talón/puntera en recuperación | 1 | 0,34 |
| Inclinación adicional del tronco | 0 | 0,42 rad |
| Descenso del torso | 0 m | 0,36 m |
| Desplazamiento posterior local de pelvis | 0 m | 0,075 m |

Los parámetros se interpolan según duck; los cambios de velocidad conservan fase. El movimiento de rodillas continúa resolviéndose hacia puntos de pie en espacio mundo. Los apoyos usan IK; la recuperación conserva el planificador de trayectoria actual. Una recuperación completa por FK de cadera sigue pendiente de una prueba comparativa, no está declarada implementada.

La cabeza compensa el 92 % de la inclinación añadida de agachado. Se conserva la contrarrotación de pelvis respecto del tórax. La carabina mantiene los dos agarres y compensa la inclinación adicional también en posición baja.

Las cadenas IK limitan flexión a 150° en codo y 145° en rodilla mediante un alcance mínimo calculado con sus longitudes reales. El límite suave de extensión de rodilla existente se conserva. El rig no tiene muñecas ni dedos independientes: sus límites y retardos de seguimiento no pueden comprobarse como si existieran. Los retardos de hombro/codo/mano requieren una iteración de rig; introducirlos por separado durante un agarre fijo separaría la mano del arma.

## Evidencia

La pose quieta de prueba con el modelo real pasa de unos 130° de flexión de rodilla a unos 122°. La cadera sube aproximadamente 5,7 cm y retrocede mientras la altura del hueso de cabeza varía menos de 2 mm. Son medidas de esa pose, no un benchmark general de todos los movimientos.

`tests/crouch-pose.test.mjs` reproduce agachado, marcha, giro, parada e incorporación con jugador/enemigo y carabina/katana a 30, 60 y 120 Hz. Comprueba apoyo, deslizamiento, continuidad angular, estabilidad de cabeza, límites de flexión y agarre. La suite existente cubre además continuidad de ciclos, pasos, sombras, recarga y acrobacias. Las tolerancias de cada prueba están en el código.

`art/pose_review.mjs` exporta geometría deformada usando GLTFLoader y animateOperator reales. `art/render_pose_review.py` genera una comparativa CPU con cámara y escala comunes, sin materiales texturados del juego. La imagen `art/reviews/crouch-v58.png` documenta el antes y el después; no es una captura de una partida WebGL.
