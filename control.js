const $=id=>document.getElementById(id);
const {text,message,errorMessage,displayShortcut}=templeI18n;
const shortcutFields={shortcut:'saveShortcut',nextShortcut:'saveNextShortcut',finishShortcut:'saveFinishShortcut'};
let current={},points=[];
function t(value){return text(value,current.language,current);}
function render(s){
  const previous=current;
  const changed=current.captureId!==s.captureId||JSON.stringify(current.calibration)!==JSON.stringify(s.calibration);
  current=s;
  document.documentElement.lang=s.language;
  for(const node of document.querySelectorAll('[data-t]'))node.textContent=t(node.dataset.t);
  $('language').value=s.language;
  $('settings').hidden=!s.settingsOpen;
  $('toggleSettings').setAttribute('aria-expanded',String(Boolean(s.settingsOpen)));
  for(const id of ['side','transparent','markers'])$(id).setAttribute('aria-pressed',String(s.mode===id));
  if(changed)points=s.calibration||[];
  $('status').textContent=t(s.status);
  $('notice').textContent=t(s.notice);$('notice').title=t(s.notice);
  if(!s.notice&&s.unavailableShortcuts?.length){
    $('notice').textContent=t(message('shortcutUnavailable',{value:s.unavailableShortcuts.map(key=>displayShortcut(s[key])).join(', ')}));
    $('notice').title=$('notice').textContent;
  }
  for(const key of Object.keys(shortcutFields))if(previous[key]!==s[key])$(key).value=displayShortcut(s[key]);
  const unavailable=s.unavailableShortcuts||[];
  $('shortcutWarning').hidden=!unavailable.length;
  $('shortcutWarning').textContent=t(message('shortcutUnavailable',{value:unavailable.map(key=>displayShortcut(s[key])).join(', ')}));
  $('capture').title=t('captureTip');$('next').title=t('nextTip');$('hide').title=t('hideTip');$('preview').alt=t('preview');
  $('opacity').value=s.opacity;
  $('opacityValue').value=s.opacity+'%';
  $('progress').textContent=s.steps?.length?t(message('progress',{done:s.completedSteps,total:s.steps.length})):t('noSteps');
  $('steps').replaceChildren(...(s.steps||[]).map((x,i)=>{const li=document.createElement('li');li.textContent=x.cell+' · '+x.name;if(i<s.completedSteps)li.classList.add('done');return li;}));
  $('next').disabled=!s.markersEnabled||!s.steps?.length||s.completedSteps>=s.steps.length;
  $('hide').disabled=!s.markersEnabled;
  if(s.image&&$('preview').src!==s.image){$('preview').src=s.image;$('preview').hidden=false;}
  if(!s.image){$('preview').hidden=true;$('preview').removeAttribute('src');}
  drawPoints();
}
function drawPoints(){
  $('dots').replaceChildren(...points.map((p,i)=>{const d=document.createElement('span');d.className='dot';d.style.left=(p.x*100)+'%';d.style.top=(p.y*100)+'%';d.textContent=['A9','I9','A1'][i];return d;}));
  $('calibrationResult').textContent=points.length===3?t('threePoints'):t(message('nextPoint',{point:['A9','I9','A1'][points.length]}));
}
async function action(fn){try{const s=await fn();if(s)render(s);}catch(e){$('notice').textContent=t(errorMessage(e));}}
$('capture').onclick=()=>action(()=>temple.capture());
$('plan').onclick=()=>action(()=>temple.plan());
$('toggleSettings').onclick=()=>action(()=>temple.toggleSettings());
$('language').onchange=()=>action(()=>temple.setLanguage($('language').value));
for(const [key,button] of Object.entries(shortcutFields)){
  const save=()=>action(()=>temple.setShortcut(key,$(key).value));
  $(button).onclick=save;
  $(key).onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();save();}};
}
$('opacity').oninput=()=>{$('opacityValue').value=$('opacity').value+'%';action(()=>temple.setOpacity(Number($('opacity').value)));};
$('side').onclick=()=>action(()=>temple.setMode('side'));
$('transparent').onclick=()=>action(()=>temple.setMode('transparent'));
$('markers').onclick=()=>action(()=>temple.setMode('markers'));
$('next').onclick=()=>action(()=>temple.nextStep());
$('hide').onclick=()=>action(()=>temple.hideMarkers());
$('reset').onclick=()=>{points=[];drawPoints();action(()=>temple.setCalibration([]));};
$('preview').onclick=e=>{if(!current.image)return;if(points.length===3)points=[];const r=e.currentTarget.getBoundingClientRect();points.push({x:(e.clientX-r.left)/r.width,y:(e.clientY-r.top)/r.height});drawPoints();if(points.length===3)action(()=>temple.setCalibration(points));};
temple.onState(render);action(()=>temple.getState());
