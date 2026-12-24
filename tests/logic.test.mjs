// Run with:  node tests/logic.test.mjs
// Checks the pure logic in src/utils.js: blood compatibility, rest period,
// urgency sorting, date and email validation.
import fs from 'fs';
import os from 'os';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';

const here = path.dirname(fileURLToPath(import.meta.url));
const source = fs.readFileSync(path.join(here, '..', 'src', 'utils.js'), 'utf8');
const tmp = path.join(os.tmpdir(), 'bdc_utils_test.mjs');
fs.writeFileSync(tmp, source);
const u = await import(pathToFileURL(tmp).href);

let passed = 0;
let failed = 0;
function check(condition, name) {
  if (condition) {
    passed += 1;
    console.log('PASS  ' + name);
  } else {
    failed += 1;
    console.log('FAIL  ' + name);
  }
}

// --- Blood compatibility (ABO and Rh rules) ---
const groups = Object.keys(u.COMPATIBLE_DONORS);
const antigens = (g) => new Set(g.replace(/[+-]/, '').split('').filter((x) => x !== 'O'));
let compatOk = true;
groups.forEach((patient) =>
  groups.forEach((donor) => {
    const abo = [...antigens(donor)].every((a) => antigens(patient).has(a));
    const rh = !(donor.endsWith('+') && patient.endsWith('-'));
    if (u.COMPATIBLE_DONORS[patient].includes(donor) !== (abo && rh)) compatOk = false;
  })
);
check(compatOk, 'Compatibility table matches ABO and Rh rules for all 64 donor/patient pairs');
check(u.COMPATIBLE_DONORS['AB+'].length === 8, 'AB+ patient can receive from all 8 groups');
check(u.COMPATIBLE_DONORS['O-'].length === 1, 'O- patient can receive only O-');

// --- Rest period (90 days men, 120 days women) ---
const daysAgo = (n) => {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return u.formatDMY(d);
};
check(u.restingUntil({ lastDonation: daysAgo(30), gender: 'Male' }) !== null, 'Male donor after 30 days is resting');
check(u.restingUntil({ lastDonation: daysAgo(95), gender: 'Male' }) === null, 'Male donor after 95 days is ready');
check(u.restingUntil({ lastDonation: daysAgo(95), gender: 'Female' }) !== null, 'Female donor after 95 days is still resting');
check(u.restingUntil({ lastDonation: daysAgo(125), gender: 'Female' }) === null, 'Female donor after 125 days is ready');
check(u.restingUntil({ lastDonation: null, gender: 'Male' }) === null, 'No donation date means not resting');

// --- Urgency sorting ---
const sorted = u.sortByUrgency([
  { urgency: 'Planned surgery' },
  { urgency: 'Within 24 hrs' },
  { urgency: 'Within a week' },
]).map((x) => x.urgency);
check(
  JSON.stringify(sorted) === JSON.stringify(['Within 24 hrs', 'Within a week', 'Planned surgery']),
  'Requests are sorted most urgent first'
);

// --- Validation helpers ---
check(u.parseDMY('29/02/2024') !== null, 'Leap day 29/02/2024 is a valid date');
check(u.parseDMY('31/04/2026') === null, '31/04/2026 is rejected');
check(u.parseDMY('2026-04-01') === null, 'Wrong date format is rejected');
check(u.isValidEmail('name@example.com'), 'Valid email accepted');
check(!u.isValidEmail('name@example'), 'Email without domain rejected');
check(u.latestDate([{ date: '01/01/2026' }, { date: '15/03/2026' }]) === '15/03/2026', 'Latest donation date is picked from history');

console.log('\n' + passed + ' passed, ' + failed + ' failed');
process.exit(failed ? 1 : 0);
