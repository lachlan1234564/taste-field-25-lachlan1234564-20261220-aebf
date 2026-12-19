/* Run with node --test checks/site.mjs. Uses only the Node standard library. */
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, readdirSync, statSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {join} from 'node:path';
import '../site/assets/js/data.js';
import home from '../src/home.mjs';
import team from '../src/team.mjs';
import termin from '../src/termin.mjs';

const base = fileURLToPath(new URL('../site/', import.meta.url));
const source = { 'index.html':home,'team.html':team,'termin.html':termin };
const { services, daysAfter, slots, finish, formatPrice, formatDay } = Salon;
const files = readdirSync(base,{recursive:true}).filter(f=>statSync(join(base,f)).isFile());
const read = rel => readFileSync(join(base,rel),'utf8');

test('All exported HTML matches the editable source', () => {
  for (const [name,html] of Object.entries(source)) {
    assert.equal(read(name),html,name);
    assert.match(html,/<html lang="de">/);
    assert.equal((html.match(/<h1\b/g)||[]).length,1);
    const ids=[...html.matchAll(/ id="([^"]+)"/g)].map(item=>item[1]);
    assert.equal(ids.length, new Set(ids).size, 'duplicate id on '+name);
    for (const [,item] of html.matchAll(/aria-(?:labelledby|controls|describedby)="([^"]+)"/g)) {
      for (const id of item.split(' ')) assert(ids.includes(id),name+': missing id '+id);
    }
    for (const [tag] of html.matchAll(/<img\b[^>]*>/g)) {
      assert.match(tag,/\balt="/); assert.match(tag,/\bwidth="/); assert.match(tag,/\bheight="/);
    }
  }
});

test('Every static page, asset, image candidate and fragment resolves under a subfolder', () => {
  function verify(page,input) {
    if (input.startsWith('data:')) return;
    assert(!/^(?:[a-z]+:|[/\\])/i.test(input),input);
    const root = new URL('https://example.invalid/test/site/');
    const example = new URL(input,new URL(page,root));
    assert(example.href.startsWith(root.href),input);
    const file=decodeURIComponent(example.pathname.slice(root.pathname.length));
    assert(files.includes(file),page+' -> '+file);
    if (example.hash) assert(read(file).includes('id="'+example.hash.slice(1)+'"'),file+example.hash);
  }
  for (const file of files.filter(f=>f.endsWith('.html'))) {
    const html=read(file);
    for (const [,url] of html.matchAll(/\b(?:src|href)="([^"]*)"/g)) verify(file,url);
    for (const [,list] of html.matchAll(/\bsrcset="([^"]+)"/g)) {
      for (const candidate of list.split(',')) verify(file,candidate.trim().split(' ')[0]);
    }
    assert.doesNotMatch(html,/<(?:form|iframe|embed|object|video)\b|\b(?:action|formaction|ping)=/i);
  }
  for (const file of files.filter(f=>f.endsWith('.css'))) {
    for (const [,url] of read(file).matchAll(/url\(["']?([^)"']+)/g)) verify(file,url);
  }
  for (const file of files.filter(f=>f.endsWith('.js'))) {
    assert.doesNotMatch(read(file),/\bfetch\(|XMLHttpRequest|sendBeacon|WebSocket|\bhttps?:\/\/|document\.cookie/);
  }
});

test('The menu and planner agree on the two fixed prices', () => {
  assert.equal(services.schnitt.price,34);
  assert.equal(services.bart.price,48);
  assert.equal(services.bart.minutes-services.schnitt.minutes,15);
  for (const key of Object.keys(services)) {
    assert(home.includes(formatPrice(key)));
    assert(termin.includes(formatPrice(key)));
    assert(home.includes('termin.html?leistung='+key));
  }
  assert(home.includes('team.html') && team.includes('termin.html?barbier=toni') && team.includes('termin.html?barbier=malik'));
});

test('All demonstration dates and times stay inside opening hours and match a barber', () => {
  const days=daysAfter('2026-01-01',450);
  assert.equal(days.length,450);
  const minutes = time => {const [h,m] = time.split(':').map(Number);return 60*h+m;};
  for (const [i,day] of days.entries()) {
    const weekday=new Date(day+'T12:00:00Z').getUTCDay();
    assert(weekday>=2 && weekday<=6);
    if (i>0) assert(days[i-1]<day);
    for (const service of ['schnitt','bart']) {
      const byPerson = ['toni','malik'].flatMap(name=>slots(day,service,name));
      for (const barber of ['toni','malik','alle']) {
        const times=slots(day,service,barber);
        assert(times.length>=1);
        assert.equal(new Set(times.map(slot=>slot.time)).size,times.length);
        for (const {person,time} of times) {
          assert(byPerson.some(slot=>slot.time===time && slot.person===person));
          assert(barber==='alle' || barber===person);
          assert(minutes(time)>=600);
          const end=minutes(finish(time,service));
          assert.equal(end-minutes(time), services[service].minutes);
          assert(end<=(weekday===6?16:19)*60);
        }
      }
    }
  }
  assert.equal(formatDay('2027-01-02'),'Samstag, 2. Januar');
  assert.deepEqual(daysAfter('2026-12-23',3),['2026-12-29','2026-12-30','2027-01-02']);
  assert.deepEqual(daysAfter('2027-03-27',2),['2027-03-30','2027-03-31']);
});
