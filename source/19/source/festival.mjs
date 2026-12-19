// In playing order. Clock times use British Summer Time on Saturday 12 June.
export const shows = [
  {
    id: 'mara-hush', name: 'Mara Hush', from: '17:00', to: '17:40', stage: 'Yard',
    genre: 'Ambient folk', home: 'Cork', track: 'Salt Wind', seconds: 24,
    alt: 'Mara Hush with windblown hair on a rocky stretch of coast.',
    intro: 'Mara Hush recorded the first chords of Salt Wind in a stairwell in Cork. You can still hear the front door close.',
    set: 'She opens the Yard with a baritone guitar and two tape machines. Listen for the click of the tape as she loops the last line of each song into the next.'
  },
  {
    id: 'soft-relay', name: 'Soft Relay', from: '18:00', to: '18:45', stage: 'Hall',
    genre: 'Live electronica', home: 'Manchester', track: 'Interchange', seconds: 24,
    alt: 'The two members of Soft Relay standing back to back below a concrete walkway.',
    intro: 'One drum machine sits between the two members of Soft Relay. Each time they change places, the rhythm shifts.',
    set: 'The Manchester duo bring a case of small synths and a reel of field recordings to the Hall. A station announcement and the hiss of bus doors keep time on Interchange.'
  },
  {
    id: 'kito-vale', name: 'Kito Vale', from: '18:25', to: '19:15', stage: 'Yard',
    genre: 'Jazz & broken beat', home: 'Bristol', track: 'Cut Through', seconds: 21,
    alt: 'Kito Vale playing tenor saxophone with his eyes closed.',
    intro: 'Kito Vale grew up two streets from the Ropeworks. The first time he played here, he was busking outside the gate.',
    set: 'Back with a drummer and an electric piano player, he takes the short sax lines on Cut Through apart. A cue from the front row decides when the trio put them back together.'
  },
  {
    id: 'glass-index', name: 'Glass Index', from: '19:40', to: '20:30', stage: 'Yard',
    genre: 'Post-punk', home: 'Leeds', track: 'Out of Frame', seconds: 21,
    alt: 'The three members of Glass Index in a brick factory yard.',
    intro: 'Glass Index write their songs around the bassline. By the time the guitars come in, everyone knows the tune.',
    set: 'The Leeds trio close the Yard with the short, sharp songs from their first EP, Out of Frame. All three share a microphone for the final chorus.'
  },
  {
    id: 'eri-fold', name: 'Eri Fold', from: '20:00', to: '21:00', stage: 'Hall',
    genre: 'Leftfield techno', home: 'London', track: 'Bent Light', seconds: 23,
    alt: 'Eri Fold in dark glasses, a streak of light blurring one edge of her portrait.',
    intro: 'Eri Fold can build a whole track from a single struck bell. Slowed down, the ring becomes the bass note on Bent Light.',
    set: 'Her hour in the Hall starts with those low tones. She feeds each one through a row of pedals, building up to a fast, spare kick drum and a room full of echoes.'
  },
  {
    id: 'sola-venn', name: 'Sola Venn', from: '21:30', to: '22:45', stage: 'Hall',
    genre: 'Art pop', home: 'Bristol', track: 'Loose Ends', seconds: 23,
    alt: 'Sola Venn tilts her head back, her braids caught in the wind.',
    intro: 'Sola Venn sings the opening line of Loose Ends alone. By the second verse her voice has become a choir.',
    set: 'For the last set of the night, the Bristol producer brings a live drummer and a bank of samplers into the Hall. She records harmonies on the spot and plays them back over deep, slow bass.'
  }
];
export const lineup = ['sola-venn','glass-index','eri-fold','kito-vale','mara-hush','soft-relay']
  .map(id => shows.find(show => show.id === id));
export const stageName = show => 'The ' + show.stage;
export const timeSpan = show => show.from + '–' + show.to;
export const minutes = stamp => Number(stamp.slice(0,2))*60 + Number(stamp.slice(-2));
export function clash(a,b) {
  const start = a.from > b.from ? a.from : b.from;
  const end = a.to < b.to ? a.to : b.to;
  const duration = minutes(end) - minutes(start);
  return duration > 0 ? {a, b, duration, from:start, to:end} : null;
}
export const conflicts = shows.flatMap((a,i) => shows.slice(i+1).map(b => clash(a,b))).filter(Boolean);
