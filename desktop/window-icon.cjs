const fs=require('node:fs/promises'),path=require('node:path'),{spawn}=require('node:child_process');
async function start(root,userData){
 if(process.platform!=='win32')return;
 const dir=path.join(userData,'window-icon');await fs.mkdir(dir,{recursive:true});
 const script=path.join(dir,'window-icon.ps1'),icon=path.join(dir,'chatgpt-theme.ico');
 await fs.copyFile(path.join(root,'desktop/window-icon.ps1'),script);
 await fs.copyFile(path.join(root,'assets/chatgpt-theme.ico'),icon);
 const child=spawn('powershell.exe',['-NoProfile','-NonInteractive','-ExecutionPolicy','Bypass','-File',script,'-OwnerProcessId',String(process.pid),'-IconFile',icon,'-StatusFile',path.join(dir,'status.json')],{windowsHide:true,stdio:'ignore'});
 child.on('error',()=>{});child.unref();
}
module.exports={start};
