# Blitzschnelle Spiele

Dieses Repository enthält den gemeinsamen Einstieg für **Wörter lesen**, **Lücken füllen**, **Wörter zuordnen** und **Stimmt das?**. Alle vier Spiele verwenden lokale Kinderprofile und sind für die Installation als PWA und den Offlinebetrieb vorbereitet.

Stand dieser Beschreibung: 02.12.2026.

## Spiele und Einstieg

| Datei | Funktion |
|---|---|
| [index.html](index.html) | Spielauswahl, Profilwahl, Ergebnisübersicht und Erwachsenenbereich |
| [woerterlesen/index.html](woerterlesen/index.html) | Wörter lesen |
| [bild-und-satz/index.html](bild-und-satz/index.html) | Lücken füllen |
| [woerterzuordnen/index.html](woerterzuordnen/index.html) | Wörter zuordnen |
| [manifest.webmanifest](manifest.webmanifest) / [sw.js](sw.js) | Gemeinsames Installations- und Offline-Paket |

„Blitzlesen“ bleibt der Repository-Name. Die gemeinsame Oberfläche heißt „Blitzschnelle Spiele“.

## Wörter lesen

Eine Runde dauert bis zu 60 Sekunden; sie endet auch, wenn alle Wörter des Vorrats bestätigt sind. Der große rote Button **Weiter** bestätigt das aktuelle Wort und zeigt das nächste. Das Spiel erkennt weder die Aussprache noch die Richtigkeit des Vorlesens automatisch.

| Stufe | Vorrat | Reihenfolge |
|---|---|---|
| Ultraleicht 1 | 100 Alltagswörter | fest |
| Ultraleicht 2 | dieselben 100 Wörter | neu gemischt |
| Herbst · Stufe 1 | 100 Herbstbegriffe | fest |
| Herbst · Stufe 2 | dieselben 100 Begriffe | neu gemischt |

Das Kind bestätigt jedes Wort ausschließlich mit **Weiter**. Die sichtbare Anzeigezeit wird je Kind und Stufe als Hinweis für spätere Wiederholungen verwendet. Ein langsam angezeigtes Wort gilt nicht als nachgewiesener Lesefehler.

Die anfängliche Zeitgrenze beträgt 0,3 Sekunden × (4 + Buchstabenanzahl). Ab acht verwertbaren Begegnungen wird sie an das mittlere bisherige Lesetempo angepasst (Faktor 0,85–2,5). Die Schwelle liegt immer zwischen 2,5 und 12,5 Sekunden. Das sind vorläufige Spielparameter, keine wissenschaftlich normierten Leseschwellen. Sehr schnelle Klicks unter250ms liefern keine Tempo-Stichprobe; Wörter mit Tab-Unterbrechung werden nicht bewertet. Bei Zeitablauf darf ein ausreichend lange sichtbares unbestätigtes Wort in den Vorrat gelangen, erhöht aber nicht die Wortzahl.

Ein auffälliges Wort kommt sofort in den stufengetrennten Wiederholungsvorrat. Es erscheint in folgenden Runden früh zwischen anderen Wörtern (drei andere Wörter, dann ein Vorratswort). Nach zwei zügigen Begegnungen wird es aus dem Vorrat entfernt. Die Gesamtzahl und die Wortvorräte bleiben erhalten; Reihenfolgen können durch diese Wiederholungsplanung von der ursprünglichen festen Reihenfolge abweichen. Bereits gesammelte Wörter werden erhalten.

Nach Rundenende startet die Leserakete bei **0** und fliegt zur bestätigten Wortzahl. Farbsternen entsprechen die drei Bestwertpunkte; die drei jüngsten Ergebnisse stehen separat. Die Wiederholungstaste und die Anzeige/Zählung „Wörter wiederholt“ entfallen. Neue Ergebnisse haben metricsVersion:3 und speichern keine Wiederholungszahl. Ältere Ergebnisdaten bleiben unverändert erhalten, ihre früheren Wiederholungswerte werden nicht mehr angezeigt. Die Rakete hat keinen gelben Wiederholungsanteil mehr.

Tempo-Stichproben und Wiederholungshinweise bleiben browserlokal im jeweiligen Kinderprofil und der jeweiligen Stufe. Sicherung/Wiederherstellung übernimmt die zusätzlichen Profilfelder; das Leeren der Wortliste setzt auch diese Zeitdaten zurück. Reguläre Runden dauern weiterhin60 Sekunden.

