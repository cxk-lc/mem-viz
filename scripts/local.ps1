# Run from PowerShell for trusted user code only. This mode has no container isolation.
param([int]$Port = 8787)
$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
$env:MEMVIZ_SANDBOX = 'local'
$env:PORT = "$Port"
node (Join-Path $root 'server/server.mjs')
