# PDF-Kombi

**Deutsch** · [English below](#english)

PDF-Kombi fügt mehrere PDF-Dateien zu einer Datei zusammen – einfach hineinziehen,
auf **Kombinieren** klicken, fertig. Für Windows und macOS.
Alles passiert auf dem eigenen Computer: kein Upload, keine Cloud, keine Internetverbindung.

![PDF-Kombi](assets/screenshot.png)

## Herunterladen und installieren

Die Installationsdateien gibt es unter [**Releases**](https://github.com/MZMuc/PDF-Kombi/releases)
(bzw. unter *Actions* → letzter Lauf → *Artifacts*).

- **Windows:** `PDF-Kombi_…_x64-setup.exe` starten. Es sind keine Administratorrechte nötig.
  Erscheint „Der Computer wurde durch Windows geschützt“, auf **Weitere Informationen → Trotzdem ausführen** klicken.
- **macOS:** `PDF-Kombi_…_universal.dmg` öffnen und PDF-Kombi in den Ordner *Programme* ziehen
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
  Alternativ geht die Freigabe im Terminal mit einem Befehl:
  `xattr -dr com.apple.quarantine /Applications/PDF-Kombi.app`

Diese Warnungen erscheinen, weil die App (noch) nicht kostenpflichtig signiert ist.
Sie haben nichts mit dem Datenschutz der App zu tun.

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
| `.github/workflows/build.yml` | Baut die Installer für Windows und macOS |

Voraussetzungen: Node.js 20+, Rust (stable) und die [Tauri-Voraussetzungen](https://tauri.app/start/prerequisites/).

```bash
npm install
npm run dev      # App im Entwicklungsmodus starten
npm test         # Tests
npm run build    # Installer für das eigene System bauen
```

**Neue Version veröffentlichen:** Version in `package.json`, `src-tauri/tauri.conf.json` und
`src-tauri/Cargo.toml` erhöhen, dann ein Tag wie `v1.0.1` pushen. GitHub Actions baut die
Installer und legt einen Release-Entwurf an, der unter *Releases* veröffentlicht werden kann.

## Lizenz

MIT – siehe [LICENSE](LICENSE).
Entwickelt von JFF – Institut für Medienpädagogik in Forschung und Praxis (Ulrich Tausend) · [jff.de](https://www.jff.de)

---

<a id="english"></a>

## English

PDF-Kombi combines several PDF files into one – drag them in, click **Combine**, done.
For Windows and macOS. Everything happens on your own computer: no upload, no cloud,
no internet connection.

- **Download:** see [Releases](https://github.com/MZMuc/PDF-Kombi/releases).
  Windows: run the `…_x64-setup.exe` (if SmartScreen appears: *More info → Run anyway*).
  macOS: open the `…_universal.dmg` and drag the app into *Applications*. macOS blocks it on
  first launch. To allow it once: (1) right-click the app → *Open*, then click *Done* in the
  “not opened” message; (2) go to *System Settings → Privacy & Security*, scroll down to
  *Security* and click *Open Anyway* next to the PDF-Kombi message, confirm with your password;
  (3) open the app again and choose *Open Anyway*. After that it starts normally.
  Alternatively, in Terminal: `xattr -dr com.apple.quarantine /Applications/PDF-Kombi.app`
- **Naming:** the new file is named after the first file in the list plus a suffix
  (default `_combined` in English, `_kombiniert` in German). Existing files are never overwritten.
- **Settings:** suffix, save location (folder of the first file / always the same folder /
  last used folder) and language. On first start the app uses German on German systems
  and English otherwise.
- **Privacy:** PDFs are processed locally only; the app makes no network connections
  (enforced by its Content Security Policy) and only stores its settings in a local file.

MIT license. Developed by JFF – Institut für Medienpädagogik in Forschung und Praxis
(Ulrich Tausend) · [jff.de](https://www.jff.de)
