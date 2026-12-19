// Original inline signs, drawn on a common 24-unit grid.
const paths = {
  down: '<path d="M12 3.5v17m-7-7 7 7 7-7"/>',
  up: '<path d="M12 20.5v-17m-7 7 7-7 7 7"/>',
  next: '<path d="M3 12h18m-7.2-7.2L21 12l-7.2 7.2"/>',
  prev: '<path d="M21 12H3m7.2-7.2L3 12l7.2 7.2"/>',
  chevron: '<path d="m6 9 6 6 6-6"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 6.2v6l4.1 2.2"/>',
  calendar: '<rect width="18" height="16.8" x="3" y="4.7" rx="2.7"/><path d="M7.5 2.5v4M16.5 2.5v4M3 10h18"/>',
  pin: '<path d="M20 10c0 5.7-8 12-8 12S4 15.7 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.8"/>',
  close: '<path d="M5 5l14 14M5 19 19 5"/>',
  menu: '<path d="M2.7 8h18.6M2.7 16h18.6"/>',
  compare: '<rect width="7.5" height="17.5" x="2" y="3.25" rx="1.5"/><rect width="7.5" height="17.5" x="14.5" y="3.25" rx="1.5"/>',
  trail: '<path d="M7.5 18.2h9.2a3.3 3.3 0 0 0 0-6.6H7.2a3.1 3.1 0 0 1 0-6.2H16"/><circle cx="5.2" cy="18.2" r="2.4"/><circle cx="18.5" cy="5.4" r="2.4"/>',
  check: '<path d="M4.4 12.3 9.2 17l10.4-10.4"/>',
  plus: '<path d="M4.2 12h15.6M12 4.2v15.6"/>',
  minus: '<path d="M4.2 12h15.6"/>',
  group: '<circle cx="9" cy="7.5" r="3.5"/><path d="M2 20v-1a6 6 0 0 1 6-6h2a6 6 0 0 1 6 6v1M15 4a3.5 3.5 0 0 1 0 7m2 2.2a5.6 5.6 0 0 1 5 5.6V20"/>',
  info: '<circle cx="12" cy="12" r="9.5"/><path d="M12 10.5v6m0-10v.6"/>',
  map: '<path d="M2.5 5 9 2.8l6 2.3 6.5-2.3V19L15 21.2 9 19 2.5 21.2ZM9 3v16m6-13.8v16"/>',
  expand: '<path d="M14 3h7v7m0-7-7.5 7.5M10 21H3v-7m0 7 7.5-7.5"/>',
  magnify: '<circle cx="10.2" cy="10.2" r="7"/><path d="m16 16 5 5M7.5 10h5m-2.5-2.5v5"/>',
  hills: '<path d="m1.5 19 7-13 4.2 7.4 3.6-6.1L22.5 19zm7 0 4.2-5.6"/>',
  list: '<path d="M9 6h12M9 12h12M9 18h12M3 6h.8M3 12h.8M3 18h.8"/>',
  reset: '<path d="M3.8 10a8.3 8.3 0 1 1 1.5 7.2M3.2 4v6.7h6.7"/>',
}
export const icon = (name, cls='') => `<svg aria-hidden="true" class="icon ${cls}" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${paths[name]}</svg>`
export const sun = (cls='') => `<svg class="brand-sun ${cls}" aria-hidden="true" viewBox="0 0 54 43" width="54" height="43" fill="none">
  <path fill="var(--sun,currentColor)" d="M12.4 23.9a14.4 14.4 0 0 1 28.8-1.5c-4.2-.1-5.7 2.5-10.9 2.5-5.8 0-9.1-5.1-17.9-1Z"/>
  <g stroke="var(--sun,currentColor)" stroke-width="2.5" stroke-linecap="round">
    <path d="m3.4 22.7 4.4.2M5.3 13.6l4.3 1.9m2-9.1 3.2 3.7m6.5-7.5 1.1 4.6m10-4.7-1.3 4.7m10.7-.8-3.1 3.7m9.9 3.4-4.3 2m6.6 6.9-4.7.3"/>
  </g>
  <g stroke="currentColor" stroke-linecap="round" stroke-width="3.2">
    <path d="M2.5 29.7c7.9 3.5 11.4-4.9 20.3-1.5 5.7 2.3 7.4 3.3 14.1.3 7.6-3.4 10-1.1 14.6.3"/>
    <path d="M3.3 36.9c7.4 3.5 11.5-4.6 19.6-1.5 5.3 2 8.4 3.1 14.3.2 6.3-3.1 10-1.1 13.5.1"/>
  </g>
</svg>`
export const swoosh = `<svg class="swoosh" viewBox="0 0 280 24" fill="none" aria-hidden="true" preserveAspectRatio="none">
<path d="M1 14.5C24.3 7 53.1 6 85.2 8.4c67.8 5.3 113.5 13 185.4-5.2 8.1-2.1 10.6.7 5.5 3.2C222.1 29 158 24.2 82.3 16.7 54.8 14.2 29.1 13.6 6 17 2.4 17.5-1 16.3 1 14.5Z" fill="currentColor"/>
</svg>`

export const gulls = `<svg class="gulls" viewBox="0 0 132 84" fill="currentColor" aria-hidden="true"><path d="M5 52Q25 47 37 59Q44 44 68 40Q49 48 39 66Q21 54 5 52ZM54 22Q78 21 88 34Q96 19 125 19Q99 26 90 42Q75 28 54 22ZM81 67Q94 61 99 67Q104 58 118 56L99 72Z"/></svg>`
