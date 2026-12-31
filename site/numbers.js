'use strict';
// MOT-003. Preserve measured glyph advances through the last frame.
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

function digitFrames(curve, direction, current, integer = false) {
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
    if (integer && window.CSS?.registerProperty) {
      return { offset, '--digit-transform': transform, '--digit-opacity': opacity, '--digit-blur': blur };
    }
    return { offset, transform, opacity, filter: `blur(${blur})` };
  });
}
const digitTracks = new Map();
let lastNumberChange = new WeakMap();

function finishDigit(slot) {
  const track = digitTracks.get(slot);
  if (!track) return;
  for (const effect of track.effects) effect.cancel();
  digitTracks.delete(slot);
  if (slot.classList.contains('integer-run')) {
    // Reuse the incoming glyphs. Repainting a single serif text run can change subpixel spacing.
    for (const face of slot.querySelectorAll('.digit-face')) {
      if (face.dataset.index==='-1') face.remove();
      else face.className='glyph';
    }
    return;
  }
  slot.classList.remove('is-rolling');
  for (const face of slot.querySelectorAll('.digit-face')) face.remove();
}

function sampleDigit(face, direction) {
  const style = getComputedStyle(face);
  const matrix = new DOMMatrixReadOnly(style.transform);
  const em = parseFloat(style.fontSize);
  return [
    0, -direction * matrix.m42 / em, matrix.a, Number(style.opacity), (parseFloat(style.filter.slice(5)) || 0) / em
  ];
}

function rollDigit(slot, next, direction, timing) {
  const previous = slot.dataset.digit;

  const faces = new Map();
  for (const face of slot.querySelectorAll('.digit-face')) {
    faces.set(face.dataset.digit, sampleDigit(face, direction));
  }
  finishDigit(slot);
  if (!faces.size) faces.set(previous, null);
  if (!faces.has(next)) faces.set(next, null);

  slot.dataset.digit = next;
  slot.classList.add('is-rolling');
  const animations = Array.from(faces, ([digit, current]) => {
    const face = document.createElement('span');
    face.className = 'digit-face';
    face.dataset.digit = digit;
    face.setAttribute('aria-hidden', 'true');
    slot.append(face);
    const curve = digit === next ? digitIn : digitOut;
    return face.animate(digitFrames(curve, direction, current), timing);
  });
  trackDigits(slot, animations);
}

function trackDigits(slot, animations) {
  const [animation] = animations;
  function complete() {
    if (digitTracks.get(slot)?.animation !== animation) return;
    finishDigit(slot);
  }
  animation.onfinish = complete;
  digitTracks.set(slot, { animation, effects: animations });
}

// Integer runs use separate outgoing and incoming timelines. Coordinates are
// measured in tabular digit advances, including any unused alignment space.
const shiftProgress = [
  [0, 0], [50, .09], [100, .30], [150, .52], [200, .69], [250, .80],
  [300, .88], [350, .93], [400, .96], [500, .99], [600, 1]
];
const exitCurve = digitOut.slice(0, -1);

