// quizclub website
// alles staat hier, dan moet je niet zoeken
import http from 'http';
import fs from 'fs';
import path from 'path';
import { randomUUID } from 'crypto';
import { getTot, medaille, winnaar, aantalGeslaagden, gemiddelde, meestVerbeterd } from './stats.js';
import { puntenVoorAntwoord, scoreRonde, totaalscore } from './quizspel.js';

const SITE_CODE = process.env.SITE_CODE;
if (!SITE_CODE) {
  console.log('SITE_CODE ontbreekt!! zie README');
  process.exit(1);
}

let data = JSON.parse(fs.readFileSync('data/scores.json', 'utf8'));
console.log('data geladen', data.length);

function laadQuizzen() {
  let bestanden = fs.readdirSync('quizzen').filter((bestand) => bestand.endsWith('.json')).sort();
  if (bestanden.length === 0) {
    throw new Error('Er staan geen quizbestanden in de map quizzen.');
  }

  return new Map(bestanden.map((bestand) => {
    let quizvragen = JSON.parse(fs.readFileSync(path.join('quizzen', bestand), 'utf8'));
    if (!Array.isArray(quizvragen) || quizvragen.length < 8 ||
        !quizvragen.every((vraag) => vraag !== null && typeof vraag === 'object' &&
          typeof vraag.tekst === 'string' &&
          Array.isArray(vraag.opties) && vraag.opties.length === 4 &&
          vraag.opties.every((optie) => typeof optie === 'string') &&
          Number.isInteger(vraag.juist) && vraag.juist >= 0 && vraag.juist < vraag.opties.length)) {
      throw new Error('Ongeldig quizbestand: ' + bestand);
    }
    let naam = path.basename(bestand, '.json').replace(/[-_]/g, ' ');
    naam = naam.charAt(0).toUpperCase() + naam.slice(1);
    return [bestand, { naam, vragen: quizvragen.slice(0, 8) }];
  }));
}

const quizzen = laadQuizzen();

function leesArchief() {
  let tekst = fs.readFileSync('data/uitslagen.csv', 'utf8');
  let regels = tekst.split('\n');
  let res = [];
  for (let i = 1; i < regels.length; i++) {
    let d = regels[i].split(',');
    if (d.length < 4) continue;
    res.push({ datum: d[0], naam: d[1], r1: Number(d[2]), r2: Number(d[3]) });
  }
  return res;
}

function kop(titel) {
  return '<!DOCTYPE html><html lang="nl"><head><meta charset="utf-8"><title>' + titel +
    '</title><link rel="stylesheet" href="/style.css"><link rel="stylesheet" href="/winter.css"></head><body>' +
    '<nav><a href="/">Laatste quizavond</a> <a href="/archief">Archief</a> <a href="/quiz">Quizspel</a></nav>';
}

function voet() {
  return '<footer>Quizclub - MIT-licentie, (c) 2026 Dimatri Godunov</footer></body></html>';
}

