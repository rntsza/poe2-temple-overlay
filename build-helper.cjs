const {execFileSync}=require('node:child_process');
const path=require('node:path');
const root=__dirname;
const compiler=path.join(process.env.SystemRoot||'C:\\Windows','Microsoft.NET','Framework64','v4.0.30319','csc.exe');
execFileSync(compiler,['/nologo','/target:exe','/platform:x64','/optimize+','/out:'+path.join(root,'game-window.exe'),path.join(root,'game-window.cs')],{stdio:'inherit',windowsHide:true});
