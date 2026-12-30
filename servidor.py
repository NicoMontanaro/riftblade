from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import os, webbrowser, sys

class Juego(SimpleHTTPRequestHandler):
    extensions_map = dict(SimpleHTTPRequestHandler.extensions_map, **{'.js':'text/javascript','.glb':'model/gltf-binary'})
    def end_headers(self):
        self.send_header("Cache-Control","no-cache")
        super().end_headers()

class Servidor(ThreadingHTTPServer):
    # El navegador pide decenas de módulos a la vez; la cola predeterminada (5)
    # cortaba conexiones y dejaba la carga detenida.
    request_queue_size = 128
    daemon_threads = True

PUERTO = int(os.environ.get('RIFTBLADE_PUERTO', 8787))

if __name__ == '__main__':
    handler = partial(Juego, directory=str(Path(__file__).resolve().parent/'dist'))
    with Servidor(('127.0.0.1',PUERTO), handler) as app:
        url=f'http://127.0.0.1:{PUERTO}/'
        print('Riftblade ·',url,'· Ctrl+C para detener',flush=True)
        if '--sin-navegador' not in sys.argv:
            webbrowser.open(url)
        try:
            app.serve_forever()
        except KeyboardInterrupt:
            pass
