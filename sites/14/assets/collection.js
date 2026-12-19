/* The numbers describe the exhibition's imagined samples.
   Grain sizes are median diameters in millimetres. */
globalThis.Silt = {
  studies: [
    {
      id: 'channel', name: 'Braided channels', label: 'River', width: '1 km', measure: '100 m', fraction: .1,
      heading: 'Braided channels',
      copy: 'A dark ribbon of water splits around a pale bar. Look along its edge. Smaller channels cut through the same bank of sand.',
      alt: 'An overhead view of blue-green channels winding between white gravel bars and rust-coloured pools.',
      detail: 'Follow the pale water where it meets the deep blue. Fine particles caught in the current scatter light. They can turn a clear stream cloudy long after larger stones have come to rest.',
      notes: [
        {name:'A gravel bar', x:33, y:65, text:'The white bar tapers to a point. Water runs in thin strands across its surface.'},
        {name:'Cloudy water', x:70, y:27, text:'Here a milky stream spreads into a darker one. Fine sediment can stay in suspension as the currents meet.'},
        {name:'Still pools', x:20, y:32, text:'Small pockets of rust-coloured water sit apart from the main flow. Look for the fine edges of sand around them.'}
      ],
      samples:['gravel','silt'], entry:'A bar in the current'
    },
    {
      id: 'bank', name: 'The cut bank', label: 'Bank', width: '30 cm', measure:'5 cm', fraction: 1/6,
      heading:'The cut bank',
      copy:'A dark seam narrows almost to a thread, then opens out again. Each band follows the shape of the sand beneath it.',
      alt:'A cut face of sediment with fine, wavy bands of rust, cream and charcoal sand.',
      detail:'A river can leave coarse grains on its bed and carry finer ones farther. When a bank gives way, we get a side view of those deposits. A layer that looks solid from a distance may contain dozens of finer bands.',
      notes: [
        {name:'Rust sand', x:22, y:23, text:'The orange grains form a broad stripe. A thin coating of iron oxide can give sand this colour.'},
        {name:'A dark seam', x:65, y:35, text:'Follow the black stripe to the right. It divides a stack of finer bands into two groups.'},
        {name:'Pale layers', x:52, y:55, text:'The pale sand is thickest here. Along its lower edge, a much thinner dark line follows the curve.'}
      ],
      samples:['ochre','black'], entry:'The line that disappears'
    },
    {
      id: 'grains', name: 'Individual grains', label: 'Grain', width:'5 mm', measure:'0.5 mm', fraction:.1,
      heading:'Individual grains',
      copy:'A handful of sand looks almost uniform. Spread it out and the grains take on different shapes, from clear splinters to pitted black beads.',
      alt:'A magnified scattering of clear, copper, olive and black sand grains on a black surface.',
      detail:'Two grains can be the same size and have little else in common. Trace the edge of a clear fragment, then the outline of the rust-coloured grain beside it. One has sharp corners. The other has a nearly round outline.',
      notes: [
        {name:'A broken edge', x:31, y:49, text:'Light catches on the sharp edges of this glassy grain. The centre is cloudy with hairline fractures.'},
        {name:'A round grain', x:50, y:49, text:'This small orange grain has a rounded outline, but its surface is full of pits.'},
        {name:'A dark fragment', x:58, y:77, text:'A little light along the ridges reveals holes that run into the black grain.'}
      ],
      samples:['quartz','clay'], entry:'Sand on black paper'
    }
  ],
  samples: [
    {id:'gravel',name:'Bar gravel',code:'SR–01',size:6,place:'Head of the bar',shade:'Slate and brown',texture:'Smooth, rounded',study:'channel',plate:0,alt:'Rounded grey and brown pebbles with a few small white stones.',text:'Grey pebbles fill most of the dish. Several have a thin white vein that runs from one edge to the other. The stones fit loosely together, leaving open pockets between them.'},
    {id:'silt',name:'Pale silt',code:'SR–02',size:0.024,place:'Quiet side pool',shade:'Warm grey',texture:'Soft, powdery',study:'channel',plate:1,alt:'Pale grey, flour-like dry silt with a shallow scoop mark.',text:'In the still water behind the bar, a fine grey film coats the bottom. Once dry, the silt feels like flour. Even a light touch leaves a clear mark.'},
    {id:'ochre',name:'Rust sand',code:'SR–03',size:0.18,place:'Upper bank',shade:'Burnt orange',texture:'Fine, gritty',study:'bank',plate:2,alt:'Fine orange sand dotted with pale grains.',text:'The bright band in the bank breaks into fine orange grains. Almost all are the same size. A few pale flecks catch the light against the rust-coloured sand.'},
    {id:'black',name:'Black sand',code:'SR–04',size:0.36,place:'Lower bank',shade:'Charcoal',texture:'Rough, angular',study:'bank',plate:3,alt:'Charcoal grains with specks of white and brown.',text:'The narrow black seam looks solid until you spread it across a dish. Larger pale grains sit among the dark fragments, like salt scattered over pepper.'},
    {id:'quartz',name:'Quartz sand',code:'SR–05',size:0.72,place:'Channel margin',shade:'Clear and honey',texture:'Coarse, faceted',study:'grains',plate:4,alt:'Translucent pale grains with yellow and grey fragments.',text:'The light passes through some grains and stops at the frosted faces of others. A few are amber. In the centre of the dish, the grains are almost colourless.'},
    {id:'clay',name:'Buff clay',code:'SR–06',size:0.002,place:'Abandoned bend',shade:'Pale beige',texture:'Smooth, flaky',study:'grains',plate:5,alt:'Dry beige clay broken into curled flakes.',text:'The pieces in the dish are flakes of dried mud. Each one holds many tiny particles of clay, too small to see individually at the scale of the sand study.'}
  ],
  entries: [
    {id:'channel', time:'08:15', date:'12 June', title:'A bar in the current', location:'Mid-channel bar', illustration:'map', alt:'Watercolour of a branching river in a gravel plain below snowy peaks.',
     paragraphs:['From the high bank I counted three channels. At the water’s edge I found a fourth, just wide enough for my boot. It crossed the gravel and disappeared into a pool the colour of milk.', 'I filled one dish at the head of the bar and a second in the shelter of its tail. The first rattled in my bag. The second left a grey line on my sleeve.']},
    {id:'bank', time:'12:40', date:'12 June', title:'The line that disappears', location:'Exposed bank', illustration:'layers',alt:'Field sketch of a dark band thinning between layers of pale sand.',
     paragraphs:['At eye level, a black stripe ran through the bank. I followed it for six paces until it became too thin to pick out. A hand’s breadth below it, another line began.', 'I pressed a folded sheet of paper into the bank to catch a little of the dark sand. Orange grains came down with it. The line between the two colours was much less tidy in my hand.']},
    {id:'grains',time:'17:20',date:'12 June',title:'Sand on black paper',location:'Field table',illustration:'lens',alt:'Pen drawing of a hand lens beside a few large, angular sand grains.',
     paragraphs:['I tipped a pinch of pale sand onto the black cover of my notebook. Under the lens, a clear chip had a step in its side, small enough to vanish when I turned the page towards the window.', 'The last dish held clay from the old bend. All afternoon it had been drying. A crack ran from rim to rim and each little tile had begun to curl at the edge.']}
  ]
};
