/* Original English miniatures. Times are milliseconds, including the end point. */
(() => {
  'use strict';
  const library = [
    ['coast', 'The Lighthouse', 'A white lighthouse and its red roof above a blue bay, with gulls and a small sailboat.', [
      [3400, 'At first light, the coast is quiet.'],
      [6900, 'I take the narrow path up to the lighthouse.'],
      [10400, 'A small sailboat slips out of the harbor.'],
      [13600, 'Two gulls follow it out to sea.'],
      [17300, 'By the time I reach the lantern room,'],
      [20700, 'the sun is clear of the hills.'],
      [24200, 'I switch off the light and open a window.'],
      [28000, 'From here, I can hear the whole town wake up.']
    ]],
    ['dunes', 'Above the Dunes', 'Three hot air balloons drift above orange sand dunes at sunrise.', [
      [3600, 'We lift off before the sand gets hot.'],
      [7800, 'The first gust carries us over the ridge.'],
      [11300, 'From up here, the dunes look like waves.'],
      [14800, 'A shadow keeps pace with our basket.'],
      [18300, 'I lean over the edge and wave.'],
      [22000, 'A tiny hand waves back from the sand.']
    ]],
    ['train', 'Night Train', 'A red train with lit windows crosses a bridge beneath a bright moon.', [
      [3900, 'The last train leaves at eleven.'],
      [7200, 'I always sit on the left.'],
      [10600, 'Just past the station, the lights go out.'],
      [14200, 'For a moment, all I see is my reflection.'],
      [17700, 'Then the train rolls onto the bridge.'],
      [21500, 'The whole bay opens up below me,'],
      [25000, 'and there are two moons in the window.']
    ]],
    ['forest', 'Into the Pines', 'A bright orange tent between pine trees beside a sunlit lake.', [
      [3700, 'We pitched our tent beside the lake.'],
      [7300, 'All night, the wind shook the pines.'],
      [10500, 'Now the water is still.'],
      [14600, 'A little bird lands on the tent pole.'],
      [18000, 'I hold my breath until it sings.']
    ]]
  ];
  const samples = library.map(([id, title, description, lines]) => ({
    id, title, description, scene: id, duration: lines.at(-1)[0],
    cues: lines.map(([end, text], index) => ({
      start: index ? lines[index - 1][0] : 0, end, text
    }))
  }));
  if (typeof module === 'object' && module.exports) module.exports = samples;
  else window.Passage = { samples };
})();
