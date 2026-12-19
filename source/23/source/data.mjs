// Fictional, local demonstration data. Amounts are whole euros per seat.
export const capacity = 8
export const school = 'Kochschule Morgenrot, 1070 Wien'
export const photos = {
  werkbank: 'Eine bemehlte Hand hebt lange goldgelbe Bandnudeln vom Nudelbrett.',
  tisch: 'Eine Gabel dreht frische Tagliatelle mit Paradeisersauce und Basilikum auf.',
  ravioli: 'Frisch geschnittene Ravioli mit Salbeiblättern und Teigrad auf dem Nudelbrett.',
  schnitzel: 'Wiener Schnitzel mit Zitrone und einer Schüssel Erdäpfelsalat.',
  strudel: 'Ein Stück Apfelstrudel mit knusprigen Teigschichten und Staubzucker.',
  kueche: 'Durch die offene Tür fällt der Blick auf den Holztisch und die grün geflieste Küche.',
  kurs: 'Die Kursleiterin und zwei Gäste rollen gemeinsam frischen Nudelteig aus.',
  mittag: 'Am gemeinsamen Tisch wird eine Platte mit Ravioli weitergereicht.'
}

export const courses = [
  {
    key: 'pasta',
    slug: 'pasta-von-hand',
    name: 'Pasta von Hand',
    price: 68,
    vegetarian: true,
    hours: 3,
    images: ['ravioli', 'tisch', 'werkbank'],
    labels: ['Ravioli', 'Tagliatelle', 'Nudelteig'],
    line: 'Tagliatelle mit Paradeisersauce und Ricotta-Spinat-Ravioli in Salbeibutter.',
    intro: 'Du knetest deinen eigenen Nudelteig, schneidest Tagliatelle und füllst Ravioli mit Ricotta und Spinat. Dazu machen wir Paradeisersauce und Salbeibutter.',
    dishes: [
      ['Nudelteig für beide Gerichte', 'Weizenmehl, Hartweizengrieß, Eier, Olivenöl und Salz.'],
      ['Tagliatelle mit Paradeisersauce', 'Paradeiser, Knoblauch, Basilikum, Olivenöl, Salz, Pfeffer und Hartkäse mit mikrobiellem Lab.'],
      ['Ravioli in Salbeibutter', 'Ricotta mit mikrobiellem Lab, Blattspinat, Butter, Salbei, Zitrone, Muskat, Salz und Pfeffer.']
    ],
    allergens: 'Weizen (Gluten), Eier und Milch',
    slots: [
      {date: '2027-01-15', start: 18, free: 6},
      {date: '2027-01-23', start: 11, free: 2},
      {date: '2027-02-04', start: 18, free: 1},
      {date: '2027-02-20', start: 11, free: 8}
    ]
  },
  {
    key: 'wien',
    slug: 'wiener-klassiker',
    name: 'Wiener Klassiker',
    price: 82,
    vegetarian: false,
    hours: 4,
    images: ['schnitzel', 'strudel'],
    labels: ['Wiener Schnitzel', 'Apfelstrudel'],
    line: 'Wiener Schnitzel vom Kalb mit Erdäpfelsalat und selbst gezogenem Apfelstrudel.',
    intro: 'Du lernst, wie die Panier am Kalbsschnitzel Wellen wirft und wie du den Strudelteig hauchdünn ziehst. Die Erdäpfel für den Salat marinieren wir noch warm.',
    dishes: [
      ['Wiener Schnitzel', 'Kalbfleisch, Weizenmehl, Eier, Semmelbrösel aus Weizen, Butterschmalz, Petersilie, Zitrone und Salz.'],
      ['Erdäpfelsalat', 'Erdäpfel, rote Zwiebeln, Rindsuppe mit Sellerie, Apfelessig, Senf, Rapsöl, Schnittlauch, Salz und Pfeffer.'],
      ['Apfelstrudel', 'Äpfel, Weizenmehl, Wasser, Rapsöl, Butter, Semmelbrösel aus Weizen, ungeschwefelte Rosinen, Zucker, Zimt, Zitrone und Salz.']
    ],
    allergens: 'Weizen (Gluten), Eier, Milch, Sellerie und Senf',
    slots: [
      {date: '2027-01-16', start: 11, free: 4},
      {date: '2027-01-28', start: 17, free: 1},
      {date: '2027-02-06', start: 11, free: 5},
      {date: '2027-02-19', start: 17, free: 8}
    ]
  }
]

export const story = [
  {
    title: 'Unsere Kochschule in Neubau',
    image: 'kueche',
    body: 'Am großen Holztisch kochen wir mit bis zu acht Gästen. Dein Brett, eine Schürze und alle Zutaten liegen schon bereit. Vorkenntnisse brauchst du keine.'
  },
  {
    title: 'Wie dünn soll der Teig sein?',
    image: 'kurs',
    body: 'Den Strudelteig ziehen wir so dünn, dass du das Karomuster des Geschirrtuchs durch ihn siehst. Für Ravioli braucht der Teig noch genug Halt, damit die Füllung beim Kochen drinnen bleibt.'
  },
  {
    title: 'Zum Schluss wird aufgetischt',
    image: 'mittag',
    body: 'Für die letzte halbe Stunde decken wir gemeinsam den Tisch und essen, was wir gekocht haben. Wasser und hausgemachte Limonade sind dabei. Die Rezepte nimmst du mit nach Hause.'
  }
]
