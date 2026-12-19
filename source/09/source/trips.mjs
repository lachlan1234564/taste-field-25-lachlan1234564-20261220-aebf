export const walks = [
  {
    id: 'bay', name: 'Barafundle Bay', distance: 6, price: 32, image: 'bay',
    alt: 'Pale sand curving around a sheltered bay below a wooded slope',
    iso: '2027-06-12', date: 'Saturday 12 June 2027', shortDate: 'Sat 12 June', day: 'Sat 12 Jun',
    start: '10:00', finish: '13:00', arrive: '09:45', duration: '3 hours', briefTime: '3 hrs',
    pace: 'Gentle pace', type: 'Out and back', terrain: 'Sand, steps and grassy clifftops',
    short: 'Cross the sand at Barafundle, climb the steps through the trees and turn back at Stackpole Head.',
    intro: 'We take the morning to explore Barafundle Bay. Beyond the sand, a climb through the trees brings us out onto the headland above the limestone arches.',
    access: 'We take plenty of breaks, but there are long flights of stone steps at the quay and the beach. You’ll need to be comfortable walking on soft sand and uneven grass.',
    food: 'Bring water and a snack for our stop on the headland. We’ll be back at the quay in time for lunch.',
    stages: [
      ['Stackpole Quay', 'We meet outside the tea-room, then climb the steps for a view back into the little harbour.'],
      ['Barafundle Bay', 'We head through the stone arch and down to the sand. Look along the waterline for oystercatchers.'],
      ['Stackpole Head', 'After the wooded steps, the path opens onto grassland. We pause for a snack above the limestone arches.'],
      ['Back to the quay', 'We retrace our steps across the bay, this time with the harbour ahead of us. We finish at the tea-room at 13:00.']
    ]
  },
  {
    id: 'loop', name: 'Stackpole Head', distance: 14, price: 56, image: 'arch',
    alt: 'A natural limestone arch on a green headland above breaking waves',
    iso: '2027-06-13', date: 'Sunday 13 June 2027', shortDate: 'Sun 13 June', day: 'Sun 13 Jun',
    start: '09:00', finish: '15:30', arrive: '08:45', duration: '6½ hours', briefTime: '6½ hrs',
    pace: 'Steady pace', type: 'Circular walk', terrain: 'Cliffs, beach steps and lakeside paths',
    short: 'Walk beyond the headland to Broad Haven South, then loop inland past the lily ponds at Bosherston.',
    intro: 'We follow the coast past Barafundle Bay and around the headland. After lunch at Broad Haven South, we turn inland for the lakes and the wooded path back to the quay.',
    access: 'Expect a full day on your feet, with long flights of steps, exposed clifftops and stretches of soft sand. The lakeside paths can be muddy after rain.',
    food: 'Pack a lunch, snacks and enough water for the day. Our lunch stop is at Broad Haven South, before we turn inland.',
    stages: [
      ['Stackpole Quay', 'Meet outside the tea-room. We start up the steps above the harbour, with the sea on our left.'],
      ['Barafundle Bay', 'We drop down through the arch to cross the sand, then climb the wooded steps to open grassland.'],
      ['Stackpole Head', 'We follow the path around the limestone arches and stop to watch for seabirds along the ledges.'],
      ['Broad Haven South', 'We pause for a picnic by the dunes. Behind the beach, a small bridge marks the start of the lakeside path.'],
      ['Bosherston Lily Ponds', 'We take the longer path around the ponds and across the causeways before heading for Eight Arch Bridge.'],
      ['Back to the quay', 'The last stretch takes us across the old deer park. We finish outside the tea-room at 15:30.']
    ]
  }
]

export const kit = [
  { key:'boots', label:'Walking boots', note:'Choose a pair with ankle support and a good grip on wet stone.' },
  { key:'shell', label:'Waterproof jacket and trousers', note:'Both routes cross open headlands with little shelter.' },
  { key:'warm', label:'A spare warm layer', note:'A fleece packs down well and helps when we stop in the wind.' },
  { key:'drink', label:'Drinking water', note:'Bring enough for the whole walk. There are long stretches without a refill.' },
  { key:'snack', label:'Snacks', note:'Pack something you can eat during a short stop on the path.' },
  { key:'sun', label:'Sun cream and a hat', note:'The clifftops are exposed even when the day starts cloudy.' },
  { key:'phone', label:'A charged phone', note:'Keep it dry in a waterproof pocket or bag.' },
  { key:'lunch', label:'Packed lunch', note:'We stop for a picnic at Broad Haven South before the inland leg.', only:'loop' }
]
export const partyLimit = 8
export const meeting = 'Stackpole Quay, Pembrokeshire, SA71 5LS'
