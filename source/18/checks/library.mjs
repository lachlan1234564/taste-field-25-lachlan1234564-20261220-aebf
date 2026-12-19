// Run from the project directory with Node 22+. No packages required.
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

const L = runInNewContext(readFileSync('site/assets/library.js','utf8') + '\nLibrary;');
const initial = L.rows();
const get = (code,id) => L.rows(code).find(b => b.id === id);
const fields = items => {
  const { alle, late, soon, later, available, marked, extended } = L.summary(items);
  assert.equal(alle,late + soon + later);
  return [alle,late,soon,later,available,marked,extended];
};
const sum = (a,b) => a.map((x,i) => x + b[i]);
const total = state => {
  const rows = L.rows(state);
  const branches = Object.keys(L.branches).map(key => fields(rows.filter(b => b.branch === key)));
  const totals = fields(rows);
  assert.deepEqual(totals, sum(...branches));
  assert.equal(totals[0], 12);
  assert.deepEqual(branches.map(t => t[0]), [7,5]);
  return totals;
};

assert.equal(initial.length, new Set(initial.map(b => b.id)).size);
assert.deepEqual(total(L.clean), [12,2,4,6,9,0,0]);
assert.deepEqual(fields(initial.filter(b => b.branch === 'mitte')), [7,1,2,4,7,0,0]);
assert.deepEqual(fields(initial.filter(b => b.branch === 'nordstadt')), [5,1,2,2,2,0,0]);
assert.equal(L.date(0,'full'), 'Mittwoch, 17. Juni 2026');
assert.equal(L.date(-2), '15.06.2026');
assert.equal(L.date(12), '29.06.2026');
assert.equal(L.date(26,'iso'), '2026-07-13');
assert.equal(L.period(-1),'late');
assert.equal(L.period(0),'soon');
assert.equal(L.period(7),'soon');
assert.equal(L.period(8),'later');
for (const value of [null, 15, [], {}, '', 'bad', '123456789012', '".html'] ) {
  assert.equal(L.encode(L.rows(value)), L.clean);
}
const search = (q,branch = 'alle') => L.filter(initial,{q,branch,sort:'due',desc:false}).map(b=>b.id).join(',');
assert.equal(search('gross'), 'sommer');
assert.equal(search('GROSSE'), 'sommer');
assert.equal(search('sasa stanisic'),'herkunft');
assert.equal(search('Kafka'), 'verwandlung,prozess');
assert.equal(search('Kafka','mitte'), 'prozess');
assert.equal(search('KAfKA  Verwandlung'), 'verwandlung');
assert.equal(search('Austen','mitte'), '');
assert.equal(search('XXX'), '');

for (const entry of initial) {
  assert(existsSync(`site/assets/covers/${entry.id}.svg`));
  let state = L.clean;
  const old = get(state,entry.id);
  assert.equal(L.change(state,old,'undo'), null);
  while (!get(state,entry.id).blocked) {
    const before = get(state,entry.id);
    const afterState = L.change(state,before,'renew');
    const after = get(afterState,entry.id);
    assert.equal(after.count,before.count + 1);
    assert.equal(after.due,before.due + 14);
    assert.equal(after.start,before.start);
    assert.equal(after.branch,before.branch);
    assert.equal(L.change(afterState,before,'renew'),null);
    assert.equal(L.change(afterState,after,'undo'),state);
    assert.equal(L.change(state,before,'mark'),null);
    total(afterState);
    state = afterState;
  }
  const blocked = get(state,entry.id);
  assert.equal(L.change(state,blocked,'renew'),null);
  const marked = L.change(state,blocked,'mark');
  assert.equal(get(marked,entry.id).due,blocked.due);
  assert.equal(get(marked,entry.id).marked,true);
  assert.equal(L.change(marked,blocked,'mark'),null);
  assert.equal(L.change(marked,get(marked,entry.id),'mark'),state);
  assert.equal(total(marked)[5],1);
}

let ledger = L.clean;
for (const original of initial) {
  while (!get(ledger,original.id).blocked) {
    ledger = L.change(ledger,get(ledger,original.id),'renew');
    if (ledger.startsWith('1') && ledger.slice(1) === L.clean.slice(1)) {
      assert.deepEqual(total(ledger),[12,1,4,7,9,0,1]);
    }
    total(ledger);
  }
  ledger = L.change(ledger,get(ledger,original.id),'mark');
  total(ledger);
}
assert.equal(total(ledger)[4],0);
assert.equal(total(ledger)[5],12);
console.log('Passed loan dates, search, renewals, holds, limits, return marks, stale writes, undo and branch totals.');
