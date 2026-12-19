import {writeFile} from 'node:fs/promises'
import {courses, capacity, photos, school, story} from './data.mjs'

const output = new URL('../site/', import.meta.url)
const euro = n => `${n} €`
const countLabel = n => n === 1 ? '1 Platz' : `${n} Plätze`
const join = items => items.join('\n')
const path = course => `${course.slug}.html`
const attr = value => value.replaceAll('&','&amp;').replaceAll('"','&quot;')
const date = (slot, format = 'long') => {
  const day = new Date(`${slot.date}T12:00:00Z`)
  return day.toLocaleDateString('de-AT', {
    timeZone: 'Europe/Vienna', weekday: format, day: 'numeric',
    month: 'long', year: 'numeric'
  })
}
const hours = (c,s) => `${s.start}:00–${s.start + c.hours}:00 Uhr`
const appointments = courses.flatMap(c => c.slots.map(s => ({c,s})))
  .sort((x,y) => x.s.date.localeCompare(y.s.date))

const shapes = {
  down:'<path d="M12 3v17m-7-7 7 7 7-7"/>',
  back:'<path d="M20 12H4m7-7-7 7 7 7"/>',
  next:'<path d="M4 12h16m-7-7 7 7-7 7"/>',
  close:'<path d="M5 5l14 14M19 5 5 19"/>',
  plus:'<path d="M4 12h16m-8-8v16"/>',
  minus:'<path d="M4 12h16"/>',
  clock:'<circle cx="12" cy="12" r="9.4"/><path d="M12 6.5V12l4 2.4"/>',
  leaf:'<path d="M6.5 17.5C.5 7.5 13 5 21 3c.2 10-2 19.2-13 15M3 21l11.7-11"/>',
  calendar:'<rect x="3" y="5" width="18" height="16" rx="2.5"/><path d="M7.5 3v4m9-4v4M3 10.5h18M8 15h2m4 0h2"/>',
  pin:'<path d="M20 10c0 5.2-8 12-8 12S4 15.2 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.7"/>',
  persons:'<circle cx="9" cy="8" r="3.6"/><path d="M2.5 20v-1.4a6.5 5 0 0 1 13 0V20m0-15.5a3.4 3.4 0 0 1 0 6.8m2 2.7c2.5.7 4 2.6 4 5.6"/>',
  cutlery:'<path d="M8 3v7m-3-7v6c0 2 1 3 3 3s3-1 3-3V3M8 12v9m11 0V3c-4 1-4.5 6-4.5 11H19"/>',
  list:'<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 8h8m-8 4h8m-8 4h4"/>'
}
function icon(name) {
  if (!shapes[name]) throw Error(name)
  return `<svg class="icon icon-${name}" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${shapes[name]}</svg>`
}
function photo(name, {sizes='(max-width: 760px) 100vw, 46vw', priority=false, alt=photos[name], cls=''}={}) {
  if (!photos[name]) throw Error('Missing photo: '+name)
  const portrait = name==='werkbank' || name==='tisch'
  const widths=portrait?[560,1024]:[560,960,1536]
  const src=w=>`assets/images/${name}-${w}.webp`
  return `<img${cls ? ` class="${cls}"` : ''} src="${src(widths[1])}"
          srcset="${widths.map(w=>`${src(w)} ${w}w`).join(', ')}"
          sizes="${sizes}" width="${widths.at(-1)}" height="${portrait?1536:1024}"
          alt="${attr(alt)}" ${priority?'fetchpriority="high"':'loading="lazy"'} decoding="async">`
}
const drawing=(name, w, h, cls='illustration')=>`<img class="${cls}" src="assets/art/${name}.svg" alt="" width="${w}" height="${h}" aria-hidden="true">`
const brand=`<img src="assets/art/morgenrot.svg" alt="Morgenrot" width="218" height="40">`
function menu(page) {
  const home = page==='home'?'':'index.html'
  return `<nav class="menu" aria-label="Hauptmenü" data-ts-menu="Menü">
        <a class="wordmark" href="index.html" rel="home" aria-label="Morgenrot, Startseite">${brand}</a>
        <a href="${home}#kurse">Kochkurse</a>
        <a href="termine.html"${page==='calendar'?' aria-current="page"':''}>Termine</a>
        <a href="${home}#kochschule">Kochschule</a>
      </nav>`
}
function footer(page){
  const home=page==='home'?'':'index.html'
  return `<footer class="ts-end">
      <div class="footer-inner wrap">
        <div class="ts-identity">
          <a class="wordmark" href="index.html" aria-label="Morgenrot, Startseite">${brand}</a>
          <p>Kochschule in Wien, Neubau</p>
        </div>
        <nav aria-label="Kochkurse" class="ts-routes">
          <a href="${home}#kurse">Alle Kochkurse</a>
          ${join(courses.map(c=>`<a href="${path(c)}">${c.name}</a>`))}
        </nav>
        <nav class="ts-service" aria-label="Rund um den Kurs">
          <a href="termine.html">Alle Termine</a>
          <a href="${home}#kochschule">Unsere Kochschule</a>
          <a href="${home}#zutaten">Zutaten und Allergene</a>
        </nav>
        <a class="to-top" href="#anfang" aria-label="Nach oben">${icon('down')}</a>
        <p class="ts-terms">Demo mit erfundenen Kursdaten. Anfragen bleiben auf diesem Gerät.</p>
      </div>
    </footer>`
}
async function publish({file,title,description,page,contents}) {
  const home=page==='home'
  const css=['body','menu',...(home?['opening','chapter']:[]),...(page==='calendar'?[]:['scene']),'booking']
  const js=['menu',...(home?['chapter']:[]),...(page==='calendar'?[]:['scene']),'booking']
  const html=`<!doctype html>
<html lang="de-AT">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>${title} · Morgenrot</title>
    <meta name="description" content="${attr(description)}">
    <meta name="theme-color" content="#fff8e8">
    <meta name="robots" content="noindex,nofollow">
    <meta name="referrer" content="no-referrer">
    <meta http-equiv="Content-Security-Policy" content="default-src 'self' data:; script-src 'self'; style-src 'self' 'unsafe-inline'; font-src 'self' data:; img-src 'self' data:; connect-src 'none'; form-action 'none'; object-src 'none'; base-uri 'none'">
    <link rel="icon" href="assets/art/favicon.svg" type="image/svg+xml">
    <link rel="stylesheet" href="assets/fonts/font.css">
    ${css.map(s=>`<link rel="stylesheet" href="assets/css/${s}.css">`).join('\n    ')}
    <noscript><link rel="stylesheet" href="assets/css/static.css"></noscript>
    ${js.map(s=>`<script src="assets/js/${s}.js" defer></script>`).join('\n    ')}
  </head>
  <body class="${page}" id="anfang">
    <a class="skip" href="#${home?'offer':'inhalt'}">Zum Inhalt</a>
    ${home?'':`<header class="masthead wrap">${menu(page)}</header>`}
    <main id="inhalt">
      ${contents}
    </main>
    ${footer(page)}
  </body>
</html>
`
  await writeFile(new URL(file,output),html)
}

