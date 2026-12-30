#!/bin/bash
# Doble clic para jugar en Mac. Dejar esta ventana abierta mientras se juega.
cd "$(dirname "$0")"
URL="http://127.0.0.1:${RIFTBLADE_PUERTO:-8787}/"
if curl -s -m 2 "$URL" | grep -qi riftblade; then echo "Riftblade ya estaba abierto."; [ "$1" = "--sin-navegador" ] || open "$URL"; exit 0; fi
# En una Mac sin las herramientas de Apple, python3 es un aviso de instalación.
P="$(command -v python3)"
if [ -n "$P" ] && { [ "$P" != /usr/bin/python3 ] || xcode-select -p >/dev/null 2>&1; }; then exec "$P" servidor.py "$@"; fi
exec /usr/bin/ruby servidor.rb "$@"
