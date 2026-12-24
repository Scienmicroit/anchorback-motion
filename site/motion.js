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
function draw(tilt) {
  for (const {rect,t} of contours) {
    const s = Math.sin(t * 2 * Math.PI);
    const x = 107 + 353*t + 30*s, y = 375 - 188*t + 52*s;
    rect.setAttribute('transform', 'translate(' + x + ' ' + y + ') rotate(' + (-22 + 218*t + tilt*Math.sin(t*Math.PI)) + ')');
  }
}
draw(0);
let tiltFrame;
art.addEventListener('pointermove', event => {
  if (reduce.checked || event.pointerType !== 'mouse') return;
  const box = art.getBoundingClientRect();
  cancelAnimationFrame(tiltFrame);
  tiltFrame = requestAnimationFrame(() => draw(30*((event.clientX-box.x)/box.width-.5)));
});
let replay = [];
$('#replay').onclick = () => {
  if (reduce.checked) return;
  for (const animation of replay) animation.cancel();
  draw(0);
  replay = contours.map(({rect,width,height}) => {
    const origin = 'translate(107px,375px) rotate(-22deg) scale(' + 130/width + ',' + 95/height + ')';
    const spread = getComputedStyle(rect).transform;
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

// The button can change parents while the native dialog keeps the page inert.
const read = $('#read'), dialog = $('#spec'), sheet = $('.sheet'), paper = $('article');
const shade = $('.shade'), pin = $('#pin');
let transition;
pin.onclick = () => {
  const pinned = read.parentElement !== $('#dock');
  $(pinned ? '#dock' : '#origin').append(read);
  pin.setAttribute('aria-pressed', String(pinned));
  pin.textContent = pinned ? local('将入口移回正文','Move the trigger back') : local('将入口固定到页首','Pin the trigger to the header');
};
function visible(el) {
  const b = el.getBoundingClientRect();
  return el.isConnected && b.width && b.height && b.top < innerHeight && b.bottom > 0 && b.right > 0 && b.left < innerWidth;
}
function anchor() {
  if (visible(read) && read.getBoundingClientRect().bottom > (read.parentElement === $('#dock') ? 0 : $('header').offsetHeight)) return read;
  return visible($('.brand')) ? $('.brand') : null;
}
function frame(el) {
  const {x,y,width,height} = el.getBoundingClientRect(), style = getComputedStyle(el);
  return {left:x+width/2+'px',top:y+height/2+'px',width:width+'px',height:height+'px',
    opacity:style.opacity,borderRadius:style.borderRadius,backgroundColor:style.backgroundColor,boxShadow:style.boxShadow};
}
function present(open) {
  if (open === (transition ? transition.open : dialog.open)) return;
  stopScroll();
  if (open && !dialog.open) {
    dialog.showModal();
    paper.scrollTop = 0;
    read.inert = true;
    read.setAttribute('aria-expanded','true');
    $('#close').focus({preventScroll:true});
  }
  const opacity = el => Number(getComputedStyle(el).opacity);
  const from = transition ? frame(sheet) : frame(open ? read : sheet);
  const content = transition ? opacity(paper) : Number(!open);
  const shadeStart = transition ? opacity(shade) : Number(!open);
  const labelStart = transition ? opacity(transition.label) : Number(open);
  transition?.cancel();
  const target = open ? sheet : anchor();
  const destination = el => el ? frame(el) : {...from,width:'0px',height:'0px',opacity:0};
  const to = destination(target);
  const label = document.createElement('span');
  label.className = 'echo';
  label.setAttribute('aria-hidden','true');
  label.style.fontSize = getComputedStyle(read).fontSize;
  label.append(...Array.from(read.childNodes, node => node.cloneNode(true)));
  sheet.append(label);
  const spec = open ? opening : closing;
  const effects = [];
  let timeout, follow;
  function cancel() {
    cancelAnimationFrame(follow);
    clearTimeout(timeout);
    for (const animation of effects) animation.cancel();
    label.remove();
  }
  function finish() {
    if (transition?.finish !== finish) return;
    cancel();
    transition = null;
    if (open) return;
    read.inert = false;
    read.setAttribute('aria-expanded','false');
    dialog.close();
    (anchor() || $('.hero-actions a')).focus({preventScroll:true});
  }
  transition = {open,finish,cancel,label};
  if (reduce.checked) return finish();
  function animate(node, frames, timing) {
    const animation = node.animate(frames,{fill:'both',...timing});
    effects.push(animation);
    return animation;
  }
  const shell = animate(sheet,[from,to],spec);
  animate(paper,[{opacity:content},{opacity:Number(open)}],{duration:open?240:120,delay:open?120:0,easing:'ease'});
  animate(shade, open ? [{opacity:shadeStart},{opacity:1}] :
    [{opacity:shadeStart},{opacity:shadeStart,offset:.45},{opacity:0,offset:.9},{opacity:0}],{duration:open?200:300,easing:'ease-out'});
  const echo = animate(label, open ? [{opacity:labelStart},{opacity:0}] :
    [{opacity:labelStart},{opacity:labelStart,offset:.68},{opacity:Number(target===read)}],{duration:open?120:300});
  if (!open) {
    let end = to, last = target;
    function retarget() {
      const now = anchor(), next = destination(now);
      const progress = shell.effect.getComputedTiming().progress;
      if (progress === null || progress >= 1) return;
      if (now !== last || (now && Object.keys(end).some(k=>next[k] !== end[k]))) {
        const current = frame(sheet);
        if (!now) Object.assign(next, {left:current.left, top:current.top});
        shell.effect.setKeyframes([{...current,offset:progress},next]);
        if (last !== now) {
          const offset = echo.effect.getComputedTiming().progress;
          if (offset < 1) echo.effect.setKeyframes([{opacity:opacity(label),offset},{opacity:Number(now===read)}]);
          label.style.fontSize = getComputedStyle(read).fontSize;
        }
        last = now;
        end = next;
      }
      follow = requestAnimationFrame(retarget);
    }
    follow = requestAnimationFrame(retarget);
  }
  shell.onfinish = finish;
  timeout = setTimeout(finish,spec.duration+90);
}
read.onclick = () => present(true);
$('#close').onclick = () => present(false);
dialog.oncancel = e => {e.preventDefault();present(false)};
dialog.addEventListener('keydown',event => {
  if (event.key !== 'Tab') return;
  const first = $('#close'), last = $('.full-spec');
  if (event.shiftKey && document.activeElement===first) {event.preventDefault();last.focus()}
  else if (!event.shiftKey && document.activeElement===last) {event.preventDefault();first.focus()}
});

// MOT-003. The hundreds place uses the same fitted frames as demo.html.
const digitOut = [
  [0,   0,    1,    1,    0],
  [25,  .01,  .985, .98,  .004],
  [50,  .055, .915, .865, .024],
  [75,  .123, .818, .704, .049],
  [100, .211, .707, .50,  .073],
  [125, .291, .603, .35,  .088],
  [150, .359, .542, .247, .095],
  [180, .425, .477, .157, .103],
  [210, .472, .44,  .098, .106],
  [260, .49,  .43,  .043, .106],
  [310, .50,  .42,  .014, .106],
  [360, .50,  .42,  0,    .106],
  [600, .50,  .42,  0,    .106]
];
const digitIn = [
  [0,   -.44,  .40,  0,    .11],
  [25,  -.425, .42,  .02,  .11],
  [50,  -.382, .467, .108, .106],
  [75,  -.31,  .537, .251, .096],
  [100, -.224, .647, .421, .082],
  [125, -.144, .748, .573, .066],
  [150, -.077, .82,  .699, .05],
  [180, -.012, .882, .81,  .034],
  [210,  .029, .924, .881, .022],
  [260,  .052, .966, .941, .01],
  [310,  .042, .983, .978, .003],
  [360,  .022, .99,  1,    0],
  [410,  .005, 1,    1,    0],
  [450, -.003, 1,    1,    0],
  [500, -.007, 1,    1,    0],
  [600,  0,    1,    1,    0]
];
const digitDuration = digitIn.at(-1)[0];

function digitFrames(curve, direction, current) {
  const first = curve[0], last = curve.at(-1);
  // Rebase each channel on its sampled value when a running digit changes again.
  const channel = (value, i) => current
    ? last[i] + (current[i] - last[i]) * (value - last[i]) / (first[i] - last[i])
    : value;
  return curve.map(([ms, y, scale, alpha, radius]) => {
    const offset = ms / last[0];
    const transform = `translateY(${-direction * channel(y, 1)}em) scale(${channel(scale, 2)})`;
    const opacity = channel(alpha, 3);
    const blur = `${channel(radius, 4)}em`;
    return { offset, transform, opacity, filter: `blur(${blur})` };
  });
}
function sampleDigit(face, direction) {
  const style = getComputedStyle(face);
  const matrix = new DOMMatrixReadOnly(style.transform);
  const em = parseFloat(style.fontSize);
  return [
    0, -direction * matrix.m42 / em, matrix.a, Number(style.opacity), (parseFloat(style.filter.slice(5)) || 0) / em
  ];
}

const digit = $('#digit'), ball = $('#ball'), clock = $('#time');
let phase = opening;
function settleDigit() {
  digit.textContent = String(phase.duration / 100);
}
function rollDuration(next) {
  const prev = String(phase.duration / 100);
  phase = next;
  $('.value').textContent = phase.duration + ' ms';
  if (reduce.checked) return settleDigit();
  const direction = phase === opening ? 1 : -1;
  const current = new Map(Array.from(digit.children, el => [el.textContent, sampleDigit(el, direction)]));
  digit.replaceChildren();
  for (const [value, curve] of [[prev,digitOut], [String(phase.duration/100),digitIn]]) {
    const face = document.createElement('span');
    face.textContent = value;
    digit.append(face);
    const motion = face.animate(digitFrames(curve,direction,current.get(value)),{duration:digitDuration,fill:'both'});
    if (curve === digitIn) motion.onfinish = () => {
      if (face.isConnected) settleDigit();
    };
  }
}

// Linear horizontal time and eased vertical displacement trace the actual curve.
function playCurve() {
  for (const animation of clock.getAnimations({subtree:true})) animation.cancel();
  const timing = {duration:phase.duration,fill:'both'};
  clock.animate({transform:['translateX(0)','translateX(500px)']},timing);
  ball.animate({transform:['translateY(0)','translateY(-182px)']},{...timing,easing:phase.easing});
  if (reduce.checked) clock.getAnimations({subtree:true}).forEach(animation => animation.finish());
}
$('#run-curve').onclick = playCurve;
for (const button of document.querySelectorAll('.phases button')) {
  button.onclick = () => {
    const open = button.id === 'open-phase';
    const next = open ? opening : closing;
    if (phase !== next) rollDuration(next);
    $('#open-phase').setAttribute('aria-pressed',open);
    $('#close-phase').setAttribute('aria-pressed',!open);
    $('#description').hidden = !open;
    $('#return-description').hidden = open;
    $('#easing').textContent = phase.easing;
    $('#path').setAttribute('d',open ? 'M10 224C180 5.6 330 42 510 42' : 'M10 224C10 224 300 42 510 42');
    playCurve();
  };
}
function applyMotion() {
  $('#replay').disabled = $('#run-curve').disabled = reduce.checked;
  if (!reduce.checked) return;
  transition?.finish();
  settleDigit();
  cancelAnimationFrame(tiltFrame);
  for (const animation of replay) animation.cancel();
  draw(0);
  playCurve();
}
reduce.onchange = applyMotion;
system.onchange = () => { reduce.checked = system.matches; applyMotion(); };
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
