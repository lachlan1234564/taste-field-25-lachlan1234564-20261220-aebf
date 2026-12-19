// Front elevations drawn for the project closings. Diagrammatic, not to scale.
const repeat = (n, item) => Array.from({ length:n }, (_,i)=>item(i)).join('');
const path = (d, pen='') => `<path d="${d}"${pen ? ` class="${pen}"` : ''}/>`;
const move = (x,y,ink) => `<g transform="translate(${x} ${y})">${ink}</g>`;
const box = (x,y,w,h,pen='') => path(`M${x} ${y}h${w}v${h}h-${w}Z`,pen);
const frame = (title, ink) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 304" width="800" height="304">
  <title>${title}</title>
  <style>
    path{fill:none;stroke:#4e4e45;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round}
    .fine{stroke-width:1;stroke:#79786c}
    .ink{stroke:#25251d;stroke-width:2.6}
    .white{fill:#fbfaf7}
    .fill{fill:#ded4c4}
    .leaf{stroke:#858571;stroke-width:1.15}
  </style>
  ${ink}
</svg>`;

function readingRoom() {
  const bay=path('M0 130V3H226V130','fine')+
    path('M0 120A113 113 0 0 1 226 120M0 120v142M226 120v142')+
    path('M48 196V117a65 65 0 0 1 130 0v79Z M55 192V117a58 58 0 0 1 116 0v75Z','ink')+
    path('M59 189v-72a54 54 0 0 1 108 0v72Z M55 115h116m-116 5h116M55 155h116M111 59v132M115 59v132')+
    path('M84 71v121M142 71v121M61 96h104M47 200h132M40 205h146M43 205v-7h140v7','fine');
  const seat = path('M0 0l-2-19q14-4 28 0L24 0M0 2h24M2 3l-2 28M22 3l2 28M-2-18q14-4 28 0','white');
  const room=repeat(3,i=>move(61+i*226,0,bay));
  const lamps=repeat(2,i=>move(136+i*278,0,path('M13 3v149M237 3v149','fine')+box(0,152,250,4,'ink')));
  const table=box(128,216,544,6,'white')+box(157,222,13,40,'fill')+box(630,222,13,40,'fill');
  return frame('Fensterwand der Bibliothek Geidorf',room+
    path('M47 3V262H753V3M20 262H780','ink')+
    path('M47 3h706M8 269h784M18 275h764','fine')+
    lamps+table+repeat(7,i=>move(184+i*68,231,seat)));
}

function linden() {
  // Vary successive branches to show the irregular spread of an old tree.
  let state=171;
  const random=()=>((state=state*16807%2147483647)-1)/2147483646;
  function branch(x,y,length,angle,depth) {
    const x1=x+Math.cos(angle)*length,y1=y-Math.sin(angle)*length;
    const point=(a,b)=>Math.round(a)+' '+Math.round(b);
    const twig=path(`M${point(x,y)}Q${point((x+x1)/2+6*random(),(y+y1)/2)} ${point(x1,y1)}`,depth<3?'leaf':'');
    if(depth===0)return twig;
    return twig+[-1,1].map(sign=>branch(x1,y1,length*(.53+.4*random()),angle+sign*(.2+.6*random()),depth-1)).join('');
  }
  const tree=path('M-21 0q12-14 12-41c-1-39-5-47-20-68 15 17 18 19 25 35 1-27 1-35-4-58 6 23 8 36 13 57q13-13 22-34-6 22-15 33C0-58 4-15 20 0Z','white');
  return tree+branch(-27,-105,39,2.46,4)+branch(-8,-127,30,1.8,4)+branch(23,-102,48,1.01,4)+branch(6,-76,37,.56,4);
}
function courtyard() {
  const window=box(0,0,59,85,'white')+box(4,4,51,77)+path('M28 4v77M31 4v77M4 27h51M4 30h51M-3 86h65M-3 90h65');
  const wall=path('M40 265V18M760 265V18M40 132h720M40 137h720M40 255H760M40 21H760','fine')+
    repeat(5,i=>move(78+143*i,30,window))+repeat(3,i=>move(78+143*i,157,window));
  const arch=path('M514 265v-60a84 84 0 0 1 168 0v60M523 265v-60a75 75 0 0 1 150 0v60','white')+
    path('M544 265v-57a54 54 0 0 1 108 0v57M546 209h106M598 154v111','fine')+
    repeat(12,i=>path(`M${550+9*i} 210v55`,'fine'));
  const bench=box(262,232,152,10,'fill')+box(278,242,4,23,'ink')+box(391,242,4,23,'ink');
  return frame('Ansicht des Innenhofs Lend',wall+arch+move(212,265,linden())+bench+
    path('M16 265H784','ink')+path('M44 273H332m35 0h329m24 0h41m-505 8h268','fine'));
}
function timber() {
  const elevation=box(55,82,687,174,'white')+box(55,82,687,5,'ink');
  const boards=repeat(111,i=>path(`M${59+i*6.16} 89v165`,'fine'));
  const terrace=box(236,126,340,130,'white')+box(236,126,340,130,'ink')+
    path('M248 256V138H566V256M236 126l12 12M576 126l-10 12')+
    repeat(4,i=>box(249+i*79,138,78,117)+box(253+i*79,142,70,109,'fine'))+
    path('M462 256v-43h3l2 22h25v21m-24 0v-18h20v18M467 224h24v11','ink');
  return frame('Gartenseite des Hauses am Hang',elevation+boards+terrace+
    path('M55 256h687v13M55 256v5M12 253l241 11 342 6 185 17','ink')+
    path('M18 263q95 2 161 9m230 3 190 3 81 6M64 272l21 1m181-1 75 3m307 13 74 5','fine'));
}
export const elevations = {
  'bibliothek-geidorf':readingRoom(),
  'innenhof-lend':courtyard(),
  'haus-am-hang':timber(),
};
