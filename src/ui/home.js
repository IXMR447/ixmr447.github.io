import './tide.js';

const sections = document.querySelectorAll('.space');
const header = document.querySelector('header');

// Separate entry and exit thresholds avoid flicker at the viewport edge.
const reveal = new IntersectionObserver(entries => {
  for (const {target, isIntersecting, intersectionRatio} of entries) {
    if (!isIntersecting) target.dataset.visible = 'false';
    else if (intersectionRatio >= .45) target.dataset.visible = 'true';
  }
}, {threshold: [0, .45], rootMargin: '-60px 0px 0px'});

document.querySelectorAll('.story > *').forEach(element => {
  element.dataset.visible = 'false';
  reveal.observe(element);
});

// Browsers without view timelines still scale each cover around the viewport center.
if (!CSS.supports('animation-timeline: view()')) {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let pending = false;
  function update() {
    pending = false;
    const top = header.offsetHeight;
    const view = innerHeight - top;
    const bounds = Array.from(sections, row => row.getBoundingClientRect());
    bounds.forEach(({y, height}, i) => {
      if (y + height < top || y > innerHeight) return;
      const distance = Math.abs(2 * (y - top) + height - view) / (view + height);
      const t = Math.min(1, Math.max(0, (distance - .08) / .92));
      sections[i].style.setProperty('--scale', 1 - .23*t*t*(3 - 2*t));
    });
  }
  function schedule() {
    if (pending || reduced.matches) return;
    pending = true;
    requestAnimationFrame(update);
  }
  window.addEventListener('scroll', schedule, {passive:true});
  window.addEventListener('resize', schedule);
  reduced.addEventListener('change', schedule);
  schedule();
}
