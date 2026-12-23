const {app,BrowserWindow,WebContentsView,desktopCapturer,globalShortcut,ipcMain,session,screen}=require('electron');
const {execFile}=require('node:child_process');
const {promisify}=require('node:util');
const fs=require('node:fs');
const path=require('node:path');
const {calibrationFromPreview,eligible,selectSource,validCalibration,markerFor,sanitizePlan}=require('./core.cjs');
const {defaults,actions,loadShortcuts,registered,registerAction}=require('./shortcuts.cjs');
const {language,message,errorMessage}=require('./i18n.js');
const run=promisify(execFile);
const URL='https://ex3ma1.github.io/atziri-temple-assistant/';
const BASE='/atziri-temple-assistant/';
const origin='https://ex3ma1.github.io';
const roomIds='garrison commander armoury smithy generator spymaster legion_barracks synthflesh_lab flesh_surgeon transcendent_barracks alchemy_lab thaumaturge golem_works corruption_chamber sacrificial_chamber treasure_vault architect_chamber atziri_chamber currency_vault lineage_gems_vault augments_vault tablets_vault uniques_vault royal_access_chamber extraction_chamber terraforming_water terraforming_mountain terraforming_grass terraforming_forest terraforming_swamp terraforming_desert'.split(' ');
const allowedAssets=new Set(roomIds.map(id=>BASE+'rooms/'+id+'.webp'));
const prefs={...defaults,language:'pt-BR',opacity:85,calibration:[],size:null};
let control,planner,overlay,captureWindow,activeSource,game,monitor,capturing=false,privacyLocked=false,plannerReady=false,loadedPlannerPromise;
let settingsOpen=false;
const toolbarHeight=112;
const sidebarWidth=360;
function layoutPlanner(){if(!control||control.isDestroyed()||!planner||planner.webContents.isDestroyed())return;const [width,height]=control.getContentSize();const x=settingsOpen?sidebarWidth:0;planner.setBounds({x,y:toolbarHeight,width:Math.max(1,width-x),height:Math.max(1,height-toolbarHeight)});}
const shortcutCallbacks={shortcut:()=>void takeCapture(),nextShortcut:()=>advanceStep(),finishShortcut:()=>finishPlan()};
let markerEpoch=0;
let state={settingsOpen,status:'ready',notice:'',captureId:0,image:null,steps:[],completedSteps:0,markersEnabled:true,importAccepted:false,mode:'markers',...prefs};
const settingsPath=()=>path.join(app.getPath('userData'),'settings.json');
function loadPrefs(){try{const p=JSON.parse(fs.readFileSync(settingsPath(),'utf8'));Object.assign(prefs,loadShortcuts(p),{language:language(p.language)});prefs.opacity=Number.isFinite(p.opacity)?Math.max(25,Math.min(100,p.opacity)):85;if(validCalibration(p.calibration)&&typeof p.size==='string'){prefs.calibration=p.calibration;prefs.size=p.size;}}catch{}}
function savePrefs(){fs.mkdirSync(app.getPath('userData'),{recursive:true});fs.writeFileSync(settingsPath(),JSON.stringify(prefs,null,2));}
function publish(patch={}){Object.assign(state,patch,{shortcut:prefs.shortcut,nextShortcut:prefs.nextShortcut,finishShortcut:prefs.finishShortcut,language:prefs.language,opacity:prefs.opacity});if(control&&!control.isDestroyed())control.webContents.send('state:changed',state);return state;}
function secureLocal(extra={}){return {contextIsolation:true,sandbox:true,nodeIntegration:false,webSecurity:true,preload:path.join(__dirname,'preload.cjs'),...extra};}
function lockWindow(window){window.webContents.setWindowOpenHandler(()=>({action:'deny'}));window.webContents.on('will-navigate',e=>e.preventDefault());}
function makeControl(){
 const bounds=screen.getPrimaryDisplay().workArea;
 control=new BrowserWindow({title:'PoE2 Temple Overlay',width:Math.min(1320,bounds.width),height:Math.min(930,bounds.height),minWidth:800,minHeight:480,backgroundColor:'#141719',autoHideMenuBar:true,webPreferences:secureLocal()});
 control.removeMenu();lockWindow(control);control.loadFile('control.html');
 control.on('resize',layoutPlanner);
 control.on('closed',()=>{if(planner&&!planner.webContents.isDestroyed())planner.webContents.close();planner=null;control=null;app.quit();});
}
function preparePlannerSession(){
 const ses=session.fromPartition('persist:original-temple-planner');
 ses.setPermissionRequestHandler((wc,permission,cb)=>cb(false));
 ses.setPermissionCheckHandler(()=>false);
 ses.on('will-download',e=>e.preventDefault());
 ses.webRequest.onBeforeRequest((details,callback)=>{
   let allow=false;
   try {
     const u=new globalThis.URL(details.url);
     if(u.protocol==='blob:'&&u.origin===origin){allow=true;}
     else if(u.origin===origin&&details.method==='GET'&&!u.search&&u.pathname.startsWith(BASE)){
       const simple=u.pathname===BASE||u.pathname===BASE+'index.html'||/^\/atziri-temple-assistant\/assets\/[a-zA-Z0-9_.-]+\.(?:js|css|woff2?|webp|png|svg)$/.test(u.pathname);
       if(!privacyLocked && simple){allow=true;allowedAssets.add(u.pathname);}
       else if(allowedAssets.has(u.pathname)&&u.pathname!==BASE&&u.pathname!==BASE+'index.html'){allow=true;}
     }
   } catch {}
   callback({cancel:!allow});
 });
 return ses;
}
function makePlanner(ses){
 planner=new WebContentsView({webPreferences:{session:ses,nodeIntegration:false,contextIsolation:true,sandbox:true,webSecurity:true}});
 control.contentView.addChildView(planner);
 layoutPlanner();
 planner.webContents.setWindowOpenHandler(()=>({action:'deny'}));
 const allowNavigation=(e,url)=>{try{const u=new globalThis.URL(url);if(u.origin!==origin||u.pathname!==BASE||privacyLocked)e.preventDefault();}catch{e.preventDefault();}};
 planner.webContents.on('will-navigate',allowNavigation);planner.webContents.on('will-redirect',allowNavigation);
 planner.webContents.on('did-finish-load',()=>{plannerReady=true;publish({status:'plannerLoaded'});});
 loadedPlannerPromise=planner.webContents.loadURL(URL).catch(err=>{plannerReady=false;publish({status:'plannerError',notice:errorMessage(err)});});
}
let quitting=false;
function makeOverlay(){
 overlay=new BrowserWindow({title:'Temple placement marks',frame:false,transparent:true,alwaysOnTop:true,focusable:false,skipTaskbar:true,show:false,hasShadow:false,resizable:false,webPreferences:secureLocal()});
 overlay.setIgnoreMouseEvents(true);lockWindow(overlay);
 return overlay.loadFile('overlay.html');
}
async function makeCapture(){
 const capSession=session.fromPartition('temple-single-frame');
 captureWindow=new BrowserWindow({show:false,skipTaskbar:true,webPreferences:{session:capSession,sandbox:true,contextIsolation:true,nodeIntegration:false,backgroundThrottling:false}});
 lockWindow(captureWindow);
 capSession.setPermissionRequestHandler((wc,p,cb)=>{if(process.argv.includes('--selftest'))console.log('SELFTEST permission',p);cb(wc===captureWindow.webContents&&['media','display-capture'].includes(p)&&Boolean(activeSource));});
 capSession.setPermissionCheckHandler((wc,p)=>wc===captureWindow.webContents&&['media','display-capture'].includes(p)&&Boolean(activeSource));
 capSession.setDisplayMediaRequestHandler((request,cb)=>{
   if(process.argv.includes('--selftest'))console.log('SELFTEST media request',JSON.stringify({frame:request.frame?.routingId,expected:captureWindow.webContents.mainFrame.routingId,pid:request.frame?.processId,expectedPid:captureWindow.webContents.mainFrame.processId,video:request.videoRequested,audio:request.audioRequested,source:!!activeSource}));
   if(activeSource&&request.frame?.processId===captureWindow.webContents.mainFrame.processId&&request.frame?.routingId===captureWindow.webContents.mainFrame.routingId&&request.videoRequested&&!request.audioRequested){const source=activeSource;activeSource=null;cb({video:source});}
   else cb({});
 });
 await captureWindow.loadFile('capture.html');
}
const detectionMessages=Object.fromEntries(['not_found','minimized','unrecognized_process','access_denied','invalid_bounds','multiple_windows','enumeration_failed','helper_failed','invalid_result'].map(key=>[key,key]));
async function detectGame(){
 try{
  const {stdout}=await run(path.join(__dirname,'game-window.exe'),[],{windowsHide:true,timeout:5000,maxBuffer:16384});
  const result=JSON.parse(stdout.trim());
  if(result.status==='ok')return eligible(result.game)?result:{status:'invalid_result'};
  return Object.hasOwn(detectionMessages,result.status)?{status:result.status}:{status:'invalid_result'};
 }catch{return {status:'helper_failed'};}
}
async function getGame(){const result=await detectGame();return result.status==='ok'?result.game:null;}
async function assertPlanner(){
 await loadedPlannerPromise;
 if(!plannerReady||!planner||planner.webContents.isDestroyed()||planner.webContents.getURL().split('#')[0]!==URL)throw new Error('plannerUnavailable');
 for(let i=0;i<40;i++){if(await planner.webContents.executeJavaScript('Boolean(document.querySelector(".board"))'))return;await new Promise(r=>setTimeout(r,250));}
 throw new Error('plannerLoading');
}
function showPlanner(){if(control&&!control.isDestroyed()){control.show();control.focus();}return state;}
async function submitImage(image){
 await assertPlanner();
 if(!/^data:image\/png;base64,[A-Za-z0-9+/=]+$/.test(image))throw new Error('invalidImage');
 privacyLocked=true;
 await planner.webContents.executeJavaScript('(()=>{if(window.__templeOverlayListener)window.removeEventListener("click",window.__templeOverlayListener,true);window.__templeOverlayAccepted=false;window.__templeOverlayGeometry=null;window.__templeOverlayListener=e=>{const b=e.target.closest?.("[role=dialog] button.new-temple");if(b&&!b.disabled){window.__templeOverlayAccepted=true;window.__templeOverlayGeometry='+geometryScript+';}};window.addEventListener("click",window.__templeOverlayListener,true);})()');
 const script='(async()=>{const image='+JSON.stringify(image)+';const bytes=Uint8Array.from(atob(image.split(",")[1]),c=>c.charCodeAt(0));const file=new File([bytes],"temple.png",{type:"image/png"});const dt=new DataTransfer();dt.items.add(file);window.dispatchEvent(new ClipboardEvent("paste",{clipboardData:dt,bubbles:true,cancelable:true}));return true;})()';
 return planner.webContents.executeJavaScript(script,true);
}
function hideOverlay(){markerEpoch++;if(monitor){clearInterval(monitor);monitor=null;}if(overlay&&!overlay.isDestroyed()){overlay.hide();overlay.webContents.send('markers:draw',[]);}}
function finishPlan(){hideOverlay();return publish({markersEnabled:false,status:'finished',notice:'finishedNotice'});}
function advanceStep(lookup=getGame){if(!state.markersEnabled||!state.steps.length||state.completedSteps>=state.steps.length)return state;const completedSteps=state.completedSteps+1;if(completedSteps===state.steps.length){publish({completedSteps});return finishPlan();}publish({completedSteps,status:message('stepDone',{done:completedSteps,total:state.steps.length})});if(state.mode==='markers')void showMarkers(lookup);return state;}
let watchedCapture=0;
let readingPlan=null;
const geometryScript='(()=>{const image=document.querySelector(".shot-frame img");const svg=document.querySelector(".shot-frame svg");const preview=document.querySelector(".shot-preview");if(!image||!svg||!preview||preview.hidden||!image.naturalWidth)return null;const cells=Array.from(preview.querySelectorAll("[role=gridcell]")).filter(e=>!e.classList.contains("kind-empty")||e.classList.contains("unverified")).map(e=>({cell:(e.getAttribute("aria-label")||"").split(":")[0],kind:Array.from(e.classList).find(c=>c.startsWith("kind-"))?.slice(5),check:e.classList.contains("unverified")}));const polygons=Array.from(svg.querySelectorAll("polygon.ov")).map(e=>({kind:Array.from(e.classList).find(c=>c!=="ov"),points:(e.getAttribute("points")||"").trim().split(/\\s+/).map(p=>p.split(",").map(Number))}));return {cells,polygons,width:image.naturalWidth,height:image.naturalHeight};})()';
async function watchImport(id){
 watchedCapture=id;
 let sawImport=false;
 for(let i=0;i<1200;i++){
   if(watchedCapture!==id||state.captureId!==id||quitting)return;
   try{
     const info=await planner.webContents.executeJavaScript('({visible:Boolean(document.querySelector(".shot-frame")),accepted:Boolean(window.__templeOverlayAccepted),geometry:window.__templeOverlayGeometry||null})');
     if(watchedCapture!==id||state.captureId!==id||quitting)return;
     const visible=info.visible;
     if(info.accepted){
       const d=info.geometry;
       const c=d&&calibrationFromPreview(d.cells,d.polygons,d.width,d.height);
       publish({importAccepted:true,...(c?{calibration:c}:{}),notice:c?'alignedGenerating':'importGenerating'});
       await readPlan();
       return;
     }
     if(visible){
       sawImport=true;
       const data=await planner.webContents.executeJavaScript(geometryScript);
       if(watchedCapture!==id||state.captureId!==id||quitting)return;
       const c=data&&calibrationFromPreview(data.cells,data.polygons,data.width,data.height);
       if(c&&JSON.stringify(c)!==JSON.stringify(state.calibration)){
         publish({calibration:c,notice:'alignedConfirm'});
       }
     }else if(sawImport){
       publish({calibration:[],importAccepted:false,notice:'importCancelled'});
       
       return;
     }
   }catch{}
   await new Promise(r=>setTimeout(r,250));
 }
}

