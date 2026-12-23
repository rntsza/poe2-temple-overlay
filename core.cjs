const TITLE = /^Path of Exile 2$/i;
const PROCESS = /^PathOfExile(?:2)?(?:_x64)?(?:_?(?:Steam|EGS))?$/i;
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
  const parts=String(s||'').split('+').map(p=>p.trim());
  const key=parts.pop();
  const mods=parts.map(p=>({control:'Control',ctrl:'Control',alt:'Alt',shift:'Shift',super:'Super',commandorcontrol:'Control',cmdorctrl:'Control'}[p.toLowerCase()]));
  if (!mods.length || mods.some(x=>!['Control','Alt','Shift','Super'].includes(x)) || new Set(mods).size!==mods.length || !/^(?:[A-Z0-9]|F(?:[1-9]|1[0-9]|2[0-4]))$/i.test(key||'')) return null;
  return [...['Control','Alt','Shift','Super'].filter(m=>mods.includes(m)),key.toUpperCase()].join('+');
}
function calibrationFromPreview(cells,polygons,width,height){
  if(!Number.isFinite(width)||!Number.isFinite(height)||width<=0||height<=0||!Array.isArray(cells)||!Array.isArray(polygons)||cells.length<3||cells.length>81||polygons.length<cells.length)return null;
  const samples=[];
  for(let i=0;i<cells.length;i++){
    const cell=parseCell(cells[i].cell);
    const kind=cells[i].kind;
    const poly=polygons[i];
    if(!cell||!poly||!Array.isArray(poly.points)||poly.points.length!==4||!poly.points.every(p=>Array.isArray(p)&&p.length===2&&p.every(Number.isFinite)))return null;
    if(!(poly.kind==='check'&&cells[i].check)&&!(poly.kind===kind||(poly.kind==='room'&&(kind==='room'||kind==='special'))))return null;
    const xs=poly.points.map(p=>p[0]),ys=poly.points.map(p=>p[1]);
    const cx=xs.reduce((a,b)=>a+b,0)/4,cy=ys.reduce((a,b)=>a+b,0)/4;
    const dx=(Math.max(...xs)-Math.min(...xs))/2,dy=(Math.max(...ys)-Math.min(...ys))/2;
    if(dx<7||dy<5||dx>width/8||dy>height/8)return null;
    samples.push({x:cell.x,y:cell.y,cx,cy,dx,dy});
  }
  const average=(key)=>samples.reduce((n,s)=>n+s[key],0)/samples.length;
  const dx=average('dx'),dy=average('dy');
  const originX=samples.reduce((n,s)=>n+s.cx-(s.x-s.y)*dx,0)/samples.length;
  const originY=samples.reduce((n,s)=>n+s.cy-(s.x+s.y)*dy,0)/samples.length;
  if(samples.some(s=>Math.abs(s.dx-dx)>dx*.08||Math.abs(s.dy-dy)>dy*.08||Math.abs(s.cx-originX-(s.x-s.y)*dx)>dx*.12||Math.abs(s.cy-originY-(s.x+s.y)*dy)>dy*.12))return null;
  if(new Set(samples.map(s=>s.x+','+s.y)).size!==samples.length)return null;
  const c=[{x:originX/width,y:originY/height},{x:(originX+8*dx)/width,y:(originY+8*dy)/height},{x:(originX-8*dx)/width,y:(originY+8*dy)/height}];
  return validCalibration(c)?c:null;
}

module.exports={calibrationFromPreview,eligible,selectSource,parseCell,validCalibration,markerFor,sanitizePlan,normalizeShortcut};


