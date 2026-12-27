export const vragen = [
  { tekst: 'Wat is de hoofdstad van België?', opties: ['Brussel', 'Gent', 'Luik', 'Leuven'], juist: 0 },
  { tekst: 'Hoeveel dagen heeft een week?', opties: ['5', '6', '7', '8'], juist: 2 },
  { tekst: 'Welke planeet staat het dichtst bij de zon?', opties: ['Aarde', 'Mars', 'Venus', 'Mercurius'], juist: 3 },
  { tekst: 'Hoeveel poten heeft een spin?', opties: ['6', '8', '10', '12'], juist: 1 },
  { tekst: 'Wat is 6 maal 7?', opties: ['36', '40', '42', '48'], juist: 2 },
  { tekst: 'Welke kleur krijg je als je blauw en geel mengt?', opties: ['Paars', 'Groen', 'Oranje', 'Rood'], juist: 1 },
  { tekst: 'In welk seizoen vallen de bladeren meestal van de bomen?', opties: ['Lente', 'Zomer', 'Herfst', 'Winter'], juist: 2 },
  { tekst: 'Hoeveel minuten zitten er in een uur?', opties: ['30', '45', '60', '90'], juist: 2 }
];

export function puntenVoorAntwoord(juist) {
  return juist ? 5 : 0;
}

export function scoreRonde(antwoorden) {
  if (!Array.isArray(antwoorden) || antwoorden.length > 4) {
    throw new TypeError('Een ronde heeft maximaal vier antwoorden.');
  }
  if (antwoorden.some((juist) => typeof juist !== 'boolean')) {
    throw new TypeError('Elk antwoord moet juist of fout zijn.');
  }

  let score = 0;
  for (const juist of antwoorden) {
    score += puntenVoorAntwoord(juist);
  }
  return score;
}

export function totaalscore(rondes) {
  if (!Array.isArray(rondes) || rondes.length > 2) {
    throw new TypeError('Een quiz heeft maximaal twee rondes.');
  }

  let score = 0;
  for (const antwoorden of rondes) {
    score += scoreRonde(antwoorden);
  }
  return score;
}