## Lücken füllen

Das Kind betrachtet ein Bild und ergänzt den passenden Satz. Für jede Lücke stehen drei Wortkarten zur Auswahl; genau eine Antwort ist hinterlegt. Wortkarten können in die Lücke gezogen oder ausgewählt und anschließend durch Antippen der Lücke eingesetzt werden.

**60 unterschiedliche Bildsätze mit 60 Bildern** bilden drei Vorräte zu jeweils 20 Sätzen:

| Stufe | Lücken je Satz | Vorrat / Reihenfolge |
|---|---:|---|
| Einfach | 1 | einfache Sätze, fest |
| Etwas schwieriger | 1 | dieselben Sätze, gemischt |
| Noch schwieriger | 2 | mittlere Sätze, fest |
| Schwer | 2 | dieselben Sätze, gemischt |
| Lustig | 2 | lustige Sätze, fest |
| Lustig, aber schwieriger | 2 | dieselben Sätze, gemischt |

Die sechs Stufen verwenden die drei Vorräte mehrfach; es sind insgesamt 60 unterschiedliche Sätze.

- **Zeitrunde:** bis zu einer Minute oder bis alle 20 Sätze gelöst sind. Nach einem vollständigen Satz folgt automatisch die nächste Aufgabe.
- **Übungsmodus:** ohne Zeitlimit, mit Vorwärts-/Rückwärtsnavigation und Zurücksetzen der aktuellen Aufgabe; ohne gespeicherte Rekordwertung.
- Falsche Einsetzversuche bleiben korrigierbar. In Zeitrunden werden gelöste Sätze und falsche Einsetzversuche getrennt dargestellt. „Noch einmal“ zählt hier Einsetzfehler, beim Wörterlesen dagegen Wortwiederholungen.
- Ergebnisse und Bestwerte der Zeitrunden werden je Profil und Stufe gespeichert.

## Wörter zuordnen

Zur Auswahl stehen Farben, Begleiter, Ich, du, er … und Reimwörter. Nach „Los geht’s!“ läuft eine 60-Sekunden-Runde. Der Würfel zeigt die Aufgabe und das Kind tippt die passende von vier Wortkarten an. Eine richtige Antwort zählt einen Punkt und führt zur nächsten Aufgabe. Ein falscher Versuch kann korrigiert werden. Pro Profil und Variante werden die Ergebnisse und der daraus ermittelte Bestwert gespeichert.

## Kinderprofile, Ergebnisse und Erwachsenenbereich

Die gemeinsame Startseite verwaltet Kinderprofile und zeigt pro Stufe oder Variante Bestwerte sowie die drei jüngsten Ergebnisse. Die Daten bleiben im lokalen Speicher dieses Browsers auf diesem Gerät.

Im **Erwachsenenbereich** lassen sich für ein gewähltes Profil:

- einzelne Stufen zurücksetzen,
- Ergebnisse eines Spiels oder aller Spiele zurücksetzen,
- schwierige Wörter löschen,
- das gesamte Profil samt Ergebnissen löschen,
- Sicherungen aller Profile und Spielstände als JSON-Datei herunterladen und wieder einlesen.

Ein Import ersetzt nach Bestätigung die aktuellen Profile und Ergebnisse dieses Pakets durch die Sicherung. Beim Import einer älteren Sicherung (Version 1) bleiben Zuordnungsergebnisse zu Profilen mit derselben ID erhalten. Es gibt keine automatische Cloud-Synchronisierung. Browser-/Websitedaten löschen, privater Modus, eine andere Webadresse oder ein Gerätewechsel können den Zugriff auf bisherige lokale Daten verändern. Vor einem Wechsel eine Sicherungsdatei erstellen und aufbewahren.

Die Messwerte zählen bestätigte Eingaben; sie sind kein standardisierter Lesetest.

## Lokale Vorschau und Veröffentlichung

Es ist kein Build-Schritt erforderlich. Für eine vollständige lokale Vorschau im Repository-Ordner einen statischen Server starten:

```sh
python -m http.server 8765 --bind 127.0.0.1
```

