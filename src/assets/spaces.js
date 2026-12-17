// Sample each row in its untransformed layout so scaling can't affect scroll progress.
{
  const rows = [...document.querySelectorAll('.space')];
  const header = document.querySelector('header');
  const stacked = matchMedia('(max-width: 680px)');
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
    const compact = stacked.matches;
    const bounds = rows.map(row => ({
      row, rect: row.getBoundingClientRect(),
      textHeight: compact ? row.querySelector('.story').offsetHeight : row.offsetHeight,
    }));
    bounds.forEach(({row, rect: {y, height}, textHeight}) => {
      const offset = y + height / 2 - center;
      const distance = Math.abs(offset);
      const reach = (view + height) / 2;
      const scale = 1 - .23 * ease((distance / reach - .075) / .86);
      // On phones the text sits above the artwork, so fade with the text itself.
      const textOffset = y + textHeight / 2 - center;
      const reveal = 1 - ease((Math.abs(textOffset) / view - (compact ? .34 : .25)) / (compact ? .22 : .34));
      row.style.setProperty('--scale', scale.toFixed(4));
      row.style.setProperty('--reveal', reveal.toFixed(4));
      row.style.setProperty('--shift', (Math.sign(textOffset)*(1-reveal)*36).toFixed(2) + 'px');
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
