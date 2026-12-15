#requires -Version 7.0
$ErrorActionPreference = 'Stop'
Push-Location (Join-Path $PSScriptRoot '..')
try {
    node scripts/check.mjs
    if ($LASTEXITCODE) { throw 'Review checks failed' }
    $version = (Get-Content extension/manifest.json -Raw | ConvertFrom-Json).version
    $dest = [IO.Path]::GetFullPath((Join-Path $PWD "dist/v$version"))
    New-Item -ItemType Directory -Path $dest -Force | Out-Null
    $files = @(Get-ChildItem extension -File | Sort-Object Name) + @(Get-Item LICENSE)
    $name = "douyin-like-manager-$version"
    $zip = Join-Path $dest "$name-chrome.zip"
    $out = [IO.File]::Open($zip,[IO.FileMode]::Create)
    try {
        $archive = [IO.Compression.ZipArchive]::new($out,[IO.Compression.ZipArchiveMode]::Create)
        try {
            foreach ($file in $files) {
                $entry = $archive.CreateEntry($file.Name)
                $entry.LastWriteTime = [DateTimeOffset]::new(2000,1,1,0,0,0,[TimeSpan]::Zero)
                $stream = $entry.Open()
                try { $stream.Write([IO.File]::ReadAllBytes($file.FullName)) } finally { $stream.Dispose() }
            }
        } finally { $archive.Dispose() }
    } finally { $out.Dispose() }
    $edge = Join-Path $dest "$name-edge.zip"
    Copy-Item -LiteralPath $zip -Destination $edge -Force
    $hashes = foreach ($path in @($zip,$edge)) {
        $archive = [IO.Compression.ZipFile]::OpenRead($path)
        try {
            if ($archive.Entries.Count -ne $files.Count) { throw 'Unexpected ZIP entries' }
            foreach ($file in $files) {
                $stream = $archive.GetEntry($file.Name).Open()
                try { if ((Get-FileHash -InputStream $stream).Hash -ne (Get-FileHash $file.FullName).Hash) { throw $file.Name } }
                finally { $stream.Dispose() }
            }
        } finally { $archive.Dispose() }
        (Get-FileHash $path).Hash.ToLowerInvariant() + '  ' + [IO.Path]::GetFileName($path)
    }
    $hashes | Set-Content (Join-Path $dest SHA256SUMS.txt) -Encoding ascii
    $hashes
} finally { Pop-Location }
