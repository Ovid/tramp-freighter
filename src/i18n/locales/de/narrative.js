/** @fileoverview German narrative events, newsfeed, and economic events. */

/** @type {Partial<Record<import('../en/index.js').MessageKey, string>>} */
const DE = {
  'narrative.dockworker.approach':
    'Während du auf die Freigabe wartest, schlendert jemand von den Docks zu dir herüber.',
  'narrative.choice.mindOwnBusiness': '„Kümmer dich um deinen eigenen Kram.“',
  'narrative.cole.message': 'Eine Nachricht von Marcus Cole.',
  'narrative.dock_sol_first.0':
    'Station Sol. Das Herz der menschlichen Zivilisation.',
  'narrative.dock_sol_first.1': 'Riesig. Glänzend. Teuer.',
  'narrative.dock_sol_first.2': 'Du fühlst dich sehr klein und sehr arm.',
  'narrative.dock_sol_first.choice.work': 'An die Arbeit.',
  'narrative.dock_barnards_first.0':
    'Die Andockklammern rasten mit einem Ruck ein.',
  'narrative.dock_barnards_first.1':
    'Die Station bei Barnards Stern ist kleiner als erwartet: eine umgebaute Bergbauplattform.',
  'narrative.dock_barnards_first.2':
    'Eine Dockarbeiterin winkt dich zu Bucht 3. Auf ihrem Overall steht in verblasster Schablonenschrift „CHEN“.',
  'narrative.dock_barnards_first.choice.wave':
    'Zurückwinken und zum Handelsposten gehen.',
  'narrative.dock_barnards_first.choice.introduce':
    'Stehen bleiben und dich vorstellen.',
  'narrative.dock_barnards_first.choice.ignore':
    'Sie ignorieren und die Frachtliste prüfen.',
  'narrative.dock_generic_rumor.tip':
    '„Hab gehört, die Preise bei {system} gehen durch die Decke. Die Ware? {good, select, grain {Getreide} ore {Erz} tritium {Tritium} parts {Ersatzteile} medicine {Medikamente} electronics {Elektronik} other {{good}}}. Ich mein ja nur.“',
  'narrative.dock_generic_rumor.vague':
    '„Da draußen tut sich was auf den Märkten. Halt die Augen offen.“',
  'narrative.dock_generic_rumor.choice.thanks': '„Danke für den Tipp.“',
  'narrative.dock_beyond_the_lanes_rumor.0':
    'Während du auf die Freigabe wartest, schlendert eine Dockarbeiterin zu dir herüber.',
  'narrative.dock_beyond_the_lanes_rumor.1':
    '„Redest du manchmal mit den alten Hasen? Ein paar schwören, dass es Routen gibt, die auf keiner Sternenkarte stehen. Orte jenseits des Wurmlochnetzes.“',
  'narrative.dock_beyond_the_lanes_rumor.2':
    'Sie zuckt mit den Schultern. „Wahrscheinlich nur Raumfahrergarn. Aber wer weiß?“',
  'narrative.dock_beyond_the_lanes_rumor.choice.where':
    '„Interessant. Wo erfahre ich mehr darüber?“',
  'narrative.dock_beyond_the_lanes_rumor.choice.enough':
    '„Die bekannten Routen machen mir schon genug Sorgen.“',
  'narrative.dock_barnards_engineer_rumor.1':
    '„He, du fliegst doch mit einem Tanaka-Antrieb, oder? Die Tochter von dem, der ihn gebaut hat, soll bei Barnards Stern arbeiten. Irgendwas mit experimentellen Antrieben. Schiffe weiter bringen, als das Wurmlochnetz je reichen sollte.“',
  'narrative.dock_barnards_engineer_rumor.2':
    'Er senkt die Stimme. „Sucht sich aber genau aus, mit wem sie arbeitet.“',
  'narrative.dock_barnards_engineer_rumor.choice.visit':
    '„Danke. Vielleicht schaue ich mal vorbei.“',
  'narrative.dock_cheap_fuel.0':
    'Beim Andocken fällt einem Mechaniker deine Tankanzeige auf.',
  'narrative.dock_cheap_fuel.1':
    '„Fliegst auf dem letzten Tropfen, was? Ich könnte dir was unter der Hand besorgen. Halber Preis, keine Fragen.“',
  'narrative.dock_cheap_fuel.choice.deal':
    '„Abgemacht. Tank mich auf {fuel} Treibstoff auf.“',
  'narrative.dock_cheap_fuel.choice.no':
    '„Nein danke, ich lebe gern gefährlich.“',
  'narrative.dock_region_sol_sphere.0':
    'Zoll der Sol-Sphäre. An jeder Bucht eine Schlange, an jeder Schlange ein Klemmbrett.',
  'narrative.dock_region_sol_sphere.1':
    'Eine Beamtin tippt auf das Formular. „Andockgenehmigung, Frachterklärung, Hüllennachweis. Oder ist es ein Notfall?“',
  'narrative.dock_region_sol_sphere.choice.forms':
    'Formulare ausfüllen und warten, bis du dran bist.',
  'narrative.dock_region_sol_sphere.choice.jump':
    'Einen Notfall erfinden und dich vordrängeln.',
  'narrative.dock_region_centauri_cluster.0':
    'Im Centauri-Cluster dreht sich alles um die Ernte. Auf dem Vorfeld der Docks steht ein langer Tisch, beladen mit frischem Brot und Knollen.',
  'narrative.dock_region_centauri_cluster.1':
    'Ein Farmer winkt dich heran. „Setz dich. Iss. Hier draußen handelt niemand mit leerem Magen.“',
  'narrative.dock_region_centauri_cluster.choice.share':
    'Hinsetzen und mitessen.',
  'narrative.dock_region_centauri_cluster.choice.decline':
    'Dich bedanken und an die Arbeit gehen.',
  'narrative.dock_region_sirius_compact.0':
    'Mit dem Geld des Sirius-Pakts wird aus jedem Dock irgendwie eine Party. Heute Abend ist es eine Gala, und alle haben ein Glas in der Hand.',
  'narrative.dock_region_sirius_compact.1':
    'Ein Steward reicht dir ein Glas. „Der Pakt stößt auf alle Gäste an. Seien Sie willkommen.“',
  'narrative.dock_region_sirius_compact.choice.toast':
    'Das Glas heben und es ernst meinen.',
  'narrative.dock_region_sirius_compact.choice.slip':
    'Auf dem Weg nach draußen das Silberbesteck einstecken.',
  'narrative.dock_region_eridani_federation.0':
    'Streikposten der Gewerkschaft stehen rund um das Werfttor. Sie versperren es nicht direkt, sie stehen nur sehr dicht davor.',
  'narrative.dock_region_eridani_federation.1':
    'Eine Frau mit Schutzhelm zeigt auf dein Schiff. „Die Werften der Föderation streiken. Respektier den Streikposten.“',
  'narrative.dock_region_eridani_federation.choice.respect':
    'Den Streikposten respektieren und abwarten.',
  'narrative.dock_region_eridani_federation.choice.cross':
    'Am Streikposten vorbeigehen und dich um deine Fracht kümmern.',
  'narrative.dock_region_outer_reach.0':
    'Am Äußeren Rand fragt niemand, was du geladen hast. Neben deiner Luftschleuse lehnt ein Mann an einer Kiste, die Hände gut sichtbar. Laut Aufschrift gehört sie der Klinik der Station.',
  'narrative.dock_region_outer_reach.1':
    '„Du hast diese Kiste nie gesehen“, sagt er und wartet, dass du weitergehst.',
  'narrative.dock_region_outer_reach.choice.lookAway':
    'Weitergehen und nichts sagen.',
  'narrative.dock_region_outer_reach.choice.tellClinic':
    'Der Klinik sagen, wo ihre Kiste ist.',
  'narrative.jump_salvage.0':
    'Deine Sensoren schlagen an. Ein Trümmerfeld voraus.',
  'narrative.jump_salvage.1':
    'Sieht nach einem Frachtcontainer aus. Vielleicht sogar unversehrt.',
  'narrative.jump_salvage.choice.investigate': 'Die Trümmer untersuchen.',
  'narrative.jump_salvage.choice.keepMoving': 'Weiterfliegen.',
  'narrative.jump_salvage_result.0':
    'Du brichst das Siegel auf. Darin: eine Kiste Ersatzteile.',
  'narrative.jump_salvage_result.1':
    'Bergungsrecht. Wer’s findet, dem gehört’s.',
  'narrative.jump_salvage_result.choice.load': 'Einladen.',
  'narrative.jump_quiet_moment.0':
    'Der Transit durch das Wurmloch verläuft ruhig. Ungewöhnlich ruhig.',
  'narrative.jump_quiet_moment.1':
    'Einen Moment lang wirken die Sterne da draußen fast friedlich.',
  'narrative.jump_quiet_moment.2':
    'Du fragst dich, wie viele andere Frachter-Captains gerade hier draußen sind, allein mit ihren Gedanken.',
  'narrative.jump_quiet_moment.choice.enjoy': 'Die Stille genießen.',
  'narrative.jump_quiet_moment.choice.work': 'Zurück an die Arbeit.',
  'narrative.jump_strange_signal.0':
    'Dein Funkgerät fängt ein Signal auf. Alt. In Endlosschleife.',
  'narrative.jump_strange_signal.1':
    'Es klingt nach einem Notsignal, aber die Verschlüsselung ist seit Jahrhunderten veraltet.',
  'narrative.jump_strange_signal.2':
    'Wer auch immer es gesendet hat, ist längst nicht mehr da.',
  'narrative.jump_strange_signal.choice.log':
    'Die Koordinaten notieren und weiterfliegen.',
  'narrative.jump_strange_signal.choice.ignore':
    'Ignorieren. Nicht dein Problem.',
  'narrative.time_debt_warning.1':
    '„Sie schulden mir noch etwas{captainForm, select, masculine {, mein Herr} feminine {, meine Dame} other {}}. Die Zinsen wachsen jeden Monat, und ich behalte meinen Anteil an Ihren Einnahmen, bis die Schulden beglichen sind.“',
  'narrative.time_debt_warning.choice.delete': 'Nachricht löschen.',
  'narrative.cole_first_payment_hint.1':
    '„Gut. Sie lernen dazu{captainForm, select, masculine {, mein Herr} feminine {, meine Dame} other {}}.“ Eine Pause. „Aber mich zu bezahlen, ist nur der erste Schritt. Wer diesem Leben wirklich entkommt, hat unterwegs die richtigen Freundschaften geschlossen.“',
  'narrative.cole_first_payment_hint.choice.keepInMind':
    '„Ich werde es mir merken.“',
  'narrative.cole_favor_offer.0':
    'Auf dich wartet eine Nachricht von Marcus Cole.',
  'narrative.cole_favor_offer.choice.take': 'Den Auftrag annehmen.',
  'narrative.time_news_broadcast.0':
    'Knisternd springt der Nachrichtenkanal an, dann geht er im Rauschen unter.',
  'narrative.cond_low_fuel.0': 'Die Tankwarnung blinkt hartnäckig.',
  'narrative.cond_low_fuel.1': 'Du tippst dagegen. Sie blinkt weiter.',
  'narrative.cond_low_fuel.2': 'Du fliegst auf dem letzten Tropfen.',
  'narrative.cond_low_fuel.choice.topOff': 'Höchste Zeit zu tanken.',
  'narrative.cond_hull_damage.0': 'Ein tiefes Ächzen geht durch die Hülle.',
  'narrative.cond_hull_damage.1':
    'Der Flicken vom letzten Mal hält noch, aber nur knapp.',
  'narrative.cond_hull_damage.2': 'Noch so ein Schlag, und du atmest Vakuum.',
  'narrative.cond_hull_damage.choice.repair':
    'Merken: ein Reparaturdock suchen.',
  'narrative.cond_debt_free.0':
    'Du starrst auf den Schuldenstand. Liest ihn noch einmal.',
  'narrative.cond_debt_free.1': 'Null. Du schuldest niemandem etwas.',
  'narrative.cond_debt_free.2':
    'Die Last fällt von dir ab. Zum ersten Mal, seit du dieses Schiff gekauft hast, kannst du durchatmen.',
  'narrative.cond_debt_free.3':
    'Vielleicht ist es Zeit herauszufinden, was die nächsten Stationen zu bieten haben.',
  'narrative.cond_debt_free.choice.free': 'Ich bin frei.',
  'narrative.passenger_complaint_comfort.0':
    'An Bord gibt es Beschwerden über die engen Kabinen.',
  'narrative.passenger_complaint_comfort.1':
    'Das Unbehagen ist nicht zu übersehen.',
  'narrative.passenger_complaint_comfort.choice.apologize':
    'Um Entschuldigung bitten und Getränke anbieten.',
  'narrative.passenger_complaint_comfort.choice.freighter':
    'Das ist ein Frachter, kein Kreuzfahrtschiff.',
  'narrative.passenger_complaint_comfort.choice.ignore':
    'Die Beschwerde ignorieren.',
  'narrative.passenger_wealthy_tip.0':
    'Dein wohlhabender Gast ist von deinem Service beeindruckt.',
  'narrative.passenger_wealthy_tip.1':
    'Du bekommst ein großzügiges Trinkgeld angeboten.',
  'narrative.passenger_wealthy_tip.choice.accept': 'Dankend annehmen.',
  'narrative.passenger_wealthy_tip.choice.decline': 'Höflich ablehnen.',
  'narrative.passenger_family_children.0': 'Die Kinder werden unruhig.',
  'narrative.passenger_family_children.1':
    'Die Eltern schauen dich entschuldigend an.',
  'narrative.passenger_family_children.choice.cockpit':
    'Ihnen das Cockpit zeigen.',
  'narrative.passenger_family_children.choice.snacks':
    'Ihnen etwas zum Naschen geben.',
  'narrative.passenger_family_children.choice.ignore': 'Ignorieren.',
  'narrative.dock_barnards_pre_tanaka.0':
    'Du hörst dich nach einer Ingenieurin um, die an Antrieben schraubt.',
  'narrative.dock_barnards_pre_tanaka.1':
    'Eine Docktechnikerin mustert dich. „Tanaka? Ja, die ist hier. Aber mit Grünschnäbeln redet sie nicht.“',
  'narrative.dock_barnards_pre_tanaka.2':
    '„Sie will Leute, die den Sektor gesehen haben. Die in genug Häfen waren und nicht nur eine Strecke hin und her fliegen.“',
  'narrative.dock_barnards_pre_tanaka.choice.howMany':
    '„Von wie vielen Häfen reden wir?“',
  'narrative.dock_barnards_pre_tanaka.choice.back': '„Ich komme wieder.“',
  'narrative.dock_barnards_pre_tanaka_followup.0':
    '„Mehr als du bisher hast.“ Die Docktechnikerin zählt an den Fingern ab.',
  'narrative.dock_barnards_pre_tanaka_followup.1':
    '„Besuch mehr Systeme. Lern das Netz kennen. Sie merkt schon, wenn du dir deine Sporen verdient hast.“',
  'narrative.dock_barnards_pre_tanaka_followup.choice.explore':
    '„Alles klar. Dann sehe ich mich erst mal um.“',
  'narrative.tanaka_intro.0':
    'Eine Frau im Ingenieursoverall beobachtet dein Andockmanöver. Als du aus der Luftschleuse trittst, kommt sie auf dich zu.',
  'narrative.tanaka_intro.1':
    '„Tanaka-Antrieb. Mark III, wenn ich mich nicht irre{captainForm, select, masculine {, mein Herr} feminine {, meine Dame} other {}}.“',
  'narrative.tanaka_intro.2':
    'Sie geht um dein Schiff herum und lässt die Hand über die Hülle gleiten.',
  'narrative.tanaka_intro.3':
    '„Ich bin Yuki Tanaka. Ich habe diesen Antrieb entworfen. Nun ja, mein Vater. Ich habe ihn verbessert.“',
  'narrative.tanaka_intro.choice.goodDrive':
    '„Ein guter Antrieb. Zuverlässig.“',
  'narrative.tanaka_intro.choice.theTanaka':
    '„Sie sind DIE Tanaka? Ich habe von Ihnen gehört.“',
  'narrative.tanaka_intro.choice.whatWant': '„Was wollen Sie?“',
  'news.open': 'Knisternd springt der Nachrichtenkanal an.',
  'news.close': 'Das Signal geht im Rauschen unter.',
  'news.listen': 'Weiter zuhören.',
  'news.off': 'Abschalten.',
  'news.snippet.tradeDisputes':
    '„… der Handelsstreit zwischen den inneren und äußeren Kolonien dauert an. Die Rohstoffpreise schwanken weiterhin stark\u00a0…“',
  'news.snippet.solAssembly':
    '„… die Sol-Versammlung hat zum vierten Mal in diesem Jahr dafür gestimmt, die Abstimmung über eine Abstimmung zu verschieben\u00a0…“',
  'news.snippet.altairChoir':
    '„… der Habitatchor von Altair hat beim Interstellaren Kunstfestival den ersten Preis gewonnen, auch wenn die Übertragungsverzögerung die Liverunde laut Jury ‚interessant‘ gemacht hat\u00a0…“',
  'news.snippet.rossPark':
    '„… bei Ross 154 wurde mit großem Trara der erste öffentliche Park eröffnet. Er enthält einen Baum. Der Baum hat bereits einen Fanclub\u00a0…“',
  'news.snippet.calendars':
    '„… wir erinnern daran, dass die Standardkalender der äußeren Kolonien und von Sol noch immer um drei Tage voneinander abweichen. Beide Ausschüsse bestehen darauf, dass der andere falschliegt\u00a0…“',
  'news.snippet.handball':
    '„… zum Sport: Die Tau Ceti Comets haben im Schwerelos-Handball erneut verloren, zum einundvierzigsten Mal in Folge. Die Fans nennen ihr Team ‚beständig‘\u00a0…“',
  'news.snippet.lowGravity':
    '„… Kinder, die in Habitaten mit geringer Schwerkraft aufwachsen, sind jetzt offiziell größer als ihre Großeltern. Die Schneidereien der äußeren Kolonien sollen begeistert sein\u00a0…“',
  'news.snippet.lalandeFounding':
    '„… die Siedlung Lalande 21185 feiert ihren fünfzigsten Gründungstag. Man begeht ihn auf traditionelle Art: mit Beschwerden über die Luftaufbereiter\u00a0…“',
  'news.snippet.keychain':
    '„… Archäologen auf der Erde haben das vielleicht älteste erhaltene Raumfahrt-Souvenir ausgegraben: einen Schlüsselanhänger aus Plastik in Raketenform\u00a0…“',
  'news.snippet.cat':
    '„… bei Wolf 359 wurde eine Habitatkatze zur stellvertretenden Ehrenbürgermeisterin gewählt. Ihre erste Amtshandlung war es, den Hammer vom Tisch zu stoßen\u00a0…“',
  'news.snippet.weather':
    '„… im Habitatring von Ross 128 wird es heute warm und leicht feucht, wie jeden Tag, denn das Wetter wird von einem Ausschuss beschlossen\u00a0…“',
  'news.snippet.dialect':
    '„… Sprachforscher berichten von einem neuen Dialekt unter Langstreckencrews. Er besteht größtenteils aus Abkürzungen und Seufzern\u00a0…“',
  'news.snippet.philharmonic':
    '„… die Philharmonie von Prokyon spielt wieder, nachdem die Druckdichtungen des Konzertsaals ersetzt wurden. Das Publikum wird gebeten, keine eigenen Helme mehr mitzubringen\u00a0…“',
  'news.snippet.safetyManual':
    '„… laut einer Umfrage haben neun von zehn Raumfahrern noch nie ein Sicherheitshandbuch von vorne bis hinten gelesen. Der zehnte hat es geschrieben\u00a0…“',
  'news.snippet.nearby':
    '„… Sols Amt für Normen hat ein vierhundert Seiten langes Dokument veröffentlicht, das das Wort ‚nah‘ definiert\u00a0…“',
  'news.snippet.oldestResident':
    '„… die älteste Bewohnerin von Kapteyns Stern ist heute einhundertzwölf geworden. Ihr Geheimnis: Sie hat nie im Leben einer Luftschleuse getraut\u00a0…“',
  'news.snippet.firstChild':
    '„… heute jährt sich die Geburt des ersten Kindes, das jenseits von Sol zur Welt kam. Sie ist inzwischen Großmutter und wünscht sich, dass endlich niemand mehr danach fragt\u00a0…“',
  'news.snippet.hullBreach':
    '„… die Dauerserie ‚Hüllenbruch‘ startet in ihre neunzigste Staffel. Kritiker merken an, dass das fiktive Schiff inzwischen öfter wiederaufgebaut wurde als jedes echte\u00a0…“',
  'news.snippet.comet':
    '„… der Amateurastronomie-Club von 70 Ophiuchi hat einen neuen Kometen entdeckt. Bei näherem Hinsehen war es ein Fleck auf dem Teleskop. Der Club bleibt bei seiner Meldung\u00a0…“',
  'news.snippet.postal':
    '„… eine Erinnerung der Post der Inneren Systeme: Pakete, auf denen nur ‚An die Kolonien‘ steht, gehen zurück an den Absender\u00a0…“',
  'news.snippet.danceFestival':
    '„… Groombridge 1618 meldet einen Besucherrekord beim Schwerelos-Tanzfestival und einen Rekord bei verstauchten Knöcheln auf dem Heimweg\u00a0…“',
  'news.snippet.coffee':
    '„… laut einer medizinischen Studie leben Raumfahrer, die recycelten Kaffee trinken, genauso lange wie alle anderen. Es kommt ihnen nur länger vor\u00a0…“',
  'news.snippet.oldestFreighter':
    '„… der älteste noch fliegende Frachter der Menschheit feiert einhundertzwanzig Dienstjahre. Das Geheimnis laut Eignerin: ‚Geduld, Flicken und Verdrängung‘\u00a0…“',
  'news.snippet.robot':
    '„… die Klasse einer Stationsschule hat aus Bastelresten einen funktionierenden Roboter gebaut. Er hat sich bereits über die Reste beschwert\u00a0…“',
  'news.snippet.plugs':
    '„… nach jahrelangen Verhandlungen haben sich die inneren und äußeren Kolonien auf eine einheitliche Steckerform geeinigt. Beide Seiten sprechen von einem Sieg\u00a0…“',
  'news.snippet.longestShift':
    '„… eine Habitatingenieurin bei Sirius hat einen Rekord für die längste Schicht am Stück aufgestellt: zweiundsiebzig Stunden. Die Leitung untersucht, wie das möglich war, und auch, warum\u00a0…“',
  'news.snippet.vacuumOde':
    '„… Dichter aus allen äußeren Kolonien wetteifern um die endgültige Ode an das Vakuum. Die ersten Beiträge gelten als ‚leer‘\u00a0…“',
  'news.snippet.spaceSmell':
    '„… eine neue Studie bestätigt: Das All riecht leicht nach verbranntem Steak und heißem Metall. Mehrere Stationsimbisse werben bereits mit der neuen Geschmacksrichtung\u00a0…“',
  'news.snippet.chess':
    '„… das Schachfinale von Epsilon Eridani endete remis, weil beide am Brett eingeschlafen sind. Die Jury hat den Titel geteilt und beide nach Hause geschickt\u00a0…“',
  'news.snippet.signOff':
    '„… und zum Schluss: Egal in welchem System Sie heute Abend sind, irgendwo da draußen schaut jemand zu Ihrem Stern hinauf und fragt sich, wie es dort wohl ist\u00a0…“',
  'event.mining_strike.name': 'Bergarbeiterstreik',
  'event.mining_strike.description':
    'Die Belegschaft streikt – Erz und Tritium sind knapp',
  'event.medical_emergency.name': 'Medizinischer Notfall',
  'event.medical_emergency.description':
    'Ausbruch einer Krankheit – Medikamente dringend gesucht',
  'event.festival.name': 'Kulturfestival',
  'event.festival.description':
    'Die Feiern treiben die Nachfrage nach Elektronik und Getreide',
};
export default DE;
