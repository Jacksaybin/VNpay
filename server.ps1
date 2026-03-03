$listener = New-Object System.Net.HttpListener
$listener.Prefixes.Add('http://localhost:5000/')
$listener.Start()
Write-Host "Server running at http://localhost:5000/"
Write-Host "Press Ctrl+C to stop"

while ($listener.IsListening) {
    $context = $listener.GetContext()
    $request = $context.Request
    $response = $context.Response
    
    $path = $request.Url.AbsolutePath
    if ($path -eq '/') { $path = '/index.html' }
    
    $filePath = Join-Path 'C:\Users\PC\VNpay' $path.TrimStart('/')
    
    if (Test-Path $filePath) {
        $content = [System.IO.File]::ReadAllBytes($filePath)
        $ext = [System.IO.Path]::GetExtension($filePath).ToLower()
        
        $contentType = switch ($ext) {
            '.html' { 'text/html' }
            '.css' { 'text/css' }
            '.js' { 'application/javascript' }
            '.json' { 'application/json' }
            '.png' { 'image/png' }
            '.jpg' { 'image/jpeg' }
            '.gif' { 'image/gif' }
            default { 'application/octet-stream' }
        }
        
        $response.ContentType = $contentType
        $response.ContentLength64 = $content.Length
        $response.OutputStream.Write($content, 0, $content.Length)
    } else {
        $response.StatusCode = 404
        $bytes = [System.Text.Encoding]::UTF8.GetBytes('404 Not Found')
        $response.ContentType = 'text/plain'
        $response.OutputStream.Write($bytes, 0, $bytes.Length)
    }
    
    $response.Close()
}
