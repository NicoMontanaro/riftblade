# Riftblade — servidor local (Mac mini M4)

Esta distribución estática es autónoma: sirve todos los modelos, texturas, sonidos y código de Three.js desde `dist/`. No necesita npm, Node, base de datos, GPU en el servidor ni servicios de recursos externos para jugar. El trabajo 3D lo realiza Safari en el iPhone. El modo de juego actual es individual.

## Probar localmente

1. Descomprimir el ZIP en una carpeta dedicada, por ejemplo `~/proyectos/riftblade`.
2. Abrir Terminal en esa carpeta y ejecutar:

```sh
cd ~/proyectos/riftblade
python3 -m http.server 8787 --bind 127.0.0.1 --directory dist
```

3. Abrir `http://127.0.0.1:8787` en el Mac. Para parar el servidor, Ctrl+C.

El servidor Python es adecuado para prueba y uso personal ligero. Para publicación estable utilizar un servidor estático gestionado con reinicio automático.

## Acceso desde el iPhone

**Red local:** en una red Wi-Fi de confianza, detener el servidor anterior y usar:

```sh
python3 -m http.server 8787 --bind 0.0.0.0 --directory dist
```

Abrir `http://IP_LAN_DE_TU_MAC:8787` en Safari desde el teléfono. No abrir/reenvíar el puerto del router a Internet. Si el firewall pide permitir conexiones entrantes, el propietario decide si habilitarlas.

**Acceso remoto (recomendado):** mantener el servidor enlazado sólo a `127.0.0.1:8787`. En el túnel Cloudflare existente, crear un hostname dedicado de un dominio propio, por ejemplo `riftblade.tu-dominio.example`, asociado al servicio HTTP `http://127.0.0.1:8787`. Configurar Cloudflare Access para restringirlo a los usuarios autorizados antes de publicar; no cambiar otras rutas del túnel. Abrir el hostname HTTPS en Safari. No es necesario agregar ninguna regla entrante en el router.
 
Conservar versiones numeradas (cada una con su propia carpeta) y mantener un enlace del servidor a la versión validada. El fichero `asset-manifest.json` cataloga archivos, tamaño y SHA-256 de distribución; permisos de lectura de los assets son suficientes.

## Recursos de desarrollo

Guardar futuros assets de Poly Haven, Quaternius y SimReady en un directorio de fuentes separado del directorio público. Mantener licencia/procedencia, reducir a formatos móviles y probar la carga antes de copiar derivados a `dist/`. Poly Haven es una biblioteca candidata; la descarga directa no estuvo disponible al preparar esta compilación. No se incluye todavía glTF Transform; puede añadirse como herramienta de compilación fuera del servidor en una iteración posterior.

## Limitaciones

- Los guardados actuales viven en localStorage del navegador y están asociados al origen. El progreso del sitio de ChatGPT no se traslada automáticamente al nuevo dominio. Mantener la versión anterior hasta establecer una exportación/importación de guardado.
- La versión no tiene todavía multijugador, persistencia de servidor, autenticación de juego propia ni sincronización de partidas entre dispositivos. Cloudflare Access sólo limita acceso al sitio.
- No se ha configurado remotamente tu Mac: este paquete está preparado para instalarlo y el servidor local fue verificado en el entorno de desarrollo, no en macOS físico.
