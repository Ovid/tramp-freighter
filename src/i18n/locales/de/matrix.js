/** @fileoverview German messages for the code viewer. */

/** @type {Partial<Record<import('../en/index.js').MessageKey, string>>} */
const DE = {
  'matrix.open': 'In die Matrix',
  'matrix.back': 'Zurück zum Spiel',
  'matrix.up': 'Nach oben',
  'matrix.loading': 'Code wird geladen\u00a0…',
  'matrix.failed':
    'Die Code-Ansicht konnte nicht heruntergeladen werden. Prüf deine Verbindung, geh zurück zum Spiel und öffne sie noch einmal. Klappt auch das nicht, lade die Seite neu: Dein Spiel ist gespeichert.',
  'matrix.trail.label': 'Wo du gerade bist',
  'matrix.trail.top': 'Code',
  'matrix.trail.source': 'Quelltext',
  'matrix.region.encounters.name': 'Begegnungen',
  'matrix.region.people.name': 'Leute und Geschichten',
  'matrix.region.travel.name': 'Sternenkarte und Reisen',
  'matrix.region.trade.name': 'Handel und Schiff',
  'matrix.region.language.name': 'Sprache und Klang',
  'matrix.region.state.name': 'Spielzustand und Spielstände',
  'matrix.region.rules.name': 'Regeln und Werkzeuge',
  'matrix.region.screens.name': 'Bildschirme und Bedienung',
  'matrix.top.heading': 'Der Code dieses Spiels',
  'matrix.top.intro':
    'Das ist der Code hinter dem Spiel, das du gerade spielst. Jeder Stern ist eine Datei: je länger die Datei, desto größer der Stern. Such dir eine Region aus, um ihre Dateien zu sehen, und dann eine Datei, um zu erfahren, was sie tut, wovon sie abhängt und wie gut sie getestet ist. Oder wie schlecht.',
  'matrix.top.beams':
    'Die Strahlen sind keine Wurmlöcher. Sie zeigen, welche Regionen aufeinander angewiesen sind. Je dicker der Strahl, desto mehr Verbindungen gibt es zwischen ihren Dateien.',
  'matrix.top.source':
    'Diese Zahlen stammen vom Projekt selbst, du solltest sie also nicht einfach glauben müssen. Gemessen wurden sie beim Bau dieser Version. Führ „make cover“ in einer Kopie des Codes aus, dann kannst du Abdeckung und Testergebnisse selbst prüfen.',
  'matrix.figures': 'Zahlen',
  'matrix.figure.files': 'Codedateien',
  'matrix.figure.testFiles': 'Testdateien',
  'matrix.figure.coverage': 'Abdeckung der Anweisungen',
  'matrix.figure.decisions': 'Dokumentierte Entwurfsentscheidungen',
  'matrix.figure.untested': 'Dateien, die kein Test direkt importiert',
  'matrix.figure.untestedNote':
    'Das heißt nicht, dass sie ungetestet sind. Viele werden über die Dateien getestet, die sie benutzen.',
  'matrix.figure.lines': 'Zeilen',
  'matrix.figure.notMeasured': 'Nicht gemessen',
  'matrix.figure.notMeasuredBuild': 'In diesem Build nicht gemessen',
  'matrix.figure.unmeasured':
    '{count, plural, one {# Datei wurde nicht gemessen und zählt nicht mit.} other {# Dateien wurden nicht gemessen und zählen nicht mit.}}',
  'matrix.number': '{value, number}',
  'matrix.lines': '{count, plural, one {# Zeile} other {# Zeilen}}',
  'matrix.fileCount': '{count, plural, one {# Datei} other {# Dateien}}',
  'matrix.linkCount':
    '{count, plural, one {# Verbindung} other {# Verbindungen}}',
  'matrix.weak.leastCovered': 'Dateien mit der geringsten Abdeckung',
  'matrix.weak.notMeasured':
    'Die Abdeckung wurde in diesem Build nicht gemessen, also gibt es hier nichts Ehrliches zu zeigen.',
  'matrix.weak.largest': 'Größte Dateien',
  'matrix.regions': 'Regionen',
  'matrix.decisions': 'Entwurfsentscheidungen',
  'matrix.issues': 'Bekannte Probleme',
  'matrix.issues.backlog': 'Haupt-Backlog',
  'matrix.issues.reviews': 'Offene Punkte aus Code-Reviews',
  'matrix.issues.reviewsNote':
    'Niemand hat sie überprüft. Manche sind vielleicht falsch, andere veraltet.',
  'matrix.region.files': 'Dateien',
  'matrix.region.links': 'Verbundene Regionen',
  'matrix.region.noLinks': 'Keine anderen Regionen.',
  'matrix.file.uses': 'Benutzt',
  'matrix.file.usedBy': 'Wird benutzt von',
  'matrix.file.noLinks': 'Keine Dateien auf dieser Karte.',
  'matrix.file.tests': 'Tests, die sie importieren',
  'matrix.file.noTests':
    'Kein Test importiert diese Datei direkt. Das heißt nicht, dass sie ungetestet ist: Tests können sie über die Dateien erreichen, die sie benutzen.',
  'matrix.region.encounters.about':
    'Piraten, Zollkontrollen, Pannen und Notrufe. Dieser Code entscheidet, wann sie auftauchen, was du dagegen tun kannst und was es dich kostet.',
  'matrix.region.people.about':
    'Die Leute, die du triffst, was sie sagen und anbieten, und die Aufträge, die du annimmst. Auch die Geschichten des Spiels stecken hier.',
  'matrix.region.travel.about':
    'Die Sterne, die Wurmlöcher dazwischen, die 3D-Karte und alles, was bei einem Sprung passiert.',
  'matrix.region.trade.about':
    'Kaufen, Verkaufen, Fracht und die Schulden, die du loswerden willst. Auch dein Schiff ist hier: Treibstoff, Reparaturen und Upgrades.',
  'matrix.region.language.about':
    'So spricht das Spiel Englisch, Deutsch, Französisch, Spanisch, Portugiesisch, Indonesisch, Chinesisch, Japanisch und Russisch. Auch alle Klänge entstehen hier.',
  'matrix.region.state.about':
    'Alles, was das Spiel über dich weiß, und der Code, der es speichert, lädt und repariert, wenn etwas schiefgeht.',
  'matrix.region.rules.about':
    'Kleine Werkzeuge und Regeln, auf die sich der Rest des Spiels stützt, etwa der Kalender und ein Zufall, der sich exakt wiederholen lässt.',
  'matrix.region.screens.about':
    'Titelbildschirm, Ansichten und Schaltflächen, dazu der Code, der entscheidet, welchen Bildschirm du gerade siehst.',
  'matrix.source.open': 'Quelltext lesen',
  'matrix.source.loading': 'Datei wird geladen\u00a0…',
  'matrix.source.failed':
    'Diese Datei konnte nicht heruntergeladen werden. Prüf deine Verbindung, geh eine Ebene nach oben und öffne sie noch einmal. Klappt auch das nicht, lade die Seite neu: Dein Spiel ist gespeichert.',
  'matrix.source.width': 'Breite des Quelltexts',
  'matrix.sphere.failed':
    'Die 3D-Ansicht lässt sich in diesem Browser nicht darstellen. Alles, was sie zeigt, steht auch hier im Text.',
};
export default DE;
