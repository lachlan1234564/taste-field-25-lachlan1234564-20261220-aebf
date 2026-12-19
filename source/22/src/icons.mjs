// Original line work. Each decorative glyph is named by its enclosing control.
const paths = {
  calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7.5 3v4M16.5 3v4M3 10h18M7.5 14h1m3 0h1m3 0h1m-9 3.5h1m3 0h1"/>',
  menu: '<path d="M2 8h20M2 16h20"/>',
  close: '<path d="m5 5 14 14M5 19 19 5"/>',
  back: '<path d="M22 12H2m7-7-7 7 7 7"/>',
  forward: '<path d="M2 12h20m-7-7 7 7-7 7"/>',
  down: '<path d="M12 2v20m-7-7 7 7 7-7"/>',
  up: '<path d="M12 22V2m7 7-7-7-7 7"/>',
  next: '<path d="m9 5 7 7-7 7"/>',
  prev: '<path d="m15 5-7 7 7 7"/>',
  expand: '<path d="M3 9V3h6m6 0h6v6M3 15v6h6m6 0h6v-6"/>',
  grid: '<rect x="2" y="2" width="8" height="8"/><rect x="14" y="2" width="8" height="8"/><rect x="2" y="14" width="8" height="8"/><rect x="14" y="14" width="8" height="8"/>',
  arrow: '<path d="M5 19 19 5M6 5h13v13"/>',
  check: '<path d="m4 13 5 5L21 6"/>',
  person: '<circle cx="12" cy="7.5" r="4"/><path d="M4.5 21v-1a7.5 6.5 0 0 1 15 0v1"/>',
  cup: '<path d="M3 8h14v4a7 7 0 0 1-14 0zM17 8h2a3 3 0 0 1 0 6h-2.5M2 21h18M8 2v2m4-2v2"/>',
  key: '<circle cx="7.5" cy="8" r="5.5"/><path d="m11.5 12 9 9m-3-3 3-3m-6 0 2-2M6 6.5l.4.4"/>',
  edit: '<path d="m4 15 12-12 5 5-12 12-6 1zM13 6l5 5"/>',
  clipboard: '<rect x="7" y="7" width="13" height="14" rx="1.5"/><path d="M4 16H3V3h12v1"/>',
  select: '<path d="m6 9 6 6 6-6"/>',
  pin: '<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.75"/>'
}
export const icon = (name,cls = '') => {
  if(!paths[name]) throw new Error('Missing icon: '+ name)
  return `<svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" class="icon ${cls}">${paths[name]}</svg>`
}
export const logo = `<svg aria-hidden="true" class="mark" viewBox="0 0 64 48" fill="none" stroke="currentColor" stroke-width="2.75" stroke-linejoin="round" stroke-linecap="round">
  <path d="M4 28C13 28 13 23 22 23S31 28 40 28 50 23 60 23M4 36C13 36 13 31 22 31S31 36 40 36 50 31 60 31M4 44C13 44 13 39 22 39S31 44 40 44 50 39 60 39"/>
  <path d="m13 17 13-13 13 13M26 4h15l12 13H39M18 12v11m16-10v13m15-9v7m-24-3v-5h3v5"/>
</svg>`
