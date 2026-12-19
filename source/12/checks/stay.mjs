import {launch,assert,wait} from './browser.mjs';

const hosted = process.argv.includes('--hosted');
const screenshots = process.argv.includes('--shots');
const browser = await launch({hosted});
const year = new Date().getUTCFullYear() + 2;
const march = s => s + '.03.' + year;

async function flow(width,height,reduced) {
  const t = await browser.context(width,height,{reduced});
  const {js,tap,go,ready,until,text,value,input,key,focus,visible,focused} = t;
  const capture = name => screenshots ? t.shot(width + '-' + name) : null;
  const selected = async room => {
    await until(id => document.querySelector('[data-detail]')?.getAttribute('href').startsWith(id + '.html') &&
          document.querySelector('[data-detail-label]').textContent.toLowerCase().includes(id) &&
          document.querySelector('.room-photo').dataset.picture === Ufer.rooms[id].photo,room);
    assert.equal(await value('#zimmerwahl'),room);
  };
  const total = async (amount,count) => {
    assert.equal(await text('[data-price]'),amount + ' €');
    assert.equal(await text('[data-price-label]'),`Gesamtpreis für ${count} ${count === 1 ? 'Nacht' : 'Nächte'}`);
  };
  try {
    await go('index.html');
    assert.equal(await js(()=>document.documentElement.lang),'de-AT');
    await selected('garten');
    if (width<600) {
      await tap('.nav-toggle');
      assert(await visible('.menu'));
      await capture('menu');
      await key('Escape');
      assert(!(await visible('.menu')));
      assert(await focused('.nav-toggle'));
    }
    await tap('[data-gallery] [data-back]');
    await until(()=>document.querySelector('[data-gallery] [data-counter]').textContent === '6 / 6');
    await tap('[data-show-all]');
    assert(await visible('#bilder[open]'));
    await key('ArrowRight');
    await until(()=>document.querySelector('#bilder [data-counter]').textContent === '1 / 6');
    await capture('gallery');
    await tap('[data-thumb="kueche"]');
    await until(()=>document.querySelector('#bilder [data-counter]').textContent === '5 / 6');
    await key('Escape');
    assert(await focused('[data-show-all]'),'gallery focus return');
    await until(()=>document.querySelector('[data-gallery] [data-counter]').textContent === '5 / 6');
    await tap('.intro a');
    await until(()=>location.hash === '#zimmer');
    await capture('choose');
    await tap('.room-rates label:has(input[value="dach"])');
    await selected('dach');
    await tap('.room-rates label:has(input[value="see"])');
    await selected('see');
    await capture('see');
    if (width>=600) {
      await focus('.room-rates [value=see]');
      await key('ArrowLeft');
      await selected('garten');
      await key('ArrowRight');
      await selected('see');
    }
    // Rapid reversals should not show an old photo when decoding finishes.
    await js(()=>['garten','see','dach','see'].forEach(v=>document.querySelector('.room-rates input[value="'+v+'"]').click()));
    await selected('see');
    await tap('[data-add-question=fruehstueck]');
    assert(await js(()=>document.querySelector('[name=frage][value=fruehstueck]').checked));
    await tap('.room-actions [data-detail]');
    await ready('see.html');
    assert.equal(await text('h1'),'Zimmer See');
    await input('#anreise',march('26'));
    await input('#abreise',march('29'));
    await key('Tab');
    await total(438,3);
    await capture('detail');
    await tap('.other-options [data-room-link="garten"]');
    await ready('garten.html');
    assert.equal(await value('#anreise'),march('26'));
    await total(354,3);
    await tap('.detail-task [data-stay-link]');
    await ready('anfrage.html');
    assert.equal(await value('#abreise'),march('29'));
    assert.equal(await value('#zimmerwahl'),'garten');
    assert(await js(()=>document.querySelector('[name=frage][value=fruehstueck]').checked));
    await total(354,3);
    await tap('[name=frage][value=ankunft]');
    await input('#name','Alex Beispiel');
    await input('#nachricht','Wir kommen mit dem Zug.');
    await tap('#erstellen');
    assert(await visible('#entwurf'));
    assert(await focused('#draft-heading'));
    const draft = await value('#anfragetext');
    for(const phrase of ['stufenlos','Garten','zwei Personen','3 Nächte','354 €','Frühstück','Ab wann gibt es Frühstück?', 'Zug.', 'Alex Beispiel']) {
      assert(draft.includes(phrase),draft + ' missing ' + phrase);
    }
    const privateInfo = await js(()=> location.href + JSON.stringify(sessionStorage) + JSON.stringify(localStorage));
    assert(!/Alex|Zug/.test(privateInfo),'personal details leaked into state');
    await capture('draft');
    await tap('#kopieren');
    assert.equal(await js(()=>window.copiedText),draft);
    await js(()=>window.refuseCopy=true);
    await tap('#kopieren');
    assert((await text('.copy-status')).includes('markiert'));
    assert.equal(await js(()=>document.getElementById('anfragetext').selectionEnd),draft.length);
    await tap('#bearbeiten');
    assert(await visible('#planung'));
    assert.equal(await value('#name'),'Alex Beispiel');
    await js(()=>{const s = document.getElementById('zimmerwahl'); s.value='dach'; s.dispatchEvent(new Event('change',{bubbles:true}));});
    await total(276,3);
    await input('#abreise',march('27'));
    await total(92,1);
    await input('#nachricht','Ich komme mit dem Zug.');
    await tap('#erstellen');
    const edited = await value('#anfragetext');
    for (const phrase of ['Zimmer Dach','eine Person','92 €','1 Nacht','kann ich','Ich komme','Alex Beispiel']) assert(edited.includes(phrase),edited);
    assert(!/stufenlos|Garten|354/.test(edited));
    await tap('#bearbeiten');
    await tap('.request-page .back-link');
    await ready('index.html');
    await selected('dach');
    await total(92,1);
    await tap('.room-actions a[href="#reisezeit"]');
    await capture('planner');
    await tap('[data-change-dates]');
    assert(await visible('#anreise'));
    assert.equal(await value('#abreise'),march('27'));
    await tap('.ts-terms a');
    await ready('bildnachweise.html');
    await tap('.credits button[data-picture="garten"]');
    await until(()=>document.querySelector('#bilder [data-stage] img')?.naturalWidth > 0);
    await tap('#bilder [data-close]');
    await tap('.masthead .quick');
    await ready('anfrage.html');
    await total(92,1);
    assert.equal(await value('#zimmerwahl'),'dach');
    assert.equal(await value('#name'),'');
    assert.equal(await value('#nachricht'),'');
    assert.deepEqual(t.errors,[]);
    console.log('PASS',width,'gallery, selection, room details, prices, copy, fallback, edit, state and privacy');
  } catch(e) {
    console.error('Failing page',await js(()=>location.href),t.errors);
    await t.shot('failure-'+width);
    throw e;
  } finally {await t.close();}
}

