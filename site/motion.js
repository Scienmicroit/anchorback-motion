'use strict';
const $ = selector => document.querySelector(selector);
const en = new URLSearchParams(location.search).get('lang') === 'en';
const local = (zh, english) => en ? english : zh;
if (en) {
  document.documentElement.lang = 'en';
  document.title = 'Anchorback Motion · Back to where it came from';
  for (const [data, attr] of [['en', 'textContent'], ['label', 'aria-label'], ['alt', 'alt']]) {
    for (const el of document.querySelectorAll('[data-' + data + ']')) {
      if (attr === 'textContent') el.textContent = el.dataset.en;
      else el.setAttribute(attr, el.dataset[data]);
    }
  }
  Object.assign($('#lang'), { lang: 'zh-CN', textContent: '中文' });
}
function syncLanguageLink() {
  $('#lang').href = location.pathname + (en ? '' : '?lang=en') + location.hash;
}
syncLanguageLink();
window.addEventListener('popstate',syncLanguageLink);

const reduce = $('#reduced');
const system = matchMedia('(prefers-reduced-motion: reduce)');
reduce.checked = system.matches;
const opening = { duration: 400, easing: 'cubic-bezier(.34, 1.2, .64, 1)' };
const closing = { duration: 300, easing: 'ease-out' };

// The contours share an origin. Changing the projection never changes the page layout.
const art = $('#shape');
const contours = Array.from({length: 58}, (_, i) => {
  const rect = document.createElementNS(art.namespaceURI, 'rect');
  const t = i / 57;
  const bend = Math.sin(t * Math.PI);
  const width = 130 + 212*t + 120*bend, height = 95 + 173*t + 114*bend;
  for (const [key, value] of Object.entries({ x:-width/2, y:-height/2, width, height, rx:24 + 32*t })) {
    rect.setAttribute(key, value);
  }
  $('#ribbon').append(rect);
  return { rect, t, width, height };
});
let projection;
function draw(tilt) {
  projection = tilt;
  for (const {rect,t} of contours) {
    const s = Math.sin(t * 2 * Math.PI);
    const x = 107 + 353*t + 30*s, y = 375 - 188*t + 52*s;
    const angle = -22 + 218*t + tilt*Math.sin(t*Math.PI);
    rect.style.transform = `translate(${x}px, ${y}px) rotate(${angle}deg)`;
  }
}
draw(0);
let tiltFrame, touch, replay = [];
const playing = () => replay[0]?.playState === 'running';
art.addEventListener('pointerdown', event => {
  if (event.pointerType === 'touch') {
    touch = event.isPrimary ? {x:event.clientX, y:event.clientY, projection} : null;
  }
});
art.addEventListener('pointermove', event => {
  if (reduce.checked || playing() || !event.isPrimary) return;
  const {left,width} = art.getBoundingClientRect();
  let next = 30*((event.clientX-left)/width-.5);
  if (event.pointerType === 'touch') {
    if (!touch) return;
    // Let vertical swipes scroll without tilting the figure first.
    const dx = event.clientX-touch.x;
    if (!touch.dragging && Math.abs(dx) < Math.max(6, Math.abs(event.clientY-touch.y))) return;
    touch.dragging = true;
    next = touch.projection + 30*dx/width;
  }
  cancelAnimationFrame(tiltFrame);
  tiltFrame = requestAnimationFrame(() => draw(Math.max(-15, Math.min(15, next))));
});
$('#replay').onclick = () => {
  if (reduce.checked || playing()) return;
  cancelAnimationFrame(tiltFrame);
  touch = null;
  replay = contours.map(({rect,width,height}) => {
    const origin = 'translate(107px,375px) rotate(-22deg) scale(' + 130/width + ',' + 95/height + ')';
    // WebKit can report "none" for an SVG transform attribute. Interpolate the drawn pose as a matrix.
    const spread = new DOMMatrixReadOnly(rect.style.transform).toString();
    return rect.animate([
      {transform:spread, easing:closing.easing}, {transform:origin,offset:300/880},
      {transform:origin,offset:480/880,easing:opening.easing}, {transform:spread}
    ],{duration:880});
  });
};

