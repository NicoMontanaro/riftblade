# Estado V61: recursos integrados

| Recurso | Autor / fuente | Licencia | Uso |
| --- | --- | --- | --- |
| antique_katana_01, antique_estoc, kite_shield, old_military_crate, wooden_military_crate, ammo_box, metal_jerrycan_green, Barrel_01, gothic_statue | [Poly Haven](https://polyhaven.com/models) | CC0 | armory.glb, field-props.glb |
| [Footsteps](https://opengameart.org/content/footsteps-0) | GboxMikeFozzy | CC0 | step-concrete-*.wav |
| [20 Sword Sound Effects](https://opengameart.org/content/20-sword-sound-effects-attacks-and-clashes) | StarNinjas | CC0 | slash-*, clash-* |
| [The Free Firearm Sound Library](https://opengameart.org/content/the-free-firearm-sound-library) (AR-15) | publicado por bart | CC0 | shot-* |
| [RPG Sound Pack](https://opengameart.org/content/rpg-sound-pack) | artisticdude | CC0 | draw-0 |

Descartados: los soldados de Vinish se descargaron y compararon lado a lado; tienen menos detalle que el operador actual. Kenney responde 403 a la descarga automática y ya no es necesario para los pasos. RedVeil (Sketchfab) exige iniciar sesión y sigue sin evaluar.

Lo que sigue es el registro previo a V61.

---

# Recursos gratuitos seleccionados tras el feedback de V59

Revisado el 27/12/2026. El usuario pide personajes 3D con mejor acabado, sin la máscara ni placas cúbicas del prototipo. Se priorizan recursos terminados con licencia comprobable. Investigar una página no equivale a haber descargado o validado el asset.

| Recurso | Licencia y evidencia | Uso propuesto y estado real |
| --- | --- | --- |
| [Kenney Impact Sounds](https://kenney.nl/assets/impact-sounds) | La página oficial identifica 130 efectos y CC0. | Banco de contactos concretos con variaciones. [ZIP oficial](https://kenney.nl/media/pages/assets/impact-sounds/87b4ddecda-1677589768/kenney_impact-sounds.zip). Descarga binaria pendiente: las herramientas locales fallan al resolver DNS. Importador preparado en art/import_kenney_steps.py; todavía no se han incorporado estas muestras. |
| [American Soldier Rigged, RedVeil studio](https://sketchfab.com/3d-models/american-soldier-rigged-5b1967e7f83547be8a1c3ae656ab1ad4) | La ficha declara CC Attribution, modelo riggeado y 9,7 mil triángulos. | Candidato para comparar un personaje táctico terminado con el actual. La calidad, el rig y las texturas aún no se verificaron en archivo. Obtener la descarga oficial y conservar atribución; no cargarlo directamente encima del rig existente. |
| [Quaternius Modular Character Outfits — Fantasy](https://quaternius.com/packs/modularcharacteroutfitsfantasy.html) | CC0; el sitio distingue una parte gratuita y el paquete completo. | Alternativa con topología preparada para animación si se elige una dirección más estilizada. No afirmar que todos los trajes son gratuitos ni mezclar su estilo con el táctico sin comparar. No descargado en esta iteración. |
| [Vinish: Soldiers](https://vinish.dev/free-3d-models/soldiers) | La página declara CC BY 4.0 y GLB con 17 huesos, Idle/Walk/Run. | Enlace directo disponible a la muestra, pero no se verificó el binario ni su aspecto. Evaluar como candidato, sin dar por mejores unos números de catálogo. No descargado. |
| [Poly Haven](https://polyhaven.com/license) | Recursos CC0, según su licencia oficial. | Materiales y escenarios; el juego ya usa su pavimento. No resuelve por sí solo la topología, el skinning o las caras del personaje. |

## Importar el banco real de Kenney

Descargar el ZIP de la página oficial y conservarlo en la Mac. Ejecutar desde el proyecto:

```sh
python3 art/import_kenney_steps.py ~/Downloads/kenney_impact-sounds.zip
```

El importador comprueba License.txt y extrae sólo las cinco variantes de concreto. Conserva los originales OGG y licencia en art/audio, convierte con ffmpeg a WAV mono de 24 kHz y actualiza dist/extraction/audio/footsteps.json. El runtime reproduce variaciones sin repetir inmediatamente la misma toma. No importa música ni todo el catálogo.

El código del importador se preparó y su ayuda se verificó; la importación del paquete real sigue pendiente del ZIP. No se deben etiquetar los pasos actuales como sonidos de Kenney.

## Reparación publicada mientras se obtienen nuevos archivos

V60 restaura el mapa de color PBR del modelo Grab3D que ya estaba autorizado en el proyecto y retira las superposiciones primitivas de V59. Se mantiene la anatomía/rig y el movimiento de V58. No se sustituyó el modelo por uno de los candidatos anteriores.

El paso actual sigue siendo material del proyecto: se eliminó una entrada silenciosa de 105 ms y la cola larga, se filtró y aplicaron fundidos. Son 180 ms, pico 0,38, nivel reducido y atenuación al agacharse. Los contactos de reajuste quieto dejan de sonar. Un banco de grabaciones reales es el siguiente paso; no confundir el recorte con una nueva grabación.

Limitaciones de esta sesión: búsqueda web disponible; descargas locales fallan con ENOTFOUND/could not resolve host. El intento de guardar una toma generada de Sound tampoco produjo archivos utilizables y no se incluyó en el juego. No reintentar ni regenerar esa toma para ocultar el fallo.

## V64
Incorporados: subfusil de OpenGameArt (CC0) y pistola de tevy.dev (CC0). Descartados: micro Uzi y Sten de OpenGameArt (sin texturas, menos detalle). No se encontró un soldado CC0 terminado mejor que el operador actual; se repintó su atlas.

## V90
Incorporados: objetivos de rostro y pieles del sistema de MakeHuman (CC0), combinados y pintados por `art/agent/build_faces.py` y `skins.py`. Los rostros son inventados; no reproducen a ninguna persona.

## V91

| Recurso | Licencia | Uso |
| --- | --- | --- |
| [Quaternius Universal Animation Library](https://opengameart.org/content/universal-animation-library) y [2](https://opengameart.org/content/universal-animation-library-2) | CC0 | Derribo, levantarse, una muerte, charla, brazos cruzados, sembrar, cosechar, reparar |
| [CMU Graphics Lab Motion Capture Database](https://mocap.cs.cmu.edu/) ([copia BVH](https://github.com/meshula/cmu-mocap)), tomas 90_18, 113_21 y 140_01; 127_05, 143_02 y 143_03 sólo como referencia | Uso libre, también en productos; no se pueden revender los datos | Caída de espaldas, reposo, desplome |

The data used in this project was obtained from mocap.cs.cmu.edu. The database was created with funding from NSF EIA-0196217.


## V92

Sonidos CC0 de OpenGameArt, recortados y convertidos en `dist/extraction/audio/`.

| Recurso | Uso |
| --- | --- |
| [Rain loopable](https://opengameart.org/content/rain-loopable) | `amb-rain` |
| [Ambient bird sounds](https://opengameart.org/content/ambient-bird-sounds) | `amb-birds` |
| [Crickets ambient noise](https://opengameart.org/content/crickets-ambient-noise-loopable) | `amb-crickets` |
| [Wind](https://opengameart.org/content/wind) | `amb-wind` |
| [Bird, cricket, frog and mosquito](https://opengameart.org/content/birdcricketfrog-and-mosquito-sounds) | `frog` |
| [Different steps](https://opengameart.org/content/different-steps-on-wood-stone-leaves-gravel-and-mud) y [100 CC0 SFX 2](https://opengameart.org/content/100-cc0-sfx-2) | `step-*`, `thunder` |

## V113

`gun-*`, `tail-*`, `far-*` y `boom` se generan con `art/build_v113_audio.py`. Los disparos usan como base `shot-*`, `smg-*` y `pistol-*`, ya incluidos; el resto es síntesis propia. No se descargó nada nuevo. `work-*` (salvo `work-paddle*`) se corta de grabaciones CC0 con `art/build_v117_audio.py`; fuentes en `art/audio/recarga-cc0/FUENTES.md`.

## Pasos y fuego (V144)

`step-grass-*`, `step-grassrun-*`, `step-wet-*`, `step-wade-*` y `amb-fire.m4a` son recortes de BigSoundBank, de Joseph Sardin, CC0: 1024 «Steps in the tall grass», 1843 «Running in the Tall Grass», 0690 «Shoes in the Water» y 0987 «Big Branching Fire #1». Se generan con `art/build_v144_audio.py`.

## Armas (V145)

`dist/extraction/armas.glb` sale de estos diez modelos, con `art/build_v145_armas.py` (Blender 4.5). Se cambió la escala y la posición, se separaron las piezas que se mueven y las texturas pasaron a 1024 px. Los que piden atribución llevan el nombre del autor.

| Arma en el juego | Modelo | Autor | Licencia |
| --- | --- | --- | --- |
| Subfusil Škorpion vz. 61 | [Submachine gun (Scorpion inspired)](https://opengameart.org/content/submachine-gun-scorpion-inspired) | **Kutejnikov** | [CC-BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| Escopeta IGA Coach Gun | [IGA Coach Gun](https://opengameart.org/content/iga-coach-gun-weapon) | **Vinrax** | [CC-BY 3.0](https://creativecommons.org/licenses/by/3.0/) |
| Revólver Colt Detective Special | [Detective Special revolver](https://opengameart.org/content/detective-special-revolver) | LonesomeDucky | CC0 |
| Fusil AKM | [AKM](https://opengameart.org/content/akm) | LonesomeDucky | CC0 |
| Mira | [Rifle scope](https://opengameart.org/content/rifle-scope) | LonesomeDucky | CC0 |
| Carabina M4A1 y Fusil Mk 12 SPR | [M4A1 assault rifle](https://opengameart.org/content/m4a1-assault-rifle) | nisu | CC0 |
| Escopeta recortada | [Double barrel shotgun](https://opengameart.org/content/double-barrel-shotgun) | Jean PFP | CC0 |
| Fusil Mosin-Nagant | [bolt_action_rifle_7_62](https://polyhaven.com/a/bolt_action_rifle_7_62) | Poly Haven | CC0 |
| Pistolas Walther P38 | [service_pistol](https://polyhaven.com/a/service_pistol) | Poly Haven | CC0 |
| Machete | [machete](https://polyhaven.com/a/machete) | Poly Haven | CC0 |

La IGA no trae texturas y las de la recortada no se usaron porque su origen no es claro: las dos llevan una veta de madera tomada del Mosin de Poly Haven y un acero liso propio.

## Muebles y materiales escaneados (V165)

Todos de [Poly Haven](https://polyhaven.com), licencia [CC0 1.0](https://polyhaven.com/license): se pueden usar, modificar y redistribuir. Cada uno está en `https://polyhaven.com/a/NOMBRE`. Se achicaron con `art/muebles/` (malla de cerca y de lejos con [meshoptimizer](https://github.com/zeux/meshoptimizer), MIT, que no se incluye; texturas a 512 o 1024).

- **Modelos** (`dist/extraction/muebles/`): `Barrel_01`, `GothicCabinet_01`, `Lantern_01`, `Rockingchair_01`, `ammo_box`, `barrel_03`, `bench_vice_01`, `drill_press_01`, `handsaw_wood`, `hanging_industrial_lamp`, `hanging_picture_frame_02`, `jug_01`, `lifebuoy`, `mantel_clock_01`, `medical_box`, `metal_jerrycan`, `metal_office_desk`, `metal_toolbox`, `metal_trash_can`, `old_bed_frame`, `old_military_compressor`, `old_military_crate`, `old_tyre`, `painted_wooden_bench`, `painted_wooden_cabinet_02`, `painted_wooden_chair_01`, `painted_wooden_chair_02`, `painted_wooden_table`, `planter_pot_clay`, `portable_generator`, `round_wooden_table_01`, `rusted_wheel_rim_01`, `small_oil_can_01`, `spinning_wheel_01`, `treasure_chest`, `vintage_cabinet_01`, `vintage_radio_transceiver`, `vintage_suitcase`, `vintage_wooden_drawer_01`, `watering_can_metal_01`, `wicker_basket_01`, `wicker_basket_02`, `wine_barrel_01`, `wooden_axe`, `wooden_bookshelf_worn`, `wooden_bucket_01`, `wooden_crate_01`, `wooden_crate_02`, `wooden_military_crate`, `wooden_stool_01`, `wooden_table_02`, `worn_metal_rack`.
- **Materiales** (`dist/extraction/city/PH_*`): `clay_roof_tiles_02`, `weathered_brown_planks`, `weathered_planks`, `rustic_stone_wall`, `cobblestone_05`, `medieval_red_brick`, `worn_corrugated_iron`, `white_rough_plaster`, `rusty_metal_sheet`, `grass_path_2`, `dry_mud_field_001`, `brown_mud_dry`.
- El cuadro lleva pinturas propias en lugar de la foto original; el banco se bajó a la altura de sentarse.
