$ErrorActionPreference = 'Stop'

$source = Get-ChildItem -LiteralPath $PSScriptRoot -Directory -Filter '*.ulanziPlugin' | Select-Object -First 1
$version = (Get-Content -LiteralPath "$($source.FullName)\manifest.json" -Raw -Encoding UTF8 | ConvertFrom-Json).Version
$staging = Join-Path ([IO.Path]::GetTempPath()) ("ulanzi-" + [guid]::NewGuid().ToString('N').Substring(0, 8))
$plugin = Join-Path $staging $source.Name
$dist = Join-Path $PSScriptRoot 'dist'
$zip = Join-Path $dist "$(Split-Path $PSScriptRoot -Leaf)-$version.zip"

New-Item -ItemType Directory -Force -Path $staging, $dist | Out-Null
Copy-Item -LiteralPath $source.FullName -Destination $staging -Recurse
Copy-Item -LiteralPath "$PSScriptRoot\LICENSE" -Destination $plugin

Push-Location $plugin
try {
  npm ci --omit=dev --ignore-scripts --no-audit --no-fund
  if ($LASTEXITCODE) { throw 'npm ci failed' }

  if (Test-Path -LiteralPath "$PSScriptRoot\prune.mjs") {
    node "$PSScriptRoot\prune.mjs"
    if ($LASTEXITCODE) { throw 'could not prune node_modules' }
  }

  if (Test-Path helper) {
    $compiler = "$env:WINDIR\Microsoft.NET\Framework64\v4.0.30319\csc.exe"
    Push-Location helper
    foreach ($file in Get-ChildItem -Filter '*.cs') {
      & $compiler /nologo /optimize /target:winexe "/out:$($file.BaseName).exe" $file.Name
      if ($LASTEXITCODE) { throw "could not compile $($file.Name)" }
    }
    Pop-Location
  }
} finally {
  Pop-Location
}

if (Test-Path -LiteralPath $zip) { Remove-Item -LiteralPath $zip }
& "$env:WINDIR\System32\tar.exe" -a -c -f $zip -C $staging $source.Name
if ($LASTEXITCODE) { throw 'could not create the zip file' }
Remove-Item -LiteralPath $staging -Recurse -Force
Write-Host $zip