function facts(c, extended=false){
  return `<ul class="facts" aria-label="Kursinformationen">
        <li id="hours-${c.key}">${icon('clock')}${c.hours} Stunden</li>
        <li id="diet-${c.key}">${icon(c.vegetarian?'leaf':'cutlery')}${c.vegetarian?'Vegetarisch':'Mit Fleisch'}</li>
        ${extended?`<li>${icon('persons')}Max. ${capacity} Personen</li>`:''}
      </ul>`
}
function ingredients(c){
  return `<div class="ingredients">
        <p class="allergens">Enthält <strong>${c.allergens}</strong>.</p>
        <p class="shared">Wir nutzen dieselbe Küche für beide Kurse. Spuren weiterer Allergene sind möglich.</p>
        <dl>${join(c.dishes.map(([dish,items])=>`<div><dt>${dish}</dt><dd>${items}</dd></div>`))}</dl>
      </div>`
}
function stepper(n=1){
  return `<div class="quantity" data-quantity data-max="${capacity}" role="group" aria-label="Anzahl der Plätze">
          <button type="button" aria-label="Einen Platz weniger" data-delta="-1"${n===1?' disabled':''}>${icon('minus')}</button>
          <output data-count aria-live="polite" aria-atomic="true">${n}<span class="sr"> ${n===1?'Platz':'Plätze'}</span></output>
          <button type="button" aria-label="Einen Platz mehr" data-delta="1">${icon('plus')}</button>
        </div>`
}
function listing({c,s},calendar=false) {
  const availability = `available-${c.key}-${s.date}`
  return `<li class="slot" data-course="${c.key}" data-free="${s.free}" data-unit="${c.price}">
          <time datetime="${s.date}T${s.start}:00">${date(s,'short')} <span>${hours(c,s)}</span></time>
          <div class="slot-course">
            ${calendar?photo(c.images[0],{sizes:'100px',alt:''}):''}
            <div><strong>${c.name}</strong>
              <span>${c.vegetarian?'Vegetarisch':'Mit Fleisch'} · ${euro(c.price)} pro Person</span>
            </div>
          </div>
          <div class="remaining" id="${availability}">${countLabel(s.free)} frei${calendar?' <span data-sum></span>':''}</div>
          <a class="outline-button" href="${path(c)}?termin=${s.date}&amp;plaetze=1" aria-label="Termin wählen, ${c.name}, ${date(s)}, ${hours(c,s)}" aria-describedby="${availability}">Termin wählen</a>
          ${calendar?'<span class="unavailable" hidden>Zu wenige Plätze</span>':''}
        </li>`
}

