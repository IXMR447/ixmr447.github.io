// Sample each row in its untransformed layout so scaling can't affect scroll progress.
{
  const rows = [...document.querySelectorAll('.space')];
  const header = document.querySelector('header');
  const stories = rows.map(row => row.querySelector('.story'));
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const ease = n => {
    const t = Math.min(1, Math.max(0, n));
    return t*t*(3-2*t);
  };

  function render() {
    pending = false;
    if (reduced.matches) return;
    const top = header.offsetHeight;
    const view = window.innerHeight - top;
    const center = top + view / 2;
    const bounds = rows.map(row => row.getBoundingClientRect());
    // Measure each element before its entrance transform so pausing near
    // the viewport edge never interrupts or restarts the transition.
    const text = stories.flatMap(story => {
      const origin = story.getBoundingClientRect().top;
      return [...story.children].map(el => {
        const y = origin + el.offsetTop;
        const inset = Math.min(el.offsetHeight * .35, 28);
        const visible = y + el.offsetHeight > top + inset && y < window.innerHeight - inset;
        return {el, visible: String(visible)};
      });
    });
    text.forEach(({el, visible}) => {
      if (el.dataset.visible !== visible) el.dataset.visible = visible;
    });
    bounds.forEach(({y, height}, index) => {
      const offset = y + height / 2 - center;
      const distance = Math.abs(offset);
      const reach = (view + height) / 2;
      const scale = 1 - .23 * ease((distance / reach - .075) / .86);
      rows[index].style.setProperty('--scale', scale.toFixed(4));
    });
  }

  let pending = false;
  function schedule() {
    if (pending) return;
    pending = true;
    requestAnimationFrame(render);
  }
  window.addEventListener('scroll', schedule, {passive:true});
  window.addEventListener('resize', schedule);
  window.addEventListener('pageshow', schedule);
  reduced.addEventListener('change', schedule);
  new ResizeObserver(schedule).observe(document.querySelector('#spaces'));
  render();
}
