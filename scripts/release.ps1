#requires -Version 7.0
$ErrorActionPreference = 'Stop'
Push-Location (Join-Path $PSScriptRoot '..')
try {
    $v = (Get-Content extension/manifest.json -Raw | ConvertFrom-Json).version
    $tag = "v$v"
    if ((git rev-parse --verify "refs/tags/$tag^{commit}") -ne (git rev-parse HEAD)) { throw 'Check out the release tag first' }
    if (git status --porcelain --untracked-files=normal) { throw 'Use a clean checkout' }
    node safari/package.mjs --check
    if ($LASTEXITCODE) { throw 'Safari source preflight failed' }
    & ./scripts/package.ps1
    $out = "dist/$tag"
    $name = "douyin-like-manager-$v"
    git archive --format=zip --prefix="$name/" -o "$out/$name-source.zip" $tag
    if ($LASTEXITCODE) { throw 'Source archive failed' }
    git archive --format=zip --prefix="$name-safari/" -o "$out/$name-safari-source.zip" $tag -- extension safari scripts/check.mjs LICENSE PRIVACY.md PRIVACY.en.md
    if ($LASTEXITCODE) { throw 'Safari archive failed' }
    $sums = foreach ($suffix in 'chrome','edge','source','safari-source') {
        $file = "$name-$suffix.zip"
        (Get-FileHash "$out/$file").Hash.ToLowerInvariant() + '  ' + $file
    }
    $sums | Set-Content "$out/SHA256SUMS.txt" -Encoding ascii
} finally { Pop-Location }