async function calendar(width,height) {
  const t = await browser.context(width,height);
  const {go,tap,key,js,until,text,value,visible,input,focused} = t;
  try {
    await go('anfrage.html?zimmer=see');
    await tap('#erstellen');
    assert(await visible('#anreise-fehler') && await visible('#abreise-fehler'));
    assert(await focused('#anreise'));
    await input('#anreise','31.02.'+year);
    await input('#abreise',march('01'));
    await tap('#erstellen');
    assert((await text('#anreise-fehler')).includes('gültiges'));
    await input('#anreise','31.01.2000');
    await tap('#erstellen');
    assert((await text('#anreise-fehler')).includes('Vergangenheit'));
    await input('#anreise',march('01'));
    await tap('#erstellen');
    assert(!await visible('#entwurf'));
    assert((await text('#abreise-fehler')).includes('nach'));
    await input('#anreise',march('03'));
    await tap('#erstellen');
    assert(await focused('#abreise'));
    await input('#anreise','0103'+year);
    await input('#abreise',year+'-03-03');
    await key('Tab');
    assert.equal(await value('#anreise'),march('01'));
    assert.equal(await value('#abreise'),march('03'));
    assert.equal(await text('[data-price]'),'292 €');
    await tap('[data-calendar=abreise]');
    if(screenshots) await t.shot(width+'-calendar');
    assert(await visible('#kalender'));
    await key('ArrowRight');
    await key('Enter');
    assert.equal(await value('#abreise'),march('04'));
    assert.equal(await text('[data-price]'),'438 €');
    assert(await focused('[data-calendar=abreise]'));
    await tap('[data-calendar=anreise]');
    await tap('#kalender [data-next]');
    await tap('#kalender [data-previous]');
    await key('Escape');
    assert(await focused('[data-calendar=anreise]'));
    await tap('[data-calendar=anreise]');
    const choose = await js(()=>Ufer.date.read(document.getElementById('anreise').value)+3);
    await tap('button[data-day="'+choose+'"]');
    assert((await text('#kalender-titel')).startsWith('Abreise'));
    assert.equal(await js(()=>document.querySelectorAll('.calendar-days button:disabled').length),4);
    await tap('button[data-day="'+(choose+3)+'"]');
    assert(!await visible('#kalender'));
    assert.equal(await value('#abreise'),march('07'));
    assert.equal(await text('[data-price]'),'438 €');
    await tap('[data-calendar=anreise]');
    await tap('#kalender [data-clear]');
    assert.equal(await value('#anreise'),'');
    await tap('[data-calendar=abreise]');
    await tap('#kalender [data-clear]');
    await tap('[data-calendar=anreise]');
    await tap('#kalender [data-first]');
    await until(()=>document.getElementById('kalender-titel').textContent.includes('Abreise'));
    await tap('#kalender [data-first]');
    assert.equal(await text('[data-price]'),'146 €');
    assert((await text('[data-price-label]')).includes('1 Nacht'));
    await tap('#erstellen');
    assert(await visible('#entwurf'));
    assert((await value('#anfragetext')).includes('Zimmer See'));
    assert.deepEqual(t.errors,[]);
    console.log('PASS',width,'empty, invalid, past and reversed dates, ISO input, calendar, keyboard, one night');
  } catch(e) {
    console.error('Calendar',await js(()=>location.href),t.errors);
    await t.shot('failure-'+width+'-calendar');
    throw e;
  } finally {await t.close();}
}

try {
  console.log(hosted?'Checking nested loopback path':'Checking direct files');
  for(const [w,h,r] of [[1440,900,false],[390,844,true]]) {
    await flow(w,h,r);
    await calendar(w,h);
  }
} finally { await browser.close(); }

