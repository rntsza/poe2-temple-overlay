const {normalizeShortcut}=require('./core.cjs');
const defaults={shortcut:'Control+Shift+T',nextShortcut:'Control+Shift+Y',finishShortcut:'Control+Shift+H'};
const actions=Object.keys(defaults);
function loadShortcuts(saved={}){
 const result={};
 for(const action of actions){
  const chosen=normalizeShortcut(saved[action]);
  const available=value=>value&&!Object.values(result).includes(value);
  result[action]=[chosen,defaults[action],...Object.values(defaults),'Control+Shift+F9','Control+Shift+F10'].find(available);
 }
 return result;
}
function registered(registry,prefs){
 return actions.filter(action=>!registry.isRegistered(prefs[action]));
}
function registerAction(registry,prefs,callbacks,action,value){
 if(!actions.includes(action))return false;
 const key=normalizeShortcut(value);
 if(!key||actions.some(other=>other!==action&&prefs[other]===key))return false;
 const old=prefs[action];
 if(key===old&&registry.isRegistered(key))return true;
 try{
  if(registry.isRegistered(key)||!registry.register(key,callbacks[action]))return false;
  if(key!==old&&registry.isRegistered(old))registry.unregister(old);
 }catch{return false;}
 prefs[action]=key;
 return true;
}
module.exports={defaults,actions,loadShortcuts,registered,registerAction};
