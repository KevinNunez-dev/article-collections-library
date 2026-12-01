import test from 'node:test';
import assert from 'node:assert/strict';
import { configureCarouselAutoplay } from '../src/lib/carouselAutoplay.js';

test('pauses for hover, focus and reduced motion, and resumes only when all clear', (t) => {
  const original = { window: globalThis.window, document: globalThis.document, Node: globalThis.Node };
  t.after(() => {
    for (const [key, value] of Object.entries(original)) {
      if (value === undefined) delete globalThis[key];
      else globalThis[key] = value;
    }
  });

  globalThis.Node = class {};
  const child = new Node();
  const motion = new EventTarget();
  motion.matches = false;
  globalThis.window = { matchMedia: () => motion };
  globalThis.document = { activeElement: null };
  const element = new EventTarget();
  element.matches = () => false;
  element.contains = (node) => node === child;
  const swiper = {
    params: { speed: 600 },
    autoplay: {
      running: true,
      start() { this.running = true; },
      stop() { this.running = false; },
    },
  };
  configureCarouselAutoplay(swiper, element);
  element.dispatchEvent(new Event('mouseenter'));
  assert.equal(swiper.autoplay.running, false);
  element.dispatchEvent(new Event('focusin'));
  element.dispatchEvent(new Event('mouseleave'));
  assert.equal(swiper.autoplay.running, false);
  const within = new Event('focusout');
  Object.defineProperty(within, 'relatedTarget', { value: child });
  element.dispatchEvent(within);
  assert.equal(swiper.autoplay.running, false);
  element.dispatchEvent(new Event('focusout'));
  assert.equal(swiper.autoplay.running, true);

  motion.matches = true;
  motion.dispatchEvent(new Event('change'));
  assert.equal(swiper.autoplay.running, false);
  assert.equal(swiper.params.speed, 0);
  element.dispatchEvent(new Event('mouseenter'));
  motion.matches = false;
  motion.dispatchEvent(new Event('change'));
  assert.equal(swiper.autoplay.running, false);
  assert.equal(swiper.params.speed, 600);
  element.dispatchEvent(new Event('mouseleave'));
  assert.equal(swiper.autoplay.running, true);
});