// Standalone links and the reader use the same preference.
let scrollFrame;
function stopScroll() { cancelAnimationFrame(scrollFrame); }
for (const event of ['wheel','pointerdown','keydown','popstate']) window.addEventListener(event, stopScroll);
for (const link of document.querySelectorAll('a[href^="#"]')) {
  link.onclick = event => {
    if (event.ctrlKey || event.altKey || event.shiftKey || event.metaKey) return;
    event.preventDefault();
    stopScroll();
    const target = $(link.hash), y = scrollY;
    const end = Math.max(0, target.getBoundingClientRect().top + y - $('header').offsetHeight);
    const start = performance.now();
    function tick(now) {
      const p = reduce.checked ? 1 : Math.min(1, Math.max(0,(now-start)/520));
      scrollTo(0, y + (end-y)*(1-(1-p)**3));
      if (p < 1) scrollFrame = requestAnimationFrame(tick);
      else {
        if (location.hash !== link.hash) history.pushState(null,'',link.hash);
        syncLanguageLink();
        (target === $('main') ? $('.brand') : target).focus({preventScroll:true});
      }
    }
    tick(start);
  };
}

const dialog = $('#spec'), read = $('#read'), pin = $('#pin');
const layers = [
  ['contents','chapters'], ['check','checklist'], ['read','reader'], ['scope','scopes'], ['keys','keyboard']
].map(([id,panel],index) => {
  const trigger = $('#'+id), box = $('#'+panel);
  return {trigger,box,content:box.firstElementChild, title:box.querySelector('[data-trigger-title]'),
    shade:index>=2 ? box.previousElementSibling : null};
});
const [menu, checklist, reader, scopes, keyboard] = layers;
const stack = layers.slice(2);
const topSheet = () => stack.findLast(item => !item.box.hidden);
pin.onclick = () => {
  const pinned = read.parentElement !== $('#dock');
  $(pinned ? '#dock' : '#origin').append(read);
  pin.setAttribute('aria-pressed',pinned);
  pin.textContent = pinned ? local('将入口移回正文','Move the trigger back') : local('将入口固定到页首','Pin the trigger to the header');
};
function visible(el) {
  const b = el.getBoundingClientRect();
  const clip = el.closest('article')?.getBoundingClientRect();
  const top = clip?.top ?? (el.closest('header') ? 0 : $('header').offsetHeight);
  return el.isConnected && b.width && b.height && b.bottom>top && b.top<(clip?.bottom ?? innerHeight) && b.right>0 && b.left<innerWidth;
}
function anchor(item) {
  if (visible(item.trigger)) return item.trigger;
  const fallback = item===checklist ? $('#start h2') : item.trigger.closest('article')?.querySelector('button') || $('.brand');
  return visible(fallback) ? fallback : null;
}
function frame(el) {
  const {x,y,width,height} = el.getBoundingClientRect(), style = getComputedStyle(el);
  return {left:x+width/2+'px',top:y+height/2+'px',width:width+'px',height:height+'px',
    opacity:style.opacity,borderRadius:style.borderRadius,backgroundColor:style.backgroundColor,boxShadow:style.boxShadow};
}
function placeMenu() {
  const b = menu.trigger.getBoundingClientRect(), box = menu.box;
  const w = menu.content.offsetWidth, h = menu.content.offsetHeight;
  const up = innerHeight - b.bottom < h + 10 && b.top > innerHeight-b.bottom;
  box.style.left = Math.min(innerWidth-10-w/2, Math.max(10+w/2,b.right-w/2))+'px';
  box.style.top = (up ? b.top-h/2-6 : b.bottom+h/2+6)+'px';
}
// Keep the stroke visible even on the horizontal frame.
let arrowFrame, tilt=1;
function pointArrow(open) {
  cancelAnimationFrame(arrowFrame);
  const path=$('#contents path'), from=tilt, to=open?-1:1;
  const start=performance.now(), duration=open?opening.duration:closing.duration;
  function drawArrow(now) {
    const t=reduce.checked ? 1 : Math.min(1,Math.max(0,(now-start)/duration));
    tilt=from+(to-from)*(1-(1-t)**2);
    const edge=8-2.5*tilt;
    path.setAttribute('d','M3 '+edge+' 8 '+(16-edge)+' 13 '+edge);
    if (t<1) arrowFrame=requestAnimationFrame(drawArrow);
  }
  drawArrow(start);
}
function scopeFocus(item) {
  for (const layer of stack) layer.box.inert = layer !== item;
  dialog.setAttribute('aria-labelledby',item.title.id);
}
const focus = el => el?.focus({preventScroll:true});
function present(item, open, takeFocus=true) {
  const {trigger,box,content} = item;
  if (open === !!item.open || (item.busy && item.busy.root!==item)) return;
  if (open && item.title) item.title.textContent=trigger.textContent.trim();
  if (item.shade) {
    stopScroll();
    if (open) scopeFocus(item);
    if (open && !dialog.open) dialog.showModal();
  }
  const members = (!open && item.shade) ? stack.slice(stack.indexOf(item)).filter(layer=>!layer.box.hidden) : [item];
  const focusWasInside = members.some(layer=>layer.box.contains(document.activeElement));
  const target = open ? trigger : anchor(item);
  const opacity = el => Number(getComputedStyle(el).opacity);
  const snapshots = members.map(layer => ({
    from:frame(open && layer.box.hidden ? trigger : layer.box),
    text:layer.box.hidden ? 0 : opacity(layer.content),
    mask:layer.shade && !layer.box.hidden ? opacity(layer.shade) : 0,
    label:layer.busy?.label ? opacity(layer.busy.label) : Number(open)
  }));
  for (const layer of members) {
    layer.busy?.cancel();
    layer.open=open;
    layer.trigger.setAttribute('aria-expanded',open);
    layer.box.hidden=false;
    if (layer===menu) layer.box.inert=!open;
    if (layer.shade) layer.shade.hidden=false;
  }
  if (item===menu) {
    placeMenu();
    trigger.classList.toggle('expanded',open);
    pointArrow(open);
  } else trigger.inert=true;
  if (open) {
    content.scrollTop=0;
    if (item!==menu) focus(box.querySelector('button'));
  }
  const timing = open ? opening : closing;
  const effects=[], shells=[];
  let follow, timeout, label;
  function cancel() {
    cancelAnimationFrame(follow);
    clearTimeout(timeout);
    for (const effect of effects) effect.cancel();
    label?.remove();
  }
  function finish() {
    if (item.busy?.finish!==finish) return;
    const restore = focusWasInside && (box.contains(document.activeElement) || document.activeElement===document.body);
    cancel();
    for (const layer of members) {
      layer.busy=null;
      if (!open) {
        layer.box.hidden=true;
        if (layer.shade) layer.shade.hidden=true;
        layer.trigger.inert=false;
      }
    }
    if (open) return;
    const parent=topSheet();
    if (item.shade) {
      if (parent) scopeFocus(parent);
      else dialog.close();
    }
    if (takeFocus && (item.shade || item===menu || restore)) {
      focus(anchor(item) || (parent ? parent.box.querySelector('button') : $('.brand')));
    }
  }
  const run={finish,cancel,root:item};
  for (const layer of members) layer.busy=run;
  if (reduce.checked) return finish();
  function animate(el, frames, options) {
    const effect=el.animate(frames,{fill:'both',...options});
    effects.push(effect);
    return effect;
  }
  // All descendants share the initiating layer's endpoint and deadline.
  const destination=(el,start)=>el ? frame(el) : {...start,width:'0px',height:'0px',opacity:0};
  let end=open ? frame(box) : destination(target,snapshots[0].from), last=target;
  members.forEach((layer,i)=>{
    const {from,text,mask}=snapshots[i];
    const shell=animate(layer.box,[from,end],timing);
    shells.push(shell);
    if (i) animate(layer.box,[{opacity:+from.opacity},{opacity:0}],{duration:225,easing:'ease-out'});
    animate(layer.content,[{opacity:text},{opacity:Number(open)}],{duration:open?240:120,delay:open?120:0,easing:'ease'});
    if (layer.shade) animate(layer.shade,open ? [{opacity:mask},{opacity:1}] :
      [{opacity:mask},{opacity:mask,offset:.45},{opacity:0,offset:.9},{opacity:0}],{duration:open?200:300,easing:'ease-out'});
  });
  let echo;
  if (item!==menu) {
    label=run.label=document.createElement('span');
    label.className='echo';
    label.setAttribute('aria-hidden','true');
    label.style.fontSize=getComputedStyle(trigger).fontSize;
    label.append(...Array.from(trigger.childNodes,node=>node.cloneNode(true)));
    box.append(label);
    const start=snapshots[0].label;
    echo=animate(label,open ? [{opacity:start},{opacity:0}] :
      [{opacity:start},{opacity:start,offset:.68},{opacity:Number(target===trigger)}],{duration:open?120:300});
  }
  if (!open) {
    function retarget() {
      const now=anchor(item), progress=shells[0].effect.getComputedTiming().progress;
      if (progress===null || progress>=1) return;
      const next=destination(now,frame(box));
      if (now!==last || (now && Object.keys(end).some(k=>next[k]!==end[k]))) {
        members.forEach((layer,i)=>shells[i].effect.setKeyframes([{...frame(layer.box),offset:progress},next]));
        if (echo && last!==now) {
          const offset=echo.effect.getComputedTiming().progress;
          echo.effect.setKeyframes([{opacity:opacity(label),offset},{opacity:Number(now===trigger)}]);
        }
        last=now;
        end=next;
      }
      follow=requestAnimationFrame(retarget);
    }
    follow=requestAnimationFrame(retarget);
  }
  shells[0].onfinish=finish;
  timeout=setTimeout(finish,timing.duration+100);
}
for (const item of layers) {
  item.trigger.onclick=()=>present(item,!item.open);
  if (item!==menu) item.box.querySelector('button').onclick=()=>present(item,false);
}
$('#back').onclick=()=>present(scopes,false);
$('#done').onclick=()=>present(reader,false);
dialog.oncancel=e=>e.preventDefault();
document.addEventListener('keydown',event=>{
  const top=topSheet();
  if (event.key==='Escape') {
    const item=top || (menu.open ? menu : checklist);
    if (item.open && !event.repeat) {event.preventDefault();present(item,false)}
  }
  if (event.key==='Tab' && top) {
    const controls=top.content.querySelectorAll('button,a[href]');
    const first=controls[0],last=controls[controls.length-1];
    if (event.shiftKey && document.activeElement===first) {event.preventDefault();last.focus()}
    else if (!event.shiftKey && document.activeElement===last) {event.preventDefault();first.focus()}
  }
});
const toc=$('.toc'), links=Array.from(menu.content.children);
toc.addEventListener('keydown',event=>{
  const key=event.key, position=links.indexOf(document.activeElement);
  if (!['ArrowUp','ArrowDown','Home','End'].includes(key)) return;
  event.preventDefault();
  present(menu,true);
  const i=key==='Home'?0:key==='End'?links.length-1:position<0?(key==='ArrowUp'?links.length-1:0):position+(key==='ArrowUp'?-1:1);
  links[(i+links.length)%links.length].focus();
});
menu.trigger.addEventListener('click',event=>{
  if (menu.open && !event.detail) links[0].focus();
});
menu.content.addEventListener('click',event=>{
  if (event.target.closest('a')) present(menu,false,false);
});
document.addEventListener('pointerdown',event=>{
  if (menu.open && !toc.contains(event.target)) present(menu,false,false);
});
document.addEventListener('focusin',event=>{
  if (menu.open && !toc.contains(event.target)) present(menu,false,false);
});
window.addEventListener('resize',()=>{if (menu.open) placeMenu()});
const progress=$('#progress'), speed=$('#speed'), player=$('#run-curve');
const ball=$('#ball'), clock=$('#time');
let phase=opening, playback, tick, height;

