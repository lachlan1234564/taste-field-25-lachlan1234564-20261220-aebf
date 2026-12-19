// This is a schematic illustration of the stops, never a navigational trace.
const shore = 'M610 -20 595 9 608 22 594 40 599 59 588 64 578 57 565 66 568 86 578 95 576 110 559 110 555 122 561 130 546 139 554 152 536 162 539 172 553 175 571 185 571 195 549 213 535 215 C520 176 477 186 477 221 Q475 247 503 256L523 250 536 265 529 284 549 295 545 314 564 329 561 343 575 353 567 370 581 393 567 404 546 402 544 417 532 408 515 410 502 402 499 385 471 388 460 373 439 381 420 374 403 377 384 364 372 371 364 360 356 370 347 353 331 352 324 338 312 348 304 344 285 358 277 350 265 361 Q265 322 243 303 Q207 276 165 320L144 353 124 349 113 365 87 364 84 377 62 375 53 361 37 366 29 357 11 369 -20 369'
const land = shore + ' L-20 -20Z'
const lakes = 'M183 60C144 103 224 112 167 165Q147 180 158 195C171 213 102 200 103 224C104 240 192 255 201 281L210 290C210 266 165 240 117 227C135 216 154 229 183 210C214 203 178 168 218 155C241 149 246 150 254 156C281 177 311 153 335 130L326 123C316 136 299 145 284 147C269 146 242 123 252 98L273 57 264 49 239 83C219 109 254 151 216 142C200 139 210 122 207 109L194 88Z'
const shared = 'M552 76Q540 82 544 110L522 135 516 169Q478 167 465 192Q445 221 464 249L502 293 516 325 543 350 544 381'
const loop = 'M544 381 480 363 455 352 431 360 400 341 374 341 345 325 306 317 280 325Q256 282 220 279L179 259 137 249Q84 229 103 202L149 184 180 168 184 132Q208 157 243 130L257 140 285 115 318 130 337 111 395 115 436 96 478 97 501 88 552 76'
const woods = [[415,49,1.1],[393,53,.7],[435,55,.8],[66,140,1.3],[88,138,1],[46,158,.9],[52,112,.8],[132,83,.9],[114,91,.7],[313,210,.87],[292,218,1.15],[276,212,.65],[74,289,.75],[51,278,1.15],[105,313,.8],[357,154,1.15],[372,152,.73],[330,71,.75],[308,72,.92],[420,290,1.05],[435,287,.66],[442,302,.87],[457,263,.78]]
const point = (x, y, label, dx, dy, anchor='start', onlyLoop=false) =>
  `<g ${onlyLoop ? 'class="map-extra"' : ''} transform="translate(${x} ${y})"><circle r="8.5" fill="#fef9df" stroke="#143c38" stroke-width="4"/><text x="${dx}" y="${dy}" text-anchor="${anchor}">${label}</text></g>`
