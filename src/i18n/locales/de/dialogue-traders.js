/** @fileoverview German dialogue for Rusty, Wei Chen, and Whisper, and the storage lines every storage NPC shares. Rusty and Wei Chen say du; Whisper says Sie until the family tier. */

/** @type {Partial<Record<import('../en/index.js').MessageKey, string>>} */
const DE = {
  'dialogue.storage.storeAsk': 'Kann ich hier Fracht einlagern?',
  'dialogue.storage.retrieveAsk':
    'Ich möchte meine eingelagerte Fracht abholen.',
  'dialogue.storage.retrieveConfirm': 'Ich suche aus, was mitkommt.',
  'dialogue.rodriguez_procyon.request_storage':
    'Fracht einlagern? Klar, hinten in der Werkstatt hab ich ’ne sichere Ecke. Bis zu {limit, number} Einheiten, geschützt vor Dreck und neugierigen Blicken. Sieh’s als Gefallen unter Profis. Wer Schiffe liebt, muss zusammenhalten, auch wenn du am anderen Ende vom Schraubenschlüssel stehst.',
  'dialogue.rodriguez_procyon.request_storage.confirm':
    'Das würde mir sehr helfen.',
  'dialogue.rodriguez_procyon.request_storage.decline':
    'Danke für das Angebot, Rusty.',
  'dialogue.rodriguez_procyon.retrieve_cargo':
    'Deine Fracht abholen? Alles klar, {captainName}. *geht nach hinten* Hier, alles heil und vollzählig. Ich lad’s dir wieder ins Schiff. Wenn’s im Frachtraum eng wird, sag Bescheid, dann finden wir schon was.',
  'dialogue.rodriguez_procyon.retrieve_cargo.decline':
    'Ich schaffe erst mal Platz.',
  'dialogue.rodriguez_procyon.greeting.family':
    '{captainNamed, select, yes {Na, {captainName}, da bist du ja wieder!} other {Na, wen haben wir denn da!}} Dein Schiff benimmt sich hoffentlich? Ist ’n gutes. Man sieht, wie du dich drum kümmerst. Was kann der alte Rusty heute für dich tun?',
  'dialogue.rodriguez_procyon.greeting.trusted':
    'Schön, dich wiederzusehen, {captainName}. Dein Schiff sieht jedes Mal besser aus. Du lernst langsam, wie man’s behandelt. Was führt dich in meine Werkstatt?',
  'dialogue.rodriguez_procyon.greeting.friendly':
    'Na, da bist du ja! Hat sich dein Schiff gut benommen? Ich merk immer gleich, {captainForm, select, masculine {wenn ein Mann weiß, was er tut} feminine {wenn eine Frau weiß, was sie tut} other {wenn jemand weiß, was er tut}}. Wie kann ich helfen?',
  'dialogue.rodriguez_procyon.greeting.warm':
    'Schon wieder da, was? Dein Schiff sieht ganz ordentlich aus. Besser als manche Rostlaube, die hier reinhumpelt. Was brauchst du?',
  'dialogue.rodriguez_procyon.greeting.neutral':
    'Noch ein Schiff mit Problemen. Lass mich raten, {captainForm, select, masculine {Chef} feminine {Chefin} other {Captain}}: Irgendwas ist kaputt und soll bis gestern fertig sein. Wo klemmt’s?',
  'dialogue.rodriguez_procyon.greeting.loanDueToday':
    '\n\n*Wegen dem Kredit, Captain\u00a0… {amount, number} Credits, und zwar heute. Dein Schiff braucht jemanden, auf den Verlass ist.*',
  'dialogue.rodriguez_procyon.greeting.loanDueSoon':
    '\n\n*Nicht vergessen: Du schuldest mir {amount, number} Credits, fällig in {days, plural, one {# Tag} other {# Tagen}}. Dein Schiff zählt auf dich.*',
  'dialogue.rodriguez_procyon.greeting.loanOwed':
    '\n\n*Übrigens, du schuldest mir noch {amount, number} Credits. Dir {days, plural, one {bleibt # Tag} other {bleiben # Tage}}.*',
  'dialogue.rodriguez_procyon.greeting.shipTalk':
    'Erzähl mir was über Schiffswartung.',
  'dialogue.rodriguez_procyon.greeting.askTip':
    'Hast du Wartungstipps für mich?',
  'dialogue.rodriguez_procyon.greeting.requestLoan':
    'Ich brauche einen Notkredit.',
  'dialogue.rodriguez_procyon.greeting.repayLoan':
    'Ich möchte meinen Kredit zurückzahlen.',
  'dialogue.rodriguez_procyon.greeting.leave':
    'Im Moment nichts. Danke, Rusty.',
  'dialogue.rodriguez_procyon.ship_talk':
    'Schiffe leben, weißt du. Nicht wirklich, aber\u00a0… sie haben Charakter. Macken. Launen. Behandel sie gut, und sie bringen dich heil nach Hause. Vernachlässig sie, und sie lassen dich mitten im Nichts sitzen, wenn du’s am wenigsten brauchst. Dein Schiff redet mit dir. Du musst nur lernen zuzuhören.',
  'dialogue.rodriguez_procyon.ship_talk.takeCare':
    'Ich versuche, mein Schiff gut zu pflegen.',
  'dialogue.rodriguez_procyon.ship_talk.maintenance':
    'Regelmäßige Wartung ist wichtig.',
  'dialogue.rodriguez_procyon.ship_talk.justMachine':
    'Für mich ist es nur eine Maschine.',
  'dialogue.rodriguez_procyon.ship_talk.interesting':
    'So kann man es auch sehen.',
  'dialogue.rodriguez_procyon.ship_care':
    'So was hör ich gern! {captainForm, select, masculine {Ein Mann} feminine {Eine Frau} other {Endlich mal jemand}} mit Respekt vorm eigenen Schiff. Es wird sich dran erinnern, wenn’s da draußen ungemütlich wird. Ich hab Schiffe gesehen, die für ihre Crew weit über ihre Grenzen gegangen sind, weil man sie gut behandelt hat. Das ist nicht bloß Wartung. Das ist Partnerschaft.',
  'dialogue.rodriguez_procyon.ship_care.team':
    'Mein Schiff und ich sind ein Team.',
  'dialogue.rodriguez_procyon.ship_care.deserves':
    'Es hat die beste Pflege verdient.',
  'dialogue.rodriguez_procyon.maintenance_matters':
    'Genau! Bei der Wartung geht’s nicht nur darum, Pannen zu vermeiden, obwohl das auch nicht schadet. Du lernst den Rhythmus von deinem Schiff. Wenn das Triebwerk anders klingt, wenn die Hülle unter Last arbeitet, wenn die Lebenserhaltung anders taktet. Solches Wissen hält dich da draußen am Leben.',
  'dialogue.rodriguez_procyon.maintenance_matters.whatToWatch':
    'Worauf sollte ich besonders achten?',
  'dialogue.rodriguez_procyon.maintenance_matters.thanks': 'Guter Rat. Danke.',
  'dialogue.rodriguez_procyon.what_to_watch':
    'Drei Zahlen. Lern sie auswendig. Hülle unter {hull, number}\u00a0%, und sie kann dir mitten im Sprung aufreißen. Dann verlierst du Fracht ans Vakuum. Triebwerk unter {engine, number}\u00a0%, und es kann zwischen den Systemen den Geist aufgeben. Lebenserhaltung unter {lifeSupport, number}\u00a0%, und dir geht langsam die Luft aus. Bleib über allen dreien, und dein Schiff lässt dich nie im Stich.',
  'dialogue.rodriguez_procyon.what_to_watch.gauges':
    'Ich behalte die Anzeigen im Auge.',
  'dialogue.rodriguez_procyon.just_machine':
    'Nur eine Maschine? *schüttelt den Kopf* Da liegst du falsch, {captainNamed, select, yes {{captainName}} other {Captain}}. Maschinen entwickeln keine Macken, die dir das Leben retten. Maschinen gehen nicht über ihre Grenzen, wenn’s drauf ankommt. Dein Schiff ist mehr als Metall und Kabel. Dein Leben hängt dran. Also behandel’s auch so.',
  'dialogue.rodriguez_procyon.just_machine.maybeRight':
    'Vielleicht hast du recht.',
  'dialogue.rodriguez_procyon.just_machine.thinkAboutIt':
    'Ich denke drüber nach.',
  'dialogue.rodriguez_procyon.just_machine.stillMachine':
    'Für mich bleibt es eine Maschine.',
  'dialogue.rodriguez_procyon.ask_tip':
    'Klar doch, {captainNamed, select, yes {{captainName}} other {{captainForm, select, masculine {Chef} feminine {Chefin} other {Captain}}}}. Ich schraub seit zwanzig Jahren an Schiffen und hab das eine oder andere gelernt. Hier, das erspart dir vielleicht mal Ärger\u00a0…',
  'dialogue.rodriguez_procyon.ask_tip.saveTrouble':
    'Das könnte mir viel Ärger ersparen.',
  'dialogue.rodriguez_procyon.ask_tip.thanks': 'Danke für den Wartungstipp.',
  'dialogue.rodriguez_procyon.request_loan':
    'Notkredit, was? {amount, number} Credits\u00a0… *wischt sich die Hände am Overall ab* Ich weiß, wie das ist, wenn das Schiff Pflege braucht und das Konto leer ist. Ich kann dir was vorstrecken, aber in {days, plural, one {# Tag} other {# Tagen}} will ich’s zurück. Fairer Deal?',
  'dialogue.rodriguez_procyon.request_loan.accept': 'Einverstanden. Danke.',
  'dialogue.rodriguez_procyon.request_loan.think':
    'Darüber muss ich erst nachdenken.',
  'dialogue.rodriguez_procyon.repay_loan':
    'Kredit zurückzahlen? *wischt sich die Hände am Overall ab* Schön, dass du Wort hältst, {captainName}. {amount, number} Credits, richtig? Dein Schiff wird stolz auf dich sein. Es mag Leute, auf die Verlass ist.',
  'dialogue.rodriguez_procyon.repay_loan.pay':
    'Hier sind die Credits. Danke für die Hilfe.',
  'dialogue.rodriguez_procyon.repay_loan.moreTime':
    'Ich brauche noch etwas Zeit, um die Credits aufzutreiben.',
  'dialogue.rodriguez_procyon.region_talk':
    'Sol-Sphäre, Captain. Überfüllter Kern, Vorschriften dicker als jede Hülle. Das Gute sind die großen Labore: Medikamente sind billig, also füll die Bordapotheke auf. Der Haken: Getreide kostet. Zu viele Leute und weit und breit keine Farm. Wer hier Getreide reinbringt, fliegt mit deutlich weniger Gewicht und deutlich mehr Geld wieder ab.',
  'dialogue.chen_barnards.greeting.friendly':
    '{captainNamed, select, yes {He, {captainName}, da} other {{captainForm, select, masculine {He, Kollege, da} feminine {He, Kollegin, da} other {He, da}}}} bist du ja! Schön, dich zu sehen. Schiff läuft gut?',
  'dialogue.chen_barnards.greeting.warm':
    'Ach, du. Geschäft läuft? Schiff hält noch zusammen?',
  'dialogue.chen_barnards.greeting.neutral':
    '{captainForm, select, masculine {Noch ein Händler.} feminine {Noch eine Händlerin.} other {Noch jemand mit Fracht.}} Andockgebühr bezahlt? Gut. Was brauchst du?',
  'dialogue.chen_barnards.greeting.cold':
    'Schon wieder du. Mach’s kurz. Hab zu tun.',
  'dialogue.chen_barnards.greeting.hostile':
    'Will keinen Ärger. Sag, was du willst, und zieh weiter.',
  'dialogue.chen_barnards.greeting.smallTalk':
    'Nur so aus Neugier: Wie läuft die Arbeit?',
  'dialogue.chen_barnards.greeting.askTip':
    'Hast du Tipps von den Docks für mich?',
  'dialogue.chen_barnards.greeting.aboutYou': 'Erzähl mir was von dir.',
  'dialogue.chen_barnards.greeting.badDeals':
    'Ich weiß, wie riskant ein schlechtes Geschäft ist.',
  'dialogue.chen_barnards.greeting.authorities':
    'Wie gehe ich dem Ärger mit den Behörden aus dem Weg?',
  'dialogue.chen_barnards.greeting.helpPeople':
    'Ich versuche zu helfen, wo ich kann.',
  'dialogue.chen_barnards.greeting.boreStation':
    '„Was hat es mit Bohrstation 7 auf sich?“',
  'dialogue.chen_barnards.greeting.tanakaGossip':
    '„Weißt du etwas über Tanaka?“',
  'dialogue.chen_barnards.greeting.tanakaProgress':
    '„Wie geht’s Tanaka zurzeit?“',
  'dialogue.chen_barnards.greeting.leave': 'Im Moment nichts. Mach’s gut.',
  'dialogue.chen_barnards.afterStory.advice': 'Hast du einen Rat für mich?',
  'dialogue.chen_barnards.afterStory.thanks':
    'Danke, dass du mir das erzählt hast.',
  'dialogue.chen_barnards.small_talk':
    'Arbeit ist Arbeit. Docks laufen nicht von allein. Schiffe kommen, Schiffe gehen. Manche an Bord wissen, was sie tun. Andere\u00a0… na ja, man lernt, den Unterschied zu sehen.',
  'dialogue.chen_barnards.small_talk.boring': 'Klingt langweilig.',
  'dialogue.chen_barnards.small_talk.honest':
    'Ehrliche Arbeit ist gute Arbeit.',
  'dialogue.chen_barnards.small_talk.getBack':
    'Ich halte dich nicht länger auf.',
  'dialogue.chen_barnards.boring_response':
    'Langweilig? Für dich vielleicht. Aber jedes Schiff, das heil andockt, jede Fracht, die ankommt\u00a0… das zählt. Muss nicht alles aufregend sein, um wichtig zu sein.',
  'dialogue.chen_barnards.boring_response.sorry':
    'Du hast recht. Das sollte nicht abfällig klingen.',
  'dialogue.chen_barnards.boring_response.ifYouSay': 'Wenn du meinst.',
  'dialogue.chen_barnards.honest_work':
    'Genau. Dachte früher, Nervenkitzel ist alles. Abenteuer, Risiko, der große Wurf\u00a0… hab dazugelernt. Feste Arbeit, fester Lohn, fester Boden unter den Füßen. Ist auch was wert.',
  'dialogue.chen_barnards.honest_work.story':
    'Das klingt, als würde da eine Geschichte dahinterstecken.',
  'dialogue.chen_barnards.honest_work.wise':
    'Kluge Worte. Danke fürs Gespräch.',
  'dialogue.chen_barnards.honest_work_story':
    'Wei Chen sieht dich lange an. „Kann sein. Frag mich noch mal, wenn ich dich besser kenne.“',
  'dialogue.chen_barnards.honest_work_story.holdYou':
    'Na gut. Ich nehme dich beim Wort.',
  'dialogue.chen_barnards.backstory.trusted':
    'Wenn du schon fragst\u00a0… war früher selbst Captain. Eigenes Schiff, die „Lucky Strike“. Hielt mich für schlau, weil ich mehr riskiert hab als andere. Ein schlechtes Geschäft mit den falschen Leuten, und\u00a0… tja, jetzt arbeite ich an den Docks. Schiff weg, Crew in alle Winde verstreut. Aber ich bin noch da.',
  'dialogue.chen_barnards.backstory.other':
    'Hatte mal ein eigenes Schiff. Schlechtes Geschäft gemacht, falschen Leuten vertraut. Alles verloren. Ist aber lange her. Docks sind gut zu mir.',
  'dialogue.chen_barnards.backstory.sorry': 'Das tut mir leid für dich.',
  'dialogue.chen_barnards.backstory.whatDeal':
    'Was für ein schlechtes Geschäft?',
  'dialogue.chen_barnards.backstory.mistakes': 'Wir machen alle Fehler.',
  'dialogue.chen_barnards.backstory_2':
    'Danke. Jedenfalls: Lektion gelernt. Heute helfe ich anderen, nicht dieselben Fehler zu machen. Kommen viele junge Hitzköpfe hier durch, die alles besser wissen. Versuch’s mit gutem Rat, wenn sie zuhören.',
  'dialogue.chen_barnards.bad_deal':
    'Das Geschäft? Frachtflug für einen Broker, der schwor, die Papiere sind sauber. Waren sie nicht. Zoll hat das Schiff einkassiert, Broker war weg, mit allem, was ich reingesteckt hatte. Jedenfalls: Lektion gelernt. Heute helfe ich anderen, nicht dieselben Fehler zu machen.',
  'dialogue.chen_barnards.wei_advice':
    'Zwei Sachen. Schau, mit wem du’s zu tun hast, bevor du einschlägst. Hör dich um. Und setz nie alles auf einen Flug. Behalt so viel zurück, dass ein schlechtes Geschäft wehtut, aber dich nicht umbringt. Hätte mir das mal wer gesagt.',
  'dialogue.chen_barnards.wei_advice.remember': 'Das merke ich mir.',
  'dialogue.chen_barnards.ask_tip':
    'Tipp von den Docks? Klar. Bin seit Jahren hier, hab gelernt, wie Fracht und Schiffe heil bleiben. Vielleicht hilft dir das da draußen\u00a0…',
  'dialogue.chen_barnards.ask_tip.helpful': 'Das hilft mir wirklich. Danke!',
  'dialogue.chen_barnards.ask_tip.appreciate': 'Gut zu wissen. Danke dir.',
  'dialogue.chen_barnards.bad_deal_sympathy':
    'Ja\u00a0… seh ich dir an. Hast harte Entscheidungen hinter dir, oder? Der Sektor lässt einem nicht immer eine saubere Wahl. Manchmal tut man, was man tun muss. Versteh ich.',
  'dialogue.chen_barnards.bad_deal_sympathy.noGoodChoices':
    'Genau. Manchmal gibt es keine gute Wahl.',
  'dialogue.chen_barnards.bad_deal_sympathy.doBetter':
    'Ich versuche, es besser zu machen, wenn es geht.',
  'dialogue.chen_barnards.bad_deal_sympathy.survival': 'Überleben geht vor.',
  'dialogue.chen_barnards.authority_advice':
    'Ärger mit den Behörden? Hab schon viele gesehen, die sich mit dem Gesetz angelegt haben. Mein Rat? Kopf unten halten, Strafen zahlen, nicht weiter auffallen. Zeit heilt das meiste, wenn man sie lässt.',
  'dialogue.chen_barnards.authority_advice.goodAdvice':
    'Guter Rat. Danke für die Warnung.',
  'dialogue.chen_barnards.authority_advice.hardToStayClean':
    'Manchmal machen sie es einem schwer, sauber zu bleiben.',
  'dialogue.chen_barnards.good_karma_response':
    'Hör ich gern. Sektor braucht mehr solche Leute. Zu viele denken nur an sich. Wenn du anderen hilfst, spricht sich das rum. Macht einen Unterschied, wie man dich sieht.',
  'dialogue.chen_barnards.good_karma_response.lookOut':
    'Wir müssen alle aufeinander achten.',
  'dialogue.chen_barnards.good_karma_response.rightThing':
    'Es fühlt sich einfach richtig an.',
  'dialogue.chen_barnards.station_gossip.ready':
    '„Ingenieurin arbeitet hinten in der Halle. Tanaka. Bleibt meistens für sich. Macht irgendwas mit Antrieben, ist mir viel zu hoch.“ Sie blickt zum Technikbereich. „Bist ja genug rumgekommen, vielleicht redet sie mit dir. Schau mal vorbei, wenn du wieder andockst.“',
  'dialogue.chen_barnards.station_gossip.notYet':
    '„Ingenieurin arbeitet hinten in der Halle. Tanaka. Bleibt meistens für sich. Macht irgendwas mit Antrieben, ist mir viel zu hoch.“ Sie zuckt mit den Schultern. „Redet aber nicht mit jedem. Will sehen, dass du im Netz rumgekommen bist, bevor sie sich Zeit nimmt. Kann ich verstehen.“',
  'dialogue.chen_barnards.station_gossip.keepInMind': '„Das merke ich mir.“',
  'dialogue.chen_barnards.station_gossip.driveSystems': '„Was für Antriebe?“',
  'dialogue.chen_barnards.drive_systems':
    '„Keine Ahnung.“ Wei Chen zuckt mit den Schultern. „Hat mal was von Reichweite gemurmelt. Ein Schiff weiter bringen, als es eigentlich dürfte. Frag sie selbst, falls sie mit dir redet.“',
  'dialogue.chen_barnards.drive_systems.maybe': '„Vielleicht mache ich das.“',
  'dialogue.chen_barnards.tanaka_gossip':
    '„Hat nie genug Material für ihre Forschung. Bring ihr {quantity, number} Einheiten Elektronik oder Medikamente, dann fällst du ihr auf.“ Wei Chen senkt die Stimme. „Bittet nie um Hilfe. Lehnt sie aber auch nicht ab.“',
  'dialogue.chen_barnards.tanaka_gossip.thanks': '„Gut zu wissen. Danke.“',
  'dialogue.chen_barnards.tanaka_gossip.canManage':
    '„5 Einheiten? Das kriege ich hin.“',
  'dialogue.chen_barnards.tanaka_progress':
    '„Tanaka hat dich ein paarmal erwähnt. Taut langsam auf, ist aber vorsichtig. Bring ihr weiter Material, Elektronik oder Medikamente. Sie merkt das, auch wenn sie nichts sagt.“',
  'dialogue.chen_barnards.tanaka_progress.keepAt': '„Ich bleibe dran.“',
  'dialogue.chen_barnards.tanaka_progress.headsUp': '„Danke für den Hinweis.“',
  'dialogue.chen_barnards.region_talk':
    'Sol-Sphäre. Voll, überall Regeln, überall Kontrollen. Aber große Labore, also sind Medikamente billig. Getreide? Kostet. Zu viele Mäuler, zu wenig Erde.',
  'dialogue.whisper_sirius.request_storage':
    'Fracht einlagern\u00a0… Für geschätzte Kundschaft unterhalte ich gesicherte Räume. Bis zu {limit, number} Einheiten, sicher verwahrt, bis {register, select, tu {du zurückkehrst} other {Sie zurückkehren}}. {register, select, tu {Betrachte} other {Betrachten Sie}} es als Dienst unter Vertrauten.',
  'dialogue.whisper_sirius.request_storage.confirm': 'Das wäre sehr hilfreich.',
  'dialogue.whisper_sirius.request_storage.decline':
    'Gut zu wissen, dass es das gibt.',
  'dialogue.whisper_sirius.retrieve_cargo':
    '{register, select, tu {Deine} other {Ihre}} Fracht\u00a0… Ja, sie ist sicher verwahrt. Ich lasse sie zurück auf {register, select, tu {dein} other {Ihr}} Schiff bringen. Sollte {register, select, tu {dein} other {Ihr}} Frachtraum voll sein, bleibt ein Teil vorerst hier.',
  'dialogue.whisper_sirius.retrieve_cargo.decline':
    'Ich schaffe erst etwas Platz.',
  'dialogue.whisper_sirius.greeting.trusted':
    'Ich habe {register, select, tu {dich} other {Sie}} erwartet{captainNamed, select, yes {, {captainName}} other {{register, select, tu {} other {{captainForm, select, masculine {, mein Herr} feminine {, meine Dame} other {}}}}}}. Wir müssen reden.',
  'dialogue.whisper_sirius.greeting.friendly':
    'Schön, {register, select, tu {dich} other {Sie}} zu sehen. Ich habe etwas Interessantes.',
  'dialogue.whisper_sirius.greeting.warm':
    'Ah, ein bekanntes Gesicht. {register, select, tu {Suchst du} other {Suchen Sie}} Informationen?',
  'dialogue.whisper_sirius.greeting.neutral':
    'Willkommen{register, select, tu {} other {{captainForm, select, masculine {, mein Herr} feminine {, meine Dame} other {}}}}. Ich handle mit Informationen. Was {register, select, tu {brauchst du} other {brauchen Sie}}?',
  'dialogue.whisper_sirius.greeting.cold': 'Informationen kosten Credits.',
  'dialogue.whisper_sirius.greeting.wanted':
    'Wie ich höre, interessieren sich die Behörden für {register, select, tu {dich} other {Sie}}.',
  'dialogue.whisper_sirius.greeting.outlaws':
    'Man sagt, {register, select, tu {du hast} other {Sie haben}} interessante Kontakte in der Unterwelt geknüpft.',
  'dialogue.whisper_sirius.greeting.clean':
    '{register, select, tu {Deine} other {Ihre}} weiße Weste öffnet gewisse Türen.',
  'dialogue.whisper_sirius.greeting.loanDueToday':
    '\n\n*{register, select, tu {Dein} other {Ihr}} Kredit über {credits} ist heute fällig. Die Rückzahlung wird erwartet.*',
  'dialogue.whisper_sirius.greeting.loanDueSoon':
    '\n\n*Zur Erinnerung: {register, select, tu {Dein} other {Ihr}} Kredit über {credits} ist in {days, plural, one {# Tag} other {# Tagen}} fällig.*',
  'dialogue.whisper_sirius.greeting.loanOutstanding':
    '\n\n*Offener Kredit: {credits}, noch {days, plural, one {# Tag} other {# Tage}}.*',
  'dialogue.whisper_sirius.greeting.intel':
    '{captainRegister, select, tu {Erzähl} other {Erzählen Sie}} mir von {captainRegister, select, tu {deinen} other {Ihren}} Informationsdiensten.',
  'dialogue.whisper_sirius.greeting.askTip':
    '{captainRegister, select, tu {Hast du} other {Haben Sie}} einen Handelstipp für mich?',
  'dialogue.whisper_sirius.greeting.requestLoan':
    'Ich brauche einen Notkredit.',
  'dialogue.whisper_sirius.greeting.repayLoan':
    'Ich möchte meinen Kredit zurückzahlen.',
  'dialogue.whisper_sirius.greeting.patrols':
    'Ich brauche Informationen über die Patrouillen der Behörden.',
  'dialogue.whisper_sirius.greeting.outlawIntel':
    'Gibt es Neues von den Gesetzlosen?',
  'dialogue.whisper_sirius.greeting.allKinds':
    'Man sagt, {captainRegister, select, tu {du machst} other {Sie machen}} mit allen möglichen Leuten Geschäfte.',
  'dialogue.whisper_sirius.greeting.leave':
    'Im Moment nichts. Bis zum nächsten Mal.',
  'dialogue.whisper_sirius.intel_business':
    'Informationen sind die wertvollste Ware im Sektor. Marktlage, Flugpläne, Zollkontrollen\u00a0… Ich weiß, was wohin geht, und wann. Richtig angewandtes Wissen wird zu Gewinn.',
  'dialogue.whisper_sirius.intel_business.whatKind':
    'Was für Informationen {captainRegister, select, tu {hast du} other {haben Sie}}?',
  'dialogue.whisper_sirius.intel_business.cost':
    'Was kosten {captainRegister, select, tu {deine} other {Ihre}} Dienste?',
  'dialogue.whisper_sirius.intel_business.maybeBack':
    'Interessant. Vielleicht komme ich darauf zurück.',
  'dialogue.whisper_sirius.intel_details.trusted':
    'Wer mein Vertrauen hat, erhält Warnungen im Voraus. Zollrazzien, Kontrollpläne, Patrouillen. Informationen, die eine Frachtliste\u00a0… flexibel halten.',
  'dialogue.whisper_sirius.intel_details.friendly':
    'Marktberichte, Frachtlisten, Preistrends. Ich höre auch Gerüchte, manche verlässlicher als andere. Mit Stammkundschaft teile ich die besseren Quellen.',
  'dialogue.whisper_sirius.intel_details.basic':
    'Einfache Marktdaten, Flugpläne, Neues aus dem Sektor. Das Übliche. {register, select, tu {Pfleg} other {Pflegen Sie}} die Beziehung zu mir, und {register, select, tu {du erhältst} other {Sie erhalten}} Zugang zu\u00a0… tieferem Wissen.',
  'dialogue.whisper_sirius.intel_details.useful':
    'Das könnte sehr nützlich sein.',
  'dialogue.whisper_sirius.intel_details.ownInfo':
    'Ich beschaffe mir meine Informationen lieber selbst.',
  'dialogue.whisper_sirius.intel_prices.family':
    'In der Familie\u00a0… fließen Informationen frei. Betrachte es als Investition in unseren gemeinsamen Erfolg.',
  'dialogue.whisper_sirius.intel_prices.trusted':
    'Wer mein Vertrauen hat, zahlt weniger. Fünfzehn Prozent unter dem üblichen Preis. Vertrauen ist eine seltene Ware, und ich entlohne es entsprechend.',
  'dialogue.whisper_sirius.intel_prices.warm':
    'Stammkundschaft erhält einen kleinen Rabatt. Zehn Prozent unter dem üblichen Preis. Treue hat ihre Vorzüge, auch im Geschäft mit Informationen.',
  'dialogue.whisper_sirius.intel_prices.standard':
    'Es gilt der übliche Preis. Credits für Informationen, Informationen für Credits. Ein einfacher Tausch.',
  'dialogue.whisper_sirius.intel_prices.fair':
    'Klingt fair. Vielleicht komme ich darauf zurück.',
  'dialogue.whisper_sirius.intel_prices.keepInMind': 'Das merke ich mir.',
  'dialogue.whisper_sirius.ask_tip':
    'Geteiltes Wissen ist doppeltes Wissen. Ich habe da etwas, das {register, select, tu {dich} other {Sie}} interessieren könnte\u00a0…',
  'dialogue.whisper_sirius.ask_tip.appreciate': 'Danke für die Information.',
  'dialogue.whisper_sirius.ask_tip.useful': 'Nützlich. Danke.',
  'dialogue.whisper_sirius.request_loan':
    'Ein Notkredit\u00a0… {amount, number} Credits sind eine beachtliche Summe. Doch einmal gewachsenes Vertrauen verpflichtet. Ich kann das einrichten, wenn klar ist, dass ich das Geld in {days, plural, one {# Tag} other {# Tagen}} zurückerwarte.',
  'dialogue.whisper_sirius.request_loan.accept': 'Einverstanden.',
  'dialogue.whisper_sirius.request_loan.think': 'Darüber muss ich nachdenken.',
  'dialogue.whisper_sirius.repay_loan':
    'Die Rückzahlung\u00a0… Ja, ich sehe den Eintrag. {amount, number} Credits, wie vereinbart. {register, select, tu {Deine} other {Ihre}} Zuverlässigkeit wird bemerkt und geschätzt.',
  'dialogue.whisper_sirius.repay_loan.pay': 'Hier sind die Credits.',
  'dialogue.whisper_sirius.repay_loan.moreTime':
    'Ich brauche mehr Zeit, um die Credits aufzutreiben.',
  'dialogue.whisper_sirius.authority_intel':
    'Die Patrouillen\u00a0… Heikle Informationen. Doch in {register, select, tu {deiner} other {Ihrer}} Lage könnten sie lebenswichtig sein. Die Behörden fliegen vorhersehbare Routen, der Effizienz wegen. Ich kann teilen, was ich weiß, aber solches Wissen hat seinen Preis.',
  'dialogue.whisper_sirius.authority_intel.needHelp':
    'Ich brauche jede Hilfe, die ich kriegen kann.',
  'dialogue.whisper_sirius.authority_intel.layLow':
    'Vielleicht tauche ich lieber eine Weile unter.',
  'dialogue.whisper_sirius.outlaw_intel':
    'Die Gesetzlosen\u00a0… Bei {register, select, tu {deiner} other {Ihrer}} weißen Weste ist das eine interessante Frage. Die Behörden würden gut dafür zahlen. Ich kenne Schmuggelrouten und Piratenverstecke. Doch {register, select, tu {überleg es dir} other {überlegen Sie es sich}} gut: Solches Wissen verändert, wie andere {register, select, tu {dich} other {Sie}} sehen.',
  'dialogue.whisper_sirius.outlaw_intel.threats':
    'Ich muss wissen, was da draußen lauert.',
  'dialogue.whisper_sirius.outlaw_intel.ignorance':
    'Vielleicht lebt es sich unwissend sicherer.',
  'dialogue.whisper_sirius.threats_out_there':
    'Dann {register, select, tu {hör} other {hören Sie}} gut zu. Piraten wählen ihre Beute, sie stolpern nicht darüber. Am sichersten sind {systems}, doch selbst dort gibt es keine Garantie. Im Umkreis von {distance, number} Lichtjahren um Sol ist der Raum umkämpft, und Piraten jagen dort oft. Alles dahinter gehört ihnen.',
  'dialogue.whisper_sirius.threats_out_there.whatElse':
    'Was lockt sie noch an?',
  'dialogue.whisper_sirius.what_draws_them':
    'Sie lesen Frachtlisten: Ab einem Frachtwert von {low} werden sie aufmerksam, ab {high} lassen sie nicht mehr los. Ein Triebwerk unter {engine, number}\u00a0% verrät, dass {register, select, tu {du nicht fliehen kannst} other {Sie nicht fliehen können}}. Und eine diskrete Lieferung im Frachtraum\u00a0… irgendwie wissen sie es immer. Gute Sensoren helfen: {register, select, tu {Du siehst} other {Sie sehen}} die Piraten zuerst. Wer bei Gesetzlosen gut angesehen ist, fliegt ruhiger. Wem die Behörden vertrauen, den lassen ihre Patrouillen selten allein.',
  'dialogue.whisper_sirius.what_draws_them.watchFor':
    'Dann weiß ich, worauf ich achten muss.',
  'dialogue.whisper_sirius.mixed_reputation_comment':
    'In der Tat. Informationen kommen aus allen Winkeln des Sektors. {register, select, tu {Dein} other {Ihr}}\u00a0… vielschichtiger Ruf öffnet Türen, die anderen verschlossen bleiben. {captainForm, select, masculine {Die einen nennen {register, select, tu {dich} other {Sie}} einen Freund, die anderen einen Feind.} feminine {Die einen nennen {register, select, tu {dich} other {Sie}} eine Freundin, die anderen eine Feindin.} other {Für manche {register, select, tu {stehst du} other {stehen Sie}} auf ihrer Seite, für andere auf der des Feindes.}} In meinem Geschäft macht {register, select, tu {dich} other {Sie}} das sehr interessant.',
  'dialogue.whisper_sirius.mixed_reputation_comment.options':
    'Ich halte mir gern alle Möglichkeiten offen.',
  'dialogue.whisper_sirius.mixed_reputation_comment.pickSide':
    'Manchmal muss man sich für eine Seite entscheiden.',
  'dialogue.whisper_sirius.mixed_reputation_comment.tool':
    'Ein Ruf ist auch nur ein Werkzeug.',
  'dialogue.whisper_sirius.region_talk':
    'Der Sirius-Pakt. Wohlhabend, und man altert hier in aller Bequemlichkeit. Jeder will noch ein Jahrzehnt, und das treibt den Preis der Medikamente. Elektronik dagegen stellt man hier im Überfluss her, und das drückt den Preis. {register, select, tu {Zieh deine} other {Ziehen Sie Ihre}} eigenen Schlüsse.',
};
export default DE;
