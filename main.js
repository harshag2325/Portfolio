if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const observer = new IntersectionObserver(entries => {
    entries.filter(entry => entry.isIntersecting).forEach(({target}, index) => {
      target.style.animationDelay = Math.min(index, 2) * 90 + 'ms';
      target.classList.replace('pending', 'show');
      observer.unobserve(target);
    });
  });
  document.querySelectorAll('.reveal').forEach(item => {
    item.classList.add('pending');
    observer.observe(item);
  });
}

const form = document.querySelector('#contactForm');
if (form) {
  const button = form.querySelector('button');
  const status = form.querySelector('[role=status]');
  button.disabled = false;
  form.addEventListener('submit', async event => {
    event.preventDefault();
    button.disabled = true;
    status.textContent = 'Sending…';
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 20000);
    try {
      // The original Apps Script endpoint returns an opaque response.
      await fetch('https://script.google.com/macros/s/AKfycbxjuCsBEIikFwye79J6Yfaf6uO9v09W6JL5SYa99uGbMvjlrnK_yLs2DzSXQGu_pjuDBQ/exec', {
        method: 'POST', mode: 'no-cors', signal: controller.signal,
        body: new URLSearchParams(new FormData(form))
      });
      location.href = 'success.html';
    } catch {
      status.textContent = 'Could not confirm submission. Try again or use the email link below.';
    } finally {
      clearTimeout(timer);
      button.disabled = false;
    }
  });
  window.addEventListener('pageshow', () => { status.textContent = ''; });
}

// Hover gives a temporary preview. Native details controls handle taps and keys.
for (const card of document.querySelectorAll('.profile')) {
  const panel = card.querySelector('details');
  const summary = panel.querySelector('summary');
  let temporary = false;
  let timer;

  function closePanel() {
    clearTimeout(timer);
    temporary = false;
    panel.open = false;
  }

  card.addEventListener('pointerenter', event => {
    if (event.pointerType !== 'mouse' || panel.open || !matchMedia('(hover: hover)').matches) return;
    timer = setTimeout(() => {
      if (panel.open || !card.matches(':hover')) return;
      temporary = true;
      panel.open = true;
    }, 180);
  });

  card.addEventListener('pointerleave', () => {
    clearTimeout(timer);
    if (temporary && !panel.querySelector('.preview:focus-within')) closePanel();
  });

  summary.addEventListener('click', event => {
    clearTimeout(timer);
    // A mouse click on the temporary preview keeps it open.
    if (temporary && event.detail > 0) event.preventDefault();
    temporary = false;
  });

  panel.addEventListener('focusout', event => {
    if (temporary && !card.matches(':hover') && !panel.contains(event.relatedTarget)) closePanel();
  });

  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return;
    if (panel.matches(':focus-within')) summary.focus();
    closePanel();
  });
}
