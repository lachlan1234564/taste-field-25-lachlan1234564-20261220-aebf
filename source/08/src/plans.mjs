// Original schematic drawings. Units are local drawing coordinates.
const times = (n, item) => Array.from({length:n}, (_,i)=>item(i)).join('');
const group = (x,y,content,rotate=0) => `<g transform="translate(${x} ${y}) rotate(${rotate})">${content}</g>`;
const line = d => `<path d="${d}"/>`;
const box = (x,y,w,h,css='') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" class="${css}"/>`;
const chair = `<path d="M-12 7v-14q0-4 4-4H8q4 0 4 4V7q-12 4-24 0Z M-14-12q14-6 28 0"/>`;
function readingDesk(x,y,width,count) {
  const gap=width/count;
  return `<g>${times(count,i=> {
    const pos=x+gap*(i+.5);
    return group(pos,y-11,chair) + group(pos,y+65,chair,180);
  })}${box(x,y,width,54,'timber')}${line(`M${x+4} ${y+4}h${width-8}m0 46h-${width-8}`)}</g>`;
}
function shelf(x,y,w,h,count) {
  return group(x,y,box(0,0,w,h,'timber')+times(count-1,i=>line(`M${(i+1)*w/count} 0v${h}`))
    + line(`M3 3h${w-6}M3 ${h-3}h${w-6}`));
}
function library() {
  const windows = times(3,i=>group(124+201*i,362,`
    <path class="floor" d="M0 0h110v28H0Z"/>
    <path d="M0 12h110M0 18h110M55 12v6M2-2h106M3 2v24m104 0V2"/>
    <path class="fine" d="M0 0v-10h110V0"/>`));
  const wall = `<path fill-rule="evenodd" class="masonry" d="M52 60H708V390H52Z M76 82H684V362H76Z"/>
    <path d="M52 22V60m656-38V60M52 422v-32m656 32v-32" class="fine"/>
    <path d="M177 82V60h79v22" class="opening"/>
    <path d="M180 60v22m73 0V60M177 57h79M52 37h656" class="hidden-edge"/>
    ${windows}`;
  const before = `<g class="before">
    <path d="M181 82v72M253 82a72 72 0 0 1-72 72"/>
    ${times(3,i=>group(142+144*i,159, shelf(0,0,162,16,5)+shelf(0,16,162,16,5),90))}
    ${readingDesk(501,240,130,2)}
  </g>`;
  const after = `<g class="after">
    ${shelf(77,83,99,26,3)}
    ${shelf(257,83,426,26,12)}
    ${box(172,60,5,50,'timber')}${box(256,60,5,50,'timber')}
    <path class="hidden-edge" d="M177 109h79"/>
    ${readingDesk(149,230,464,7)}
    ${group(136,257,chair,-90)}
    ${group(626,257,chair,90)}
    <path d="m320 239 16 4-5 22-16-4zM336 243l16-2-4 22-17 2M489 242l24-2 1 16-24 2z" class="fine"/>
  </g>`;
  return `${box(52,60,656,330,'floor')}${wall}${before}${after}`;
}
function court() {
  const wall = `<path class="masonry" d="M44 24H716V416H44Z M68 48V392H692V48Z" fill-rule="evenodd"/>
    <path class="opening" d="M494 48V24H602V48"/>
    <path class="opening" d="M505 392V416H590V392"/>
    ${times(4,i=>group(44,68+i*83,`${box(0,0,24,51,'floor')}${line('M10 0v51m5-51v51M0 25h24')}`))}
    ${times(3,i=>group(692,65+i*111,`${box(0,0,24,64,'floor')}${line('M10 0v64m5-64v64M0 32h24')}`))}
    ${times(3,i=>group(107+128*i,24,`${box(0,0,72,24,'floor')}${line('M0 10h72m0 5H0M36 0v24')}`))}
    ${times(3,i=>group(134+129*i,392,`${box(0,0,63,24,'floor')}${line('M0 10h63m0 5H0M32 0v24')}`))}`;
  const car = `<g class="vehicle"><rect x="0" y="0" width="51" height="118" rx="11"/>
    <path d="M6 21Q25 16 45 21L42 37Q26 34 9 37ZM6 97Q25 102 45 97L42 84Q26 87 9 84ZM5 31l4 9v41l-4 7ZM46 31l-4 9v41l4 7ZM5 59h4m33 0h4"/></g>`;
  const before = `<g class="before">
      ${box(172,175,75,78,'planting')}
      ${times(4,i=>group(325+i*81,119,car+line('M-15-11v150')))}
      ${line('M635 108v150M310 258h325')}
    </g>`;
  const after = `<g class="after">
    <path class="planting" d="M69 49h380v35h-53v178h-64v50H134v80H69Z"/>
    <path class="planting" d="M637 97h54v294h-54z"/>
    <path fill="url(#dots)" stroke="none" d="M69 49h380v35h-53v178h-64v50H134v80H69Z M637 97h54v294h-54z"/>
    ${box(318,157,25,139,'timber')}
    <path d="M322 158v137m8-137v137m9-137v137M318 171h25M318 279h25"/>
    <path class="hidden-edge" d="M548 7v421"/>
    <path d="M555 20l-7 11-7-11m14 390-7 11-7-11"/>
  </g>`;
  const tree = group(210,213,`<circle r="112" class="canopy"/>
    <circle r="16" class="trunk"/>
    <path class="leaf" d="${times(60,i=>{
      const a=i/60*Math.PI*2, r=102+Math.cos(a*7)*7+Math.cos(a*13)*4;
      return `${i===0?'M':'L'}${Math.floor(Math.cos(a)*r)} ${Math.floor(Math.sin(a)*r)}`;
    })}Z"/>${times(13,i=>group(0,0,`<path class="leaf" d="M0-17 6-56 0-89 M6-56 21-72"/>`,i*360/13))}`);
  return `<defs>
    <pattern id="paving" width="48" height="48" patternUnits="userSpaceOnUse">
      <path class="paver" d="M0 0h48M0 24h48M12 0v24M36 24v24"/>
    </pattern>
    <pattern id="dots" width="17" height="17" patternUnits="userSpaceOnUse">
      <circle r="1.3" cx="5" cy="5" fill="#8c9274"/><circle r=".9" cx="13" cy="11" fill="#8c9274"/>
    </pattern>
  </defs>
    ${box(67,45,626,350,'floor')}
    <rect x="67" y="45" width="626" height="350" fill="url(#paving)"/>
    ${wall}${before}${after}${tree}`;
}
function house() {
  const chairSide = `<path d="M0 0v-51h3l1 24h24v27m-24 0v-23h21V0"/>`;
  const glass = `<path class="timber" d="M0 172h12v177H0z"/>
    <path class="glass" d="M2 181h8v159H2z"/><path d="M6 181v159"/>`;
  const drawing = `<path class="floor" d="M97 168 343 79 586 168V350H97Z"/>
    <path class="light" d="M586 172 662 41H726L596 349H477Z"/>
    <path class="solar" d="M586 172 662 41m-198 327 122-196M607 224l97-170M558 311l48-86"/>
    <g class="fine">
      ${times(9,i=>line(`M${129+i*44} ${Math.round(99+Math.abs((129+i*44)-342)*.343)} V348`))}
      ${times(5,i=>line(`M${154+i*44} ${Math.round(170-i*8)} V348`))}
    </g>
    <path class="masonry" d="M98 162H117V350H98ZM98 350H586V368H98Z"/>
    <path class="masonry" d="M89 156 342 66 594 156V176L342 86 89 176Z"/>
    <path d="M86 151 342 61 595 151M112 183 342 101 479 148M116 348H586 M120 369v25h19v-25m395 0v24h19v-24"/>
    <path d="M16 327 98 346M98 368 582 390 748 433M18 336l79 20" class="ground"/>
    <path fill="url(#soil)" stroke="none" d="M16 334 98 359 98 369 582 391 748 433H16Z"/>
    ${box(244,301,114,5,'timber')}
    <path d="M248 306v43h5v-43m94 0v43h5v-43"/>
    ${group(218,349,chairSide)}
    <g transform="translate(383 349) scale(-1 1)">${chairSide}</g>
    <path class="fine" d="M301 114v112"/><circle cx="301" cy="242" r="16" class="floor"/>
    <g class="before">${group(573,0,glass)}<path d="M486 167H575V178H486Z" class="timber"/></g>
    <g class="after">
      <path class="floor" d="M459 146 586 174H459Z"/>
      <path class="timber" d="M450 160H585V174H450Z"/>
      ${group(453,0,glass)}
      ${group(491,349,chairSide)}
      <path d="M465 347H585M465 188V207M585 188V207M458 198H592m-132 6 10-12m110 12 10-12"/>
      <text class="dimension" x="525" y="230" text-anchor="middle">2,00 m</text>
    </g>`;
  return `<defs>
    <pattern id="soil" width="16" height="16" patternUnits="userSpaceOnUse">
      <path class="paver" d="M1 4l2-1M11 14l3-2M10 5h2M2 10l4 3"/>
    </pattern>
  </defs>${drawing}`;
}
export function planMarkup(p) {
  const [initial, built] = p.options;
  return `<section class="comparison inner plan-${p.plan}" id="plan" tabindex="-1" aria-labelledby="idea">
      <div class="idea">
        <h2 class="ts-title" id="idea">${p.concept}</h2>
        <p>${p.decision}</p>
      </div>
      <div class="comparison-tool">
        <fieldset class="plan-picker">
          <legend class="sr-only">Planstand vergleichen</legend>
          <input type="radio" class="sr-only" name="planstand" id="zuvor" value="vorher" aria-controls="zeichnung">
          <label for="zuvor">${initial[0]}</label>
          <input type="radio" class="sr-only" name="planstand" id="danach" value="nachher" checked aria-controls="zeichnung">
          <label for="danach">${built[0]}</label>
        </fieldset>
        <figure class="plan-figure" id="zeichnung">
          <div class="drawing">
            <svg viewBox="0 0 760 450" role="img" aria-label="${p.drawing}" aria-describedby="plan-copy" class="cad" width="760" height="450" xmlns="http://www.w3.org/2000/svg">
              ${({library,court,house})[p.plan]()}
            </svg>
          </div>
          <figcaption>${p.drawing}, schematisch</figcaption>
        </figure>
        <div class="change-description" id="plan-copy" aria-live="polite" aria-atomic="true">
          <p class="before">${initial[1]}</p>
          <p class="after">${built[1]}</p>
        </div>
      </div>
    </section>`;
}
