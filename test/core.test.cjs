const {test}=require('node:test');const assert=require('node:assert/strict');
const {eligible,selectSource,parseCell,validCalibration,markerFor,sanitizePlan,normalizeShortcut}=require('../core.cjs');
const game={title:'Path of Exile 2',process:'PathOfExileSteam',handle:99,width:1920,height:1080,minimized:false};
test('only exact game window and verified handle',()=>{const sources=[{id:'window:88:0',name:'Path of Exile 2'},{id:'screen:99:0',name:'Path of Exile 2'},{id:'window:99:0',name:'Path of Exile 2'}];assert.equal(selectSource(sources,game).id,'window:99:0');assert.equal(selectSource(sources,{...game,process:'chrome'}),null);assert.equal(eligible({...game,minimized:true}),false);assert.equal(selectSource(sources,{...game,title:'Path of Exile'}),null);});
test('coordinate labels and corners',()=>{assert.deepEqual(parseCell('A9'),{x:0,y:0});assert.deepEqual(parseCell('I1'),{x:8,y:8});assert.equal(parseCell('J1'),null);});
test('three point calibration and middle cell',()=>{const c=[{x:.5,y:.1},{x:.9,y:.5},{x:.1,y:.5}];assert.equal(validCalibration(c),true);const r=markerFor({cell:'E5',n:1,name:'Path'},c);assert.ok(Math.abs(r.x-.5)<1e-9&&Math.abs(r.y-.5)<1e-9);assert.equal(validCalibration([c[0],c[0],c[2]]),false);});
test('sanitizes recommendation board coordinates',()=>{assert.deepEqual(sanitizePlan([{cell:'B2',name:'Armoury'},{cell:'B2',name:'duplicate'},{cell:'Z2',name:'bad'}]),[{n:1,cell:'B2',name:'Armoury'}]);});
test('shortcut accepts only modifiers plus letter/function key',()=>{assert.equal(normalizeShortcut('Ctrl+Shift+T'),'Control+Shift+T');assert.equal(normalizeShortcut('T'),null);assert.equal(normalizeShortcut('Control+F11'),'Control+F11');assert.equal(normalizeShortcut('Alt+Alt+A'),null);});


test('auto alinha tabuleiro por polígonos reconhecidos, sem chutar posições',()=>{
 const {calibrationFromPreview}=require('../core.cjs');
 const cells=[{cell:'E5',kind:'room',check:false},{cell:'F5',kind:'path',check:false},{cell:'E4',kind:'room',check:false},{cell:'G2',kind:'room',check:true}];
 const polygons=cells.map(s=>{const p=parseCell(s.cell),x=512+(p.x-p.y)*30,y=60+(p.x+p.y)*26;return {kind:s.check?'check':s.kind,points:[[x+30,y],[x,y+26],[x-30,y],[x,y-26]]};});
 const c=calibrationFromPreview(cells,polygons,1024,576);
 assert.ok(c);assert.ok(Math.abs(c[0].x-.5)<1e-9);assert.ok(Math.abs(c[0].y-60/576)<1e-9);
 const p=markerFor({cell:'F5',n:1,name:'Path'},c);assert.ok(Math.abs(p.x-542/1024)<1e-9);assert.ok(Math.abs(p.y-294/576)<1e-9);
 const broken=structuredClone(polygons);broken[1].points=broken[1].points.map(([x,y])=>[x+31,y]);assert.equal(calibrationFromPreview(cells,broken,1024,576),null);
 assert.equal(calibrationFromPreview(cells,polygons.slice(1),1024,576),null);
});


test('accepts known launcher executable variants but not other games or apps',()=>{for(const process of ['PathOfExileSteam','PathOfExile_x64Steam','PathOfExile2','PathOfExile2_x64_Steam','PathOfExileEGS','PathOfExile2_EGS'])assert.ok(eligible({...game,process}),process);for(const process of ['PathOfExileSteamHelper','PathOfExileLauncher','notepad','chrome'])assert.equal(eligible({...game,process}),false,process);});