function card(c){
  return `<article class="course-card">
          <a class="course-open" href="${path(c)}" aria-labelledby="title-${c.key} visit-${c.key}" aria-describedby="price-${c.key} hours-${c.key} diet-${c.key}">
            <div class="crop">${photo(c.images[0])}</div>
            <div class="card-heading">
              <h3 class="ts-title" id="title-${c.key}">${c.name}</h3>
              <span class="price" id="price-${c.key}"><strong>${euro(c.price)}</strong> pro Person</span>
            </div>
            ${facts(c)}
            <p>${c.line}</p>
            <span class="text-link" id="visit-${c.key}">Kurs ansehen</span>
          </a>
        </article>`
}
function chapter(){
  return `<div class="school" data-taste-chapter="field" id="kochschule">
        ${join(story.map((s,i)=>`<section class="school-step wrap">
          <div class="tc-art">${photo(s.image,{sizes:'(max-width: 760px) 100vw, 55vw'})}</div>
          <div class="tc-copy">
            <h2 class="ts-title">${s.title}</h2>
            <p>${s.body}</p>
            ${i===0?`<p class="location">${icon('pin')}1070 Wien, Neubau</p>`:''}
          </div>
        </section>`))}
      </div>`
}

function pantry(){
  return `<section class="piece-7 pantry wrap" id="zutaten" aria-labelledby="pantry-title">
        <div class="work">${drawing('tomaten',196,126)}</div>
        <div class="action">
          <h2 id="pantry-title" class="ts-title">Zutaten und Allergene</h2>
          <p>Hier siehst du für jedes Gericht, womit wir kochen.</p>
          ${join(courses.map(c=>`<details class="fold">
            <summary>${c.name}${icon('plus')}</summary>
            ${ingredients(c)}
            <a class="text-link" href="${path(c)}">Zum Kurs „${c.name}“</a>
          </details>`))}
        </div>
      </section>`
}

function planner() {
  return `<section class="piece-8 planner wrap" data-planner aria-labelledby="size-title">
        <div class="work" data-taste-scene="cut" role="group" aria-label="Gerichte aus den Kursen">
          <div class="scene-stage">
            ${photo('tisch',{sizes:'(max-width: 760px) 100vw, 38vw'})}
            ${photo('strudel',{sizes:'(max-width: 760px) 100vw, 38vw'})}
          </div>
          <div class="scene-controls" role="group" aria-label="Gericht anzeigen">
            <button type="button" aria-pressed="true" data-view="0">Tagliatelle</button>
            <button type="button" aria-pressed="false" data-view="1">Apfelstrudel</button>
          </div>
        </div>
        <div class="context">
          <h2 class="ts-title" id="size-title">Wie viele kochen mit?</h2>
          <p class="interactive">Wähle die Anzahl der Plätze und vergleiche die Preise für deine Gruppe.</p>
          <noscript><p>Hier siehst du die Gesamtpreise für zwei Personen.</p></noscript>
          ${stepper(2)}
        </div>
        <div class="action">
          <div data-totals aria-live="polite">
            ${join(courses.map(c=>`<div class="mini-sum" data-unit="${c.price}"><span>${c.name}</span><strong data-sum>${euro(2*c.price)}</strong></div>`))}
          </div>
          <a class="ts-button" data-plan-link href="termine.html?plaetze=2">${icon('calendar')}<span>Termine für 2 Plätze</span></a>
          <noscript><a class="ts-button" href="termine.html">Alle Termine ansehen</a></noscript>
        </div>
      </section>`
}
await publish({
  file:'index.html',page:'home',title:'Kochkurse in Wien',
  description:'Koche in einer kleinen Gruppe in Wien-Neubau. Vegetarische Pasta von Hand um 68 € oder Wiener Klassiker um 82 € pro Person. Zutaten und Termine ansehen.',
  contents:`<section class="ts-courtyard" aria-labelledby="offer">
        ${menu('home')}
        <div class="work flank">
          ${photo('werkbank',{sizes:'(max-width: 760px) 100vw, (max-width: 1100px) 48vw, 40vw',priority:true})}
        </div>
        <div class="intro">
          ${drawing('sonnentopf',172,134,'sun')}
          <h1 class="title ts-title" id="offer">Kochkurse<br>in Wien</h1>
          <p class="context">Frische Pasta oder Wiener Klassiker?<br>Koch mit uns ab 68 € pro Person.</p>
          <div class="action"><a href="#kurse" class="ts-button">Kurse entdecken ${icon('down')}</a></div>
        </div>
        <div class="other flank">
          ${photo('tisch',{sizes:'(max-width: 760px) 100vw, (max-width: 1100px) 48vw, 40vw',priority:true})}
        </div>
      </section>
      <div class="ts-flow">
        <section class="piece-2 offers wrap" id="kurse" aria-labelledby="courses">
          <h2 id="courses" class="heading ts-title">Unsere Kochkurse</h2>
          <div class="work cards">
            ${join(courses.map(card))}
          </div>
        </section>
        <section class="piece-3 dates wrap" id="termine" aria-labelledby="upcoming">
          <h2 id="upcoming" class="heading ts-title">Die nächsten Termine</h2>
          <ul class="records listings">
            ${join(appointments.slice(0,3).map(a=>listing(a)))}
          </ul>
          <a class="ts-button" href="termine.html">${icon('calendar')}Alle Termine ansehen</a>
        </section>
      </div>
      ${chapter()}
      <div class="ts-flow">
        ${pantry()}
        ${planner()}
      </div>`
})

