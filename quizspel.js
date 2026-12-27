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
