# PDF-Kombi

**Deutsch** · [English below](#english)

PDF-Kombi fügt mehrere PDF-Dateien zu einer Datei zusammen – einfach hineinziehen,
auf **Kombinieren** klicken, fertig. Für Windows und macOS.
Alles passiert auf dem eigenen Computer: kein Upload, keine Cloud, keine Internetverbindung.

> **Status:** Testversion (0.x). Rückmeldungen sind willkommen.

## Download

| | |
|---|---|
| **Windows** 10 / 11 | ⬇️ [**PDF-Kombi-Windows-Setup.exe**](https://github.com/MZMuc/PDF-Kombi/releases/latest/download/PDF-Kombi-Windows-Setup.exe) |
| **Mac** (Apple Silicon und Intel) | ⬇️ [**PDF-Kombi-Mac.dmg**](https://github.com/MZMuc/PDF-Kombi/releases/latest/download/PDF-Kombi-Mac.dmg) |

Die Links laden immer die neueste Version. Ältere Versionen: [Releases](https://github.com/MZMuc/PDF-Kombi/releases).

![PDF-Kombi](assets/screenshot.png)

## Installieren

Die App ist (noch) nicht kostenpflichtig signiert. Deshalb warnen Windows und macOS beim ersten
Mal. Das ist nur einmal nötig und hat nichts mit dem Datenschutz der App zu tun.

- **Windows:** `PDF-Kombi-Windows-Setup.exe` herunterladen.
  1. Meldet der Browser (z. B. Edge) *„… wird nicht häufig heruntergeladen“*: auf **…** (drei Punkte)
     → **Beibehalten** klicken, im nächsten Fenster **Mehr anzeigen → Trotzdem beibehalten**.
  2. Die Datei starten. Erscheint *„Der Computer wurde durch Windows geschützt“*:
     auf **Weitere Informationen** klicken, dann auf **Trotzdem ausführen**.
  3. Den Installer durchklicken. Es sind keine Administratorrechte nötig.
     PDF-Kombi steht danach im Startmenü und startet ab dann ohne Warnung.
- **macOS:** `PDF-Kombi-Mac.dmg` öffnen und PDF-Kombi in den Ordner *Programme* ziehen
  (läuft auf Apple-Silicon- und Intel-Macs). Beim **ersten Start** blockiert macOS die App.
  So gibst du sie einmalig frei:
  1. Im Ordner *Programme* mit der rechten Maustaste auf PDF-Kombi klicken → **Öffnen**.
     Es erscheint die Meldung *„PDF-Kombi.app“ nicht geöffnet*. Dort auf **Fertig** klicken
     (nicht „In den Papierkorb legen“).
  2. **Systemeinstellungen → Datenschutz & Sicherheit** öffnen, nach unten zum Abschnitt
     *Sicherheit* scrollen und bei *„PDF-Kombi.app“ wurde blockiert* auf **Dennoch öffnen** klicken.
     Mit Passwort oder Touch ID bestätigen.
  3. PDF-Kombi erneut öffnen und in der Rückfrage **Dennoch öffnen** wählen.

  Danach startet die App ganz normal per Doppelklick.

**Download prüfen (optional):** Zu jeder Datei gibt es unter
[Releases](https://github.com/MZMuc/PDF-Kombi/releases/latest) eine Prüfsumme (`.sha256`).
Damit lässt sich kontrollieren, dass die Datei unverändert von hier stammt:
Windows (PowerShell) `Get-FileHash PDF-Kombi-Windows-Setup.exe` · Mac (Terminal) `shasum -a 256 PDF-Kombi-Mac.dmg`.
Die angezeigte Zahl muss mit der in der `.sha256`-Datei übereinstimmen.

## So funktioniert es

1. PDF-Dateien in das Fenster ziehen oder über „Dateien auswählen …“ hinzufügen.
2. Bei Bedarf die Reihenfolge ändern (am Griff ziehen oder die Pfeile nutzen).
3. Auf **Kombinieren** klicken.

Die neue Datei heißt wie die **erste Datei der Liste plus „_kombiniert“**, z. B. `Rechnung_kombiniert.pdf`.
Vorhandene Dateien werden nie überschrieben (dann z. B. `Rechnung_kombiniert (2).pdf`).
Mit **Speichern unter …** kann man ausnahmsweise einen anderen Ordner wählen.

**Einstellungen (⚙):**

- Zusatz für den Dateinamen (Standard: `_kombiniert`, auf Englisch `_combined`)
- Speicherort: Ordner der ersten Datei · immer derselbe Ordner · zuletzt verwendeter Ordner
- Sprache: Deutsch oder Englisch. Beim ersten Start richtet sich die Sprache nach dem System:
  Deutsch bei deutschem System, sonst Englisch. Umschalten geht jederzeit oben rechts.

## Datenschutz

- Die PDFs werden **ausschließlich lokal** verarbeitet. Es gibt keinen Server und keinen Upload.
- Die App baut **keine Internetverbindung** auf: keine Statistik, kein Tracking, keine automatischen Updates.
  Das ist auch technisch per Content Security Policy gesperrt (`src-tauri/tauri.conf.json`).
- Gespeichert werden nur die Einstellungen, lokal in einer JSON-Datei:
  - Windows: `%APPDATA%\de.jff.pdfkombi\settings.json`
  - macOS: `~/Library/Application Support/de.jff.pdfkombi/settings.json`
- Es werden keine Daten an das JFF oder Dritte übermittelt.

## Für Entwickler:innen

Aufbau: [Tauri 2](https://tauri.app) (schlanke Desktop-Hülle, Rust) + HTML/JS-Oberfläche +
[pdf-lib](https://pdf-lib.js.org) zum verlustfreien Kombinieren.

| Pfad | Inhalt |
|---|---|
| `src/` | Oberfläche (`index.html`, `app.js`, `styles.css`), Texte DE/EN (`i18n.js`), PDF-Logik (`core.js`) |
| `src-tauri/` | Rust-Teil: Dateien lesen/schreiben, Einstellungen, Fensterkonfiguration |
| `tests/` | Tests der PDF-Logik (`npm test`) |
| `.github/workflows/` | `test.yml`: schnelle Tests bei jeder Änderung · `build.yml`: baut und veröffentlicht die Installer bei einem Versions-Tag |

Voraussetzungen: Node.js 20+, Rust (stable) und die [Tauri-Voraussetzungen](https://tauri.app/start/prerequisites/).

```bash
npm install
npm run dev      # App im Entwicklungsmodus starten
npm test         # Tests
npm run build    # Installer für das eigene System bauen
```

**Neue Version veröffentlichen:** Version in `package.json`, `src-tauri/tauri.conf.json` und
`src-tauri/Cargo.toml` erhöhen, dann ein Tag wie `v0.1.1` pushen. GitHub Actions baut die
Installer und hängt sie unter festen Namen an das Release – die Download-Links oben zeigen
dann automatisch auf die neue Version. (Alternativ auf GitHub ein Release mit neuem Tag anlegen.) Bei normalen Änderungen laufen nur
die schnellen Tests; die Installer werden nicht jedes Mal neu gebaut (spart Energie).

## Lizenz

MIT – siehe [LICENSE](LICENSE).
Entwickelt von JFF – Institut für Medienpädagogik in Forschung und Praxis (Ulrich Tausend) · [jff.de](https://www.jff.de)

---

<a id="english"></a>

## English

PDF-Kombi combines several PDF files into one – drag them in, click **Combine**, done.
For Windows and macOS. Everything happens on your own computer: no upload, no cloud,
no internet connection.

- **Download:** [Windows (PDF-Kombi-Windows-Setup.exe)](https://github.com/MZMuc/PDF-Kombi/releases/latest/download/PDF-Kombi-Windows-Setup.exe) ·
  [Mac (PDF-Kombi-Mac.dmg)](https://github.com/MZMuc/PDF-Kombi/releases/latest/download/PDF-Kombi-Mac.dmg)
- **First start:** the app is not (yet) signed with a paid certificate, so Windows and macOS warn once.
  Windows: if the browser says the file is not commonly downloaded, choose *… → Keep → Show more → Keep anyway*;
  if *Windows protected your PC* appears, click *More info → Run anyway*. No admin rights needed.
  macOS: open the `.dmg` and drag the app into *Applications*. Then (1) right-click the app → *Open*,
  click *Done* in the “not opened” message; (2) go to *System Settings → Privacy & Security*, scroll down to
  *Security* and click *Open Anyway* next to the PDF-Kombi message, confirm with your password;
  (3) open the app again and choose *Open Anyway*. After that it starts normally.
- **Verify the download (optional):** each file has a SHA-256 checksum (`.sha256`) on the
  [Releases](https://github.com/MZMuc/PDF-Kombi/releases/latest) page.
- **Naming:** the new file is named after the first file in the list plus a suffix
  (default `_combined` in English, `_kombiniert` in German). Existing files are never overwritten.
- **Settings:** suffix, save location (folder of the first file / always the same folder /
  last used folder) and language. On first start the app uses German on German systems
  and English otherwise.
- **Privacy:** PDFs are processed locally only; the app makes no network connections
  (enforced by its Content Security Policy) and only stores its settings in a local file.

MIT license. Developed by JFF – Institut für Medienpädagogik in Forschung und Praxis
(Ulrich Tausend) · [jff.de](https://www.jff.de)
