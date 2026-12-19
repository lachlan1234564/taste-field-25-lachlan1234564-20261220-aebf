// Festival lettering. Each letter uses a 176-unit cap height, with 2 units of
// overshoot on round forms. The O and the eyelets in D and R share a profile.
const letters = {
  N: [99, 'M0 176V0H43L62 79L61 0H99V176H57L37 92L38 176Z'],
  E: [81, 'M0 0H81V35H45V67H78V101H45V141H81V176H0Z'],
  D: [99, 'M0 0H47Q99 0 99 45V130Q99 176 48 176H0ZM45 34V142H48Q54 142 54 133V43Q54 34 48 34Z'],
  L: [76, 'M0 0H45V141H76V176H0Z'],
  W: [145, 'M0 0H43L46 93L55 0H91L100 93L103 0H145L130 176H82L72 88L63 176H15Z'],
  O: [101, 'M50-2Q101-2 101 44V132Q101 178 50 178Q0 178 0 132V44Q0-2 50-2ZM50 31Q45 31 45 40V136Q45 145 50 145Q56 145 56 136V40Q56 31 50 31Z'],
  R: [100, 'M0 0H50Q99 0 99 41V62Q99 83 81 88Q99 93 99 117V160Q99 170 100 176H55Q53 172 53 162V115Q53 105 46 105H44V176H0ZM44 34V74H47Q54 74 54 65V43Q54 34 47 34Z'],
  K: [107, 'M0 0H44V66L60 0H105L80 79L107 176H60L44 102V176H0Z']
};
function wordmark() {
  let left = 0;
  const paths = [...'NEEDLEWORK'].map((letter,i)=>{
    const [w,d] = letters[letter];
    const path = '<path transform="translate('+left+',2)" d="'+d+'"/>';
    left += w + [6,5,6,6,5,4,3,6,6,0][i];
    return path;
  });
  return '<svg xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="none" viewBox="0 0 '+left+' 180" fill="currentColor" fill-rule="evenodd" aria-hidden="true" class="wordmark">'+paths.join('')+'</svg>';
}
export const masthead = wordmark();
export const mark = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 56" width="64" height="56" fill="none" stroke="currentColor" stroke-width="3" class="knot" aria-hidden="true"><g transform="translate(32 28) rotate(-24) scale(1 .77)">${Array.from({length:8},(_,i)=>`<ellipse rx="30" ry="8" transform="rotate(${22.5*i})"/>`).join('')}</g></svg>`;
const icons = {
  bookmark: '<path d="M6 4q0-1 1-1h10q1 0 1 1v17l-6-4.25L6 21Z"/>',
  arrow: '<path d="M3 12h18m-8-8 8 8-8 8"/>',
  down: '<path d="M12 3v18M4 13l8 8 8-8"/>',
  back: '<path d="M21 12H3m8-8-8 8 8 8"/>',
  up: '<path d="M12 21V3m-8 8 8-8 8 8"/>',
  diagonal: '<path d="M5 19 19 5M6 5h13v13"/>',
  close: '<path d="m5 5 14 14M5 19 19 5"/>',
  plus: '<path d="M3 12h18M12 3v18"/>',
  edit: '<path d="M14 6 18 2l4 4-4 4m-4-4L4 16l-1 5 5-1L18 10m-4-4 4 4"/>',
  menu: '<path d="M2 8h20M2 16h20"/>',
  check: '<path d="m3.5 12 5.5 5.5L21 5.5"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 6.5v6L16 15"/>',
  play: '<path fill="currentColor" stroke="none" d="M6 3 21 12 6 21Z"/>',
  pause: '<path fill="currentColor" stroke="none" d="M5 4H10V20H5ZM14 4H19V20H14Z"/>',
  next: '<path fill="currentColor" stroke="none" d="M4 4 17 12 4 20ZM17 4h3v16h-3z"/>',
  prev: '<path fill="currentColor" stroke="none" d="M20 4 7 12 20 20ZM7 4H4v16h3z"/>',
  sound: '<path d="M2 11v2m4-7v12m4-15v18m4-14v10m4-12v14m4-10v6"/>',
  clash: '<path d="M11 4 2 19q-.5 1 1 1h18q1.5 0 1-1L13 4q-1-1.7-2 0ZM12 9v5m0 2.7v.1"/>',
  point: '<circle cx="12" cy="10" r="2.8"/><path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1116 0Z"/>',
  reset: '<path d="M3 10a9 9 0 1 1 2 8M3 4v6h6"/>'
};
export const icon = name => `<svg class="icon icon-${name}" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[name]}</svg>`;
const recordTitle = masthead.replace('class="wordmark"', 'x="192" y="207" width="116" height="21" color="#171613"');
export const vinyl = `<svg class="record" aria-hidden="true" width="500" height="500" viewBox="0 0 500 500">
  <circle cx="250" cy="250" r="250" fill="#161512"/>
  <g stroke="#f7f3e7" opacity=".27" fill="none">
    ${Array.from({length:78},(_,i)=>`<circle cx="250" cy="250" r="${92+i*1.96}" stroke-width="${i%13===0?1.6:i%4===0?.54:.39}"/>`).join('')}
  </g>
  <circle cx="250" cy="250" r="81" fill="#fd4825"/>
  <circle cx="250" cy="250" r="75" stroke="#181715" stroke-width="1" fill="none"/>
  ${recordTitle}
  <path d="M189 250h43m36 0h43" stroke="#171613" stroke-width="1.6"/>
  <circle cx="250" cy="250" r="7" fill="#f7f3e7"/>
  <g transform="translate(225 265) scale(.78)">${mark}</g>
</svg>`;

// The thread meets the two ends of the line in the swallow print.
export const flight = `<div class="flight" aria-hidden="true">
  <svg viewBox="0 0 1600 500" preserveAspectRatio="none" fill="none" class="thread">
    <path d="M-14 365C75 483 164 368 301 394 M1299 444C1426 435 1484 333 1549 363C1636 404 1478 473 1456 416C1437 366 1569 359 1614 375" stroke="#ff211c" stroke-width="2.38"/>
  </svg>
  <img width="1774" height="887" src="assets/images/swallow.jpg" alt="" fetchpriority="high">
</div>`;
