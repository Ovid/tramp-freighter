/** @fileoverview German dialogue of the station NPCs Kim, Osman, Kowalski, and Liu. Kim and Kowalski say Sie until the family tier; Osman and Liu always say du. */

/** @type {Partial<Record<import('../en/index.js').MessageKey, string>>} */
const DE = {
  'dialogue.kim_tau_ceti.greeting.stationOperations':
    '{captainRegister, select, tu {Erzähl} other {Erzählen Sie}} mir vom Stationsbetrieb.',
  'dialogue.kim_tau_ceti.greeting.askTip':
    '{captainRegister, select, tu {Hast du} other {Haben Sie}} einen Tipp für den Betrieb?',
  'dialogue.kim_tau_ceti.greeting.requestLoan': 'Ich brauche einen Notkredit.',
  'dialogue.kim_tau_ceti.greeting.repayLoan':
    'Ich möchte meinen Kredit zurückzahlen.',
  'dialogue.kim_tau_ceti.greeting.leave': 'Im Moment nichts. Vielen Dank.',
  'dialogue.kim_tau_ceti.station_operations':
    'Die Station Tau Ceti arbeitet nach den strengen Vorgaben der Vorschrift 47-B. Bei Frachtumschlag, Zoll und Schiffswartung gelten höchste Standards. Wenn die Unterlagen stimmen und alle die Abläufe einhalten, läuft der Betrieb reibungslos.',
  'dialogue.kim_tau_ceti.station_operations.proceduresSafety':
    'Klare Abläufe sind wichtig für die Sicherheit.',
  'dialogue.kim_tau_ceti.station_operations.efficiencyMatters':
    'Im Handel zählt Effizienz.',
  'dialogue.kim_tau_ceti.station_operations.regulationsSlow':
    'Manchmal bremsen Vorschriften nur.',
  'dialogue.kim_tau_ceti.station_operations.understand':
    'Ich verstehe. Vielen Dank.',
  'dialogue.kim_tau_ceti.procedures_important':
    'Genau! {register, select, tu {Du verstehst} other {Sie verstehen}}, wie wichtig Ordnung ist. Laut Vorschrift 23-C verhindern korrekte Abläufe 94\u00a0% aller Betriebsunfälle. Mit professionellen Leuten wie {register, select, tu {dir} other {Ihnen}} ist meine Arbeit deutlich leichter.',
  'dialogue.kim_tau_ceti.procedures_important.wellRun':
    'Ich schätze gut geführte Stationen.',
  'dialogue.kim_tau_ceti.procedures_important.goodSystems':
    'Von guten Abläufen profitieren alle.',
  'dialogue.kim_tau_ceti.efficiency_matters':
    'Richtig. Von effizienten Abläufen profitieren alle: kürzere Wartezeiten, geringere Kosten, mehr Sicherheit. Wenn sich alle an die Vorgaben halten, bearbeiten wir Anfragen nach neuesten Zahlen 40\u00a0% schneller.',
  'dialogue.kim_tau_ceti.efficiency_matters.impressive':
    'Das sind beeindruckende Zahlen.',
  'dialogue.kim_tau_ceti.efficiency_matters.keepInMind': 'Das merke ich mir.',
  'dialogue.kim_tau_ceti.regulation_defense':
    'Ich verstehe den Einwand, aber {register, select, tu {bedenk} other {bedenken Sie}}: Vorschrift 15-D gibt es, weil unkontrollierte Frachtumladungen im Jahr 2387 zu drei schweren Unfällen geführt haben. Diese Regeln schützen alle: Besatzungen, Stationspersonal und Fracht.',
  'dialogue.kim_tau_ceti.regulation_defense.safetyAspect':
    'An die Sicherheit hatte ich nicht gedacht.',
  'dialogue.kim_tau_ceti.regulation_defense.fairPoint':
    'Das mit den Unfällen ist ein gutes Argument.',
  'dialogue.kim_tau_ceti.regulation_defense.excessive':
    'Mir kommt es trotzdem übertrieben vor.',
  'dialogue.kim_tau_ceti.ask_tip':
    'Gewiss. Gute Planung und die Einhaltung der Abläufe steigern die Effizienz. Das hier sollte {register, select, tu {dir} other {Ihnen}} beim Handel helfen\u00a0…',
  'dialogue.kim_tau_ceti.ask_tip.useful':
    'Diese Information ist sehr nützlich.',
  'dialogue.kim_tau_ceti.ask_tip.thanks': 'Danke für die Beratung.',
  'dialogue.kim_tau_ceti.request_loan.accept': 'Einverstanden.',
  'dialogue.kim_tau_ceti.request_loan.review':
    'Ich möchte die Bedingungen erst prüfen.',
  'dialogue.kim_tau_ceti.repay_loan.pay': 'Hier sind die Credits.',
  'dialogue.kim_tau_ceti.repay_loan.later':
    'Ich brauche mehr Zeit, um die Credits aufzutreiben.',
  'dialogue.kim_tau_ceti.greeting.family':
    'Willkommen zurück{captainNamed, select, yes {, {captainName}} other {}}! {captainForm, select, masculine {Mit einem so professionellen Händler zu arbeiten, ist immer eine Freude.} feminine {Mit einer so professionellen Händlerin zu arbeiten, ist immer eine Freude.} other {Mit dir zu arbeiten, ist immer eine Freude, so professionell, wie du vorgehst.}} Deine Arbeitsweise ist vorbildlich. Wie kann ich dir heute helfen?',
  'dialogue.kim_tau_ceti.greeting.trusted':
    'Schön, Sie wiederzusehen{captainForm, select, masculine {, mein Herr} feminine {, meine Dame} other {}}. Dass Sie sich stets an die Stationsregeln halten, wird hier sehr geschätzt. Wie kann ich Ihnen helfen?',
  'dialogue.kim_tau_ceti.greeting.friendly':
    'Guten Tag! Ihre professionelle Art ist eine erfrischende Abwechslung. Wie läuft es bei Ihnen?',
  'dialogue.kim_tau_ceti.greeting.warm':
    'Willkommen zurück auf der Station Tau Ceti. Mir ist aufgefallen, dass Sie auf korrekte Abläufe achten. Was führt Sie heute zu uns?',
  'dialogue.kim_tau_ceti.greeting.neutral':
    'Willkommen auf der Station Tau Ceti{captainForm, select, masculine {, mein Herr} feminine {, meine Dame} other {}}. Bitte sorgen Sie dafür, dass Ihre Unterlagen vollständig sind. Womit kann ich Ihnen weiterhelfen?',
  'dialogue.kim_tau_ceti.greeting.loanDueToday':
    '*Laut Finanzvorschrift 12-A ist {register, select, tu {dein} other {Ihr}} Kredit über {amount} heute fällig. Die Rückzahlung muss bis Tagesende erfolgen.*',
  'dialogue.kim_tau_ceti.greeting.loanDueSoon':
    '*Zur Erinnerung: {register, select, tu {Dein} other {Ihr}} Kredit über {amount} ist bald fällig. Verbleibende Frist: {days}.*',
  'dialogue.kim_tau_ceti.greeting.loanActive':
    '*Offener Kredit: {amount}. Verbleibende Frist laut Vereinbarung: {days}.*',
  'dialogue.kim_tau_ceti.request_loan':
    'Ein Notkredit\u00a0… Laut Finanzvorschrift 12-A darf ich vertrauenswürdigen Captains mit nachgewiesener Erfahrung {amount, number} Credits bewilligen. Es gilt die übliche Frist von {days, plural, one {# Tag} other {# Tagen}}.',
  'dialogue.kim_tau_ceti.repay_loan':
    'Rückzahlung wird verbucht\u00a0… Laut Finanzvorschrift 12-A bestätige ich den Eingang von {amount, number} Credits. {register, select, tu {Dein} other {Ihr}} Konto ist damit ausgeglichen. Vielen Dank für die pünktliche Zahlung.',
  'dialogue.kim_tau_ceti.request_storage':
    'Nach Stationsprotokoll 8-C dürfen bewährte Captains hier Fracht einlagern. In unserem gesicherten Lager haben wir Platz für bis zu {limit, number} Einheiten. Jeder Posten wird erfasst und überwacht.',
  'dialogue.kim_tau_ceti.request_storage.confirm': 'Das wäre sehr hilfreich.',
  'dialogue.kim_tau_ceti.request_storage.decline':
    'Gut zu wissen, dass es das gibt.',
  'dialogue.kim_tau_ceti.retrieve_cargo':
    'Verstanden. Nach Stationsprotokoll 8-C lasse ich {register, select, tu {deine} other {Ihre}} eingelagerte Fracht zurück auf {register, select, tu {dein} other {Ihr}} Schiff bringen. Bitte {register, select, tu {beachte} other {beachten Sie}}, dass nur so viel verladen werden kann, wie in {register, select, tu {deinen} other {Ihren}} Frachtraum passt.',
  'dialogue.kim_tau_ceti.retrieve_cargo.decline':
    'Ich schaffe erst etwas Platz.',
  'dialogue.kim_tau_ceti.region_talk':
    'Die Station Tau Ceti gehört zur Eridani-Föderation und unterliegt deren Werftverträgen mit der Gewerkschaft. Die Industrie verbraucht viel Treibstoff, daher ist der Preis für Tritium hoch. Erz gibt es dagegen im Überschuss, es kostet weniger als im Durchschnitt des Sektors. Beides gehört in jede Frachtplanung.',
  'dialogue.osman_luyten.greeting.tradingBusiness':
    'Erzähl mir was übers Handelsgeschäft.',
  'dialogue.osman_luyten.greeting.askTip': 'Hast du ’nen Markttipp für mich?',
  'dialogue.osman_luyten.greeting.requestLoan': 'Ich brauche einen Notkredit.',
  'dialogue.osman_luyten.greeting.repayLoan':
    'Ich möchte meinen Kredit zurückzahlen.',
  'dialogue.osman_luyten.greeting.leave': 'Im Moment nichts. Bis später.',
  'dialogue.osman_luyten.trading_business':
    'Beim Handel geht’s darum, den Fluss zu lesen, verstehst du? Märkte atmen. Sie wachsen, schrumpfen, folgen der Strömung. Wer clever ist, folgt den Mustern. Wer cleverer ist, kommt ihnen zuvor. Billig kaufen, teuer verkaufen kann jeder. Du musst wissen, wann der Wind dreht.',
  'dialogue.osman_luyten.trading_business.readPatterns':
    'Wie liest du die Märkte?',
  'dialogue.osman_luyten.trading_business.competition':
    'Klingt nach harter Konkurrenz.',
  'dialogue.osman_luyten.trading_business.unpredictable':
    'Märkte können unberechenbar sein.',
  'dialogue.osman_luyten.trading_business.interesting':
    'So kann man es auch sehen.',
  'dialogue.osman_luyten.market_knowledge':
    'Jetzt stellst du die richtigen Fragen! Kontakte, Infos, Timing, darauf kommt’s an. Behalt die Bergbaustationen im Auge: Wenn die in Erz schwimmen, sind die reichen Systeme deine Goldgrube. Wirtschaftsereignisse laufen wie Wellen durch den Sektor. Erwisch die richtige, und du surfst direkt in den Gewinn.',
  'dialogue.osman_luyten.market_knowledge.askIntel':
    'Woher hast du deine Marktinfos?',
  'dialogue.osman_luyten.market_knowledge.makesSense': 'Das leuchtet mir ein.',
  'dialogue.osman_luyten.competition_talk':
    'Konkurrenz hält uns auf Trab und die Märkte ehrlich. Von mir aus dürfen alle Credits machen, der Sektor ist groß genug für jeden, der’s draufhat. Aber Amateure, die mit Panikverkäufen die Preise abstürzen lassen? Die gehen mir auf den Geist. Das trifft uns alle.',
  'dialogue.osman_luyten.competition_talk.askCrashes':
    'Was machst du, wenn die Preise abstürzen?',
  'dialogue.osman_luyten.competition_talk.fairCompetition':
    'Von fairer Konkurrenz haben alle was.',
  'dialogue.osman_luyten.competition_talk.everyoneForThemselves':
    'Im Handel denkt jeder an sich, sage ich.',
  'dialogue.osman_luyten.market_intel.keepFresh':
    'Ich halte meine Daten aktuell.',
  'dialogue.osman_luyten.price_crashes.waitOrMove':
    'Abwarten oder woanders verkaufen. Clever.',
  'dialogue.osman_luyten.market_unpredictable':
    'Aber hallo! Märkte kippen schneller als ein Schiff im Schwerefeld. Darum fährst du mehrgleisig: gemischte Fracht, flexible Routen, gute Kontakte. Steck nie alle Credits in ein einziges Geschäft, egal, wie verlockend es aussieht. Da draußen treiben genug Leute, die das auf die harte Tour gelernt haben.',
  'dialogue.osman_luyten.market_unpredictable.diversify':
    'Breit aufstellen, klingt vernünftig.',
  'dialogue.osman_luyten.market_unpredictable.thanks': 'Guter Rat. Danke.',
  'dialogue.osman_luyten.ask_tip':
    'Na klar! Marktwissen teile ich gern mit Leuten vom Fach. Infos sind in unserem Geschäft keine Einbahnstraße: Eine Hand wäscht die andere. Hier, frisch aus dem Händlernetz\u00a0…',
  'dialogue.osman_luyten.ask_tip.worthCredits':
    'Die Info könnte richtig Credits wert sein.',
  'dialogue.osman_luyten.ask_tip.thanks': 'Danke für den Markttipp, Zara.',
  'dialogue.osman_luyten.request_loan.accept': 'Abgemacht. Danke dir, Zara.',
  'dialogue.osman_luyten.request_loan.decline':
    'Über die Bedingungen muss ich nachdenken.',
  'dialogue.osman_luyten.repay_loan.pay':
    'Hier sind die Credits. Danke fürs Startkapital.',
  'dialogue.osman_luyten.repay_loan.later':
    'Ich brauche mehr Zeit, um die Credits zusammenzukriegen.',
  'dialogue.osman_luyten.greeting.family':
    '{captainNamed, select, yes {Hey, {captainName}, da} other {{captainForm, select, masculine {Hey, Partner, da} feminine {Hey, Partnerin, da} other {Hey, da}}}} bist du ja! Immer schön, Familie im Geschäft zu sehen. Bei mir läuft’s, und bei dir? Bereit, zusammen richtig Credits zu machen?',
  'dialogue.osman_luyten.greeting.trusted':
    'Sieh an, wer wieder da ist! Du hast den Dreh mit dem Handel echt raus, oder? Was liegt heute an{captainForm, select, masculine {, Chef} feminine {, Chefin} other {}}?',
  'dialogue.osman_luyten.greeting.friendly':
    'Hey, schön, dich zu sehen! Du kriegst langsam ein Gespür für die Märkte. Gefällt mir. Was führt dich her?',
  'dialogue.osman_luyten.greeting.warm':
    'Du kannst nicht genug kriegen, was? Respekt. Die Märkte sind gerade spannend. Was hast du vor?',
  'dialogue.osman_luyten.greeting.neutral':
    '{captainForm, select, masculine {Noch ein Händler} feminine {Noch eine Händlerin} other {Noch jemand}} auf der Jagd nach dem großen Geld. Der Sektor hat Platz für alle\u00a0… wenn sie wissen, was sie tun. Was brauchst du?',
  'dialogue.osman_luyten.greeting.loanDueToday':
    '*Hey, wegen dem Kredit: {amount, number} Credits, und zwar heute. Zeit abzurechnen.*',
  'dialogue.osman_luyten.greeting.loanDueSoon':
    '*Kleine Erinnerung: Du schuldest mir {amount, number} Credits. Dir bleibt nicht viel Zeit: {days}. Nicht verpennen, ja?*',
  'dialogue.osman_luyten.greeting.loanActive':
    '*Ach, und du schuldest mir noch {amount, number} Credits. Die Uhr tickt: {days}.*',
  'dialogue.osman_luyten.market_intel':
    'Es gibt zwei Wege{captainForm, select, masculine {, Partner} feminine {, Partnerin} other {}}. Flieg hin und lies die Preistafel selbst, nichts schlägt die eigenen Augen. Oder kauf die Infos beim Infobroker, wenn du nicht überall gleichzeitig sein kannst. So oder so: Schau aufs Datum. Preise, die älter als {days, plural, one {# Tag} other {# Tage}} sind, sind keine Infos mehr, sondern Geschichte.',
  'dialogue.osman_luyten.price_crashes':
    'Ganz einfach: Ich verkaufe nicht in den Absturz! Wirf zu viel Fracht auf einen Markt, und der Preis geht in den Keller. Aber Märkte erholen sich: Jeden Tag verschwinden rund {percent, number}\u00a0% vom Überschuss. Hast du’s richtig übertrieben, bleibt der Preis erst mal eine Weile ganz unten. Also warte ab, oder flieg dahin, wo noch Hunger herrscht. Panikverkäufe sind was für Amateure.',
  'dialogue.osman_luyten.request_loan':
    'Notkredit? {amount, number} Credits\u00a0… *lehnt sich im Stuhl zurück* Pass auf, ich war auch schon da, wo du jetzt bist. Manchmal spielen die Märkte verrückt, und du brauchst schnell Kapital. Ich strecke dir die Credits vor, zu den üblichen Bedingungen: {days, plural, one {# Tag} other {# Tage}}, keine Verlängerung. Deal?',
  'dialogue.osman_luyten.repay_loan':
    'Kredit zurückzahlen? *schaut in ihre Bücher* Genau, {amount, number} Credits. Schön, dass du Wort hältst. Das unterscheidet in unserem Geschäft die Profis von den Amateuren. Der Ruf ist alles.',
  'dialogue.osman_luyten.request_storage':
    'Fracht einlagern? Klar, lässt sich machen. Hier im Außenposten hab ich sicheren Platz für bis zu {limit, number} Einheiten, klimatisiert, das volle Programm. Unter Leuten vom Fach macht man das so. In dem Geschäft müssen wir aufeinander aufpassen.',
  'dialogue.osman_luyten.request_storage.confirm': 'Das würde mir echt helfen.',
  'dialogue.osman_luyten.request_storage.decline':
    'Danke, das ist nett von dir.',
  'dialogue.osman_luyten.retrieve_cargo':
    'Deine Fracht abholen? Kein Problem. *geht ins Lager* Alles sicher verschlossen, klimatisiert, überwacht, das Rundum-sorglos-Paket. Ich lass es auf dein Schiff bringen. Wenn’s im Frachtraum eng wird, finden wir schon was.',
  'dialogue.osman_luyten.retrieve_cargo.decline':
    'Ich schaffe erst etwas Platz.',
  'dialogue.osman_luyten.region_talk':
    'Sirius-Pakt. Geld, wohin du schaust, verstehst du? Die Leute hier kaufen keine Dinge, sondern Lebensjahre. Für Medikamente zahlen sie drauf. Elektronik läuft andersrum, die kommt billig vom Band. Lies die Strömung: Chips raus, Medikamente rein.',
  'dialogue.kowalski_alpha_centauri.greeting.stationBusiness':
    '{captainRegister, select, tu {Erzähl} other {Erzählen Sie}} mir, wie man diese Station leitet.',
  'dialogue.kowalski_alpha_centauri.greeting.askTip':
    '{captainRegister, select, tu {Hast du} other {Haben Sie}} einen Tipp zum Stationsbetrieb?',
  'dialogue.kowalski_alpha_centauri.greeting.requestLoan':
    'Ich brauche einen Notkredit.',
  'dialogue.kowalski_alpha_centauri.greeting.repayLoan':
    'Ich möchte meinen Kredit zurückzahlen.',
  'dialogue.kowalski_alpha_centauri.greeting.leave':
    'Im Moment nichts. Danke, {captainRegister, select, tu {Kowalski} other {Herr Kowalski}}.',
  'dialogue.kowalski_alpha_centauri.station_business':
    'Eine Station zu leiten, ist nicht glamourös, aber wichtig. Wir sorgen für Licht, für Luft und für freie Docks. Schiffe kommen und gehen, die Station bleibt. Dafür braucht es Können, Disziplin und Respekt vor den Regeln. Für Draufgänger und Hitzköpfe ist hier kein Platz.',
  'dialogue.kowalski_alpha_centauri.station_business.competence':
    'Was zählt, ist Können.',
  'dialogue.kowalski_alpha_centauri.station_business.standardsSafety':
    'Standards sind wichtig für die Sicherheit.',
  'dialogue.kowalski_alpha_centauri.station_business.bureaucracy':
    'Klingt nach viel Bürokratie.',
  'dialogue.kowalski_alpha_centauri.station_business.understand':
    'Ich verstehe. Danke.',
  'dialogue.kowalski_alpha_centauri.competence_matters':
    'Genau. Mir ist egal, ob jemand jung oder alt ist, Mensch oder sonst was. {register, select, tu {Kannst du andocken, ohne deine Hülle zu verkratzen? Hältst du dich an die Sicherheitsregeln? Zahlst du deine} other {Können Sie andocken, ohne Ihre Hülle zu verkratzen? Halten Sie sich an die Sicherheitsregeln? Zahlen Sie Ihre}} Gebühren pünktlich? Das zählt. Respekt verdient man sich hier durch Können.',
  'dialogue.kowalski_alpha_centauri.competence_matters.professional':
    'Ich versuche, immer professionell zu arbeiten.',
  'dialogue.kowalski_alpha_centauri.competence_matters.goodStandards':
    'Von guten Standards haben alle etwas.',
  'dialogue.kowalski_alpha_centauri.standards_important':
    'Richtig. Standards sollen niemandem das Leben schwer machen. Sie sollen Leben retten. Ich habe zu viele Unfälle gesehen: Schlamperei, hastiges Andocken, übersprungene Sicherheitschecks. Jede Vorschrift hier ist mit Blut geschrieben. {register, select, tu {Merk dir} other {Merken Sie sich}} das.',
  'dialogue.kowalski_alpha_centauri.standards_important.neverThought':
    'So habe ich das noch nie gesehen.',
  'dialogue.kowalski_alpha_centauri.standards_important.safetyFirst':
    'Sicherheit sollte immer vorgehen.',
  'dialogue.kowalski_alpha_centauri.bureaucracy_response':
    'Bürokratie? *kneift die Augen zusammen* So nennen Amateure ordentliche Abläufe. Wenn auf {register, select, tu {deinem} other {Ihrem}} Schiff die Lebenserhaltung ausfällt und {register, select, tu {du} other {Sie}} eine Notandockung {register, select, tu {brauchst, wirst du} other {brauchen, werden Sie}} für unsere „Bürokratie“ dankbar sein. Sie hält diese Station am Laufen, wenn alles andere zum Teufel geht.',
  'dialogue.kowalski_alpha_centauri.bureaucracy_response.apologize':
    '{captainRegister, select, tu {Du hast recht. Entschuldige} other {Sie haben recht. Entschuldigen Sie}} die Bemerkung.',
  'dialogue.kowalski_alpha_centauri.bureaucracy_response.notDismissive':
    'Das sollte nicht abfällig klingen.',
  'dialogue.kowalski_alpha_centauri.bureaucracy_response.redTape':
    'Für mich klingt das trotzdem nach viel Papierkram.',
  'dialogue.kowalski_alpha_centauri.ask_tip':
    'Ein Tipp zum Stationsbetrieb? Sicher. Ich leite seit zwanzig Jahren Stationen und habe einiges gelernt. Das hier hilft {register, select, tu {dir} other {Ihnen}} vielleicht im Umgang mit dem Personal\u00a0…',
  'dialogue.kowalski_alpha_centauri.ask_tip.useful':
    'Diese Information ist sehr nützlich.',
  'dialogue.kowalski_alpha_centauri.ask_tip.thanks': 'Danke für den Rat.',
  'dialogue.kowalski_alpha_centauri.request_loan.accept': 'Einverstanden.',
  'dialogue.kowalski_alpha_centauri.request_loan.consider':
    'Ich möchte erst über die Bedingungen nachdenken.',
  'dialogue.kowalski_alpha_centauri.repay_loan.pay':
    'Hier sind die Credits. Danke für den Kredit.',
  'dialogue.kowalski_alpha_centauri.repay_loan.later':
    'Ich brauche mehr Zeit für den vollen Betrag.',
  'dialogue.kowalski_alpha_centauri.greeting.family':
    'Na, sieh mal an, wer wieder da ist! {captainForm, select, masculine {Du bist ein Mann, der Wort hält} feminine {Du bist eine Frau, die Wort hält} other {Du hast gezeigt, was Professionalität heißt}}, {captainName}. Mit Leuten wie dir läuft diese Station besser. Was brauchst du?',
  'dialogue.kowalski_alpha_centauri.greeting.trusted':
    'Schön, Sie wiederzusehen, Captain. Ihre professionelle Art fällt hier auf. Wie kann ich Ihnen heute helfen?',
  'dialogue.kowalski_alpha_centauri.greeting.friendly':
    'Sie gehören hier ja schon fast zum Inventar. Ich schätze Leute, die sich an die Regeln halten und die Station respektieren. Was führt Sie her?',
  'dialogue.kowalski_alpha_centauri.greeting.warm':
    'Wieder da, wie ich sehe. Sie lernen, wie es hier läuft. Gut so. Was brauchen Sie?',
  'dialogue.kowalski_alpha_centauri.greeting.neutral':
    '{captainForm, select, masculine {Noch ein Händler.} feminine {Noch eine Händlerin.} other {Noch ein Frachter.}} Andockgebühr bezahlt? Gut. Bleiben Sie professionell, dann haben wir keine Probleme. Was wollen Sie?',
  'dialogue.kowalski_alpha_centauri.greeting.loanDueToday':
    '*{register, select, tu {Dein} other {Ihr}} Kredit über {amount, number} Credits ist heute fällig, Captain. Laut Stationsregeln muss er noch heute zurückgezahlt werden.*',
  'dialogue.kowalski_alpha_centauri.greeting.loanDueSoon':
    '*Zur Erinnerung: {register, select, tu {Dein} other {Ihr}} Kredit über {amount, number} Credits ist bald fällig. Verbleibende Frist: {days}. Stationsregel: keine Verlängerung.*',
  'dialogue.kowalski_alpha_centauri.greeting.loanActive':
    '*Offener Kredit: {amount, number} Credits. Verbleibende Frist laut Stationsregeln: {days}.*',
  'dialogue.kowalski_alpha_centauri.request_loan':
    'Notkredit? {amount, number} Credits\u00a0… *prüft die Akte* {register, select, tu {Deine} other {Ihre}} Akte zeigt Können und Zuverlässigkeit. Ich kann den Kredit bewilligen, aber ich erwarte die Rückzahlung binnen {days, plural, one {# Tag} other {# Tagen}}. Stationsregel, keine Ausnahmen.',
  'dialogue.kowalski_alpha_centauri.repay_loan':
    'Rückzahlung bestätigt. *prüft die Stationsakte* {amount, number} Credits, wie vereinbart. Dass {register, select, tu {du} other {Sie}} pünktlich {register, select, tu {zahlst} other {zahlen}}, ist vermerkt. So hält man eine Station am Laufen.',
  'dialogue.kowalski_alpha_centauri.request_storage':
    'Fracht einlagern? Für bewährte Captains haben wir ein gesichertes Lager. Bis zu {limit, number} Einheiten unter Zollverschluss. Professioneller Service für professionelle Leute. Es gelten die üblichen Sicherheitsregeln.',
  'dialogue.kowalski_alpha_centauri.request_storage.confirm':
    'Das wäre sehr hilfreich.',
  'dialogue.kowalski_alpha_centauri.request_storage.decline':
    'Danke für den professionellen Service.',
  'dialogue.kowalski_alpha_centauri.retrieve_cargo':
    'In Ordnung. *ruft den Lagerbestand auf* {register, select, tu {Deine} other {Ihre}} Fracht liegt vorschriftsmäßig unter Zollverschluss. Ich lasse sie auf {register, select, tu {dein} other {Ihr}} Schiff bringen. Es geht nur so viel mit, wie in {register, select, tu {deinen} other {Ihren}} Frachtraum passt.',
  'dialogue.kowalski_alpha_centauri.retrieve_cargo.decline':
    'Ich schaffe erst Platz im Frachtraum.',
  'dialogue.kowalski_alpha_centauri.region_talk':
    'Centauri-Cluster. Hauptsächlich Farmen im Grenzland. Wir ernten mehr Getreide, als wir essen, das drückt den Preis. Bei Elektronik ist es umgekehrt. Alles mit einem Schaltkreis drin kommt von woanders, und den Weg lassen sie uns bezahlen.',
  'dialogue.liu_wolf359.greeting.gamblingTalk':
    'Erzähl mir was übers Glücksspiel.',
  'dialogue.liu_wolf359.greeting.askTip':
    'Hast du ’nen Tipp für mehr Mut zum Risiko?',
  'dialogue.liu_wolf359.greeting.requestLoan': 'Ich brauche einen Notkredit.',
  'dialogue.liu_wolf359.greeting.repayLoan':
    'Ich möchte meinen Kredit zurückzahlen.',
  'dialogue.liu_wolf359.greeting.leave':
    'Im Moment nichts. Man sieht sich, Lucky.',
  'dialogue.liu_wolf359.gambling_talk':
    'Glücksspiel? Ach was, so nennen das Amateure. Ich sage „kalkuliertes Risiko mit Gewinnpotenzial“. Die meisten gehen auf Nummer sicher: kleine Einsätze, sichere Sachen, stetiger Gewinn. Aber das große Geld? Das liegt bei den Quoten, an die sich sonst keiner rantraut. Hohes Risiko, hoher Gewinn, Baby!',
  'dialogue.liu_wolf359.gambling_talk.philosophy':
    'Was ist deine Philosophie beim Risiko?',
  'dialogue.liu_wolf359.gambling_talk.calculateOdds':
    'Wie berechnest du die Quoten?',
  'dialogue.liu_wolf359.gambling_talk.preferSafe':
    'Ich gehe lieber auf Nummer sicher.',
  'dialogue.liu_wolf359.gambling_talk.interesting':
    'So kann man es auch sehen.',
  'dialogue.liu_wolf359.risk_philosophy':
    'Meine Philosophie? Ganz einfach: Wer Angst um sein Geld hat, macht keins. Du musst bereit sein, alles zu verlieren, um groß zu gewinnen. Aber jetzt kommt’s: Es geht nicht darum, leichtsinnig zu sein. Du musst wissen, wann die Karten gut für dich stehen, und dann den Mumm haben, all-in zu gehen.',
  'dialogue.liu_wolf359.risk_philosophy.rightMoment':
    'Woran erkennst du den richtigen Moment?',
  'dialogue.liu_wolf359.risk_philosophy.courage': 'Dazu gehört echter Mut.',
  'dialogue.liu_wolf359.risk_philosophy.goBroke':
    'Klingt nach einem guten Weg in die Pleite.',
  'dialogue.liu_wolf359.right_moment':
    'Ha! Da klingelt keine Glocke. Du musst es lesen. Zähl zusammen, was du weißt, schätz, was die anderen wissen, und schau, wer schwitzt. Wenn die Quoten gut sind und es noch keiner gemerkt hat, ist das dein Moment. Reden schon alle drüber, kommst du zu spät an den Tisch.',
  'dialogue.liu_wolf359.right_moment.earlyOrOut':
    'Früh einsteigen oder draußen bleiben.',
  'dialogue.liu_wolf359.odds_discussion':
    'Quoten berechnen? Da liegen die meisten falsch, die schauen nur auf die Zahlen. Zu den echten Quoten gehört auch, was du nicht messen kannst: Verzweiflung, Gier, Angst, Timing. Ein Frachtflug, der auf dem Papier nur Verlust bringt, kann pures Gold sein, wenn du weißt, dass die richtigen Leute verzweifeln.',
  'dialogue.liu_wolf359.odds_discussion.information':
    'Informationen gehören zur Rechnung.',
  'dialogue.liu_wolf359.odds_discussion.psychology':
    'Psychologie zählt so viel wie Mathe.',
  'dialogue.liu_wolf359.odds_discussion.numbers': 'Aber Zahlen lügen nicht.',
  'dialogue.liu_wolf359.safe_investments':
    'Nummer sicher? *lacht leise* Klar, du kriegst deine 3\u00a0%, schläfst gut und gehst mit 70 gemütlich in Rente. Aber während du auf sicher spielst, landet jemand anders den großen Coup. Das Leben ist sowieso ein Glücksspiel. Dann mach wenigstens ein spannendes draus.',
  'dialogue.liu_wolf359.safe_investments.moreChances':
    'Vielleicht sollte ich mehr riskieren.',
  'dialogue.liu_wolf359.safe_investments.bothApproaches':
    'Beides hat etwas für sich.',
  'dialogue.liu_wolf359.safe_investments.steadyReturns':
    'Ich bleibe beim stetigen Gewinn.',
  'dialogue.liu_wolf359.ask_tip':
    'Ein Tipp fürs Risiko? Oh, davon hab ich jede Menge! Die meisten denken zu klein, die trauen sich nicht mal bei heißen Karten an den großen Einsatz. Aber das hier zeigt dir vielleicht, was möglich ist\u00a0…',
  'dialogue.liu_wolf359.ask_tip.worthCredits':
    'Das könnte richtig Credits wert sein.',
  'dialogue.liu_wolf359.ask_tip.thanks':
    'Danke für die Glücksspielweisheit, Lucky.',
  'dialogue.liu_wolf359.request_loan.accept':
    'Abgemacht. Danke fürs Vorstrecken, Lucky.',
  'dialogue.liu_wolf359.request_loan.thinkOdds':
    'Über die Quoten muss ich erst nachdenken.',
  'dialogue.liu_wolf359.repay_loan.pay':
    'Hier sind die Credits. Danke fürs Vorstrecken.',
  'dialogue.liu_wolf359.repay_loan.later':
    'Ich brauche mehr Zeit für den vollen Betrag.',
  'dialogue.liu_wolf359.greeting.family':
    'Hey, {captainForm, select, masculine {der König persönlich} feminine {die Königin persönlich} other {jetzt wird um richtig viel gespielt}}! Willkommen zurück an meinem Tisch{captainNamed, select, yes {, {captainName}} other {}}. Du hast jetzt den Mumm für die ganz großen Runden. Was spielen wir heute?',
  'dialogue.liu_wolf359.greeting.trusted':
    'Sieh an, da hat jemand gelernt, die Quoten zu lesen! Du kommst richtig auf den Geschmack, oder? Was führt dich in Luckys Ecke?',
  'dialogue.liu_wolf359.greeting.friendly':
    'Hallo, hallo! Schön, {captainForm, select, masculine {einen Mann zu sehen, der} feminine {eine Frau zu sehen, die} other {jemanden zu sehen, der}} keine Angst vorm Risiko hat. Die Bank gewinnt immer, aber wer clever ist, weiß, wann man groß setzt. Was spielst du?',
  'dialogue.liu_wolf359.greeting.warm':
    'Du willst noch eine Runde, was? Gefällt mir. Wer wagt, gewinnt, sagt man. Was kann Lucky für dich tun?',
  'dialogue.liu_wolf359.greeting.neutral':
    '{captainForm, select, masculine {Noch ein Spieler} feminine {Noch eine Spielerin} other {Noch jemand}} am Tisch. Die Frage ist: Willst du mitspielen oder nur zuschauen? Was ist dein Spiel, Captain?',
  'dialogue.liu_wolf359.greeting.loanDueToday':
    '*Wegen dem Einsatz, den ich dir vorgestreckt hab: {amount, number} Credits, heute fällig. Und die Bank kassiert immer. Zeit abzurechnen.*',
  'dialogue.liu_wolf359.greeting.loanDueSoon':
    '*Kleine Erinnerung an deinen Einsatz: {amount, number} Credits. Dir bleibt nicht viel Zeit: {days}. Lass ihn nicht zu lange stehen, ja?*',
  'dialogue.liu_wolf359.greeting.loanActive':
    '*Ach, und du schuldest mir noch {amount, number} Credits von dem Einsatz. Die Uhr tickt: {days}.*',
  'dialogue.liu_wolf359.request_loan':
    'Notkredit? *lehnt sich im Stuhl zurück* {amount, number} Credits\u00a0… Interessant. Die meisten wollen von mir Geld zum Zocken, keinen Notkredit. Aber mir gefällt dein Stil. Manchmal musst du verdoppeln, wenn dir die Chips ausgehen. {days, plural, one {# Tag} other {# Tage}} zum Zurückzahlen, übliche Bedingungen. Bist du dabei?',
  'dialogue.liu_wolf359.repay_loan':
    'Kredit zurückzahlen? *schaut grinsend in seine Bücher* {amount, number} Credits, ganz pünktlich. Ich mag {captainForm, select, masculine {einen Spieler, der weiß} feminine {eine Spielerin, die weiß} other {Leute, die wissen}}, wann man aussteigt und seine Schulden begleicht. Du hast das Spiel verstanden: Es geht nicht nur um den großen Gewinn, sondern darum, im Spiel zu bleiben.',
  'dialogue.liu_wolf359.request_storage':
    'Fracht einlagern? Na klar. Hinten hab ich sicheren Platz für bis zu {limit, number} Einheiten, geschützt vor langen Fingern und neugierigen Blicken. Sieh’s als Gefallen unter Zockern. Manchmal muss man seinen Gewinn vor der nächsten großen Partie wegpacken, stimmt’s?',
  'dialogue.liu_wolf359.request_storage.confirm':
    'Das würde meinem Spiel echt helfen.',
  'dialogue.liu_wolf359.request_storage.decline':
    'Danke, dass du an mich denkst.',
  'dialogue.liu_wolf359.retrieve_cargo':
    'Dein Versteck räumen? *geht ins Hinterzimmer* Kein Problem. Deine Sachen waren gut verschlossen, sicherer als in den meisten Banken und doppelt so diskret. Ich lass alles auf dein Schiff bringen. Wenn’s im Frachtraum eng wird, finden wir schon was.',
  'dialogue.liu_wolf359.retrieve_cargo.decline': 'Ich schaffe erst mal Platz.',
  'dialogue.liu_wolf359.region_talk':
    'Sirius-Pakt, Baby! Reiche Leute, die ewig leben wollen und für Medikamente gern was drauflegen. Elektronik? Runtergesetzt, die produzieren das Zeug am laufenden Band. Rabatt auf die Chips, Trinkgeld für die Pillen. Hausregeln.',
};
export default DE;
