
(function(){
 const STORAGE='sandbox3d-hud-layout-v1',VOLUME='sandbox3d-sound-volume';
 const $=id=>document.getElementById(id);
 const settings=$('hudEditPanel'),openButton=$('editHudButton'),targetSelect=$('hudTarget'),scaleInput=$('hudScale'),scaleValue=$('hudScaleValue'),moveButton=$('hudMoveToggle'),hint=$('hudEditHint');
 const sound=$('soundControls'),newWeapons=$('newWeapons'),weaponBtns=$('weaponBtns');
 const dock=document.createElement('div');dock.id='hudDock';dock.setAttribute('aria-label','Áudio e seleção de armas');
 document.body.insertBefore(dock,sound);dock.append(sound,newWeapons,weaponBtns);
 const targets={hudDock:dock,rightBtns:$('rightBtns'),leftPad:$('leftPad'),actions:$('actions'),weaponCard:$('weaponCard')};
 let saved={};try{saved=JSON.parse(localStorage.getItem(STORAGE)||'{}')||{}}catch{}
 const validId=k=>Object.prototype.hasOwnProperty.call(targets,k);
 function record(){try{localStorage.setItem(STORAGE,JSON.stringify(saved))}catch{}}
 function mobileDock(){return window.matchMedia('(max-width:700px)').matches && !(window.matchMedia('(max-height:420px) and (orientation:landscape)').matches)}
 function apply(k){const el=targets[k],p=saved[k]||{};if(!el)return;const scale=Math.max(.7,Math.min(1.4,Number(p.scale)||1));el.style.transformOrigin=(k==='hudDock'&&!Number.isFinite(p.x)&&mobileDock())?'top center':(k==='hudDock'&&!Number.isFinite(p.x)?'top right':'top left');
   if(Number.isFinite(p.x)&&Number.isFinite(p.y)){el.style.left=(p.x*window.innerWidth)+'px';el.style.top=(p.y*window.innerHeight)+'px';el.style.right='auto';el.style.bottom='auto';el.style.transform='scale('+scale+')'}
   else if(k==='hudDock'){el.style.left=mobileDock()?'50%':'auto';el.style.right=mobileDock()?'auto':'calc(12px + var(--safe-right))';el.style.top=mobileDock()?'calc(136px + var(--safe-top))':'calc(62px + var(--safe-top))';el.style.bottom='auto';el.style.transform=(mobileDock()?'translateX(-50%) ':'')+'scale('+scale+')'}
   else {el.style.transform='scale('+scale+')'}
 }
 function applyAll(){Object.keys(targets).forEach(apply)}
 let selected=validId(targetSelect.value)?targetSelect.value:'hudDock',editing=false,drag=null;
 function selectTarget(){selected=validId(targetSelect.value)?targetSelect.value:'hudDock';Object.values(targets).forEach(el=>el.classList.remove('hud-edit-selected'));if(editing)targets[selected].classList.add('hud-edit-selected');const p=saved[selected]||{};scaleInput.value=Math.round((Number(p.scale)||1)*100);scaleValue.value=scaleInput.value+'%';scaleValue.textContent=scaleValue.value;hint.textContent=editing?'Arraste o controle com contorno azul. Use o seletor para escolher outro.':'Ative mover e arraste o controle marcado. O layout fica salvo neste aparelho.'}
 function toggleEditing(on){editing=Boolean(on);moveButton.setAttribute('aria-pressed',String(editing));moveButton.textContent=editing?'Parar de mover':'Mover selecionado';selectTarget()}
 function setOpen(on){settings.classList.toggle('open',Boolean(on));settings.setAttribute('aria-hidden',String(!on));openButton.setAttribute('aria-expanded',String(!!on));if(!on)toggleEditing(false)}
 Object.keys(targets).forEach(k=>apply(k));
 const volume=$('soundVolume'),volumeOut=$('soundVolumeValue');let startVolume=72;try{const raw=localStorage.getItem(VOLUME);if(raw!==null){const v=Number(raw);if(Number.isFinite(v)&&v>=0&&v<=100)startVolume=v}}catch{};volume.value=String(startVolume);volumeOut.value=startVolume+'%';volumeOut.textContent=startVolume+'%';window.dispatchEvent(new CustomEvent('sandbox3d-volume-change',{detail:startVolume}));
 volume.addEventListener('input',()=>{const v=Number(volume.value);volumeOut.value=v+'%';volumeOut.textContent=v+'%';try{localStorage.setItem(VOLUME,String(v))}catch{};window.dispatchEvent(new CustomEvent('sandbox3d-volume-change',{detail:v}))});
 openButton.addEventListener('click',()=>setOpen(!settings.classList.contains('open')));
 $('hudClose').addEventListener('click',()=>setOpen(false));
 moveButton.addEventListener('click',()=>toggleEditing(!editing));
 targetSelect.addEventListener('change',selectTarget);
 scaleInput.addEventListener('input',()=>{const val=Number(scaleInput.value);scaleValue.value=val+'%';scaleValue.textContent=val+'%';saved[selected]=saved[selected]||{};saved[selected].scale=val/100;record();apply(selected)});
 $('hudReset').addEventListener('click',()=>{saved={};try{localStorage.removeItem(STORAGE)}catch{};applyAll();scaleInput.value='100';scaleValue.value='100%';scaleValue.textContent='100%';selectTarget();toggleEditing(false)});
 $('hudMoveToggle').setAttribute('aria-label','Ativar ou parar de mover o controle selecionado');
 function startDrag(k,e){const el=targets[k];if(!editing||k!==selected||e.button>0)return;if(k==='hudDock'&&e.target.closest('button,select,input,textarea'))return;if(e.target.closest('#hudEditPanel'))return;const r=el.getBoundingClientRect();drag={k,startX:e.clientX,startY:e.clientY,left:r.left,top:r.top,width:r.width,height:r.height};e.preventDefault();e.stopImmediatePropagation();try{el.setPointerCapture(e.pointerId)}catch{} }
 function moveDrag(e){if(!drag)return;e.preventDefault();e.stopImmediatePropagation();const el=targets[drag.k],scale=(saved[drag.k]?.scale)||1;const maxX=Math.max(0,window.innerWidth-drag.width),maxY=Math.max(0,window.innerHeight-drag.height);const x=Math.max(0,Math.min(maxX,drag.left+e.clientX-drag.startX)),y=Math.max(0,Math.min(maxY,drag.top+e.clientY-drag.startY));el.style.left=x+'px';el.style.top=y+'px';el.style.right='auto';el.style.bottom='auto';el.style.transform='scale('+scale+')';saved[drag.k]=saved[drag.k]||{};saved[drag.k].x=x/window.innerWidth;saved[drag.k].y=y/window.innerHeight;record()}
 function endDrag(e){if(!drag)return;e.preventDefault();e.stopImmediatePropagation();drag=null}
 Object.keys(targets).forEach(k=>{const el=targets[k];el.addEventListener('pointerdown',e=>startDrag(k,e),true);el.addEventListener('pointermove',moveDrag,true);el.addEventListener('pointerup',endDrag,true);el.addEventListener('pointercancel',endDrag,true)});
 document.addEventListener('pointerdown',e=>{if(!editing||e.target.closest('#hudEditPanel'))return;const hit=e.target.closest('#hudDock,#rightBtns,#leftPad,#actions,#weaponCard');if(hit&&hit!==targets[selected]){e.preventDefault();e.stopImmediatePropagation()}},true);
 document.addEventListener('click',e=>{if(!editing||e.target.closest('#hudEditPanel'))return;const hit=e.target.closest('#hudDock,#rightBtns,#leftPad,#actions,#weaponCard');if(!hit)return;if(hit===dock&&e.target.closest('button,select,input'))return;e.preventDefault();e.stopImmediatePropagation()},true);
 window.addEventListener('resize',applyAll);
})();
