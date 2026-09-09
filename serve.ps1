$root = if ($PSScriptRoot) { $PSScriptRoot } else { Split-Path -Parent $MyInvocation.MyCommand.Path }
. (Join-Path $root "starling-db.ps1")

Add-Type -AssemblyName System.Web.Extensions
$script:Json = New-Object System.Web.Script.Serialization.JavaScriptSerializer
$script:Json.MaxJsonLength = [int]::MaxValue

$mime = @{
  ".html" = "text/html; charset=utf-8"
  ".js" = "text/javascript; charset=utf-8"
  ".css" = "text/css; charset=utf-8"
  ".json" = "application/json; charset=utf-8"
  ".svg" = "image/svg+xml"
  ".png" = "image/png"
  ".jpg" = "image/jpeg"
  ".jpeg" = "image/jpeg"
  ".gif" = "image/gif"
  ".ico" = "image/x-icon"
  ".woff" = "font/woff"
  ".woff2" = "font/woff2"
}

$blockedExt = @{
  ".ps1" = $true
  ".py" = $true
  ".sqlite" = $true
  ".db" = $true
  ".wal" = $true
  ".shm" = $true
}

$rootFull = [IO.Path]::GetFullPath($root).TrimEnd("\") + "\"
$script:StarlingSeedPath = Join-Path $root "data\starling-browser-seed.json"

function Read-StarlingSeedItems {
  if (-not (Test-Path -LiteralPath $script:StarlingSeedPath -PathType Leaf)) {
    return @{}
  }
  try {
    $raw = [IO.File]::ReadAllText($script:StarlingSeedPath)
    if ([string]::IsNullOrWhiteSpace($raw)) { return @{} }
    $parsed = $script:Json.DeserializeObject($raw)
    if (-not $parsed -or -not $parsed.ContainsKey("items") -or -not $parsed["items"]) {
      return @{}
    }
    return ConvertTo-StringHashtable $parsed["items"]
  } catch {
    Write-Host "Seed import skipped: $_"
    return @{}
  }
}

function Import-StarlingSeed {
  $items = Read-StarlingSeedItems
  if (-not $items.Count) { return 0 }
  Set-StarlingKvApply -Items $items -DeleteKeys @() | Out-Null
  return [int]$items.Count
}

function Export-StarlingSeed {
  $all = Get-StarlingKvAll
  $copy = New-Object "System.Collections.Generic.Dictionary[string,object]"
  if ($all) {
    $keys = New-Object "System.Collections.Generic.List[string]"
    foreach ($key in $all.Keys) { $keys.Add([string]$key) }
    $keys.Sort()
    $sorted = New-Object "System.Collections.Generic.Dictionary[string,object]"
    foreach ($key in $keys) {
      $sorted[$key] = [string]$all[$key]
    }
    $copy["items"] = $sorted
  } else {
    $copy["items"] = New-Object "System.Collections.Generic.Dictionary[string,object]"
  }
  $copy["savedAt"] = [DateTime]::UtcNow.ToString("o")
  $json = $script:Json.Serialize($copy)
  $dir = Split-Path -Parent $script:StarlingSeedPath
  if (-not (Test-Path -LiteralPath $dir)) {
    New-Item -ItemType Directory -Force -Path $dir | Out-Null
  }
  $tmp = $script:StarlingSeedPath + ".tmp"
  [IO.File]::WriteAllText($tmp, $json)
  Move-Item -LiteralPath $tmp -Destination $script:StarlingSeedPath -Force
}

function Write-Bytes([System.Net.HttpListenerContext]$ctx, [byte[]]$bytes, [string]$contentType, [int]$status) {
  $ctx.Response.StatusCode = $status
  if ($contentType) { $ctx.Response.ContentType = $contentType }
  $ctx.Response.Headers["Cache-Control"] = "no-store"
  $ctx.Response.ContentLength64 = $bytes.Length
  $ctx.Response.OutputStream.Write($bytes, 0, $bytes.Length)
  $ctx.Response.OutputStream.Close()
}

function Write-JsonResponse([System.Net.HttpListenerContext]$ctx, $obj, [int]$status) {
  if ($obj -is [hashtable]) {
    $copy = New-Object "System.Collections.Generic.Dictionary[string,object]"
    foreach ($key in $obj.Keys) {
      $copy[[string]$key] = $obj[$key]
    }
    $obj = $copy
  }
  $json = $script:Json.Serialize($obj)
  $bytes = [Text.Encoding]::UTF8.GetBytes($json)
  Write-Bytes $ctx $bytes "application/json; charset=utf-8" $status
}

function Read-Body([System.Net.HttpListenerRequest]$req) {
  $reader = New-Object IO.StreamReader($req.InputStream, [Text.Encoding]::UTF8)
  try { return $reader.ReadToEnd() } finally { $reader.Close() }
}

function Test-LocalApiRequest([System.Net.HttpListenerRequest]$req) {
  if (-not $req.IsLocal) { return $false }
  $origin = $req.Headers["Origin"]
  if ($origin -and $origin -notmatch "^https?://(localhost|127\.0\.0\.1)(:\d+)?$") {
    return $false
  }
  return $true
}

function ConvertTo-StringHashtable($obj) {
  $map = @{}
  if (-not $obj) { return $map }
  foreach ($key in $obj.Keys) {
    $map[[string]$key] = [string]$obj[$key]
  }
  return $map
}

function Handle-Api([System.Net.HttpListenerContext]$ctx) {
  $req = $ctx.Request
  if (-not (Test-LocalApiRequest $req)) {
    Write-JsonResponse $ctx @{ ok = $false; error = "forbidden" } 403
    return
  }

  $path = $req.Url.AbsolutePath.TrimEnd("/").ToLowerInvariant()
  if ($path -eq "") { $path = "/" }

  if ($path -eq "/api/health" -and $req.HttpMethod -eq "GET") {
    Write-JsonResponse $ctx (Get-StarlingDbInfo) 200
    return
  }

  if ($path -eq "/api/kv" -and $req.HttpMethod -eq "GET") {
    $items = Get-StarlingKvAll
    Write-JsonResponse $ctx @{ ok = $true; items = $items } 200
    return
  }

  if ($path -eq "/api/kv" -and $req.HttpMethod -eq "POST") {
    $raw = Read-Body $req
    if ([string]::IsNullOrWhiteSpace($raw)) {
      $err = New-Object "System.Collections.Generic.Dictionary[string,object]"
      $err["ok"] = $false
      $err["error"] = "empty body"
      Write-JsonResponse $ctx $err 400
      return
    }
    $parsed = $script:Json.DeserializeObject($raw)
    $items = @{}
    $deletes = @()
    if ($parsed.ContainsKey("items") -and $parsed["items"]) {
      $items = ConvertTo-StringHashtable $parsed["items"]
    }
    if ($parsed.ContainsKey("deleteKeys") -and $parsed["deleteKeys"]) {
      $deletes = @($parsed["deleteKeys"] | ForEach-Object { [string]$_ })
    }
    Set-StarlingKvApply -Items $items -DeleteKeys $deletes | Out-Null
    try { Export-StarlingSeed } catch { Write-Host "Seed export failed: $_" }
    $resp = New-Object "System.Collections.Generic.Dictionary[string,object]"
    $resp["ok"] = $true
    $resp["keys"] = [int]$script:StarlingDb.Count()
    Write-JsonResponse $ctx $resp 200
    return
  }

  Write-JsonResponse $ctx @{ ok = $false; error = "not found" } 404
}

function Handle-Static([System.Net.HttpListenerContext]$ctx) {
  $rel = [Uri]::UnescapeDataString($ctx.Request.Url.AbsolutePath.TrimStart("/"))
  if ([string]::IsNullOrEmpty($rel)) { $rel = "index.html" }
  $rel = $rel -replace "/", [IO.Path]::DirectorySeparatorChar

  $path = [IO.Path]::GetFullPath((Join-Path $root $rel))
  if (-not $path.StartsWith($rootFull, [StringComparison]::OrdinalIgnoreCase)) {
    Write-Bytes $ctx ([Text.Encoding]::UTF8.GetBytes("Not found")) "text/plain; charset=utf-8" 404
    return
  }

  $ext = [IO.Path]::GetExtension($path).ToLowerInvariant()
  if ($blockedExt.ContainsKey($ext) -or $rel.StartsWith(".git")) {
    Write-Bytes $ctx ([Text.Encoding]::UTF8.GetBytes("Not found")) "text/plain; charset=utf-8" 404
    return
  }

  if (-not (Test-Path -LiteralPath $path -PathType Leaf)) {
    Write-Bytes $ctx ([Text.Encoding]::UTF8.GetBytes("Not found: $rel")) "text/plain; charset=utf-8" 404
    return
  }

  $bytes = [IO.File]::ReadAllBytes($path)
  $type = "application/octet-stream"
  if ($mime.ContainsKey($ext)) { $type = $mime[$ext] }

  if ($ext -eq ".html") {
    $text = [Text.Encoding]::UTF8.GetString($bytes)
    if ($text -notmatch "starling-store\.js") {
      $text = [regex]::Replace(
        $text,
        "<head([^>]*)>",
        '<head$1>' + "`r`n  <script src=`"/starling-store.js`"></script>",
        1
      )
      $bytes = [Text.Encoding]::UTF8.GetBytes($text)
    }
  }

  Write-Bytes $ctx $bytes $type 200
}

Initialize-StarlingDb
$imported = Import-StarlingSeed

$listener = New-Object System.Net.HttpListener
# localhost is already reserved for this project; 127.0.0.1 needs a separate URL ACL.
$listener.Prefixes.Add("http://localhost:8765/")
try {
  $listener.Start()
} catch {
  throw "Could not start HTTP listener on port 8765. Stop the existing server and retry. $_"
}
Write-Host "Serving $root"
Write-Host ("SQLite " + $script:StarlingDbPath)
Write-Host ("Seed " + $script:StarlingSeedPath)
if ($imported) { Write-Host "Loaded $imported keys from git seed" }
Write-Host "Listening http://localhost:8765/"

try {
  while ($listener.IsListening) {
    $ctx = $listener.GetContext()
    try {
      $apiPath = $ctx.Request.Url.AbsolutePath
      if ($apiPath.StartsWith("/api/", [StringComparison]::OrdinalIgnoreCase)) {
        Handle-Api $ctx
      } else {
        Handle-Static $ctx
      }
    } catch {
      Write-Host "Request error: $_"
      try {
        Write-JsonResponse $ctx @{ ok = $false; error = $_.Exception.Message } 500
      } catch { }
    }
  }
} finally {
  Close-StarlingDb
  if ($listener.IsListening) { $listener.Stop() }
  $listener.Close()
}
