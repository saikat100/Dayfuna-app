/* eslint-env node */
/**
 * Runs the screenshot session for scripts/release/capture-screenshots.sh.
 * Serves commands to the temporary in-app driver (localhost:8088), waits for
 * each to finish, lets the screen settle, then calls `simctl io screenshot`.
 *
 * Env: UDID, OUT_DIR (raw iOS PNGs), DAYFUNA_DEMO_PASSWORD (required),
 *      DAYFUNA_DEMO_GUEST / DAYFUNA_DEMO_HOST (defaults: the local seed accounts),
 *      API (default http://localhost:8000/api/v1)
 * Data comes from the LOCAL demo backend. Nothing here talks to production.
 */
const http = require('http');
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const { UDID, OUT_DIR } = process.env;
const API = process.env.API || 'http://localhost:8000/api/v1';
const GUEST = process.env.DAYFUNA_DEMO_GUEST || 'tariq.biswas@example.com';
const HOST = process.env.DAYFUNA_DEMO_HOST || 'farhana.rahman@example.com';
const PASS = process.env.DAYFUNA_DEMO_PASSWORD;
if (!UDID || !OUT_DIR || !PASS) {
  console.error('UDID, OUT_DIR and DAYFUNA_DEMO_PASSWORD are required');
  process.exit(2);
}
const sleep = ms => new Promise(r => setTimeout(r, ms));
const sim = (...a) => execFileSync('xcrun', ['simctl', ...a], { stdio: ['ignore', 'pipe', 'inherit'] });

// ── command server ───────────────────────────────────────────────────────
let current = null;
let nextId = 1;
let doneId = 0;
let lastErr = '';
let driverSeen = false;
http
  .createServer((req, res) => {
    if (req.url.startsWith('/cmd')) {
      driverSeen = true;
      res.end(JSON.stringify(current && current.id > doneId ? current : null));
    } else if (req.url === '/done') {
      let b = '';
      req.on('data', d => (b += d));
      req.on('end', () => {
        const m = JSON.parse(b);
        doneId = m.id;
        lastErr = m.err;
        res.end('{}');
      });
    } else res.end('{}');
  })
  .listen(8088, '127.0.0.1');

async function send(cmd) {
  current = { ...cmd, id: nextId++ };
  const t0 = Date.now();
  while (doneId < current.id) {
    if (Date.now() - t0 > 30000) throw new Error(`driver timeout on ${JSON.stringify(cmd.kind)}`);
    await sleep(200);
  }
  if (lastErr) throw new Error(`driver error: ${lastErr}`);
}

// ── find real demo data through the API (never printed) ──────────────────
async function api(p, token) {
  const r = await fetch(API + p, { headers: token ? { Authorization: `Bearer ${token}` } : {} });
  return (await r.json()).data;
}
async function loginToken(email) {
  const r = await fetch(API + '/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password: PASS }),
  });
  const j = await r.json();
  if (!j.success) throw new Error(`demo login failed for ${email}: ${j.message}`);
  return j.data.accessToken;
}
const list = d => (Array.isArray(d) ? d : d?.data ?? d?.items ?? []);
const iso = d => d.toISOString().slice(0, 10);

(async () => {
  fs.mkdirSync(OUT_DIR, { recursive: true });
  const tG = await loginToken(GUEST);
  const tH = await loginToken(HOST);
  const featured = list(await api('/services/featured?limit=6'));
  const stay = featured.find(s => s.slug && s.propertyType) || featured[0];
  const guestBookings = list(await api('/bookings?limit=50', tG));
  const booking = guestBookings.find(b => b.status === 'CONFIRMED') || guestBookings[0];
  const hostBookings = list(await api('/bookings?limit=50', tH));
  const hostBooking =
    ['PENDING', 'CONFIRMED', 'IN_PROGRESS', 'COMPLETED'].map(st => hostBookings.find(b => b.status === st)).find(Boolean) || hostBookings[0];
  // A conversation without leftover QA test text.
  const chats = list(await api('/chats/my', tG));
  const chat = chats.find(c => c.bookingId && !/qa|test/i.test(String(c.lastMessage?.content))) || chats[0];
  if (!stay || !booking || !hostBooking) throw new Error('demo data missing (stay/booking/hostBooking)');
  const ci = new Date(Date.now() + 75 * 864e5);
  const co = new Date(ci.getTime() + 3 * 864e5);

  process.stdout.write('waiting for the in-app driver');
  while (!driverSeen) {
    process.stdout.write('.');
    await sleep(1000);
  }
  console.log(' connected');

  const shot = async (file, settle = 3500) => {
    await sleep(settle);
    sim('io', UDID, 'screenshot', '--type=png', path.join(OUT_DIR, file));
    console.log('  captured', file);
  };

  // Signed out
  await send({ kind: 'logout' }).catch(() => {});
  await send({ kind: 'nav', tab: 'Explore' });
  await shot('01-home.png', 6000);
  await send({ kind: 'nav', name: 'Search', params: { city: 'Dhaka' } });
  await shot('02-search.png', 5000);
  await send({ kind: 'nav', name: 'Filters', params: { filters: { city: 'Dhaka' } } });
  await shot('03-filters.png', 4000);
  await send({ kind: 'top' });
  await send({ kind: 'nav', name: 'ServiceDetail', params: { slug: stay.slug } });
  await shot('04-listing.png', 6000);
  // Guest
  await send({ kind: 'top' });
  await send({ kind: 'login', email: GUEST, password: PASS });
  await sleep(3000);
  await send({ kind: 'nav', name: 'DateGuests', params: { serviceId: stay.id, slug: stay.slug, checkIn: iso(ci), checkOut: iso(co), guests: 2 } });
  await shot('05-dates.png', 6000);
  await send({ kind: 'top' });
  await send({ kind: 'nav', name: 'BookingDetail', params: { bookingId: booking.id } });
  await shot('06-trip.png', 6000);
  await send({ kind: 'nav', name: 'Thread', params: { bookingId: chat.bookingId } });
  await shot('07-messages.png', 6000);
  // Host
  await send({ kind: 'top' });
  await send({ kind: 'logout' });
  await sleep(1500);
  await send({ kind: 'login', email: HOST, password: PASS });
  await send({ kind: 'mode', value: 'host' });
  await sleep(3000);
  await send({ kind: 'nav', tab: 'HostDashboard' });
  await shot('08-host-today.png', 7000);
  await send({ kind: 'nav', name: 'HostBookingDetail', params: { bookingId: hostBooking.id } });
  await shot('09-host-request.png', 6000);
  // Dark Home (signed out)
  await send({ kind: 'top' });
  await send({ kind: 'mode', value: 'guest' });
  await send({ kind: 'logout' });
  await sleep(1500);
  await send({ kind: 'nav', tab: 'Explore' });
  sim('ui', UDID, 'appearance', 'dark');
  await shot('10-home-dark.png', 6000);
  sim('ui', UDID, 'appearance', 'light');
  if (process.env.IPAD === '1') {
    // On iPad the very first Home capture can be taken before the layout has settled: take it again last.
    await send({ kind: 'nav', tab: 'Explore' });
    await shot('01-home.png', 7000);
  }
  console.log('session done');
  process.exit(0);
})().catch(e => {
  console.error(e.message);
  process.exit(1);
});
