# Riftblade · V165 local para MacBook Pro

Descomprimí el ZIP y abrí la carpeta Riftblade-Mac en tu editor. Necesitás Python 3.9 o posterior. Hacé doble clic en Iniciar.command o abrí Terminal en esta carpeta y ejecutá `python3 servidor.py`. El juego se abre en http://127.0.0.1:8787/ y sólo se sirve en esta Mac. Dejá la terminal abierta y usá Ctrl+C para cerrar. Si el puerto está ocupado, cerrá la instancia anterior.

Conectá el Nimbus a la Mac para usarlo acá. Iniciá una partida con el mouse y mové una palanca. X interactúa y recarga, L2 apunta o bloquea, R2 ataca, A salta. B agacha; corriendo, rueda; sostenido, cuerpo a tierra. Y cambia de arma; sostenido, cura. L1 instinto, R1 granada. Cruceta: ↑ linterna; sostenido, guarda el arma, ↓ mochila, ← agarrar, → mapa. El progreso se guarda por navegador y dirección. Las partidas de la versión publicada no se importan automáticamente.

## Teclado y mouse
Entrá en una partida y hacé clic en el escenario: ese primer clic captura la cámara sin atacar. Mové el mouse para mirar; Esc libera el cursor y pausa. Usá CONTINUAR para retomar y hacé clic otra vez para capturarlo. Si el navegador no admite la captura, mantené un botón y arrastrá para mirar.

WASD mueve, Espacio salta, Shift esquiva y Z agacha. Clic izquierdo ataca con el arma equipada. Clic derecho sostenido apunta con la carabina o bloquea con la katana. X cambia de arma, R recarga, F interactúa y M cura. Tab abre y cierra el mapa; Q alterna la mira y C alterna el bloqueo. La guía también está en Ajustes de juego.

## Desarrollo
El punto de entrada es dist/index.html. La lógica está en dist/extraction/game.js. Editá los archivos y recargá el navegador. El servidor sirve sólo dist. Las pruebas son opcionales y se ejecutan con Node 24 mediante `node --test tests/*.test.mjs`.
La base es V55 (b2c6533e48b3195f831e7f25d9486ec86d34e4c2). V56 adapta el HUD al uso activo del mando, mueve el armamento a la derecha, indica el estado de R1 y muestra L1 al interactuar. Los cambios locales no se publican automáticamente.

V57 agrega captura opcional del mouse, apuntado/bloqueo con clic derecho, mapa con Tab y guía de teclado. Se conserva la alternativa de arrastrar si la captura falla. Verificación automatizada completada; revisión visual en el navegador de esta Mac pendiente.

## Nimbus: si un botón no responde o abre el menú
Abrí Ajustes de juego, buscá Asignación Nimbus y elegí la acción. Pulsá ASIGNAR BOTÓN con el mouse, soltá todos los botones del mando y presioná el botón una vez. Soltalo antes de continuar. La asignación queda guardada en este navegador. Podés repetirlo para los demás botones o restaurar la configuración original.

El panel muestra el nombre del mando y los últimos índices de botón recibidos. La pausa indica si proviene del mando o de una pérdida de foco de la ventana. Si L1 causa una acción del sistema y no aparece como botón del juego, la calibración no puede interceptar un evento que el navegador no recibe.

V58 también revisa el agachado de jugador y enemigos, el apoyo, el agarre y los límites de codo/rodilla. La comparativa de geometría está en art/reviews/crouch-v58.png; los recursos evaluados están en art/RECURSOS.md. La asignación física de tu Nimbus y la presentación en WebGL requieren una prueba local.

## V59 · Rediseño ORIÓN
Nuevas paletas y equipo para operador y enemigos, máscara/visor, protecciones y mochila, katana original y modificaciones visuales de la carabina. Sigue siendo un juego web para Nimbus. No requiere instalar un motor ni descargar herramientas para jugar.

Para retomar el desarrollo con otro modelo: leer CONTINUAR.md y la sección activa de ROADMAP.md. La fuente del diseño está en dist/extraction/field-design.js y sus exports reutilizables en art/exports. Ver art/DESIGN.md para generar modelos y comparativas. Hay 82 pruebas que pasan; la revisión en partida WebGL y con el Nimbus físico sigue pendiente.

## V60 · Reparación tras la prueba
Se retiraron la máscara y el equipo cúbico de V59, se restauraron las texturas del personaje y se conservaron los movimientos de V58. Pasos más cortos y discretos; los reajustes quietos ya no disparan sonido. Hay 88 pruebas que pasan. Ver art/FREE-ASSETS.md para los recursos gratuitos seleccionados y el importador de pasos Kenney; esos recursos nuevos aún no están descargados.

## V61 · Armas, botín y sonido reales
Katana, estoque, escudo, cajas militares, tambores y estatuas de Poly Haven; disparos, cortes, choques y pasos grabados de OpenGameArt (todo CC0). El botín se distingue por su forma y por un haz con el color de su rareza. Salir y volver al refugio sin botín ni bajas ya no da experiencia, y las paredes finas detienen cortes y visión. El servidor local ya no corta conexiones durante la carga.

## V62 · Mejora de armas y extracción disputada
En la armería del campamento podés mejorar la hoja y el arma principal hasta +7 con materiales; desde +4 hace falta taller nivel 1 y desde +6, nivel 2. Cada nivel suma 6 % de daño y la hoja gana aura en +3, +5 y +7. Si perdés la última copia de un arma especial, perdés su nivel.
(La extracción disputada se retiró en V83: se vuelve caminando al campamento o se guarda en un puesto liberado.)

## V63 · Combos y cancelaciones
Un corte que impacta se puede cancelar con impulso, salto o bloqueo; si falla, hay que esperar la recuperación. Tras cancelar en el suelo el impulso es un paso corto y permite cortar enseguida. El rango (D a S) sube al variar pared, rebote, impulso y salto antes de cada golpe; repetir lo mismo rinde cada vez menos. Cada rango suma 4 % de daño y devuelve algo de energía. Recibir un golpe baja un rango. El mejor rango da XP al extraer.

## V64 · Armas, vestuario y colisión
Dos armas nuevas y libres en el banco de equipo: Subfusil UT-12 (ráfaga rápida, corto alcance) y Pistolas gemelas P-9 (no pierden precisión en el aire). Los enemigos llevan carabina o subfusil y dos vestuarios: regulares y milicianos.

## V83 · Campamento en el monte

El refugio es ahora un campamento escondido en el monte, al sur: una capilla abandonada, un container, un toldo, una carpa y una antena de radio, con cerco de alambre. Se entra y se sale caminando por un sendero de unos 60 metros. El container es el depósito, el banco bajo el toldo es el equipo y la mesa de radio son las operaciones. Las mejoras ya construidas se conservan y aparecen en su lugar.

Al izar una bandera, salir del círculo pausa el izado y no lo hace retroceder.

## V85 · Vecinos con nombre y oficio

Diez vecinos con historia propia y tres pedidos encadenados cada uno. Silvio, el baqueano, está desde el principio junto al fogón del campamento; los otros nueve aparecen al liberar su lugar. Acercate y hablales con el botón de acción. El primer pedido cumplido abre su oficio y los siguientes lo mejoran. En el mapa, los pedidos se ven en verde.

## V86 · Cuerpo femenino y habilidades

Las vecinas tienen su propio cuerpo y peinados, y en los pueblos libres ahora vuelve gente variada.

Hay ocho habilidades que suben solas al usarlas, hasta nivel 50, y no se pierden al caer: Puntería, Machete, Sigilo, Rebusque, Curación, Herrería, Pesca y Cocina. Se ven en el campamento, pestaña del operador.

Pesca: buscá las cañas en la orilla (puntos celestes del mapa). Acción para tirar la línea; cuando dice ¡PICÓ!, acción de nuevo. El pescado se asa en el fogón del campamento. Comerlo ahí da vida máxima por 20 minutos; en el campo, el botón de curar lo usa cuando no quedan vendajes.

## V87 · El centro, rehecho

La ciudad vieja del centro (torres, pasarela, avenida de asfalto) ya no está. En su lugar está el paraje La Estación: vías con dos vagones, estación de tren, escuela rural, almacén, posada, depósito y casas con galería. Las ruinas del norte son ahora de piedra, con el pasto comiéndose los pisos.

## V88 · Enemigos en equipo y Barrio Este

- El Barrio Este ahora son casas bajas con galería; las estatuas góticas dejaron lugar a la pirámide de la plaza y a un reloj de sol.
- Los enemigos piden ayuda, se reparten la búsqueda, revisan si encuentran un cuerpo, suben a los primeros pisos, avanzan cuando recargás y se repliegan heridos. Lo que gritan aparece como subtítulo.

## V89 · Fauna y caza

Hay carpinchos en las orillas, ñandúes en los campos y yacarés al borde del agua. Los dos primeros huyen en manada: acercate agachado. El yacaré solo ataca si te arrimás. Con F (o el botón de acción) se faena, y la carne se asa en el fogón. Oficio nuevo: Caza.

## V155 · manos libres

- **Guardar el arma**: tecla **4**, o **↑ sostenido** en el mando. La larga queda en la espalda, las cortas en la cintura y el machete en su vaina.
- **Sacarla**: apuntá, atacá o cambiá de arma. También repitiendo el mismo botón. El primer toque de disparo sólo la saca.
- Con las manos libres corrés un poco más rápido, y con el uniforme de ellos podés pasar más cerca sin que sospechen.

