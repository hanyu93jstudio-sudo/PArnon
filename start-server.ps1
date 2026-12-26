param(
  [int]$Port = 8080,
  [switch]$NoBrowser
)

$ErrorActionPreference = "Stop"

$RootDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$PublicDir = Join-Path $RootDir "public"
$DataDir = Join-Path $RootDir "data"
$DbPath = Join-Path $DataDir "db.json"
$DefaultDbPath = Join-Path $DataDir "default-db.json"

if (-not (Test-Path $DataDir)) {
  New-Item -ItemType Directory -Path $DataDir | Out-Null
}

$Utf8NoBom = New-Object System.Text.UTF8Encoding($false)

if (-not (Test-Path $DbPath)) {
  if (Test-Path $DefaultDbPath) {
    $seedText = [System.IO.File]::ReadAllText($DefaultDbPath, $Utf8NoBom)
    [System.IO.File]::WriteAllText($DbPath, $seedText, $Utf8NoBom)
  } else {
    throw "Missing seed database at $DefaultDbPath"
  }
}

$MimeTypes = @{
  ".html" = "text/html; charset=utf-8"
  ".css"  = "text/css; charset=utf-8"
  ".js"   = "application/javascript; charset=utf-8"
  ".mjs"  = "application/javascript; charset=utf-8"
  ".json" = "application/json; charset=utf-8"
  ".svg"  = "image/svg+xml"
  ".png"  = "image/png"
  ".jpg"  = "image/jpeg"
  ".jpeg" = "image/jpeg"
  ".webp" = "image/webp"
  ".ico"  = "image/x-icon"
  ".txt"  = "text/plain; charset=utf-8"
  ".xml"  = "application/xml; charset=utf-8"
}

function Send-JsonResponse {
  param(
    [System.Net.HttpListenerResponse]$Response,
    [int]$StatusCode,
    [string]$JsonText
  )
  $Response.StatusCode = $StatusCode
  $Response.ContentType = "application/json; charset=utf-8"
  $Response.Headers["Cache-Control"] = "no-store"
  $bytes = $Utf8NoBom.GetBytes($JsonText)
  $Response.ContentLength64 = $bytes.Length
  $Response.OutputStream.Write($bytes, 0, $bytes.Length)
  $Response.OutputStream.Close()
}

function Send-BytesResponse {
  param(
    [System.Net.HttpListenerResponse]$Response,
    [int]$StatusCode,
    [string]$ContentType,
    [byte[]]$Bytes
  )
  $Response.StatusCode = $StatusCode
  $Response.ContentType = $ContentType
  $Response.Headers["Cache-Control"] = "no-cache"
  $Response.ContentLength64 = $Bytes.Length
  $Response.OutputStream.Write($Bytes, 0, $Bytes.Length)
  $Response.OutputStream.Close()
}

function Read-RequestBody {
  param([System.Net.HttpListenerRequest]$Request)
  $reader = New-Object System.IO.StreamReader($Request.InputStream, $Utf8NoBom)
  try {
    return $reader.ReadToEnd()
  } finally {
    $reader.Dispose()
  }
}

$listener = New-Object System.Net.HttpListener
$prefix = "http://localhost:$Port/"
$listener.Prefixes.Add($prefix)

try {
  $listener.Start()
} catch {
  Write-Host "Cannot bind to $prefix - check if port $Port is already in use." -ForegroundColor Red
  throw
}

Write-Host "The One Safety Course App running at $prefix" -ForegroundColor Green
Write-Host "Database file: $DbPath" -ForegroundColor Cyan
Write-Host "Press Ctrl+C to stop the server." -ForegroundColor Yellow

if (-not $NoBrowser) {
  Start-Process $prefix
}

$DbLock = New-Object System.Object

