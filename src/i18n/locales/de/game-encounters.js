/** @fileoverview German messages for encounter results, failed saves, and Father Okonkwo's gifts. */

/** @type {Partial<Record<import('../en/index.js').MessageKey, string>>} */
const DE = {
  'game.combat.nothingToJettison':
    'Der Frachtraum ist leer, es gibt nichts abzuwerfen',
  'game.combat.modifier.poorEngine': 'Schlechtes Triebwerk',
  'game.combat.modifier.goodKarma': 'Gutes Karma',
  'game.combat.modifier.badKarma': 'Schlechtes Karma',
  'game.combat.modifier.crew':
    '{tier, select, weak {Schwache Piraten} moderate {Mittelstarke Piraten} strong {Starke Piraten} other {Gefährliche Piraten}}',
  'game.combat.modifier.source':
    '{name} ({kind, select, quirk {Macke} other {Upgrade}})',
  'game.combat.evasive.success':
    'Du bist den Piraten mit Ausweichmanövern entkommen.',
  'game.combat.evasive.lucky':
    'Glück gehabt: Dein Schiff ist den Piraten im letzten Moment entwischt.',
  'game.combat.evasive.failure':
    'Ausweichmanöver gescheitert. Die Piraten haben deine Hülle getroffen.',
  'game.combat.returnFire.success':
    'Du hast die Piraten vertrieben, aber selbst ein paar Treffer kassiert. Deine Hülle hat neue Schrammen.',
  'game.combat.returnFire.lucky':
    'Glück gehabt: Dein Schiff hat den Kampf zu deinen Gunsten gewendet.',
  'game.combat.returnFire.failure':
    'Dein Gegenfeuer hat nichts gebracht. Die Piraten haben das Schiff geentert und den Frachtraum leer geräumt.',
  'game.combat.dumpCargo':
    'Du hast Fracht abgeworfen, um die Piraten abzulenken, und bist entkommen.',
  'game.combat.distressCall.success':
    'Eine Patrouille hat auf deinen Notruf reagiert und die Piraten vertrieben.',
  'game.combat.distressCall.lucky':
    'Glück gehabt: Dein Schiff hat den Notruf im letzten Moment doch noch durchgebracht.',
  'game.combat.distressCall.failure':
    'Keine Patrouille hat geantwortet. Während du gewartet hast, haben die Piraten angegriffen.',
  'game.danger.noEncounter': 'Zurzeit läuft keine Begegnung',
  'game.danger.notAChoice': '„{choice}“ steht hier nicht zur Wahl',
  'game.danger.doneTalking': 'Die Piraten wollen nicht mehr reden.',
  'game.inspection.bribeUnaffordable': 'Nicht genug Credits für die Bestechung',
  'game.inspection.cooperate':
    '{finding, select, hidden {Der Zoll hat das Geheimfach gefunden. Das wird teuer.} restricted {Die Miene der Inspektorin verhärtet sich. Regulierte Waren. Das gibt eine Strafe.} other {Kontrolle beendet. Alles in Ordnung. Die Inspektorin nickt anerkennend.}}',
  'game.inspection.bribeAccepted':
    'Die Inspektorin steckt deine Credits ein und winkt dich durch. Du bezweifelst, dass das unter euch bleibt.',
  'game.inspection.bribeRefused':
    'Die Inspektorin lehnt deine Credits ab, verhängt eine Strafe für den Versuch und ordnet eine gründliche Zollkontrolle an. {finding, select, hidden {Der Zoll hat das Geheimfach gefunden. Das wird teuer.} restricted {Die Miene der Inspektorin verhärtet sich. Regulierte Waren. Das gibt eine Strafe.} other {Sonst findet sie nichts.}}',
  'game.inspection.flee':
    'Du gibst vollen Schub und reißt dich los. Der Notschub kostet Treibstoff und setzt der Hülle zu.',
  'game.inspection.fleeCaught':
    'Du gibst vollen Schub, aber der Patrouillenkreuzer hält mit. Du bekommst eine Strafe wegen Widerstands, und die Inspektorin ordnet eine gründliche Zollkontrolle an. {finding, select, hidden {Der Zoll hat das Geheimfach gefunden. Das wird teuer.} restricted {Die Miene der Inspektorin verhärtet sich. Regulierte Waren. Das gibt eine Strafe.} other {Sonst findet sie nichts.}}',
  'game.distress.noFuel': 'Nicht genug Treibstoff, um zu helfen',
  'game.distress.noLifeSupport': 'Lebenserhaltung zu schwach, um zu helfen',
  'game.distress.respond':
    'Du hast dem Schiff in Not geholfen, seine Triebwerke zu reparieren. Die Crew war dankbar und hat dich für deine Hilfe bezahlt.',
  'game.distress.ignore':
    'Du hast den Notruf ignoriert und deinen Flug fortgesetzt. Die Entscheidung lastet auf deinem Gewissen.',
  'game.distress.loot':
    'Du hast das Schiff in Not ausgeschlachtet. Die Crew wird deinen Verrat nicht vergessen.',
  'game.outcome.holdFull': 'Dein Frachtraum ist voll – nichts geborgen.',
  'game.outcome.partialFit':
    'Nur {fitted, number} von {total, number} {total, plural, one {Einheit} other {Einheiten}} {fitted, plural, one {hatte} other {hatten}} Platz.',
  'game.save.suspended':
    'Der Spielstand wurde in einem anderen Tab geändert, daher speichert dieser Tab nicht mehr. Lade die Seite neu, um hier weiterzuspielen.',
  'game.save.failed':
    'Speichern fehlgeschlagen – dein Fortschritt könnte verloren gehen',
  'game.config.okonkwo.gave.0':
    'Manche nennen es Horten. Ich nenne es Barmherzigkeit. {register, select, tu {Bring} other {Bringen Sie}} es jemandem, der es braucht, und {register, select, tu {halt} other {halten Sie}} es vor dem Zoll verborgen.',
  'game.config.okonkwo.gave.1':
    '{register, select, tu {Nimm} other {Nehmen Sie}} das. Die Kranken fragen nicht, in welcher Zone sie geboren wurden.',
  'game.config.okonkwo.gave.2':
    'Ein paar Medikamente für unterwegs. {register, select, tu {Geh} other {Gehen Sie}} mit Gott, und {register, select, tu {gib auf dich} other {geben Sie auf sich}} acht.',
  'game.config.okonkwo.gaveExtra.0':
    'Heute ist es mehr als sonst. Der Herr sorgt für uns, und die Spender offenbar auch.',
  'game.config.okonkwo.gaveExtra.1':
    '{register, select, tu {Nimm} other {Nehmen Sie}}, was wir entbehren können. Irgendwo da draußen braucht es jemand dringender als unsere Regale.',
  'game.config.okonkwo.noRoom.0':
    'Ich hatte Medikamente für {register, select, tu {dich, aber dein} other {Sie, aber Ihr}} Frachtraum ist voll. {register, select, tu {Lass} other {Lassen Sie}} beim nächsten Mal ein wenig Platz für die Barmherzigkeit.',
  'game.config.okonkwo.noRoom.1':
    'Kein Platz? Dann bleiben die Vorräte hier. Auch hier tun sie Gutes.',
};
export default DE;
