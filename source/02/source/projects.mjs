// All three productions and the designer are fictional.
// Each cue gives the time, scene, final soundtrack and corresponding dry sound.
export const projects = [
  {
    slug: 'good-reception', name: 'Good Reception', format: 'Animation', duration: 16,
    role: 'Sound design, music and mix',
    alt: 'A red-breasted bird sings on a wire above a meadow full of daisies.',
    story: 'Pip the dog finds a station that plays the same tune as the birds outside. When the radio goes quiet, the birds carry on.',
    before: 'Switch clicks, paw taps and the bare tune mark the action.',
    after: 'Static clears into a little jazz tune. Two birds answer it from opposite sides.',
    insight: 'One last whistle',
    note: 'I left a gap after the radio clicks off. That last whistle tells you which part of the tune was coming from the tree.',
    cues: [
      [0, 'The dial', 'A switch snaps on and the pitch slides through radio static.', 'A switch snaps on. The dial clicks as it turns.'],
      [3, 'The station', 'A plucked bass and soft brushes fall in under the tune.', 'One instrument picks out the radio tune.'],
      [6.2, 'The reply', 'A bird picks up three notes on the right. Another answers on the left.', 'Pip taps a paw in the gaps between the notes.'],
      [14.1, 'Switch off', 'The radio clicks off. One bird keeps singing.', 'The music stops. Three soft taps follow the switch.']
    ]
  },
  {
    slug: 'night-ferry', name: 'Night Ferry', format: 'Short film', duration: 20,
    role: 'Sound design and stereo mix',
    alt: 'A lit passenger ferry crosses a blue harbour beneath an enormous yellow moon.',
    story: 'The last ferry pulls away. From the pier you hear two blasts of its horn, then the waves roll in.',
    before: 'A low engine note runs under the sound of a bell.',
    after: 'A horn travels across the harbour. The wake reaches the pier a few seconds later.',
    insight: 'Beyond the frame',
    note: 'I built the horn from several low tones. I let one drift a little out of tune so you can hear the slow flutter of the air inside the horn.',
    cues: [
      [0, 'On the pier', 'A chain rattles. The engine idles under two clear bell strikes.', 'Two strikes of a bell ring out over the engine.'],
      [3.4, 'The horn', 'Two low notes swell together and drift across the water.', 'The bell dies away. Only the engine is audible here.'],
      [11.6, 'The wake', 'Water rises around the pier as the ferry pulls away.', 'A single clear bell strike cuts through the rumble.'],
      [16.4, 'The mooring', 'A rope creaks and the last few links of chain settle.', 'The motor fades to silence.']
    ]
  },
  {
    slug: 'pocket-orbit', name: 'Pocket Orbit', format: 'Radio ident', duration: 12,
    role: 'Sonic identity, music and mix',
    alt: 'A silver satellite sends a signal across a lavender sky above a ringed orange planet.',
    story: 'A twelve-second station call opens a late-night science show. Each time the tune comes around, the echoes land in a different place.',
    before: 'Three short, dry notes form the station call.',
    after: 'The call echoes from side to side over a pulse of bass and a rising whistle.',
    insight: 'Between the notes',
    note: 'I put the first echo halfway between two notes. With headphones on, you can follow it from one ear to the other while the tune stays in the middle.',
    cues: [
      [0, 'The call', 'Three bright notes step up over a soft pulse.', 'Three notes climb in quick succession.'],
      [2.8, 'The sweep', 'A rising whistle passes from left to right.', 'The last note rings out before the tune moves higher.'],
      [5.6, 'The echo', 'Small echoes slip between the three notes.', 'The notes sound once each, with space between them.'],
      [9, 'The sign-off', 'The call jumps up an octave and trails off into space.', 'The station call repeats an octave higher.']
    ]
  }
];
