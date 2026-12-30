# Lo mismo que servidor.py, para una Mac sin Python: usa el Ruby que trae macOS.
require 'webrick'
puerto = (ENV['RIFTBLADE_PUERTO'] || 8787).to_i
url = "http://127.0.0.1:#{puerto}/"
tipos = WEBrick::HTTPUtils::DefaultMimeTypes.merge('js' => 'text/javascript', 'glb' => 'model/gltf-binary', 'json' => 'application/json', 'webp' => 'image/webp', 'm4a' => 'audio/mp4', 'wav' => 'audio/wav')
app = WEBrick::HTTPServer.new(BindAddress: '127.0.0.1', Port: puerto, DocumentRoot: File.join(__dir__, 'dist'), MimeTypes: tipos, AccessLog: [], Logger: WEBrick::Log.new(File::NULL),
  RequestCallback: ->(_q, r) { r['Cache-Control'] = 'no-cache' },
  StartCallback: -> { puts "Riftblade · #{url} · Ctrl+C para detener"; system('open', url) unless ARGV.include?('--sin-navegador') })
trap('INT') { app.shutdown }
app.start
