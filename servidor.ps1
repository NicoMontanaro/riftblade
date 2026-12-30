# Servidor local de Riftblade para Windows: no hace falta instalar nada.
param([switch]$SinNavegador)
$ErrorActionPreference = 'Stop'
$puerto = if ($env:RIFTBLADE_PUERTO) { $env:RIFTBLADE_PUERTO } else { '8787' }
$url = "http://localhost:$puerto/"
$raiz = [IO.Path]::GetFullPath((Join-Path $PSScriptRoot 'dist')) + [IO.Path]::DirectorySeparatorChar
$tipos = @{ '.html'='text/html; charset=utf-8'; '.js'='text/javascript; charset=utf-8'; '.css'='text/css; charset=utf-8'; '.json'='application/json'; '.glb'='model/gltf-binary'; '.gltf'='model/gltf+json'; '.png'='image/png'; '.jpg'='image/jpeg'; '.webp'='image/webp'; '.svg'='image/svg+xml'; '.wav'='audio/wav'; '.m4a'='audio/mp4'; '.ogg'='audio/ogg'; '.mp3'='audio/mpeg'; '.wasm'='application/wasm'; '.txt'='text/plain; charset=utf-8' }
$app = New-Object System.Net.HttpListener
$app.Prefixes.Add($url)
try { $app.Start() } catch { Write-Host "No se pudo abrir el puerto $puerto. Riftblade ya esta abierto en otra ventana, o lo usa otro programa."; Write-Host "Proba entrar a $url"; Read-Host 'Enter para cerrar'; exit 1 }
Write-Host "Riftblade: $url"
Write-Host 'Deja esta ventana abierta mientras jugas. Cerrala para terminar.'
if (-not $SinNavegador) { Start-Process $url }
while ($app.IsListening) {
  $c = $app.GetContext(); $r = $c.Response
  try {
    $ruta = [Uri]::UnescapeDataString($c.Request.Url.AbsolutePath).TrimStart('/')
    if ($ruta -eq '' -or $ruta.EndsWith('/')) { $ruta += 'index.html' }
    $archivo = [IO.Path]::GetFullPath((Join-Path $raiz $ruta))
    $r.Headers.Add('Cache-Control', 'no-cache')
    if ($archivo.StartsWith($raiz, [StringComparison]::OrdinalIgnoreCase) -and [IO.File]::Exists($archivo)) {
      $ext = [IO.Path]::GetExtension($archivo).ToLowerInvariant()
      $r.ContentType = if ($tipos.ContainsKey($ext)) { $tipos[$ext] } else { 'application/octet-stream' }
      $datos = [IO.File]::ReadAllBytes($archivo); $r.ContentLength64 = $datos.Length
      if ($c.Request.HttpMethod -ne 'HEAD') { $r.OutputStream.Write($datos, 0, $datos.Length) }
    } else { $r.StatusCode = 404 }
  } catch { } finally { try { $r.Close() } catch { } }
}
