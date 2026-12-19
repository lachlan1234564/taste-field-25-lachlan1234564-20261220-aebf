// Only per-tab state. All names are scoped to this copy of the site.
(() => {
  const prefix = 'pilot-house:' + new URL('.', location.href).pathname;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  function read(name) {
    try {
      return JSON.parse(sessionStorage.getItem(prefix + name));
    } catch { return null; }
  }
  function write(name, value) {
    try {
      if (value === null) sessionStorage.removeItem(prefix + name);
      else sessionStorage.setItem(prefix + name, JSON.stringify(value));
      return true;
    } catch { return false; }
  }
  function remember(name, value) {
    try {
      history.replaceState({ ...history.state, [name]: value }, '');
    } catch { /* Some local file viewers disable the History API. */ }
  }
  async function ready(image) {
    if (image.decode) {
      try {
        await image.decode();
      } catch {
        // A source-set candidate can change while a picture is decoding.
        if (!image.complete || !image.naturalWidth) throw new Error('Image unavailable');
      }
    } else if (!image.complete) {
      await new Promise((resolve, reject) => {
        image.addEventListener('load', resolve, { once: true });
        image.addEventListener('error', reject, { once: true });
      });
    }
    if (!image.naturalWidth) throw new Error('Image unavailable');
  }
  window.Pilot = { read, write, remember, ready, reduced };
})();
