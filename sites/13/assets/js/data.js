/* The same local catalogue feeds the static pages and the appointment picker. */
(() => {
  const services = {
    schnitt: {
      name: 'Haarschnitt', price: 34, minutes: 30, image: 'schnitt',
      detail: 'Wir schneiden mit Schere oder Maschine und zeigen dir, wie du die Haare zu Hause stylst.'
    },
    bart: {
      name: 'Haarschnitt + Bart', price: 48, minutes: 45, image: 'bart',
      detail: 'Zum Haarschnitt trimmen wir deinen Bart und rasieren die Konturen an Wangen und Hals.'
    }
  };
  const team = {
    toni: {
      name: 'Toni', specialty: 'Locken & fließende Übergänge',
      bio: 'Bei Locken schaue ich zuerst, wie sie trocken fallen. Dann kürze ich sie Strähne für Strähne. An den Seiten setze ich den Übergang so tief, dass die Wellen oben ihre Form behalten.',
      work: 'locken'
    },
    malik: {
      name: 'Malik', specialty: 'Scherenschnitte & Bärte',
      bio: 'Ich schneide die Haare am liebsten mit der Schere. Beim Bart achte ich darauf, wie er am Kinn und an den Wangen wächst. So kann ich die Kanten sauber ziehen und trotzdem die Fülle erhalten.',
      work: 'kontur'
    }
  };
  const address = 'Kammgasse 7, 50823 Köln-Ehrenfeld';
  const formatPrice = key => services[key].price + '\u00a0€';
  const duration = key => services[key].minutes + '\u00a0Min.';

  // Use the civil day in Cologne regardless of the device's location or DST.
  const dateFormat = options => new Intl.DateTimeFormat('de-DE', { ...options, timeZone: 'UTC' });
  const atNoon = day => new Date(day + 'T12:00:00Z');
  const iso = date => date.toISOString().slice(0, 10);
  const today = () => {
    const parts = new Intl.DateTimeFormat('de-DE', {
      timeZone: 'Europe/Berlin', year: 'numeric', month: '2-digit', day: '2-digit'
    }).formatToParts(new Date());
    return ['year', 'month', 'day'].map(prop => parts.find(x => x.type === prop).value).join('-');
  };
  const formatDay = (day, options = {weekday: 'long', day: 'numeric', month: 'long'}) =>
    dateFormat(options).format(atNoon(day));
  function daysAfter(start = today(), count = 30) {
    const day = atNoon(start);
    const days = [];
    while (days.length < count) {
      day.setUTCDate(day.getUTCDate() + 1);
      const id = iso(day);
      if (day.getUTCDay() < 2 || ['12-24','12-25','12-26','12-31','01-01'].includes(id.slice(5))) continue;
      days.push(id);
    }
    return days;
  }
  const clock = minutes => [Math.floor(minutes / 60), minutes % 60].map(n => String(n).padStart(2,'0')).join(':');
  const finish = (time, service) => {
    const [h,m] = time.split(':').map(Number);
    return clock(h * 60 + m + services[service].minutes);
  };

  // A deterministic set of demonstration slots. No network or user data.
  function slots(day, service, barber) {
    const date = atNoon(day);
    const seed = Math.floor(date.getTime() / 86400000);
    const close = (date.getUTCDay() === 6 ? 16 : 19) * 60;
    const available = [];
    const picks = barber === 'alle' ? Object.keys(team) : [barber];
    for (let hour = 10; hour * 60 < close; hour++) {
      const offset = (seed + hour * 7) % 4;
      const start = hour * 60 + offset * 15;
      const names = picks.filter(name => {
        const pattern = (seed * 7 + hour * 3 + (name === 'toni' ? 2 : 0)) % 7;
        return pattern !== 0 && pattern !== 4 && (pattern !== 2 || service === 'schnitt');
      });
      if (names.length && start + services[service].minutes <= close) {
        available.push({ time: clock(start), person: names[(seed + hour) % names.length] });
      }
    }
    return available;
  }
  globalThis.Salon = {services, team, address, formatPrice, duration, today, formatDay, daysAfter, slots, finish};
})();
