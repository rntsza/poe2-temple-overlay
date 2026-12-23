const $=id=>document.getElementById(id);
let current={}, points=[];
function render(s) {
  const changed=current.captureId!==s.captureId||JSON.stringify(current.calibration)!==JSON.stringify(s.calibration);
  current=s;
  $('settings').hidden=!s.settingsOpen;
  $('toggleSettings').setAttribute('aria-expanded',String(Boolean(s.settingsOpen)));
  for(const id of ['side','transparent','markers'])$(id).setAttribute('aria-pressed',String(s.mode===id));
  if(changed) points=s.calibration||[];
  $('status').textContent=s.status;
  $('notice').textContent=s.notice||''; $('notice').title=s.notice||'';
  $('shortcut').value=s.shortcut;
  $('opacity').value=s.opacity;
  $('opacityValue').value=s.opacity+'%';
  $('steps').replaceChildren(...(s.steps||[]).map((x,i)=>{const li=document.createElement('li');li.textContent=x.cell+' — '+x.name;if(i<s.completedSteps)li.classList.add('done');return li;}));
  $('next').disabled=!s.markersEnabled||!s.steps?.length||s.completedSteps>=s.steps.length;
  $('hide').disabled=!s.markersEnabled;
  if(s.image && $('preview').src!==s.image){$('preview').src=s.image;$('preview').hidden=false;}
  if(!s.image){$('preview').hidden=true;$('preview').removeAttribute('src');}
  drawPoints();
}
function drawPoints(){
  $('dots').replaceChildren(...points.map((p,i)=>{const d=document.createElement('span');d.className='dot';d.style.left=(p.x*100)+'%';d.style.top=(p.y*100)+'%';d.textContent=['A9','I9','A1'][i];return d;}));
  $('calibrationResult').textContent=points.length===3?'Três pontos selecionados. Verifique a posição das marcas antes de jogar.':'Próximo ponto: '+['A9','I9','A1'][points.length];
}
async function action(fn){try{const s=await fn();if(s)render(s);}catch(e){$('notice').textContent=e.message||String(e);}}
$('capture').onclick=()=>action(()=>temple.capture());
$('plan').onclick=()=>action(()=>temple.plan());
$('toggleSettings').onclick=()=>action(()=>temple.toggleSettings());
$('saveShortcut').onclick=()=>action(()=>temple.setShortcut($('shortcut').value));
$('opacity').oninput=()=>{$('opacityValue').value=$('opacity').value+'%';action(()=>temple.setOpacity(Number($('opacity').value)));};
$('side').onclick=()=>action(()=>temple.setMode('side'));
$('transparent').onclick=()=>action(()=>temple.setMode('transparent'));
$('markers').onclick=()=>action(()=>temple.setMode('markers'));
$('next').onclick=()=>action(()=>temple.nextStep());
$('hide').onclick=()=>action(()=>temple.hideMarkers());
$('reset').onclick=()=>{points=[];drawPoints();action(()=>temple.setCalibration([]));};
$('preview').onclick=e=>{if(!current.image)return;if(points.length===3)points=[];const r=e.currentTarget.getBoundingClientRect();points.push({x:(e.clientX-r.left)/r.width,y:(e.clientY-r.top)/r.height});drawPoints();if(points.length===3)action(()=>temple.setCalibration(points));};
temple.onState(render);action(()=>temple.getState());


