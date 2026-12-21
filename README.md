# Stadt · Land · Fluss

[Direkt spielen](https://patrickfischerksa.github.io/stadt-land-fluss/)

Browser-Spiel für eine Person, wahlweise gegen einen simulierten Gegner. Die Datei index.html funktioniert auch lokal ohne Build oder Server. Bestwerte bleiben im jeweiligen Browser.

Pro Partie werden 3, 5 oder 10 verschiedene Buchstaben aus einem Vorrat von 16 gezogen. Pro Runde stehen 30, 60 oder 90 Sekunden zur Verfügung. Jeder Treffer zählt 10 Punkte. Im Duell zählen gleiche Antworten je 5, ein alleiniger Treffer 20. Der Computer zieht unabhängig pro Kategorie mit 77 % Wahrscheinlichkeit eine Antwort aus dem Wörterverzeichnis.

## Wörter ergänzen

In words.js steht pro Buchstabe eine Zeile. Die sechs Kategorien sind durch | getrennt. Innerhalb einer Kategorie trennen Leerzeichen die Begriffe. Unterstriche stehen für Leerzeichen innerhalb einer Antwort. Unbekannte Antworten mit passendem Anfang können für die aktuelle Runde anerkannt werden.

## Online spielen

Die Spielleitung wählt Runden und Zeit, klickt auf „Online spielen“, gibt einen Spitznamen ein und erstellt einen Raum. Alle anderen öffnen dieselbe Seite und treten mit einem anderen Spitznamen und dem sechsstelligen Code bei. Die Spielleitung startet und prüft die Wertung. Nach der Abgabe aller Teilnehmenden erscheint die Auswertung. Die Runde beginnt bei Empfang des Startsignals. Die Spielleitung wartet nach Zeitablauf maximal acht Sekunden auf verspätete Übermittlungen.

Die direkte WebRTC-Verbindung nutzt PeerJS 1.5.5 und dessen öffentlichen Vermittlungsdienst. Netzwerkadressen können für die Gegenstellen sichtbar sein. Nur mit vertrauten Personen spielen. Manche Netzwerke blockieren direkte Verbindungen. Bei Verbindungsabbruch während der Partie ist ein Neustart nötig.

## Musik

„White Christmas“ von Bing Crosby startet beim Öffnen in Endlosschleife. Wenn der Browser dies blockiert, startet die Musik bei der ersten Interaktion. Über ♫ lässt sich die Musik pausieren oder leiser stellen. Optional kann auf jedem Gerät eine eigene Aufnahme ausgewählt werden. Die eigene Aufnahme wird im Browser in IndexedDB gespeichert und beim Start in Schleife abgespielt. Sie wird weder ins Repository hochgeladen noch an andere Spielende übertragen.
