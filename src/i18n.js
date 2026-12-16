// All texts of the app in German and English.
// Placeholders in curly braces, e.g. {name}, are filled in by the app.

const JFF_LINK = '<a href="https://www.jff.de">jff.de</a>';
const REPO_LINK = '<a href="https://github.com/MZMuc/PDF-Kombi">github.com/MZMuc/PDF-Kombi</a>';

export const TEXTS = {
  de: {
    settings: 'Einstellungen',
    about: 'Über PDF-Kombi',
    close: 'Schließen',
    done: 'Fertig',
    languageSwitch: 'English',
    languageSwitchTitle: 'Switch to English',

    dropTitle: 'PDF-Dateien hierher ziehen',
    dropOr: 'oder',
    chooseFiles: 'Dateien auswählen …',
    filterName: 'PDF-Dateien',
    privacyNote: 'Alles bleibt auf diesem Computer. Nichts wird hochgeladen.',

    listTitle: 'Reihenfolge',
    listHint: 'Zum Umsortieren am Griff ziehen oder die Pfeile nutzen.',
    moveUp: 'Nach oben',
    moveDown: 'Nach unten',
    remove: 'Entfernen',
    dragHandle: 'Ziehen zum Umsortieren',

    combine: 'Kombinieren',
    saveAs: 'Speichern unter …',
    clear: 'Liste leeren',
    needTwo: 'Mindestens zwei PDF-Dateien hinzufügen.',
    willSave: 'Wird gespeichert als „{name}.pdf“ in {dir}',
    working: 'Wird kombiniert …',

    saved: 'Gespeichert: {name}',
    savedIn: 'im Ordner {dir}',
    showInFolder: 'Im Ordner zeigen',
    skippedNonPdf: '{count} Datei(en) übersprungen – nur PDF-Dateien werden kombiniert.',
    errEncrypted: '„{file}“ ist geschützt (verschlüsselt) und kann nicht kombiniert werden.',
    errInvalid: '„{file}“ ist keine gültige PDF-Datei oder beschädigt.',
    errRead: '„{file}“ konnte nicht gelesen werden: {detail}',
    errSave: 'Die Datei konnte nicht gespeichert werden: {detail}',
    errFixedMissing: 'Der eingestellte Speicherordner wurde nicht gefunden. Bitte in den Einstellungen einen anderen Ordner wählen.',
    chooseFolderTitle: 'Ordner zum Speichern wählen',
    targetMissing: 'Der zuletzt verwendete Ordner „{dir}“ ist nicht erreichbar. Beim Kombinieren fragt die App, wohin gespeichert werden soll.',
    largeTitle: 'Sehr große Dateien',
    largeText: 'Die ausgewählten PDFs sind zusammen etwa {size} MB groß. Das Kombinieren kann eine Weile dauern und viel Arbeitsspeicher brauchen. Trotzdem kombinieren?',
    cancel: 'Abbrechen',

    dirSource: 'dem Ordner der ersten Datei',
    dirFixed: 'dem festen Ordner',
    dirLast: 'dem zuletzt verwendeten Ordner',

    setLanguage: 'Sprache',
    setSuffix: 'Zusatz für den Dateinamen',
    setSuffixHelp: 'Die neue Datei heißt wie die erste Datei in der Liste, plus diesem Zusatz.',
    setSuffixExample: 'Beispiel: Rechnung.pdf → {example}',
    setSuffixReset: 'Standard',
    setFolder: 'Speichern in …',
    modeSource: 'Ordner der ersten Datei',
    modeSourceHelp: 'Die neue Datei landet neben der ersten Datei der Liste.',
    modeFixed: 'Immer im selben Ordner',
    modeFixedHelp: 'Ein Ordner, den du hier festlegst.',
    modeLast: 'Zuletzt verwendeter Ordner',
    modeLastHelp: 'Dort, wo zuletzt gespeichert wurde – auch über „Speichern unter …“.',
    chooseFolder: 'Ordner wählen …',
    noFolder: 'Noch kein Ordner gewählt',
    noLastFolder: 'Noch nichts gespeichert – bis dahin: Ordner der ersten Datei',

    aboutHtml: `
      <h3>So funktioniert PDF-Kombi</h3>
      <ol>
        <li>PDF-Dateien in das Fenster ziehen oder über „Dateien auswählen …“ hinzufügen.</li>
        <li>Bei Bedarf die Reihenfolge ändern: am Griff ziehen oder die Pfeile nutzen.</li>
        <li>Auf <strong>Kombinieren</strong> klicken. Fertig.</li>
      </ol>
      <p>Die neue Datei heißt wie die erste Datei der Liste, ergänzt um einen Zusatz
      (Standard: „_kombiniert“). Wo sie gespeichert wird, legst du in den Einstellungen fest:
      im Ordner der ersten Datei, immer im selben Ordner oder im zuletzt verwendeten Ordner.
      Vorhandene Dateien werden nie überschrieben – stattdessen wird z.&nbsp;B.
      „Rechnung_kombiniert (2).pdf“ angelegt. Die Seiten werden unverändert übernommen:
      Text bleibt durchsuchbar, die Qualität bleibt gleich. Inhalte der Seiten (z.&nbsp;B. Links
      oder Formularfelder) werden dabei ebenfalls übernommen – PDF-Kombi ist kein Werkzeug,
      um verdächtige PDFs zu bereinigen.</p>

      <h3>Datenschutz</h3>
      <ul>
        <li><strong>Alles bleibt auf deinem Computer.</strong> Die PDF-Dateien werden
        ausschließlich lokal verarbeitet. Es gibt keinen Server, keinen Upload und keine Cloud.</li>
        <li><strong>Keine Internetverbindung.</strong> PDF-Kombi funktioniert vollständig offline.
        Es gibt keine Statistik, kein Tracking, keine Werbung, keine Konten und keine
        automatischen Updates. Eine Sicherheitsrichtlinie in der App (Content Security Policy)
        verhindert zusätzlich technisch, dass die App Verbindungen ins Internet aufbaut.
        Nur wenn du selbst auf einen Link wie den unten klickst, öffnet sich dein Browser.</li>
        <li><strong>Nur PDF-Dateien.</strong> Die App liest ausschließlich die PDF-Dateien,
        die du hineinziehst oder auswählst, und legt nur neue PDF-Dateien an.
        Bestehende Dateien werden nie verändert oder überschrieben.</li>
        <li><strong>Gespeichert wird nur das Nötigste – und nur lokal:</strong> deine
        Einstellungen (Sprache, Zusatz, Speicherort und der zuletzt verwendete Ordner)
        in einer kleinen Datei auf diesem Computer. Die Inhalte der PDFs werden nirgends
        zwischengespeichert.</li>
        <li>Da keine Daten deinen Computer verlassen, werden auch keine personenbezogenen Daten
        an das JFF oder an Dritte übermittelt. Für die Nutzung braucht es deshalb z.&nbsp;B.
        keinen Vertrag zur Auftragsverarbeitung nach DSGVO. Wer die kombinierten Dateien
        weitergibt, bleibt dafür wie gewohnt selbst verantwortlich.</li>
        <li><strong>Nachprüfbar:</strong> Der gesamte Quellcode ist offen einsehbar.</li>
      </ul>

      <h3>Open Source</h3>
      <p>PDF-Kombi ist freie Software unter der MIT-Lizenz.<br>
      Entwickelt von JFF – Institut für Medienpädagogik in Forschung und Praxis
      (Ulrich Tausend) · ${JFF_LINK}</p>
      <p>Quellcode: ${REPO_LINK}</p>
      <p class="small">Verwendet die Open-Source-Bausteine pdf-lib (MIT-Lizenz) und
      Tauri (MIT-/Apache-2.0-Lizenz).</p>
    `,
    version: 'Version {version}',
  },

  en: {
    settings: 'Settings',
    about: 'About PDF-Kombi',
    close: 'Close',
    done: 'Done',
    languageSwitch: 'Deutsch',
    languageSwitchTitle: 'Auf Deutsch umschalten',

    dropTitle: 'Drag PDF files here',
    dropOr: 'or',
    chooseFiles: 'Choose files …',
    filterName: 'PDF files',
    privacyNote: 'Everything stays on this computer. Nothing is uploaded.',

    listTitle: 'Order',
    listHint: 'Drag the handle or use the arrows to change the order.',
    moveUp: 'Move up',
    moveDown: 'Move down',
    remove: 'Remove',
    dragHandle: 'Drag to reorder',

    combine: 'Combine',
    saveAs: 'Save as …',
    clear: 'Clear list',
    needTwo: 'Add at least two PDF files.',
    willSave: 'Will be saved as “{name}.pdf” in {dir}',
    working: 'Combining …',

    saved: 'Saved: {name}',
    savedIn: 'in the folder {dir}',
    showInFolder: 'Show in folder',
    skippedNonPdf: '{count} file(s) skipped – only PDF files are combined.',
    errEncrypted: '“{file}” is protected (encrypted) and cannot be combined.',
    errInvalid: '“{file}” is not a valid PDF file or is damaged.',
    errRead: '“{file}” could not be read: {detail}',
    errSave: 'The file could not be saved: {detail}',
    errFixedMissing: 'The chosen save folder was not found. Please choose another folder in the settings.',
    chooseFolderTitle: 'Choose a folder to save to',
    targetMissing: 'The last used folder “{dir}” is not reachable. When you combine, the app will ask where to save.',
    largeTitle: 'Very large files',
    largeText: 'The selected PDFs add up to about {size} MB. Combining them may take a while and use a lot of memory. Combine anyway?',
    cancel: 'Cancel',

    dirSource: 'the folder of the first file',
    dirFixed: 'the fixed folder',
    dirLast: 'the last used folder',

    setLanguage: 'Language',
    setSuffix: 'Text added to the file name',
    setSuffixHelp: 'The new file is named like the first file in the list, plus this text.',
    setSuffixExample: 'Example: Invoice.pdf → {example}',
    setSuffixReset: 'Default',
    setFolder: 'Save to …',
    modeSource: 'Folder of the first file',
    modeSourceHelp: 'The new file is placed next to the first file in the list.',
    modeFixed: 'Always the same folder',
    modeFixedHelp: 'A folder you choose here.',
    modeLast: 'Last used folder',
    modeLastHelp: 'Where you saved last time – including via “Save as …”.',
    chooseFolder: 'Choose folder …',
    noFolder: 'No folder chosen yet',
    noLastFolder: 'Nothing saved yet – until then: folder of the first file',

    aboutHtml: `
      <h3>How PDF-Kombi works</h3>
      <ol>
        <li>Drag PDF files into the window or add them with “Choose files …”.</li>
        <li>Change the order if needed: drag the handle or use the arrows.</li>
        <li>Click <strong>Combine</strong>. Done.</li>
      </ol>
      <p>The new file is named like the first file in the list, plus a suffix
      (default: “_combined”). Where it is saved is up to you in the settings:
      the folder of the first file, always the same folder, or the last used folder.
      Existing files are never overwritten – instead, e.g. “Invoice_combined (2).pdf”
      is created. Pages are copied unchanged: text stays searchable and quality stays the same.
      Page contents (e.g. links or form fields) are copied as well – PDF-Kombi is not a tool for
      cleaning up suspicious PDFs.</p>

      <h3>Privacy</h3>
      <ul>
        <li><strong>Everything stays on your computer.</strong> PDF files are processed
        locally only. There is no server, no upload and no cloud.</li>
        <li><strong>No internet connection.</strong> PDF-Kombi works completely offline.
        There are no statistics, no tracking, no ads, no accounts and no automatic updates.
        In addition, a security policy inside the app (Content Security Policy) technically
        prevents the app from connecting to the internet. Your browser only opens if you
        click a link such as the one below yourself.</li>
        <li><strong>PDF files only.</strong> The app only reads the PDF files you drag in or
        choose, and only creates new PDF files. Existing files are never changed or overwritten.</li>
        <li><strong>Only the bare minimum is stored – and only locally:</strong> your settings
        (language, suffix, save location and the last used folder) in a small file on this
        computer. The contents of the PDFs are never cached anywhere.</li>
        <li>Since no data leaves your computer, no personal data is transferred to JFF or to
        third parties. Using the app therefore does not require, for example, a data processing
        agreement under the GDPR. As usual, whoever passes on the combined files remains
        responsible for doing so.</li>
        <li><strong>Verifiable:</strong> the complete source code is publicly available.</li>
      </ul>

      <h3>Open source</h3>
      <p>PDF-Kombi is free software under the MIT license.<br>
      Developed by JFF – Institut für Medienpädagogik in Forschung und Praxis
      (Ulrich Tausend) · ${JFF_LINK}</p>
      <p>Source code: ${REPO_LINK}</p>
      <p class="small">Uses the open source components pdf-lib (MIT license) and
      Tauri (MIT/Apache 2.0 license).</p>
    `,
    version: 'Version {version}',
  },
};
