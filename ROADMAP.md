# Roadmap activo y relevo entre modelos

Actualizado: 27/12/2026. Leer esta sección antes del historial. La versión de trabajo es V69 (ver el final del archivo); 135 pruebas pasan. Antecedente V60: reparación del aspecto y pasos tras feedback negativo de V59; 88 pruebas pasan. Validación visual WebGL y Nimbus físico pendientes. No hay repositorio Git inicializado en esta copia.

## Objetivo y decisiones del usuario

RPG de acción/extracción original en tercera persona. Se juega principalmente con el Nimbus conectado a la Mac; iPhone horizontal sigue siendo un objetivo. Las prioridades actuales son apariencia de personajes y armas, biomecánica del agachado y movimiento, física/contacto de personaje y enemigos e interacción fiable con L1. El soporte de mouse existe como alternativa y no es la prioridad. El usuario confirmó el 27/12/2026 que quiere seguir jugando desde un enlace en el navegador; por ahora se conserva la base web y no se migra a Unreal/Godot.

El usuario autoriza continuar el desarrollo y pide que el conocimiento quede en archivos para trabajar también con otros modelos. Terminar cada entrega con cambios jugables, evidencia y pendientes concretos. No asumir que cambiar de modelo exige reiniciar el proyecto o reemplazar su tecnología.

## Decisión sobre el motor

El usuario preguntó por Unreal y eligió conservar el acceso desde un enlace. Se sigue con Three.js como biblioteca gráfica y la simulación propia actual. Esto es una decisión de distribución y continuidad; no una afirmación de que ningún motor completo pueda exportar a web.

