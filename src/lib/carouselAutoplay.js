/**
 * @param {import('swiper').default} swiper
 * @param {HTMLElement} element
 */
export function configureCarouselAutoplay(swiper, element) {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let hovered = element.matches(':hover');
  let focused = element.contains(document.activeElement);

  const update = () => {
    swiper.params.speed = reducedMotion.matches ? 0 : 600;
    if (reducedMotion.matches || hovered || focused) {
      if (swiper.autoplay.running) swiper.autoplay.stop();
    } else if (!swiper.autoplay.running) {
      swiper.autoplay.start();
    }
  };

  element.addEventListener('mouseenter', () => { hovered = true; update(); });
  element.addEventListener('mouseleave', () => { hovered = false; update(); });
  element.addEventListener('focusin', () => { focused = true; update(); });
  element.addEventListener('focusout', (event) => {
    focused = event.relatedTarget instanceof Node && element.contains(event.relatedTarget);
    update();
  });
  reducedMotion.addEventListener('change', update);
  update();
}