await publish({
  file:'termine.html',page:'calendar',title:'Alle Termine',
  description:'Vergleiche die Kurstermine in Wien. Wähle einen Kochkurs und die Anzahl der Plätze, um freie Termine und den Gesamtpreis zu sehen.',
  contents:`<section class="schedule wrap" aria-labelledby="schedule-title" data-calendar>
        <header class="schedule-heading">
          <h1 class="ts-title" id="schedule-title">Alle Termine</h1>
          <p>Wir kochen in kleinen Gruppen mit bis zu acht Personen in Wien-Neubau.</p>
        </header>
        <div class="filters">
          <fieldset class="course-filter">
            <legend class="sr">Kochkurs</legend>
            <label><input type="radio" name="kurs" value="alle" checked><span>Alle Kurse</span></label>
            ${join(courses.map(c=>`<label><input type="radio" name="kurs" value="${c.key}"><span>${c.name}</span></label>`))}
          </fieldset>
          <div class="people"><span>Plätze</span>${stepper()}</div>
        </div>
        <p data-results aria-live="polite" aria-atomic="true">${appointments.length} Termine für 1 Platz</p>
        <noscript>Um die Anzeige nach Kurs und Plätzen zu filtern, aktiviere bitte JavaScript.</noscript>
        <ul class="listings">
          ${join(appointments.map(a=>listing(a,true)))}
        </ul>
        <p class="times-note">Alle Uhrzeiten gelten für Wien. Auf der Kursseite kannst du die Zutaten prüfen und deine Auswahl ändern.</p>
      </section>`
})

