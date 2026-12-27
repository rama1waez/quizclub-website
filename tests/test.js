import {
  getTot,
  medaille,
  winnaar,
  aantalGeslaagden,
  gemiddelde
} from '../stats.js';

let fouten = 0;

function check(naam, werkelijk, verwacht) {
  if (Object.is(werkelijk, verwacht)) {
    console.log(`${naam}: OK`);
  } else {
    console.log(`${naam}: FOUT (verwacht ${verwacht}, gekregen ${werkelijk})`);
    fouten++;
  }
}

check('Totaal van een speler', getTot({ r1: 12, r2: 8 }), 20);
check('Gemiste ronde telt als nul', getTot({ r1: 12, r2: 0 }), 12);

check('Medaille vanaf 35 is goud', medaille(35), 'goud');
check('Medaille vanaf 30 is zilver', medaille(30), 'zilver');
check('Medaille vanaf 25 is brons', medaille(25), 'brons');

const gelijkeTotalen = [
  { naam: 'Eerste', r1: 18, r2: 12 },
  { naam: 'Tweede', r1: 10, r2: 20 }
];
check('Gelijk totaal beslist ronde 2', winnaar(gelijkeTotalen).naam, 'Tweede');

const volledigGelijk = [
  { naam: 'Eerste', r1: 10, r2: 10 },
  { naam: 'Tweede', r1: 10, r2: 10 }
];
check('Bij gelijk totaal en ronde 2 wint de eerste', winnaar(volledigGelijk).naam, 'Eerste');

check(
  'Geslaagd vanaf 20 punten',
  aantalGeslaagden([
    { r1: 10, r2: 9 },
    { r1: 10, r2: 10 },
    { r1: 20, r2: 15 }
  ]),
  2
);

check(
  'Gemiddelde van drie spelers',
  gemiddelde([
    { r1: 10, r2: 10 },
    { r1: 12, r2: 13 },
    { r1: 15, r2: 15 }
  ]),
  25
);

console.log(`${fouten} FOUT van 9 tests`);
if (fouten > 0) process.exitCode = 1;