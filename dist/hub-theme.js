(() => {
  const button = document.querySelector('[data-hub-theme]');
  function apply(dark) {
    document.body.classList.toggle('dark', dark);
    button?.setAttribute('aria-pressed', String(dark));
  }

  try { apply(localStorage.getItem('gt-theme') === 'dark'); } catch {}
  button?.addEventListener('click', () => {
    const dark = !document.body.classList.contains('dark');
    apply(dark);
    try { localStorage.setItem('gt-theme', dark ? 'dark' : 'light'); } catch {}
  });
})();
