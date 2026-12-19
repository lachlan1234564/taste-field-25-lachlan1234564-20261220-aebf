// All times, riders, stops and incidents belong to one fictional shift.
(() => {
  'use strict';
  const now = '10:42';
  const people = [
    ['maya', 'Maya Chen'], ['noah', 'Noah Ellis'], ['ines', 'Ines Costa'],
    ['theo', 'Theo Kim'], ['ada', 'Ada Brooks'], ['sam', 'Sam Novak'],
    ['leo', 'Leo Park'], ['nina', 'Nina Cole'], ['jay', 'Jay Singh']
  ].map(([id, name]) => ({ id, name }));
  const status = {
    unassigned: 'Unassigned', active: 'In progress', late: 'Late', delivered: 'Delivered'
  };

  // Eastbank's street grid meets the old city at an angle, at the east end
  // of Crown Bridge. Paths and the illustrated streets share this origin.
  const east = (x, y) => [166 + x * Math.cos(Math.PI / 6) - y / 2,
    -9 + x / 2 + y * Math.cos(Math.PI / 6)];
  const stop = (name, address, district) => ({name, address, district});
  const origin = [-292, 44];
  const bridge = east(0, 0);
  const samples = [
    {
      id: 'SP-1048', rider: 'maya', status: 'late', due: '10:30', eta: '10:52',
      picked: '10:06', km: 3.2, progress: 0.49,
      from: stop('Flour & Fold', '18 Mercer St', 'West End'),
      to: stop('Aster Studio', '42 Alder St', 'Eastbank'),
      note: 'Use the side entrance on Alder Street. Leave the parcel with reception.',
      path: [origin, [-188,44], [-188,-50], [-84,-50], [-34,-9], bridge, east(0,-75), east(79,-75)]
    },
    {
      id: 'SP-1049', rider: null, status: 'unassigned', due: '10:55',
      km: 1.8, progress: 0,
      from: stop('Index Books', '3 Bell Lane', 'Old Town'),
      to: stop('Rowan House', '76 Park Ave', 'North End'),
      note: 'Meet the concierge in the main lobby.',
      path: [[-34,86], [-34,-9], [-84,-50], [-84,-164], [-188,-164]]
    },
    {
      id: 'SP-1050', rider: 'noah', status: 'active', due: '11:00', eta: '10:53',
      picked: '10:24', km: 2.4, progress: 0.64,
      from: stop('Good Form', '10 King St', 'Eastbank'),
      to: stop('Briar Works', '29 Linden Rd', 'Southbank'),
      note: 'Ring bell 4 at the courtyard gate.',
      path: [east(136,-119), east(136,0), bridge, east(-57,99), [55,131], [55,184]]
    },
    {
      id: 'SP-1051', rider: 'ines', status: 'active', due: '11:05', eta: '10:58',
      picked: '10:32', km: 2.1, progress: 0.31,
      from: stop('Atlas Print', '55 Market St', 'Old Town'),
      to: stop('Hearth Coffee', '8 Westgate Pl', 'West End'),
      note: 'Hand the parcel to the person at the counter.',
      path: [[-84,-50], [-188,-50], [-188,44], [-292,44], [-292,-50]]
    },
    {
      id: 'SP-1052', rider: null, status: 'unassigned', due: '11:10',
      km: 3.6, progress: 0,
      from: stop('Elm Workshop', '121 Crown St', 'Old Town'),
      to: stop('Line Architects', '113 River Walk', 'Eastbank'),
      note: 'Reception is on level 2. Use the lift by the bike racks.',
      path: [[-238,86], [-188,86], [-188,-50], [-84,-50], [-34,-9], bridge, east(136,0), east(136,50)]
    },
    {
      id: 'SP-1053', rider: 'theo', status: 'active', due: '11:15', eta: '11:08',
      picked: '10:36', km: 2.8, progress: 0.18,
      from: stop('Clay Room', '6 Mason Sq', 'Southbank'),
      to: stop('Fern Flowers', '17 Market St', 'Old Town'),
      note: 'Keep the box upright and hand it to the florist.',
      path: [[-238,224], [-238,131], [-84,131], [-84,44], [-132,44]]
    },
    {
      id: 'SP-1054', rider: 'ada', status: 'active', due: '11:20', eta: '11:10',
      picked: '10:38', km: 3.4, progress: 0.11,
      from: stop('Common Goods', '68 Regent Rd', 'West End'),
      to: stop('Thorn Gallery', '25 Grove St', 'North End'),
      note: 'The gallery entrance faces the park.',
      path: [[-344,86], [-292,86], [-292,-50], [-188,-50], [-188,-164], [-84,-164], [-84,-213]]
    },
    {
      id: 'SP-1055', rider: null, status: 'unassigned', due: '11:25',
      km: 1.6, progress: 0,
      from: stop('Page Press', '15 Lake St', 'Southbank'),
      to: stop('Orchard Design', '60 Union Sq', 'Southbank'),
      note: 'Leave the parcel at the ground floor desk.',
      path: [[-84,44], [-84,131], [-188,131], [-188,184], [-132,184]]
    },
    {
      id: 'SP-1056', rider: 'sam', status: 'active', due: '11:40', eta: '11:26',
      picked: '10:40', km: 4.2, progress: 0.06,
      from: stop('Tide Ceramics', '9 Willow Rd', 'Eastbank'),
      to: stop('Birch Offices', '38 Mill Lane', 'West End'),
      note: 'The delivery desk is next to the main stairs.',
      path: [east(79,99), east(79,50), east(0,50), bridge, [-34,-9], [-84,-50], [-344,-50], [-344,-110]]
    },
    {
      id: 'SP-1047', rider: 'leo', status: 'delivered', due: '10:40',
      picked: '10:10', delivered: '10:36', km: 2.6, progress: 1,
      from: stop('Cast Paper', '4 Bell Lane', 'Old Town'),
      to: stop('Bluebell Cafe', '85 Wood St', 'Eastbank'),
      note: 'Handed to the cafe manager.',
      path: [[-34,86], [-34,-9], bridge, east(0,-75), east(0,-168)]
    },
    {
      id: 'SP-1046', rider: 'nina', status: 'delivered', due: '10:25',
      picked: '09:51', delivered: '10:18', km: 2.3, progress: 1,
      from: stop('Field Office', '91 Park Ave', 'North End'),
      to: stop('Loft Interiors', '32 Mason Sq', 'Southbank'),
      note: 'Collected by the studio manager.',
      path: [[-188,-164], [-188,-50], [-188,131], [-238,131]]
    },
    {
      id: 'SP-1045', rider: 'jay', status: 'delivered', due: '10:10',
      picked: '09:42', delivered: '10:04', km: 1.9, progress: 1,
      from: stop('Lumen', '54 King St', 'Eastbank'),
      to: stop('Stone House', '14 Garden St', 'Eastbank'),
      note: 'Handed to reception at the garden entrance.',
      path: [east(136,-119), east(136,0), east(79,0), east(79,149)]
    }
  ];
  const exceptions = [
    {id: 'SP-1048', title: 'Late delivery', opened: '10:30', due: '10:30',
      reason: 'Roadworks on Crown Bridge pushed the arrival estimate to 10:52.', rider: 'maya'},
    {id: 'SP-1051', title: 'Pickup delay', opened: '10:22',
      reason: 'The print shop needed more time to pack the order.', rider: 'ines',
      closed: '10:32', outcome: 'Ines collected the parcel at 10:32. The 11:05 deadline still holds.'},
    {id: 'SP-1047', title: 'Entrance closed', opened: '10:18',
      reason: 'The main door was closed for repairs.', rider: 'leo',
      closed: '10:24', outcome: 'The cafe manager confirmed access through the courtyard.'},
    {id: 'SP-1045', title: 'Address correction', opened: '09:46',
      reason: 'The order listed the wrong building number on Garden Street.', rider: 'jay',
      closed: '09:52', outcome: 'The recipient confirmed 14 Garden St. Jay used the garden entrance.'}
  ];

  const shift = {
    now, status, people, samples, exceptions, east,
    person: id => people.find(p => p.id === id),
    minutes: time => Number(time.slice(0, 2)) * 60 + Number(time.slice(3)),
    total: rows => (rows.reduce((sum, row) => sum + Math.round(row.km * 10), 0) / 10).toFixed(1),
    count: (rows, state) => rows.filter(row => row.status === state).length
  };
  window.Spindle = { shift };
})();