// The horizontal axis is linear time. Sample the same easing as the reader for height.
function trace(fraction) {
  clock.style.transform='translateX(' + fraction*500 + 'px)';
  height.currentTime=fraction*phase.duration;
}
function paint(input,fraction) {
  input.parentElement.style.setProperty('--position',fraction*100+'%');
  if (input===progress) trace(fraction);
}
function amount(input) {
  return (input.value-input.min)/(input.max-input.min);
}
function setReading(input) {
  if (input===progress) {
    rollNumber($('#elapsed'),input.value);
    input.setAttribute('aria-valuetext',input.value+' ms');
  } else {
    const rate=(input.value/4).toFixed(2);
    rollNumber($('#rate'),rate);
    input.setAttribute('aria-valuetext',rate+'×');
    for (const [i,mark] of Array.from($('.marks').children).entries()) mark.classList.toggle('selected',i===input.value-1);
    if (playback) playback.playbackRate=input.value/4;
  }
}
function stopPlayback() {
  cancelAnimationFrame(tick);
  playback?.cancel();
  playback=null;
}
function moveRail(input,duration,easing,playing=false) {
  const rail=input.parentElement;
  const start=getComputedStyle(rail).getPropertyValue('--position');
  rail.motion?.cancel();
  const end=amount(input);
  paint(input,end);
  if (!duration || reduce.checked) return;
  const motion=rail.motion=rail.animate([{'--position':start},{'--position':end*100+'%'}],{duration,easing});
  if (input===progress) {
    playback=motion;
    const from=parseFloat(start)/100;
    function follow() {
      if (playback!==motion) return;
      const p=motion.effect.getComputedTiming().progress;
      const fraction=p===null ? end : from+(end-from)*p;
      trace(fraction);
      if (playing) {
        const value=Math.round(fraction*phase.duration);
        if (+input.value!==value) {input.value=value;setReading(input)}
      }
      if (motion.playState==='finished') {trace(end);playback=null}
      else tick=requestAnimationFrame(follow);
    }
    follow();
  }
}
function seek(input,value,drag=false) {
  const previous=input.value;
  input.value=value;
  if (previous===input.value && input===speed) return;
  setReading(input);
  moveRail(input,drag ? (input===speed?100:0) : 300,drag?'cubic-bezier(.12,.9,.22,1)':'cubic-bezier(.2,.75,.25,1)');
}
function playCurve() {
  stopPlayback();
  paint(progress,0);
  progress.value=phase.duration;
  if (reduce.checked) setReading(progress);
  moveRail(progress,phase.duration,'linear',true);
  if (playback) playback.playbackRate=speed.value/4;
}
player.onclick=playCurve;
function selectPhase(next,play) {
  phase=next;
  const open=next===opening;
  $('#open-phase').setAttribute('aria-pressed',open);
  $('#close-phase').setAttribute('aria-pressed',!open);
  $('#description').hidden=!open;
  $('#return-description').hidden=open;
  $('#easing').textContent=phase.easing;
  $('#path').setAttribute('d',open?'M10 224C180 5.6 330 42 510 42':'M10 224C10 224 300 42 510 42');
  rollNumber($('#duration'),String(phase.duration));
  progress.max=phase.duration;
  height?.cancel();
  height=ball.animate({transform:['translateY(0)','translateY(-182px)']},{...phase,fill:'both'});
  height.pause();
  if (play) playCurve();
  else trace(0);
}
$('#open-phase').onclick=()=>selectPhase(opening,true);
$('#close-phase').onclick=()=>selectPhase(closing,true);
selectPhase(opening,false);
for (const input of [progress,speed]) {
  const rail=input.parentElement;
  setReading(input);
  paint(input,amount(input));
  const raw=event=>{
    const b=rail.getBoundingClientRect();
    const p=Math.min(1,Math.max(0,(event.clientX-b.left)/b.width));
    return Number(input.min)+p*(input.max-input.min);
  };
  let down;
  function drag(event) {
    if (down?.id!==event.pointerId) return;
    if (!down.moving && event.clientX===down.x) return;
    down.moving=true;
    let value=raw(event);
    if (input===speed) {
      let stop=Number(input.value);
      while (value-stop>=.7-1e-8) stop++;
      while (stop-value>=.7-1e-8) stop--;
      value=stop;
    }
    seek(input,Math.round(value),true);
  }
  input.onpointerdown=event=>{
    if (!event.isPrimary || event.button!==0) return;
    event.preventDefault();
    input.focus({preventScroll:true});
    input.setPointerCapture(event.pointerId);
    down={id:event.pointerId,x:event.clientX,moving:false};
    rail.classList.add('pressed');
    if (input===progress && playback) {
      const current=parseFloat(getComputedStyle(rail).getPropertyValue('--position'))/100;
      stopPlayback();
      seek(input,Math.round(current*input.max),true);
    }
  };
  input.onpointermove=event=>{
    const points=event.getCoalescedEvents?.();
    if (points?.length) for (const sample of points) drag(sample);
    else drag(event);
  };
  input.onpointerup=event=>{
    if (down?.id!==event.pointerId) return;
    drag(event);
    if (!down.moving) seek(input,Math.round(raw(event)));
    down=null;
    rail.classList.remove('pressed');
  };
  input.onlostpointercapture=input.onpointercancel=()=>{
    down=null;
    rail.classList.remove('pressed');
  };
  input.oninput=()=>{
    setReading(input);
    moveRail(input,300,'cubic-bezier(.2,.75,.25,1)');
  };
}
for (const button of document.querySelectorAll('[data-from]')) {
  const number=button.querySelector('.integer-run');
  button.onclick=()=>{
    rollNumber(number,number.textContent===button.dataset.from?button.dataset.to:button.dataset.from);
  };
}
function applyMotion() {
  $('#replay').disabled=player.disabled=reduce.checked;
  if (!reduce.checked) return;
  pointArrow(!!menu.open);
  for (const item of layers) item.busy?.finish();
  for (const slot of digitTracks.keys()) finishDigit(slot);
  lastNumberChange = new WeakMap();
  cancelAnimationFrame(tiltFrame);
  touch = null;
  for (const animation of replay) animation.cancel();
  draw(0);
  stopPlayback();
  for (const input of [progress,speed]) moveRail(input,0);
}
reduce.onchange=applyMotion;
system.onchange=()=>{reduce.checked=system.matches;applyMotion()};
applyMotion();
for (const button of document.querySelectorAll('[data-copy]')) {
  const status = button.querySelector('span'), original = status.textContent;
  let message;
  button.onclick = async () => {
    const source = $('#' + button.dataset.copy);
    try {
      await navigator.clipboard.writeText(source.innerText);
      status.textContent = local('已复制','Copied');
    } catch {
      const selection = getSelection();
      selection.selectAllChildren(source);
      status.textContent = local('请手动复制','Copy manually');
    }
    clearTimeout(message);
    message = setTimeout(() => {status.textContent=original},2500);
  };
}