## V154 · los compañeros pelean y suben a la canoa

- **Pelean de verdad**: entran cuando te ven, cuando atacan a cualquiera de los tuyos o cuando tirás sin silenciador. Se acercan hasta donde su arma sirve, recargan a cubierto y no se alejan demasiado de vos. Si matás en silencio y nadie se da cuenta, siguen callados.
- **Suben a la canoa**: quienes te siguen caminan hasta ella y se sientan; entran los tres y el perro. Esperalos un momento antes de remar. Tiran desde su lugar y bajan con vos. Si los hieren a bordo, llevalos a la orilla para levantarlos.

## V153 · pulpería, guitarra y chicos

- **Pulpería del Camino**, al final del camino de La Estancia, a unos 80 m del campamento. Está en el mapa y abre desde el primer día, de 7:30 a 1:00. Braulio Acosta sirve un guiso que te deja entero, vende vendas y balas, compra pescado y cueros, y cuenta lo que se comenta. Te podés sentar.
- **Guitarra**: desde las 17 en la pulpería, y de noche en el fogón de los pueblos de nivel 3 o más. Se oye desde donde está quien toca.
- **Chicos**: vuelven a los pueblos libres desde el nivel 2. De día juegan a la mancha. Si hay peligro corren adentro; nadie puede apuntarles ni lastimarlos.

## V152 · los pueblos vuelven a vivir

Cada lugar que liberás cambia a la vista cuando lo reconstruís desde el mástil:

| Nivel | Qué hacen los vecinos |
| --- | --- |
| 1 | Sacan los alambrados, prenden el fogón y tienden la ropa |
| 2 | Limpian los escombros y abre el puesto de la huerta |
| 3 | Luces en el fogón y puesto de almacén |
| 4 | Rellenan los pozos, voltean los muros rotos y ponen la mesa larga |
| 5 | Banderines celestes y blancos |

- **De día hay feria** (7:30 a 18:30). La huerta compra pescado y carne, y vende vendas. El almacén vende balas y granadas, y compra cueros. Cada trato, dos veces por día y por pueblo.
- **De noche hay ronda** (19:00 a 1:00). La gente se sienta al fogón y charla; siempre queda un lugar para vos y tu mate. Si llueve o hay peligro, no.
- El fogón del pueblo también sirve para cocinar.
- **Si perdés el pueblo, se pierde todo eso** y vuelven los alambrados.
- Las bolsas de arena se quedan: sirven de cobertura si atacan.

## V151 · los que sacaste vuelven

- **Vicente, Lidia y Tito siguen con su vida.** Un rato después del rescate llegan al campamento y avisa la radio. Cuando liberás su pueblo, vuelven a su casa: Puerto Seco, Barrio Este y El Obraje.
- **Se acuerdan de vos**, y de si los levantaste cuando cayeron.
- **Cada uno da lo de su oficio:** pescado, vendas o repuestos. La primera vez, el doble; después, cada 25 minutos de juego.
- **Preguntales si saben algo:** Vicente sabe de la lancha, Lidia de una caja enterrada y Tito de los camiones. Lo que cuentan queda en el mapa.
- **A quien ya salvaste no lo encierran de nuevo.** En la celda puede haber otra persona.
- Corregido: Lidia se veía como un hombre con barba, y al hablar con dos vecinos juntos contestaba el equivocado.

## V150 · persiguen al vecino

- **Primero lo tienen que ver.** Agachados, de noche o en el pasto alto pueden salir sin que nadie se entere.
- **Si lo ven, salen dos detrás de él**, y un tercero más tarde. Los vigías y los jefes no dejan su lugar.
- **Cubrirlo es tirarles:** el que recibe un tiro tuyo, o te tiene encima, se da vuelta contra vos.
- **El vecino se cuida solo:** mientras peleás quieto se mete atrás de algo; cuando avanzás, corre con vos.
- **Si cae, tenés 45 segundos para levantarlo.** Si no, vuelve a la celda y se puede volver a buscar.
- Para que quede libre hay que sacarse de encima a los que lo siguen.

## V149 · el calabozo y la bodega

- **Calabozo, abajo del galpón del Casco del Estero.** Hay un vecino preso. La llave la tiene el carcelero; si no, el candado se vuela de un tiro, con ruido. El vecino sale atrás tuyo y, lejos del galpón, te marca la bodega.
- **Bodega, abajo del galpón del Astillero Viejo.** Ahí está la nafta de la lancha. Se vacía en silencio (6 segundos quieto) o se prende de un tiro o con una granada: hay menos de dos segundos para salir. La lancha no patrulla por 45 minutos de juego.
- **Dos rumores nuevos** en la ronda de mate llevan a cada lugar.
- **Los cajones se ven del tamaño que cubren.** Antes medían 34 cm y frenaban balas hasta 1,10 m.

## V148 · pelear en el túnel

- **Abajo se cubren.** Los guardias usan las esquinas y las bolsas de yerba, se agachan, asoman y tiran. Si te pierden, revisan el túnel.
- **Faroles y lámparas se rompen de un tiro**, donde apunta la mira. Queda más oscuro, pero el ruido los pone en alerta.
- **Llevan linterna abajo:** se los ve venir por la luz.

## V147 · bajo tierra y a oscuras

- **Sótano de Pueblo Viejo.** Se baja por atrás de la primera casa. Ahí se escondían los vecinos: catres, frascos en los estantes y, sobre la mesa, el plano del túnel.
- **Túnel del contrabando.** Pasa por debajo del muro del fuerte y sale en el patio. La boca de afuera está tapada con tablas, entre las ruinas de un rancho al oeste. Abajo hay dos guardias. Sirve para el golpe como cuarta entrada y también para escapar.
- **Galpón del Puerto Seco.** Afuera, en la pared del este, está la llave de luz. Si la bajás, adentro no te ven de lejos, pero al rato uno va a subirla.
- **Los enemigos usan las escaleras:** si te ven bajar, bajan. Los perros y los de escudo esperan arriba.
- Abajo está oscuro a cualquier hora: la linterna se prende sola y se apaga al agacharte.

## V146 · todo en su lugar

- **Ninguna caja en medio de la nada.** Las que estaban sueltas ahora se apoyan en una pared, un alambrado o un parapeto, o tienen una escena propia del lugar: bote de pescador en la orilla, toldo o troncos en el monte, ruinas o carga en los pueblos.
- **Pasto alto junto a cada campamento** y cerca de los puestos. Agachado ahí no te ven. Si uno pasa al lado, podés agarrarlo o rematarlo desde adentro.
- **Al que falta lo extrañan.** Si volteás a un guardia en silencio y tiene compañeros cerca, después de un rato uno va a buscarlo. Si ve el cuerpo, da la alarma. Si lo escondiste, queda solo, duda y se vuelve.
- **Esconder el cuerpo:** ← en el mando o V. Una marca muestra el escondite más cercano y el cartel avisa cuándo ya no se ve.
- **Premios con motivo.** El oficial lleva lo suyo encima, el vecino rescatado te deja lo que guardaba y la transmisión interceptada nombra un depósito que existe, con su marca en el mapa.

## V145 · armas de verdad

- **Todas las armas de fuego y el machete son modelos nuevos**, hechos por artistas y gratuitos: Carabina M4A1, Fusil AKM, Subfusil Škorpion vz. 61, Fusil Mosin-Nagant, Escopeta IGA Coach Gun, escopeta recortada, Revólver Colt Detective Special, Pistolas Walther P38 y machete de monte. También la mira.
- **Nombres reales.** Las de los jefes conservan de quién eran: «Fusil AKM del Campanero».
- **Los invasores llevan AKM**, además de Škorpion, escopeta y Mosin según el soldado.
- Las manos se ajustaron a cada arma. Se mueven el cargador, el cerrojo, el tambor, los caños y la corredera de las pistolas.
- Los íconos de la pantalla tienen la silueta de cada arma. Daño, cadencia, munición y sonidos no cambiaron.
- Créditos: Škorpion de Kutejnikov (CC-BY 4.0) e IGA Coach Gun de Vinrax (CC-BY 3.0), adaptadas. El resto es CC0; la lista está en `art/FREE-ASSETS.md`.

## V144 · Las tres armas a mano