function gallery(c) {
  return `<div class="course-gallery" data-taste-scene="cut" role="group" aria-label="Bilder zum Kurs">
          <div class="scene-stage">
            ${join(c.images.map((n,i)=>photo(n, {priority:i===0,sizes:'(max-width: 880px) 100vw, 50vw'})))}
          </div>
          <div class="scene-controls" role="group" aria-label="Bild auswählen">
            ${join(c.labels.map((label,i)=>`<button type="button" aria-pressed="${i===0}" data-view="${i}">${photo(c.images[i],{sizes:'54px',alt:''})}<span>${label}</span></button>`))}
          </div>
        </div>`
}
function review(c){
  return `<dialog aria-labelledby="review-heading" class="review" data-review>
          <div class="review-inner">
            <div class="review-heading">
              <button type="button" data-close class="close" aria-label="Vorschau schließen">${icon('close')}</button>
              <h2 id="review-heading" class="ts-title" tabindex="-1" autofocus>Deine Anfrage</h2>
              <p class="demo-message" data-preview>In dieser Demo wird nichts verschickt oder reserviert.</p>
              <p class="demo-message" hidden data-finished role="status">Die Simulation ist abgeschlossen. Es wurde nichts verschickt oder reserviert.</p>
            </div>
            <div class="review-body" tabindex="0" role="region" aria-label="Kurs, Kosten und Zutaten">
              <div class="review-selection">
                <div class="receipt">
                  ${photo(c.images[0],{sizes:'110px',alt:''})}
                  <div><h3>${c.name}</h3><span>${c.vegetarian?'Vegetarisch':'Mit Fleisch'} · ${c.hours} Stunden</span></div>
                </div>
                <p class="address">${icon('pin')}${school}</p>
                <dl class="recap">
                  <div><dt>Termin</dt><dd data-date-text></dd></div>
                  <div><dt>Uhrzeit</dt><dd data-time-text></dd></div>
                  <div><dt data-seats-text>Plätze</dt><dd data-calculation></dd></div>
                  <div><dt>Gesamt</dt><dd data-total></dd></div>
                </dl>
              </div>
              <div class="review-food">
                <h3>Zutaten und Allergene</h3>
                ${ingredients(c)}
              </div>
            </div>
            <div class="review-actions">
              <button type="button" class="text-link" data-close data-edit>Auswahl ändern</button>
              <button type="button" class="ts-button" data-simulate>Anfrage simulieren</button>
              <a href="index.html#kurse" class="ts-button" data-finish-link hidden>Zurück zu den Kursen</a>
            </div>
          </div>
        </dialog>`
}
function option(c,s,index){
  return `<label class="date-choice">
              <input type="radio" name="termin" value="${s.date}" data-free="${s.free}"${index===0?' checked':''}>
              <span class="when">
                <time datetime="${s.date}T${s.start}:00" data-long="${date(s)}">${date(s,'short')}</time>
                <span class="time">${hours(c,s)}</span>
              </span>
              <span class="free">${countLabel(s.free)} frei</span>
            </label>`
}
function booking(c){
  return `<section class="booking" aria-label="Termin und Plätze" data-course-booking data-unit="${c.price}" data-course="${c.key}">
          <div class="people">
            <div><h2>Plätze</h2><span>${euro(c.price)} pro Person</span></div>
            ${stepper()}
          </div>
          <p class="notice" data-notice role="status"></p>
          <fieldset class="date-options">
            <legend><span class="interactive">Termin wählen</span><noscript>Alle Kurstermine</noscript></legend>
            <div class="date-list">${join(c.slots.map((s,i)=>option(c,s,i)))}</div>
          </fieldset>
          <details class="fold ingredients-toggle" id="zutaten">
            <summary>${icon('list')}Zutaten und Allergene ${icon('plus')}</summary>
            ${ingredients(c)}
          </details>
          <div class="total" aria-live="polite" aria-atomic="true">
            <div><strong>Gesamt</strong><span data-calculation>1 × ${euro(c.price)}</span></div>
            <strong data-total>${euro(c.price)}</strong>
          </div>
          <button class="ts-button" type="button" data-prepare>Anfrage vorbereiten</button>
          <p class="demo-message">Demo. Es wird nichts versendet oder reserviert.</p>
          <noscript>Bitte aktiviere JavaScript, um den Preis zu berechnen und die Anfrage zu simulieren.</noscript>
          ${review(c)}
        </section>`
}
for (const course of courses){
  const other=courses.find(c=>c!==course)
  await publish({
    file:path(course),page:'detail',
    title:`${course.name} – Kochkurs in Wien`,
    description:`${course.line} ${course.hours} Stunden in der Kochschule Morgenrot um ${euro(course.price)} pro Person. Alle Zutaten und Termine im Überblick.`,
    contents:`<div class="wrap">
      <a class="back-link" href="index.html#kurse">${icon('back')}Alle Kochkurse</a>
      <article class="detail-layout" aria-labelledby="course-title">
        <div class="showcase">
          ${gallery(course)}
          <div class="studio-meta">
            <p>${icon('pin')}${school}</p>
            <p>Schürze, Zutaten, Getränke, gemeinsames Essen und die Rezepte für zu Hause sind im Preis enthalten.</p>
          </div>
        </div>
        <div class="detail-copy">
          <h1 class="ts-title" id="course-title">${course.name}</h1>
          ${facts(course,true)}
          <p class="description">${course.intro}</p>
          <a class="text-link" data-ingredients-link href="#zutaten">Zutaten ansehen</a>
          ${booking(course)}
        </div>
      </article>
      <aside class="also">
        <a href="${path(other)}" data-alternate>
          ${photo(other.images[0],{sizes:'125px',alt:''})}
          <div><span>Unser zweiter Kochkurs</span><strong>${other.name}</strong><span>${other.vegetarian?'Vegetarisch':'Mit Fleisch'} · ${euro(other.price)} pro Person</span></div>
          ${icon('next')}
        </a>
      </aside>
    </div>`
  })
}

console.log('Wrote four pages to site/')
