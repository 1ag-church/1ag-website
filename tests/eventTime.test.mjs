import test from 'node:test';
import assert from 'node:assert/strict';
import { churchEventTime } from '../src/eventTime.mjs';

const plain = (v) => { const e = churchEventTime(v); return `${e.dow} ${e.month} ${e.day} ${e.time.replace(/\s/g, ' ')} | ${e.monthYear}`; };

for (const zone of ['America/Chicago', 'America/Detroit', 'America/Los_Angeles', 'Asia/Tokyo', 'UTC']) {
  test(`a visitor in ${zone} sees Jerseyville dates and times`, () => {
    process.env.TZ = zone;
    assert.equal(plain('2027-01-03T10:00:00-06:00'), 'Sunday JAN 3 10:00 AM | January 2027');
    assert.equal(plain('2027-01-03T16:00:00Z'), 'Sunday JAN 3 10:00 AM | January 2027');
    assert.equal(plain('2027-07-04T10:00:00-05:00'), 'Sunday JUL 4 10:00 AM | July 2027');
    assert.equal(plain('2027-01-31T23:30:00-06:00'), 'Sunday JAN 31 11:30 PM | January 2027');
    assert.equal(plain('2027-01-03T18:00:00'), 'Sunday JAN 3 6:00 PM | January 2027');
    const allDay = churchEventTime('2027-02-01');
    assert.deepEqual([allDay.month, allDay.day, allDay.dow, allDay.monthYear], ['FEB', 1, 'Monday', 'February 2027']);
  });
}
