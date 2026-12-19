// All icons drawn on a 24-unit grid for this project.
const strokes = {
  play: '<path d="M6.8 4.6a1 1 0 0 1 1.5-.87l12.1 7.4a1 1 0 0 1 0 1.74l-12.1 7.4a1 1 0 0 1-1.5-.87z" fill="currentColor" stroke-width="1.3"/>',
  terminal: '<path d="m4 5 7 7-7 7M13 19h7" stroke-width="2.3"/>',
  book: '<path d="M12 6C9 3.8 5.8 3.5 2 4.4v14.4c3.8-1 7-.7 10 1.3 3-2 6.2-2.3 10-1.3V4.4C18.2 3.5 15 3.8 12 6Zm0 0v14"/>',
  calculator: '<rect x="4.3" y="2.3" width="15.4" height="19.4" rx="2.5"/><path d="M8 7h8M8.5 11.2h.1m3.4 0h.1m3.4 0h.1m-7.1 3.2h.1m3.4 0h.1m3.4 0h.1m-7.1 3.2h.1m3.4 0h.1m3.4 0h.1" stroke-width="2.1"/>',
  down: '<path d="m6 9 6 6 6-6"/>',
  left: '<path d="m14.5 6-6 6 6 6"/>',
  right: '<path d="m9 6 6 6-6 6"/>',
  link: '<path d="m9 15 6-6M8 11l-2.8 2.8a4.2 4.2 0 1 0 6 6L14 17M10 7l2.8-2.8a4.2 4.2 0 1 1 6 6L16 13"/>',
  globe: '<circle cx="12" cy="12" r="9.5"/><ellipse cx="12" cy="12" rx="4.1" ry="9.5"/><path d="M2.5 12h19"/>',
  code: '<path d="m7 7-5 5 5 5m10-10 5 5-5 5m-3.5-13-3 16"/>',
  json: '<path d="M8.8 3.2c-3.5 0-3.5 1.6-3.5 3.6v1.7c0 2.5-.6 3.5-3.1 3.5 2.5 0 3.1 1 3.1 3.5v1.7c0 2 0 3.6 3.5 3.6m6.4-17.6c3.5 0 3.5 1.6 3.5 3.6v1.7c0 2.5.6 3.5 3.1 3.5-2.5 0-3.1 1-3.1 3.5v1.7c0 2 0 3.6-3.5 3.6" stroke-width="2"/>',
  markdown: '<rect x="1.2" y="5" width="21.6" height="14.1" rx="2.2"/><path d="M5 15.1v-6l3.1 3.8 3.1-3.8v6m5.6-6v5.8m-2.2-2.1 2.2 2.3 2.2-2.3" stroke-width="1.75"/>',
  copy: '<rect x="8.1" y="8.2" width="12.6" height="12.7" rx="2.3"/><path d="M15.9 5.5v-.3A2.2 2.2 0 0 0 13.7 3H5.4a2.2 2.2 0 0 0-2.2 2.2v8.4a2.2 2.2 0 0 0 2.2 2.2h.3"/>',
  tick: '<path d="m4.5 12.2 5.2 5.1L20 6.9" stroke-width="2.2"/>',
  doc: '<path d="M14 2.5H6.5a2 2 0 0 0-2 2v15a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2V8zm-.5.2V8h5.8M8.5 12h7m-7 4h5"/>',
  reset: '<path d="M3.5 3.7v5.8h5.7M4 9.1a8.4 8.4 0 1 1 .6 7.3"/>',
  close: '<path d="M5.5 5.5 18.5 18.5M18.5 5.5l-13 13"/>',
  inspect: '<circle cx="10.6" cy="10.6" r="7.2"/><path d="m16 16 5 5"/>',
  eye: '<path d="M2 12Q12-4 22 12 12 28 2 12Z"/><circle cx="12" cy="12" r="3"/>',
  info: '<circle cx="12" cy="12" r="9.3"/><path d="M12 11v5m0-9v.2" stroke-width="2.1"/>',
  download: '<path d="M12 3v12m-5-5 5 5 5-5M4 16v3a1.7 1.7 0 0 0 1.7 1.7h12.6A1.7 1.7 0 0 0 20 19v-3"/>',
  swap: '<path d="M3 7h17l-4-4m5 14H4l4 4"/>',
  plus: '<path d="M4.5 12h15M12 4.5v15"/>',
  minus: '<path d="M4.5 12h15"/>'
}
export const icon = name => {
  if (!strokes[name]) throw Error(name)
  return '<svg aria-hidden="true" class="icon icon-'+name+'" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8">'+strokes[name]+'</svg>'
}
