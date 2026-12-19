// A picture, its caption and the related shopping link change together.
// Used on both the serving table and the product photo gallery.
(() => {
  const group = document.querySelector('[data-taste-scene], [data-gallery]');
  if (!group) return;
  const isTable = group.hasAttribute("data-taste-scene");
  const buttons = [...group.querySelectorAll(isTable ? "[data-dish]" : "[data-photo]")];
  const rows = buttons.map(b => isTable
    ? document.getElementById(b.getAttribute("aria-controls"))
    : group.querySelector('[data-view="' + b.dataset.photo + '"]'));
  const key = isTable ? "dish" : "photo";
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const status = document.querySelector("[data-status]");
  let active = buttons.findIndex(b=>b.getAttribute("aria-pressed")==="true");
  let request = 0;
  let running = [];
  function stop() {
    for (const animation of running) animation.cancel();
    running = [];
  }
  function animate(el,frames,time) {
    if (el?.animate) running.push(el.animate(frames, {duration: time, easing:"cubic-bezier(.2,.68,.28,1)"}));
  }
  async function select(index,restore = false) {
    const attempt = ++request;
    group.removeAttribute("aria-busy");
    if (active === index || !rows[index]) return;
    const view = rows[index];
    const image = view.querySelector("img");
    image.loading = "eager";
    group.setAttribute("aria-busy", "true");
    try {
      await image.decode();
    } catch {
      if (attempt === request) {
        group.removeAttribute("aria-busy");
        status.textContent = "The other photo could not load. Your selection is unchanged.";
      }
      return;
    }
    if (attempt !== request) return;
    group.removeAttribute("aria-busy");
    stop();
    const direction = index > active ? 1 : -1;
    active = index;
    buttons.forEach((button,i) => {
      button.setAttribute("aria-pressed",String(i === index));
      rows[i].hidden = i !== index;
    });
    if (restore) return;
    try { history.replaceState({...history.state,[key]:index},""); } catch {}
    if (isTable) {
      status.textContent = view.querySelector("h3").textContent + ". " + view.querySelector("p").textContent;
    } else {status.textContent = image.alt;}
    if (reduced.matches) return;
    animate(image, [{opacity:.56,transform:"scale(1.036) translateX(" + 1.2 * direction + "%)"},{opacity:1,transform:"none"}], 520);
    animate(view.querySelector(".tp-text"),[{opacity:.45,transform:"translateY(5px)"},{opacity:1,transform:"none"}],320);
  }
  buttons.forEach((button,i) => button.addEventListener("click",()=>select(i)));
  const initial = history.state?.[key];
  if (Number.isInteger(initial)) select(initial, true);
  reduced.addEventListener?.("change",stop);
  if (!isTable) {
    const photos = group.querySelector(".photos");
    let origin;
    photos.addEventListener("touchstart",event=>{
      const t = event.touches[0];
      origin = event.touches.length === 1 ? {x:t.clientX,y:t.clientY} : null;
    }, {passive:true});
    photos.addEventListener("touchend",event=>{
      if (!origin) return;
      const x = event.changedTouches[0].clientX - origin.x;
      const y = event.changedTouches[0].clientY - origin.y;
      origin = null;
      if (Math.abs(x)>48 && Math.abs(x)>Math.abs(y)*1.5) select(x < 0 ? 1 : 0);
    }, {passive:true});
  }
})();