- **Y** pasa de la larga a la corta. **Y dos veces rápido**, el machete; con el machete afuera, **Y** vuelve a la última arma de fuego. **R3**, en los mandos que la tienen, va directo al machete. Y sostenido sigue curando.
- Teclado: **1** larga, **2** corta, **3** machete, **X** igual que Y. En pantalla táctil se tocan las armas de abajo.
- Abajo se ven las tres, cada una con su botón.
- El sable suena sólo al sacar el machete. Cada arma de fuego tiene su sonido al empuñarla y los avisos usan un golpe corto.
- Armas repasadas: miras y empuñaduras apoyadas en el riel, tintes sobrios, metal que se distingue, culatas, subfusil y revólver redondeados, y la recortada del Astillero con caños cortos.
- Pasos nuevos en pasto (caminando y corriendo) y en agua (orilla y hondo), y crepitar del fuego por distancia. Grabaciones de Joseph Sardin, [BigSoundBank](https://bigsoundbank.com), CC0.

## V143 · Estero vivo

- **Crecidas**: con las lluvias largas el agua sube de a poco, quedan charcos y por el bajo se camina más pesado; la canoa sube con el agua y pasa donde antes tocaba fondo. Después baja sola.
- **Incendios de pajonal**: con el pasto seco, una granada puede prenderlo. El fuego corre a favor del viento, se corta en el agua, los caminos y los lugares poblados, y la lluvia lo apaga. Quema, hace humo que tapa la vista y espanta animales; los enemigos lo esquivan. Lo quemado queda negro un buen rato y no esconde a nadie.
- **De vez en cuando se prende solo**, lejos y con aviso por radio. No es una misión ni agrega marcas al mapa.
- **Rayos**: en las tormentas se ven caer, siempre lejos tuyo.
- **Bancos**: los de la capilla del campamento estaban al revés. En las capillas y la iglesia te sentás siempre mirando al altar.

## V142 · Capillas y marcas que llevan a algo

- **Rezar**: con el botón de acción frente al altar, en la capilla del campamento, la iglesia de Pueblo Viejo, la capilla de San Roque (camino del sur) y la gruta de la Virgen de los Esteros (al este del campamento). Te arrodillás unos segundos; quedás en paz: pulso más firme por diez minutos y algo de vida.
- **La cruz**: crucifijos tallados sobre los altares y cruces latinas en los techos.
- **Dos misiones nuevas**, que aparecen de vez en cuando por radio: quieren prender fuego la capilla de San Roque, o romper la imagen de la gruta. Trabajan mientras nadie los molesta. Si la puerta prende, se apaga con acción. Si no llegás, los vecinos la arreglan con el tiempo.
- **Marcas del mapa**: en el golpe al fuerte cada marca cae donde hay algo: la cosa que buscás, la entrada que abre y, al salir, un lugar tuyo. El oficial de una caza y la caja de una misión ya no desaparecen si te alejás. Juntar metal marca una caja con metal.

## V141 · Caza, fogones, animales y autos nuevos
- **Animales rehechos.** Carpincho, ñandú y yacaré tienen cuerpo de una sola pieza con pelo, plumas o placas, patas con articulaciones, y pastan, miran, trotan y galopan. El yacaré abre la boca antes de morder.
- **Dos animales más.** El ciervo de los pantanos anda de a dos cerca del agua, y el macho lleva cornamenta: es el más desconfiado. El chancho del monte vive entre los árboles y, si lo herís de cerca, embiste.
- **Cueros.** Faenar da carne y cuero. En FABRICAR EQUIPO, dentro del campamento, se cosen alforjas más grandes (dos veces, +3 lugares cada una), botas que hacen menos ruido y el coleto.
- **El perro caza.** Desde TUYO agarra rastros si caminás despacio, te espera y marca la presa. Apuntá y tocá ← (V en teclado) para que dé la vuelta y la levante hacia vos. Desde COMPAÑERO sujeta carpinchos y ñandúes. Al yacaré no se le acerca.
- **Cualquier fuego sirve.** En los campamentos vacíos o despejados, parate mirando el fogón o el tacho: si está apagado lo prendés y si está encendido cocinás o lo apagás. Con lluvia tarda más y de noche la luz te delata.
- **Vehículos nuevos.** Sedán, rural, un tres puertas y dos camionetas, con chapa curva, vidrios que dejan ver el interior, óxido, tierra y reflejos. Los camiones, el blindado y los autos quemados también cambiaron de pintura.

## V140 · Tu perro y más caballos

- Hay un perro suelto entre el campamento y el muelle. Al principio se escapa: dejale comida (1 suministro), alejate despacio y esperá. Con varias comidas se deja tocar, y después te elige y le ponés nombre.
- Te acompaña sólo si se lo pedís: a pie, junto al caballo o en la proa de la canoa. Si no, espera al lado del fogón.
- Te avisa cuando huele enemigos y apunta hacia ellos. Cuando ya es tu compañero, apuntá a uno y tocá ← (V en el teclado) para mandarlo: lo agarra unos segundos. Cuando te es leal, también te lleva hasta cosas tiradas.
- No muere: si cae, lo curás; si no llegás, vuelve al campamento y descansa.
- Cada caballeriza tiene dos caballos para elegir, diez en total. El cartel dice para qué sirve cada uno. El de tiro lleva 4 espacios más en las alforjas.
- Los cascos suenan más bajo.

## V139 · La lancha y la canoa del muelle

- La canoa del campamento espera junto al muelle de atrás. Si la dejaste lejos, vuelve sola en la próxima salida desde el campamento. Si tiene carga, se queda donde la dejaste.
- La lancha que patrulla el riacho es otra: consola con timón, toldo, dos motores, reflector, chapa en la proa y tambor de nafta.
- Van dos soldados: uno al timón y otro en la proa.
- Se puede romper a tiros o con granadas. El punto débil es el tambor rojo de atrás; después, los motores. El casco aguanta mucho más.
- A media vida echa humo y va más lenta. Al final explota, se prende fuego y se hunde. La carga aparece en la orilla. Más adelante vuelve a pasar otra.

## V138 · Tres armas y compañeros
**Tres armas a la vez:** una larga en la espalda, una corta en la cintura y el machete. Cada arma de fuego guarda sus propias balas, y equipar una que encontraste sólo reemplaza a la del mismo tipo.

- Mando: **Y** pasa del arma de fuego al machete; **dos toques rápidos de Y** cambian entre la larga y la corta. Si tu mando tiene clic en la palanca derecha, también sirve.
- Teclado: **1** larga, **2** corta, **3** machete. X hace lo mismo que Y.

Los nombres de las armas dicen qué son, y cada una cuenta para qué sirve y de quién era.

**Compañeros, sólo si los pedís:** acercate a un vecino de un pueblo libre o del campamento y hablale. Podés pedirle ayuda a uno o a varios de los que están al lado, hasta tres. De cerca les das órdenes: seguime, esperá acá, cubrime o volvete a tu casa. Con el silbido vuelven todos.

- Te copian al agacharte y no tiran hasta que empiece la pelea.
- Si uno cae, acercate y levantalo. Si no, al rato se vuelve a su casa.
- Si caés vos y hay uno de pie cerca, te levanta. No pasa dos veces seguidas.
- Montado y quieto, podés subir a uno en ancas.
- Si te ponés el uniforme de la guardia, te esperan afuera.

## V137 · El golpe al arsenal del fuerte
Con un lugar libre y un rato de calma, Silvio te cuenta por radio que en el Fuerte del Paso llenaron un depósito de fusiles. En la radio del campamento está el plan, con tres maneras de entrar; con preparar una alcanza y no hay reloj:

- **Por el desagüe:** con la cizalla que hay en el puerto cortás la reja del lado este.
- **Por la puerta grande:** con el uniforme del Vivac de la Cumbre. Te lo ponés desde la mochila, cerca del fuerte. Caminá, no apuntes y no te arrimes a los oficiales ni a los perros. Si te reconocen, lo perdés y hay que buscar otro.
- **Por el muro flojo:** con la dinamita del obraje volás un tramo del muro oeste.

Adentro, en la planta baja del torreón, forzás el depósito y decidís: repartir las armas entre los vecinos, quedarte con lo mejor o volarlo todo. Después hay que salir y alejarse. Si caés o te vas sin abrirlo, podés volver a intentarlo con lo que te quede.

## V136 · El comandante Sarmel
La ocupación tiene quien la mande. Después de tu primer golpe de verdad, el comandante Sarmel se entera de que existís y empieza a hablarte por radio, muy de vez en cuando, sobre lo que hiciste: lo que liberaste o perdiste, a quién volteaste, cómo peleás.

Te lo cruzás tres veces, bien separadas. Primero va de visita a un campamento y los vecinos te avisan; si no vas, se va. Después sale él a buscarte. La última vez se encierra con su guardia en un lugar ocupado. Las dos primeras, si lo vencés, escapa herido entre el humo y deja su equipo. En la tercera se rinde: podés entregarlo a los vecinos (nadie ordena ataques por un buen rato) o dejarlo ir (los tres ataques siguientes te llegan avisados). Más adelante otro toma el mando y el mundo sigue.

## V135 · Encuentros en el camino y pedidos de los vecinos
En los ratos tranquilos te podés cruzar con gente cerca de los caminos. No hay cartel ni marca: te llaman cuando pasás, y podés seguir de largo. Son seis: una familia con el carro roto, un mercachifle, alguien que pide ayuda (a veces es una trampa, y la venda lo delata), una mujer que despide a su hermano, un soldado de ellos que se rinde y un vecino que necesita compañía hasta tu campamento o un pueblo libre. Varias decisiones vuelven más tarde: gente que se muda al campamento, paquetes, un aviso antes del próximo ataque o un reproche por radio.

Mirta Ojeda, en el campamento, y un vecino en cada lugar libre te hacen pedidos: pescado crudo, carne, porciones asadas, metal, una carta o una caja de remedios para otro pueblo. No tienen reloj y se ven en el mapa; podés llevar hasta cuatro juntos. Cada tres favores en un pueblo, su defensa mejora. Las charlas ahora se leen abajo, sobre la escena.

## V134 · Le tiran al del mangrullo, y todo con más calma

- Si te asomás un par de segundos en el mangrullo durante un ataque, te descubren; si disparás sin silenciador, antes. Hasta tres atacantes se quedan lejos y te tiran; el resto sigue avanzando.
- Agachado, las tablas y el cuero de la baranda te cubren. Si te pierden de vista unos segundos, vuelven a lo suyo. De noche y sin linterna les cuesta más verte.
- Después de una pelea o una novedad pasa un minuto sin misiones ni ataques nuevos. La primera misión tarda al menos 75 segundos y entre una y otra hay dos minutos y medio; cada una dura 7 minutos.
- Las patrullas de refuerzo llegan cada 60 a 150 segundos según la alerta, de más lejos, y nunca antes de 50 segundos después del último tiroteo.
- Entre oleadas hay unos 20 segundos para recargar. Los ataques a pueblos, los convoyes y los rumores también se espaciaron.

## V133 · El mangrullo en los ataques

- Cuando atacan el campamento, desde arriba del mangrullo se marca solo a cada atacante a la vista, también apuntando o disparando. Llega a 64, 80 o 96 m según el nivel.
- La marca dura 40 segundos después de perderlos de vista, así que sirve al bajar.
- Si no elegiste misión, defender el campamento va primero en el mapa.

## V132 · El mangrullo se usa

- El mangrullo del campamento tiene escalera vertical del lado de adentro, piso firme y barandas: se sube y se baja como en las atalayas.
- Los platos del enlace de radio y de la antena del Puesto de Radio miran para donde corresponde.

## V131 · Misiones y mapa claros

- Aceptar una misión ya no reemplaza la que seguís: se suma a la lista. Tampoco la tapa un pedido por radio.
- Mapa: lista de misiones numeradas a la derecha. Se elige cuál seguir con clic, 1–9, flechas y Enter, o cruceta y A.
- Mapa limpio por defecto; Y (mando) o V (teclado) muestra u oculta los detalles.
- El minimapa es redondo y gira con vos; arriba hay una brújula con el rumbo de la misión.
- Granadas y botiquines, con número, ícono y botón, al lado del arma.

## V130 · Atalayas y trabajos del sur

- Las nueve atalayas tienen vigía. Si te mantiene a la vista unos segundos, golpea el riel y los de alrededor vienen a buscarte. Eliminarlo o aturdirlo antes corta la alarma; de espaldas se lo puede eliminar en silencio. Trepar no hace ruido; deslizarse, sí.
- Con la atalaya vacía, quedarse quieto arriba otea: marca por dos minutos a los enemigos a la vista, en el mundo y en el mapa.
- Isidro, Norma y Ceferino dan trabajos que se renuevan después del primer favor: otear desde una atalaya, llevar una bolsa de arroz a otro lugar libre y levantar tres espineles en canoa.

## V129 · Suben a buscarte

- Los enemigos a pie rodean la atalaya y suben por la escalera aunque lleguen por detrás o queden justo debajo del jugador.

## V128 · Fin del congelamiento

- Al liberar el Obraje, la Arrocera o el Astillero llega un vecino con oficio propio, pero su puesto no existía: dibujarlo fallaba en cada cuadro y congelaba la imagen, con el minimapa vivo. Los tres ya tienen su puesto.

## V127 · Escaleras de mano

- Las nueve atalayas cambian la escalinata maciza por una escalera de mano fina y vertical. Se agarra caminando hacia ella: adelante sube, atrás baja, B (o Shift) desliza y A (o Espacio) suelta. En la escalera no se puede disparar.
- Los enemigos a pie también suben; perros y escuderos no.
- Registro de fallas: si el juego se traba, anota la causa en la consola del servidor local (`/falla?…`) y en el navegador. No sale de esta computadora.

## V126 · Vínculo, alforjas y canoa nueva

- **Vínculo**: el caballo pasa de arisco a manso, compañero y leal al andarlo, darle de comer y cepillarlo. Cada paso le da más vida, aliento, temple y alcance del silbido; desde compañero vuelve solo después de asustarse. Con otro caballo se empieza de nuevo.
- **Cuidados**: al lado del caballo, ← en el mando o V en el teclado. Darle de comer gasta un suministro y lo cura; cada cuidado suma una vez cada cuatro minutos.
- **Alforjas**: de 4 a 10 espacios. Se cargan desde la mochila estando cerca, y reciben solas lo que ya no entra. Si matan al caballo quedan ahí, marcadas en el mapa. Al volver al campamento se descargan solas.
- **Canoa y lancha**: cascos nuevos, cerrados y con espesor; el agua se corta con su forma exacta. Remadas grabadas de verdad (BigSoundBank, CC0).

## V125 · Caballo nuevo

Modelo realista con crin, cola y cabezada, en cinco pelajes: zaino, alazán, tordillo, bayo y oscuro, uno por caballeriza. Basado en "Arabian Horse" de Grab3D (CC0). Detalle en `art/horse/FUENTE.md`.

## V124 · Caballos robados

- **Empezás sin caballo.** Los tienen los invasores en cinco caballerizas, marcadas con una herradura roja en el mapa: La Estancia, Barrio Este, Casco del Estero, La Arrocera y Cuartel Norte. Cuanto más peligroso el lugar, más rápido o resistente el caballo.
- **Robarlo:** acercate caminando. Si corrés, rodás o disparás al lado, relincha y te delata. Acción (X · F) suelta el cabestro: quedate quieto un momento y montás.
- **Puede morir.** Las balas le pegan a él casi tantas veces como a vos, y las granadas también. Su estado aparece donde dice OPERADOR. Fuera de peligro se recupera de a poco; en el campamento, del todo.
- **Si lo matan, o caés en una salida, lo perdés:** hay que robar otro. La caballeriza de donde salió tarda 15 minutos en tener uno nuevo. Tenés uno por vez.
- **Sonido:** cascos en tierra y en pasto, relinchos y resoplidos de grabaciones reales (BigSoundBank, CC0).

## V123 · A caballo

Desde la V124 el caballo se roba (ver arriba).
- **Montar y bajar:** acción (X · F) al lado. Al bajar queda donde lo dejaste y se guarda con la partida; si volvés al campamento y quedó lejos, aparece en el palenque. No entra al campamento.
- **Andar:** la palanca o WASD marcan hacia dónde. Va al trote; **B** (Shift) galopa mientras tenga aliento, que es la barra celeste. Parado, **B** (Z) alterna entre trote y paso; al paso casi no se oye. **A** (Espacio) salta con envión: pasa cercas bajas.
- **Tirar montado:** apuntá y dispará; a más velocidad, menos precisión. A tus espaldas no llegás. No hay machete desde la montura.
- **Atropellar:** a buena velocidad volteás al que esté adelante, y el caballo pierde envión.
- **Se asusta:** si te pegan varios tiros seguidos te tira y huye. **Silbale** con H, o con ← si no hay nadie para agarrar, y viene desde hasta 190 m. Ojo: el silbido también lo oyen los enemigos.
- Por agua honda no pasa: para eso está la canoa. En el mapa se marca con una herradura.

**Modelos:** blindado de ocho ruedas nuevo; piedras y montículos con sombreado suave.

## V122 · Defensas, vehículos y mando
**Defensas del campamento** (panel CAMPAMENTO, apartado DEFENSAS; tres niveles cada una):
- **Tranquera reforzada:** parate al lado y apretá acción para cerrarla o abrirla. Cerrada no pasa nadie: la patrulla manda gente a golpearla hasta que cede. Vos podés saltarla.
- **Latas en el alambre:** mientras dos golpean, otro corta el alambre por un costado. Con latas suena y el mapa marca el lado; sin ellas te enterás tarde.
- **Parapetos:** bolsas de arena para cubrirte agachado, una posición más por nivel.
- Terminado el ataque, se arregla todo sin costo.

**Mando, como en los shooters que ya jugás:** X acción y recarga · B agacharse, corriendo rueda, sostenido cuerpo a tierra (si rodás y lo seguís apretando, terminás tendido) · Y cambia de arma, sostenido cura · L1 instinto · R1 granada · ↑ linterna · ↓ mochila · ← agarrar · → mapa. La pausa es el botón de menú; la mochila también detiene el juego. Apuntando, B agacha en vez de rodar. El teclado no cambió.

**Modelos nuevos:** sedán en dos colores, camioneta, autos quemados, camión militar (entero, con lona y quemado) y el perro, con una sola piel y patas articuladas.

## V121 · Encuentran el campamento

- **Patrullas:** cuando el campamento ya tiene vecinos y varias construcciones, cada 25 a 40 minutos de salida puede encontrarlo una patrulla. Un refugio chico pasa desapercibido. Volver con la alarma al máximo adelanta la siguiente.
- **Aviso:** 2 minutos, y 1 más por cada nivel de Mangrullo. Se ve la cuenta y la marca roja en el mapa. Si los esperás adentro, llegan antes.
- **La pelea es ahí mismo:** vienen por el sendero; si el campamento es grande, una segunda oleada llega por el camino del muelle. El que pierde de vista a todos entra a registrar los rincones.
- **Los vecinos defienden** con palas, rastrillos y machetes; cada nivel de Placas y blindaje suma machetes. Compran tiempo: solos no le ganan a los fusiles. Heridos, se recuperan.
- **Si ganás:** materiales, experiencia y lo que dejaron. **Si perdés o no llegás a tiempo y no aguantan:** se llevan la cuarta parte del depósito (15 de cada material como máximo) y la cosecha. Nunca se pierden construcciones, vecinos ni equipo guardado.
- Si caés adentro, la mochila queda afuera de la tranquera.

## V120 · El campamento crece

- **Vecinos que se quedan:** al completar un rescate, esa persona se viene a vivir al campamento si hay techo. Sin lugar, hasta cuatro esperan y llegan apenas construís. Hay lugar para 2, y 2 más por cada nivel de Ranchos (8 en total). Trabajan, conversan y te hablan si te acercás.
- **Tres construcciones nuevas**, de tres niveles: **Ranchos** (barro y paja), **Huerta** (4 suministros por día y por nivel, con un vecino por nivel) y **Mangrullo** (los rumores llegan 1 minuto antes por nivel).
- **La huerta** crece mientras estás afuera y se cosecha sola al volver. Junta como mucho dos días.
- **El taller se amplía a la vista:** techo de chapa en el nivel 2 y fragua con yunque en el 3.
- **El lugar cambia de nombre** según su tamaño: refugio, campamento, paraje y comunidad.
- Las partidas anteriores entran con hasta dos vecinos, según los lugares liberados, y conservan sus mejoras.

## V119 · Armas excelentes

Los jefes sueltan a veces su arma en versión **Excelente** (columna de luz verde), con una a tres propiedades. Probabilidad: 40 %, y sube 20 puntos por cada jefe que no la suelte; al cuarto sale segura. Los rastreadores la sueltan la mitad de las veces y la guardia de élite de zonas de peligro 7 o más, un arma común excelente el 4 %.

Al equiparla, entregarla o volver al campamento, las propiedades quedan grabadas en ese tipo de arma, hasta tres (◆◆◆). Nunca se pisan solas: en la Armería se borra una con doble toque. Si caés con la única, viajan con ella en la mochila tirada.

Propiedades: Golpe fuerte, Golpe certero, Punta de acero, Segundo aire, Codicia; fusiles: Manos rápidas, Cargador previsor; machetes: Aliento, Quite. Reglas en `dist/extraction/excellence.js`; se guarda en `marks` y `exLuck`.

## V118 · La ocupación aprende

Cada baja que ve un sobreviviente cercano (32 m) les enseña cómo peleás; sin testigos no aprenden nada. Los que llegan después vienen preparados:

| Costumbre | Respuesta | Cómo se le gana |
|---|---|---|
| Tirar a la cabeza | careta de acero: el primer tiro la vuela | segundo tiro, o al cuerpo |
| Machete | brazal: ataja un corte de frente | espalda, corte ascendente o un tiro |
| Sigilo | no duermen y miran más a los costados | llegar bien de atrás o cambiar de estilo |
| Andar a oscuras | linternas para todos | se los ve venir |
| Tirar de lejos | más tiradores | acercarse |

Variar de estilo o voltear a un jefe les hace perder lo aprendido. El mapa muestra **LO QUE SABEN DE VOS**. Reglas en `dist/extraction/habits.js`; se guarda en `world.habits`.

## V117 · Recargas con grabaciones reales

Cargador, corredera, cartuchos, cerrojo, tambor y doble caño suenan con cortes de grabaciones CC0 de OpenGameArt en lugar de síntesis. Fuentes en `art/audio/recarga-cc0/FUENTES.md`; se arman con `art/build_v117_audio.py`. El tambor del revólver y la doble caño se componen con partes de otras armas. Los disparos no cambian.

## V116 · Puntería, canoa armada y mapa sin puntos vacíos

- **Zonas de impacto:** cabeza ×2,2; tronco ×1; brazos ×0,85; piernas ×0,7 (y frenan al que corre). Vale para enemigos de pie, agachados, sentados o cuerpo a tierra. La marca de impacto a la cabeza es amarilla con un punto. Los disparos enemigos al jugador no cambian.
- **Tirar desde la canoa:** apuntar o disparar deja el remo sobre las piernas y la canoa sigue por inercia. Se llega a los costados, no hacia atrás. También se recarga a bordo.
- **Mapa:** B lo cierra. La pesca muestra sólo las tres costas más cercanas, con forma de pez; las misiones SEÑAL tienen un equipo de radio en el lugar; los encargos de bajas señalan un sitio con enemigos vivos; el rumor del convoy dice cuánto falta para que salga.
- **Rendimiento:** el decorado se dibuja por sectores de 48 m.

## V115 · El río y la canoa
La provincia creció hacia el sur: ahora mide 572 × 572 m (unas 33 hectáreas, 1,8 veces la anterior), con el campamento en el medio. Hay tres lugares nuevos para liberar (El Obraje, La Arrocera y Astillero Viejo), cada uno con su jefe, su arma y su vecino, y diez campamentos más, dos de ellos en islas.

El Riacho Guazú cruza el mapa de punta a punta. Lo hondo no se cruza a pie: hay cuatro canoas, una en el muelle del campamento, bajando por la senda que rodea el alambrado. F o X sube y baja. Se rema con WASD o la palanca; Shift o el botón de rodar rema fuerte y Z o el botón de agacharse cambia a remar sin ruido. Entre los juncos y despacio no te ven. Con el remo en las manos no se puede tirar.

La canoa lleva 10 espacios propios: se cargan y se sacan desde la pausa. Si la dejás cerca del muelle del campamento, la carga llega sola al volver. Una lancha enemiga con tres tripulantes patrulla el riacho; se la oye venir. Si la limpiás, su carga queda flotando.

La recarga ya no se pierde al rodar ni al saltar. En el teclado, R recarga siempre que haga falta, aunque haya una caja al lado, y F queda para la acción. El arma vacía se carga sola a los pocos instantes, y si no te quedan balas de reserva, te lo dice.

## V114 · Fierros de acá

- **Revólver Jaguar .38**, inspirado en los revólveres argentinos de Rexio: cuatro pulgadas, miras fijas y cachas de madera. El tambor se abre al recargar.
- **Doble Caño Arca**, inspirada en las yuxtapuestas de campo: dos tiros seguidos y después hay que quebrarla para cargar. Pega más por tiro que la anterior.
- Ninguna de las dos acepta accesorios: ni silenciador, ni mira, ni cargador ampliado, ni empuñadura.
- El Escopetero también usa doble caño: tiene dos tiros. **Atacalo cuando carga.**

## V113 · Cada arma con su voz

- Las 13 armas de fuego tienen disparo propio, con tres tomas cada una. Los enemigos usan el sonido de su tipo de arma.
- La recarga suena por partes, al ritmo de las manos. También se oyen el bombeo, el cerrojo, el gatillo sin balas y las vainas en piso duro.
- **Escuchá a los enemigos:** si uno recarga cerca, se oye. Es el momento de atacarlo.
- El eco cambia adentro y al aire libre. Los tiros lejanos llegan apagados y con demora.
- **Agachado o cuerpo a tierra ya no te levantás al apuntar o disparar.** Agachado, sólo te asomás si un muro bajo te tapa el tiro.

## V112 · El Escopetero

- Enemigo nuevo, con canana de cartuchos rojos al pecho. Aparece en zonas de peligro 4 o más, en patrullas y en convoyes.
- Mientras los demás te cubren de tiros, corre a buscar el costado que tu pared no tapa. También entra por las ventanas.
- De cerca pega muy fuerte y **te empuja fuera de la cobertura**. De lejos los perdigones se abren y casi no hacen daño.
- **Cómo ganarle:** si le tirás mientras corre, se agacha y pierde el envión. Planta los pies antes de cada tiro, bombea después y carga sus 5 cartuchos de a uno: ésos son los momentos para atacarlo.

## V111 · Planes de salida

- En la **radio del campamento** elegís a qué salís. Es opcional: sin plan, la tranquera se cruza igual.
- **Golpe silencioso:** vaciar un campamento sin que te descubran más de 4 segundos. Si te descubren, paga la mitad. El campamento queda vacío el doble de tiempo.
- **Asalto:** liberar un lugar. Salís con la alerta en patrullas, con una granada y un vendaje más. Los vecinos quedan mejor preparados para defenderlo.
- **Cacería:** derrotar a un jefe que está avisado y tiene dos escoltas más. Su cuartel queda sin jefe el doble de tiempo.
- El plan se marca en el mapa y, mientras dura, no aparecen misiones de radio. Se cobra al volver al campamento o al guardar en un puesto. Si volvés sin cumplirlo, sigue en pie; si caés, se pierde.
- Al volver, un cartel cuenta **qué cambió en la provincia**.

## V110 · Que se entienda y tenga ritmo

- **Consejos en el momento:** doce situaciones (curarte, rematar, degollar, bloquear, cubrirte, granada, linterna, instinto y otras) se explican cuando sirven, con el botón del teclado o del mando. Lo que ya hiciste dos veces no se explica más; lo que ignorás tres veces, tampoco. Se apagan en Ajustes de juego.
- **Una sola voz:** las noticias salen de a una en un cartel arriba y ya no se pisan. En pelea esperan; los peligros (granada, jefe, cazadores) pasan primero.
- **Ritmo:** después de una pelea dura hay unos 30 segundos sin patrullas ni misiones nuevas (16 con la alerta alta). Las patrullas que no vinieron se deben y llegan más numerosas. Si pasa mucho tiempo sin nada, aparece una misión.
- **Pantalla limpia en pelea:** se esconden la hora, la operación y el peligro de la zona.

## V109 · Armería

- **Subfusil UT-12 rehecho:** angosto, con culata de alambre y cargador adelante. También cambian los subfusiles de los jefes y los de los enemigos.
- **Escopeta Carpincho** (la tenés desde el principio): 6 cartuchos, 8 perdigones de 13. Se bombea tras cada tiro y se carga de a un cartucho; si disparás, la carga se corta ahí.
- **Revólver Tatú** (la tenés desde el principio): 6 tiros de 52. La última bala pega el doble.
- **Fusil Yaguareté** (se fabrica con taller, o aparece en zonas peligrosas): 5 tiros de 98, cerrojo y mira. +40 % agachado o cuerpo a tierra, sin moverte.
- **Mejoras hasta +9:** hasta +6 no fallan. +7 sale el 80 % de las veces, +8 el 65 % y +9 el 50 %. Si falla se pierden sólo los materiales y la próxima tiene 15 puntos más. +8 y +9 piden taller nivel 3, o el herrero con mucha confianza.
- Desde +3 el arma lleva un grabado: celeste, dorado en +5, rojo en +7 y marfil en +9.

## V108 · El arma que no usás va encima

- La carabina y la metralleta cuelgan cruzadas en la espalda, con correa. Las dos pistolas van en el cinturón, atrás. El machete va envainado en la cadera izquierda.
- Al cambiar, el arma pasa por encima del hombro y el machete sale y vuelve a su vaina. El cambio tarda lo mismo que antes.
- Se ve el arma que tenés equipada, con sus accesorios.

## V107 · La ronda de mate y los rumores

- Cuando tomás mate en el fogón del campamento, hasta dos vecinos vienen a sentarse a tu lado. Vos cebás: primero tomás vos y después les pasás el mate, uno por vez. Al levantarte, vuelven a lo suyo.
- **Rumores:** después de tomar, un vecino te cuenta algo que está pasando de verdad y lo marca en violeta en el mapa.
  - *Caja enterrada:* junto a una caña de pescar. 8 de metal, 6 de circuitos, 5 de suministros, 36 balas y 2 granadas. Dura 25 minutos.
  - *Jefe fuera de su cuartel:* está en un campamento. Si cae ahí, su cuartel queda sin jefe. Dura 20 minutos.
  - *Convoy:* sale casi dos minutos después, con destino conocido. Te marca por dónde pasa.
- Hay un rumor por vez y pasan 5 minutos hasta el siguiente. Ese tiempo sólo corre fuera del campamento.
- Un tocón nuevo junto al fogón. En el extremo derecho del tronco entran dos vecinos con vos; en el izquierdo, uno.

## V106 · Pies en el piso y brazos fuera del chaleco

- Al sentarse, quedarse sentado y levantarse, los pies apoyan en el suelo. También los de los enemigos sentados.
- Al tomar mate los codos se abren y los brazos ya no atraviesan el chaleco.

## V105 · Bancos y mate

- **Sentarse:** acercate a un tronco junto al fogón, a un banco de la capilla o de La Estación y apretá acción (X en el mando, F en teclado). Junto al fuego te sentás mirándolo.
- **Tomar mate:** ya sentado, acción otra vez. Cebás y tomás hasta que lo guardes o te levantes. El pañuelo se baja solo.
- Cada mate devuelve 6 de vida. Fuera del campamento, sólo hasta el 60 %.
- Para levantarte, movete. También te levanta un golpe. No te podés sentar si te están buscando.
- Los vecinos que están cerca comentan.

## V104 · Emboscadas y sospecha

- **Silbar:** apoyado en una pared, V (X en el mando) silba y atrae al enemigo más cercano que no sospecha, hasta 16 m. Con H silbás en cualquier lado.
- **Emboscar:** cuando dobla la esquina sin haberte visto, F (X) lo remata y V (←) lo agarra de escudo. A los jefes, no.
- **Sospecha:** los enemigos ven más lejos si vas de pie (22 m en vez de 17; agachado, lo mismo que antes), pero de lejos dudan antes de reconocerte. Un arco ámbar muestra desde dónde te están mirando y pasa a naranja cuando falta poco. Correr los ayuda; ir agachado, cuerpo a tierra o apoyado en una pared los demora. En combate no dudan.
- Si te quedás apoyado mucho tiempo, te rodean o te tiran una granada antes.
- También te podés apoyar con el machete en la mano. El borde invisible del mapa ya no cuenta como pared.
- El monte que cierra el mapa ahora tiene hojas. El contador de golpes ya no tapa la misión.

## V103 · Apoyarse en las paredes

- Con el arma de fuego en la mano, caminá de frente contra una pared: te apoyás de espaldas. Contra un muro bajo o un cajón, además te agachás.
- **Apuntar o disparar** desde ahí te asoma por la esquina, puerta o ventana más cercana (hasta 1,25 m), o por arriba si es bajo. Al soltar volvés a cubrirte. La cámara pasa al hombro de ese lado.
- Mientras estás asomado te pueden dar; se apunta un 20 % mejor.
- Para salir: alejate, seguí caminando a lo largo, saltá o esquivá.

## V102 · Sigilo, cuerpo a tierra y armas con su cadencia

- **Botones separados.** X (F): acción y recarga. **← (V): agarrar** a alguien o **arrastrar** un cuerpo. **Instinto: L1 (T)**.
- **Instinto** (6,5 s, se recarga en 24): enemigos a través de las paredes hasta 42 m, hacia dónde miran, y el mundo un poco más lento mientras no te vieron.
- **Mantener agacharse** (B / Z): cuerpo a tierra. Lento y silencioso, apunta mejor, y entre matas altas te tapa. Tocar levanta a agachado; saltar o esquivar, de pie. En el agua no se puede.
- **Cuerpos**: quien cae sin que haya alarma queda 90 s y sus compañeros pueden encontrarlo. Escondido entre juncos o arbustos, casi no.
- **Armas**: cada una con sus tiros por minuto, automática o tiro a tiro, y su recarga (más larga en vacío). Ver `cadence.js`. Los enemigos usan la misma tabla.
- **Munición**: la reserva son cargadores (de 2 a 5 según el arma), no se acumula sin límite. Lo que no entra queda en la caja.
- Lapacho con copa de flores en vez de facetada.

## V101 · Eliminación por la espalda

- Tocá el botón de acción (F) detrás de alguien que no te vio, o cuando ya lo tenés agarrado: le tapa la boca, lo degüella y lo acompaña al caer. El cartel dice **DEGOLLAR**.
- No hace ruido, pero dura 1,3 segundos: si otro te ve o te aturde antes del corte, se escapa.
- De frente, en el piso o contra un jefe sigue el remate común.
- Árboles: corregida la ranura horizontal por la que se veía a través del tronco.

## V100 · Escudo humano

- **Mantené** el botón de acción (F) frente a un enemigo aturdido, casi muerto o que no te vio y está de espaldas: lo agarrás. **Tocarlo** lo remata, también por la espalda.
- Te cubre de frente, no de atrás ni de costado. Caminás lento y podés disparar; no recargar ni cortar.
- La tropa duda en tirar; oficiales y jefes no. A los 7,5 segundos se suelta.
- **Saltar o esquivar** lo empuja: cae y voltea a quien tenga delante. **Acción** lo remata.
- No se puede con jefes, cazadores con nombre ni perros.

## V99 · El mundo se mueve solo

- **Convoyes.** Cada tanto sale un camión con escolta entre dos lugares ocupados. Va marcado en el mapa con su camino. Si llega, el destino queda más fuerte; si lo tomás, queda más débil y te llevás la carga de atrás del camión.
- Al verte, el camión frena y sirve de cobertura. Si te perdés de vista, sigue viaje.
- **Columnas.** Los invasores que van a recuperar un lugar nuestro salen caminando desde otro. Podés emboscarlos: si caen todos, no hay ataque. En una gran ofensiva se pierde la vanguardia y viene el resto.
- Si esperás en el lugar, el tiempo se acelera y los ves llegar a pie: ésa es la primera oleada.
- **Radio.** Los vecinos avisan qué sale, hacia dónde y cómo terminó.

## V98 · Remates y puertas

- **Rematar** (F / botón de acción). Aparece con un enemigo cerca que esté caído, aturdido o con menos del 28 % de vida. Lo mata, devuelve 25 de energía y suma estilo. Mientras dura te pueden pegar.
- **Jefes:** sólo cuando están abiertos. Les saca un buen pedazo de vida, no los mata de una.
- **Patear la puerta** (mismo botón). Muchos edificios tienen puerta atrás; el frente sigue libre. Patearla derriba al que esté pegado del otro lado y hace mucho ruido.
- **Abrir despacio:** lo mismo, agachado. No hace ruido.
- Con el cargador vacío, frente a una puerta el botón recarga primero.
- **Escudo enemigo:** sin franjas azules y blancas; ahora es oscuro con una banda óxido.

## V97 · Jefes en tres fases, mortero y arbustos

- **Tres fases.** La barra del jefe tiene dos marcas. Al cruzarlas se repone un instante (no recibe daño), grita y llama gente distinta según quién sea: perros, escudos, médicos o tiradores.
- **Golpe al suelo** (jefes de machete). Levanta el arma y marca un círculo: saltá o alejate. En la última fase encadenan embestidas.
- **Ráfaga.** Te sigue despacio durante dos segundos: cubrite o corré de costado. Termina sin balas.
- **Mortero.** Marca círculos donde va a caer; bajo techo no llega, y también lastima a los enemigos. El tubo está cerca del jefe y se rompe con tiros, machete o granadas: se acaba la lluvia.
- **Abierto.** Después del golpe o la ráfaga el jefe cae de rodilla, la barra se pone amarilla y recibe la mitad más de daño.
- **Arbustos.** Ahora tienen hojas y tallos.

## V96 · Enemigos con respuestas distintas, linterna y agarre de pistolas

- **Escudero.** De frente frena balas y cortes. Rodealo, tirale a los pies, abrilo con el corte ascendente, el ataque en caída, un bloqueo perfecto o una granada, o gastale el escudo.
- **Tirador del pajonal.** Tira desde lejos y cambia de lugar cada dos disparos. Cortá la vista y acercate.
- **Médico.** Levanta una vez a cada caído y cura heridos. Voltealo primero.
- **Perro.** Te huele aunque te escondas (en el agua, no) y avisa a los demás. Esquivá el salto; una granada o un bloqueo perfecto lo espantan.
- **Presión.** Si te encerrás en una planta baja, alguno puede entrar por la ventana. Si te quedás quieto detrás de una cobertura, te tiran una granada para sacarte.
- **Linterna.** L en el teclado, ↑ sostenido en el mando o tocar el cartel. De noche y apagada, de lejos no te ven, salvo que dispares, entres en el haz de la linterna de una patrulla o estés junto a un fogón. Encendida, te ven de más lejos.
- **Pistolas dobles.** La palma va en la empuñadura, con el índice al gatillo y el pulgar del lado interno. El silenciador se mueve con cada pistola.

## V95 · Volver cargado, equipo con efectos y zonas por nivel

- **Volver cargado.** Lo que llevás tiene un valor: carga liviana, tentadora, valiosa o un tesoro. Desde «tentadora» salen patrullas que leen tus huellas; con más valor se suma un rastreador con nombre y puede haber una emboscada camino a casa. Antes de la emboscada, el monte se calla.
- **Las huellas.** Se ven en el radar. El agua las corta y con lluvia duran menos. Una patrulla común se rinde en la orilla; un rastreador con nombre busca la salida. Si se te escapa o te derriba, vuelve más fuerte.
- **Escondites.** En la mochila (pausa): «ESCONDER» o «ESCONDER TODO ACÁ», en tierra firme, sin enemigos buscándote y fuera de lugares ocupados. Hasta tres, marcados en el mapa y guardados con la partida.
- **Equipo con efectos.** Casi todo el equipo especial hace algo propio. Cada pieza es de un estilo (MONTE, FILO o PLOMO): dos del mismo se potencian y tres más. Nuevos: poncho del monte, coleto de cuero, canana doble y morral liviano.
- **Peligro y fuerza.** Cada lugar tiene un peligro fijo (de 1 a 14) y vos una fuerza que sale de nivel, armas, mejoras, protección y habilidades. Si un enemigo te supera por más de dos, tus golpes rinden menos y los suyos duelen más. El fondo del estero guarda mejor botín.

## V94 · Heridas, muerte, ventanas y pistolas

- **Herido.** Debajo de la mitad de la vida se enrojecen los bordes, late el corazón, el sonido se apaga y el personaje se encorva y renguea. Un arco rojo indica de dónde vino cada golpe. Los enemigos malheridos también renguean.
- **Muerte.** Escena en cámara lenta con el lugar y quién te abatió; después te levantás en el campamento. Espacio (A en el joystick) la saltea.
- **Ventanas.** Salto frente a una ventana la cruza, para entrar o salir. Las que tienen rejas no se pueden cruzar y el juego lo avisa.
- **Pistolas dobles.** Cada mano se mueve por separado: al costado en reposo, braceando al correr, estiradas al apuntar.

## V93 · Rodilla en tierra y sonido

- **Agacharse.** Quieto, el personaje apoya una rodilla y sostiene el arma al frente, también el machete. Al avanzar va bajo y con pasos cortos.
- **Sonido.** El navegador no deja sonar nada hasta que tocás una tecla o hacés clic, y el joystick no cuenta. Si pasa, aparece un aviso arriba; cualquier tecla o clic lo activa.
- **Ambiente.** Viento, pájaros, grillos y lluvia mucho más bajos; pasos, tiros y golpes más altos. El ambiente tiene su propio control de volumen.

## V92 · El día, la noche y quién escucha

- **Hora y tiempo.** Un día dura 30 minutos de juego y unos 8 son de noche. Hay cielo despejado, nublado, lluvia, tormenta y niebla. Arriba a la izquierda ves día, hora y tiempo.
- **Ver y oír.** La noche, la lluvia y la niebla acortan la vista de todos. El trueno tapa tus tiros.
- **Radar.** Ya no muestra enemigos detrás de las paredes: aparecen los que ves (triángulo) y los que oís (anillo que se apaga). El círculo punteado es hasta dónde se oye tu ruido.
- **Linterna.** Se enciende sola de noche si estás de pie y se apaga al agacharte. Encendida, te ven como de día. Tecla L, o Pausa > Controles.
- **Enemigos más duros.** Más vida y daño, afinan la puntería si te quedás a la vista, esquivan, bloquean el machete, flanquean y tiran más granadas. Moverte rápido los hace errar.
- **Vecinos que pelean.** En los pueblos liberados salen con machetes, palas y rastrillos según cuánto del pueblo esté tomado. Si los superan, se repliegan. Contra fusiles sólo ganan tiempo: si caen todos y no estás cerca, el pueblo se pierde.

## V91 · Cuerpos que se mueven como personas

- **Muertes, derribos y levantadas** tomados de movimientos humanos reales: desplome de rodillas, caída de espaldas, golpe que lo lanza. El cuerpo cae hacia donde lo empujaron y el arma cae al piso.
- **Derribo**: el corte ascendente, el golpe en caída y las granadas dejan al enemigo de espaldas unos dos segundos. Jefes y centinelas en puestos elevados no se derriban.
- **Machete desde la cadera**: el pecho carga, barre y baja el peso; el filo cruza el frente en el mismo momento que antes.
- **Peso**: pausa mínima al impactar, empujón de cámara y reacción según la zona (cabeza, brazo, pierna).
- **Arranque, frenada y reposo** con inclinación y vaivén; los vecinos conversan, siembran, cosechan y arreglan cosas.

## V90 · Caras, machete, mochila y un mapa con más aire
Personajes: caras nuevas para el protagonista, los vecinos y los enemigos; los enemigos usan el mismo cuerpo que el resto, con uniforme oliva o ropa civil. El machete es un machete: hoja de 60 cm, cabo corto y una sola mano.

Mochila: lo que entregás a un vecino o a un puesto sale de la mochila. Los materiales se apilan de a doce por espacio. Las balas y las granadas van en el chaleco: se levantan al pasar por encima y nunca ocupan lugar. En la pausa, EQUIPAR pone en uso lo que encontraste y SOLTAR hace lugar.

Hallazgos: cada cosa se reconoce en el suelo (el arma, el chaleco, la mochila, munición, chatarra, componentes, suministros) y de cerca un cartel dice qué trae.

Armas: el armero muestra una imagen de cada una; al elegirla cambia en las manos. Las que faltan dicen quién las lleva o si se fabrican.

Mapa: lo que te piden queda marcado con una línea hasta el lugar; en el radar, una flecha con la distancia. Se sigue el último pedido aceptado; hablando con otro vecino, SEGUIR EN EL MAPA cambia a cuál. El mundo creció y las bases quedaron separadas entre sí. Una partida anterior conserva su lugar.

## V156 · Mira telescópica y armas que caen bien

- **El Mosin-Nagant lleva su mira telescópica**, dibujada sobre el arma, y el Mk 12 usa la suya. Al apuntar, el ojo va a la mira: 4 aumentos en el Mosin y 5 en el Mk 12, cada uno con su retícula. Ninguna otra arma cambia.
- **Tiros de hasta 150 m** con esos dos fusiles; antes toda bala se terminaba a los 45 m. Las demás armas siguen igual.
- **El pulso se nota**. Quieto, al segundo se calma por unos cinco; después hay que respirar. Agachado tiembla menos, cuerpo a tierra casi nada y a caballo mucho más. Al recargar se sale de la mira.
- **Los soldados lejanos ya no son estatuas**: por la mira se los ve hacer su vida. Si un tiro cae cerca, se cubren y salen a buscarte. Cuantos más tiros desde el mismo lugar, mejor saben dónde estás: conviene moverse.
- **Las armas de los caídos** quedan apoyadas de plano al costado del cuerpo, no debajo ni atravesadas. Las dos pistolas caen una de cada lado.

## V157 · La armería

- **Tus armas, a la vista:** cuelgan de unas tablas contra el container, debajo del toldo. Está todo lo que tenés, menos lo que llevás encima.
- **La mesa:** acercate y tocá acción (X en el mando, F en el teclado). El arma aparece grande; se gira arrastrando con el mouse o con el stick derecho.
- **Accesorios por arma:** cada una recuerda los suyos. Podés dejar la AKM sin silenciador y la carabina con él. Sólo aparecen los que le van a esa arma, y si no le van dice por qué.
- **Ficha:** daño, cadencia, alcance, control, cartuchos y ruido, ya contando los accesorios puestos.
- **Desde ahí** la elegís para salir, la mejorás o fabricás otra. La ropa, el chaleco y la mochila están en la pestaña **Ropa**.
- La mejora del campamento que se llamaba "Armería" ahora es **Placas y blindaje**, que es lo que da. Conservás los niveles.

## V158 · La mira, la granada y el C4

- **Mira del Mosin, de nuevo:** ahora se mira por un tubo de verdad. El aumento está sólo dentro del lente; alrededor seguís viendo el fusil, la mano y el monte, desenfocados. El borde oscurece y se corre con el movimiento, el disparo sacude la mira y la mano trabaja el cerrojo.
- **Contener el aire:** Shift, o ↑ en la cruceta (también L3), mientras mirás por la mira. La deja quieta unos segundos; si te quedás sin aire, tiembla más hasta que lo recuperás.
- **Granada dirigida:** mantené R1 (G en el teclado) y se ve la curva y el lugar donde va a caer. Apuntás, soltás y sale. B (Z en el teclado) la guarda sin tirarla.
- **C4:** con R1 sostenido, X o Y cambia entre granada y C4 (tecla 5 sin mantener nada). Se pega al suelo, a una pared o a un camión. Un toque corto de R1 la hace explotar cuando vos quieras. Podés levantarla con acción si no la usaste. Llevás hasta 3.
- **Un camión del convoy** con una carga encima se frena y queda quemado.
- **Guardar en un puesto** ya no te cambia las armas: seguís con lo que tenías puesto, y lo mismo al volver al campamento.
- **Agarre de las pistolas:** el pulgar abraza la cacha, debajo de la corredera, y los dos índices van al gatillo. También el revólver.
- **Vigías de las atalayas:** si subís agachado, llegás arriba agachado. Y si te oye pero no te vio, primero escucha y después gira despacio: mientras siga de espaldas, lo podés degollar.
- **Con las manos libres,** corre y salta con los codos recogidos.

## V159 · Lugares con sentido y tiempo para prepararse

- **Cada edificio tiene un oficio:** cuadra, rancho, comandancia, arsenal, enfermería, panadería, almacén, correo, fonda, carpintería, aserradero, arrocera, astillero, estación y casas de familia. Los muebles nunca tapan puertas, ventanas ni escaleras.
- **Los faroles alumbran:** adentro hay luz cálida y los techos ya no se ven negros.
- **Patios ordenados:** garitas, aljibes, leñeras, gallineros, carros, tanques, letrinas y redes, puestos a mano en cada lugar. Los cajones repetidos pasaron a ser bultos propios del sitio: bolsas en la arrocera, tablas en el aserradero, equipaje en la estación.
- **El golpe de Fuerte del Paso:** en el patio la marca lleva a la puerta del torreón; adentro, a los cajones de fusiles.
- **Antes de cada tanda te preparás:** los vecinos levantan barricadas y tienden alambres con latas, vos podés ayudar, y hay un cajón con balas y vendas. Si ya está todo, das la voz y la tanda viene enseguida.
- **La segunda tanda no se demora:** llega a los 32 segundos de terminar la primera, y al último enemigo de cada tanda se le ve la distancia.
- **Brazos:** al caminar cuelgan sueltos y al correr se doblan en ángulo recto, al compás de los pasos.

## V160 · Lugares vivos

- **Galpones con trabajo adentro:** botes en reparación, bancos de sierra, tolvas de arroz, motores colgados, estanterías, parvas y grupos electrógenos, con lámparas que alumbran.
- **Escaleras nuevas:** zancas, peldaños, pasamanos y balaustres, de madera, hierro o piedra según el edificio. Se probaron las 36 fijas una por una.
- **Fachadas:** zócalo de piedra, esquinas, canaletas con sus bajadas, chimeneas, aleros, faroles y macetas. Los portones de los galpones cuelgan de su riel.
- **Marcos y metales** con pintura lisa; antes tenían unas rayas que no iban.
- **Afuera de cada casa** está lo de su dueño: bicicletas, leña, redes, gomas, tachos, bancos, enredaderas y los bandos de la ocupación.
- **Humo en las chimeneas** donde se cocina y ventanas encendidas de noche.
- **La guarnición vive en el lugar:** cocina, revisa mapas, arregla motores, ordena depósitos, descansa sentada o cuida una puerta, y cambia de tarea. Con las manos ocupadas ve menos y lleva el arma en la espalda; si te descubre, la agarra.
- **Campamentos del monte** según su oficio: hornos y leña en los carboneros, redes y remos en la costa, garita en los controles, un carro en la parada del cruce.
- **Ataque al campamento:** diez segundos más para prepararse antes de la primera tanda.

## V161 · La gente vuelve a su vida

- **Los vecinos de los pueblos liberados trabajan** con lo que hay: cocinan, sacan agua del aljibe, juntan leña, arreglan motores y botes, cosen redes. Cada uno tiene su oficio y va cambiando de tarea.
- **Llevan cosas en la mano** de un lugar a otro: balde, leña, canasta, cajón o caja de herramientas.
- **Tienen horarios:** después de comer descansan sentados, al atardecer vuelven al fogón y de noche se quedan adentro.
- **Se arriman a charlar** entre ellos, y a veces se los escucha. Si te acercás, dejan lo que hacen y te miran.
- **Con tiros buscan techo** en vez de agacharse en la calle.
- **Al liberar un pueblo desaparecen los bandos** de la ocupación; si se pierde, vuelven.
- **Los soldados y los vecinos llegan bien a su puesto:** antes algunos se frenaban a un metro.

## V162 · Cada cosa en su lugar
- Se revisó el mapa entero con una medición automática: ya no hay tambores, bultos, cajones ni autos metidos en paredes, ni copas de árboles que entren por los techos.
- Techos con tejas y chapas de verdad, arcos en puertas y ventanas, piedras en las esquinas, bordes gastados, terraplenes de tierra y patios que se deshacen en el pasto.
- Carteles propios: cada comercio con su nombre y su color, oficinas con chapa, tropa con letras de molde, controles con ALTO y cada pueblo anunciado en su entrada.
- Los galpones del camino, la repetidora y la bomba de agua tienen adentro lo que les corresponde.
- Lo que cae ya no tira una luz al cielo: tiene un brillo alrededor que ondea.
- Rumor del jefe fuera de su cuartel: ahora está donde dice la marca. Si ya estás ahí, llega caminando y la marca lo sigue.

## V163 · Lugar por lugar
- Se miraron uno por uno los 131 lugares del mapa con fotos sacadas dentro del juego, y quedó un catálogo con una ficha de cada uno: `art/catalogo/index.html`.
- Las casas tienen ambientes separados, cortinas, vigas, alfombras y mantas distintas. Cada oficio tiene lo suyo: telar, mesa redonda, biblioteca, pupitres en fila.
- La escuela rural quedó equipada. Se sacaron muebles viejos repetidos en varios locales.
- Contenedores con puertas y herrajes, caballerizas con techo a dos aguas, redes de camuflaje y lonas mejor hechas, asfalto y paredes sin manchas espejadas.
- Los cuatro sótanos tienen estantes, catres, mesas y herramientas de verdad.
- Más negocios con cartel propio, colgado donde se ve.

## V164 · Cuartos, campamentos y frentes

- **Cuartos de verdad.** Las casas y oficinas tienen paredes completas, vanos con puerta o cortina y piezas con uso: alcoba, cuarto de chicos, despensa, lavadero, despacho, pañol, aseo. Las salas principales se llenan según el tamaño. Ninguna planta alta repite los muebles de otra; arriba de las fondas hay camas de huéspedes.
- **Campamentos según su función.** Los 22 puestos son vivac, descanso, control de paso, tiro, mando, emboscada, carbonería o depósito, con guardia y cerco de ramas. Las bolsas de arena cubren a alguien.
- **Frentes distintos.** Postigos de cuatro colores, toldos en los comercios, macetas sólo en algunas casas. Los edificios tomados llevan la insignia invasora, que se saca al liberar el lugar.
- **Luz.** Arañas en la iglesia, faroles en caballerizas, tinglados y el sótano de Pueblo Viejo.
- **Cosas en su lugar.** Los nidos de bolsas ya no quedan contra las casas, el pasto alto no invade los patios y los carteles no tapan los galpones ni el almacén.
- **Arreglos.** El salto de pared ya no toca muebles del piso de arriba. Las tareas de la gente del oeste duran lo que deben.
- El catálogo de lugares se rehízo con fotos nuevas, también de los cuartos.

## V165 · Muebles y materiales escaneados, y la mira sin trabas
Camas, mesas, sillas, roperos, aparadores, barriles, toneles, cajones, faroles, escritorios, radios, herramientas, baúles, estantes y cubiertas son ahora modelos escaneados de objetos reales (52, de Poly Haven, dominio público). Cada uno tiene una malla de cerca y otra de lejos y se carga cuando te acercás. Las bolsas son de arpillera, con costura y orejas, y los cuadros muestran el estero. Tejas, tablas, piedra, ladrillo, adoquín, chapa, revoque, pasto y barro pasaron a texturas de mayor detalle. Los tamaños y los choques no cambiaron.

Apuntar con mira telescópica congelaba el juego la primera vez, porque la placa volvía a preparar todos los materiales. Ahora la lente usa los mismos programas que la pantalla, se prepara al tomar el arma y el detalle lejano se abre sólo hacia donde mirás.
