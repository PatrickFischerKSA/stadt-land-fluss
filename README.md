# Stadt · Land · Fluss

[Direkt spielen](https://patrickfischerksa.github.io/stadt-land-fluss/)

Browser-Spiel für eine Person, wahlweise gegen einen simulierten Gegner. Die Datei index.html funktioniert auch lokal ohne Build oder Server. Bestwerte bleiben im jeweiligen Browser.

Pro Partie werden 3, 5 oder 10 verschiedene Buchstaben aus einem Vorrat von 16 gezogen. Pro Runde stehen 30, 60 oder 90 Sekunden zur Verfügung. Jeder Treffer zählt 10 Punkte. Im Duell zählen gleiche Antworten je 5, ein alleiniger Treffer 20. Der Computer zieht unabhängig pro Kategorie mit 77 % Wahrscheinlichkeit eine Antwort aus dem Wörterverzeichnis.

## Wörter ergänzen

In words.js steht pro Buchstabe eine Zeile. Die sechs Kategorien sind durch | getrennt. Innerhalb einer Kategorie trennen Leerzeichen die Begriffe. Unterstriche stehen für Leerzeichen innerhalb einer Antwort. Unbekannte Antworten mit passendem Anfang können für die aktuelle Runde anerkannt werden.