async function takeCapture(){
 if(capturing)return state;
 capturing=true;hideOverlay();
 const captureId=state.captureId+1;
 watchedCapture=0;
 publish({captureId,image:null,steps:[],completedSteps:0,markersEnabled:true,importAccepted:false,calibration:[],status:'capturing',notice:'verifiedWindow'});
 try{
   await assertPlanner();
   const detection=await detectGame();
   if(detection.status!=='ok')throw new Error(detectionMessages[detection.status]);
   const target=detection.game;
   const sources=await desktopCapturer.getSources({types:['window'],thumbnailSize:{width:0,height:0},fetchWindowIcons:false});
   const source=selectSource(sources,target);
   if(!source)throw new Error('unsafeSource');
   activeSource=source;
   let frame;
   try{frame=await captureWindow.webContents.executeJavaScript('window.captureFrame()',true);}finally{activeSource=null;}
   if(!frame?.image||!frame.width||!frame.height)throw new Error('noFrame');
   game=target;
   const size=frame.width+'x'+frame.height+'@'+target.width+'x'+target.height;
   const c=prefs.size===size?prefs.calibration:[];
   publish({status:'captured',image:frame.image,captureId,steps:[],importAccepted:false,calibration:c,size,notice:'reviewImport'});
   await submitImage(frame.image); void watchImport(state.captureId);
   showPlanner();
 }catch(e){publish({status:'captureFailed',notice:errorMessage(e)});}
 finally{capturing=false;}
 return state;
}
async function readPlan(){
 const captureId=state.captureId;
 if(readingPlan===captureId)return state;
 readingPlan=captureId;
 try{
  await assertPlanner();
  if(captureId!==state.captureId||quitting)return state;
  const result=await planner.webContents.executeJavaScript('(()=>{const modal=document.querySelector(".shot-frame");if(modal)return {pending:true};const button=document.querySelector("button.plan-all");if(button&&!button.disabled&&!document.querySelector(".hand-plan .plan-steps"))button.click();return {pending:false};})()');
  if(result.pending)throw new Error('confirmImport');
  let plan=[];
  for(let i=0;i<24;i++){
    if(captureId!==state.captureId||quitting)return state;
    plan=await planner.webContents.executeJavaScript('Array.from(document.querySelectorAll(".hand-plan .plan-steps li")).map(li=>({cell:li.querySelector(".plan-cell")?.textContent||"",name:li.querySelector(".plan-name")?.textContent||""}))');
    if(plan.length)break;
    await new Promise(r=>setTimeout(r,250));
  }
  if(captureId!==state.captureId||quitting)return state;
  const steps=sanitizePlan(plan);
  if(!steps.length)throw new Error('noPlan');
  const same=JSON.stringify(steps)===JSON.stringify(state.steps);
  const completedSteps=same?Math.min(state.completedSteps,steps.length):0;
  publish({steps,completedSteps,status:state.markersEnabled?'planReceived':'finished',notice:state.markersEnabled?'planGuide':'finishedNotice'});
  if(state.mode==='markers'&&state.markersEnabled)await showMarkers();
 }catch(e){if(captureId===state.captureId)publish({notice:errorMessage(e)});}finally{if(readingPlan===captureId)readingPlan=null;}
 return state;
}
async function showMarkers(lookup=getGame){
 hideOverlay();
 const epoch=markerEpoch;
 if(!state.markersEnabled||state.completedSteps>=state.steps.length&&state.steps.length)return;
 if(!game||!state.importAccepted||!state.steps.length||!validCalibration(state.calibration)){publish({notice:'needCalibration'});return;}
 const marks=state.steps.slice(state.completedSteps).map(s=>markerFor(s,state.calibration)).filter(Boolean);
 const target=game;
 if(!marks.length)return;

 let updating=false;
 async function pump(){
  if(updating||!overlay||overlay.isDestroyed())return;
  updating=true;
  try{
   const g=await lookup();
   if(epoch!==markerEpoch||!overlay||overlay.isDestroyed())return;
   if(!monitor||!state.markersEnabled||state.mode!=='markers'||!g||g.handle!==target.handle||g.width!==target.width||g.height!==target.height||!g.foreground){overlay.hide();return;}
   const a=screen.screenToDipPoint({x:g.x,y:g.y}),b=screen.screenToDipPoint({x:g.x+g.width-1,y:g.y+g.height-1});
   overlay.setBounds({x:a.x,y:a.y,width:Math.max(1,b.x-a.x+1),height:Math.max(1,b.y-a.y+1)});
   overlay.setOpacity(prefs.opacity/100);
   overlay.webContents.send('markers:draw',marks);
   overlay.showInactive();
  }finally{updating=false;}
 }
 monitor=setInterval(()=>void pump(),1300);await pump();
 if(epoch===markerEpoch)publish({notice:'markGuide'});
}
function shortcutAvailability(){return registered(globalShortcut,prefs);}
function setShortcut(action,value){
 if(!registerAction(globalShortcut,prefs,shortcutCallbacks,action,value))return publish({notice:'shortcutInvalid'});
 savePrefs();
 return publish({notice:message('shortcutSaved',{value:prefs[action]}),unavailableShortcuts:shortcutAvailability()});
}
function handler(name,fn){ipcMain.handle(name,(evt,...args)=>{if(evt.sender!==control?.webContents)throw new Error('unauthorized');return fn(...args);});}
function setupIPC(){
 handler('state:get',()=>state);
 handler('capture:one',takeCapture);
 handler('plan:read',readPlan);
 handler('shortcut:set',setShortcut);
 handler('language:set',value=>{if(!['pt-BR','en'].includes(value))return state;prefs.language=value;savePrefs();return publish();});
 handler('opacity:set',value=>{if(!Number.isFinite(value))return state;prefs.opacity=Math.max(25,Math.min(100,value));if(state.mode==='transparent')control.setOpacity(prefs.opacity/100);if(overlay&&!overlay.isDestroyed())overlay.setOpacity(prefs.opacity/100);savePrefs();return publish();});
 handler('calibration:set',value=>{if(!Array.isArray(value)||value.length===0){prefs.calibration=[];prefs.size=null;savePrefs();hideOverlay();return publish({calibration:[],notice:'selectCalibration'});}if(!validCalibration(value)||!state.size)return publish({calibration:[],notice:'invalidCalibration'});prefs.calibration=value;prefs.size=state.size;savePrefs();publish({calibration:value,notice:'calibrationSaved'});if(state.mode==='markers'&&state.steps.length)void showMarkers();return state;});
 handler('mode:set',async mode=>{if(!['side','transparent','markers'].includes(mode))return state;hideOverlay();control.setAlwaysOnTop(mode==='transparent');control.setOpacity(mode==='transparent'?prefs.opacity/100:1);publish({mode});if(mode==='markers'){if(!state.steps.length)await readPlan();else await showMarkers();}else{showPlanner();}return state;});
 handler('settings:toggle',()=>{settingsOpen=!settingsOpen;layoutPlanner();return publish({settingsOpen});});
 handler('planner:show',()=>{showPlanner();return state;});
 handler('markers:next',()=>advanceStep());
 handler('markers:hide',finishPlan);
}
async function syntheticCheck(){
 const assert=require('node:assert/strict');
 await assertPlanner();
 await new Promise(resolve=>{if(control.webContents.isLoading())control.webContents.once('did-finish-load',resolve);else resolve();});
 assert.ok(control.contentView.children.includes(planner),'Planner not embedded in control');
 const [w,h]=control.getContentSize();
 assert.deepEqual(planner.getBounds(),{x:0,y:toolbarHeight,width:w,height:h-toolbarHeight});
 settingsOpen=true;layoutPlanner();assert.equal(planner.getBounds().x,sidebarWidth);
 settingsOpen=false;layoutPlanner();
 assert.equal(await planner.webContents.executeJavaScript('typeof window.temple'),'undefined','Remote planner got local IPC');
 console.log('SELFTEST unified window layout and isolated planner: OK');
 const ui=control.webContents;
 await ui.executeJavaScript('document.getElementById("toggleSettings").click()');
 await new Promise(r=>setTimeout(r,100));
 await ui.executeJavaScript('(()=>{const s=document.getElementById("language");s.value="en";s.dispatchEvent(new Event("change"));})()');
 await new Promise(r=>setTimeout(r,150));
 assert.equal(prefs.language,'en');
 assert.equal(await ui.executeJavaScript('document.documentElement.lang'), 'en');
 assert.equal(await ui.executeJavaScript('document.getElementById("hide").textContent'),'Finish & clear markers');
 assert.equal(await ui.executeJavaScript('document.getElementById("finishShortcut").value'),'Ctrl+Shift+H');
 assert.equal(JSON.parse(fs.readFileSync(settingsPath(),'utf8')).language,'en');
 const selected=await planner.webContents.executeJavaScript('Array.from(document.querySelectorAll("select,button")).filter(e=>/language|idioma|english|portugu/i.test([e.getAttribute("aria-label"),e.title,e.tagName==="SELECT"?e.innerText:""].join(" "))).map(e=>({tag:e.tagName,label:e.getAttribute("aria-label"),title:e.title,options:e.tagName==="SELECT"?e.innerText:""}))');
 console.log('SELFTEST original planner language controls:',JSON.stringify(selected));
 for(const [action,key] of [['shortcut','Control+Alt+Shift+F22'],['nextShortcut','Control+Alt+Shift+F23'],['finishShortcut','Control+Alt+Shift+F24']]){
  const saved=await ui.executeJavaScript('window.temple.setShortcut('+JSON.stringify(action)+','+JSON.stringify(key)+')');
  assert.equal(saved[action],key);
  assert.equal(globalShortcut.isRegistered(key),true);
 }
 const rejected=await ui.executeJavaScript('window.temple.setShortcut("nextShortcut","Shift+Alt+Control+F24")');
 assert.equal(rejected.nextShortcut,'Control+Alt+Shift+F23');
 assert.equal(rejected.notice,'shortcutInvalid');
 const savedPrefs=JSON.parse(fs.readFileSync(settingsPath(),'utf8'));
 assert.equal(savedPrefs.shortcut,'Control+Alt+Shift+F22');
 assert.equal(savedPrefs.nextShortcut,'Control+Alt+Shift+F23');
 assert.equal(savedPrefs.finishShortcut,'Control+Alt+Shift+F24');
 await ui.executeJavaScript('window.temple.setLanguage("pt-BR")');
 await new Promise(r=>setTimeout(r,100));
 assert.equal(await ui.executeJavaScript('document.getElementById("hide").textContent'),'Encerrar e remover marcas');
 assert.equal(await ui.executeJavaScript('document.documentElement.lang'),'pt-BR');
 await ui.executeJavaScript('window.temple.toggleSettings()');
 console.log('SELFTEST configurable shortcuts, conflict rejection, persistence and bilingual UI: OK');
 const image=await control.webContents.executeJavaScript('(()=>{const c=document.createElement("canvas");c.width=128;c.height=72;const x=c.getContext("2d");x.fillStyle="#325740";x.fillRect(0,0,128,72);return c.toDataURL("image/png");})()');
 await submitImage(image);
 let imported=false;
 for(let i=0;i<20;i++){imported=await planner.webContents.executeJavaScript('Boolean(document.querySelector(".shot-frame"))');if(imported)break;await new Promise(r=>setTimeout(r,250));}
 if(!imported)console.log('SELFTEST DOM:',await planner.webContents.executeJavaScript('document.body.innerText.slice(0,500)'));
 assert.ok(imported,'Planner did not open import preview');
 console.log('SELFTEST planner load: OK; synthetic image import: OK; screenshot isolated from system clipboard: OK');
 const fixture=new BrowserWindow({title:'TempleCaptureTestFixture',width:320,height:240,show:false,alwaysOnTop:true,webPreferences:{sandbox:true,contextIsolation:true,nodeIntegration:false}});
 try{
   await fixture.loadFile(path.join(__dirname,'test','fixture.html'));
   await fixture.webContents.executeJavaScript(`(()=>{const canvas=document.createElement('canvas');canvas.width=1024;canvas.height=576;const img=document.createElement('img');img.src=canvas.toDataURL('image/png');const frame=document.createElement('div');frame.className='shot-frame';frame.append(img);const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');frame.append(svg);const preview=document.createElement('div');preview.className='shot-preview';for(const [cell,x,y] of [['E5',4,4],['F5',5,4],['E4',4,5],['G2',6,7]]){const d=document.createElement('div');d.setAttribute('role','gridcell');d.className='cell kind-room';d.setAttribute('aria-label',cell+': room');preview.append(d);const p=document.createElementNS('http://www.w3.org/2000/svg','polygon');const a=512+(x-y)*30,b=60+(x+y)*26;p.setAttribute('class','ov room');p.setAttribute('points',[[a+30,b],[a,b+26],[a-30,b],[a,b-26]].map(v=>v.join(',')).join(' '));svg.append(p);}document.body.append(frame,preview);})()`);
   await new Promise(r=>setTimeout(r,100));
   const geometry=await fixture.webContents.executeJavaScript(geometryScript);
   assert.ok(geometry&&calibrationFromPreview(geometry.cells,geometry.polygons,geometry.width,geometry.height),'Could not align recognized fixture polygons');
   console.log('SELFTEST DOM geometry extraction: OK');
   fixture.showInactive();
   await new Promise(r=>setTimeout(r,350));
   const handle=Number(fixture.getNativeWindowHandle().readBigUInt64LE());
   const sources=await desktopCapturer.getSources({types:['window'],thumbnailSize:{width:0,height:0},fetchWindowIcons:false});
   const source=sources.find(s=>s.name==='TempleCaptureTestFixture'&&Number(s.id.split(':')[1])===handle);
   assert.ok(source,'Synthetic fixture window not found');
   activeSource=source;
   const frame=await captureWindow.webContents.executeJavaScript('window.captureFrame()',true);
   assert.ok(frame.width>0&&frame.height>0&&frame.image.startsWith('data:image/png;base64,'),'Fixture capture not returned');
   console.log('SELFTEST single-window capture pipeline: OK (only artificial fixture)');
 }finally{activeSource=null;fixture.destroy();}
 const detection=await detectGame();
 assert.notEqual(detection.status,'helper_failed','Native detector failed to start');
 assert.notEqual(detection.status,'invalid_result','Native detector returned invalid data');
 const target=detection.game;
 if(target){
   const sources=await desktopCapturer.getSources({types:['window'],thumbnailSize:{width:0,height:0},fetchWindowIcons:false});
   assert.ok(selectSource(sources,target),'Game window handle could not be matched with capture source');
   console.log('SELFTEST verified PoE2-specific capture source: OK (no pixels captured)');
 }else console.log('SELFTEST game detection: '+detection.status+'; live capture not tested');
 await planner.webContents.executeJavaScript('document.querySelector("[role=dialog] button[aria-label=Close]")?.click()');
 await new Promise(r=>setTimeout(r,200));
 for(let i=0;i<6;i++){
   const added=await planner.webContents.executeJavaScript('(()=>{const b=document.querySelector("button[aria-label=\\"Add Room Card\\"]");if(!b)return false;b.click();return true;})()');
   if(!added)break;
   await new Promise(r=>setTimeout(r,120));
   await planner.webContents.executeJavaScript('(()=>{const b=document.querySelectorAll(".shape-btn");b['+i+']?.click();})()');
   await new Promise(r=>setTimeout(r,120));
 }
 await readPlan();
 assert.ok(state.steps.length>0,'Planner did not return a plan for synthetic hand: '+state.notice);
 console.log('SELFTEST plan integration: OK ('+state.steps.length+' recommendations from synthetic cards)');
 console.log('SELFTEST overlay click-through window: '+(!overlay.isFocusable()?'OK':'FAIL'));
 const fake={handle:1,width:800,height:600,x:0,y:0,foreground:true};
 const lookup=async()=>fake;
 game=fake;
 publish({mode:'markers',markersEnabled:true,importAccepted:true,calibration:[{x:.5,y:.1},{x:.9,y:.5},{x:.1,y:.5}],completedSteps:0,steps:sanitizePlan([{cell:'F7',name:'Guardhouse'},{cell:'D9',name:'Chamber of Souls'},{cell:'F8',name:'Spymaster'}])});
 await showMarkers(lookup);
 assert.equal(overlay.isVisible(),true);
 assert.equal(await overlay.webContents.executeJavaScript('document.querySelectorAll(".marker").length'),3);
 advanceStep(lookup);
 await new Promise(r=>setTimeout(r,100));
 assert.equal(state.completedSteps,1);
 assert.equal(await overlay.webContents.executeJavaScript('document.querySelectorAll(".marker").length'),2);
 advanceStep(lookup);
 await new Promise(r=>setTimeout(r,100));
 assert.equal(await overlay.webContents.executeJavaScript('document.querySelectorAll(".marker").length'),1);
 advanceStep(lookup);
 assert.equal(state.completedSteps,3);
 assert.equal(state.markersEnabled,false);
 assert.equal(overlay.isVisible(),false);
 assert.equal(monitor,null);
 assert.equal(await overlay.webContents.executeJavaScript('document.querySelectorAll(".marker").length'),0);
 await showMarkers(lookup);
 assert.equal(overlay.isVisible(),false);
 publish({completedSteps:0,markersEnabled:true});
 let release;
 const pending=showMarkers(()=>new Promise(r=>{release=r;}));
 finishPlan();release(fake);await pending;
 assert.equal(overlay.isVisible(),false,'Pending detector reopened finished overlay');
 assert.equal(monitor,null);
 console.log('SELFTEST marker lifecycle: 3 -> 2 -> 1 -> 0, finish and late detector: OK');
}
app.setName('PoE2 Temple Overlay');
if(process.argv.includes('--selftest'))app.setPath('userData',fs.mkdtempSync(path.join(app.getPath('temp'),'poe2-temple-overlay-selftest-')));
if(!app.requestSingleInstanceLock()){app.quit();}
else{
 app.on('second-instance',()=>control?.show());
 app.on('before-quit',()=>{quitting=true;hideOverlay();globalShortcut.unregisterAll();});
 app.whenReady().then(async()=>{
   const selftest=process.argv.includes('--selftest');
   loadPrefs();state={...state,...prefs};
   setupIPC();makeControl();const ses=preparePlannerSession();makePlanner(ses);await Promise.all([makeOverlay(),makeCapture()]);
   if(!selftest)for(const action of actions)registerAction(globalShortcut,prefs,shortcutCallbacks,action,prefs[action]);
   if(!selftest)publish({unavailableShortcuts:shortcutAvailability()});
   if(selftest){try{await syntheticCheck();app.exit(0);}catch(e){console.error('SELFTEST FAILED:',e);app.exit(1);}}
 }).catch(e=>{console.error(e);app.exit(1);});
}



