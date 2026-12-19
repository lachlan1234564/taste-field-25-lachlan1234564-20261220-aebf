// Nur die im Auftrag genannten Belegungen und Preise, pro Zimmer und Nacht.
export const rooms = {
  garten: {
    name: 'Garten', rate: 118, guests: 2, photo: 'maulbeerzimmer', stepFree: true,
    note: 'Garten erreichen Sie ohne Stufen.',
  },
  see: {
    name: 'See', rate: 146, guests: 2, photo: 'zimmer',
    note: 'See ist ein Zimmer für zwei.',
  },
  dach: {
    name: 'Dach', rate: 92, guests: 1, photo: 'garten',
    note: 'Dach ist unser Einzelzimmer. Das Foto zeigt die Gartenseite.',
  }
};

export const photos = {
  'hof-a': { caption: 'Die Hofseite', alt: 'Ein großer Baum und blühende Stauden vor der weißen Fassade des Gästehauses.' },
  'zimmer': { caption: 'Zimmer See', alt: 'Ein Doppelbett mit dunkelblauer Decke neben einem großen Sprossenfenster.' },
  'maulbeerzimmer': { caption: 'Zimmer Garten', alt: 'Ein Zimmer mit grüner Wand, hellem Holzboden und Schreibtisch am Fenster.' },
  'kueche': { caption: 'Die Küche', alt: 'Eine Kücheninsel unter einer Holzdecke, dahinter ein Tisch am Fenster.' },
  'hof-b': { caption: 'Der Eingang', alt: 'Grüne Eingangstür, Gartentische und Sonnenschirm im Schatten der Bäume.' },
  'garten': { caption: 'Die Gartenseite', alt: 'Blick aus dem Garten auf die weiße Hauswand und das Ziegeldach zwischen hohen Bäumen.' }
};

export const icons = {
  next: '<path d="M2 12h20m-7-7 7 7-7 7"/>',
  prev: '<path d="M22 12H2m7-7-7 7 7 7"/>',
  down: '<path d="M12 2v20m-7-7 7 7 7-7"/>',
  up: '<path d="M12 22V2m-7 7 7-7 7 7"/>',
  close: '<path d="m4 4 16 16M4 20 20 4"/>',
  chevron: '<path d="m5 9 7 7 7-7"/>',
  chevronRight: '<path d="m9 5 7 7-7 7"/>',
  chevronLeft: '<path d="m15 5-7 7 7 7"/>',
  calendar: '<rect x="3" y="5" width="18" height="16" rx="1.5"/><path d="M7 3v5m10-5v5M3 10.5h18M7 14h1m3.5 0h1M16 14h1M7 17.5h1m3.5 0h1"/>',
  enlarge: '<path d="M3 9V3h6m6 0h6v6m0 6v6h-6M9 21H3v-6"/>',
  copy: '<rect x="8" y="8" width="13" height="13" rx="1.5"/><path d="M4.5 16A1.5 1.5 0 0 1 3 14.5v-10A1.5 1.5 0 0 1 4.5 3h10A1.5 1.5 0 0 1 16 4.5"/>',
  guest: '<circle cx="12" cy="6.8" r="4"/><path d="M4.5 21v-1.5a7.5 6 0 0 1 15 0V21"/>',
  cup: '<path d="M2.8 8h14v3.7a7 7 0 0 1-14 0zM17 9h2.5a2.7 2.7 0 1 1 0 5.4h-3.2M2 21h16M7.3 5V2.5m4.8 2.5V2.5"/>',
  edit: '<path d="m15 5 4 4M3 21l5-1L21 7l-4-4L4 16z"/>',
  steps: '<path d="M3 19h18M6 19V4h12v15M9 12h1.5"/>'
};
