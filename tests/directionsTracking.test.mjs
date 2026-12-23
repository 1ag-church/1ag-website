import test from 'node:test';
import assert from 'node:assert/strict';
import { createDirectionsTracker } from '../src/directionsTracking.mjs';

function fixture(hostname = '1ag.tv', hash = '#visit') {
  const scripts = [];
  const win = { location: { hostname, hash, search: '?gclid=example&email=private@example.com' } };
  const doc = { createElement: () => ({}), head: { appendChild: (s) => scripts.push(s) } };
  const tracker = createDirectionsTracker(win, doc);
  const events = () => (win.dataLayer || []).map(a => Array.from(a));
  const conversions = () => events().filter(a => a[0] === 'event' && a[1] === 'conversion');
  return { win, scripts, tracker, events, conversions };
}

test('opening the visit page installs one tag and records no conversion', () => {
  const f = fixture();
  assert.equal(f.tracker.initialize(), true);
  assert.equal(f.tracker.initialize(), true);
  assert.equal(f.scripts.length, 1);
  assert.equal(f.scripts[0].src, 'https://www.googletagmanager.com/gtag/js?id=AW-10877264762');
  assert.equal(f.conversions().length, 0);
  const config = f.events().find(a => a[0] === 'config')[2];
  assert.equal(config.allow_ad_personalization_signals, false);
  assert.equal(config.restricted_data_processing, true);
  assert.equal(config.page_location, 'https://1ag.tv/?gclid=example#visit');
  assert.equal(config.page_referrer, '');
  assert.equal(config.send_page_view, false);
  assert.ok(!JSON.stringify(f.events()).includes('private@example.com'));
});

test('the paid ads account tag is configured with the same privacy settings', () => {
  const f = fixture('1ag.tv', '');
  assert.equal(f.tracker.initialize(), true);
  assert.equal(f.scripts.length, 1);
  const configs = f.events().filter(a => a[0] === 'config');
  assert.deepEqual(configs.map(a => a[1]), ['AW-10877264762', 'AW-18637402709']);
  for (const [, , config] of configs) {
    assert.equal(config.allow_ad_personalization_signals, false);
    assert.equal(config.restricted_data_processing, true);
    assert.equal(config.send_page_view, false);
    assert.equal(config.page_location, 'https://1ag.tv/?gclid=example');
  }
  assert.equal(f.conversions().length, 0);
});

test('a real directions click sends the verified conversion label once per page lifetime', () => {
  const f = fixture();
  assert.equal(f.tracker.track({ isTrusted: false }), false);
  assert.equal(f.tracker.track({ isTrusted: true, defaultPrevented: true }), false);
  assert.equal(f.tracker.track({ isTrusted: true }), true);
  assert.equal(f.tracker.track({ isTrusted: true }), false);
  assert.equal(f.conversions().length, 1);
  assert.equal(f.conversions()[0][2].send_to, 'AW-10877264762/2_IeCLi-1rADEPrG18Io');
});

test('previews, staff pages, and ordinary site navigation cannot send conversions', () => {
  for (const [host, hash] of [['localhost', '#visit'], ['deploy-preview-1--1ag-website.netlify.app', '#visit'], ['1ag.tv', '#admin'], ['1ag.tv', '#sermons']]) {
    const f = fixture(host, hash);
    assert.equal(f.tracker.initialize(), false);
    assert.equal(f.tracker.track({ isTrusted: true }), false);
    assert.equal(f.scripts.length, 0);
    assert.equal(f.conversions().length, 0);
  }
  const f = fixture();
  f.tracker.initialize();
  f.win.location.hash = '#admin';
  assert.equal(f.tracker.track({ isTrusted: true }), false);
  assert.equal(f.conversions().length, 0);
});

test('the home page can load the tag but cannot send a directions conversion', () => {
  for (const hash of ['', '#home']) {
    const f = fixture('1ag.tv', hash);
    assert.equal(f.tracker.initialize(), true);
    assert.equal(f.tracker.track({ isTrusted: true }), false);
    assert.equal(f.conversions().length, 0);
    const config = f.events().find(a => a[0] === 'config')[2];
    assert.equal(config.page_location, 'https://1ag.tv/?gclid=example');
  }
});

test('a real Watch Live click on home or visit sends its own label once per page lifetime', () => {
  for (const hash of ['', '#home', '#visit']) {
    const f = fixture('1ag.tv', hash);
    assert.equal(f.tracker.trackWatchLive({ isTrusted: false }), false);
    assert.equal(f.tracker.trackWatchLive({ isTrusted: true, defaultPrevented: true }), false);
    assert.equal(f.tracker.trackWatchLive({ isTrusted: true }), true);
    assert.equal(f.tracker.trackWatchLive({ isTrusted: true }), false);
    assert.equal(f.conversions().length, 1);
    assert.equal(f.conversions()[0][2].send_to, 'AW-10877264762/l5lLCKm_9sgdEPrG18Io');
    assert.equal(f.scripts.length, 1);
  }
});