const wave = (x,y) => `<path d="M${x} ${y}q8-9 16 0t16 0t16 0" fill="none" stroke="#7caea8" stroke-linecap="round" stroke-width="2.2"/>`
export function mapArt() {
  return `<svg class="map-art" viewBox="0 0 740 510" role="img" aria-label="Sketch of the route from Stackpole Quay via Barafundle Bay to Stackpole Head, with an inland loop past the ponds on the longer walk" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <pattern id="pasture" width="30" height="33" patternUnits="userSpaceOnUse">
        <path d="M0 33 30 0M-15 16.5 15-16.5M15 49.5 45 16.5" stroke="#c8c694" stroke-width="1.4" opacity=".55" fill="none"/>
      </pattern>
      <pattern id="sea" width="185" height="130" patternUnits="userSpaceOnUse">${wave(7,14)}${wave(93,93)}</pattern>
      <g id="copse" stroke-linecap="round" stroke-linejoin="round" stroke="#547965" stroke-width="2" fill="#91af76">
        <path d="M0 3V-6m0 0c-24-3-5-38 2-29C11-25 16-8 0-6Z"/><path d="M0-6v-16m0 12-4-6m4-1 3-4"/>
      </g>
      <clipPath id="land"><path d="${land}"/></clipPath>
    </defs>
    <rect width="740" height="510" fill="#badcd8"/>
    <rect width="740" height="510" fill="url(#sea)" opacity=".68"/>
    <path d="${shore}" fill="none" stroke="#d2e8df" stroke-width="29" stroke-linejoin="round"/>
    <path d="${land}" fill="#ece9c6" stroke="#8eab92" stroke-width="2"/>
    <g clip-path="url(#land)">
      <path fill="#c4d29c" d="M-12 64 99 57 155 128 80 179-10 165ZM155 106 115-10H214L187 33ZM227 38 326 87 406 39 390-20 270-16ZM402 44 410-27 610-20 533 89ZM244 202 352 130 428 165 371 258 309 254ZM420 287 449 223 543 275 558 342 483 332ZM-10 287 83 255 119 342-11 361Z"/>
      <path d="M-1 168 73 180 130 163 76 228-10 240ZM365 130 420 107 501 108 446 181ZM260 294 295 247 421 277 407 322ZM-10 39 76 59 155 1H-12ZM548 54 581 29 464-7 457 30Z" fill="url(#pasture)"/>
      <path d="M-21 62 96 48 119 85 184 116 237 64 399 38 491 44 552 77M102 52 165 1M221 67 128-2M194 97 153 51 19 191M66 163l31 21m250-78L332 0m60 41 21-55m-72 124 75-47 108 25M345 149l-6 93 94 41-54 56M287 137l29 111-48 51M262 296l87-20 49-58 44 34M88 247l8 83-99-16M8 286l81-30" fill="none" stroke="#a3b590" stroke-width="1.8" stroke-linejoin="round"/>
      <path d="M-8 193 71 166 104 144 144 121 172 112 194 123 204 152 239 188 327 177 389 134 415 101 460 95 526 91 561 72M391 129 360 94 362 56 376 22 363-11" fill="none" stroke="#fbf8e7" stroke-width="9" stroke-linejoin="round"/>
      <path d="${lakes}" fill="#91c5c0" stroke="#75aa9e" stroke-width="2"/>
      <path d="M477 184Q428 235 509 271L524 247 514 170ZM131 334Q216 230 287 356L244 398H124Z" fill="#f7d99b"/>
      <path d="${shore}" fill="none" stroke="#dfcba1" stroke-width="9" />
      ${woods.map(([x,y,s])=>`<use href="#copse" transform="translate(${x} ${y}) scale(${s})"/>`).join('')}
      <path stroke="#f6fae3" stroke-width="5" d="M173 134l24 7M233 114l24 27M310 118l15 18"/>
      <g fill="#b8aa83"><path d="m393 63 10 6-6 9-10-6zm13 22 7-8 12 7-7 9zM93 158l-9 5-6-7 9-6zm22-13-10 5-5-6 13-6zM524 77l17 4-2 9-17-5zM545 51l9 11-8 5-8-11Z"/></g>
    </g>
    <path d="${shore}" fill="none" stroke="#66897e" stroke-width="2.5"/>
    <path d="M634 337q13-12 23 0 4-14 21-15-16 7-20 22-8-10-24-7m-33-19q9-10 19-4 2-8 16-10-13 6-15 15-7-5-20-1" fill="#436a63"/>
    <g fill="none" stroke-linejoin="round" stroke-linecap="round">
      <path d="${shared}" stroke="#fff6de" stroke-width="11"/>
      <path d="${shared}" stroke="#c54829" stroke-width="6" stroke-dasharray="11 9"/>
      <g class="map-extra"><path d="${loop}" stroke="#fff6de" stroke-width="11"/><path d="${loop}" stroke="#c54829" stroke-width="6" stroke-dasharray="11 9"/></g>
    </g>
    <g font-family="Instrument Sans, sans-serif" font-size="24" font-weight="650" fill="#143c38" stroke="#fffbe4" stroke-width="5" stroke-linejoin="round" paint-order="stroke">
      ${point(552,76,'Stackpole Quay',-21,-12,'end')}
      ${point(465,205,'Barafundle Bay',19,22)}
      ${point(544,381,'Stackpole Head',-4,72,'middle')}
      ${point(222,279,'Broad Haven South',0,112,'middle',true)}
      ${point(183,154,'Bosherston Lily Ponds',21,-49,'middle',true)}
    </g>
    <g transform="translate(677 75)" fill="#1f4e48">
      <text text-anchor="middle" font-size="21" y="-30" font-weight="650">N</text>
      <path d="M0-21 13 24 0 15-13 24Z" stroke="#1f4e48" stroke-linejoin="round" stroke-width="2" fill="#fffbea"/>
      <path d="M0-21V15L-13 24Z"/>
    </g>
  </svg>`
}