function rollInteger(element, previous, next, direction) {
  const capacity = Math.max(previous.length, next.length, element.dataset.widthSample?.length || 0);
  element.dataset.widthSample = '0'.repeat(capacity);
  element.style.setProperty('--digit-step', 100 / capacity + '%');
  element.classList.add('integer-run');
  const position = (text, index) => [index, capacity - text.length];
  const left = ([index, gap]) => `calc((${index} + ${gap} * var(--align-factor, 1)) * var(--digit-step))`;
  const active = digitTracks.get(element);
  if (active && active.animation.currentTime >= active.animation.effect.getComputedTiming().endTime) finishDigit(element);
  const moving = digitTracks.has(element);
  const before = moving ? Array.from(element.querySelectorAll('[data-index]'), face => {
    const style = getComputedStyle(face);
    const x = parseFloat(style.left) / parseFloat(style.width);
    return { digit: face.dataset.digit, index: Number(face.dataset.index),
      x: [x, 0], current: sampleDigit(face, direction) };
  }) : Array.from(previous, (digit, index) => ({ digit, index, x: position(previous, index) }));
  finishDigit(element);

  // Match the prefix first, then the non-overlapping suffix. For equal
  // lengths only identical digits at the same index can stay in place.
  const retained = new Map();
  const equal = previous.length === next.length;
  if (equal) {
    for (let i = 0; i < next.length; i++) if (previous[i] === next[i]) retained.set(i, i);
  } else {
    let i = 0;
    const limit = Math.min(previous.length, next.length);
    while (i < limit && previous[i] === next[i]) {
      retained.set(i, i);
      i++;
    }
    for (let j = 1; j <= limit - i && previous.at(-j) === next.at(-j); j++) {
      retained.set(next.length - j, previous.length - j);
    }
  }

  const plans = [];
  function delay(order, count) {
    if (count < 2) return 0;
    const span = equal ? (count === 2 ? 7 : 10) * 1000 / 60 : count === 2 ? 120 : 160;
    return order * span / (count - 1);
  }
  const align = { left: 0, center: .5, right: 1 }[getComputedStyle(element).textAlign] ?? 1;
  const coordinate = ([index, gap]) => index + gap * align;
  let order = 0;
  for (let i = 0; i < next.length; i++) {
    const digit = next[i], x = position(next, i);
    const keep = retained.has(i);
    // On reversal, reclaim the departing copy at this exact location.
    const match = before.findIndex(old => keep ? old.index === retained.get(i)
      : old.index === -1 && old.digit === digit && Math.abs(coordinate(old.x) - coordinate(x)) < .01);
    const old = match < 0 ? null : before.splice(match, 1)[0];
    const start = keep ? 0 : delay(order++, next.length - retained.size);
    const current = old?.current;
    const settled = keep && (!current || (current[2] === 1 && current[3] === 1 && current[1] === 0));
    plans.push({ digit, index: i, x, from: old?.x, curve: settled ? null : digitIn,
      current, start: moving ? 0 : start });
  }
  before.forEach(({ digit, x, current }, i) => {
    if (current?.[3] < .001) return;
    plans.push({ digit, index: -1, x, current, curve: equal ? digitOut : exitCurve, start: moving ? 0 : delay(i, before.length) });
  });

  const value = document.createElement('span');
  value.className = 'digit-value';
  value.textContent = next;
  element.replaceChildren(value);
  const shifts = (from, to) => from && (from[0] !== to[0] || from[1] !== to[1]);
  const end = Math.max(...plans.map(p =>
    p.start + (p.curve ? p.curve.at(-1)[0] : shifts(p.from, p.x) ? digitDuration : 0)));
  const animations = [];
  for (const { digit, index, x, from, curve, current, start } of plans) {
    const face = document.createElement('span');
    face.className = curve || shifts(from,x) ? 'digit-face' : 'glyph';
    face.dataset.digit = digit;
    face.dataset.index = index;
    face.setAttribute('aria-hidden', 'true');
    face.style.left = left(x);
    element.append(face);
    function animate(frames, duration) {
      animations.push(face.animate(frames, {
        delay: start, duration,
        endDelay: end - start - duration, fill: 'both'
      }));
    }
    if (curve) animate(digitFrames(curve, direction, current, true), curve.at(-1)[0]);
    if (shifts(from, x)) {
      animate(shiftProgress.map(([ms, p]) => ({
        offset: ms / digitDuration, left: left(from.map((v, k) => v + (x[k] - v) * p))
      })), digitDuration);
    }
  }
  if (animations.length) trackDigits(element, animations);
}

function rollNumber(element, next) {
  const previous = element.textContent;
  if (previous === next) return;
  const integers = /^\d+$/.test(previous) && /^\d+$/.test(next);
  if (reduce.checked || !element.getClientRects().length || (!integers && previous.length !== next.length)) {
    lastNumberChange.delete(element);
    finishDigit(element);
    for (const slot of element.children) finishDigit(slot);
    if (integers) rollInteger(element,next,next,1);
    else element.textContent = next;
    return;
  }
  const now = performance.now();
  const interval = now - (lastNumberChange.get(element) ?? -Infinity);
  lastNumberChange.set(element, now);
  const numeric = text => Number(text.replace(/[-:\s]/g, ''));
  const direction = numeric(next) > numeric(previous) ? 1 : -1;
  if (integers) rollInteger(element, previous, next, direction);
  else rollSlots(element, previous, next, direction);

  // Speed up the whole reading, including any digits still settling from the last change.
  if (interval >= 200) return;
  const rate = Math.min(5, 200 / interval);
  for (const slot of integers ? [element] : element.children) {
    for (const effect of digitTracks.get(slot)?.effects ?? []) {
      if (effect.playbackRate < rate) effect.playbackRate = rate;
    }
  }
}

function rollSlots(element, previous, next, direction) {
  if (!element.children.length) {
    // Keep the complete value in a single text node for assistive technology.
    const value = document.createElement('span');
    value.className = 'number-text';
    element.replaceChildren(value, ...Array.from(previous, character => {
      const slot = document.createElement('span');
      slot.className = 'digit-slot';
      slot.setAttribute('aria-hidden', 'true');
      slot.dataset.digit = character;
      return slot;
    }));
  }
  element.firstElementChild.textContent = next;
  const changed = [];
  for (let index = 0; index < next.length; index++) {
    if (previous[index] !== next[index]) changed.push(index);
  }
  // Use the same per-digit motion at every rank. Only the start times differ.
  const spreadFrames = changed.length <= 1 ? 0 : changed.length === 2 ? 7 : 10;
  const spread = spreadFrames * 1000 / 60;
  for (const [order, index] of changed.entries()) {
    const slot = element.children[index + 1];
    const delay = spread && !digitTracks.has(slot) ? spread * order / (changed.length - 1) : 0;
    const timing = { duration: digitDuration, delay, endDelay: spread - delay, fill: 'both' };
    rollDigit(slot, next[index], direction, timing);
  }
}

for (const element of document.querySelectorAll('.integer-run')) {
  rollInteger(element,element.textContent,element.textContent,1);
}