function htmlTekst(tekst) {
  return String(tekst).replace(/[&<>"']/g, (letter) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  })[letter]);
}

function stuurPagina(res, html, status = 200) {
  res.writeHead(status, { 'Content-Type': 'text/html; charset=utf-8' });
  res.end(html);
}

async function leesFormulier(req) {
  let tekst = '';
  for await (const stukje of req) {
    tekst += stukje;
  }
  return new URLSearchParams(tekst);
}

function quizStartPagina(fout = '') {
  let html = kop('Quizspel');
  html += '<h1>Quizspel</h1><p>Speel met 2 tot 4 spelers. Elke speler beantwoordt om de beurt dezelfde acht vragen.</p>';
  if (fout) html += '<p class="rood">' + htmlTekst(fout) + '</p>';
  html += '<form method="post" action="/quiz/start">';
  html += '<p><label>Welke quiz speel je? <select name="quiz" required>';
  for (const [bestand, quiz] of quizzen) {
    html += '<option value="' + htmlTekst(bestand) + '">' + htmlTekst(quiz.naam) + '</option>';
  }
  html += '</select></label></p>';
  for (let i = 1; i <= 4; i++) {
    html += '<p><label>Naam speler ' + i + ': <input name="speler' + i + '" maxlength="40"' +
      (i <= 2 ? ' required' : '') + '></label></p>';
  }
  html += '<button type="submit">Start quiz</button></form>' + voet();
  return html;
}

function volgendeBeurt(quiz) {
  while (quiz.vraag < quiz.vragen.length) {
    if (!quiz.spelers[quiz.speler].gestopt &&
        quiz.spelers[quiz.speler].antwoorden[quiz.vraag] === null) {
      return;
    }
    quiz.speler++;
    if (quiz.speler >= quiz.spelers.length) {
      quiz.speler = 0;
      quiz.vraag++;
    }
  }
}

function quizPagina(quiz, fout = '') {
  if (quiz.vraag >= quiz.vragen.length) {
    let resultaten = quiz.spelers.map((speler) => ({
      naam: speler.naam,
      r1: scoreRonde(speler.antwoorden.slice(0, 4)),
      r2: scoreRonde(speler.antwoorden.slice(4))
    }));
    let winnaarQuiz = winnaar(resultaten);
    let winnaarIndex = resultaten.indexOf(winnaarQuiz);
    let html = kop('Scorebord');
    html += '<h1>Scorebord</h1><p class="winnaar">Winnaar: ' + htmlTekst(winnaarQuiz.naam) +
      ' (' + totaalscore([
        quiz.spelers[winnaarIndex].antwoorden.slice(0, 4),
        quiz.spelers[winnaarIndex].antwoorden.slice(4)
      ]) + ' punten)</p>';
    html += '<table><tr><th>Speler</th><th>Ronde 1</th><th>Ronde 2</th><th>Totaal</th></tr>';
    for (let i = 0; i < resultaten.length; i++) {
      let speler = resultaten[i];
      html += '<tr><td>' + htmlTekst(speler.naam) + '</td><td>' + speler.r1 + '</td><td>' + speler.r2 +
        '</td><td>' + totaalscore([
          quiz.spelers[i].antwoorden.slice(0, 4),
          quiz.spelers[i].antwoorden.slice(4)
        ]) + '</td></tr>';
    }
    html += '</table><p><a href="/quiz">Nieuw spel</a></p>' + voet();
    return html;
  }

  let speler = quiz.spelers[quiz.speler];
  let vraag = quiz.vragen[quiz.vraag];
  let html = kop('Quizspel');
  html += '<h1>Quizspel</h1><p>Beurt van ' + htmlTekst(speler.naam) + '</p>';
  html += '<p>Ronde ' + (Math.floor(quiz.vraag / 4) + 1) + ', vraag ' + (quiz.vraag % 4 + 1) + ' van 4</p>';
  if (fout) html += '<p class="rood">' + htmlTekst(fout) + '</p>';
  html += '<h2>' + htmlTekst(vraag.tekst) + '</h2><form method="post" action="/quiz/antwoord">';
  html += '<input type="hidden" name="id" value="' + htmlTekst(quiz.id) + '">';
  for (let i = 0; i < vraag.opties.length; i++) {
    html += '<p><label><input type="radio" name="antwoord" value="' + i + '" required> ' +
      htmlTekst(vraag.opties[i]) + '</label></p>';
  }
  html += '<button type="submit" name="actie" value="antwoord">Antwoord geven</button> ';
  html += '<button type="submit" name="actie" value="stop" formnovalidate>Ik stop met spelen</button></form>';
  html += voet();
  return html;
}

const spellen = new Map();

const server = http.createServer(async function (req, res) {
  console.log(req.url);
  let url = new URL(req.url, 'http://localhost');

  if (req.method === 'GET' && url.pathname === '/quiz') {
    stuurPagina(res, quizStartPagina());
  } else if (req.method === 'POST' && url.pathname === '/quiz/start') {
    let formulier = await leesFormulier(req);
    let namen = [1, 2, 3, 4].map((nummer) => (formulier.get('speler' + nummer) || '').trim()).filter(Boolean);
    let gekozenQuiz = quizzen.get(formulier.get('quiz'));
    if (!gekozenQuiz) {
      stuurPagina(res, quizStartPagina('Kies een quiz uit de lijst.'), 400);
    } else if (namen.length < 2 || namen.length > 4) {
      stuurPagina(res, quizStartPagina('Vul de namen van 2 tot 4 spelers in.'), 400);
    } else {
      let id = randomUUID();
      let quiz = {
        id,
        vragen: gekozenQuiz.vragen,
        spelers: namen.map((naam) => ({ naam, antwoorden: Array(8).fill(null), gestopt: false })),
        vraag: 0,
        speler: 0
      };
      spellen.set(id, quiz);
      stuurPagina(res, quizPagina(quiz));
    }
  } else if (req.method === 'POST' && url.pathname === '/quiz/antwoord') {
    let formulier = await leesFormulier(req);
    let quiz = spellen.get(formulier.get('id'));
    if (!quiz) {
      stuurPagina(res, kop('Quiz niet gevonden') + '<p>Deze quiz bestaat niet meer. <a href="/quiz">Start een nieuwe quiz</a>.</p>' + voet(), 404);
    } else if (quiz.vraag >= quiz.vragen.length) {
      stuurPagina(res, quizPagina(quiz));
    } else if (formulier.get('actie') === 'stop') {
      quiz.spelers[quiz.speler].gestopt = true;
      quiz.spelers[quiz.speler].antwoorden.fill(false, quiz.vraag);
      volgendeBeurt(quiz);
      stuurPagina(res, quizPagina(quiz));
    } else {
      let antwoordTekst = formulier.get('antwoord');
      let antwoord = Number(antwoordTekst);
      let vraag = quiz.vragen[quiz.vraag];
      if (antwoordTekst === null || !/^\d+$/.test(antwoordTekst) ||
          !Number.isInteger(antwoord) || antwoord < 0 || antwoord >= vraag.opties.length) {
        stuurPagina(res, quizPagina(quiz, 'Kies eerst een antwoord.'), 400);
      } else {
        quiz.spelers[quiz.speler].antwoorden[quiz.vraag] =
          puntenVoorAntwoord(antwoord === vraag.juist) > 0;
        volgendeBeurt(quiz);
        stuurPagina(res, quizPagina(quiz));
      }
    }
  } else if (req.method === 'GET' && url.pathname === '/') {
    let html = kop('Quizavond december');
    html += '<h1>Quizavond december</h1>';
    html += '<table><tr><th>Naam</th><th>Ronde 1</th><th>Ronde 2</th><th>Totaal</th><th>Medaille</th></tr>';
    for (let i = 0; i < data.length; i++) {
      let p = data[i];
      let t = getTot(p);
      let kleur = t >= 20 ? 'groen' : 'rood';
      html += '<tr class="' + kleur + '"><td>' + p.naam + '</td><td>' + (p.r1 ?? 0) + '</td><td>' + (p.r2 ?? 0) +
        '</td><td>' + t + '</td><td>' + medaille(t) + '</td></tr>';
    }
    html += '</table>';
    let verbeterdeSpelers = meestVerbeterd(data);
    if (verbeterdeSpelers.length > 0) {
      html += '<p>Meest verbeterd: ' + verbeterdeSpelers.join(', ') + '</p>';
    } else {
      html += '<p>Niemand ging vooruit</p>';
    }
    let w = winnaar(data);
    html += '<p class="winnaar">Winnaar: ' + w.naam + ' (' + getTot(w) + ')</p>';
    html += '<p>Geslaagd: ' + aantalGeslaagden(data) + ' van ' + data.length + '</p>';
    html += '<p>Gemiddelde: ' + gemiddelde(data) + '</p>';
    html += voet();
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end(html);
  } else if (req.method === 'GET' && url.pathname === '/archief') {
    let arch = leesArchief();
    let spelers = {};
    for (let i = 0; i < arch.length; i++) {
      let r = arch[i];
      if (!spelers[r.naam]) spelers[r.naam] = { avonden: 0, goud: 0 };
      spelers[r.naam].avonden++;
      if (medaille(r.r1 + r.r2) == 'goud') spelers[r.naam].goud++;
    }
    let namen = Object.keys(spelers).sort();
    let html = kop('Archief');
    html += '<h1>Archief sinds 2017</h1><table><tr><th>Speler</th><th>Quizavonden</th><th>Goud</th></tr>';
    for (let i = 0; i < namen.length; i++) {
      let n = namen[i];
      html += '<tr><td><a href="/speler?naam=' + n + '">' + n + '</a></td><td>' + spelers[n].avonden +
        '</td><td>' + spelers[n].goud + '</td></tr>';
    }
    html += '</table>' + voet();
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end(html);
  } else if (req.method === 'GET' && url.pathname === '/speler') {
    let naam = url.searchParams.get('naam');
    let arch = leesArchief();
    let html = kop('Speler');
    html += '<h1>Resultaten van ' + naam + '</h1><table><tr><th>Datum</th><th>Ronde 1</th><th>Ronde 2</th><th>Totaal</th></tr>';
    for (let i = 0; i < arch.length; i++) {
      if (arch[i].naam == naam) {
        let t = arch[i].r1 + arch[i].r2;
        html += '<tr><td>' + arch[i].datum + '</td><td>' + arch[i].r1 + '</td><td>' + arch[i].r2 + '</td><td>' + t + '</td></tr>';
      }
    }
    html += '</table>' + voet();
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end(html);
  } else if (req.method === 'GET' && url.pathname === '/admin/publiceer') {
    console.log('publiceren');
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end(kop('Publiceren') + '<p>Uitslag verstuurd naar de website van de club.</p>' + voet());
  } else if (req.method === 'GET' && url.pathname === '/style.css') {
    res.writeHead(200, { 'Content-Type': 'text/css' });
    res.end(fs.readFileSync('public/style.css'));
  } else if (req.method === 'GET' && url.pathname === '/winter.css') {
    res.writeHead(200, { 'Content-Type': 'text/css' });
    res.end(fs.readFileSync('public/winter.css'));
  } else {
    res.writeHead(404);
    res.end('niet gevonden');
  }
});

server.listen(3000);
console.log('server draait');
