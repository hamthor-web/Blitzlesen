# Blitzschnelle Spiele – verbindliche Design- und Spielregeln
Version 1.10 · 04.12.2026

## Geltung
Bestehende freigegebene Gestaltung erhalten. Referenzen: `woerterlesen/index.html`, `bild-und-satz/index.html`, `game-layout.css`, `display-settings.css` und `display-settings.js`. Gemeinsame Regeln zentral pflegen; keine eigenmächtigen Änderungen an bestehenden Spielen. Abweichungen vorab abstimmen.

## Oberfläche
- Kopfzeile links: Blitzschnelle Spiele, darunter Spielname und kursiv Blitzschnell! in derselben Größe und Farbe. Wörter lesen rot, Lücken füllen grün, Wörter zuordnen blau (#1764b0).
- Zur Spielauswahl rechts neben Titel, Aa ganz rechts; Profilanzeige rechts unter Kopfzeile. Bei schmalen Ansichten Umbruch wie in den bestehenden Spielen. Während des Spiels Titel bei Platzmangel ausblenden.
- Aa ohne Maskottchen. Die gemeinsame Größensteuerung öffnet mittig als Dialog. Beide breiten Regler liegen mit Abstand zu den Bildschirmrändern. „Fertig“ schließt das Fenster, die Werte werden je Spiel gespeichert.
- Navigations- und Startbuttons nach vorhandener Vorlage: flach, hellgrün (#edf5e6), dünne grüne Umrandung (#58744e), dunkelgrüner Text (#233621), kleine Rundung (ca. 10–12 px), kein plastischer Schatten. Würstchen als kleines Kachelmotiv ganz rechts mit etwa 4–5 px Abstand, unabhängig vom mittigen Text. Auch Zur Spielauswahl, Auswahl und Noch einmal entsprechend gestalten. Kein großes Bild neben dem Text.
- Auswahlkacheln: freigegebenes Würstchenmotiv in Knetoptik, Bild über Beschriftung, keine schwarzen Bildränder; ungewählte Kacheln transparent, gewählte mit farbiger Umrandung und heller Akzentfläche. Hochformat zwei Spalten; Querformat verfügbare Breite wie in vorhandenen Spielen nutzen. Die Kachel öffnet die gewählte Runde mit verfügbarer Größensteuerung. Erst „Start“ zeigt die erste Aufgabe und startet bei Zeitrunden die Uhr. „Noch einmal“ führt wieder zu „Start“.
- Große, kontrastreiche Lesewörter, ausreichend große Berührungsflächen, kurze kindgerechte Texte. Keine überflüssigen Erklärungen. Sicherheitsabstände und Hoch-/Querformat berücksichtigen. Keine abgeschnittenen Inhalte.
- Gemeinsame Profilverwaltung nutzen; Spielstände je Profil und Spielvariante getrennt halten. Bestehende Daten nicht überschreiben. Bestwerte, Verlauf, Sicherung und Zurücksetzen konsistent integrieren.


## Spielkacheln auf der Startseite
Die Spielauswahl in `index.html` ist die Vorlage für alle weiteren Spiele. Auf jeder Kachel steht der Spieltitel über dem kursiven „Blitzschnell!“. Beide Zeilen haben dieselbe Schriftgröße, dieselbe Schriftstärke und dieselbe Spielfarbe. Die Schriftgrößen passen sich für alle Kacheln gemeinsam an die Bildschirmgröße an.

Für neue Spiele die gemeinsame `.game-card`-Gestaltung übernehmen und die Spielfarbe über `--game-title-color` an der Kachel setzen. Diese Farbe auch für Titel und „Blitzschnell!“ in der Spielkopfzeile verwenden. Die heutigen Referenzfarben sind Rot (`#d82330`) für Wörter lesen, Grün (`#17684d`) für Lücken füllen und Blau (`#1764b0`) für Wörter zuordnen. Neue Kacheln im Hoch- und Querformat mit den bestehenden vergleichen.

## Wörter zuordnen – Blitzschnell!
Drittes Spiel, blau, eigenes freigegebenes Würstchen mit Würfel. Genau vier Auswahlkacheln: Farben, Begleiter, Ich, du, er …, Reimwörter. Keine Wortanfänge, Wortarten oder Mehrzahl.
- Die vier Auswahlkacheln füllen die verfügbare Höhe unter der Überschrift. Die Zeitrunde dauert 60 Sekunden. Würfel und vier Wortkarten; einzige Arbeitsanweisung: Was passt?
- Würfel in Knetoptik, bei Farben Farbe UND Farbwort sichtbar, kontrastreiche Schrift.
- Je Aufgabe genau eine richtige und drei eindeutig falsche, unterschiedliche Antworten. Positionen mischen. Falsche Antwort: Überlege noch einmal, erneuter Versuch; richtige Antwort: Richtig!, Punkt und automatisch nächste Aufgabe. Keine Mehrfachwertung. Bei einer neuen Aufgabe alle vier Karten neutral anzeigen. Timer bei Verlassen stoppen.
- Ausgangswörter bzw. Würfelseiten ohne Zurücklegen mischen, erst nach vollständigem Durchlauf neu mischen; auch an der Durchlaufgrenze keine unmittelbare Wiederholung. Richtige Antwortwörter je Ausgangswort ebenfalls ohne Wiederholung bis Vorrat erschöpft. Bei Reimen beginnt jede neue 60-Sekunden-Runde mit dem vollständig neu gemischten Pool.
- Farben verbindlich: Weiß – Schnee, Milch, Salz, Zucker; Gelb – Sonnenblume, Zitrone, Sonne; Orange – Orange, Mandarine, Kürbis; Grün – Gras, Gurke, Erbse; Rot – Erdbeere, Kirsche, Tomaten; Schwarz – Ruß, Kohle, Rabe. Kein Blau, kein Blut.
- Begleiter: der, die, das, ein, eine in einem Spiel. Ein akzeptiert männliche und sächliche Nomen; einer nicht als Nominativartikel verwenden.
- Personalpronomen: ich, du, er/sie/es, wir, ihr, sie; passende konjugierte Verben. Mehrdeutig passende Verbformen dürfen nicht als falsche Karten erscheinen.
- Reimwörter: Ausgangswort und genau ein passendes Reimwort unter vier Karten. Der Reimpool enthält 37 verschiedene Ausgangswörter. Wortbestände außer Farben sind noch nicht endgültig abgestimmt.
- Ergebnis: Anzahl richtiger Antworten, Bestwert, Würfelbrücke, Noch einmal und Auswahl. Schrift und Größenregler folgen den gemeinsamen Spielregeln.
- Würfelbrücke je Kinderprofil und Teilspiel. Der gültige Bestwert bestimmt die Länge. Ab Würfel 8 steigt der Weg über den Fluss, Würfel 20 erreicht das andere Ufer. Dahinter geht die Würfelstraße weiter.
- Das Würstchen hüpft stets vom Start bis zum aktuellen Rundenergebnis. Auf dem letzten Würfel schaut es über die Kante und zeigt den Klasse-Daumen. Nur erreichte Rundenenden bekommen eine bleibende Zahl auf der Vorderseite. Auch eine kürzere Runde kann so eine Zahl ergänzen.
- Bestwert und markierte Rundenenden gehören zur bestehenden Spielstandspeicherung samt Sicherung und Zurücksetzen. Die Brückengrafiken werden für den Offline-Betrieb mitgespeichert.

## Wörter lesen – Blitzschnell!
- Während der Runde sitzen „Zurück“ und „Weiter“ direkt unter der kompakten Lesewortkachel. Im Hochformat steht diese Gruppe mittig unter der Zeitanzeige. Die Größenregler wirken weiterhin auf Spielfläche und Schrift.
- „Zurück“ zeigt das vorige Wort. Die Zeit läuft weiter. Beim ersten „Weiter“ je Wort wird ein Punkt gezählt. Das Wiederansehen ändert die Punktzahl und den Wortvorrat nicht.

## Stimmt das? – Blitzschnell!

Viertes Spiel, violett (`#6735a5`). Drei Schwierigkeitsstufen und die vierte Themenkachel Winter (20 Sätze, je zehn wahr und falsch), jeweils vier Zeitvarianten. In der Schwierigkeitsauswahl im Hochformat beginnt die Kopfzeile oben. Bei normaler Spielfeldgröße stehen die vier Kacheln untereinander und nutzen den verfügbaren Platz bis zum Wiederholungsbutton. Der Aa-Regler für die Spielfeldgröße skaliert Kacheln und Motive. Bei kleinerer Einstellung passen zwei Kacheln nebeneinander, sofern genug Platz für die Beschriftung bleibt. Bei großer Schrift oder wenig Höhe kann die Ansicht scrollen. Die frühere Schriftgröße von 150 Prozent ist jetzt die Ausgangsgröße von 100 Prozent. Der Aa-Regler reicht von 80 bis 150 Prozent dieser Ausgangsgröße. Vor dem Start zeigt ein Beispielsatz die eingestellte Schrift- und Lesefeldgröße. Bei diesem Spiel gehören die Aa-Regler zum Seitenlayout, damit das Spielfeld beim Einstellen sichtbar bleibt. Eine laufende Zeitrunde pausiert währenddessen.

Die Reihenfolge am Rundenende folgt der Würfelbrücke:

1. Mittig oben die gewählte Variante, bestehend aus Stufe und Rundendauer. Darunter die Anzahl richtiger Antworten und der Bestwert auf gemeinsamer Grundlinie. Bei engem Platz dürfen beide Angaben umbrechen.
2. Variante und Ergebniszahl nutzen `clamp(24px, 5vw, 42px)`, die Ergebniszahl mit Schriftgewicht 800. Der violette Bestwert nutzt `clamp(16px, 3.4vw, 24px)` und Gewicht 750. Alle drei Texte folgen dem Aa-Schriftregler. Im kurzen Querformat folgt nur die Variantenüberschrift der verfügbaren Höhe mit `clamp(24px, 7dvh, 42px)`.
3. Der Wolkenweg steht unter den Zahlen. Im kurzen Querformat ist die Szene kompakter, damit darunter beide Aktionen sichtbar bleiben. Der Aa-Spielfeldregler skaliert die Szene. Die Wolkenzahl wächst bei Bedarf in Zehnerschritten, der Ballon fliegt vom Start bis zum aktuellen Rundenergebnis. Nur tatsächlich erreichte Wolken behalten ihre Zahl.
4. Unter der Szene folgen „Noch einmal“ und „‹ Zurück zur Auswahl“ in dieser Reihenfolge. Wie bei der Würfelbrücke haben die hellgrünen Buttons mindestens 54 px Höhe, 11 px Eckenradius und die Schriftgröße `clamp(17px, 3vw, 22px)` mit Aa-Skalierung. Das 38 px große Würstchenmotiv sitzt 5 px vom rechten Rand entfernt. Im Hochformat teilen sich die Buttons die Zeile gleichmäßig, solange beide gut lesbar bleiben. Im Querformat steht das Paar mittig.
5. „Noch einmal“ führt zum Start derselben Variante, „‹ Zurück zur Auswahl“ zur Schwierigkeitsauswahl. Ergebnisverlauf, Bestwert und Wolkenlandungen bleiben je Kinderprofil, Stufe und Zeitvariante getrennt.

Bei einer von der hinterlegten Lösung abweichenden Antwort bleibt der Satz sichtbar und die Uhr pausiert. „Darüber reden“ ist hervorgehoben. „Weiter“ wertet die Antwort als falsch. Im Gespräch bestätigen Erwachsene „Richtig begründet“ oder „Falsch“. Danach folgt automatisch der nächste Satz und die Uhr läuft weiter. Eine beim ersten Auftreten akzeptierte Begründung zählt regulär und erzeugt keinen neuen Fehlereintrag. Ein bestätigter Fehler wird für eine spätere Wiederholung gespeichert.

Mit „Ballonfahrt abspielen“ lässt sich derselbe Flug erneut ansehen. Bei aktivierter Systemeinstellung für reduzierte Bewegung wird das Ziel zunächst ohne Flug angezeigt, die Wiedergabe lässt sich manuell starten. Bei null Punkten bleibt der Ballon am Start.

## Abnahme
Vor Veröffentlichung Syntax und tatsächliche Bedienung prüfen: alle vier Varianten, eindeutige Lösungen, Durchlaufgrenzen, Timer, Navigation, Profile, Bestwerte, Offlinebetrieb sowie Hoch-/Querformat. Optisch gegen bestehende Spiele vergleichen. Geplant, implementiert, getestet und veröffentlicht getrennt dokumentieren.

## Verbindliche Layoutregel – ausgewogene Bildschirmaufteilung

- Elemente so anordnen, dass die verfügbare Bildschirmfläche sinnvoll genutzt wird und ein ästhetisches, ausgewogenes Gesamtbild entsteht. Hoch- und Querformat jeweils eigenständig berücksichtigen.
- Buttons und Spielfelder müssen gut lesbar und sicher bedienbar sein; ihre Größe richtet sich nach Inhalt, Zielgruppe und verfügbarer Fläche.
- Spielfelder mit nur einem Wort oder wenig Inhalt nicht künstlich vergrößern, nur um freien Platz zu füllen. Stattdessen kompakte Spielfelder und zugehörige Bedienelemente als zusammengehörige Gruppe bei ausreichend Platz vertikal eher mittig anordnen.
- Keine unnötige Ausrichtung am oberen Bildschirmrand, wenn dadurch unten viel ungenutzter Leerraum entsteht. Freiraum ausgewogen verteilen; notwendige Navigation, Statusanzeigen und Sicherheitsabstände erhalten.
- Bei der Abnahme beide Bildschirmformate visuell prüfen, auch bei unterschiedlichen Aa-Einstellungen. Keine starren Mindestmaße oder erzwungene Zentrierung bei Platzmangel ableiten.
