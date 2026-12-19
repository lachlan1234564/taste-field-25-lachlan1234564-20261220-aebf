// Contour technical plates. Dimensions use the same pivot centres as studio.py.
const pivot = (x,y,r) => `<g transform="translate(${x} ${y})">
  <circle r="${r}" class="metal"/><circle r="${r*.61}" class="paper"/>
  <path d="M-2.9-1.7 0-3.4 2.9-1.7V1.7L0 3.4-2.9 1.7Z" fill="none" stroke-width="1.25"/>
</g>`;

export function armDrawing() {
  return `<svg class="drawing arm-drawing" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 590 540" role="img" aria-label="The upper arm is measured from the joint at the elbow to the pivot above the shade.">
  <g class="arm-construction" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
    <g transform="translate(337 452)">
      <g class="draw-base">
        <path d="M-270 39H202" class="extension"/>
        <path class="paper" d="M-60 37v-9a3 3 0 0 1 3-3H57a3 3 0 0 1 3 3v9ZM-54 37H54M-9 12H9v13H-9Z"/>
        <path d="M-10.5 18h21M-60 36H60M-56 39H56"/>
      </g>
      <g class="draw-clamp">
        <path class="extension" d="M-270 37H19V57H-270"/>
        <path d="M-9 12H9V27H-9ZM-10.5 20h21m-21 3h21"/>
        <path class="metal" d="M-20 27H23Q26 27 26 30V81Q26 84 23 84H-17V77H19V36H-20Z"/>
        <path class="paper" d="M-14 58H14V62H-14ZM-4 62H4V77H-4ZM-4 84H4V111H-4ZM-14 111H14v9H-14Z"/>
        <path stroke-width="1.2" d="M-4 68l8-3m-8 8 8-3m-8 21 8-3m-8 8 8-3m-8 8 8-3m-8 8 8-3"/>
      </g>
      <g transform="rotate(-59)">
        <rect x="0" y="-11" width="217" height="7" class="paper"/>
        <rect x="0" y="4" width="217" height="7" class="paper"/>
        <path d="M17-11V-4M17 4v7M200-11V-4M200 4v7M43 0H174M44-4v8m128-8v8"/>
        <path stroke-width="1.05" d="M47 3 ${Array(13).fill('l1-6 2 6').join(' ')}"/>
      </g>
    </g>
    ${pivot(337,452,14)}
    <g transform="translate(449 266) rotate(21.5)">
      <rect class="paper" x="-233" y="-6" width="233" height="12"/>
      <path d="M-18-6v12m-199-12v12"/>
      <g class="arm-extension">
        <rect class="paper" x="-333" y="-6" width="113" height="12" stroke="none"/>
        <path d="M-226-6H-333m0 12h113m-96-12v12"/>
      </g>
      <path d="M-35-6C-31-32 4-49 21-22Q32-4 20 17" stroke-width="3"/>
      <g class="arm-head">
        <g transform="translate(-233 0) rotate(6)">
          <rect class="metal" x="-10" y="-17" width="20" height="49" rx="3"/>
          <path d="M-7-17v-4H7v4M-10 19H10M-10 16H10"/>
          <path d="M-22 28H22Q31 28 36 39L68 98H-68L-36 39Q-31 28-22 28ZM-67 95H67" class="metal"/>
          <path d="M-60 101H60" stroke-width="1.4"/>
        </g>
        ${pivot(-233,0,12)}
        <path class="dimension" d="M-233-23V-64m0 10 8-4m-8 4 8 4"/>
      </g>
      <g class="dimension">
        <path d="M0-35V-64m0 10-8-4m8 4-8 4M-233-54H0"/>
        <path class="arm-extension" d="M-333-54h100"/>
      </g>
      <g class="measure-text">
        <rect x="-164" y="-72" width="96" height="34" class="paper" stroke="none"/>
        <text x="-116" y="-48" text-anchor="middle" data-arm-measure>35 cm</text>
      </g>
    </g>
    ${pivot(449,266,14)}
  </g>
</svg>`;
}

export function mountDrawing() {
  return `<svg class="drawing clamp-drawing" viewBox="0 0 560 422" role="img" aria-label="Measure vertically through the desk and horizontally from the edge to the first obstruction underneath.">
  <defs>
    <pattern id="hatch" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(33)">
      <path d="M1 0V8" stroke="currentColor" stroke-width="1" opacity=".24"/>
    </pattern>
  </defs>
  <g stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round">
    <path d="M59 134H381V211H194v56H59V211Z" stroke="none" fill="url(#hatch)"/>
    <path d="M59 134H381V211H59m135 0v56H59"/>
    <path class="metal" d="M206 104h195q10 0 10 10v172q0 8-8 8H226v-27h155V130H206Z"/>
    <path d="M210 132h168m-142 135h133m-86-163V66h44v38m-49-11h54M278 88h54"/>
    <path class="metal" d="M262 213h86v11q0 5-5 5h-76q-5 0-5-5Zm33 16h20v38h-20Zm0 65h20v45h-20Zm-35 45h90v20q0 6-6 6h-78q-6 0-6-6Z"/>
    <path stroke-width="1.2" d="M295 238l20-5m-20 12 20-5m-20 12 20-5m-20 12 20-5m-20 52 20-5m-20 12 20-5m-20 12 20-5m-20 12 20-5m-20 12 20-5"/>
    ${pivot(305,50,34)}
    <g class="dimension">
      <path d="M422 134H509m-87 77H509m-18-77v77m-6-11 6 11 6-11m-12-55 6-11 6 11"/>
      <path d="M194 279v54M381 305v28m-187-11H381m-177-6-10 6 10 6m167-12 10 6-10 6"/>
    </g>
    <g class="drawing-keys">
      <circle cx="491" cy="172.5" r="17"/><text x="491" y="179.5">A</text>
      <circle cx="287.5" cy="385" r="17"/><text x="287.5" y="392">B</text>
    </g>
  </g>
</svg>`;
}

export function baseDrawing() {
  return `<svg class="drawing base-drawing" viewBox="0 0 560 405" role="img" aria-label="Top view of the 18 centimeter round desk base.">
  <g stroke="currentColor" stroke-width="2" fill="none" stroke-linejoin="round" stroke-linecap="round">
    <path d="M389 98q38-40 117-30" stroke-width="5"/>
    <circle cx="280" cy="176" r="132" class="metal"/>
    <circle cx="280" cy="176" r="126" stroke-width="1.2"/>
    <circle cx="280" cy="176" r="25" class="paper"/>
    <circle cx="280" cy="176" r="21" class="paper"/>
    <path d="M268 184v-57h8v57m8 0v-57h8v57M268 148h24m-24 4h24"/>
    <rect x="265" y="162" width="30" height="28" rx="3" class="paper"/>
    <path d="M280 162v28m-15-25h-4v22h4m30-22h4v22h-4"/>
    <path class="dimension" d="M148 197v169m264-169v169m-264-11h264m-253-6-11 6 11 6m242-12 11 6-11 6"/>
    <rect x="219" y="331" width="122" height="52" stroke="none" class="paper"/>
    <text x="280" y="363" text-anchor="middle">18 cm</text>
  </g>
</svg>`;
}

