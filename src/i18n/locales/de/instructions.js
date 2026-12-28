/** @fileoverview German messages for the captain's briefing. */

/** @type {Partial<Record<import('../en/index.js').MessageKey, string>>} */
const DE = {
  'instructions.modal.title': 'Briefing für Captains',
  'instructions.goal.heading': 'Dein Ziel',
  'instructions.goal.retire':
    'Seit Jahren schleppst du Fracht durch die Wurmlöcher des Sol-Sektors. Schlechte Geschäfte, üble Begegnungen und die ewigen Kosten für dein Schiff haben Spuren hinterlassen. Du hast genug. Du willst nur noch genügend Credits, um dich irgendwo zur Ruhe zu setzen und nie wieder eine Frachtliste zu sehen.',
  'instructions.goal.debt':
    'Es gibt nur ein Problem: Du schuldest Marcus Cole hunderttausend Credits, und Geduld ist nicht seine Stärke. Die Zinsen laufen. Sieh auf einer Station unter {finance} nach, bevor dich die Bedingungen überraschen.',
  'instructions.goal.reputation':
    'Handle klug, zahl deine Schulden ab und bau dir einen Ruf auf. Wer hier draußen lange durchhält, ist nicht nur reich, sondern kennt auch die richtigen Leute. Es gibt Gerüchte über Routen jenseits der bekannten Wege, aber die verrät niemand einfach so. Verdien dir das Vertrauen.',
  'instructions.goal.clearDebt':
    'Wenn du deine Schulden loswirst, hat der Sektor vielleicht {more}.',
  'instructions.goal.clearDebtMore': 'mehr zu bieten, als du ahnst',
  'instructions.goal.cargo':
    'In deinem Frachtraum liegen 20 Einheiten Getreide. Das reicht für den Anfang, aber Rohstoffe wie Getreide und Erz bringen wenig ein. Das große Geld steckt in Fertigwaren: {electronics}, {parts}, {medicine}. Manche Waren sind in manchen Systemen reguliert. Der Zoll kann sie beschlagnahmen und dir eine höhere Strafe aufbrummen, als du bezahlen kannst. Achte also vor dem Kauf auf den Hinweis {restricted} und sieh vor dem Sprung in die Systemansicht. Unter {manifest} siehst du, was du geladen hast.',
  'instructions.goal.electronics': 'Elektronik',
  'instructions.goal.parts': 'Ersatzteile',
  'instructions.goal.medicine': 'Medikamente',
  'instructions.navigation.heading': 'Navigation',
  'instructions.navigation.travel':
    'Die Sternenkarte zeigt 135 echte Sterne in 99 Systemen, die durch Wurmlöcher verbunden sind. Klick im Schnellzugriff auf {systemInfo}, um Details und Wurmlochverbindungen eines Systems zu sehen und dorthin zu springen. Jeder Sprung kostet Treibstoff und Zeit.',
  'instructions.navigation.buttons':
    'Die Medaille öffnet {achievements}, das Zahnrad {settings}.',
  'instructions.ship.heading': 'Dein Schiff',
  'instructions.ship.defaultName': 'Dein Schiff',
  'instructions.ship.quirks':
    '{shipName} ist gebraucht: ein Tanaka-Frachter der Baureihe Mark III. Jedes gebrauchte Schiff hat seine Macken. Vielleicht ist deins besonders sparsam, vielleicht fliegt es sich wie ein Ziegelstein. Unter {shipStatus} siehst du, was du dir eingehandelt hast.',
  'instructions.ship.wear':
    'Jeder Sprung nutzt das Schiff ab, und abgenutzte Systeme verschleißen schneller. Bei 20\u00a0% oder weniger ist ein System kritisch: Reparier es, bevor du wieder springst. Fällt Hülle, Triebwerk oder Lebenserhaltung auf 0\u00a0%, ist das Schiff verloren. Im Modus „Normal“ wirst du gerettet, verlierst aber deine Fracht, deine Aufträge und drei Wochen, und Cole schlägt die Abschleppkosten auf deine Schulden auf. Im Modus „Schwer“ stirbst du, und der Spielstand wird gelöscht.',
  'instructions.stations.heading': 'Stationen',
  'instructions.stations.dock':
    'Gibt es in einem System eine Station, klick im Schnellzugriff auf {dock}, um an Bord zu gehen. Dort kannst du handeln, tanken und dein Schiff reparieren. Jedes System hat andere Preise: billig kaufen, teuer verkaufen.',
  'instructions.stations.infoBroker':
    'Unter {infoBroker} gibt es Gerüchte und Preisdaten aus nahen Systemen. Das lohnt sich, wenn du klug handeln willst, statt im Blindflug.',
  'instructions.stations.jobBoard':
    'Unter {jobBoard} findest du Fracht- und Passagieraufträge. Bezahlt wird bei Ankunft, und vorab kostet es nichts: ein guter Zuverdienst neben dem Handel.',
  'instructions.stations.people':
    'Sprich unter {people} mit den Leuten auf der Station. Wer dich kennt und mag, gibt dir Tipps, tut dir Gefallen und öffnet Türen, von denen du nichts wusstest.',
  'instructions.stations.peopleLabel': 'Leute',
  'instructions.science.heading': 'Die Wissenschaft',
  'instructions.science.realStars':
    'Die Sterne in diesem Spiel sind echte Systeme im Umkreis von 20 Lichtjahren um Sol. Farben und Größenverhältnisse stimmen, so gut wir es hinbekommen haben. Nur eine Mindestgröße gibt es, damit auch die kleinsten sichtbar bleiben. Die meisten sind Rote Zwerge und zu schwach für das bloße Auge. Vor der modernen Astronomie wusste niemand, dass es sie gibt.',
  'instructions.science.catalogue':
    'Unsere Karte beruht auf einem älteren Sternkatalog. Er entstand, bevor das Weltraumteleskop Gaia die Entfernungen der Sterne viel genauer vermessen hat. Seitdem haben wir 18 Nachbarn ergänzt, die neuere Messungen im Umkreis von 20 Lichtjahren verorten. Die meisten sind Braune Zwerge, die früher zu kalt und zu dunkel waren, um aufzufallen. Gaia hat außerdem drei unserer Sterne über die 20-Lichtjahre-Grenze geschoben: LP 944-20 ist in Wahrheit etwa 21 Lichtjahre von Sol entfernt, Wolf 1481 etwa 20,4 und L 674-15 etwa 26,5. Wir haben sie dort gelassen, wo die alten Karten sie zeigen. Karten lassen sich neu zeichnen, eine gute Handelsroute findet man nicht so leicht.',
  'instructions.science.antimatter':
    'Die Antimaterie-Ansicht in den Einstellungen kehrt einfach die Farben um. In Wirklichkeit sähe ein Universum aus Antimaterie wohl fast genauso aus wie unseres, denn Licht ist sein eigenes Antiteilchen. Der Unterschied: Wärst du dort, würde sich jedes Atom deines Körpers bei der ersten Berührung in Energie auflösen. Genieß die Aussicht also lieber von hier.',
};
export default DE;
