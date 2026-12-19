// Run with node --test checks/calendar.test.mjs. No packages or network required.
import test from 'node:test';
import assert from 'node:assert/strict';
import '../site/assets/js/calendar.js';

const { repairs, time, range, diary, localDay, starts, available, valid, link } = globalThis.Bellwether;
const example = diary(new Date('2026-12-19T12:00:00Z'));
const tuesday = example[0][0];

test('Prices, durations and time format agree with the brief', () => {
  assert.deepEqual(repairs.check, { name: 'Safety check', cost: 25, duration: 30 });
  assert.deepEqual(repairs.service, { name: 'Service', cost: 72, duration: 90 });
  assert.equal(range(570, 'check'), '09:30–10:00');
  assert.equal(range(930, 'service'), '15:30–17:00');
});

test('A job may finish at lunch, a booking boundary or closing time', () => {
  assert.deepEqual(starts(540, 750, [[630, 660]], 90), [540, 660]);
  assert.deepEqual(starts(540, 750, [[629, 661]], 90), []);
  assert.deepEqual(starts(540, 570, [], 30), [540]);
  assert.deepEqual(starts(540, 569, [], 30), []);
  assert.deepEqual(starts(540, 750, [[540, 750]], 30), []);
  assert.deepEqual(starts(540, 750, [[560, 565], [570, 750]], 30), []);
});

test('Short open gaps remain available only for inspections', () => {
  assert.equal(tuesday.key, '2026-12-22');
  assert.deepEqual(tuesday.slots.service.map(time), ['09:00', '13:30', '15:30']);
  assert.equal(tuesday.slots.check.length, 11);
  for (const start of [570, 720, 960, 990]) {
    assert.ok(valid(example.flat(), 'check', tuesday.key, start));
    assert.ok(!valid(example.flat(), 'service', tuesday.key, start));
  }
  assert.ok(!valid(example.flat(), 'check', tuesday.key, 750));
  assert.ok(!valid(example.flat(), 'check', '1999-12-31', 540));
  assert.ok(!valid(example.flat(), 'check', tuesday.key, null));
  assert.equal(example[1][0].slots.service.length, 0);
  assert.ok(example[1][0].slots.check.length);
  assert.equal(link('service', tuesday, 810), 'book.html?repair=service&day=2026-12-22&time=13%3A30');
});

test('Leeds calendar dates follow UK summer time and the year boundary', () => {
  assert.equal(localDay(new Date('2026-03-28T23:15Z')), Date.UTC(2026, 2, 28));
  assert.equal(localDay(new Date('2026-03-29T23:15Z')), Date.UTC(2026, 2, 30));
  assert.equal(localDay(new Date('2026-10-24T23:15Z')), Date.UTC(2026, 9, 25));
  assert.equal(localDay(new Date('2026-10-25T23:15Z')), Date.UTC(2026, 9, 25));
  assert.equal(localDay(new Date('2026-12-31T23:15Z')), Date.UTC(2026, 11, 31));
  for (const day of example.flat().filter(d => ['2026-12-25','2026-12-26','2027-01-01'].includes(d.key))) {
    assert.equal(day.unavailable, 'Closed');
    assert.deepEqual(day.slots, { check: [], service: [] });
  }
});

test('Every day in 2026–2028 has six consistent weeks of valid starts', () => {
  const seen = new Map();
  const oneDay = 24 * 60 * 60 * 1000;
  for (let stamp = Date.UTC(2026, 0, 1); stamp < Date.UTC(2029, 0, 1); stamp += oneDay) {
    const weeks = diary(new Date(stamp + oneDay / 2));
    assert.equal(weeks.length, 6);
    const days = weeks.flat();
    assert.equal(days.length, 30);
    assert.ok(available(days,'service').length);
    assert.ok(available(days,'check').length);
    assert.equal(new Set(days.map(d => d.key)).size,30);
    for (let i = 0; i < days.length; i++) {
      const d = days[i];
      assert.equal(new Date(d.stamp).getUTCDay(), i % 5 + 2);
      assert.equal(d.open, 540);
      assert.equal(d.close, i % 5 === 4 ? 900 : 1020);
      const closed = d.stamp <= stamp || ['12-25','12-26','01-01'].includes(d.key.slice(5));
      if (closed) {
        assert.equal(d.slots.check.length + d.slots.service.length, 0);
        continue;
      }
      if (seen.has(d.key)) {
        assert.deepEqual(d.slots, seen.get(d.key));
        continue;
      }
      seen.set(d.key, d.slots);
      // Independent check using a set of occupied minutes instead of ranges.
      const occupied = new Set();
      for (const [from,to] of d.blocked) for (let t = from; t < to; t++) occupied.add(t);
      for (let minute = 750; minute < 810; minute++) assert.ok(occupied.has(minute));
      for (const [kind, {duration}] of Object.entries(repairs)) {
        const possible = [];
        for (let t = d.open; t < d.close; t += 30) {
          let fits = true;
          for (let offset = 0; offset < duration; offset++) {
            if (occupied.has(t + offset) || t + offset >= d.close) { fits = false; break; }
          }
          if (fits) possible.push(t);
        }
        assert.deepEqual(d.slots[kind], possible, d.key);
      }
    }
  }
});
