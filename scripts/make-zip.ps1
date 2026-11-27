param(
  [Parameter(Mandatory=$true)][string]$SourceDir,
  [Parameter(Mandatory=$true)][string]$OutZip
)

Add-Type -AssemblyName System.IO.Compression
Add-Type -AssemblyName System.IO.Compression.FileSystem

if (Test-Path $OutZip) {
  Remove-Item -Force $OutZip
}

$resolvedSource = (Resolve-Path $SourceDir).Path.TrimEnd('\')
$fullOut = [System.IO.Path]::GetFullPath($OutZip)

$zip = [System.IO.Compression.ZipFile]::Open($fullOut, [System.IO.Compression.ZipArchiveMode]::Create)

Get-ChildItem -Path $resolvedSource -Recurse -File -Force | ForEach-Object {
  $rel = $_.FullName.Substring($resolvedSource.Length + 1).Replace('\', '/')
  [System.IO.Compression.ZipFileExtensions]::CreateEntryFromFile($zip, $_.FullName, $rel)
}

$zip.Dispose()
Write-Host "✓ Canonical zip created: $OutZip"