try {
  while ($listener.IsListening) {
    $context = $listener.GetContext()
    $req = $context.Request
    $res = $context.Response
    $path = $req.Url.AbsolutePath

    try {
      if ($path -eq "/api/health" -and $req.HttpMethod -eq "GET") {
        Send-JsonResponse -Response $res -StatusCode 200 -JsonText '{"ok":true,"mode":"server"}'
        continue
      }

      if ($path -eq "/api/data" -and $req.HttpMethod -eq "GET") {
        [System.Threading.Monitor]::Enter($DbLock)
        try {
          $jsonText = [System.IO.File]::ReadAllText($DbPath, $Utf8NoBom)
        } finally {
          [System.Threading.Monitor]::Exit($DbLock)
        }
        Send-JsonResponse -Response $res -StatusCode 200 -JsonText $jsonText
        continue
      }

      if ($path -eq "/api/data" -and $req.HttpMethod -eq "PUT") {
        $body = Read-RequestBody -Request $req
        # Validate JSON structure before overwriting db.json
        $parsed = $body | ConvertFrom-Json
        if ($null -eq $parsed -or $null -eq $parsed.courses -or $null -eq $parsed.categories) {
          Send-JsonResponse -Response $res -StatusCode 400 -JsonText '{"error":"Invalid database payload"}'
          continue
        }
        [System.Threading.Monitor]::Enter($DbLock)
        try {
          $tempPath = "$DbPath.tmp"
          [System.IO.File]::WriteAllText($tempPath, $body, $Utf8NoBom)
          Move-Item -Path $tempPath -Destination $DbPath -Force
        } finally {
          [System.Threading.Monitor]::Exit($DbLock)
        }
        Send-JsonResponse -Response $res -StatusCode 200 -JsonText '{"ok":true}'
        continue
      }

      if ($path -eq "/api/registrations" -and $req.HttpMethod -eq "POST") {
        $body = Read-RequestBody -Request $req
        $entry = $body | ConvertFrom-Json
        if ($null -eq $entry -or [string]::IsNullOrWhiteSpace($entry.fullName) -or [string]::IsNullOrWhiteSpace($entry.phone)) {
          Send-JsonResponse -Response $res -StatusCode 400 -JsonText '{"error":"Missing required registration fields"}'
          continue
        }

        [System.Threading.Monitor]::Enter($DbLock)
        try {
          $currentRaw = [System.IO.File]::ReadAllText($DbPath, $Utf8NoBom)
          $db = $currentRaw | ConvertFrom-Json

          if ($entry.type -eq "Public" -and -not [string]::IsNullOrWhiteSpace($entry.scheduleId) -and $null -ne $db.schedules) {
            $requestedSeats = [int]$entry.seats
            if ($requestedSeats -lt 1) { $requestedSeats = 1 }
            foreach ($sch in $db.schedules) {
              if ($sch.id -eq $entry.scheduleId) {
                $curLeft = [int]$sch.seatsLeft
                if ($requestedSeats -gt $curLeft) {
                  Send-JsonResponse -Response $res -StatusCode 400 -JsonText "{`"ok`":false,`"error`":`"ที่นั่งคงเหลือไม่เพียงพอ (เหลือ $curLeft ที่นั่ง)`"}"
                  $db = $null
                  break
                }
                $newLeft = [Math]::Max(0, $curLeft - $requestedSeats)
                $sch.seatsLeft = $newLeft
                if ($newLeft -eq 0) {
                  $sch.status = "full"
                } elseif ($newLeft -le 5) {
                  $sch.status = "almost_full"
                }
                break
              }
            }
            if ($null -eq $db) { continue }
          }

          $regs = New-Object System.Collections.ArrayList
          if ($null -ne $db.registrations) {
            foreach ($r in $db.registrations) { [void]$regs.Add($r) }
          }
          [void]$regs.Insert(0, $entry)
          $db.registrations = @($regs)

          $updatedJson = $db | ConvertTo-Json -Depth 12
          $tempPath = "$DbPath.tmp"
          [System.IO.File]::WriteAllText($tempPath, $updatedJson, $Utf8NoBom)
          Move-Item -Path $tempPath -Destination $DbPath -Force
        } finally {
          [System.Threading.Monitor]::Exit($DbLock)
        }
        Send-JsonResponse -Response $res -StatusCode 201 -JsonText '{"ok":true}'
        continue
      }

      if ($path -eq "/api/members/register" -and $req.HttpMethod -eq "POST") {
        $body = Read-RequestBody -Request $req
        $payload = $body | ConvertFrom-Json
        $email = if ($payload.email) { $payload.email.Trim().ToLowerInvariant() } else { "" }
        $phone = if ($payload.phone) { $payload.phone.Trim() } else { "" }
        $fullName = if ($payload.fullName) { $payload.fullName.Trim() } else { "" }
        $pwHash = if ($payload.passwordHash) { $payload.passwordHash.Trim() } else { "" }

        if ([string]::IsNullOrWhiteSpace($email) -or [string]::IsNullOrWhiteSpace($phone) -or [string]::IsNullOrWhiteSpace($fullName) -or [string]::IsNullOrWhiteSpace($pwHash)) {
          Send-JsonResponse -Response $res -StatusCode 400 -JsonText '{"ok":false,"error":"Missing required fields"}'
          continue
        }

        [System.Threading.Monitor]::Enter($DbLock)
        try {
          $currentRaw = [System.IO.File]::ReadAllText($DbPath, $Utf8NoBom)
          $db = $currentRaw | ConvertFrom-Json
          $members = New-Object System.Collections.ArrayList
          if ($null -ne $db.members) {
            foreach ($m in $db.members) {
              if ($m.email -and $m.email.ToLowerInvariant() -eq $email) {
                Send-JsonResponse -Response $res -StatusCode 409 -JsonText '{"ok":false,"error":"อีเมลนี้ถูกสมัครสมาชิกไว้แล้ว"}'
                $members = $null
                break
              }
              [void]$members.Add($m)
            }
          }
          if ($null -eq $members) { continue }

          $newMember = [PSCustomObject]@{
            id = "usr-" + [DateTimeOffset]::UtcNow.ToUnixTimeMilliseconds()
            email = $email
            phone = $phone
            fullName = $fullName
            company = if ($payload.company) { $payload.company.Trim() } else { "" }
            passwordHash = $pwHash
            role = "member"
            createdAt = (Get-Date).ToString("o")
          }
          [void]$members.Add($newMember)
          $db | Add-Member -NotePropertyName "members" -NotePropertyValue @($members) -Force

          $updatedJson = $db | ConvertTo-Json -Depth 12
          $tempPath = "$DbPath.tmp"
          [System.IO.File]::WriteAllText($tempPath, $updatedJson, $Utf8NoBom)
          Move-Item -Path $tempPath -Destination $DbPath -Force

          $safeUser = [PSCustomObject]@{
            id = $newMember.id
            email = $newMember.email
            phone = $newMember.phone
            fullName = $newMember.fullName
            company = $newMember.company
            role = $newMember.role
            createdAt = $newMember.createdAt
          }
          $respJson = ([PSCustomObject]@{ ok = $true; user = $safeUser }) | ConvertTo-Json -Depth 6
          Send-JsonResponse -Response $res -StatusCode 201 -JsonText $respJson
        } finally {
          [System.Threading.Monitor]::Exit($DbLock)
        }
        continue
      }

      if ($path -eq "/api/members/profile" -and $req.HttpMethod -eq "POST") {
        $body = Read-RequestBody -Request $req
        $payload = $body | ConvertFrom-Json
        $userId = if ($payload.userId) { $payload.userId.Trim() } else { "" }
        $fullName = if ($payload.fullName) { $payload.fullName.Trim() } else { "" }
        $phone = if ($payload.phone) { $payload.phone.Trim() } else { "" }
        $company = if ($payload.company) { $payload.company.Trim() } else { "" }
        if ([string]::IsNullOrWhiteSpace($userId) -or [string]::IsNullOrWhiteSpace($fullName) -or [string]::IsNullOrWhiteSpace($phone)) {
          Send-JsonResponse -Response $res -StatusCode 400 -JsonText '{"ok":false,"error":"กรุณากรอกชื่อ-นามสกุลและเบอร์โทรศัพท์"}'
          continue
        }

        [System.Threading.Monitor]::Enter($DbLock)
        try {
          $currentRaw = [System.IO.File]::ReadAllText($DbPath, $Utf8NoBom)
          $db = $currentRaw | ConvertFrom-Json
          $foundUser = $null
          if ($null -ne $db.members) {
            foreach ($m in $db.members) {
              if ($m.id -eq $userId) {
                $m.fullName = $fullName
                $m.phone = $phone
                $m.company = $company
                $foundUser = [PSCustomObject]@{
                  id = $m.id; email = $m.email; phone = $m.phone
                  fullName = $m.fullName; company = $m.company; role = $m.role; createdAt = $m.createdAt
                }
                break
              }
            }
          }
          if ($null -eq $foundUser) {
            Send-JsonResponse -Response $res -StatusCode 404 -JsonText '{"ok":false,"error":"ไม่พบบัญชีสมาชิก"}'
            continue
          }
          $updatedJson = $db | ConvertTo-Json -Depth 12
          $tempPath = "$DbPath.tmp"
          [System.IO.File]::WriteAllText($tempPath, $updatedJson, $Utf8NoBom)
          Move-Item -Path $tempPath -Destination $DbPath -Force
          $respJson = ([PSCustomObject]@{ ok = $true; user = $foundUser }) | ConvertTo-Json -Depth 6
          Send-JsonResponse -Response $res -StatusCode 200 -JsonText $respJson
        } finally {
          [System.Threading.Monitor]::Exit($DbLock)
        }
        continue
      }

      if ($path -eq "/api/members/change-password" -and $req.HttpMethod -eq "POST") {
        $body = Read-RequestBody -Request $req
        $payload = $body | ConvertFrom-Json
        $userId = if ($payload.userId) { $payload.userId.Trim() } else { "" }
        $curHash = if ($payload.currentHash) { $payload.currentHash.Trim() } else { "" }
        $newHash = if ($payload.newHash) { $payload.newHash.Trim() } else { "" }
        if ([string]::IsNullOrWhiteSpace($userId) -or [string]::IsNullOrWhiteSpace($curHash) -or [string]::IsNullOrWhiteSpace($newHash)) {
          Send-JsonResponse -Response $res -StatusCode 400 -JsonText '{"ok":false,"error":"ข้อมูลไม่ครบถ้วน"}'
          continue
        }
        [System.Threading.Monitor]::Enter($DbLock)
        try {
          $currentRaw = [System.IO.File]::ReadAllText($DbPath, $Utf8NoBom)
          $db = $currentRaw | ConvertFrom-Json
          $ok = $false
          if ($null -ne $db.members) {
            foreach ($m in $db.members) {
              if ($m.id -eq $userId) {
                if ($m.passwordHash -ne $curHash) { break }
                $m.passwordHash = $newHash
                $ok = $true
                break
              }
            }
          }
          if (-not $ok) {
            Send-JsonResponse -Response $res -StatusCode 400 -JsonText '{"ok":false,"error":"รหัสผ่านปัจจุบันไม่ถูกต้อง"}'
            continue
          }
          $updatedJson = $db | ConvertTo-Json -Depth 12
          $tempPath = "$DbPath.tmp"
          [System.IO.File]::WriteAllText($tempPath, $updatedJson, $Utf8NoBom)
          Move-Item -Path $tempPath -Destination $DbPath -Force
          Send-JsonResponse -Response $res -StatusCode 200 -JsonText '{"ok":true}'
        } finally {
          [System.Threading.Monitor]::Exit($DbLock)
        }
        continue
      }

      if ($path -eq "/api/members/reset-password" -and $req.HttpMethod -eq "POST") {
        $body = Read-RequestBody -Request $req
        $payload = $body | ConvertFrom-Json
        $email = if ($payload.email) { $payload.email.Trim().ToLowerInvariant() } else { "" }
        $phone = if ($payload.phone) { ($payload.phone -replace '[^0-9]', '') } else { "" }
        $newHash = if ($payload.newHash) { $payload.newHash.Trim() } else { "" }
        if ([string]::IsNullOrWhiteSpace($email) -or [string]::IsNullOrWhiteSpace($phone) -or [string]::IsNullOrWhiteSpace($newHash)) {
          Send-JsonResponse -Response $res -StatusCode 400 -JsonText '{"ok":false,"error":"กรุณากรอกอีเมล เบอร์โทร และรหัสผ่านใหม่"}'
          continue
        }
        [System.Threading.Monitor]::Enter($DbLock)
        try {
          $currentRaw = [System.IO.File]::ReadAllText($DbPath, $Utf8NoBom)
          $db = $currentRaw | ConvertFrom-Json
          $matched = $false
          if ($null -ne $db.members) {
            foreach ($m in $db.members) {
              $mPhone = if ($m.phone) { ($m.phone -replace '[^0-9]', '') } else { "" }
              if ($m.email -and $m.email.ToLowerInvariant() -eq $email -and $mPhone -eq $phone) {
                $m.passwordHash = $newHash
                $matched = $true
                break
              }
            }
          }
          if (-not $matched) {
            Send-JsonResponse -Response $res -StatusCode 404 -JsonText '{"ok":false,"error":"ไม่พบบัญชีที่อีเมลและเบอร์โทรศัพท์ตรงกัน"}'
            continue
          }
          $updatedJson = $db | ConvertTo-Json -Depth 12
          $tempPath = "$DbPath.tmp"
          [System.IO.File]::WriteAllText($tempPath, $updatedJson, $Utf8NoBom)
          Move-Item -Path $tempPath -Destination $DbPath -Force
          Send-JsonResponse -Response $res -StatusCode 200 -JsonText '{"ok":true}'
        } finally {
          [System.Threading.Monitor]::Exit($DbLock)
        }
        continue
      }

      if ($path -eq "/api/roster" -and $req.HttpMethod -eq "POST") {
        $body = Read-RequestBody -Request $req
        $entry = $body | ConvertFrom-Json
        if ($null -eq $entry -or [string]::IsNullOrWhiteSpace($entry.fullName)) {
          Send-JsonResponse -Response $res -StatusCode 400 -JsonText '{"ok":false,"error":"กรุณาระบุชื่อผู้เข้าอบรม"}'
          continue
        }
        [System.Threading.Monitor]::Enter($DbLock)
        try {
          $currentRaw = [System.IO.File]::ReadAllText($DbPath, $Utf8NoBom)
          $db = $currentRaw | ConvertFrom-Json
          $list = New-Object System.Collections.ArrayList
          if ($null -ne $db.roster) {
            foreach ($r in $db.roster) { [void]$list.Add($r) }
          }
          [void]$list.Insert(0, $entry)
          $db | Add-Member -NotePropertyName "roster" -NotePropertyValue @($list) -Force
          $updatedJson = $db | ConvertTo-Json -Depth 12
          $tempPath = "$DbPath.tmp"
          [System.IO.File]::WriteAllText($tempPath, $updatedJson, $Utf8NoBom)
          Move-Item -Path $tempPath -Destination $DbPath -Force
        } finally {
          [System.Threading.Monitor]::Exit($DbLock)
        }
        Send-JsonResponse -Response $res -StatusCode 201 -JsonText '{"ok":true}'
        continue
      }

      if ($path -eq "/api/contact" -and $req.HttpMethod -eq "POST") {
        $body = Read-RequestBody -Request $req
        $entry = $body | ConvertFrom-Json
        if ($null -eq $entry -or [string]::IsNullOrWhiteSpace($entry.fullName) -or [string]::IsNullOrWhiteSpace($entry.phone)) {
          Send-JsonResponse -Response $res -StatusCode 400 -JsonText '{"ok":false,"error":"กรุณากรอกชื่อ-นามสกุล และเบอร์โทรศัพท์"}'
          continue
        }
        [System.Threading.Monitor]::Enter($DbLock)
        try {
          $currentRaw = [System.IO.File]::ReadAllText($DbPath, $Utf8NoBom)
          $db = $currentRaw | ConvertFrom-Json
          $list = New-Object System.Collections.ArrayList
          if ($null -ne $db.contactMessages) {
            foreach ($m in $db.contactMessages) { [void]$list.Add($m) }
          }
          [void]$list.Insert(0, $entry)
          $db | Add-Member -NotePropertyName "contactMessages" -NotePropertyValue @($list) -Force
          $updatedJson = $db | ConvertTo-Json -Depth 12
          $tempPath = "$DbPath.tmp"
          [System.IO.File]::WriteAllText($tempPath, $updatedJson, $Utf8NoBom)
          Move-Item -Path $tempPath -Destination $DbPath -Force
        } finally {
          [System.Threading.Monitor]::Exit($DbLock)
        }
        Send-JsonResponse -Response $res -StatusCode 201 -JsonText '{"ok":true}'
        continue
      }

      if ($path -eq "/api/assessments" -and $req.HttpMethod -eq "POST") {
        $body = Read-RequestBody -Request $req
        $entry = $body | ConvertFrom-Json
        [System.Threading.Monitor]::Enter($DbLock)
        try {
          $currentRaw = [System.IO.File]::ReadAllText($DbPath, $Utf8NoBom)
          $db = $currentRaw | ConvertFrom-Json
          $list = New-Object System.Collections.ArrayList
          if ($null -ne $db.assessments) {
            foreach ($a in $db.assessments) { [void]$list.Add($a) }
          }
          [void]$list.Insert(0, $entry)
          $db | Add-Member -NotePropertyName "assessments" -NotePropertyValue @($list) -Force

          $updatedJson = $db | ConvertTo-Json -Depth 12
          $tempPath = "$DbPath.tmp"
          [System.IO.File]::WriteAllText($tempPath, $updatedJson, $Utf8NoBom)
          Move-Item -Path $tempPath -Destination $DbPath -Force
        } finally {
          [System.Threading.Monitor]::Exit($DbLock)
        }
        Send-JsonResponse -Response $res -StatusCode 201 -JsonText '{"ok":true}'
        continue
      }

      if ($path -eq "/api/reset" -and $req.HttpMethod -eq "POST") {
        [System.Threading.Monitor]::Enter($DbLock)
        try {
          $seedText = [System.IO.File]::ReadAllText($DefaultDbPath, $Utf8NoBom)
          [System.IO.File]::WriteAllText($DbPath, $seedText, $Utf8NoBom)
        } finally {
          [System.Threading.Monitor]::Exit($DbLock)
        }
        Send-JsonResponse -Response $res -StatusCode 200 -JsonText $seedText
        continue
      }

      # Static file resolution
      $relativePath = $path.TrimStart("/")
      if ([string]::IsNullOrWhiteSpace($relativePath)) {
        $relativePath = "index.html"
      }
      $relativePath = $relativePath.Replace("/", "\")
      $candidate = [System.IO.Path]::GetFullPath((Join-Path $PublicDir $relativePath))
      $publicFull = [System.IO.Path]::GetFullPath($PublicDir)

      if (-not $candidate.StartsWith($publicFull, [System.StringComparison]::OrdinalIgnoreCase)) {
        Send-JsonResponse -Response $res -StatusCode 403 -JsonText '{"error":"Forbidden"}'
        continue
      }

      if (Test-Path $candidate -PathType Container) {
        $dirIndex = Join-Path $candidate "index.html"
        if (Test-Path $dirIndex -PathType Leaf) {
          $candidate = $dirIndex
        }
      }

      if (-not (Test-Path $candidate -PathType Leaf)) {
        # Fallback to index.html for unknown routes
        $candidate = Join-Path $PublicDir "index.html"
      }

      $ext = [System.IO.Path]::GetExtension($candidate).ToLowerInvariant()
      $contentType = if ($MimeTypes.ContainsKey($ext)) { $MimeTypes[$ext] } else { "application/octet-stream" }
      $bytes = [System.IO.File]::ReadAllBytes($candidate)
      Send-BytesResponse -Response $res -StatusCode 200 -ContentType $contentType -Bytes $bytes
    } catch {
      $errMsg = ($_.Exception.Message -replace '"', '\"')
      Send-JsonResponse -Response $res -StatusCode 500 -JsonText "{`"error`":`"$errMsg`"}"
    }
  }
} finally {
  $listener.Stop()
  $listener.Close()
}
