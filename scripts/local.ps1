# Run from PowerShell for trusted user code only. This mode has no container isolation.
param([int]$Port = 8787)
$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
$env:MEMVIZ_SANDBOX = 'local'
$env:PORT = "$Port"
if (-not $env:MEMVIZ_PYTHON) {
    $python = Get-Command python.exe -CommandType Application -ErrorAction SilentlyContinue
    $cached = Join-Path $HOME '.cache/codex-runtimes/codex-primary-runtime/dependencies/python/python.exe'
    if ($python -and $python.Source -notlike '*\WindowsApps\*') {
        $env:MEMVIZ_PYTHON = $python.Source
    } elseif (Test-Path -LiteralPath $cached) {
        $env:MEMVIZ_PYTHON = $cached
    }
}
if (-not $env:JAVA_HOME -and -not (Get-Command javac.exe -ErrorAction SilentlyContinue)) {
    $cachedJdk = Get-ChildItem -Path "$HOME/.cache/memviz-dev/jdk21/*/bin/javac.exe" -ErrorAction SilentlyContinue |
        Select-Object -First 1
    if ($cachedJdk) { $env:JAVA_HOME = $cachedJdk.Directory.Parent.FullName }
}
node (Join-Path $root 'server/server.mjs')
