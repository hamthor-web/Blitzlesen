# Browser-Vorschauen für Pull Requests

Blitzlesen veröffentlicht Teststände in [Blitzlesen-Preview](https://github.com/hamthor-web/Blitzlesen-Preview). Ein Vorschau-Link gehört dauerhaft zur Nummer des Pull Requests. Der GitHub-Kommentar nennt den ausgelieferten vollständigen Commit. Beim Schließen wird die Vorschau entfernt.

## Einrichtung

- Im Vorschau-Repository unter **Settings → Pages → Source** einmalig **GitHub Actions** wählen. Die Vorschau muss unter `https://hamthor-web.github.io/Blitzlesen-Preview/` ohne Umleitung auf die Produktionsdomain ausgeliefert werden.
- Im Quellrepository unter **Settings → Secrets and variables → Actions** das Secret `BLITZLESEN_PREVIEW_DISPATCH` hinterlegen. Dafür ein Fine-grained Personal Access Token mit Ablaufdatum, ausschließlich für `hamthor-web/Blitzlesen-Preview` und mit Repository-Berechtigung **Contents: Read and write** verwenden. Das ist die von GitHub verlangte Schreibberechtigung für `repository_dispatch`. Den Wert direkt in GitHub eingeben.
- Nach Freigabe den Infrastruktur-PR in den Standardbranch übernehmen. Der Workflow reagiert auf geöffnete, erneut geöffnete, aktualisierte und geschlossene interne Pull Requests. Das Vorschau-Repository gleicht offene Pull Requests zusätzlich zeitgesteuert ab. Der Pilot ist PR #12.

Die zugelassene Autorin ist `hamthor-web`. Der Head muss aus dem Quellrepository stammen. Die Workflows führen keine Programme aus dem PR aus. Sie veröffentlichen die statischen Dateien einschließlich Medien aus dem exakten Head-Commit. Der Vorschau-Service-Worker speichert keine Dateien offline. Spielstände in der Vorschau liegen auf einer anderen Browser-Origin als die Produktion. Mehrere Vorschauen derselben Vorschau-Origin teilen sich die lokalen Spielstände.

## Abnahme

Für denselben Pilot-PR zwei unterschiedliche Head-Commits über denselben Link prüfen. Der Commit im PR-Kommentar und unter `preview-commit.txt` muss übereinstimmen. Startseite, alle Spiele und Medien im Browser prüfen. Auf Pixel und iPad Hoch- und Querformat, Navigation, Aa-Regler, Fortschrittsanimationen und getrennte Spielstände mit Testprofilen prüfen. Bereinigung mit einem separaten Test-PR prüfen. Produktionsadresse, aktueller Produktionsstand und bestehende Spielstände separat kontrollieren.
