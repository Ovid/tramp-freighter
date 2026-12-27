/** @fileoverview German dialogue of Marcus Cole, Father Okonkwo, and Captain Vasquez. Cole and Okonkwo say Sie and Vasquez says du; the captain says Sie to all three. Everyone says du at the family tier. */

/** @type {Partial<Record<import('../en/index.js').MessageKey, string>>} */
const DE = {
  'dialogue.cole_sol.greeting.debtCleared':
    '{register, select, tu {Du hast} other {Sie haben}} mich überrascht{register, select, tu {} other {{captainForm, select, masculine {, mein Herr} feminine {, meine Dame} other {}}}}. Die meisten kommen nicht so weit. {register, select, tu {Dein} other {Ihr}} Konto steht auf null. Ich war nicht sicher, ob {register, select, tu {du} other {Sie}} das Zeug dazu {register, select, tu {hast} other {haben}}.',
  'dialogue.cole_sol.greeting.heatCritical':
    '{register, select, tu {Du weißt} other {Sie wissen}}, warum wir reden{register, select, tu {} other {{captainForm, select, masculine {, mein Herr} feminine {, meine Dame} other {}}}}. Keine Spielchen mehr. Keine Ausreden. {register, select, tu {Du tust} other {Sie tun}} genau, was ich sage, oder ich hole mir mein Geld auf anderem Weg zurück. {register, select, tu {Setz dich} other {Setzen Sie sich}}.',
  'dialogue.cole_sol.greeting.heatHighNeutral':
    '{register, select, tu {Dir} other {Ihnen}} läuft die Zeit davon{register, select, tu {} other {{captainForm, select, masculine {, mein Herr} feminine {, meine Dame} other {}}}}. Ich war geduldig. Mehr als geduldig. Aber Geduld hat ihren Preis, und der wird jetzt fällig. Ich habe einen Auftrag für {register, select, tu {dich} other {Sie}}.',
  'dialogue.cole_sol.greeting.heatHigh':
    'Ich habe {register, select, tu {dich} other {Sie}} gewarnt. Ich habe gewarnt, und {register, select, tu {du hast} other {Sie haben}} nicht zugehört{register, select, tu {} other {{captainForm, select, masculine {, mein Herr} feminine {, meine Dame} other {}}}}. Jetzt läuft es nach meinen Regeln. Ich habe einen Auftrag, und {register, select, tu {du nimmst} other {Sie nehmen}} ihn an.',
  'dialogue.cole_sol.greeting.heatMediumWarm':
    'Ich habe {register, select, tu {deine} other {Ihre}} Zahlen im Blick{register, select, tu {} other {{captainForm, select, masculine {, mein Herr} feminine {, meine Dame} other {}}}}. {register, select, tu {Du hast} other {Sie haben}} Potenzial, aber die Entwicklung {register, select, tu {deiner} other {Ihrer}} Schulden macht mir Sorgen. {register, select, tu {Zwing} other {Zwingen Sie}} mich nicht, die Bedingungen anzupassen.',
  'dialogue.cole_sol.greeting.heatMediumNeutral':
    'Ich erkenne auf {register, select, tu {deinem} other {Ihrem}} Konto ein Muster. Es gefällt mir nicht{register, select, tu {} other {{captainForm, select, masculine {, mein Herr} feminine {, meine Dame} other {}}}}. Wir müssen über {register, select, tu {deine} other {Ihre}} Rückzahlungen sprechen.',
  'dialogue.cole_sol.greeting.heatMedium':
    '{register, select, tu {Dein} other {Ihr}} Konto entwickelt sich in die falsche Richtung. So etwas fällt mir auf. Mir fällt alles auf{register, select, tu {} other {{captainForm, select, masculine {, mein Herr} feminine {, meine Dame} other {}}}}. Wir sollten über {register, select, tu {deine} other {Ihre}} Verpflichtungen reden.',
  'dialogue.cole_sol.greeting.heatLowWarm':
    'Ah, {captainForm, select, masculine {mein zuverlässigster Kunde} feminine {meine zuverlässigste Kundin} other {auf {register, select, tu {dich} other {Sie}} ist wenigstens Verlass}}. {register, select, tu {Dein} other {Ihr}} Konto ist in Ordnung. Was kann ich heute für {register, select, tu {dich} other {Sie}} tun?',
  'dialogue.cole_sol.greeting.heatLowNeutral':
    '{captainForm, select, masculine {Ein pünktlicher Mann.} feminine {Eine pünktliche Frau.} other {Pünktlich.}} Das schätze ich bei Leuten, die mir Geld schulden. Was führt {register, select, tu {dich} other {Sie}} in mein Büro?',
  'dialogue.cole_sol.greeting.heatLowCold':
    '{register, select, tu {Deine} other {Ihre}} Schulden sind weiter offen. Ich nehme an, {register, select, tu {du hast} other {Sie haben}} gute Neuigkeiten{register, select, tu {} other {{captainForm, select, masculine {, mein Herr} feminine {, meine Dame} other {}}}}.',
  'dialogue.cole_sol.greeting.heatLow':
    '{register, select, tu {Du hast Nerven, dich} other {Sie haben Nerven, sich}} hier blicken zu lassen. Ich hoffe, es geht um eine Zahlung{register, select, tu {} other {{captainForm, select, masculine {, mein Herr} feminine {, meine Dame} other {}}}}.',
  'dialogue.cole_sol.greeting.askOpportunity':
    '{captainRegister, select, tu {Du hast} other {Sie haben}} erwähnt, dass sich etwas für mich lohnen könnte?',
  'dialogue.cole_sol.greeting.aboutDebt': 'Wegen meiner Schulden\u00a0…',
  'dialogue.cole_sol.greeting.askTip':
    '{captainRegister, select, tu {Hast du} other {Haben Sie}} einen Finanztipp für mich?',
  'dialogue.cole_sol.greeting.discussBusiness':
    'Ich wollte über geschäftliche Möglichkeiten reden.',
  'dialogue.cole_sol.greeting.whatJob': 'Was für ein Auftrag?',
  'dialogue.cole_sol.greeting.listening': 'Ich höre.',
  'dialogue.cole_sol.greeting.leave':
    'Ich wollte mich nur melden. Ich gehe dann.',
  'dialogue.cole_sol.debt_talk.critical':
    'Über {register, select, tu {deine} other {Ihre}} Schulden wird nicht mehr verhandelt. Sie sind eine Tatsache. Und Tatsachen haben Folgen. Die Frage ist nur, ob diese Folgen für {register, select, tu {dich} other {Sie}} arbeiten oder gegen {register, select, tu {dich} other {Sie}}.',
  'dialogue.cole_sol.debt_talk.highNeutral':
    '{register, select, tu {Deine} other {Ihre}} Schulden wachsen, und {register, select, tu {deine} other {Ihre}} Zahlungen stagnieren. Ich war mehr als fair. {register, select, tu {Verwechsle} other {Verwechseln Sie}} meine Ruhe nicht mit Schwäche.',
  'dialogue.cole_sol.debt_talk.high':
    '{register, select, tu {Deine} other {Ihre}} Schulden wachsen. {register, select, tu {Deine} other {Ihre}} Zahlungen nicht. Ich war mehr als fair. {register, select, tu {Verwechsle} other {Verwechseln Sie}} meine Ruhe nicht mit Schwäche.',
  'dialogue.cole_sol.debt_talk.medium':
    'Die Bedingungen waren bei der Unterschrift klar. Zinsen fallen an. Zahlungen werden erwartet. {register, select, tu {Setz deine} other {Setzen Sie Ihre}} Prioritäten entsprechend.',
  'dialogue.cole_sol.debt_talk.lowWarm':
    '{register, select, tu {Dein} other {Ihr}} Konto weist keinen Rückstand auf. Es bleibt bei den vereinbarten Bedingungen. {register, select, tu {Zahl} other {Zahlen Sie}} weiter regelmäßig, und wir bekommen keine Schwierigkeiten.',
  'dialogue.cole_sol.debt_talk.lowNeutral':
    'Hunderttausend Credits. Plus Zinsen. Die Bedingungen waren bei der Unterschrift klar. Ich erwarte regelmäßige Zahlungen. Nicht zu zahlen, wäre\u00a0… unklug.',
  'dialogue.cole_sol.debt_talk.low':
    '{register, select, tu {Deine} other {Ihre}} Schulden sind beträchtlich, {register, select, tu {deine} other {Ihre}} Zahlungsmoral ist es nicht. Ich rate {register, select, tu {dir} other {Ihnen}}, das zu ändern. Ich bin kein geduldiger Mann.',
  'dialogue.cole_sol.debt_talk.moreTime': 'Ich brauche mehr Zeit zum Zahlen.',
  'dialogue.cole_sol.debt_talk.defiant':
    'Ich zahle, wenn ich kann. {captainRegister, select, tu {Droh} other {Drohen Sie}} mir nicht.',
  'dialogue.cole_sol.debt_talk.working': 'Verstanden. Ich arbeite daran.',
  'dialogue.cole_sol.payment_plan':
    'Zeit ist Geld. Mein Geld. Aber ich bin kein Unmensch. {register, select, tu {Handle} other {Handeln Sie}} weiter. {register, select, tu {Zahl} other {Zahlen Sie}} regelmäßig. {register, select, tu {Zeig} other {Zeigen Sie}} Fortschritte. Wer guten Willen beweist, erlebt mich geduldig.',
  'dialogue.cole_sol.payment_plan.thanks':
    'Danke für {captainRegister, select, tu {dein} other {Ihr}} Verständnis.',
  'dialogue.cole_sol.payment_plan.doBest': 'Ich tue mein Bestes.',
  'dialogue.cole_sol.defiant_response.heated':
    'Trotz. Wie erfrischend. Und wie dumm. {register, select, tu {Du vergisst} other {Sie vergessen}} offenbar, wer hier die Bücher führt. Ein Anruf von mir, und jede Station im Sektor friert {register, select, tu {deine} other {Ihre}} Konten ein. {register, select, tu {Wähl deine} other {Wählen Sie Ihre}} nächsten Worte sehr sorgfältig.',
  'dialogue.cole_sol.defiant_response.neutral':
    'Drohungen? Ich halte mich an Tatsachen. Tatsache: {register, select, tu {Du schuldest} other {Sie schulden}} mir Geld. Tatsache: Ich habe Mittel, die {register, select, tu {dir} other {Ihnen}} fehlen. Tatsache: Zusammenarbeit nützt uns beiden mehr als Streit. {register, select, tu {Überdenk deine} other {Überdenken Sie Ihre}} Lage gründlich.',
  'dialogue.cole_sol.defiant_response.cold':
    'Drohungen? Von {register, select, tu {dir} other {Ihnen}}? Ich habe Leute ruiniert, die mehr Credits und bessere Kontakte hatten, als {register, select, tu {du} other {Sie}} je haben {register, select, tu {wirst} other {werden}}. Zusammenarbeit ist {register, select, tu {deine} other {Ihre}} einzige Möglichkeit. {register, select, tu {Denk} other {Denken Sie}} gründlich darüber nach.',
  'dialogue.cole_sol.defiant_response.apologize':
    '{captainRegister, select, tu {Du hast recht. Entschuldige} other {Sie haben recht. Entschuldigen Sie}}.',
  'dialogue.cole_sol.defiant_response.remember': 'Das merke ich mir.',
  'dialogue.cole_sol.business':
    'Geschäfte. Ja. Ich schätze klare Worte. Ich habe Kontakte im ganzen Sektor. Informationen. Gelegenheiten. Den richtigen Leuten kann ich\u00a0… behilflich sein.',
  'dialogue.cole_sol.business.whatOpportunities': 'Was für Gelegenheiten?',
  'dialogue.cole_sol.business.anotherTime': 'Vielleicht ein andermal.',
  'dialogue.cole_sol.business_details':
    'Marktberichte. Frachtlisten. Flugpläne. Wissen ist Gewinn, richtig eingesetzt. Solche Dienste setzen natürlich Vertrauen voraus. Und Vertrauen muss man sich verdienen.',
  'dialogue.cole_sol.business_details.earnTrust':
    'Wie verdiene ich mir dieses Vertrauen?',
  'dialogue.cole_sol.business_details.keepInMind': 'Das merke ich mir.',
  'dialogue.cole_sol.earning_trust':
    'Ganz einfach. {register, select, tu {Zahl} other {Zahlen Sie}} zu jedem Termin. {register, select, tu {Trag deine} other {Tragen Sie Ihre}} Schulden ab. Ich bemerke jeden Credit, und erst recht bemerke ich, wenn das Konto auf null steht. Einen Termin versäumen oder mir einen Gefallen abschlagen: Auch das bemerke ich. Vertrauen ist ein Konto, Captain. {register, select, tu {Halt deins} other {Halten Sie Ihres}} im Plus.',
  'dialogue.cole_sol.earning_trust.understood':
    'Verstanden. Pünktlich zahlen, Wort halten.',
  'dialogue.cole_sol.ask_tip':
    'Ein Finanztipp? Nun gut. Mit Kredit umgehen können die wenigsten. Schulden sind ein Werkzeug, gefährlich in den falschen Händen, mächtig in den richtigen. Das hier könnte {register, select, tu {deine} other {Ihre}} Finanzlage verbessern\u00a0…',
  'dialogue.cole_sol.ask_tip.valuable': 'Das ist ein wertvoller Rat. Danke.',
  'dialogue.cole_sol.ask_tip.consider': 'Ich denke darüber nach. Danke.',
  'dialogue.cole_sol.cole_threat':
    'Eine Lieferung. Einfach genug für jemanden mit {register, select, tu {deinen} other {Ihren}}\u00a0… Fähigkeiten. Ein Paket muss in einer bestimmten Frist an einen bestimmten Ort. Kommt es an, senke ich {register, select, tu {deine} other {Ihre}} Schulden. Bei einem Nein wird {register, select, tu {deine} other {Ihre}} Lage deutlich ungemütlicher.',
  'dialogue.cole_sol.cole_threat.take': 'Ich nehme den Auftrag an.',
  'dialogue.cole_sol.cole_threat.refuse':
    'Ich erledige für niemanden Botengänge.',
  'dialogue.cole_sol.cole_threat.details': 'Worum geht es genau?',
  'dialogue.cole_sol.comply':
    'Gut. Vernunft steht {register, select, tu {dir} other {Ihnen}}. Die Einzelheiten stehen in {register, select, tu {deinen} other {Ihren}} aktiven Aufträgen. Pünktlich und vollständig liefern. Keine Fragen zum Inhalt. Keine Umwege. Wir verstehen uns.',
  'dialogue.cole_sol.comply.understood': 'Verstanden.',
  'dialogue.cole_sol.comply.willDeliver':
    '{captainRegister, select, tu {Du bekommst deine} other {Sie bekommen Ihre}} Lieferung.',
  'dialogue.cole_sol.refuse_job':
    'Einen Auftrag des eigenen Gläubigers ablehnen. Mutig. Dumm, aber mutig. Das Angebot steht. Mit der Zeit wird es nicht besser. {register, select, tu {Dein} other {Ihr}} Kontostand auch nicht. {register, select, tu {Überleg} other {Überlegen Sie}} gut, bevor ich den Rest meiner Geduld verliere.',
  'dialogue.cole_sol.refuse_job.willDo': 'Na gut. Ich mache es.',
  'dialogue.cole_sol.refuse_job.saidNo': 'Ich habe Nein gesagt.',
  'dialogue.cole_sol.cole_demand':
    'Das ist keine Bitte. Das ist keine Verhandlung. {register, select, tu {Du hast} other {Sie haben}} ein Paket zu liefern. Und {register, select, tu {du wirst} other {Sie werden}} es liefern. Ziel und Frist stehen fest. Geht das schief, verwerte ich {register, select, tu {deinen} other {Ihren}} Besitz. Angefangen mit {register, select, tu {deinem} other {Ihrem}} Schiff.',
  'dialogue.cole_sol.cole_demand.willHandle':
    'Verstanden. Ich kümmere mich darum.',
  'dialogue.cole_sol.cole_demand.cannotTakeShip':
    '{captainRegister, select, tu {Du kannst} other {Sie können}} mir nicht mein Schiff wegnehmen.',
  'dialogue.cole_sol.comply_demand.neutral':
    'Wir haben eine gemeinsame Geschichte. Nur ihretwegen {register, select, tu {hast du} other {haben Sie}} überhaupt noch eine Wahl. {register, select, tu {Verspiel} other {Verspielen Sie}} diese Chance nicht. Die Einzelheiten stehen in {register, select, tu {deinen} other {Ihren}} aktiven Aufträgen. Los.',
  'dialogue.cole_sol.comply_demand.cold':
    'Mir gehören {register, select, tu {deine} other {Ihre}} Schulden. Mir gehört {register, select, tu {deine} other {Ihre}} Zeit. Bis das Konto auf null steht, bestimme ich, was {register, select, tu {dir} other {Ihnen}} wichtig ist. Die Einzelheiten stehen in {register, select, tu {deinen} other {Ihren}} aktiven Aufträgen. Und jetzt raus aus meinem Büro.',
  'dialogue.cole_sol.comply_demand.done': 'So gut wie erledigt.',
  'dialogue.cole_sol.debt_cleared':
    'Jetzt, wo {register, select, tu {du} other {Sie}} schuldenfrei {register, select, tu {bist} other {sind}}, verrate ich {register, select, tu {dir} other {Ihnen}} etwas. Bei Barnards Stern arbeitet eine Ingenieurin. Experimentelle Sprungtechnik. Das könnte sich lohnen, jetzt, wo {register, select, tu {du} other {Sie}} frei {register, select, tu {bist} other {sind}}.',
  'dialogue.cole_sol.debt_cleared.aboutEngineer':
    '{captainRegister, select, tu {Erzähl} other {Erzählen Sie}} mir mehr über diese Ingenieurin.',
  'dialogue.cole_sol.debt_cleared.futureBusiness':
    'Machen wir künftig noch Geschäfte?',
  'dialogue.cole_sol.debt_cleared.done': 'Gut. Das war’s dann.',
  'dialogue.cole_sol.tanaka_detail':
    'Sie heißt Tanaka. Arbeitet bei Barnards Stern. Besessen von einem experimentellen Sprungantrieb. Sucht immer Leute mit Schiff für Feldtests. Es könnte sich lohnen, dort vorbeizuschauen.',
  'dialogue.cole_sol.tanaka_detail.lookInto': 'Ich sehe mir das an.',
  'dialogue.cole_sol.tanaka_detail.why':
    'Warum {captainRegister, select, tu {erzählst du} other {erzählen Sie}} mir das?',
  'dialogue.cole_sol.tanaka_motive':
    '{register, select, tu {Nenn} other {Nennen Sie}} es berufliche Höflichkeit. {register, select, tu {Du hast deine} other {Sie haben Ihre}} Schulden bezahlt. Das verdient eine gewisse\u00a0… Rücksicht. Außerdem lässt sich Geld verdienen, wenn Tanakas Projekt gelingt. Ich habe immer etwas davon.',
  'dialogue.cole_sol.tanaka_motive.ofCourse': 'Natürlich. Danke für den Tipp.',
  'dialogue.cole_sol.future_business':
    'Vielleicht. {register, select, tu {Du hast} other {Sie haben}} gezeigt, dass auf {register, select, tu {dich} other {Sie}} Verlass ist. Das ist in meiner Branche etwas wert. Wenn sich etwas ergibt, weiß ich, wo ich {register, select, tu {dich} other {Sie}} finde.',
  'dialogue.cole_sol.future_business.keepInMind': 'Das merke ich mir.',
  'dialogue.cole_sol.future_business.ratherNot': 'Lieber nicht.',
  'dialogue.cole_sol.region_talk':
    'Die Sol-Sphäre. Überfüllt, reguliert und sehr gut finanziert. Die großen Labore hier stellen kistenweise Medikamente her, also sind sie billig. Getreide ist etwas anderes: Der Kern kann sich nicht selbst ernähren, und hungrige Märkte zahlen. Das sollte man sich merken. Ich habe es mir gemerkt.',
  'dialogue.okonkwo_ross154.greeting.friendly':
    '{captainNamed, select, yes {{captainName}, wie schön!} other {Wie schön!}}{captainForm, select, masculine { Mein lieber Bruder!} feminine { Meine liebe Schwester!} other {}} Mit {register, select, tu {dir} other {Ihnen}} kommt Licht in diese Station. Was kann ich heute für {register, select, tu {dich} other {Sie}} tun? Geht es {register, select, tu {dir} other {Ihnen}} gut, an Leib und Seele?',
  'dialogue.okonkwo_ross154.greeting.warm':
    'Willkommen zurück{register, select, tu {{captainForm, select, masculine {, mein Sohn} feminine {, meine Tochter} other {, mein Kind}}} other {{captainForm, select, masculine {, Bruder} feminine {, Schwester} other {}}}}. Es tut meinem Herzen gut, {register, select, tu {dich} other {Sie}} wohlauf zu sehen. Zwischen den Sternen kann es einsam sein. Hier {register, select, tu {bist du} other {sind Sie}} immer willkommen.',
  'dialogue.okonkwo_ross154.greeting.neutral':
    'Friede sei mit {register, select, tu {dir} other {Ihnen}}{captainForm, select, masculine {, Bruder} feminine {, Schwester} other {}}. {register, select, tu {Du siehst} other {Sie sehen}} müde aus von der Reise. {register, select, tu {Ruh dich} other {Ruhen Sie sich}} einen Moment aus. Wie kann ich helfen?',
  'dialogue.okonkwo_ross154.greeting.cold':
    'Auch die Verlorenen sind an diesem Ort willkommen. Welche Last {register, select, tu {du} other {Sie}} auch {register, select, tu {trägst} other {tragen}}, es gibt immer Hoffnung auf Erlösung.',
  'dialogue.okonkwo_ross154.greeting.hostile':
    'Ich sehe Schmerz in {register, select, tu {deinen} other {Ihren}} Augen{captainForm, select, masculine {, Bruder} feminine {, Schwester} other {}}. Dies ist ein Ort der Heilung. Welche Dunkelheit {register, select, tu {dir} other {Ihnen}} auch folgt, hier kommt sie nicht herein.',
  'dialogue.okonkwo_ross154.greeting.askFaith':
    '{captainRegister, select, tu {Erzähl} other {Erzählen Sie}} mir von {captainRegister, select, tu {deinem} other {Ihrem}} Glauben.',
  'dialogue.okonkwo_ross154.greeting.askHelp': 'Ich könnte Hilfe gebrauchen.',
  'dialogue.okonkwo_ross154.greeting.leave':
    'Ich bin nur auf der Durchreise. Danke.',
  'dialogue.okonkwo_ross154.faith_talk':
    'Glaube ist wie Navigation{captainForm, select, masculine {, Bruder} feminine {, Schwester} other {}}. Wer sich im Dunkel zwischen den Sternen verirrt, braucht etwas, das ihn nach Hause führt. Für manche sind es Instrumente und Karten. Für andere ist es das Licht im Inneren. Beides kann {register, select, tu {dich} other {Sie}} sicher in den Hafen bringen.',
  'dialogue.okonkwo_ross154.faith_talk.beautiful':
    'Das {captainRegister, select, tu {hast du} other {haben Sie}} schön gesagt.',
  'dialogue.okonkwo_ross154.faith_talk.instruments':
    'Ich verlasse mich lieber auf Instrumente.',
  'dialogue.okonkwo_ross154.faith_talk.think': 'Darüber denke ich nach.',
  'dialogue.okonkwo_ross154.agree':
    'Aus {register, select, tu {dir} other {Ihnen}} spricht Weisheit. Das Universum ist weit und voller Wunder. Ob wir den Sinn im Tanz der Planeten finden oder in der Güte von Fremden: Wichtig ist, dass wir ihn finden. Verbundenheit. Eine Aufgabe. Liebe.',
  'dialogue.okonkwo_ross154.agree.thanks': 'Danke für diese Gedanken.',
  'dialogue.okonkwo_ross154.agree.gift':
    '{captainRegister, select, tu {Du kannst} other {Sie können}} gut mit Worten umgehen, Pater.',
  'dialogue.okonkwo_ross154.skeptical':
    'Auch darin liegt Weisheit{captainForm, select, masculine {, Bruder} feminine {, Schwester} other {}}. Gute Instrumente retten Leben. Aber selbst der beste Navigationscomputer kann {register, select, tu {dir} other {Ihnen}} nicht sagen, warum die Reise wichtig ist. Das muss jede Seele selbst herausfinden.',
  'dialogue.okonkwo_ross154.skeptical.maybeRight':
    'Vielleicht {captainRegister, select, tu {hast du} other {haben Sie}} recht.',
  'dialogue.okonkwo_ross154.skeptical.ownWay':
    'Wir finden wohl alle unseren eigenen Weg.',
  'dialogue.okonkwo_ross154.help':
    'Aber natürlich. Diese Station ist für alle da, die durch die Leere reisen. Medikamente, geistlicher Beistand, ein sicherer Hafen im Sturm. Was liegt {register, select, tu {dir} other {Ihnen}} auf dem Herzen?',
  'dialogue.okonkwo_ross154.help.whatHelp':
    'Was für Hilfe {captainRegister, select, tu {bietest du} other {bieten Sie}} an?',
  'dialogue.okonkwo_ross154.help.knowing':
    'Zu wissen, dass {captainRegister, select, tu {du hier bist} other {Sie hier sind}}, hilft schon.',
  'dialogue.okonkwo_ross154.help_details':
    'Medizinische Hilfe für den Körper, Rat für die Seele und manchmal einfach ein offenes Ohr. Die Leere zwischen den Sternen ist kalt, aber menschliche Güte wärmt selbst auf der dunkelsten Reise. Mit {register, select, tu {deinen} other {Ihren}} Sorgen {register, select, tu {musst du} other {müssen Sie}} nie allein sein.',
  'dialogue.okonkwo_ross154.help_details.meansMore':
    'Das bedeutet mir mehr, als {captainRegister, select, tu {du ahnst} other {Sie ahnen}}.',
  'dialogue.okonkwo_ross154.help_details.remember':
    'Danke, Pater. Das vergesse ich nicht.',
  'dialogue.okonkwo_ross154.region_talk':
    'Der Centauri-Cluster ist Bauernland{captainForm, select, masculine {, Bruder} feminine {, Schwester} other {}}. Die Menschen säen und ernten unter geborgtem Licht, und die Ernte ist reich. Darum kostet Getreide hier etwas weniger. Doch auf Feldern wachsen keine Schaltkreise, darum kostet Elektronik etwas mehr. Jedem Ort wird ein Segen geschenkt, und auf einen anderen muss er verzichten.',
  'dialogue.vasquez_epsilon.greeting.family':
    'Na so was, {captainForm, select, masculine {mein Bruder ist da} feminine {meine Schwester ist da} other {die Familie ist da}}! Komm, setz dich zu mir{captainNamed, select, yes {, {captainName}} other {}}. Ich musste gerade an die alten Zeiten denken, als wir im Handel noch aufeinander aufgepasst haben. Wie läuft dein Schiff?',
  'dialogue.vasquez_epsilon.greeting.trusted':
    'Wie schön, dich wiederzusehen{captainNamed, select, yes {, {captainName}} other {}}! Weißt du, ich kenne diese Routen seit Jahrzehnten, und ich merke, dass du zu den Guten gehörst. Was führt dich her?',
  'dialogue.vasquez_epsilon.greeting.friendly':
    '{captainNamed, select, yes {Ah, {captainName}, da} other {Ah, da}} bist du ja! Leute vom Fach sehe ich immer gern. Du wirkst jedes Mal sicherer. Läuft dein Schiff gut?',
  'dialogue.vasquez_epsilon.greeting.warm':
    'Ach, du bist’s wieder! Schön, dass du noch da draußen unterwegs bist. Wie bekommt dir das Händlerleben?',
  'dialogue.vasquez_epsilon.greeting.letterDelivered':
    'Willkommen zurück, {captainName}. Yukis Brief ist bei mir in guten Händen. Was kann ich für dich tun?',
  'dialogue.vasquez_epsilon.greeting.metBefore':
    'Willkommen zurück, {captainNamed, select, yes {{captainName}} other {Captain}}. Was kann ich für dich tun?',
  'dialogue.vasquez_epsilon.greeting.firstMeeting':
    'Willkommen, Captain. Ich bin Vasquez. Bin früher selbst Fracht durch diese Systeme geflogen. Was kann ich für dich tun{captainForm, select, masculine {, Kollege} feminine {, Kollegin} other {}}?',
  'dialogue.vasquez_epsilon.greeting.goodKarma':
    'Ich sehe, {captainForm, select, masculine {du bist ein guter Mann} feminine {du bist eine gute Frau} other {du gehörst zu den Guten}}. Der Sektor braucht mehr Leute wie dich.',
  'dialogue.vasquez_epsilon.greeting.badKarma':
    'Du bist härter geworden. Das macht der Sektor mit einem.',
  'dialogue.vasquez_epsilon.greeting.civilianFriend':
    'Man hört, du hilfst den Leuten da draußen. So kenne ich das von früher.',
  'dialogue.vasquez_epsilon.greeting.loanDueToday':
    '*Captain, dein Kredit über {amount} ist heute fällig. Du hast es hoffentlich nicht vergessen?*',
  'dialogue.vasquez_epsilon.greeting.loanDueSoon':
    '*Nur eine kleine Erinnerung: Dein Kredit über {amount} ist bald fällig. Dir bleibt noch: {days}.*',
  'dialogue.vasquez_epsilon.greeting.loanOwed':
    '*Übrigens, du schuldest mir noch {amount}. Deine Frist: {days}.*',
  'dialogue.vasquez_epsilon.greeting.tradingTalk':
    '{captainRegister, select, tu {Erzähl} other {Erzählen Sie}} mir vom Handel in diesem Sektor.',
  'dialogue.vasquez_epsilon.greeting.askTip':
    '{captainRegister, select, tu {Hast du} other {Haben Sie}} einen Handelstipp für mich?',
  'dialogue.vasquez_epsilon.greeting.backstory':
    '{captainRegister, select, tu {Erzähl} other {Erzählen Sie}} mir von {captainRegister, select, tu {deiner} other {Ihrer}} Zeit im Handel.',
  'dialogue.vasquez_epsilon.greeting.askLoan': 'Ich brauche einen Notkredit.',
  'dialogue.vasquez_epsilon.greeting.repayLoan':
    'Ich möchte meinen Kredit zurückzahlen.',
  'dialogue.vasquez_epsilon.greeting.yukiMessage':
    '„Ich habe eine Nachricht von Yuki Tanaka.“',
  'dialogue.vasquez_epsilon.greeting.debtCleared':
    '„Ich bin meine Schulden los. Was jetzt?“',
  'dialogue.vasquez_epsilon.greeting.stillGreen':
    '„Ich bin noch ziemlich neu hier draußen.“',
  'dialogue.vasquez_epsilon.greeting.askBarnards':
    '„{captainRegister, select, tu {Kennst du} other {Kennen Sie}} interessante Leute bei Barnards Stern?“',
  'dialogue.vasquez_epsilon.greeting.metEngineer':
    '„Ich habe die Ingenieurin bei Barnards Stern getroffen. Sie hat kaum mit mir geredet.“',
  'dialogue.vasquez_epsilon.greeting.tanakaTrust':
    '„Wie gewinne ich Tanakas Vertrauen?“',
  'dialogue.vasquez_epsilon.greeting.tanakaReady':
    '„Tanaka sagt, sie ist bereit, sobald ich es bin.“',
  'dialogue.vasquez_epsilon.greeting.leave':
    'Ich wollte nur kurz vorbeischauen. {captainRegister, select, tu {Mach’s} other {Machen Sie es}} gut, Captain.',
  'dialogue.vasquez_epsilon.greeting.goodKarmaTalk':
    'Ich versuche zu helfen, wo ich kann.',
  'dialogue.vasquez_epsilon.greeting.badKarmaTalk':
    'Manchmal muss man da draußen harte Entscheidungen treffen.',
  'dialogue.vasquez_epsilon.request_storage':
    'Fracht einlagern? Natürlich! Ich habe hier am Hub sicheren Platz. Bis zu {limit, number} Einheiten, gut verwahrt, bis du wiederkommst. Sieh’s als Gefallen. In unserem Geschäft passen wir aufeinander auf.',
  'dialogue.vasquez_epsilon.request_storage.confirm':
    'Das würde mir sehr helfen.',
  'dialogue.vasquez_epsilon.request_storage.decline': 'Danke für das Angebot.',
  'dialogue.vasquez_epsilon.retrieve_cargo':
    'Deine Fracht abholen? Natürlich! *schaut in die Lagerliste* Alles heil und vollzählig. Ich lasse sie auf dein Schiff bringen. Wenn’s im Frachtraum eng wird, sag Bescheid, dann finden wir eine Lösung.',
  'dialogue.vasquez_epsilon.retrieve_cargo.decline':
    'Ich schaffe erst mal Platz.',
  'dialogue.vasquez_epsilon.trading_talk':
    'Ah, der Handel! Dreißig Jahre lang war das mein Leben. Der Sektor hat gute Grundlagen: verlässliche Routen, stetige Nachfrage. Du musst wissen, was jedes System braucht. Bergbaustationen wollen immer Fertigwaren, und die überfüllten Kernsysteme zahlen gut für Getreide.',
  'dialogue.vasquez_epsilon.trading_talk.routes':
    'Welche Routen {captainRegister, select, tu {empfiehlst du} other {empfehlen Sie}}?',
  'dialogue.vasquez_epsilon.trading_talk.fuel':
    'Auf langen Routen geht viel Geld für Treibstoff drauf.',
  'dialogue.vasquez_epsilon.trading_talk.thanks': 'Danke für den Einblick.',
  'dialogue.vasquez_epsilon.route_advice':
    'Kluge Frage! Für den Anfang ist das Dreieck Sol, Alpha Centauri, Ross 154 solide. Kurze Sprünge, gute Margen. Sobald du Kapital hast, lohnen sich Medikamente von Sol nach Alpha Centauri. Aber behalte den Treibstoff im Auge. Nichts ist schlimmer, als zwischen zwei Systemen festzusitzen.',
  'dialogue.vasquez_epsilon.route_advice.avoid':
    'Welche Routen sollte ich meiden?',
  'dialogue.vasquez_epsilon.route_advice.thanks': 'Danke für den Rat.',
  'dialogue.vasquez_epsilon.fuel_costs':
    'Wem sagst du das! Treibstoff ist der ewige Feind im Handel. Zu meiner Zeit haben wir Routen geplant wie Feldzüge: jeder Sprung berechnet, jede Tonne Fracht begründet. Rüste dein Triebwerk auf, sobald du kannst. Das rechnet sich.',
  'dialogue.vasquez_epsilon.fuel_costs.profitable':
    'Wie berechne ich, ob sich eine Route lohnt?',
  'dialogue.vasquez_epsilon.fuel_costs.thanks': 'Guter Rat. Danke.',
  'dialogue.vasquez_epsilon.ask_tip':
    'Natürlich! Was ich weiß, teile ich gern. Vielleicht hilft dir das da draußen\u00a0…',
  'dialogue.vasquez_epsilon.ask_tip.helpful': 'Das hilft mir sehr.',
  'dialogue.vasquez_epsilon.ask_tip.thanks': 'Danke für den Tipp, Captain.',
  'dialogue.vasquez_epsilon.backstory.trusted':
    'Dreißig Jahre Fracht durch den bekannten Raum. Angefangen mit einer alten Rostlaube, bis es irgendwann für einen richtigen Frachter gereicht hat. Ich habe Systeme aufblühen und verblassen sehen und Handelsrouten, die sich verschoben haben. Aber da draußen ist noch unerforschter Raum\u00a0… Orte wie Pavonis, die alle Abenteuerlustigen locken.',
  'dialogue.vasquez_epsilon.backstory.other':
    'Ich war schon auf diesen Routen unterwegs, als manche der Stationen noch gar nicht gebaut waren. Klein angefangen, hart gearbeitet, jeden Credit gespart. Der Ruhestand ist bequem, aber manchmal fehlt mir die Freiheit da draußen. Das Kribbeln bei einem guten Flug, weißt du?',
  'dialogue.vasquez_epsilon.backstory.pavonis':
    '{captainRegister, select, tu {Erzähl} other {Erzählen Sie}} mir von Pavonis.',
  'dialogue.vasquez_epsilon.backstory.retire':
    'Warum {captainRegister, select, tu {bist du} other {sind Sie}} in den Ruhestand gegangen?',
  'dialogue.vasquez_epsilon.backstory.career':
    'Klingt nach einer beachtlichen Laufbahn.',
  'dialogue.vasquez_epsilon.pavonis_hints':
    'Pavonis\u00a0… den Namen habe ich seit Jahren nicht mehr ausgesprochen. Liegt da draußen, jenseits der bekannten Routen. Angeblich voller seltener Mineralien, aber der Weg\u00a0… ohne Reichweitenverstärker brauchst du es gar nicht erst zu versuchen. Viele halten es für ein Märchen, aber ich kenne die alten Karten. Eines Tages wird jemand mit der richtigen Ausrüstung und genug Mut diesen Flug wagen.',
  'dialogue.vasquez_epsilon.pavonis_hints.whereExtender':
    'Wo finde ich einen Reichweitenverstärker?',
  'dialogue.vasquez_epsilon.pavonis_hints.dangerous':
    'Klingt nach einer gefährlichen Reise.',
  'dialogue.vasquez_epsilon.range_extender_hint':
    'Das ist die Eine-Million-Credit-Frage, was? Reichweitenverstärker sind Militärtechnik, streng unter Verschluss. Aber ich habe Gerüchte gehört\u00a0… in den äußeren Systemen kennt wohl jemand jemanden, der jemanden kennt. Bau dir einen Ruf auf, schließ die richtigen Freundschaften, und eines Tages findest du vielleicht, was du suchst.',
  'dialogue.vasquez_epsilon.range_extender_hint.appreciate':
    'Danke, dass {captainRegister, select, tu {du mir das erzählst} other {Sie mir das erzählen}}.',
  'dialogue.vasquez_epsilon.range_extender_hint.keepInMind':
    'Das merke ich mir.',
  'dialogue.vasquez_epsilon.retirement_story':
    'Vor allem das Alter. Die Reflexe lassen nach, und das All verzeiht keine Fehler. Außerdem hatte ich genug gespart, um bequem zu leben. Aber der wahre Grund? Ich wollte denen helfen, die nach mir kommen. Weitergeben, was ich weiß, und manchen vielleicht meine Fehler ersparen.',
  'dialogue.vasquez_epsilon.retirement_story.mistakes':
    'Welche Fehler sollte ich vermeiden?',
  'dialogue.vasquez_epsilon.retirement_story.generous':
    'Das ist sehr großzügig von {captainRegister, select, tu {dir} other {Ihnen}}.',
  'dialogue.vasquez_epsilon.routes_to_avoid':
    'Meiden? Kommt drauf an, wie mutig du bist! Am sichersten sind {safeSystems}. Da machen Piraten selten Ärger. Alles andere im Umkreis von {distance, number} Lichtjahren um Sol ist umkämpft, da musst du mit ihnen rechnen. Jenseits von {distance, number} Lichtjahren ist Piratenland. Da lässt sich gut verdienen, aber flieg nur mit vollem Tank und mit Fracht, deren Verlust du verkraftest.',
  'dialogue.vasquez_epsilon.routes_to_avoid.closeToHome':
    'Dann bleibe ich vorerst in der Nähe von Sol.',
  'dialogue.vasquez_epsilon.profitable_routes':
    'Einfache Mathematik. Nimm, was die Fracht einbringt, und zieh ab, was die Sprünge an Treibstoff kosten. Lange Strecken sehen verlockend aus, bis du den Treibstoff einrechnest. Und bring nicht immer wieder dieselbe Ware auf denselben Markt. Mit jedem Verkauf sinkt der Preis, und er braucht eine Weile, um sich zu erholen. Verteil deinen Handel.',
  'dialogue.vasquez_epsilon.profitable_routes.runNumbers':
    'Ich rechne nach, bevor ich springe.',
  'dialogue.vasquez_epsilon.mistakes_to_avoid':
    'Vor allem drei. Mit fast leerem Tank fliegen: Ich habe gute Leute stranden sehen, mit vollem Frachtraum und ohne Weg nach Hause. Reparaturen aufschieben, um ein paar Credits zu sparen: Ein müdes Schiff gibt immer im schlimmsten Moment auf. Und mit einem Vermögen an Bord mehr als {distance, number} Lichtjahre von Sol wegfliegen. Piraten riechen wertvolle Fracht. Lern aus meinen Narben, nicht aus deinen eigenen.',
  'dialogue.vasquez_epsilon.mistakes_to_avoid.gotIt':
    'Treibstoff, Reparaturen, nicht protzen. Verstanden.',
  'dialogue.vasquez_epsilon.request_loan':
    'Ein Notkredit? Tja, das kenne ich. Manchmal wirft dich das All aus der Bahn, und du brauchst Hilfe. {amount, number} Credits, zurückzuzahlen innerhalb von {days, plural, one {# Tag} other {# Tagen}}. Ich vertraue dir, sonst würden wir gar nicht erst darüber reden.',
  'dialogue.vasquez_epsilon.request_loan.accept': 'Einverstanden. Danke.',
  'dialogue.vasquez_epsilon.request_loan.think':
    'Darüber muss ich erst nachdenken.',
  'dialogue.vasquez_epsilon.repay_loan':
    'Kredit zurückzahlen? Natürlich! *schaut in die Unterlagen* {amount, number} Credits, ganz pünktlich. Ich schätze Leute, die Wort halten. Ohne Vertrauen läuft in diesem Geschäft nichts.',
  'dialogue.vasquez_epsilon.repay_loan.pay':
    'Hier sind die Credits. Danke für die Hilfe.',
  'dialogue.vasquez_epsilon.repay_loan.moreTime':
    'Ich brauche noch etwas Zeit, um die Credits aufzutreiben.',
  'dialogue.vasquez_epsilon.good_karma_discussion':
    'So was höre ich gern! Zu meiner Zeit haben wir aufeinander aufgepasst. Anderen zu helfen, war nicht nur gut fürs Geschäft, es war einfach richtig. Mit Leuten wie dir da draußen ist der Sektor ein besserer Ort.',
  'dialogue.vasquez_epsilon.good_karma_discussion.together':
    'Wir müssen alle zusammenhalten.',
  'dialogue.vasquez_epsilon.good_karma_discussion.feelsRight':
    'Es fühlt sich einfach richtig an zu helfen.',
  'dialogue.vasquez_epsilon.bad_karma_discussion':
    'Ich sehe die Last in deinen Augen, {captainName}. Der Sektor kann grausam sein, und manchmal drängt er uns in Ecken, in die wir nie wollten. Ich habe gute Leute schlechte Entscheidungen treffen sehen, nur um zu überleben. Wichtig ist, dass du nicht vergisst, wer du sein willst.',
  'dialogue.vasquez_epsilon.bad_karma_discussion.survive':
    'Ich tue, was ich tun muss, um zu überleben.',
  'dialogue.vasquez_epsilon.bad_karma_discussion.doBetter':
    'Ich will es besser machen, aber das ist nicht immer leicht.',
  'dialogue.vasquez_epsilon.bad_karma_discussion.noGoodChoices':
    'Manchmal gibt es keine gute Wahl.',
  'dialogue.vasquez_epsilon.tanaka_message':
    'Vasquez liest die Nachricht langsam, mit einem Ausdruck zwischen Trauer und Verstehen. „Ich kannte Tanaka damals. Bevor ihre Schwester ging. Sag ihr\u00a0… sag ihr, ich bin froh, dass sie nie aufgegeben hat.“',
  'dialogue.vasquez_epsilon.tanaka_message.nod': 'Nicken und gehen.',
  'dialogue.vasquez_epsilon.tanaka_message.delivered': 'Nachricht überbracht.',
  'dialogue.vasquez_epsilon.explore_more':
    '„Du bist noch grün hinter den Ohren. Besuch erst ein paar Systeme mehr, damit du siehst, wie das Netz funktioniert. Da draußen gibt es interessante Leute, aber die wollen erst sehen, dass du dir deine Sporen verdient hast.“',
  'dialogue.vasquez_epsilon.explore_more.recommend':
    '„Welche Systeme {captainRegister, select, tu {empfiehlst du} other {empfehlen Sie}}?“',
  'dialogue.vasquez_epsilon.explore_more.getOut': '„Dann mal los.“',
  'dialogue.vasquez_epsilon.barnards_engineer':
    '„Dein Schiff hat doch einen Antrieb vom Typ Tanaka Mark III, oder? Die Tochter des Konstrukteurs soll bei Barnards Stern arbeiten. Ingenieurin, heißt Tanaka, macht irgendwas mit Antrieben.“ Vasquez beugt sich vor. „Solche Leute wachsen nicht auf Bäumen. Stell dich mal vor.“',
  'dialogue.vasquez_epsilon.barnards_engineer.lookUp':
    '„Ich besuche sie, wenn ich das nächste Mal bei Barnards Stern bin.“',
  'dialogue.vasquez_epsilon.barnards_engineer.thanks':
    '„Danke für den Tipp, Captain.“',
  'dialogue.vasquez_epsilon.debt_cleared_tanaka_hint':
    'Du bist deine Schulden los? Das ist hier draußen keine Kleinigkeit. Hör zu, du solltest jemanden kennenlernen. Bei Barnards Stern arbeitet eine Ingenieurin namens Tanaka an einem experimentellen Sprungantrieb. Sie braucht jemanden am Steuer, dem sie vertrauen kann. Ohne Schulden bist du genau {captainForm, select, masculine {der Mann, den sie sucht} feminine {die Frau, die sie sucht} other {die Person, die sie sucht}}.',
  'dialogue.vasquez_epsilon.debt_cleared_tanaka_hint.checkOut':
    '„Klingt interessant. Ich sehe es mir an.“',
  'dialogue.vasquez_epsilon.debt_cleared_tanaka_hint.why':
    '„Warum sollte sie ausgerechnet meine Hilfe wollen?“',
  'dialogue.vasquez_epsilon.debt_cleared_tanaka_hint.think':
    '„Danke, Captain. Ich denke darüber nach.“',
  'dialogue.vasquez_epsilon.tanaka_recommendation':
    'Weil ich gesehen habe, wie du fliegst. Du kommst, du lieferst, du behandelst die Leute anständig. Das zählt hier draußen mehr als jedes Zeugnis. Tanaka vertraut nicht so schnell, aber wenn du ihr bringst, was sie braucht, Elektronik oder Medikamente, dann taut sie auf. Hab einfach Geduld.',
  'dialogue.vasquez_epsilon.tanaka_recommendation.confidence':
    '„Danke für {captainRegister, select, tu {dein} other {Ihr}} Vertrauen.“',
  'dialogue.vasquez_epsilon.tanaka_recommendation.headThere':
    '„Ich fliege zu Barnards Stern, sobald ich kann.“',
  'dialogue.vasquez_epsilon.tanaka_advice':
    '„Tanaka? Ja, die verschenkt ihr Vertrauen nicht. Bring ihr Material für die Forschung, Elektronik oder Medikamente. Immer {quantity, number} Einheiten.“ Vasquez tippt auf den Tresen. „Komm regelmäßig vorbei. Wenn sie sieht, dass du es ernst meinst, wird das schon.“',
  'dialogue.vasquez_epsilon.tanaka_advice.helpful':
    '„Das hilft mir. Danke, Captain.“',
  'dialogue.vasquez_epsilon.tanaka_advice.keepBringing':
    '„Ich bringe ihr weiter Material.“',
  'dialogue.vasquez_epsilon.tanaka_patience':
    '„Bei jemandem wie Tanaka braucht Vertrauen Zeit. Komm weiter vorbei, hilf ihr weiter bei der Forschung. Bring Material, wenn du kannst, Elektronik oder Medikamente. So macht man das bei den Dickköpfen.“',
  'dialogue.vasquez_epsilon.tanaka_patience.hearYou':
    '„Geduld ist nicht meine Stärke, aber ich verstehe.“',
  'dialogue.vasquez_epsilon.tanaka_patience.keepAt': '„Ich bleibe dran.“',
  'dialogue.vasquez_epsilon.pavonis_prep':
    '„Sie ist bereit, wenn du es bist. Aber für so einen Flug muss dein Schiff in Bestform sein. Hülle stabil, Triebwerk fast perfekt, genug Credits für Treibstoff und Vorräte und keine Schulden im Nacken. Bring erst mal alles in Ordnung.“',
  'dialogue.vasquez_epsilon.pavonis_prep.squaredAway':
    '„Ich sorge dafür, dass alles stimmt.“',
  'dialogue.vasquez_epsilon.pavonis_prep.howMany':
    '„Von wie vielen Credits reden wir?“',
  'dialogue.vasquez_epsilon.pavonis_prep_credits':
    '„Mindestens {credits, number} Credits. Für Treibstoff, Vorräte und eine Reserve für alles Unerwartete. Und du musst schuldenfrei sein. Wer dir Geld geliehen hat, lässt dich nicht einfach in die Leere davonfliegen.“',
  'dialogue.vasquez_epsilon.pavonis_prep_credits.getTrading':
    '„Das ist viel. Dann muss ich wohl fleißig handeln.“',
  'dialogue.vasquez_epsilon.pavonis_prep_credits.gotIt':
    '„Alles klar. Danke, Captain.“',
  'dialogue.vasquez_epsilon.region_talk':
    'Das hier ist die Eridani-Föderation. Gewerkschaftswerften, ehrliche Arbeit und eine Industrie, die Treibstoff schluckt, als gäb’s kein Morgen. Erz ist hier billig, wir fördern mehr, als wir schmelzen können. Für Tritium zahlen sie dagegen richtig gut. Bring welches mit, und du machst ein gutes Geschäft.',
};
export default DE;
