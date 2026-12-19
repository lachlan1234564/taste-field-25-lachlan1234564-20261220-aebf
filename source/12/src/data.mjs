// Facts and copy for the local demonstration. No availability or invented room views.
export const rooms = {
  garten: {
    name: 'Garten', guests: 2, price: 118, photo: 'maulbeerzimmer',
    access: 'Stufenlos erreichbar',
    text: 'Das Zimmer Garten erreichen Sie stufenlos. Das Frühstück für Sie beide ist im Preis enthalten.',
    extra: 'Auch das Zimmer See ist für zwei Personen gedacht. Wenn Sie allein reisen, empfehlen wir Ihnen das Dach.',
  },
  see: {
    name: 'See', guests: 2, price: 146, photo: 'zimmer',
    text: 'Im Preis ist das Frühstück für Sie beide enthalten. Vom Haus gehen Sie sechs Minuten bis zur Fähre.',
    extra: 'Wenn Sie ein Zimmer ohne Stufen suchen, empfehlen wir Ihnen das Zimmer Garten.',
  },
  dach: {
    name: 'Dach', guests: 1, price: 92, photo: 'garten',
    text: 'Im Einzelzimmer Dach ist das Frühstück im Preis enthalten. Von der Haustür sind es sechs Gehminuten zur Fähre.',
    extra: 'Sie kommen zu zweit? Dann stehen Ihnen die Zimmer Garten und See zur Wahl.',
  }
};

export const photos = {
  'hof-a': {
    title: 'Im Hof',
    alt: 'Weiße Fassade mit Ziegeldach, einem großen Baum und einem Tor zum Hof',
    credit: 'Lackenbach, Gästehaus Oberjäger von der Hofseite aus gesehen.jpg'
  },
  'maulbeerzimmer': {
    title: 'Zimmer Garten',
    alt: 'Grünes Zimmer mit Holzdielen, einem Schreibtisch am Fenster und einem Bett mit grüner Decke',
    credit: 'Lackenbach, Gästehaus Oberjäger Maulbeerzimmer im Obergeschoß.jpg'
  },
  'zimmer': {
    title: 'Zimmer See',
    alt: 'Doppelbett mit tiefblauer Decke neben einem hellen Fenster mit Sessel',
    credit: 'Lackenbach, Gästehaus Oberjäger Zimmer im Obergeschoß.jpg'
  },
  'garten': {
    title: 'Die Gartenseite',
    alt: 'Blick vom Garten auf das hohe Ziegeldach und die grüne Tür des Hauses',
    credit: 'Lackenbach, Gästehaus Oberjäger von der Gartenseite gesehen.jpg'
  },
  'kueche': {
    title: 'In der Küche',
    alt: 'Küche mit Holzdecke und einer großen Arbeitsfläche im Licht des Fensters',
    credit: 'Lackenbach, Gästehaus Oberjäger Küche.jpg'
  },
  'hof-b': {
    title: 'Am Eingang',
    alt: 'Grüne Eingangstür und ein kleiner Tisch unter dem Sonnenschirm vor dem Haus',
    credit: 'Lackenbach, Gästehaus Oberjäger von der Hofseite gesehen.jpg'
  }
};

export const questions = {
  ankunft: ['Anreisezeit', 'Ab wann kann ich am Anreisetag ins Zimmer?', 'Ab wann können wir am Anreisetag ins Zimmer?'],
  fruehstueck: ['Frühstückszeit', 'Ab wann gibt es Frühstück?'],
  faehre: ['Weg zur Fähre', 'Könnten Sie mir den Fußweg zur Fähre beschreiben?', 'Könnten Sie uns den Fußweg zur Fähre beschreiben?'],
};

