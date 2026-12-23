const {test}=require('node:test');
const assert=require('node:assert/strict');
const {defaults,actions,loadShortcuts,registered,registerAction}=require('../shortcuts.cjs');
const {text,message,language,errorMessage,dictionary}=require('../i18n.js');
const {normalizeShortcut}=require('../core.cjs');
function registry(){
 const keys=new Map();
 return {keys,isRegistered:key=>keys.has(key),register:(key,cb)=>{if(key==='Alt+F1'||keys.has(key))return false;keys.set(key,cb);return true;},unregister:key=>keys.delete(key)};
}
test('legacy configurations keep capture shortcut and receive distinct defaults',()=>{
 assert.deepEqual(loadShortcuts({shortcut:'Shift+Ctrl+F8'}),{...defaults,shortcut:'Control+Shift+F8'});
 const repaired=loadShortcuts({shortcut:'Ctrl+Shift+Y',nextShortcut:'Shift+Ctrl+Y',finishShortcut:'invalid'});
 assert.equal(repaired.shortcut,'Control+Shift+Y');
 assert.equal(new Set(Object.values(repaired)).size,3);
 assert.equal(normalizeShortcut(' Shift + CmdOrCtrl + y '),'Control+Shift+Y');
 assert.equal(normalizeShortcut('Ctrl+CommandOrControl+T'),null);
 assert.equal(normalizeShortcut('__proto__+T'),null);
 assert.equal(normalizeShortcut('constructor+T'),null);
});
test('all three shortcuts register, change independently and invoke the right action',()=>{
 const r=registry(),p={...defaults},calls=[];
 const callbacks=Object.fromEntries(actions.map(action=>[action,()=>calls.push(action)]));
 assert.deepEqual(registered(r,p),actions);
 for(const action of actions)assert.ok(registerAction(r,p,callbacks,action,p[action]));
 assert.deepEqual(registered(r,p),[]);
 for(let i=0;i<actions.length;i++){
  const action=actions[i],old=p[action],key='Alt+F'+(i+2);
  assert.ok(registerAction(r,p,callbacks,action,key));
  assert.equal(r.isRegistered(old),false);
  r.keys.get(key)();
 }
 assert.deepEqual(calls,actions);
 assert.deepEqual(registered(r,p),[]);
});
test('duplicate, occupied, invalid and malformed requests preserve old shortcuts',()=>{
 const r=registry(),p={...defaults},callbacks=Object.fromEntries(actions.map(action=>[action,()=>{}]));
 for(const action of actions)registerAction(r,p,callbacks,action,p[action]);
 for(const [action,value] of [['shortcut','Shift+Ctrl+Y'],['nextShortcut','Alt+F1'],['finishShortcut','H'],['unknown','Alt+F2']]){
  assert.equal(registerAction(r,p,callbacks,action,value),false);
 }
 assert.deepEqual(p,defaults);
 assert.deepEqual(registered(r,p),[]);
});
test('both languages include every label, error and message, with live shortcut interpolation',()=>{
 for(const [key,entry] of Object.entries(dictionary))assert.ok(entry.length===2&&entry.every(Boolean),key);
 assert.equal(language('invalid'),'pt-BR');
 assert.equal(text('hide','en'),'Finish & clear markers');
 assert.equal(text('hide','pt-BR'),'Encerrar e remover marcas');
 assert.match(text('markGuide','en',{nextShortcut:'Alt+F8',finishShortcut:'Control+F9'}),/Alt\+F8.*Ctrl\+F9/);
 assert.equal(text(message('stepDone',{done:2,total:3}),'en'),'Step 2 of 3 completed');
 assert.equal(text(errorMessage(new Error('Error: darkCapture')),'en'),'Black capture or minimized game. Use borderless mode.');
});
