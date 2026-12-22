const {test}=require('node:test');const assert=require('node:assert/strict');
const {eligible,selectSource,parseCell,validCalibration,markerFor,sanitizePlan,normalizeShortcut}=require('../core.cjs');
const game={title:'Path of Exile 2',process:'PathOfExileSteam',handle:99,width:1920,height:1080,minimized:false};
test('only exact game window and verified handle',()=>{const sources=[{id:'window:88:0',name:'Path of Exile 2'},{id:'screen:99:0',name:'Path of Exile 2'},{id:'window:99:0',name:'Path of Exile 2'}];assert.equal(selectSource(sources,game).id,'window:99:0');assert.equal(selectSource(sources,{...game,process:'chrome'}),null);assert.equal(eligible({...game,minimized:true}),false);assert.equal(selectSource(sources,{...game,title:'Path of Exile'}),null);});
test('coordinate labels and corners',()=>{assert.deepEqual(parseCell('A9'),{x:0,y:0});assert.deepEqual(parseCell('I1'),{x:8,y:8});assert.equal(parseCell('J1'),null);});
test('three point calibration and middle cell',()=>{const c=[{x:.5,y:.1},{x:.9,y:.5},{x:.1,y:.5}];assert.equal(validCalibration(c),true);const r=markerFor({cell:'E5',n:1,name:'Path'},c);assert.ok(Math.abs(r.x-.5)<1e-9&&Math.abs(r.y-.5)<1e-9);assert.equal(validCalibration([c[0],c[0],c[2]]),false);});
test('sanitizes recommendation board coordinates',()=>{assert.deepEqual(sanitizePlan([{cell:'B2',name:'Armoury'},{cell:'B2',name:'duplicate'},{cell:'Z2',name:'bad'}]),[{n:1,cell:'B2',name:'Armoury'}]);});
test('shortcut accepts only modifiers plus letter/function key',()=>{assert.equal(normalizeShortcut('Ctrl+Shift+T'),'Control+Shift+T');assert.equal(normalizeShortcut('T'),null);assert.equal(normalizeShortcut('Control+F11'),'Control+F11');assert.equal(normalizeShortcut('Alt+Alt+A'),null);});

