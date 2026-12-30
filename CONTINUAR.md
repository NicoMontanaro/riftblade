# Retomar Riftblade con otro modelo

Este directorio es el proyecto de trabajo. La prioridad del usuario es jugar con Nimbus y mejorar personajes, armas, postura y física de jugador/enemigos. Leer primero la sección activa de [ROADMAP.md](ROADMAP.md); el resto conserva el historial de la nube.

## Inicio y comprobación

```sh
python3 servidor.py
node --test tests/*.test.mjs
```

El servidor sirve dist en http://127.0.0.1:8787/. Necesita Python 3.9+; las pruebas necesitan Node 24 por registerHooks. Iniciar.command abre el mismo servidor y navegador. Si el entorno del agente bloquea escuchar en ese puerto o no tiene navegador, registrar el bloqueo y no afirmar que se vio una partida. Se puede ejecutar la comprobación de poses offline sin servidor.

## Archivos de trabajo

| Área | Archivo |
| --- | --- |
| Estado y próximos pasos | ROADMAP.md |
| Entrada, partida, HUD y calibración Nimbus | dist/extraction/game.js, gamepad.js, pad-hud.js, dist/index.html, hud.css |
| Sonido de pasos | dist/extraction/footstep-audio.js, audio.js, audio/footsteps.json; art/import_kenney_steps.py |
| Simulación y colisiones | dist/extraction/world.js, mobility.js |
| Enemigos, búsqueda y percepción | dist/extraction/enemies.js, stealth.js |
| Diseño visual V61 | dist/extraction/field-design.js, art/FREE-ASSETS.md, art/DESIGN.md, art/exports/*.glb |
| Rig y presentación | dist/extraction/operator.js, operator-motion.js, footwork.js, leg-ik.js, stance.js, render.js |
| Armas, impactos y cortes | sword-motion.js, combat.js, reaction.js, blade-effects.js |
| Recursos y pipeline | art/RECURSOS.md, art/PIPELINE.md, art/LOCOMOTION.md |
| Mallas actuales | dist/extraction/field-operator.glb, field-carbine.glb, operative.glb |
| Validación | tests/*.test.mjs, art/pose_review.mjs, art/render_pose_review.py |

## Reglas del relevo

Conservar guardados, mundo, movimiento y contratos. No rehacer el proyecto por cambiar de modelo. Mantener las referencias de cañón, agarres, hoja y esqueleto que usan combate y animación. Las mejoras deben estar realmente conectadas a buildOperator/render; una imagen de concepto o un archivo sin importar no equivale a implementar el rediseño.

Guardar métricas reales y pasos reproducibles en el roadmap. No presentar pruebas simuladas como validación del Nimbus físico. V59 conserva las 13 articulaciones de V58: no hay muñecas/dedos independientes. La versión actual es V60 con 88 pruebas que pasan. V59 fue rechazado por su aspecto cúbico; leer art/FREE-ASSETS.md y la entrega V60 antes de continuar. Se retiraron sus overlays y se restauraron mapas PBR. No reactivar la máscara, peto o recoloración plana de V59. El usuario confirmó que se mantiene el acceso desde un enlace web; no migrar a Unreal como supuesto implícito de mejorar gráficos. Blender no se encontró instalado al revisar /Applications en esta sesión; los scripts históricos que requieren bpy no pueden darse por ejecutados.

No hay Git inicializado en esta copia. Registrar cuidadosamente las modificaciones y conservar las fuentes originales de assets y sus licencias. Para recursos nuevos, revisar la licencia de código y la de contenido por separado; ver art/RECURSOS.md.