Anschließend http://127.0.0.1:8765/ öffnen. Für die Installation und Service Worker sind HTTPS oder localhost erforderlich; eine direkt geöffnete HTML-Datei bietet kein gemeinsames Offline-Paket.

Beim Bereitstellen den **gesamten Bestand mit den drei Teilspielordnern, Bildern, Symbolen, Manifest und Service Worker** erhalten. Nur die Hauptdatei hochzuladen reicht nicht. Die tatsächliche GitHub-Pages-/Domainkonfiguration ist von den Quelldateien zu unterscheiden.

## Installation, Offline und Aktualisierung

Die Startseite einmal über die vorgesehene Webadresse online öffnen. Der Service Worker enthält alle drei Spiele und alle 90 Lückenfüllbilder. Eine Installation über die Browserfunktion hängt vom Gerät und Browser ab. Den Offlinebetrieb nach vollständigem Laden durch erneutes Öffnen ohne Netz prüfen.

Aktueller Cache im Quellcode: **`blitzlesen-offline-v37`**. Bei Änderungen an den Anwendungsdateien auch den Offline-Cache berücksichtigen. Ein Wechsel von Domain oder Browser überträgt lokale Profile nicht automatisch.

## Technik und Dokumentationsstand

Statische HTML-/CSS-/JavaScript-Dateien ohne externe JavaScript-Bibliotheken. Ergebnisse werden nicht ins Repository hochgeladen.

Die Beschreibung wurde mit Startseite, Teilspielen, Manifest und Service Worker abgeglichen. Gerätebedienung, Installation und Offlinebetrieb müssen separat geprüft werden. Die frühere Aussage „keine Export-/Import-Funktion“ ist durch den vorhandenen Erwachsenenbereich überholt.

Historie: Am 08.10.2026 wurde die Freigabe von Neustart/Stufenwechsel nach Rundenende berichtigt. Der heutige gemeinsame Einstieg und Cache v6 sind davon zu unterscheiden.



## Aktualisierung 31.10.2026

Leserakete aus dem freigegebenen Prototyp in Wörterlesen integriert; Korrektur der Wiederholungstaste, beständige Top3 und Lesetexte übernommen. Gemeinsame Profile, Sicherungen und Erwachsenenbereich bleiben erhalten. Raketenbilder sind vollständig in der HTML-Datei enthalten und damit Teil des Offlinepakets. Keine Änderung der Spielmechanik von Lückenfüllen.



## Lückenfüllen: Strandreise · 31.10.2026
Nach der Minutenrunde hüpft das kleine Würstchen von 0 zur erreichten Satzanzahl auf dem Strandweg zur Lagune. Bei 20 Sätzen öffnet sich Heikes Schatzkiste mit Funkeln. Die drei Bestwerte stehen mit roten, gelben und grünen Sternen in einer gemeinsamen Liste; passende Farbpunkte sitzen auf den Wegstationen. Drei jüngste Ergebnisse werden separat angezeigt. Profile, Stufen und vorhandene Ergebnisdaten bleiben erhalten; historische Fehlversuche werden als solche beschriftet. Richtige Karten fliegen mit einem Tipp in die passende Lücke. Alle Strandbilder und Skripte sind im Offline-Cache v11 enthalten. Die 30 redaktionell ergänzten Aufgaben sind hier noch nicht integriert.


## Lückenfüllen: 90 Aufgaben und Strandziel30 · 31.10.2026
Die drei Bildsatz-Vorräte enthalten je30 Aufgaben (zuvor20); die sechs Spielstufen teilen sich diese90 Aufgaben wie bisher. Alle30 neuen Originalbilder sind als platzsparende WebP-Dateien im Spiel enthalten. Quelle: Projektverwaltung „90_Saetze_3_Bildpakete“. Beim Ritter-Satz wurde die doppelte Auswahlkarte „Pferd“ durch „Schwert“ ersetzt; Lösungen und Sätze bleiben erhalten. Der Strandweg hat Stationen0/10/20/30; die Schatztruhe öffnet sich bei30 Sätzen. Frühere Ergebnisse/Bestwerte behalten ihre tatsächliche Satzanzahl. Timer60 Sekunden, Ein-Tipp-Bedienung, Übungsmodus und Profildaten bleiben erhalten. Offline-Cache v13 enthält alle90 Aufgabenbilder und die vollständigen Strandgrafiken.