Se revisaron las [notas oficiales de Unreal 5.9](https://dev.epicgames.com/documentation/unreal-engine/unreal-engine-5-9-release-notes?application_version=5.9): su plataforma web está marcada experimental, usa WebAssembly/WebGPU y en esa entrega sólo admite proyectos basados en código. Si se reconsidera el motor, validar primero una muestra en los navegadores/dispositivos objetivo antes de migrar el juego. No se instaló Unreal ni se midió aquí su rendimiento.

## Base comprobada de V58 y estado de V59

- V58: 74 pruebas automatizadas pasaban con Node 24. V59: 82 pasaban; V60: 88 pasan. Las ocho pruebas de diseño verifican buffers compartidos, presupuesto del equipo, rig, agarres y que los GLB exportados coincidan con la geometría usada por el juego.
- Nimbus: calibración por acción en Ajustes; cruceta estándar ↓ pausa / → mapa. El usuario informa que L1 abre el menú incluso lejos de objetos. Se añadió asignación de botón y diagnóstico del origen de pausa, pero **no se confirmó todavía la solución con el mando físico**.
- Agachado: parámetros explícitos de apoyo, cadencia y alcance; cadera posterior, cabeza compensada y dos agarres del rifle. Comparativa offline en art/reviews/crouch-v58.png.
- Rig actual: 13 articulaciones; sin muñecas ni dedos independientes. No declarar resuelto su movimiento articulado. La geometría de guantes está ajustada, pero eso no agrega huesos.
- Renderer WebGL2 de Three.js y alternativa Canvas2D. La simulación se ejecuta a 60 Hz; animación y cámara se interpolan. No incorporar otro motor de física sin una necesidad demostrada. Se conserva Three.js más simulación propia porque el usuario eligió mantener el acceso desde un enlace. La opción web experimental de Unreal 5.9 fue revisada; no se autorizó una migración.
- Guardado local: riftExtractionV02 y riftControlSettings en localStorage. Mantener migraciones y no borrar progreso.
- Las pruebas de CPU y las imágenes offline **no verifican** WebGL, rendimiento, respuesta física del Nimbus ni aspecto final en Safari.

## Próximas entregas

| Orden | Trabajo | Criterio para cerrar | Estado |
| --- | --- | --- | --- |
| 1 / V59 | Rediseño visual original del operador, patrulla, élite y guardián; carabina y katana coherentes | Cambio real integrado al juego, roles distinguibles por silueta/materiales, geometría compartida y presupuesto medido; mismas referencias de agarre, cañón y filo; comparativa reproducible y pruebas de poses | V59 rechazado visualmente por el usuario; V60 retira los overlays y restaura PBR; buscar reemplazo profesional |
| 2 | Confirmar Nimbus/L1 físico | Registrar nombre/perfil/índices enviados al pulsar L1; calibrar y comprobar que interactúa, no pausa, tanto en refugio como en incursión; verificar R1/L2/R2 y reconexión | Pendiente en dispositivo |
| 3 | Física y contacto | Casos reproducibles de paredes finas, esquinas, escalones/techos, caídas y cuerpos que se superponen; corregir un problema medido por entrega sin teletransportes ni atravesar paredes | Pendiente |
| 4 | Migración de rig de manos y columna | Candidato con muñecas/espina, pesos estables; retargeting de marcha, agachado, dos agarres, recarga, cortes y caída; conservar LOD y anclajes de daño; comparar antes/después | Evaluar Mesh2Motion |
| 5 | Seguimiento y recuperación natural | Límites de muñeca reales en el rig nuevo; evaluar recuperación por FK de cadera y retardos hombro/codo/muñeca sin separar manos de armas; checks de deslizamiento, snapping y seam del ciclo | Depende de 4 |
| 6 | Entornos y materiales | Una muestra optimizada por recurso; colisiones y rutas a pie/acrobáticas verificadas; medir bytes, triángulos, materiales y tiempo de cuadro | Después del personaje |
| 7 | Validación en Mac e iPhone | Partida completa, Nimbus y multitouch, gráficos, carga, extracción y persistencia; medición de FPS/frame time y límites térmicos reales | Pendiente |
| 8 | Cooperativo | Sólo tras una experiencia individual estable; diseño y simulación autoritativa de servidor | Fuera de la entrega actual |

## Criterios de animación obligatorios

1. Consultar biomecánica y registrar fuentes antes de generar/modificar poses.
2. Especificar cadencia, alcance/zancada e inclinación por tipo de movimiento.
3. Limitar rotaciones según las articulaciones que realmente existan; no prometer control de muñeca con un rig sin muñeca.
4. Conservar apoyo en espacio mundo y comparar cualquier recuperación de pierna nueva con la actual.
5. Coordinar pelvis/tórax y estabilizar cabeza sin introducir vibración de cámara.
6. Mantener manos en el arma durante el seguimiento; introducir retardos sólo donde el rig y la acción los permitan.
7. Verificar deslizamiento, saltos articulares y continuidad de ciclo con el modelo real, a varias cadencias de presentación.

Referencias y parámetros: [art/LOCOMOTION.md](art/LOCOMOTION.md). Recursos propuestos por el usuario y evaluación: [art/RECURSOS.md](art/RECURSOS.md). Mesh2Motion, Infinigen, Blosm, Poly Haven y Flyaroundbkk están evaluados; no asumir que están instalados o que sus assets ya se integraron.

## Cómo retomar en otro modelo

Leer [CONTINUAR.md](CONTINUAR.md), esta sección, [LEEME.md](LEEME.md), [art/PIPELINE.md](art/PIPELINE.md) y las notas de la entrega más reciente al final del historial. Inspeccionar los archivos antes de editar y conservar cambios locales. Trabajar sobre este proyecto estático; no recrearlo con un framework diferente.

Al cerrar una entrega: actualizar versión visible y sólo las importaciones/recursos modificados, ejecutar pruebas apropiadas, generar evidencia visual cuando cambie la presentación y registrar archivos principales, métricas, limitaciones y siguiente acción. Distinguir implementado, probado automáticamente y confirmado en hardware. No publicar, instalar herramientas de pago ni enviar archivos a servicios externos sólo porque aparezcan como candidatos en el roadmap.

---

# Riftblade — development roadmap
Target: an original single-player mobile extraction action game, landscape iPhone, 60 FPS target on modern hardware. Keep each release playable and preserve saved base resources. Do not recreate existing games or levels.

| Milestone | Exit criteria |
|---|---|
| M1 — Feel | Responsive analog movement; stable shoulder camera, camera obstruction correction and crosshair-aligned shots; configurable look sensitivity; practice without risking persistent inventory; deterministic collision tests. On-device confirmation still required. |
| M2 — Citadel district | Original small block with readable routes, open interiors, cover, vertical paths, landmarks and extraction routes. Reuse licensed modular assets and keep collision aligned. |
| M3 — Combat & agents | Rigged animations with transitions, clear telegraphs, enemies that seek cover and communicate, predictable weapon/melee timing, no unfair attacks through walls. |
| M4 — Extraction loop | Equipment and inventory UI, loot rarity, loadout selection, clear survival objectives and reliable extraction/loss rules. |
| M5 — Safehouse | Persistent resources, modular base placement and functional improvements; migration-safe saves. |
| M6 — Polish | iPhone landscape safe areas, performance settings and measurements, sound cues, animation polish, device-specific touch QA. Performance is tracked throughout, not deferred. |
| M7 — Cooperative play | Only after stable solo loop. Server-authoritative simulation, synchronization, reconnect, playtesting. |

Process: implement one testable slice at a time, run simulation checks and appropriate browser QA, publish privately, collect feedback, then revise. A target is not marked achieved before hardware verification. Reuse CC0/appropriately licensed resources, retain attribution and avoid bloating downloads.

## M3 development checkpoint
- Integrated 15 CC0 Universal Animation Library clips, distance-based cadence, transitions for both actors, carbine hand placement, jump/landing, sword and hit reactions.
- Corrected sword hit logic, shared attack timing, bounded cover search and local ally alerting. Added pooled shot effects.
- Automated simulation and clip integrity tests passed. WebGL rendering and tactile feel still require an iPhone test; character design remains original and needs visual iteration.

## M4 development checkpoint
- Added functional staged loadouts, scarce equipment committed at raid start and returned only after extraction, free fallback kit, 3 contracts, rarity, backpack capacity, drop and pickup, extraction report and migration-safe stock.
- Used the existing scene assets and light-weight loot case variants. Candidate next art resource supplied by the player: [NVIDIA SimReady Assets](https://huggingface.co/datasets/nvidia/simready-assets) (CC BY 4.0; USD). Select individual props, retain attribution and texture/mesh provenance, convert to glTF/GLB offline, reduce texture/geometry budget, match collider bounds and verify on hardware. Candidate props include storage_crate_plasticBlack_a01, serviceTool_brake_lathe_b01, decor/book and fixture sets. No SimReady mesh yet imported.

## M5 development checkpoint
- Expanded safehouse to six physically walkable construction plots; build, upgrade to level 3, relocate or swap modules without paying again. Legacy improvements are migrated into plots. New generator, communications and storage modules affect raid energy, duration and capacity.
- Introduced persistent operator XP, levels and three talent specializations; points are earned from real incursions. Equipped gear and extraction rules remain unchanged.
- Integrated the first player-supplied NVIDIA SimReady prop (CC BY 4.0), converted from USD to a 271 KiB GLB including reduced 512px textures, and original attribution. Used in the safehouse and gear loot containers, with an original compatibility fallback and approximate collider. Separated rendered base and district batches to limit mobile rendering.
- Original action RPG direction: acrobatic combat, extraction, persistent character and modular home base. No copied map, character or interface assets from reference games.

## M6 development checkpoint
- Added mobile quality profiles and adaptive resolution, independent from fixed 60 Hz simulation. Shadow budget, effect budget and battery mode are configurable. Persisted graphics, volume and FPS visibility options.
- Applied brick/concrete/metal/stone textures and normal maps, lighting and local contact shadows. Added three individually converted NVIDIA SimReady models (box, book, worktop); total 421 KiB, reused as instanced decor. Collision and extraction connectivity tests pass.
- Added lightweight original sampled sound effects, volume and distance/pan mixing, footstep cadence. Physical iPhone WebGL performance and audio balance still require device testing.

## Frontier checkpoint
- Replaced the sealed 48 × 48 m district perimeter with a contiguous 144 × 108 m frontier. Five extraction points, woodland, open eastern valley, supply outpost and roofless observatory ruins. Existing station and safehouse preserved.
- Spatial hash broad phase, expanded navigation grid, chunked static and instanced scenery, distant enemy simulation suspension and draw culling. Original procedural landscape meshes. Exploration mode is untimed and does not commit or reward persistent gear. Raid timer increased to eight minutes; radar opens a paused overview map.
- Automated navigation, spawn and collision checks passed; mobile 3D feel and frame pacing still require device validation.

## Frontier RPG checkpoint
- Retired unused prototype from public output; archived legacy source and tests outside dist. Removed inactive models and a heavy non-colliding backdrop. Main game, persistent saves and original asset credits retained.
- One contextual attack control for both weapons, contextual heal/interact/reload, optional FPS display; free exploration replaces separate static-target menu, contract selection condensed. Existing settings and profiles migrated unchanged.
- New crafted equipment uses existing materials; advanced recipes require workshop. Blade slot migrates to free standard katana. Two additional contracts: visit three regions, defeat the Umbral Guardian. Scouted regions get graduated enemy HP/armor and rewards, boss drops a unique epic blade, no change to enemies' human-paced movement.
- Verified migration/crafting/loot settlement, regional routing, all tests. Device 3D rendering and balance require phone playtesting.

### Iteración 19 — movilidad y control
- Rotación visual independiente de la cámara al correr libremente y alineada al apuntar, con desplazamiento lateral y paso en retroceso.
- Aceleración y frenado revisados, dash de suelo con voltereta y dash aéreo diferenciado, límites de movilidad aérea y rebote de pared.
- Cola breve de salto/esquiva/disparo y cambio de arma con ventana de transición.
- Cámara de seguimiento amortiguada verticalmente, distancia y FOV ajustados; mira mantiene colisiones y disparos con línea de visión.
- Botones táctiles redimensionados y punteros capturados por cada control; corrección de compatibilidad Canvas 2D.
- Se conserva el modelo segmentado y sus clips retargeted actuales; el siguiente salto visual requiere un personaje skinned con animaciones completos y prueba en iPhone real.

### Iteración 20 — distrito urbano y feedback de combate
- Avenida del Canal integrada al mundo, dos edificios de 2/3 niveles, cubierta a 6,6 m accesible por escalera, terreno asfaltado, automóviles originales instanciados, mobiliario, patrulla y recursos. No se redujo el mundo.
- Operador con glTF skinned, diez huesos por actor, pesos suaves en tela, tres lotes de material corporal y geometría compartida, mochila y accesorios de expedición, texturas originales de tejido. Se preservan animaciones y armas.
- Retícula de dispersión dinámica, retroceso, marcadores distintos de impacto/armadura/baja, reacciones al golpe y partículas confirmadas por el sistema de daño. Manchas de sangre pequeñas, marcas de superficie y sombras de contacto con presupuestos acotados.
- Se verificó carga glTF, deformación real por huesos, geometría de utilería, caminabilidad de terraza, navegación y feedback. Aún falta perfil de rendimiento WebGL en un iPhone real.

### V21 — Estabilidad de locomoción (26/12/2026)
- Interpolación de posición/velocidad entre pasos de física de 60 Hz, con un mismo punto de referencia para cámara y esqueleto; no interpola teletransportes ni cambios de escena.
- Ciclo continuo de marcha, trote y carrera: mezclas por velocidad, procesamiento cíclico de cuaterniones, menor oscilación del torso y corrección del pivote de inclinación. Los disparos y la recarga conservan el ritmo de las piernas.
- Una sola solución IK por brazo al apuntar, suavizado de rifle y cambio de cadencia de pisadas según velocidad.
- Estabilización de la proyección de sombras por texel y eliminación de autosombreado dinámico sobre la malla del operador (conserva sombras proyectadas y de contacto).
- Nuevas pruebas de estabilidad a 120 Hz y de invariancia de malla bajo movimiento/rotación de la raíz. Verificación visual 3D en Safari iOS pendiente.

### V22 — Apoyo de pies y respuesta corporal
- Modelo regenerado con 12 huesos y pesos de tobillo: botas articuladas sin deformar el calzado.
- Planificador de pasos en espacio mundo, bloqueo de pie de apoyo, anticipación del siguiente contacto, elevación del pie durante el paso, ajuste de altura a escalones, resolución IK de cadera/rodilla/tobillo, equilibrio de pelvis, giro y asentamiento al detenerse.
- Transferencia de peso por aceleración y frenado; sonido de pisadas en contacto real del modelo 3D (cadencia independiente en modo compatibilidad).
- Caída orientada al impacto, gravedad de enemigos derrotados en el aire y permanencia temporal de hasta 16 cuerpos. No es ragdoll; la caída es una animación procedural.
- Pruebas de pies a distintas velocidades, malla regenerada, giro, escalones, postura y caída. Pendiente validación visual y rendimiento en Safari iOS.

### V23 — Corrección focalizada de vibración
- Reproducción de animación y cámara con la malla GLTF real: V22 mostraba desplazamiento lateral de cabeza de aproximadamente 5 px y movimiento vertical del equipamiento de hasta 8.6 px en viewport de 390 px de alto, incluso a velocidad constante.
- 13º hueso de pelvis, pesos de cintura y jerarquía independientes del pecho/cabeza/mochila. La pelvis absorbe el contacto de pies sin trasladar la oscilación a la parte superior. El torso sólo cambia con velocidad, aceleración, maniobras o impactos; se evita doble FK/IK.
- Repetición automatizada de movimiento a 60 Hz con tiempos irregulares y 120 Hz: desplazamiento proyectado sostenido de cabeza y vértice real de mochila inferior a 0.45 px, contacto medio de pies inferior a 0.055 m. Pruebas de cadencia real del display y rayos con índice espacial.
- MSAA de contexto para bordes, microdetalle normal más suave, sombras estáticas cacheadas en Automático/Fluido y contactos dinámicos (sombras proyectadas por actores en Calidad). Se evita subir resolución mientras camina.
- Entradas de módulo y modelo versionadas para evitar mezcla con caché anterior; versión visible en ajustes. Validación 3D real en Safari iOS sigue pendiente.

### V24 — tactical mobile interface
- Original 2× raster pictograms for aim, fire, blade, rifle, shield, jump, dash, heal, interact, reload and pause. Thumb controls use translucent circles with a clear central aim region, contextual actions and distinct weapon switching.
- Safe-area-aware status, compass, mission, loadout and resource islands. Both actual equipped weapons represented; the active weapon and magazine count reflect live game state.
- Cached tactical atlas from world geometry with roads, trails, roofs, vegetation, live directional player marker, nearby enemies, loot and extraction indicators. Full map shares the same raster.
- V23 motion code retained. Desktop/fallback browser verified entry, weapon switch and map opening. Real iOS/WebGL/multitouch visual QA remains pending.

### V25 — usable defense
- Blade-only tap-to-toggle frontal block with energy drain and confirmed impact feedback. No held pointer required. Attack, jump, dash, swap, pause, and low energy release the stance.
- Shield replaces rifle aim in the same thumb slot; active label and status indicator explain the mode. Real blocked hits show sparks, turquoise flash and damage reduction; back hits remain unprotected.
- Automated state, hit-direction, parry, movement and cancellation checks added.

### V26 — configurable HUD + environmental materials
- Paused live-layout editor with drag interactions, per-control scale/opacity, reset one/all, explicit save/cancel, normalization to safe screen area and local persistence. Aim and block share one slot since mutually exclusive. Custom joystick becomes a fixed touch target.
- Four original generated 512px diffuse material tiles for asphalt, soil, aged plaster and gravel (mirrored wrapping and mipmaps); recycled normal/roughness maps to control loading cost.
- Ten masonry debris groups, gravel patches, utility pipes and overhead cable meshes, static instancing, ambient/sun/fog tuning. Main routes and collision geometry preserved.
- 23 automated checks including layout normalization and geometry validation; physical iPhone touch and WebGL visual performance remain pending.

### V30 — sword contact and physical signage
- Reject world signs without a real wall supporting the board; retain context interaction and map markers.
- Hand-driven sword motion with alternating strikes, actual blade trail, bounded hit sweep and skinned-target cut marks. No duplicated hits during one slash.

### V31 — weight, directional impact and loading
- Directional bullet, blade, armor and block reactions: torso and head respond to impact direction, weapon dips and heavy blade attacks interrupt an enemy's action. Player controls remain responsive.
- Preserve a bounded portion of velocity and impulse during the corpse collapse; nearby-wall clearance chooses an alternative fall direction when possible. Procedural rather than full ragdoll; retains gravity and 16-body budget.
- Asset requests for the model, props and material maps start concurrently rather than in three serial stages. No extra download bytes from this change.
- Automated regression tests: 28 suites, including actual skinned rig and sword/cut tests; phone WebGL performance remains unmeasured.

### Next asset pipeline (player recommendations)
- [Poly Haven](https://polyhaven.com/): source individually licensed CC0 materials / environment assets for concrete, weathered plaster, rubble, soil, and industrial interiors. Select small mobile texture derivatives, preserve provenance in the asset credits; only add HDRI after measuring the cost of environment prefiltering. A distinct original visual direction is retained.
- [glTF Transform](https://gltf-transform.dev/): inspect representative GLB files, deduplicate/prune/quantize only after a before/after rig and material comparison. Evaluate meshopt or Draco with decoder shipped locally, KTX2/Basis textures with Safari/WebGL2 fallback. Avoid adding startup decompression overhead without profiling. Tool not installed in the present build environment; no unverified compression claims.
- Current dist ~5.2 MiB on disk, character GLB ~962 KiB. Prioritize memory and draw calls, not just transfer size. Record download size, texture memory estimate, triangle counts, load-to-play time and sustained frame timings on an actual iPhone before increasing asset quality.

### V32 — art direction and self-hosting
- Original procedural equirectangular sky with color-matched horizon fog, softer sky/ground lighting, warmer direct light. Optional low-resolution environment reflections in Quality mode only.
- World-space non-repeating broad-scale weathering, subtle foundation dampness and roughness variation, shared shader for existing terrain and building materials; existing ORM maps supply ambient occlusion where matched.
- No external asset service or additional texture downloads; Poly Haven candidate asset metadata found, but API request timed out in the current environment. glTF Transform remains unavailable. No claim of importing those assets or using photographic HDRI.
- Mac mini deployment: self-contained static build, local HTTP smoke test, documented private Cloudflare tunnel routing. The iPhone still renders 3D and saves to browser-local storage; cross-origin import/export and server accounts remain planned.

### V33 — frontier landmarks
- Expanded the existing continuous frontier with two original, explorable destinations: an industrial pump station in the eastern valley and a radio outpost in the northwest. Added open access routes, distinct tank/tower silhouettes, walkable maintenance deck, real doors, cover, radio/electrical equipment and an integrated service yard.
- Two additional enemies and four accessible loot locations in regular incursions, including one on the 1.8 m deck. No additional gates or enclosing walls. Existing free exploration rules, saves, contracts and extraction locations preserved.
- Deterministic foliage exclusion inside authored landmarks; minimap silhouettes and region labels use actual locations. Original shared mesh geometry is 3,714 triangles across four prop types; no new remote asset downloads.
- All 30 automated suites passed, including new routes, geometry bounds, doors/loot, vegetation clearance and traversal of the deck stairs. Physical iPhone 3D visual and frame rate QA is still pending.

### V34 — continuous character and weapons
- Original Blender lofted, voxel-welded and decimated field operative: continuous jacket, trousers, hood, gloves and boots in one connected 6,327-vertex surface. Separate wearable vest, straps, backpack and goggles remain appropriate. Smooth skinning to the existing 13-joint rig; material-grouped geometry and authored weave textures.
- Rebuilt rifle and katana, including solid tapered blade, receiver and attached weapon details. Retained existing grip geometry, animated strike paths and effects.
- Shared character and weapons GLB reduced from 984,496 to 480,744 bytes. Verified offline Blender silhouette and automated glTF loading, rig deformation, movement, sword contact, damage and combat checks. Still stylized, not photorealistic; physical iPhone performance and feel need device QA.

### V35 — mobile visual benchmark: Avenida del Canal
- Integrated the actual CC0 Grab3D rigged Female Soldier asset (AI-assisted upstream, with provider license). Retargeted to the existing 13 joint motion rig instead of changing combat; reduced 300,000 original rigged triangles to 16,500, using 1024/768/512 textures. 1.22 MB GLB, shared across actors; player always detailed, enemy distance LOD switches to the previous model at 14 m and back at 11 m, preserving skeleton and cut anchors.
- Imported tevy CC0 original generic carbine, LOD1 12,614 triangles, for player. Offline decoded meshopt and Basis textures using the upstream decoders, repacked to ordinary GLB with JPEG texture maps (516 KB); no new runtime decoder. Original weapon on enemies and original katana kept to preserve combat timing.
- Poly Haven / Charlotte Baglioni CC0 concrete pavement converted to small 768px diffuse, normal and ORM maps. Added recessed shutters, facade frames, plinth, curb and drainage details; no new collision obstruction. Improved scene exposure and daylight balance.
- Camera distance 3.45 -> 2.62 m, wider shoulder offset, 53 degree default vertical FOV, near-wall correction retained. Idle actor gradually faces camera heading when necessary. Compact default HUD, saved custom placements retained.
- 32 automated checks include actual GLTFLoader for both new models, texture headers, rig deformation, cut anchors, LOD, traversal and framing. Offline Blender renders verified the detailed operative from front/back. Managed browser preview entered the exploration area but only supported the 2D fallback, so actual WebGL visual QA and iPhone FPS remain unverified.

### V36 — connected refuge and male field operator
- Replaced female mesh with the Grab3D CC0 male soldier (13,390 triangles, mobile PBR maps), adapted to the existing skeleton.
- Shorter swing arc, lower foot lift, adjusted stance duty and stride reach.
- Shared continuous district and refuge, physically traversable gate; raid begins on exit and banks on return. Storage and construction accessible in the world; practice still optional at initial entry.
- Enlarged map southward, retained existing saves and all six upgrade plots. Tested gate navigation in both directions with all six modules built.

### V37 — permanent operations camp
- Physical command terminal, equipment bench and storage station in the existing shared refuge. Each opens its relevant system only when the operator approaches.
- Original mobile-batched canopy, furniture, case, radio and screen meshes; curved cloth and authored fabric/rubber materials. Reused licensed environment assets, added edge vegetation, directional daylight and removed the polished courtyard look.
- Safe-zone HUD hides weapons and combat reticle. Minimap marks OPS, EQ and DEP.
- New automated navigation and asset-budget tests verify all three stations with all six construction plots built; no save migration required.

### V45 — Combate acrobático y extracción

Riftblade es un RPG de acción en tercera persona para iPhone en horizontal. El jugador sale del refugio, elige rutas en la frontera abierta, combina carabina y katana en movimiento, recupera recursos y vuelve vivo para mejorar el personaje y su base. La exploración libre permite practicar sin apostar el equipo.

- El botón de impulso permite rodar en la dirección del joystick, deslizarse al apuntar y lanzarse en el aire. La cámara conserva el horizonte. Se mantienen el doble salto y el cambio de arma.
- La carrera por pared conserva el avance paralelo a la fachada. Un rebote permite otro impulso aéreo. El contrato Filo del cielo recompensa tres impactos aéreos confirmados únicamente tras una extracción exitosa.
- Validación en iPhone pendiente. Probar el control con dos pulgares y comparar la legibilidad del giro, la transición a disparo y el apoyo al aterrizar.

#### Próximas prioridades

1. Conectar las terrazas y los interiores con rutas acrobáticas que también tengan un acceso a pie. Probar ida y vuelta hasta el refugio.
2. Afinar los encadenamientos de katana y carabina, los tiempos de reacción enemigos y las señales de impacto en pantalla pequeña.
3. Usar materiales extraídos para nuevas mejoras visibles del refugio y contratos por región. Verificar que se conserven las partidas.
4. Medir tiempos de cuadro, temperatura y respuesta táctil en hardware real antes de ampliar el mapa o sumar cooperativo.

## V46 · Enlace del Canal
- Dos accesos por escalera, pasarela interrumpida y ruta dorada en el mapa. El contrato requiere extraer ambos relés.
- Corte descendente durante la caída, cambio rápido de arma en el aire y descenso continuo de escalones.
- Cámara al hombro más próxima al apuntar. Recarga de la carabina con cargador móvil y mano de apoyo sincronizada.
- Pendiente de validar en iPhone físico el encuadre cerca de paredes y la facilidad del salto con dos pulgares.

## V47 · Movimiento y combate
- Salto contextual frente a obstáculos bajos con salida despejada. El impulso aéreo termina al tocar el piso.
- Apoyo anticipado al caer, rodillas alternadas en pared y amortiguación del torso en escalones.
- Continuidad del agarre entre cortes encadenados e interpolación de las fases de ataque, impulso, salto de pared y recarga.
- Pruebas de cruce de barrera en 42 aproximaciones y de continuidad de la pose. Pendiente de evaluación táctil en iPhone.

## V48 · Agacharse
- Botón táctil reubicable junto a esquiva, con indicador ámbar. Tecla Z en escritorio.
- Postura baja con marcha lenta, cámara, arma, visibilidad y detección de impactos ajustadas a la altura.
- Salto y esquiva liberan la postura si hay espacio. Comprobaciones del esqueleto, cobertura y techo bajo.

## V49 · Disparo desde cobertura
- Un toque alterna la mira. Al estar agachado, mantener la mira durante 220 ms permite asomarse. Soltar restaura la postura y el modo de apuntado previo.
- Deslizar de mira a disparo conserva la dirección y respeta la posición personalizada de los controles. El gatillo se libera al salir del botón.
- La retícula indica obstáculos en los primeros 2,4 m de la trayectoria central del cañón. La dispersión de cada proyectil sigue siendo independiente.
- Falta evaluar el gesto con dos pulgares en un iPhone físico.

## V50 · Búsqueda y cobertura enemiga
- El rival pierde la línea de visión al ocultarse el jugador. Busca desde el último contacto, con una pausa y un intento de flanqueo antes de regresar a patrulla.
- Los tiradores cercanos priorizan lados diferentes cuando el camino está libre. Los impactos fuera del campo visual orientan la búsqueda según la dirección recibida.
- La postura agachada del rival baja la vista y la zona de impacto. Al volver a tener contacto hay un tiempo de reacción y de preparación del tiro.
- Pruebas con pared fina, rutas ocultas opuestas, cobertura baja y dos tiradores. Queda evaluar en iPhone el ritmo de los encuentros en espacios abiertos.

## V51 · Paso de ceniza
- Pastizales marcados en verde, con ocultamiento agachado en el bosque y el valle. A menos de 2,25 m el enemigo puede distinguir al personaje. Atacar lo expone temporalmente.
- Pasos, aterrizajes fuertes, esquivas y armas generan distintas distancias de escucha. Los guardias investigan una zona aproximada. El radar muestra su orientación.
- El contrato requiere extraer el parte del bosque sin contacto visual confirmado. Generar sospechas no invalida el objetivo.
- Prueba reproducible de la ruta desde la entrada oeste hasta la extracción. La prueba usa patrullas deterministas. Falta validar encuadre y rendimiento en iPhone.

## V52 · Carrera, giro y aterrizaje
- Límite progresivo de extensión de rodilla y recuperación del pie al invertir el movimiento. Menor oscilación del pecho y de la carabina.
- Corrección gradual de pequeñas desviaciones del joystick junto a los ejes. Las diagonales mantienen su amplitud.
- Agacharse e incorporarse conservan la velocidad de la transición. Al aterrizar en movimiento se conserva el pie adelantado.
- En la secuencia de prueba del modelo a 120 Hz el máximo de velocidad de rodilla relativo al cuerpo pasó de 10,993 a 7,392 m/s. Falta validación táctil en iPhone físico.

## V53 · Proporciones del operador
- Reajuste del soldado CC0 de Grab3D sobre la malla optimizada de V52. Conservar la versión anterior como entrada para art/refit_operator.py.
- Articulaciones de hombros a 46,4 cm entre sí, cadera a 1,02 m en reposo de referencia y punteras orientadas hacia el avance. Se mantienen la altura total, los materiales y el número de triángulos.
- El esqueleto de alta resolución usa las matrices de enlace del modelo. La malla simplificada de distancia conserva su geometría original.
- Comparativa ortográfica en operador-v53.jpg. Pruebas de postura y orientación de las botas con el modelo cargado, en reposo y al apuntar.

## V54 · Postura y agarre
- Culata apoyada en el hombro derecho al apuntar. El cañón compensa la inclinación del torso al agacharse. Posición baja al correr y apoyo de la mano izquierda en el guardamanos.
- Guantes cerrados con art/fit_gloves.py sobre el GLB de V53. Katana en la mano derecha y guardia diagonal con ambas manos.
- Comparativa ortográfica en armas-v54.jpg. Pruebas de alineación en seis poses y de alcance de brazos durante desplazamientos y acrobacias.

## V55 · Mando Bluetooth
- Lectura del mando por Gamepad API, zona muerta circular, sensibilidad progresiva de cámara, disparo y mira sostenidos. La cruceta permite pausar sin usar el botón de sistema.
- Pruebas simuladas de botones, gatillos, pausa y reconexión. Pendiente verificar la asignación física del Nimbus en Safari.


## V56 · HUD de mando en Mac
- HUD según el dispositivo en uso, armamento a la derecha, disponibilidad de R1 y acceso contextual con L1.

## V57 · Cámara y combate con mouse en Mac
- Captura opcional del cursor al hacer clic en el escenario; ese clic no dispara. Cámara con movimiento relativo sin mantener un botón, sin duplicar deltas entre eventos de puntero y mouse.
- Clic izquierdo ataca; clic derecho sostenido apunta o bloquea según el arma. Se libera al soltar el botón, cambiar de arma, pausar o abrir el mapa. Se mantienen Q y C como alternativas.
- Esc libera el mouse y pausa sin reanudar por repetición de tecla. Tab abre y cierra el mapa; las interacciones muestran F en equipos con puntero preciso. Guía de teclado en menú y ajustes.
- Alternativa por arrastre si falta Pointer Lock o el navegador lo rechaza. Pruebas de botones simultáneos, solicitudes tardías, pérdida de captura y separación de entrada táctil.
- Revisión visual WebGL en esta Mac pendiente: el entorno de ejecución impide iniciar el servidor y el acceso al navegador no está disponible. Próximo paso: comprobar encuadre, sensibilidad y combate en una partida local antes de ajustar la presentación y los materiales.


## V58 · Nimbus y postura de personaje/enemigos
- Corrección de cruceta estándar: ↓ pausa y → mapa, de acuerdo con las indicaciones existentes. Calibración por acción para asignaciones no estándar, incluyendo L1 que llega como un botón de pausa y reportes duplicados de un mismo botón físico. La asignación se guarda en ajustes; el panel muestra el último reporte recibido.
- Separación entre captura de botones para calibración y acciones de partida. Un gatillo sostenido no dispara al salir de ajustes. Mensajes distinguen pausa del mando, pérdida de foco y segundo plano. Pendiente confirmar el reporte real del Nimbus del usuario.
- Parámetros explícitos de postura, alcance de zancada, cadencia, elevación del pie e inclinación. Cadera posterior, rodillas menos plegadas, cabeza compensada y arma baja que contrarresta la inclinación del tronco. Aplicación compartida a operador y enemigos.
- Límites de flexión por longitud real de codo y rodilla; agarres de carabina conservados. El rig actual no tiene muñecas/dedos independientes; no se declara resuelto su control ni el seguimiento con retardos articulares.
- Nuevas pruebas de calibración y repetición del modelo cargado a 30/60/120 Hz: jugador/enemigo, carabina/katana, agachado, marcha, giro, apoyo e incorporación. Comparativa offline de geometría en art/reviews/crouch-v58.png.
- Referencias de biomecánica en art/LOCOMOTION.md y evaluación de los recursos aportados por el usuario en art/RECURSOS.md. Mesh2Motion se prioriza para una futura migración de rig; no se ha instalado ni incorporado su biblioteca. El rediseño completo de mallas, manos y armas sigue pendiente de esa evaluación visual.


## V59 · Rediseño ORIÓN y relevo entre modelos

### Implementado
- Roadmap activo al principio de este archivo, guía CONTINUAR.md y decisión explícita de mantener el navegador. La revisión del motor queda registrada y no obliga a rehacer el proyecto.
- Paletas por zonas corporales para operador, patrulla, explorador, élite y guardián; tejido petróleo/grafito del operador, arena/óxido de patrulla, diferencias en protección y visor. Se conserva la base anatómica Grab3D con sus pesos; es un rediseño de vestuario y equipo sobre esa malla, no una retopología nueva ni una migración de rig.
- Máscara/visor, peto, insignia original, mochila, hombreras por rol y funda de hoja. Equipo rígido ponderado a las articulaciones existentes, agrupado en tres materiales compartidos por rol.
- Katana original nueva con hoja curva de sección romboidal, bisel, guarda, mango y envoltura; 340 triángulos y cuatro materiales. Se conserva el punto (.055, .016, .97) que usan combate y estela.
- Carabina tevy conservada con un kit original de protección lateral, marcas y montura: 96 triángulos adicionales en dos materiales; mantiene culata, agarres, cargador y dirección del cañón.
- Integración real en buildOperator y render. La geometría de cuerpo conserva buffers originales de posición, normales, UV y pesos; los colores se comparten por rol. Los materiales de cuerpo conservan normal/roughness/AO cuando estaban presentes. El mapa de camuflaje de color anterior se sustituye por paneles de color del nuevo diseño; los archivos fuente no se modifican.
- Derivados GLB en art/exports para las cinco variantes, hoja y kit de carabina; fuente reproducible sin instalar Blender. No se sirven copias adicionales de estos GLB desde dist. Los exports llevan geometría, skin y paletas; las imágenes PBR siguen en los GLB originales del juego.

### Evidencia y límites
- 82 pruebas pasan con Node 24. Se comprueban límites de coste, compartición, ponderación a 13 huesos, integridad del modelo fuente, paletas por rol, correspondencia GLB/runtime y continuidad de animación/combate de la suite existente.
- Equipo adicional: operador 340, patrulla 264, explorador 236, élite 364 y guardián 432 triángulos. Tres lotes por variante. No son mediciones de FPS.
- Comparativas offline: art/reviews/redesign-v59.png y art/reviews/roles-v59.png. Baseline geométrica V58 preservada en art/reviews/baseline-v58.json.gz. Estas imágenes no contienen texturas ni la iluminación WebGL del juego.
- No se afirma confirmación visual de WebGL, funcionamiento físico de L1, rendimiento móvil ni nuevas muñecas/dedos. No se modificaron físicas o hitboxes para simular que esta entrega los arreglara.

### Archivos principales y reproducción
- dist/extraction/field-design.js: fuentes de paletas, equipo y armas.
- dist/extraction/operator.js y render.js: integración y cache de materiales/geometrías.
- art/export_field_design.mjs: genera art/exports/*.glb.
- art/pose_review.mjs y render_pose_review.py: revisiones offline; ver art/DESIGN.md.
- tests/field-design.test.mjs: validación nueva.

Siguiente acción: abrir V59, calibrar L1 en el Nimbus del usuario y revisar silueta/visores/colores en una incursión WebGL. Ajustar cualquier interpenetración visible. Después tomar un caso reproducible de contacto/física o preparar una muestra de rig con muñecas, según la prioridad del usuario; no volver a generar todos los assets para continuar.


## V60 · Reparación visual y de pasos; recursos gratuitos

Feedback del usuario: gráficos raros, máscara tipo Minecraft, personajes 3D de baja calidad y pasos molestos; movimiento mejorado y debe conservarse. Se retiran las piezas primitivas de V59. No seguir sumando cajas y colores planos como sustituto de un recurso bien acabado.

- Restaurados mapa de color, normales y roughness del modelo Grab3D autorizado. Eliminados la recoloración plana por vértice y el equipo superpuesto: máscara/visor, peto, hombreras, mochila/funda y montura cúbica de la carabina. Fuente V59 archivada en archive/v59/field-design.js; exports V59 conservados como históricos.
- Se mantienen tintes ligeros por rol, anatomía, rig de 13 articulaciones, katana y mejoras de movimiento. No se declara un personaje nuevo ni un rig de manos nuevo.
- En Automático, el cuerpo detallado se conserva hasta 22 m y vuelve a activarse por debajo de 18 m; Calidad usa 30/25 m. Fluido y Ahorro conservan distancias más cortas. Falta medir el coste real por dispositivo.
- Sonido separado de los contactos de reajuste al girar/pararse/agacharse. Filtro de apoyo, distancia, teletransporte y pausa; intervalo mínimo de 200 ms y hasta dos voces. Nivel base de paso 0,19 → 0,08, modulado por velocidad y agachado.
- La muestra existente se recortó de 510 ms a 180 ms, quitando 105 ms iniciales de silencio, filtrando y aplicando fundidos. Pico máximo 0,38. No se presenta como una nueva grabación real.
- Búsqueda específica y licencias en art/FREE-ASSETS.md. Kenney Impact Sounds es el siguiente banco de pasos; modelo táctico CC BY de RedVeil y otros candidatos requieren revisión real del archivo. La descarga local falla por DNS en esta sesión: no se incorporaron nuevos modelos ni muestras de esos sitios.
- Importador listo para el ZIP oficial: art/import_kenney_steps.py. Comprueba CC0, selecciona pasos de concreto y conserva originales/licencia; falta ejecutar con el paquete real. El runtime admite un banco WAV local mediante audio/footsteps.json.
- Exports V60 preservan imágenes PBR embebidas. La revisión CPU ahora puede mostrar texturas difusas y normales geométricas; omite el sombreado PBR y sus normal maps. Evidencia: art/reviews/repair-v60.png; baseline V59 en art/reviews/baseline-v59-graphics.json.gz.
- 88 pruebas pasan: seis nuevas cubren silencio quieto, cadencia, postura, ráfagas, muestras y límites de voces. Las pruebas de diseño verifican restauración de mapas y ausencia de los overlays rechazados. WebGL y Nimbus físico continúan pendientes de validación en partida.

Siguiente acción: conseguir el ZIP de Kenney y un personaje táctico candidato desde su fuente oficial, conservar licencia y atribución, revisar la malla con sus texturas antes de adaptar. Integrar una muestra completa con pruebas de agarre/agachado; no volver a presentar una lista de enlaces como si fuera una mejora ya instalada.


## V61 · Assets CC0 integrados, primera revisión WebGL y correcciones

Dirección confirmada por el usuario: mezcla de GunZ (hoja, acrobacia), MU (rareza, auras, ruinas góticas) y DMZ (incursión, botín, extracción).

- Primera revisión en WebGL real: Chrome sin ventana en esta Mac, viewport 1280 × 720. Destapó enemigos lejanos blancos (regresión de V60: tinte casi blanco sobre materiales sin mapa), la ayuda del mouse sobre la munición y colinas lisas. Corregidos.
- LOD lejano nuevo: field-operator-low.glb, 2.936 triángulos, mismas UV, pesos y material que el operador.
- armory.glb y field-props.glb: Poly Haven CC0. Reproducción: art/fetch_polyhaven.py y art/build_v61_models.mjs. Las hojas conservan agarre en el origen y punta en z=.97.
- Aspecto de la hoja según equipo (bladeId): común, Ceniza (brasa) y Umbral (estoque violeta). El guardián lleva estoque y escudo a la espalda.
- Botín: caja militar, estuche de arma o munición, con haz por rareza.
- Sonidos: art/build_v61_audio.py. Pasos grabados sobre concreto; Kenney sigue sin descargarse (el sitio responde 403).
- lineClear calcula la intersección exacta. El muestreo anterior dejaba pasar el 40 % de los cortes con paredes de 20 cm.
- Una salida sin botín, bajas ni contrato no da XP ni cuenta como extracción; devuelve el equipo.
- servidor.py: cola de 128 conexiones; con 5 se perdían módulos y la carga quedaba detenida.
- Todos los módulos propios usan ?v=61: cambiar la versión en bloque evita instancias duplicadas.

Pendiente: Nimbus físico, Safari/iPhone, escucha del balance de audio por una persona y un personaje con muñecas/dedos.


## V62 · Progresión MU y extracción DMZ

- upgrades.js: niveles +1 a +7 por arma en save.plus, sin fallo aleatorio; +6 % de daño por nivel; taller NV 1 desde +4 y NV 2 desde +6. save.fielded evita que recargar durante una incursión borre el nivel de un arma ya comprometida.
- holdout.js: 12 s de permanencia con retroceso al salir, una sola escuadra de hasta 3 por incursión, alerta a lo sumo a 3 patrullas dentro de 26 m. Llamada silenciosa en Paso de ceniza sin detección. Recompensa: 50 XP y materiales.
- Madera: textura weathered_brown_planks (Poly Haven, CC0; Dimitrios Savva y Rico Cilliers) en city/PH_Planks_*.jpg.
- Ciclo completo verificado en Chrome/WebGL con teclado simulado y vida elevada: mejora, llamada, espera y cobro. La dificultad con vida normal necesita una partida humana.


## V63 · Combate GunZ
- combo.js: estado puro de cadena, rangos y estilo. world.js: hitConfirmed() habilita dash/jump/guard durante la fase activa solo si el corte conectó; dashCancel es un paso de 0,22 s y 12 de energía.

## V64 · Colisión, armas y vestuario
- Atascos: al caer junto a un borde el cuerpo quedaba unos centímetros dentro del sólido y move() rechazaba todo paso. Ahora permite salir o deslizarse, nunca profundizar ni entrar en otro sólido, y empuja con suavidad hacia afuera. Recorridos aleatorios: 383 puntos de atasco en 10.892 antes; 0 en 7.203 después. Ranura entre escalera y muro de la estación cerrada.
- "Vibración" al correr: no era temblor de cuadros (sin contenido por encima de 7,5 Hz a 60 ni a 120 Hz simulados) sino un rebote rígido de 32 mm a 3,7 Hz. Amplitud reducida a la mitad en footwork.js.
- weapons.glb: subfusil (OpenGameArt, CC0), pistola y carabina liviana (tevy.dev, CC0). Agarres en holds de field-design.js.
- uniform-regular.jpg y uniform-irregular.jpg: horneados desde el atlas del operador con máscaras en espacio del cuerpo (art/bake_uniforms.py). Facción ficticia, telas lisas, sin insignias ni símbolos.
- Fogonazo: sprite en la boca real del arma.

## V65 · Ritmo de cuadros en pantallas de 120 Hz
- Causa probable de la "vibración": framePacer mezclaba 1 y 2 refrescos por imagen cuando un cuadro pesado se pasaba de tiempo (35 % de cambios de ritmo en la simulación del bosque). Ahora dibuja cada k refrescos con k estable y usa 120 Hz si alcanza (2 % en la misma simulación).
- El cambio de resolución dinámica borraba el lienzo después de dibujar; ahora se aplica antes.
- Medido con reloj simulado; falta confirmación en la pantalla ProMotion del usuario.

## V66 · Causa real de la vibración: huesos un cuadro atrasados

- Diagnóstico con una grabación del usuario: el cuerpo entero saltaba unos 6 px y volvía, en 23 de 110 cuadros, mientras el fondo avanzaba bien. El ajuste de ritmo de la V65 no era la causa.
- Three.js actualiza cada esqueleto una vez por número de cuadro y avanza ese número a mitad del dibujo. Tras una pasada de sombras con cuerpos (solo modo Calidad, `dynamicShadow`), la imagen siguiente reutilizaba la pose anterior con la cámara nueva.
- `render.js` avanza `renderer.info.render.frame` antes de dibujar. No quitar sin revisar la versión de three.js.
- Medido en Calidad a 120 Hz simulados: V65, 19–24 de 96 cuadros atrasados hasta 59 mm; V66, 0 de 96 y ningún salto del casco en píxeles.
- Pendiente: confirmación del usuario en su pantalla.

## V67 · Sombra del cuerpo sincronizada

- El usuario confirmó que la V66 mejoró el cuerpo; el mismo efecto quedaba en la sombra.
- En Calidad la sombra se redibujaba a 30 Hz y el cuerpo hasta a 120. Ahora se redibuja con cada imagen; se eliminó `shadowHz`. Los otros modos no cambian.
- Medido a 120 Hz simulados: V66, 66 de 88 imágenes con sombra atrasada hasta 178 mm; V67, 0 de 88 y ningún píxel distinto a la sombra exacta.
- Costo en M4 Pro a escala 1,8: entre 0,1 y 2,2 ms más por cuadro (mediana, según zona).
- Pendiente: confirmación del usuario en su pantalla.

## V68 · Misiones, campamentos, accesorios y vestuario

- Historia del usuario: los invasores ocuparon nuestra tierra; el jugador es un ex agente de fuerzas especiales. Facción ficticia, sin símbolos ni insignias.
- El usuario descartó capturar territorio mientras el mapa sea chico: en su lugar aparecen misiones durante la incursión (`missions.js`: caza, suministros, señal, asalto) y llegan patrullas nuevas si quedan menos de 15 enemigos.
- `camps.js` / `camp-assets.js`: cinco campamentos (fogón, vivac, control, instrucción, mando), tres ocupados por incursión. Rutinas en `enemies.js`: sentados, dormidos, de guardia o entrenando; cada una cambia vista y oído, y vuelven a su puesto tras una falsa alarma.
- Golpe sorpresa: ×2,6 con hoja y ×1,8 con arma de fuego contra quien no está alerta.
- `mods.js`: silenciador, mira 3×, cargador y empuñadura. Se usan al encontrarlos y son permanentes al extraer; también se fabrican. Se ven en el arma.
- `grenades.js`: rebotes reales, la cobertura protege; G / ← en mando / botón táctil.
- `outfits.js`: torso, piernas y cabeza a elección. Texturas en `art/bake_outfits.py`.
- Costo medido en Calidad (M4 Pro, escala 1,8): cerca de 1 ms más por cuadro que la V67.
- Próximo paso propuesto: agrandar el mapa, con zonas nuevas y más dificultad a mayor distancia.
- Pendiente: dificultad con vida normal, audio de oído, mando físico y iPhone.
- Rendijas entre las escaleras del canal y las paredes cerradas: 0 atascos en 20.495 recorridos.

## V69 · Menús con mando y acceso al refugio

- El menú inicial no permitía entrar al refugio (`explore` quedaba siempre oculto): ahora muestra "Equipo y ropa" y "Recorrer refugio".
- `pad-menu.js`: todos los menús se manejan con mando (cruceta o palanca, A elige, ←/→ cambia opciones, L1/R1 pestañas, B vuelve). Antes `pollPad` ignoraba el mando con un menú abierto.
- Con un menú abierto, ↓ mueve el foco; para volver al juego se usa B o Continuar.
- Probado con un mando simulado de perfil estándar: vestuario, construir, trasladar, pestañas y pausa. Falta el Nimbus físico.

## V70 · Personaje principal modular y andar nuevo

- Referencias del usuario: táctico casual (pañuelo o pasamontañas, manga larga lisa, chaleco camuflado, jean, rodilleras, zapatillas de trekking).
- `agent.js` + `agent/agent.glb`: jugador nuevo con prendas separadas sobre un esqueleto de 17 huesos (los 13 de antes más muñecas y puntas de pie). Los enemigos siguen con `field-operator`. Si el archivo no carga, se usa el operador anterior.
- `outfits.js`: diez opciones (torso, piernas, chaleco, accesorios, cabeza, rostro, calzado y tres colores). Los aspectos guardados se convierten.
- Equipo y ropa muestra al personaje de cuerpo entero mientras se elige.
- Andar: el talón se despega antes que la punta, los dedos se flexionan, tobillo más contenido y rodillas menos dobladas. Solo para el jugador (`state.natural`).
- Manos: puño en la empuñadura, palma bajo el guardamanos, torsión repartida en el antebrazo.
- Medido: palmas a menos de 3 cm del arma a 60 y 120 Hz; torsión lateral del pie 0,02 rad y hundimiento 6 mm corriendo. Costo por cuadro similar a la V69.
- Fuente y proceso: `art/agent/`. Los originales de MakeHuman no están copiados en el proyecto.
- Pendiente: confirmación del usuario en su pantalla, Nimbus físico, iPhone. Casco, cinturón y rodilleras comparten una tela simple.
- Próximo: mapa de 256 × 256 m o más, con zonas y edificios mejores.

## V71 · Biomecánica, manos y disparo por arma

- El usuario vio las manos «como un pollo» y señaló la locomoción como el punto más débil.
- `stride.js` + `gait-data.js`: el jugador anda con curvas de cadera, rodilla y pie medidas en personas (carrera a 2,5, 3,5 y 4,5 m/s; caminata a tres ritmos). Por encima de 4,5 m/s se extrapola. Los enemigos conservan `footwork.js`.
- Error respecto de las curvas medidas (muslo / rodilla, RMS): caminar 14° / 26° → 4° / 12°; correr 17° / 20° → 5° / 10°.
- Pies casi en una línea al correr (antes 26 cm de separación); el cuerpo sube a mitad del apoyo al caminar y en el vuelo al correr; la pelvis gira y se inclina.
- Transiciones bruscas: ninguna articulación supera 12,6° por cuadro a 120 Hz en 40 s de cambios al azar.
- Codos bajo el arma, muñeca limitada, katana relajada al costado, guardia a dos manos y contrabalanceo al correr.
- `gunfeel.js`: retroceso con resorte propio para carabina, subfusil y pistolas alternadas; la mira sube y vuelve sola; casquillos, humo y grabaciones reales por arma.
- Pendiente: confirmación del usuario, audio de oído, patinaje al invertir de golpe (velocidad arcade).
- `expanse.js` y `buildings.js`: mapa grande escrito, todavía sin conectar.

## V72 · Tácticas enemigas

- Pedido del usuario: que al vernos usen tácticas militares, se escondan, se tiren al suelo y disparen desde cobertura.
- `tactics.js`: puesto de tiro (cobertura baja por encima, alta por el costado), ráfagas de 2 a 4, recarga escondidos, cuerpo a tierra en campo abierto, flanqueo por uno de la escuadra, fuego de supresión, granadas con aviso y huida de las granadas del jugador.
- Solo usan la última posición vista. Las balas que pasan cerca los obligan a cubrirse. Los de katana avanzan en zigzag.
- Simulación en el mapa real (4 enemigos, jugador que no se defiende): acierto 100 % → 66 %; daño por segundo del grupo 10,6 → 11-12, sin contar granadas.
- Pendiente: dificultad con vida normal y jugador real; enemigos todavía con el andar anterior.

## V73 · Mapa grande

- Mundo de 264 × 280 m (antes 144 × 132, 3,9 veces la superficie). El centro anterior se conserva entero.
- `expanse.js` y `buildings.js`: Pueblo Viejo, Cuartel Norte, Puerto Seco, La Estancia, Barrio Este y Fuerte del Paso, unidos por rutas. Edificios con interiores, escaleras, ventanas y techos transitables.
- 56 enemigos fijos, 32 botines, 6 extracciones, 4 campamentos y 7 lugares de misión nuevos. 5 de 9 campamentos ocupados por incursión, que dura 14 minutos.
- Dificultad por zona, de nivel 2 (estancia, barrio) a 5 (fuerte, con comandante).
- Verificado: rutas a todos los puntos, cada piso con botín accesible a pie, 0 atascos en 17.868 recorridos al azar.
- Vegetación con versión simple a distancia; geometría exterior agrupada en bloques de 66 m.
- Pendiente: un jefe propio por zona, convoyes, rescate, tiradores en las torres, enemigos en pisos altos.

## V74 · Agachado

- Al inclinarse, el tronco pivotaba desde el piso y hundía la cadera; eso llevaba la rodilla a 7 cm del suelo al avanzar. Ahora esa altura se compensa y la rodilla queda a unos 34 cm.
- Al moverse agachado la cadera sube y el tronco se inclina más; quieto se mantiene la postura baja.
- `stride.js` limita el tobillo: cuando la tibia se inclina de más, el talón se levanta y el pie apoya en la punta.
- Solo cambia la animación del jugador; velocidad, colisión y altura de impacto son las mismas.

## V75 · Manos y brazos

- `agent.glb` suma 30 huesos: cinco dedos de tres falanges por mano (antes la mano era una sola pieza con forma fija).
- `hands.js` guarda las posturas y los agarres. `art/agent/fit_hands.mjs` los calcula: ubica la palma sobre la malla real de cada arma y cierra cada dedo hasta tocarla.
- El índice descansa al costado del arma y va al gatillo al apuntar. La empuñadura delantera tiene su propio agarre.
- El mango de la katana estaba 4 cm fuera de la palma; ahora queda dentro del puño y la segunda mano toma el mismo mango.
- Al correr con katana, codos flexionados junto al cuerpo y la mano libre se balancea por delante.
- Pendiente: los enemigos siguen con manos enguantadas de una pieza.

## V76 · Tiradores y jefes de zona

- `sentries.js`: 13 tiradores en torres, azoteas, ventanas y murallas, todos en pisos a los que se sube a pie. Ven hasta 38 m (menos si vas agachado; casi nada en el pasto alto).
- Antes de cada disparo crece un destello durante 1,35 s y la puntería se congela 0,38 s antes: cambiar de dirección o cubrirse lo esquiva. Bajo fuego se ocultan. No abandonan el puesto.
- `chiefs.js`: un jefe por zona. A media vida pide refuerzos una vez. Cada uno lleva un equipo que no se fabrica.
- Contrato nuevo "Descabezar la ocupación" (2 jefes), +80 XP por jefe al extraer y coronas en el mapa.
- Pendiente: balance con jugadores reales, convoyes, rescate.

## V77 · Marcha de los enemigos, rescate y jefes medidos

- `stride.js`: la zancada medida del jugador ahora también mueve a los enemigos, con las proporciones de su esqueleto en pantalla (`bodyOf`). A 3,6 m/s la rodilla llega a unos 110° (antes 81°; referencia 109°).
- Pie apoyado: la cadera baja unos milímetros al caminar para no arrastrarlo. Jugador caminando: p90 de 0,82 a 0,12 m/s; enemigo de patrulla: p95 0,11 m/s. En giros bruscos un pie cruza como mucho 12 cm la línea media (antes 38).
- Cinco pruebas de marcha tenían límites del planificador anterior (cadera rígida, `footwork.js`); se reescribieron con los valores de la zancada medida.
- `captive.js`: misión RESCATE. Un vecino retenido con tres guardias; al liberarlo sigue al operador hasta una extracción. Los enemigos no le disparan.
- `chiefs.js`: El Capataz se cubre con la hoja y embiste a 11 m/s con medio segundo de aviso. Los jefes ya no quedan aturdidos con cada impacto. Daños ajustados con un combate simulado (12 peleas por jefe, jugador sin cobertura): solo el Capitán de guarnición gana peleas (5 de 12).
- `world.js`: `pace` permite a un enemigo superar los 3,5 m/s comunes.
- Tirador 14, en la galería de Puerto Seco.
- Pendiente: balance con jugadores reales, manos articuladas de enemigos, convoyes, noche.

## V78 · Manos de los enemigos

- **Muñeca y dedos propios** (`gloves.js`): el cuerpo de los enemigos terminaba en un puño de una sola pieza. Se corta a la altura del puño de la manga y se reemplaza por la mano abierta del agente, engrosada como guante, con muñeca y quince huesos de dedos por lado. De lejos se mantiene el modelo liviano con su puño original.
- **Guante con textura propia** (`art/agent/gloves.py` → `agent/guante.webp`): tela, palma de cuero, protecciones en los nudillos, puntas reforzadas y correa de cierre. Sin insignias.
- **Agarres**: usan los mismos puntos ajustados del jugador, también en calma, sentados, agachados, cuerpo a tierra y con katana.
- **Recarga**: el fusil liviano enemigo venía en una sola malla; ahora el cargador se separa al cargar el modelo y sale de verdad. La mano lo toma en vez de quedar abierta al lado, y ese agarre también corrige la recarga del jugador.
- Si `agent.glb` no carga, los enemigos conservan sus manos anteriores.
- Pruebas: `tests/v78-enemy-hands.test.mjs`.

## V79 · Pelo y barba, agachado, acción única y más GunZ

- **Pelo y barba** (`art/agent/build_hair.py` → `agent/pelo.glb`): siete cortes, siete barbas y siete colores, con color de barba propio o igual al pelo. Rapado y barbas cortas son capas de pelo crecidas desde la piel. Si un sombrero o pañuelo tapa la elección, el vestuario lo avisa.
- **Marcha agachada** (`stride.js`): usaba zancada de carrera, con ambos pies empujando desde atrás y 40° de inclinación. Ahora es una caminata: cadera más baja, un pie siempre apoyado, apoyo por delante y tronco más erguido. La velocidad no cambia.
- **Un solo botón** (`action.js`): X, L1, F y R usan lo que hay cerca y, si no hay nada, recargan. Con el cargador vacío, la mochila llena o la extracción ya pedida, tiene prioridad recargar. El botón táctil cambia de ícono. Las asignaciones viejas se unifican.
- **Movimientos** (`moves.js`, `combat.js`): trepar de frente y subir al borde, colgarse con la hoja, corte ascendente desde el bloqueo, golpes que sostienen al enemigo en el aire, caída demoledora y cambio de arma que cancela un corte conectado. Suman al estilo. Jefes y guardián no se levantan.
- Pruebas: `tests/v79-moves-action.test.mjs`.

## V80 · Los esteros ocupados

- **Lugar**: la provincia es el Iberá, Corrientes. Referencias: fotos libres de Wikimedia Commons (solo miradas, ninguna está en el juego). Horizonte plano, lagunas con camalotes, juncal, pajonal, palmares de caranday, lapachos, tacurúes, casas con galería y el puente de hierro.
- **Relieve** (`relief.js`): el suelo dejó de ser plano. Un campo de profundidades por metro gobierna apoyo, navegación, cámara, disparos y malla dibujada (`terrain.js`). Vadear frena hasta un 55 %, hace ruido y, agachado, oculta. Los soldados no entran en agua de más de 62 cm.
- **Mapa** (`expanse.js`, `esteros.js`): de 264 × 280 a 504 × 280 m. Zonas nuevas: Colonia del Agua, Casco del Estero y Destacamento Fluvial, con jefe, equipo propio y extracción. Tres campamentos más; siete ocupados por incursión.
- **Guerra** (`war.js`, `war-assets.js`): once trincheras transitables, controles de ruta, nidos, barricadas, casas destruidas, vehículos quemados y cráteres. Todo lo sólido sirve de cobertura a ambos bandos.
- **Estatuas**: queda una en pie en las ruinas y otra en la fuente; las demás están derribadas o atadas a los camiones que las saquean.
- Pruebas: `tests/v80-esteros.test.mjs`. Una de ellas detectó que los restos sellaban el puente.
- Sigue (V81): alerta que escala, operación por etapas y botín que obliga a volver, para que la partida no se agote.


## V81 · Operación «Liberar el Iberá», alerta provincial y machete

- **Operación** (`campaign.js`): seis etapas que atraviesan varias incursiones. Cada objetivo pide quedarse 6 s junto a él y solo cuenta al extraer. Al recuperar el fuerte, la ocupación vuelve reforzada y empieza otro ciclo.
- **Alerta** (`pressure.js`): bajas ruidosas, explosiones, campamentos y sabotajes la suben de Calma a Asedio. Trae patrullas más seguidas y mejores y, desde Cacería, cazadores que conocen la posición. Esconderse la baja un escalón. A mayor riesgo, más paga al extraer.
- **Tiempo y botín**: la incursión pasa de 14 a 25 minutos; las cajas exteriores rotan entre incursiones.
- **Machete** (`machete.js`): reemplaza a la katana en modelo, nombres e ícono, con cinco variantes. Alcance, combos y agarre no cambian; `katana` queda como identificador interno para conservar las partidas.
- Corregido: los refuerzos podían aparecer dentro de una laguna.
- Pruebas: `tests/v81-campaign.test.mjs`.

## V82 · Mundo continuo y lugares que se liberan

- **Mundo** (`territory.js`): sin límite de tiempo. Bajas, cajas y campamentos se recuerdan y vuelven con el tiempo de juego, siempre fuera de la vista. La salida se guarda sola cada 6 s y al cerrar; se continúa en el mismo lugar.
- **Liberar**: jefe abatido, guarnición reducida y bandera izada en el mástil. Vuelven los vecinos (`neighbors.js`) y el puesto permite guardar, descansar, recibir aportes, reconstruir (5 niveles), truequear y viajar.
- **Sin final**: los lugares libres sufren ataques por oleadas con el jefe al frente. Si nadie los defiende deciden los vecinos, según su nivel. Liberar los nueve sube la ofensiva y dispara tres ataques seguidos. Una prueba simula 20 horas y verifica que nunca pasen 7 minutos sin algo que hacer.
- **Caer** deja la mochila y el equipo en el lugar; se pueden recuperar. Otra caída reemplaza a la anterior.
- **Corregido, grave**: el juego se congelaba al morir un enemigo, porque la caída buscaba articulaciones que su modelo no tiene. Hay prueba, y un error de dibujo ya no detiene el bucle.
- Descartado por decisión del usuario: leyendas.
- Pruebas: `tests/v82-world.test.mjs`. Sigue: habilidades por uso y oficios, zonas por nivel y sets, gente con misiones encadenadas, día y noche.

## V83 · Campamento austero, banderas y limpieza (28/12/2026)

Pedido del usuario: sacar lo que ya no sirve; campamento austero, alejado en el monte; después, que el refugio sea una pequeña capilla abandonada, bandera argentina con sol, bandera que se caía al salir del círculo y vecinos que no se veían.

- `safehouse.js` (CAMP, CHAPEL, corners), `monte.js` (bosque, sendero, claro) y `refuge-assets.js` (modelos propios). `inner.maxZ` pasa de 48 a 116.
- Izado: `state.raised` guarda el avance por lugar; salir de `land.MAST` (4,5 m) sólo pausa. Antes retrocedía, el lugar no se liberaba y por eso no llegaban vecinos. Ahora vuelven entre 4 y 7 según el nivel.
- Banderas en `place-props.js`: argentina con Sol de Mayo; invasores, óxido y negro con un alambrado. Decisión: la facción enemiga es inventada y no usa símbolos ni colores que remitan a un pueblo, un país o una religión reales.
- Retirado: zonas de extracción y su cuenta de 12 s, exploración sin riesgo, práctica, contratos, parcelas y traslado de módulos, y nueve archivos que nadie cargaba (siguen en el respaldo V82). Los vecinos rescatados se llevan por los caminos marcados, a los mismos puntos de antes o al campamento.
- Partidas viejas: conservan mejoras, equipo y mundo; se descartan `baseLayout`, `contract` y `contractsDone`.
- Pruebas: 240 en verde; `tests/v83-camp.test.mjs` es nueva. El Nimbus se probó simulado (14 controles), no con el control físico.
- Sigue: habilidades que suben con el uso; después zonas por nivel, personajes con misiones encadenadas, día y noche.


## V84 · Altura de la bandera (28/12/2026)

La altura usaba segundos en lugar de la fracción izada y la bandera subía por encima del mástil. Ahora `mastAt()` en `territory.js` la limita, y un izado a medias se ve igual desde lejos (`state.raised`). Con prueba.

## V85 · Vecinos con nombre y oficio (28/12/2026)

- `folk.js`: diez vecinos, treinta pedidos, confianza de 0 a 3 y oficios (rastros, herrería, enfermería, munición, barricadas, salvoconducto, entrenamiento, comida, lancha, asamblea). Reglas puras sobre `save.folk` y `save.help`.
- `folk-props.js`: nombre, marca de pedido y puesto de cada oficio. `neighbors.js`: `folkSpot` busca un puesto a la vista del mástil; quien ya conocías se refugia en el campamento si su lugar cae.
- Los pedidos avanzan con lo que ya se hace en el mundo (`favour()` en `game.js`): derrotar, en silencio, campamentos, jefes, pedidos de radio, liberar, entregar materiales y buscar objetos.
- Pendiente: las vecinas usan la misma malla de cuerpo que el resto; falta un modelo femenino.
- Sigue: habilidades que suben con el uso; zonas por nivel; día y noche.

## V86 · Cuerpo femenino y habilidades (28/12/2026)

- `agent/mujer.glb` y `agent/pelo-mujer.glb`: forma femenina de MakeHuman (CC0) sobre las mismas articulaciones. Se generan con `BODY=mujer` en `art/agent/build_agent.py` y `build_hair.py`; sin esa variable, los archivos anteriores salen idénticos. No lleva piel debajo de la ropa.
- `agent.js`: `kitOf(p)` elige el cuerpo según `look.body`. Lo usan las cinco vecinas y parte de los vecinos que vuelven.
- `skills.js`: ocho habilidades de 1 a 50, peces, cocina y comida. Se guarda en `save.skills` y `save.larder`. A nivel 1 todo queda igual que antes.
- `fishing.js` y `fishing-props.js`: cañas calculadas sobre las lagunas, siempre en tierra firme.
- Pendiente: caza (necesita fauna); elegir cuerpo femenino para el personaje propio (falta ajustar chaleco, casco y rostro tapado).
- Sigue: zonas por nivel; día y noche; fauna.

## V87 · El centro, rehecho (28/12/2026)

- Pedido: había edificios fuera de lugar, como el puente entre dos torres.
- `paraje.js` reemplaza a `urban.js` y `canal.js` (eliminados; quedan en el respaldo V86) y al interior de `district.js`. Usa el mismo kit de casas que el Pueblo Viejo.
- Se conservan la cantidad y el orden del botín y de los enemigos del centro; el botín de las azoteas pasó a la escuela y al primer piso de la posada.
- Nombres nuevos: La Estación, Calle de la Escuela, Paraje La Estación, Ruinas Viejas y Monte Bajo. Carteles de madera clara.
- El mapa ya no marca la «ruta alta».

## V88 · Enemigos en equipo y Barrio Este (28/12/2026)

- `squad.js` reparte tareas cinco veces por segundo: pedido de ayuda, búsqueda por sectores, asalto a pisos altos (`stairs` en `buildings.js`), dos con machete a la vez, avance durante la recarga, rodeo al que no se mueve.
- Solo usan lo que vieron, oyeron o les contaron. Si el que te ve cae antes de 1,4 s, no llega el aviso.
- La puntería y el alcance del aviso crecen con el nivel de la zona.
- Barrio Este de casas bajas; sin estatuas góticas.
- Límite: suben por escaleras interiores de casas, no a torres, techos ni al campanario.

## V89 · Fauna y caza (28/12/2026)

- `fauna.js` (manadas, susto, huida, mordida, regreso a los 8 minutos) y `fauna-props.js` (modelos propios).
- 67 animales fuera de los poblados. Los tiros para cazar hacen el mismo ruido que siempre: atraen enemigos.
- Oficio Caza y tres carnes en la despensa; las partidas anteriores las aceptan vacías.
- Límites: la caza no queda guardada entre recargas de la página, los animales no se ven en el modo gráfico 2D de emergencia y no aparecen en el mapa.

## V90 · 28/12/2026
Pedido: caras deformadas, machete raro, mochila que no se vaciaba, carpas dentro de edificios, cuarteles pegados, misión en el mapa, escaleras al vacío, balas que no entraban, cajas iguales, armas iguales.
- Caras y pieles: `art/agent/build_faces.py`, `skins.py`, `build_low.py` (fuentes MakeHuman CC0) generan `caras*.json`, `cara-*.webp`, `piel-*.webp`, `bajo.bin`. `uniforms.js` viste a los enemigos.
- `machete.js` define `TIP` y `HEEL`; estela, pruebas y poses salen de ahí.
- `inventory.js`: `STACK`, `run.got` (ids ya levantados), `equip`, `spend`, `stow`. La munición nunca entra al cargo.
- `loot-props.js`: modelos del suelo y carteles. `gunLooks` en `field-design.js`: acabado y accesorios propios de cada arma. `renderer.portrait` dibuja las miniaturas.
- `objectives.js`: pedidos como puntos; `save.follow` es el que se sigue.
- `layout.js`: `spot()` corre 34 m los bloques este y oeste y 40 m al norte el fuerte. Las coordenadas de esos lugares siguen escritas en la grilla original y pasan por `spot`, `moved`, `at` o `movedTools`. `save.world.map=2` marca las partidas ya convertidas.
- Los campamentos se reubicaron en coordenadas finales. Mínimos probados: 40 m entre bases, 45 m entre campamentos, 24 m entre campamento y base.
- Escaleras corregidas: entrepisos de los galpones, adarve y torreones del fuerte, torre del Cuartel Norte. `tests/v90-world.test.mjs` sube todas a pie.
- Pendiente: probar con el Nimbus físico; pulir las esquinas del pañuelo y los hombros del cuerpo femenino; ciclo de día y noche, enemigos por nivel de zona.

## V91 · 28/12/2026

Capturas de movimiento sobre el rig propio. `art/agent/build_motion.py` convierte Quaternius UAL 1 y 2 (CC0) y tomas BVH de Carnegie Mellon a `agent/motion.bin` (138 KB, 15 articulaciones, 30 cuadros/s). `performance.js` las reproduce; `knockdown.js` tiene las reglas del derribo; `weight.js` la pausa de impacto y la cámara (no toca puntería ni entradas); `balance.js deaths` elige la muerte; `sword-motion.js cutBody` da el torso del corte; `reaction.js hitPart` la zona alcanzada. Sin el banco se conservan las fórmulas anteriores.

Pruebas: 312 pasan. Nimbus sólo simulado. 20 enemigos: 16,7 ms p50 / 17,7 ms p95. El retroceso máximo por corte pasó de 0,20 a 0,32 m a propósito.

Pendiente: brazos y torso de la marcha siguen por fórmula; cojera de herido (toma 139_19 evaluada, no integrada).
Siguiente propuesto: V92 día y noche, clima, vegetación y sonido (que el ruido delate posiciones); V93 zonas por nivel, botín con atributos, jefes con fases y partes que se rompen.

## V92 · 28/12/2026

Pedido: día y noche, clima, vegetación, sonido y que el ruido delate; durante la entrega se sumaron enemigos con más resistencia y vecinos que pelean.
- `weather.js` saca hora, clima y rayos de `save.world.clock` (nada nuevo en la partida guardada). `air` ajusta vista y oído de todos.
- `sky-dome.js` cielo, sol, luna, lluvia y mojado; `meadow.js` pasto y árboles (timbó y ceibo incluidos); `lights.js` linternas y faroles; `ambience.js` ambiente; `ground.js` superficie que se pisa.
- `awareness.js`: radar por vista y oído. `militia.js`: vecinos. `defend()` en `enemies.js`: rodar y bloquear.
- Dificultad medida contra tres veteranos, sin responder el fuego (12 repeticiones): moviéndose, de 26,3 a 13,6 s; quieto, de 7,8 a 4,5 s. Los valores están en `encounters.js`, `chiefs.js` y `tactics.js`.
- Dos pruebas guardaban valores de la dificultad anterior y se actualizaron a propósito (vida del guardián, cantidad de tiros en 5 s).
- Límites: la dificultad se midió con un muñeco, no con una persona jugando; Nimbus sólo simulado; sin clima en el modo 2D.

Siguiente propuesto: V93, máquinas grandes con partes que se rompen, zonas por nivel y volver cargado con más riesgo.

## V93 (28/12/2026) · Agachado y sonido
- `stride.js` KNEEL: agachado y quieto baja a una rodilla (pie izquierdo adelante); en marcha `crouchDrop` .262. Las pruebas exigen una rodilla en tierra quieto y ninguna al avanzar.
- `sword-motion.js`: postura `low` del machete, para que la hoja no atraviese el piso.
- Sonido: un botón de joystick no cuenta como gesto para el navegador. Se despierta con tecla, clic o toque, reintenta cada 0,7 s y muestra `#soundHint` mientras esté apagado. Limitador en la salida.
- El usuario pidió ambiente discreto ("muy exagerado, el viento y los pájaros"): no volver a subirlo. Volumen propio `settings.ambient` (0,6).

## V94 (28/12/2026) · Heridas, muerte, ventanas y pistolas dobles
- `mortality.js`: reglas puras de herida (`tickWounds`), escena (`sceneAt`, `deathPace`) y cámara (`deathCamera`). En `game.js`: `startDying` liquida y guarda la salida en el instante del golpe; `wakeUp` devuelve al campamento.
- `windows.js`: abertura leída de los sólidos; `buildings.js` registra las ventanas con rejas en `barred`. Sin empujar hacia ella sólo cuenta una ventana con dintel, para no saltar la propia cobertura.
- Pistolas: `easeArm` en `operator-motion.js`; cada arma tiene su transformación dentro del grupo.
- Pendiente: los enemigos todavía no usan las ventanas para entrar.

## V95 (28/12/2026) · Volver cargado, equipo con efectos y zonas por nivel

- Pedido: las tres primeras mejoras de jugabilidad propuestas, juntas.
- `trail.js`: valor de la carga, huellas (vida 170 s, cortadas por agua), patrullas y rastreadores, emboscadas y escondites. `save.world.stash` y `save.world.hunters` pasan por `normalizeWorld`.
- `traits.js`: efectos y estilos; se suman en `kitUp()` y se aplican en `kitHit`, `shoot`, `applySkills` y `tick`.
- `danger.js`: peligro por lugar, fuerza del jugador, `gap` dentro de `damage`, `harden` para la tropa y `enrich`/`spoil` para el botín. El peligro nunca sigue al jugador.
- `enemies.js`: modo `trail` (sigue una huella) y puesto `lurk` (agazapado).
- Pendiente: ajustar tiempos y diferencias de daño con partidas reales; mando sólo simulado. Ofrecidos: enemigos con respuestas distintas, jefes por fases, más GunZ, mundo que se mueve solo.

## V96 (28/12/2026) · Enemigos con respuestas distintas, linterna y agarre de pistolas

- Pedido: enemigos que obliguen a cambiar de respuesta; agarre de las pistolas dobles; linterna que se prende y se apaga y oculta de noche.
- `shield.js`: escudo (arco, desgaste, apertura, pies descubiertos), consultado por `damage`. `specialists.js`: reglas de escudero, tirador, médico y perro (`e.craft`). `specialist-props.js`: escudo, mochila, pasto y cuerpo del perro.
- `squad.js`: `breachPlan` (entrada por ventana, usa `openings` de `buildings.js`) y granada para desalojar. `tactics.js`: estado `shelter`, detrás del escudo.
- Reparto fijo por puesto con `craftFor`: escudo y perro desde peligro 4, médico y tirador desde 7. Cerca del campamento no hay.
- `weather.js`: `torchOn` (auto, on, off), `shadeOf` y `nightReach`, usados por tropa, tiradores y perros.
- `hands.js`: agarre `twins` rehecho sobre la empuñadura; `fitParts` cuelga cada silenciador de su pistola.
- Pendiente: ajustar frecuencia y dureza con partidas reales; mando sólo simulado; ladrido sintetizado. Ofrecidos: jefes por fases, más GunZ, mundo que se mueve solo.

## V97 (28/12/2026) · Jefes en tres fases, mortero y arbustos

- Pedido: seguir mejorando; tocaba jefes por fases y máquinas que se rompen.
- `phases.js`: fases, movimientos (`slam`, `rain`, `spray`), marcas en el suelo y mortero; reglas puras. `phase-props.js`: círculos, proyectiles y tubo. `game.js`: `updateChiefs`, `landZone`, `brokenMachines`; `state.zones`.
- `world.js`: `turning` (no recibe daño al cambiar de fase) y `exposed` (daño ×1,5). El mortero es un actor `craft:'mortar'`, `role:'machine'`, quieto.
- `rallies` se retiró: lo reemplazan las llamadas de cada fase.
- `meadow.js`: `Frontier_Shrub` con hojas y versión lejana.
- Pendiente: ajustar daño y frecuencia con partidas reales; mando sólo simulado. Ofrecidos: más GunZ y mundo que se mueve solo.

## V98 (28/12/2026) · Remates y puertas

- Pedido: más GunZ, remates y patear puertas. El escudo humano no se hizo.
- `deeds.js`: `helpless`, `finishTarget`, `tickDeed`, `finishBlow`; `p.deed` traba las demás acciones y se corta esquivando después del golpe. Sin invulnerabilidad.
- `doors.js`: hoja en la puerta trasera (`b.leaf`), `openDoor`, `behind`, `resetDoors` al salir. `door-props.js` la dibuja. `nav.refresh` actualiza la navegación. `leaf:false` donde el fondo es la única entrada.
- `operator-motion.js`: patada con la pierna derecha, remate de pie y en el suelo; el fusil del derribado queda acostado (`layDown`).
- Corrección del usuario: el escudo se leía como la bandera argentina. Nada celeste/azul y blanco en franjas para el enemigo.
- Pendiente: mando sólo simulado; mundo que se mueve solo (convoyes, radio, recuperar lugares).

## V99 (28/12/2026) · El mundo se mueve solo

- Pedido: convoyes, radio e invasores que intentan recuperar lugares.
- `convoy.js`: rutas anchas para camión (`way`), convoyes (`tickRoad`, `arrive`, `seize`) y columnas (`muster`, `columnAt`, `cutColumn`). Se guarda en `world.road` y en `world.attack` (`from`, `base`, `cut`). Lejos son un punto; cerca, `game.js` les da cuerpo (`embody`, `moveTrek`).
- `radio.js` y `#radioHud`; `convoy-props.js` dibuja el camión; `tactical-map.js` marca `state.marches`.
- `world.js`: `placeSolid`/`liftSolid` para el camión detenido; `nav.retouch`.
- Los que marchan (`e.marching`) se simulan hasta 140 m y se dibujan hasta 92 m.
- Pendiente: ajustar frecuencia (3,5 a 6 min entre convoyes) con partidas reales; mando sólo simulado. Ofrecidos: escudo humano, cooperativo.

## V100 (28/12/2026) · Escudo humano

- `hostage.js`: `canGrab`, `stealthTarget`, `grab`, `tickHold`, `soak`, `shove`, `hesitates`. `p.holding` y `e.held`; `world.js` desvía el daño frontal con `p.soak`.
- `game.js`: `updateHold` separa tocar (rematar) de mantener (agarrar) en teclado, mando y táctil. Remate por la espalda a quien no te vio.
- Pendiente: equilibrar duración y dudas con partidas reales; mando sólo simulado. Queda ofrecido el cooperativo.

## V101 (28/12/2026) · Eliminación por la espalda

- `deeds.js`: `THROAT`, `turned`, `behindOf`, `throatShape`, `drop`; `d.throat`, `e.choked`, `e.eased` (caída `fold` sin empuje, sin marca de corte en la espalda).
- Pendiente: mando sólo simulado.
- `meadow.js`: `trunkOf`, tronco de un solo tubo (antes, dos tubos abiertos que no coincidían en el codo). La mano y la hoja se anclan a la cabeza y al cuerpo de la víctima (`onHim`).

## V102 (29/12/2026) · Sigilo, cuerpo a tierra, cadencias

- `instinct.js`, `instinct-view.js`, `bodies.js`, `cadence.js`. `p.prone`/`p.low`, `p.drag`, `e.quiet`/`e.towed`/`e.hidden`, `p.shotWait`, `p.reloadSpan`, `p.moreAmmo`. Daños reajustados a la nueva cadencia.
- Pendiente: mando sólo simulado; equilibrio de munición con partidas reales.

## V103 (29/12/2026) · Apoyo en paredes

- `lean.js`: `lean` filtra el movimiento deseado, `corner` busca la salida, `hidden` demora el tiro hasta que el caño libra la pared. `p.cover`, `p.side` (hombro de cámara).
- Pendiente: sólo con arma de fuego; mando sólo simulado.

## V104 (29/12/2026) · Emboscadas y sospecha

- `enemies.js`: `doubt` y `ai.notice` (0–1) antes de `seen`; `#noticeMarks`. `hostage.js`: `ambushed`, `ambushTarget`, `lured`, `WHISTLE`. `squad.js`: la quietud cuenta 1,7 veces en cobertura. `meadow.js`: `Monte` con hojas.
- Pendiente: mando sólo simulado; ajustar los tiempos de duda jugando.

## V105 (29/12/2026) · Bancos y mate

- `mate.js` (reglas: `seats`, `seatAt`, `sit`, `tickSeat`, `warm`), `mate-props.js` (mate, bombilla y termo), `animateSeat` en `operator-motion.js`; estado en `p.seat`. Los asientos se leen del mapa: `Camp_Log` y sólidos largos, angostos y a la altura de la rodilla.
- Pendiente: mando sólo simulado; vecinos que se sienten a la ronda.

## V106 (29/12/2026) · Corrección de la pose sentada

- `operator-motion.js`: `seatLegs` resuelve las piernas desde la planta del pie (jugador y `animateRest`); `armIK` acepta la dirección del codo (`swing`); `animateSeat` cubre también la subida y la bajada.

## V107 (29/12/2026) · Ronda de mate y rumores

- `rumor.js`: `tell`, `settle`, `expire`, `chiefAway`, `box`; guardado en `world.rumor`. `convoy.js`: `road.plan` fija el próximo convoy. `mate.js`: `beside`, `PASS`, `passShape`, turnos en `p.seat.with/guest`. `neighbors.js`: `invite`, `tickGuest`. Decorado `Camp_Stump`.
- Pendiente: mando sólo simulado; ronda sólo en el campamento propio; más tipos de rumor.

## V108 (29/12/2026) · Armas guardadas a la vista

- `carry.js`: `beginCarry` antes de la pose y `placeCarry` después; se mide sobre la ropa puesta y se rehace al cambiar arma, accesorios o ropa. Sólo el jugador.
- Pendiente: compañeros y enemigos no muestran una segunda arma; probar con todas las prendas.

## V109 (29/12/2026) · Armería y mejoras hasta +9

- `firearms.js`: modelos propios (smg, shotgun, bolt, revolver), `actionShape` y `engraving`. Agarres calculados con `art/agent/fit_hands.mjs`. `cadence.js`: `cycle` y `single`. `upgrades.js`: `chanceOf`, `strike`, `save.temper`. Perdigones en `game.js shoot`, un golpe por cuerpo.
- Pendiente: enemigos con escopeta o cerrojo; sonidos propios (hoy son los existentes con otro tono); versiones excepcionales de las armas nuevas.

## V110 (29/12/2026) · Enseñanza, avisos y ritmo

- `coach.js` (consejos, `save.lessons`), `voice.js` (cola de avisos; en `game.js`, `note` informa y `warn` no espera), `pacing.js` (tensión, pico, pausa y patrullas adeudadas).
- Pendiente: ajustar el umbral del pico y la duración de la pausa con partidas reales; mando sólo simulado.

## V111 (29/12/2026) · Planes de salida

- `plan.js` (`offers`, `choose`, `tickPlan`, `settlePlan`, `changes`), guardado en `save.plan`; `run.before` guarda cómo estaba la provincia. Panel en la radio y cartel `#homeHud`.
- Corregido: los favores de los vecinos reiniciaban el ritmo y los consejos.
- Pendiente: equilibrar premios y los 4 segundos con partidas reales; mando sólo simulado.

## V112 (29/12/2026) · Escopetero

- `breacher.js` (`press`, `openSide`, `rose`), oficio `breacher` en `specialists.js`, perdigones enemigos en `game.js blast` y empujón `p.shoved`.
- Pendiente: ajustar daño (unos 40 de vida a 3 m, sin armadura) y frecuencia con partidas reales; mando sólo simulado; sonidos propios.

## V113 (29/12/2026) · Sonidos por arma y tiro agachado

- `art/build_v113_audio.py` genera `gun-*`, `work-*`, `tail-*`, `far-*` y `boom` a partir de las grabaciones CC0 ya incluidas y capas sintetizadas. `gunsound.js` decide qué suena y cuándo.
- `cover.js`/`world.js overTop`: mantener apuntado sólo levanta al jugador si algo bajo tapa el tiro; nunca acostado.
- `step-grass-1.wav` estaba vacío: el pasto queda con dos tomas válidas.
- Pendiente: balance de oído por una persona; con silenciador se usa el sonido anterior; mando sólo simulado.

## V114 (29/12/2026) · Revólver Jaguar y doble caño

- `firearms.js`: modelos nuevos con piezas móviles `barrels`, `drum` y `shells`; `openShape` marca la recarga. `mods.js bare`: armas sin accesorios. Agarre recalculado con `art/agent/fit_hands.mjs shotgun`.
- Se retiraron el bombeo y la carga de a un cartucho. Se conservan los identificadores `revolver` y `carpincho`, así que las partidas guardadas siguen valiendo.
- Referencias: Jaguar (Rexio) figura en registros oficiales argentinos; que ARCA hiciera yuxtapuestas sale sólo de foros. Los modelos son inspirados, no réplicas medidas.
- Pendiente: balance de los dos tiros con partidas reales.

## V158 (entregada)

- `scope-view.js`: dos pasadas (lente con aumento y arma/entorno desenfocado) y un compuesto; `scope.js` suma `breathe` y `tremble`. Cada pasada adelanta `render.frame`.
- `toss.js` (lógica pura) y `toss-props.js`: curva prevista con el mismo paso que `grenades.js`, C4 pegado, detonación, cargas sobre camiones. La partida guardada suma las cargas puestas a `c4`: al retomar vuelven a la mochila.
- `inv.settle` pasa a `save.loadout` lo que se trae puesto; `bankHere` conserva qué arma iba en la mano.
- `stealth.js`: `offGuard` (oyó pero no vio) habilita el ataque por la espalda; `ladders.js` conserva `sneak`; `sentries.js` escucha .9 s antes de girar.
- `hands.js`: pulgares de `twins` y `revolver`. `operator-motion.js`: `leapArm` y brazos propios con las manos libres.

## V157 (entregada)

- `armory.js` (sin `three`): qué hay en la pared, dónde cuelga, cámara de la mesa según el espacio libre y ficha del arma. `armory-props.js`: tablas, armas colgadas y la pieza sobre la mesa; lee `state.armory`.
- `mods.js`: `save.fitted[arma][accesorio]` manda sobre el viejo `modsOff`, que queda como valor inicial. `fitsOn`, `wears`, `keyOf`; `activeMods(s,run,arma)`.
- Panel `gunPane` (ARMERÍA) y `gearPane` (ROPA). El stick derecho llega a los menús como `pad.turnX/turnY`. El módulo `bunker` conserva su id y se llama Placas y blindaje.

## V156 (entregada)

- `scope.js` (sin importaciones): `lenses`, `peer` (entrada, salida y pulso), `through`, `watched`, `turnRate`, `nestShots`. `gear.glass` dice qué arma la lleva. En `camera.js` la vista sale del arma (`view.glass`) y `traceShot` recibe `range`.
- `render.js`: `closer` acerca los niveles de detalle, y los soldados se dibujan hasta 150 m dentro de la mira. `enemies.js`: `rattle` y `e.stirred` mantienen activos a los que oyeron el tiro.
- Caídas: `restSpot` en `bodies.js` elige el lugar libre; `dropPiece`/`letGo` en `operator-motion.js` hacen el vuelo, el apoyo y cada pistola por separado.

## V155 (entregada)

- `bare.js`: `p.bare` recuerda lo guardado y manda sobre `p.weapon` (`'none'`) hasta que se saca. `drawArm`/`putAway` en `game.js`; ↑ corto o sostenido con `torchHold`. El porte visual es el de `carry.js`.

## V154 (entregada)

- `crew.js`: `fighting` decide cuándo empieza la pelea (antes dependía de alerta 3), `prey` a quién buscan, `findCover` al recargar. `p.shotAge` ahora se registra en `updateNoise`; antes nadie lo escribía y los caballos tampoco se asustaban con los tiros.
- Canoa: `SEATS`, `toBoat`, `climbIn`, `sail`, `climbOut` y `crewBoat` en `game.js`. `e.boat` hereda de la canoa y no se guarda en ella (sería circular al guardar la partida).

## V153 (entregada)

- `pulperia.js` (lugar, horarios, tratos) y `pulperia-props.js`; en `game.js`, `updatePub`. Tratos en `save.world.fair.pulperia`.
- `kids.js`: juego de la mancha y corrida a una casa probada caminando. Viven en `state.kids`, nunca en `friends` ni `foes`. `agent/chico.glb` y `pelo-chico.glb` se generan con `BODY=chico` en `art/agent`; se modelan a 1/.74 y `childPose` los anima en su escala.
- `guitar.js`, pose `p.strum` y `ambience.around` (sonidos con lugar). Audio: `art/build_v153_audio.sh`.

## V152 (entregada)

- `town.js`: qué se levanta por nivel, dónde entra (`plan`, con 1 m libre alrededor) y cómo se pone y se saca (`apply`, reversible). `town-props.js` lo dibuja. En `game.js`: `syncTowns`, `updateTown`, `fairMenu`.
- `war.put` guarda en cada adorno sus cajas (`own`), para poder limpiarlo. `renderer.recity` rehace sólo el decorado.
- `save.world.fair` y `hearth` pasan por `normalizeWorld` (los fogones apagados o prendidos se perdían al recargar).
- Después: ver juntos el juego con amigos (servidor, dos jugadores primero).

## V151 (entregada)

- `returned.js` (sin importaciones, para no cerrar un ciclo con `territory`): rescatados en `save.world.saved`. Partidas anteriores: se deducen de `jailed`. `gatherSaved` y `savedMenu` en `game.js`.
- Se mudan sólo con el jugador lejos y con `pace.room`. `gossip.reveal` ahora también acepta `plan` (convoy).
- `makeTraveller`: toda persona con `slim` sin aspecto propio usa cuerpo de mujer. `talkNear` elige a la persona más cercana.

## V150 (entregada)

- `chase.js`: quién lo ve, quién sale (`e.after`), cuándo se cansan y dónde se cubre. `militia.quarry` respeta `e.after` salvo que el jugador le tire (`hurtFrom`).
- La caída del vecino usa la de los compañeros (`gang.drop` / `gang.lift`), con 45 s.

## V149 (entregada)

- `cellars.js`: reglas puras del calabozo y de la nafta. `burrow.trail`: seguir a alguien entre niveles.
- `save.world.under` y `jailed` ahora se guardan (antes se perdían al recargar). `LAUNCH.dry` = 2700.
- `render.js`: `Cajones` reemplaza a `SimReady_Crate` en el decorado; la sombra de contacto respeta los sótanos.

## V148 (entregada)

- `burrow.js`: camino libre y rutas bajo tierra, en grilla de medio metro por lugar. Tiene la misma forma que `nav` y `tactics.fight` lo recibe en su lugar.
- `tactics.js` y `squad.sweep` miden las alturas desde el piso de quien pelea.
- `under.shootLamp`: se prueba con el rayo de la cámara, no con el del caño.

## V147 (entregada)

- `under.js`: lugares, bocas, escaleras, llave de luz y guardias. Para sumar otro sótano alcanza con una entrada en `places` (metros enteros) y su mobiliario en `populateUnder`.
- `relief.bottomAt` incluye los sótanos y lo usan `floorAt` y los rayos; `depthAt` sigue siendo el suelo natural.
- `squad.climb` consulta `delve` para cambiar de nivel. Abajo los enemigos no usan la grilla ni las coberturas de `tactics.js`.
- `state.gloom` oscurece cielo, linterna y vista; `state.lamps` son los faroles prendidos.

## V146 (entregada)

- `context.js`: `settleLoot` acomoda los puntos de `district.loot` (mismos identificadores) y devuelve `mapData().loot`; `growGrass` agrega manchones a `beds`; `hideaway` busca escondite.
- `absent.js`: el que falta, quien lo busca y qué encuentra. `squad.discover` da la alarma.
- `hostage.ambushed` vale también desde el pasto alto. Lecciones nuevas: `hide` y `grass`.
- Pendiente: ajustar tiempos de búsqueda con partidas reales. Sigue: interiores (sótanos, túnel bajo el fuerte, galpón a oscuras).

## V145 (entregada)

- `armas.glb` (`art/build_v145_armas.py`): un nodo por arma en el marco de las manos y las piezas móviles con su propio eje. `field-design.js` lo reparte; `firearms.js` queda sólo con los movimientos y el grabado.
- Los identificadores de equipo no cambian (`yaguarete`, `carpincho`…): las partidas guardadas siguen valiendo.
- `field-carbine.glb` y `weapons.glb` ya no se cargan en el juego; quedan para pruebas.
- Sigue: interiores (sótanos, túnel bajo el fuerte, galpón a oscuras).

## V144 (entregada)

Cambio entre larga, corta y machete a la vista; sonido propio al empuñar; modelos de armas corregidos; pasos en pasto y agua y fuego grabados. Sigue: interiores (sótanos, túnel bajo el fuerte, galpón a oscuras).

## V143 (entregada)

- `tide.js` (nivel y sequedad, salen del reloj; no se guardan), `wildfire.js` (reglas del fuego) y `wildfire-props.js` (llamas, humo, hollín, rayo). `save.burns` guarda sólo lo quemado.
- `relief.tide.rise` / `level()`: todo lo que flota usa ese nivel. `air.heat/smoke/bare` prestan el fuego a enemigos y sigilo.
- El fuego no tiene sonido propio: falta una grabación real con permiso para descargarla.
- Sigue: interiores (sótanos, túnel bajo el fuerte, galpón a oscuras).

## V142 (entregada)

- `chapels.js` (lugares, rezo, amenazas), `faith-assets.js` (cruces, altar, imagen, gruta) y `faith-props.js` (velas, fuego, hollín). `save.faith` con migración.
- Misiones `capilla` y `virgen` dentro de `missions.js`; los ocupantes van contra los lugares de reunión, sin motivo ni símbolo religioso.
- Marcas: `heist.goal` recibe dónde están las cosas, desde dónde se mira y adónde volver; el blanco de una misión no se despeja por distancia; el Comandante llega aunque ya estés en el lugar.
- Sigue: estero vivo (tormentas, crecidas, incendios de pajonal) y después interiores.

## V141 (entregada)
Caza ampliada: `beasts.js` (modelos con esqueleto, pelo por capas y plumas) y `fauna-props.js` (movimiento); ciervo y chancho en `fauna.js`; `leather.js` (cueros); rastreo y levantada en `mutt.js`; `hearth.js` (prender, apagar y cocinar en cualquier fogón); `bodywork.js` (carrocerías, pintura e interiores de cinco vehículos).
Sigue: V142 capillas (rezar, cruz bien hecha, impedir la quema de una capilla y la rotura de la imagen de la Virgen de los Esteros); después estero vivo e interiores.

## V140 (entregada)

- `mutt.js` (reglas puras) y bloque "His own dog" en `game.js`; `hound.js` con tres pelajes criollos; `settle` y `bowlProps` en `specialist-props.js`. Guardado en `save.dog`. Los enemigos sólo le tiran cuando muerde o acaba de hacerlo.
- `stables.js`: segundo caballo por caballeriza (`of`, `dx`, `trait`, `wide`, `bags`); `placeOf` para saber de qué lugar es. Pelajes en `art/horse/coats.py`.
- Cascos: 1,15 → 0,66. Pendiente: ladridos con grabación real (hoy son síntesis, requiere permiso de descarga).
- Pruebas: `v140-perro`, `v140-caballos`. Sigue: estero vivo, interiores.

## V139 (entregada)

- `launch.js`: dos tripulantes, `hitBoat`, `wound`, `blast`, hundimiento (`sunk`, `gone`). `game.js`: `hurtLaunch`, `launchCargo`; la limpieza de enemigos lejanos ya no borra a la tripulación (por eso la lancha se veía vacía).
- `marsh-assets.js`: lancha remodelada. `boat-props.js`: humo, fuego, casco quemado y hundimiento. `operator-motion.js`: manos en el timón (`helm`).
- `startRaid`: la canoa `refugio` vuelve a su amarre si quedó lejos y sin carga.
- Pruebas: `tests/v139-lancha.test.mjs`. Sigue: perro propio, estero vivo, interiores.

## V138 (entregada)

- `crew.js`: compañeros a pedido en `save.crew` (`ask/refusal/order/tickMate/rescuer/pillion`); `game.js` les da cuerpo con `gatherCrew`. Nadie se suma solo.
- Tres armas: `gear.short` → lugar `side` (`inv.slotOf`, `gunOf`, `inHand`); `run.hand` y `run.spare` guardan cuál está en uso y las balas de la otra. `sortGuns` migra partidas viejas.
- `carry.js` dibuja también la segunda arma (`p.spareGun`).

## V137 (entregada)

- `heist.js`: golpe del fuerte en `save.heist` (`tools`, `goal`, `enter/choose/fail/finish`); a medio hacer vuelve a `prep` al cargar.
- `guise.js`: uniforme (`p.guise`); `study` se aplica en `enemies.perceive`, `sentries` y perros. Sólo cerca del fuerte.
- `expanse.js`: hueco del desagüe y del muro remendado, tapados por sólidos con `plug`; `setPlug` los abre y rehace los caminos. `heist-props.js` los dibuja.
- Hoja de ruta aprobada: compañero (y en ancas), perro propio, estero vivo, interiores. La fama, no por ahora.

## V136 (entregada)

- `rival.js`: comandante en `save.rival` (noticias `hear`, voz cada `VOICE` 540 s, encuentros `visita`/`caza`/`cerco` con `MEET` y `NEED`, final `decide`, sucesor tras `HEIR` 5400 s). Usa `habits` para sus frases y su equipo.
- `game.js`: `updateRival`, `rivalFalls` (no se saltea fases, escapa con humo `cloud` o se rinde), `rivalMenu`. `phases.fights.rival1..3` por `e.fight`. El destino va detrás de lo que el jugador esté siguiendo.

## V135 (entregada)

- `wayside.js`: reglas de los encuentros (`spot`, `open`, `view`, `choose`, `tick`, `due`), guardado en `save.wayside`. Sólo aparecen con `pace.room` y sin alerta ni ataques; `GAP` 330 s. Consecuencias en `debts`, de a una; el soldado vendado deja `tip` y el próximo ataque avisa 90 s antes.
- `asks.js`: pedidos por lugar y campamento en `save.asks` (seis tipos, `MOST` 4, descanso `REST` 780 s); destinos en `objectives.assignments`.
- `wayside-props.js`: carro, manta del mercachifle, tumba sin símbolos, bolsas y nombres de los que piden.
- `game.js`: `talkPanel` (clase `talking`: panel abajo, sobre la escena), `updateScene`, `repay`, `spring`. Emboscados con `e.lurk`.
- Pendiente: llevar a alguien en ancas del caballo.

## V134 (entregada)

- `overwatch.js`: descubre al jugador en la cubierta `camp` (`ALOFT`), asigna tiradores (`share`, `e.aloft`) y los suelta; `p.aloft` sube el punto de mira por sobre la baranda sólo de pie. `tactics.reachOf`.
- `solids.veils`: cuerpos que tapan vista y tiros pero no el paso (cuero de la escalera del mangrullo).
- Ritmo: `pacing.still/room/tell`, `BREATH`; tiempos nuevos en `missions`, `pressure`, `territory`, `convoy`, `rumor`, `radio`; `breather` entre oleadas. La calma máxima con todo liberado pasa de 7 a 11 minutos.

## V133 (entregada)

- `watch.js`: `reach`, barrido `spots` en `tickWatch(...,siege)` sólo con `holdout` activo y desde la escalera `camp`.
- `objectives.js`: `settle` adelanta `cans`/`camp` si lo seguido se eligió solo (`save.loose`).

## V132 (entregada)

- `safehouse.js`: `LOOK` y `populateLookout` (piso, patas, barandas, escalera con `camp:true` y entrada en `stairs`); se quitan si el mangrullo no está construido.
- `errands.js`: el encargo de Isidro no elige el mangrullo propio.
- Platos corregidos en `refuge-assets.js` y `landmark-assets.js`. Prueba `v132-mangrullo`.

## V131 (entregada)

- `objectives.js`: `front`, `pick`, `add`, `settle`; `save.follow` sólo cambia al terminar o al elegir otra (`save.loose` marca la elegida sola).
- `tactical-map.js`: `dialMarker` (minimapa giratorio), `strip` (brújula), mapa grande con vista simple y completa.
- Mapa con lista de misiones; contador de granadas y botiquines (`#carry`).
- Mando probado sólo simulado.

## V130 (entregada)

- `watch.js` (alarma y oteo), `errands.js` (trabajos; `save.errands`), `errand-props.js` (boyas y marcas).
- Dos vigías nuevos (`s17`, `s18`) para las atalayas que no tenían.
- La alarma usa el golpe de metal existente, más grave; falta una grabación propia de campana o riel.

## V129 (entregada)

- Al quedar justo debajo del jugador, el enemigo daba la búsqueda por terminada sin mirar la altura; y desde atrás iba derecho contra las patas. Medido en las nueve atalayas: de 88/128 a 108/108 (sin contar 20 casos con un muro largo de por medio).

## V128 (entregada)

- Causa del congelamiento informado en la V126: `kits[f.service]` sin entrada para `lookout`, `mill` y `hull` en `folk-props.js`. Agregados, y `tests/v128-vecinos.test.mjs` exige un puesto para cada oficio.
- `portrait` devuelve siempre el dibujo a la pantalla, aunque falle.

## V127 (entregada)

- `ladders.js` (reglas), `animateLadder` en `operator-motion.js`, `blackbox.js` (fallas y cuelgues).
- Corregido: el morterero no tenía texto de presentación y cortaba un cuadro al verlo por primera vez.

## V126 (entregada)

- `bond.js`: vínculo, cuidados y alforjas (reglas puras). `game.js`: `updateCare`, `holdsNear`, `dropBags`. La mano libre se apoya en el caballo con `p.tend`.
- `hulls.js`: una sola fórmula para la madera, el corte del agua y las pruebas. Reemplaza el recorte anterior, más ancho que el casco, que dejaba huecos.
- `art/build_v126_audio.py`: remadas reales de `art/audio/canoa-cc0`.

## V125 (entregada)

- Modelo del caballo: "Arabian Horse" de Grab3D (CC0), de 300.000 a 16.000 triángulos con `art/horse/simplify.mjs`; pelajes con `art/horse/coats.py`. Reemplaza al modelo propio y a la opción de Sketchfab, que pedía cuenta.
- Se conservan las reglas y el sistema de pasos de la V123; recado y cabezada se apoyan sobre la malla real.

## V124 (entregada)

- `stables.js`: cinco caballerizas, robo, pérdida y reposición (`save.world.studs`); `save.world.horse` guarda origen y vida. El caballo regalado de la V123 se descarta al cargar.
- Cascos y voces recortados de grabaciones CC0: `art/build_v124_audio.py`, fuentes en `art/audio/caballo-cc0/FUENTES.md`.

## V123 (entregada)

- `horse.js` (reglas puras) y `horse-props.js` (piel única sobre huesos, cascos apoyados que no patinan, recado y riendas). `p.horse` va en paralelo a `p.boat`; se guarda en `save.world.horse`, y las partidas viejas lo reciben en el palenque.
- Paso, trote y galope con aliento, salto, tiro montado, atropello, susto con huida y silbido.
- `War_Blindado` rehecho con `vehicles.js` (`carrier`), misma colisión. Bultos del estero con normales suaves.
- Cascos: usan las grabaciones de pasos existentes; falta una grabación propia de caballo.
- Mando comprobado con un mando simulado, no con el Nimbus físico.

## V122 (entregada)
- Pedidos: «hacé las defensas que construyo yo», «los camiones y autos están muy feos, el perro también» y el esquema de mando tipo Warzone.
- `defences.js` (reglas y cajas de colisión), `barrier-props.js` (hoja y paños), módulos `parapetos/tranquera/latas` en `safehouse.js`. Con el campamento cerrado, los atacantes sin tarea avanzan a `raids.cover`.
- `vehicles.js` (`kit`, `lorry`, `burntCar`, `vehicleAssets`), `cars.js` (qué auto va en cada lugar, sin Three), `hound.js` (perro con huesos). Mismas cajas de colisión que antes. `War_Blindado` no se tocó.
- `gamepad.js`: `defaultActions` nuevo, `evades` (cuándo B rueda), `migrateBindings` + `settings.padScheme=2` para asignaciones aprendidas. `dash` y `med` quedan asignables a un botón propio.
- Pendiente: probar con el Nimbus físico (sólo mando simulado) y que el usuario juzgue la resistencia de la tranquera.

## V121 (entregada)

Patrullas que encuentran el campamento: aviso, defensa con los vecinos, dos accesos y saqueo con tope (`raids.js`).

## V120 (entregada)

El campamento crece con los vecinos rescatados; ranchos, huerta, mangrullo y taller ampliado, visibles por nivel (`community.js`, `safehouse.js`).

## V119 (entregada)

Armas excelentes con propiedades acumulables, estilo MU: las sueltan jefes, rastreadores y, rara vez, la guardia de élite.

## V118 (entregada)

La ocupación aprende del estilo del jugador y se equipa: caretas, brazales, guardias atentos, linternas y tiradores.

## V117 (entregada)

Sonidos de recarga hechos con grabaciones reales CC0 de OpenGameArt.

## V116 (entregada)

Daño por zona, tiro y recarga desde la canoa, marcas del mapa revisadas, B cierra el mapa, decorado por sectores y sonidos de recarga sin tonos.

## V115 (29/12/2026) · El río, la canoa y el sur
- Mapa de 572 × 572 m: `river.js` (cauces, vados, islas), `south.js` (tres lugares), 22 campamentos, 12 lugares, 13 vecinos.
- `canoe.js` (reglas puras: calado, remada, desembarco, juncos, bodega), `launch.js` (lancha y tripulación), `boat-props.js` (cascos, estela, remo; el agua y las plantas se abren dentro del casco).
- Límite de agua honda en `world.move`; `DECK` da piso a quien va en la lancha.
- Pendiente: tirar desde la canoa; prueba con el Nimbus físico; multijugador (no hay servidor).

## V159 (entregada)

- `rooms.js`: oficios por edificio y piso, tabla `roster`; `furnish` descarta todo mueble que corte un paso (relleno por área y grilla de un metro de los soldados). `asked` reserva los puntos de encargos y vigías.
- `yards.js`: patios a mano y `loadAt` para los bultos; respeta umbrales, mástiles y pasto alto. `fitting-props.js`: modelos y dos luces que siguen a los faroles más cercanos.
- `bulwark.js`, `works-props.js`: planes de barricada, alambres y cajón; `prepare`, `updateWorks` y descanso de 32 s en `game.js`.
- `enemies.js`: la grilla de navegación corta las paredes finas.
- `heist.js`: `keepDoors`, `inKeep`. `bare.js`: `gaitArm`.
- Pruebas: `v159-preparacion`, `v159-lugares`. El mando se probó sólo simulado.

## V160 (entregada)

- `rooms.js`: lado `centro` (filas a los costados del paso entre portones), `lampara`, exterior de casas (`farol_pared`, `macetero`). `yards.js`: `against` y `dressWalls`.
- `buildings.js`: `dress`, `gutters`, `rail`, registros `runs`, `rails`, `chimneys`; las cajas de escaleras y barandas quedan sólo como colisión. `stairwork.js` decide pasamanos; modelos `tramo` y `baranda` en `fitting-props.js`.
- `render.js`: `cream` y `metal` dejan las láminas de molduras `T_Trim` y `T_MetalConcrete`.
- `yards.js`: `wild` y `dressCamps` para los campamentos del monte.
- `chores.js`: puestos sacados de los muebles, `employ` y `tickChores`. `smoke.js`: humo y ventanas encendidas.
- `world.js`: se quitan plantas y árboles que atraviesan edificios.
- Decisión del usuario (31/12/2026): el juego no tiene final; el rumbo es un MMORPG.
- Pruebas: `v160-vida`. El mando se probó sólo simulado.

## V161 (entregada)

- `daily.js`: `around`, `choose`, `tick`, `drop`; usa los puestos de `chores.js`. `load-props.js`: objetos en la mano. `enemies.js`: `beside`, último tramo hasta el puesto, sólo para quien va a trabajar.
- Bandos con `order` (zona) en `yards.js`; `fitting-props.js` los oculta con la zona libre.
- Pruebas: `v161-vecinos`.

## V162 (entregada)

- `forms.js`: `softBox`, `roofSkin`, `mound`, `patch`, `strawMap`; sólo dibujo, los choques no cambian. `buildings.js`: arcos y esquinas.
- `tidy.js`: saca de las paredes lo que está suelto. `placards.js`: carteles con postes. `signage.js`: estilos por tipo de lugar. `sheds.js`: galpones y cuartos de trabajo.
- `rooms.js`: piezas de más en salas grandes. `loot-props.js`: `lootGlow` reemplaza la columna de luz.
- `rumor.js`: `bring` y `walkIn`; el rumor se cierra si el lugar ya es nuestro o el jefe cayó.
- Pruebas: `v162-lugares`, `v162-rumor`. El mando se probó sólo simulado.
- Pendiente: un mueble del piso de arriba puede contar como pared en el doble salto (`wallNormal`).

## V163 (entregada)

- `rooms.js`: tabiques (`divide`), pupitres (`desks`), vigas y cortinas (`finish`), oficio `escuela`. `fitting-props.js`: dibujo de las piezas nuevas. `buildings.js`: `crates` y cielorrasos.
- `under.js`: los muebles de los sótanos son `fittings` con `under:true`. `paraje.js`: fuera los muebles duplicados. `forms.js`: `seamless`.
- `art/catalogo/`: fichas, fotos y `armar.py`. No se sube a Git (12 MB).
- Pruebas: `v163-catalogo`. El mando se probó sólo simulado.
- Pendiente: el mueble de arriba que cuenta como pared en el doble salto (`wallNormal`).

## V165 (entregada)

- `muebles.js` y `dist/extraction/muebles/`: modelos CC0 instanciados, dos mallas por pieza, texturas a pedido. `fitting-props.js`: `remade` usa los modelos; `make` queda como respaldo si no cargan.
- `art/muebles/`: `bajar.py`, `armar.mjs` (necesita meshoptimizer aparte), `texturas.py`, `materiales.py`. Créditos en `art/FREE-ASSETS.md`.
- Materiales `PH_*` a 1024 con relieve y aspereza propios.
- `scope-view.js`: los destinos se declaran para compartir los programas de la pantalla; `warm()` los prepara. `render.js`: `updateDetail()` abre lo lejano sólo hacia adelante.
- Primera apuntada, con la placa en caliente: peor cuadro de 491 a 79 ms.
- Pruebas nuevas: `tests/v165-muebles.test.mjs`, `tests/v165-mira.test.mjs`.

## V164 (entregada)

- `rooms.js`: `cuartos`, `plans`, `mains`, `altos`, `pension`; `raise()` comprueba que cada pared deje pasar.
- `camps.js`: ocho clases de puesto. `Camp_Cerca` en `camp-assets.js`.
- Fachadas: `toldo`, `insignia` (con `order`), postigos `postigo*`. `farol_rueda` en la iglesia.
- `war.js`: `redoubt()` se corre hasta quedar a tres metros de una casa.
- `world.js`: `wallNormal` mira sólo la altura del cuerpo. `chores.js`: módulo negativo corregido.
- Prueba nueva: `tests/v164-cuartos.test.mjs`.
