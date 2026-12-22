const TITLE = /^Path of Exile 2$/i;
const PROCESS = /^PathOfExile(?:2)?(?:_x64)?(?:Steam|EGS)?$/i;
function eligible(game) {
  return Boolean(game && TITLE.test(game.title || '') && PROCESS.test(game.process || '') &&
    Number.isSafeInteger(game.handle) && game.handle > 0 && game.width > 0 && game.height > 0 && !game.minimized);
}
function selectSource(sources, game) {
  if (!eligible(game)) return null;
  return sources.find(s => TITLE.test(s.name.trim()) && /^window:\d+:\d+$/.test(s.id) &&
    Number(s.id.split(':')[1]) === game.handle) || null;
}
function parseCell(cell) {
  const match = /^([A-I])([1-9])$/.exec(String(cell).trim());
  return match ? {x: match[1].charCodeAt(0)-65, y: 9-Number(match[2])} : null;
}
function validPoint(p) { return p && Number.isFinite(p.x) && Number.isFinite(p.y) && p.x >= 0 && p.x <= 1 && p.y >= 0 && p.y <= 1; }
function validCalibration(c) {
  if (!Array.isArray(c) || c.length !== 3 || !c.every(validPoint)) return false;
  const [o,x,y] = c;
  const u={x:x.x-o.x,y:x.y-o.y}, v={x:y.x-o.x,y:y.y-o.y};
  const area=Math.abs(u.x*v.y-u.y*v.x);
  const opposite={x:x.x+y.x-o.x,y:x.y+y.y-o.y};
  return area > .035 && validPoint(opposite);
}
function markerFor(step, calibration) {
  const cell=parseCell(step.cell);
  if (!cell || !validCalibration(calibration)) return null;
  const [o,x,y]=calibration;
  return {...step,x:o.x+(x.x-o.x)*cell.x/8+(y.x-o.x)*cell.y/8,y:o.y+(x.y-o.y)*cell.x/8+(y.y-o.y)*cell.y/8};
}
function sanitizePlan(steps) {
  if (!Array.isArray(steps)) return [];
  const seen=new Set();
  return steps.slice(0,6).flatMap((s,i)=>{
    const cell=String(s?.cell||'').trim(),name=String(s?.name||'').trim().slice(0,120);
    if (!parseCell(cell)||!name||seen.has(cell)) return [];
    seen.add(cell);
    return [{n:i+1,cell,name}];
  });
}
function normalizeShortcut(s) {
  const parts=String(s||'').split('+');
  const key=parts.pop();
  const mods=parts.map(p=>({control:'Control',ctrl:'Control',alt:'Alt',shift:'Shift',super:'Super',commandorcontrol:'CommandOrControl'}[p.toLowerCase()]));
  if (!mods.length || mods.some(x=>!x) || new Set(mods).size!==mods.length || !/^(?:[A-Z0-9]|F(?:[1-9]|1[0-9]|2[0-4]))$/i.test(key||'')) return null;
  return [...mods,key.toUpperCase()].join('+');
}
module.exports={eligible,selectSource,parseCell,validCalibration,markerFor,sanitizePlan,normalizeShortcut};

