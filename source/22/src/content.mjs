// Die Angaben aus dem Briefing. Der Zimmerpreis gilt für die angegebene Belegung.
export const photos = {
  'hof-a': {label:'Im Hof', alt:'Weiße Hausfassade mit Ziegeldach und einem großen Baum am Hoftor.'},
  maulbeerzimmer: {label:'Das grüne Zimmer', alt:'Zimmer mit grüner Wand, Holzfußboden und einem Schreibtisch am Fenster.'},
  zimmer: {label:'Am Fenster', alt:'Helles Zimmer mit dunkelblauer Bettdecke und einem Sessel am Fenster.'},
  kueche: {label:'Die Küche', alt:'Küchentisch und Kochinsel unter einer dunklen Holzdecke.'},
  'hof-b': {label:'Vor dem Haus', alt:'Hof mit Sonnenschirm und grünem Fensterladen im Schatten der Bäume.'},
  garten: {label:'Die Gartenseite', alt:'Blick durch die Bäume auf das Walmdach und die Gartenseite des Hauses.'}
}

export const rooms = {
  garten: {
    name:'Garten', guests:2, rate:118, image:'maulbeerzimmer', extra:'hof-b',
    description:'Das Zimmer Garten erreichen Sie ohne Stufen. Zu zweit zahlen Sie 118 € pro Nacht mit Frühstück.',
    detail:'Möchten Sie zum Beispiel wissen, wie breit die Zimmertür ist? Schreiben Sie Ihre Frage in den Entwurf.'
  },
  see: {
    name:'See', guests:2, rate:146, image:'zimmer', extra:'hof-a',
    description:'Im Zimmer See zahlen Sie zu zweit 146 € pro Nacht. Das Frühstück ist für Sie beide im Preis enthalten.',
    detail:'Das Zimmer Garten erreichen Sie stufenlos. Dort kostet die Nacht für Sie beide zusammen 118 € mit Frühstück.',
    alternatives:['garten']
  },
  dach: {
    name:'Dach', guests:1, rate:92, image:'garten', extra:'kueche',
    description:'Im Einzelzimmer Dach übernachten Sie für 92 € pro Nacht. Ihr Frühstück ist im Preis enthalten.',
    detail:'Im Zimmer Garten zahlen Sie zusammen 118 € pro Nacht, im Zimmer See 146 €. In beiden Preisen ist das Frühstück enthalten.',
    alternatives:['garten','see']
  }
}
