# Quizclub-website: een oefenproject

> **Dit project is bewust slecht gemaakt.** Het is een oefening voor het opleidingsonderdeel *AI in Programming* aan de Erasmushogeschool Brussel. Gebruik het niet als voorbeeld van goede code.

## Waarvoor dient deze repository?

Wie programmeert, begint zelden met een lege map. Meestal neem je een project over van iemand anders: met fouten, zonder tests, met uitleg die niet meer klopt. In deze oefening leer je zo'n project overnemen, en het klaarmaken voor een collega en voor een agent.

Daarom ontbreekt er veel, en staat er veel fout. Dat is de bedoeling. Er zijn geen tests. Alle code staat in één bestand. Er zitten fouten in de berekeningen en in de veiligheid. De uitleg van de vorige beheerder klopt niet meer. Wat er precies mis is, zoek je zelf: dat is de oefening.

Alle namen, scores en codes in dit project zijn verzonnen.

## Hoe gebruik je deze repository?

1. Maak een **fork** naar je eigen GitHub-account.
2. Werk in je fork, en volg de oefeningen van module 8 op Canvas.
3. Lever de URL van je fork in.

Stuur geen pull requests naar deze repository. Je werk blijft in je eigen fork.

---

# Website van de quizclub

Deze website toont de scores van de laatste quizavond, met de winnaar, geslaagden en het gemiddelde. Je kunt ook het archief bekijken en de resultaten per speler opzoeken.

## Starten

Maak in de hoofdmap een `.env`-bestand met de clubcode:

```text
SITE_CODE=je-clubcode
```

Start de server met een recente versie van Node.js:

```sh
node --env-file=.env app.js
```

Open daarna <http://localhost:3000>. De resultaten van de laatste quizavond staan op de startpagina. Het archief staat op `/archief`.

## Tests uitvoeren

Voer vanuit de hoofdmap uit:

```sh
node tests/test.js
```

## Bestanden

- `app.js`: start de webserver en maakt de pagina's voor de laatste quizavond, het archief en spelers.
- `stats.js`: berekent totalen, medailles, winnaar, geslaagden en gemiddelde.
- `quizspel.js`: berekent de punten voor het quizspel.
- `quizzen/`: bevat de quizzen als JSON-bestanden met vragen, vier antwoordopties en het nummer van het juiste antwoord.
- `tests/test.js`: tests voor de berekeningen en de quizregels.
- `data/scores.json`: scores van de laatste quizavond.
- `data/uitslagen.csv`: uitslagen voor het archief.
- `public/style.css`: opmaak van de website.
- `extra/thema-winter/`: extra winterthema.

## Regels van de quiz

- Er zijn twee rondes; elke ronde levert 0 tot en met 20 punten op.
- Het totaal is de som van ronde 1 en ronde 2. Een gemiste ronde telt als 0.
- Een speler is geslaagd met een totaal van minstens 20 punten.
- Het gemiddelde is de som van alle spelerstotalen gedeeld door het aantal spelers.
- Een totaal van minstens 25 punten geeft brons, minstens 30 zilver en minstens 35 goud.
- De speler met het hoogste totaal wint. Bij gelijke totalen wint de speler met de hoogste score in ronde 2. Is ook die score gelijk, dan wint de speler die als eerste in de lijst staat.

## Meest verbeterd

Onder de tabel staat welke speler het meest vooruitging van ronde 1 naar ronde 2 (ronde 2 min ronde 1). Een gemiste ronde telt als 0. Bij gelijke stand staan alle namen er. Gaat niemand vooruit, dan staat er "Niemand ging vooruit".

## AI-gebruik

GitHub Copilot verplaatste de berekeningen naar `stats.js`, schreef de tests en herstelde de fouten. Ik controleerde dit met `node tests/test.js`, `git diff` en de pagina.

M3: GitHub Copilot maakte het plan, de tests en de code voor Meest verbeterd. Ik controleerde dit met node tests/test.js, git status --short, git diff en de pagina.

M4: GitHub Copilot installeerde het winterthema. Ik las de diff en zette de gewijzigde score van Jonas terug.

M5: GitHub Copilot schreef het quizspel. Ik controleerde dit met node tests/test.js en het spel in de browser.

## Quizspel

Twee tot vier spelers spelen op dezelfde computer in de browser, op /quiz.
Er zijn twee rondes met elk 4 vragen. De spelers antwoorden om de beurt.
Een juist antwoord geeft 5 punten, een fout antwoord 0. Per ronde kan je dus 0 tot en met 20 punten halen.
Op het einde komt er een scorebord. Bij een gelijk totaal gelden de regels van de quiz.
Stopt een speler, dan tellen zijn overige vragen als 0.

Start eerst de server zoals hierboven beschreven en open daarna <http://localhost:3000/quiz>.
Vul de namen van 2 tot 4 spelers in. Geef de computer na elke beurt door aan de volgende speler.
Kies ook welke quiz je speelt. Het spel gebruikt de eerste acht vragen uit het gekozen JSON-bestand.
