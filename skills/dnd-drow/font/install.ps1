# Installs the font from this folder for the current user (the same as "Install" in the font window).
Add-Type -AssemblyName System.Drawing
$file = (Get-ChildItem $PSScriptRoot -Filter *.ttf | Select-Object -First 1).FullName
$name = [IO.Path]::GetFileNameWithoutExtension($file)
$key = 'HKCU:\Software\Microsoft\Windows NT\CurrentVersion\Fonts'
$old = (Get-ItemProperty $key -ErrorAction SilentlyContinue)."$name (TrueType)"
if ($old) { "Already installed: $old" } else {
  (New-Object -ComObject Shell.Application).Namespace(0x14).CopyHere($file, 0x14)
  Start-Sleep 3
  $new = (Get-ItemProperty $key -ErrorAction SilentlyContinue)."$name (TrueType)"
  if ($new) { "INSTALLED: $new" } else { "NOT INSTALLED" }
}
"Windows sees it: " + [bool]((New-Object System.Drawing.Text.InstalledFontCollection).Families | Where-Object Name -eq $name)
