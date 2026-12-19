/* Shared by the static page builder and the browser. All programme data is fictional. */
(() => {
  const days = [
    { id: 'fr', iso: '2027-01-15', name: 'Freitag', short: 'Fr', date: '15. Januar', numeric: '15.01.' },
    { id: 'sa', iso: '2027-01-16', name: 'Samstag', short: 'Sa', date: '16. Januar', numeric: '16.01.' }
  ];
  const films = [
    {
      id: 'gegenstrom', title: 'Gegenstrom', genre: 'Drama', minutes: 102, year: 2026,
      country: 'Deutschland', director: 'Mira Benning', cast: 'Lotte Martens, Cem Ritter, Frauke Thiel',
      description: 'Jule soll die Fähre ihres Vaters verkaufen. Auf der letzten Fahrt über die Weser steigt ihr Bruder ein, den sie seit zehn Jahren nicht gesehen hat.',
      story: 'Der Käufer wartet am anderen Ufer. Doch mitten auf dem Fluss stellt Jules Bruder den Motor ab. Er hat die alten Fahrtenbücher dabei, und in einem davon fehlt eine ganze Nacht.',
      moment: 'Als der Motor verstummt, hört man zum ersten Mal das Wasser unter den Bodenbrettern. Die Kamera bleibt bis zum nächsten Anlegen auf dem Deck.',
      poster: 'Jule im roten Ölzeug über einer Fähre vor den Hafenkränen.',
      still: 'Jule steht im Wind an der Reling. Sie schaut zu den Hafenkränen auf der anderen Weserseite.'
    },
    {
      id: 'hitzefrei', title: 'Hitzefrei', genre: 'Komödie', minutes: 94, year: 2026,
      country: 'Deutschland, Italien', director: 'Noa Klein', cast: 'Anna Bruck, Mara Voss, Elio Merlo',
      description: 'Zwei Schwestern, ein geliehenes Cabrio und eine Straßenkarte von 1987. Bis zur Hochzeit ihrer Mutter in Italien bleiben noch sechs Stunden.',
      story: 'Lina möchte die Rede für den Abend üben, Ada will nur schnell ans Meer. Dann finden sie im Handschuhfach einen Brief, der an den künftigen Bräutigam adressiert ist. Die erste Ausfahrt lässt Ada noch absichtlich liegen.',
      moment: 'Die Schwestern streiten über eine Abkürzung. Im Rückspiegel taucht zum dritten Mal derselbe gelbe Eiswagen auf.',
      poster: 'Zwei lachende Schwestern im blauen Cabrio unter dem roten Schriftzug Hitzefrei.',
      still: 'Lina sucht auf einer zerknitterten Karte den Weg, während Ada am Steuer des Cabrios lacht.'
    },
    {
      id: 'null-uhr', title: 'Null Uhr', genre: 'Thriller', minutes: 98, year: 2025,
      country: 'Deutschland', director: 'Ilyas Kern', cast: 'Samir Demir, Hanne Birk, Toni Berger',
      description: 'Jede Nacht liegt im letzten Zug ein roter Koffer. Heute steckt im Gepäckanhänger ein Foto von Nachtwächter Farid.',
      story: 'Auf dem Bild steht Farid vor einem längst stillgelegten Gleis. Als die Leitstelle ihn dorthin schickt, fehlt auf einmal der einzige Zug, der den Bahnhof noch verlassen sollte. Farid folgt einer Stimme aus dem Stationslautsprecher.',
      moment: 'Das Licht eines vorbeifahrenden Zuges wandert über Farids Gesicht. Für einen Augenblick zeigt die Fensterscheibe einen zweiten Bahnsteig.',
      poster: 'Ein Nachtwächter auf einem tiefblauen Bahnsteig vor den Lichtspuren eines Zuges.',
      still: 'Farid blickt durch das Fenster eines leeren Zuges auf einen kleinen roten Koffer.'
    }
  ];
  const shows = [
    ['fr', 'gegenstrom', '17:00', true, 'A2 A3 B6 C2 C7 D6 D7 E3 E4 F1 F2'],
    ['fr', 'hitzefrei', '19:15', false, 'A7 B2 B3 C5 C6 D1 E5 E6 F3'],
    ['fr', 'null-uhr', '21:30', false, 'A3 B6 C2 D4 D5 E2 E3 F7 F8'],
    ['sa', 'hitzefrei', '15:00', false, 'B3 B4 C2 D7 E3 E5 F4 F5'],
    ['sa', 'gegenstrom', '17:30', false, 'A5 B2 B3 C6 C7 D3 D4 E7 F1 F2'],
    ['sa', 'null-uhr', '20:00', false, 'A1 A2 B6 C3 C4 D5 E3 E4 F6 F7']
  ].map(([dayId, filmId, time, captions, taken]) => {
    const film = films.find(item => item.id === filmId);
    const day = days.find(item => item.id === dayId);
    const [hours, minutes] = time.split(':').map(Number);
    const end = hours * 60 + minutes + film.minutes;
    const finish = [Math.floor(end / 60) % 24, end % 60].map(n => String(n).padStart(2, '0')).join(':');
    return { id: dayId + '-' + filmId, film, day, time, finish, captions, taken: taken.split(' ') };
  });
  const rows = ['A', 'B', 'C', 'D', 'E', 'F'];
  const seats = rows.flatMap(row => Array.from({length: 8}, (_, i) => row + (i + 1)));
  const prices = { regular: 10, reduced: 7 };
  globalThis.KinoNord = { days, films, shows, rows, seats, prices };
})();
