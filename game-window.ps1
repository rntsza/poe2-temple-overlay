$ErrorActionPreference = 'Stop'
Add-Type @"
using System;
using System.Runtime.InteropServices;
public static class TempleWindow {
  [StructLayout(LayoutKind.Sequential)] public struct RECT { public int Left, Top, Right, Bottom; }
  [DllImport("dwmapi.dll")] public static extern int DwmGetWindowAttribute(IntPtr hwnd, int attr, out RECT rect, int size);
  [DllImport("user32.dll")] public static extern bool GetWindowRect(IntPtr hwnd, out RECT rect);
  [DllImport("user32.dll")] public static extern bool IsIconic(IntPtr hwnd);
  [DllImport("user32.dll")] public static extern IntPtr GetForegroundWindow();
  [DllImport("user32.dll")] public static extern IntPtr SetThreadDpiAwarenessContext(IntPtr ctx);
}
"@
$p = Get-Process -ErrorAction SilentlyContinue | Where-Object { $_.ProcessName -match '^PathOfExile(?:2)?(?:_x64)?(?:Steam|EGS)?$' -and $_.MainWindowTitle -eq 'Path of Exile 2' -and $_.MainWindowHandle -ne 0 } | Select-Object -First 1
if (-not $p) { 'null'; exit }
$null = [TempleWindow]::SetThreadDpiAwarenessContext([IntPtr](-4))
$h = $p.MainWindowHandle
$r = New-Object 'TempleWindow+RECT'
if ([TempleWindow]::DwmGetWindowAttribute($h,9,[ref]$r,16) -ne 0) { if (-not [TempleWindow]::GetWindowRect($h,[ref]$r)) { 'null'; exit } }
@{handle=$h.ToInt64(); title=$p.MainWindowTitle; process=$p.ProcessName; x=$r.Left; y=$r.Top; width=$r.Right-$r.Left; height=$r.Bottom-$r.Top; minimized=[TempleWindow]::IsIconic($h); foreground=([TempleWindow]::GetForegroundWindow() -eq $h)} | ConvertTo-Json -Compress

