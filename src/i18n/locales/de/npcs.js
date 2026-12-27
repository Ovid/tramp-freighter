/** @fileoverview German NPC names, roles, stations, and tips. */

/** @type {Partial<Record<import('../en/index.js').MessageKey, string>>} */
const DE = {
  'npc.nameWithRole': '{name} ({role})',
  'npc.chen_barnards.name': 'Wei Chen',
  'npc.chen_barnards.role': 'Dockarbeiterin',
  'npc.chen_barnards.station': 'Bohrstation 7',
  'npc.chen_barnards.tip.0':
    'Schwere Fracht verrutscht im Transit. Ordentlich sichern.',
  'npc.chen_barnards.tip.1':
    'Andockgebühren sind überall anders. Sol und Alpha Centauri langen richtig zu.',
  'npc.chen_barnards.tip.2':
    'Manche überladen ihren Frachtraum. Schlechte Idee, wenn’s draußen rau wird.',
  'npc.cole_sol.name': 'Marcus Cole',
  'npc.cole_sol.role': 'Kredithai',
  'npc.cole_sol.station': 'Sol-Hauptstation',
  'npc.cole_sol.tip.0':
    'Schulden wachsen. {register, select, tu {Zahl früh, wenn du kannst} other {Zahlen Sie früh, wenn Sie können}}.',
  'npc.cole_sol.tip.1':
    'Kredit ist ein Werkzeug. Klug eingesetzt, nicht verzweifelt.',
  'npc.cole_sol.tip.2':
    'Manche finanzieren größere Frachten auf Pump. Riskant, aber wirksam.',
  'npc.okonkwo_ross154.name': 'Pater Okonkwo',
  'npc.okonkwo_ross154.role': 'Seelsorger',
  'npc.okonkwo_ross154.station': 'Medizinstation Ross 154',
  'npc.okonkwo_ross154.tip.0':
    'Die Stationen im Grenzland zahlen mehr für Medikamente, als man denkt. Mitgefühl und Geschäft schließen einander nicht immer aus.',
  'npc.okonkwo_ross154.tip.1':
    'Viele halten Getreide für ein schlechtes Geschäft. Doch hungrige Bergleute in den äußeren Systemen zahlen fast jeden Preis.',
  'npc.okonkwo_ross154.tip.2':
    'Wer regulierte Waren befördern muss, sollte wissen: Jenseits der Kernsysteme schauen die Behörden weniger genau hin.',
  'npc.whisper_sirius.name': 'Whisper',
  'npc.whisper_sirius.role': 'Infobrokerin',
  'npc.whisper_sirius.station': 'Sirius-Börse',
  'npc.whisper_sirius.tip.0': 'Prokyon zahlt diese Woche Höchstpreise für Erz.',
  'npc.whisper_sirius.tip.1':
    '{register, select, tu {Meide} other {Meiden Sie}} Tau Ceti. Dort gibt es 300\u00a0% mehr Zollkontrollen.',
  'npc.whisper_sirius.tip.2':
    'Jemand bei Ross 154 sucht Elektronik. In großen Mengen.',
  'npc.vasquez_epsilon.name': 'Captain Vasquez',
  'npc.vasquez_epsilon.role': 'Captain im Ruhestand',
  'npc.vasquez_epsilon.station': 'Eridani-Hub',
  'npc.vasquez_epsilon.tip.0':
    'Barnards Stern braucht immer Erz. Bergbaustation, weißt du.',
  'npc.vasquez_epsilon.tip.1':
    'Kauf Medikamente bei Sol und verkauf sie bei Sirius. Reiche Leute. Aber pass auf den Zoll auf: Dort sind sie reguliert.',
  'npc.vasquez_epsilon.tip.2':
    'Die Prokyon-Route lohnt sich, wenn du dir den Treibstoff leisten kannst.',
  'npc.kim_tau_ceti.name': 'Dr. Sarah Kim',
  'npc.kim_tau_ceti.role': 'Stationsverwalterin',
  'npc.kim_tau_ceti.station': 'Station Tau Ceti',
  'npc.kim_tau_ceti.tip.0':
    'Unser Zoll ist streng. {register, select, tu {Deine} other {Ihre}} Frachtliste sollte immer stimmen.',
  'npc.kim_tau_ceti.tip.1':
    'Die Preise für Medikamente sind bei Ross 154 stabil. Das erleichtert die Planung.',
  'npc.kim_tau_ceti.tip.2':
    'Auf langen Strecken zählt der Verbrauch. {register, select, tu {Rüste dein} other {Rüsten Sie Ihr}} Triebwerk auf.',
  'npc.rodriguez_procyon.name': '„Rusty“ Rodriguez',
  'npc.rodriguez_procyon.role': 'Mechaniker',
  'npc.rodriguez_procyon.station': 'Prokyon-Depot',
  'npc.rodriguez_procyon.tip.0':
    'Lass deine Hülle nicht unter 50\u00a0% fallen. Danach wird’s teuer.',
  'npc.rodriguez_procyon.tip.1':
    'Triebwerke verschleißen, das ist kein Märchen. Leg Geld für die Wartung zurück.',
  'npc.rodriguez_procyon.tip.2':
    'Ohne Lebenserhaltung bist du tot. Spar nie an diesen Reparaturen.',
  'npc.osman_luyten.name': 'Zara Osman',
  'npc.osman_luyten.role': 'Händlerin',
  'npc.osman_luyten.station': 'Luytens Außenposten',
  'npc.osman_luyten.tip.0':
    'Billig bei den Bergbaustationen kaufen, teuer in den reichen Systemen verkaufen.',
  'npc.osman_luyten.tip.1':
    'Elektronik bringt die besten Margen, wenn du das Kapital hast. Ist aber nicht überall legal.',
  'npc.osman_luyten.tip.2':
    'Behalte die Wirtschaftslage im Auge. Ein Ereignis, und die Preise spielen verrückt.',
  'npc.kowalski_alpha_centauri.name': 'Stationsleiter Kowalski',
  'npc.kowalski_alpha_centauri.role': 'Stationsleiter',
  'npc.kowalski_alpha_centauri.station': 'Centauri-Station',
  'npc.kowalski_alpha_centauri.tip.0':
    'Alpha Centauri ist ein Knotenpunkt. Gut für den Handel mit fast allen Waren.',
  'npc.kowalski_alpha_centauri.tip.1':
    'Bei uns ist viel los. Die Preise sind fair.',
  'npc.kowalski_alpha_centauri.tip.2':
    '{register, select, tu {Halt dein} other {Halten Sie Ihr}} Schiff in Schuss. Wir haben hier Standards.',
  'npc.liu_wolf359.name': '„Lucky“ Liu',
  'npc.liu_wolf359.role': 'Glücksspieler',
  'npc.liu_wolf359.station': 'Station Wolf 359',
  'npc.liu_wolf359.tip.0':
    'Manchmal musst du was riskieren. Großes Risiko, großer Gewinn.',
  'npc.liu_wolf359.tip.1':
    'Hab von einem Frachtflug mit hohem Einsatz gehört. Interesse?',
  'npc.liu_wolf359.tip.2':
    'Geh nicht immer auf Nummer sicher. Wer nicht wagt, der nicht gewinnt.',
  'npc.tanaka_barnards.name': 'Yuki Tanaka',
  'npc.tanaka_barnards.role': 'Ingenieurin',
  'npc.tanaka_barnards.station': 'Bohrstation 7',
  'npc.tanaka_barnards.tip.0':
    'Ein Antrieb arbeitet effizienter, wenn die Hülle intakt ist. Ein beschädigtes Schiff verschwendet Treibstoff, um das auszugleichen.',
  'npc.tanaka_barnards.tip.1':
    'Im Wurmlochnetz gibt es Muster. Auf manchen Routen ist wenig los. Das heißt weniger Piraten, aber auch weniger Rettung.',
  'npc.tanaka_barnards.tip.2':
    'Ersatzteile sind in den Kernsystemen billig, wo sie hergestellt werden. Je weiter draußen, desto teurer.',
  'npc.yumi_delta_pavonis.name': 'Yumi Tanaka',
  'npc.yumi_delta_pavonis.role': 'Leiterin der Kolonie',
  'npc.yumi_delta_pavonis.station': 'Kolonie Delta Pavonis',
  'npc.yumi_delta_pavonis.tip.0':
    'Der Abspann ist schon gelaufen. Hier gibt es buchstäblich nichts mehr zu tun.',
};
export default DE;
