param([int]$OwnerProcessId,[string]$IconFile,[string]$StatusFile)
$ErrorActionPreference='Stop'
Add-Type @'
using System;
using System.Runtime.InteropServices;
public static class ThemeWindowIcon {
 [DllImport("user32.dll",CharSet=CharSet.Unicode)] public static extern IntPtr LoadImage(IntPtr instance,string name,uint type,int width,int height,uint flags);
 [DllImport("user32.dll")] public static extern IntPtr SendMessageTimeout(IntPtr window,uint message,IntPtr wParam,IntPtr lParam,uint flags,uint timeout,out IntPtr result);
 [DllImport("user32.dll")] public static extern bool IsWindow(IntPtr window);
 [DllImport("user32.dll")] public static extern bool DestroyIcon(IntPtr icon);
 public static IntPtr Read(IntPtr window,int kind) { IntPtr result; SendMessageTimeout(window,0x7f,(IntPtr)kind,IntPtr.Zero,2,1000,out result); return result; }
 public static void Set(IntPtr window,int kind,IntPtr icon) { IntPtr result; SendMessageTimeout(window,0x80,(IntPtr)kind,icon,2,1000,out result); }
}
'@
$small=[ThemeWindowIcon]::LoadImage([IntPtr]::Zero,$IconFile,1,16,16,0x10)
$large=[ThemeWindowIcon]::LoadImage([IntPtr]::Zero,$IconFile,1,32,32,0x10)
if($small -eq [IntPtr]::Zero -or $large -eq [IntPtr]::Zero){throw 'Cannot load theme icon'}
$original=@{}
try {
 while(Get-Process -Id $OwnerProcessId -ErrorAction SilentlyContinue){
  foreach($process in @(Get-Process -Name ChatGPT -ErrorAction SilentlyContinue)){
   # Only the supported packaged ChatGPT main window, never pet or unrelated windows.
   if($process.Path -notmatch '\\WindowsApps\\OpenAI\.Codex_[^\\]+\\app\\ChatGPT\.exe$' -or $process.MainWindowTitle -ne 'ChatGPT'){continue}
   $window=$process.MainWindowHandle
   if($window -eq [IntPtr]::Zero){continue}
   $key=$window.ToInt64().ToString()
   if(-not $original.ContainsKey($key)){$original[$key]=@([ThemeWindowIcon]::Read($window,0),[ThemeWindowIcon]::Read($window,1))}
   if([ThemeWindowIcon]::Read($window,0) -ne $small){[ThemeWindowIcon]::Set($window,0,$small)}
   if([ThemeWindowIcon]::Read($window,1) -ne $large){[ThemeWindowIcon]::Set($window,1,$large)}
   $verified=([ThemeWindowIcon]::Read($window,0) -eq $small -and [ThemeWindowIcon]::Read($window,1) -eq $large)
   @{pid=$process.Id;window=$key;verified=$verified;updated=(Get-Date).ToString('o')} | ConvertTo-Json -Compress | Set-Content -LiteralPath $StatusFile -Encoding utf8
  }
  Start-Sleep -Seconds 3
 }
} finally {
 foreach($key in $original.Keys){$window=[IntPtr]([long]$key);if([ThemeWindowIcon]::IsWindow($window)){if([ThemeWindowIcon]::Read($window,0) -eq $small){[ThemeWindowIcon]::Set($window,0,$original[$key][0])};if([ThemeWindowIcon]::Read($window,1) -eq $large){[ThemeWindowIcon]::Set($window,1,$original[$key][1])}}}
 [void][ThemeWindowIcon]::DestroyIcon($small);[void][ThemeWindowIcon]::DestroyIcon($large)
}