test('Watch Live clicks on previews, staff and other pages send nothing', () => {
  for (const [host, hash] of [['localhost', ''], ['deploy-preview-1--1ag-website.netlify.app', '#home'], ['1ag.tv', '#admin'], ['1ag.tv', '#sermons']]) {
    const f = fixture(host, hash);
    assert.equal(f.tracker.trackWatchLive({ isTrusted: true }), false);
    assert.equal(f.scripts.length, 0);
    assert.equal(f.conversions().length, 0);
  }
});

test('a directions click and a Watch Live click on the visit page each count once', () => {
  const f = fixture();
  assert.equal(f.tracker.track({ isTrusted: true }), true);
  assert.equal(f.tracker.trackWatchLive({ isTrusted: true }), true);
  assert.deepEqual(f.conversions().map(a => a[2].send_to), ['AW-10877264762/2_IeCLi-1rADEPrG18Io', 'AW-10877264762/l5lLCKm_9sgdEPrG18Io']);
});

test('blocked tag initialization fails safely without intercepting the directions link', () => {
  const win = { location: { hostname: '1ag.tv', hash: '#visit' } };
  const tracker = createDirectionsTracker(win, { createElement: () => { throw Error('blocked'); } });
  assert.equal(tracker.track({ isTrusted: true }), false);
  assert.equal(tracker.trackWatchLive({ isTrusted: true }), false);
});

test('ad landing pages load the tag so their clicks can count', () => {
  for (const hash of ['#leadwell', '#christmas-eve', '#watch', '#calendar', '#kids', '#youth', '#outreach', '#serve']) {
    const f = fixture('1ag.tv', hash);
    assert.equal(f.tracker.initialize(), true);
    assert.equal(f.conversions().length, 0);
    const config = f.events().find(a => a[0] === 'config')[2];
    assert.equal(config.page_location, `https://1ag.tv/?gclid=example${hash}`);
  }
});

test('a Lead Well registration click counts once, only where the button lives', () => {
  const f = fixture('1ag.tv', '#leadwell');
  assert.equal(f.tracker.trackLeadWellRegister({ isTrusted: false }), false);
  assert.equal(f.tracker.trackLeadWellRegister({ isTrusted: true }), true);
  assert.equal(f.tracker.trackLeadWellRegister({ isTrusted: true }), false);
  assert.deepEqual(f.conversions().map(a => a[2].send_to), ['AW-10877264762/ZA_YCNS_ss8dEPrG18Io']);
  for (const [host, hash] of [['1ag.tv', '#youth'], ['1ag.tv', ''], ['deploy-preview-1--1ag-website.netlify.app', '#leadwell']]) {
    const g = fixture(host, hash);
    assert.equal(g.tracker.trackLeadWellRegister({ isTrusted: true }), false);
    assert.equal(g.conversions().length, 0);
  }
});

test('form, volunteer and call clicks each send their own label', () => {
  const v = fixture('1ag.tv', '#visit');
  assert.equal(v.tracker.trackVisitForm({ isTrusted: true }), true);
  assert.equal(v.tracker.trackCall({ isTrusted: true }), true);
  assert.equal(v.tracker.trackVolunteer({ isTrusted: true }), false);
  assert.deepEqual(v.conversions().map(a => a[2].send_to), ['AW-10877264762/TkbTCIH8vM8dEPrG18Io', 'AW-10877264762/112ACJmptc8dEPrG18Io']);
  const s = fixture('1ag.tv', '#serve');
  assert.equal(s.tracker.trackVolunteer({ isTrusted: true }), true);
  assert.equal(s.conversions()[0][2].send_to, 'AW-10877264762/xRG-CICotc8dEPrG18Io');
});

test('directions clicks count on the Christmas Eve page', () => {
  const f = fixture('1ag.tv', '#christmas-eve');
  assert.equal(f.tracker.track({ isTrusted: true }), true);
  assert.equal(f.conversions()[0][2].send_to, 'AW-10877264762/2_IeCLi-1rADEPrG18Io');
});

test('the prayer page counts calls and Watch Live, whichever topic is open', () => {
  for (const hash of ['', '#strength', '#admin']) {
    const f = fixture('1ag.tv', hash);
    f.win.location.pathname = '/prayer/';
    assert.equal(f.tracker.initialize(), true);
    const config = f.events().find(a => a[0] === 'config')[2];
    assert.equal(config.page_location, 'https://1ag.tv/prayer/?gclid=example');
    assert.equal(f.tracker.trackCall({ isTrusted: true }), true);
    assert.equal(f.tracker.trackWatchLive({ isTrusted: true }), true);
    assert.equal(f.tracker.track({ isTrusted: true }), false);
    assert.equal(f.conversions().length, 2);
  }
});
