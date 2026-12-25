/**
 * @fileoverview NPC names, roles, stations, and tips. Tips are numbered from 0
 * with no gap: npcTips() reads them in order until one is missing, and a saved
 * game picks a tip by its place in that list.
 */

export default {
  'npc.nameWithRole': '{name} ({role})',

  'npc.chen_barnards.name': 'Wei Chen',
  'npc.chen_barnards.role': 'Dock Worker',
  'npc.chen_barnards.station': 'Bore Station 7',
  'npc.chen_barnards.tip.0':
    'Heavy cargo shifts during transit. Secure it properly.',
  'npc.chen_barnards.tip.1':
    'Dock fees vary by station. Sol and Alpha Centauri charge premium.',
  'npc.chen_barnards.tip.2':
    'Some captains overload their holds. Bad idea in rough space.',

  'npc.cole_sol.name': 'Marcus Cole',
  'npc.cole_sol.role': 'Loan Shark',
  'npc.cole_sol.station': 'Sol Central',
  'npc.cole_sol.tip.0': 'Debt compounds. Pay early when you can.',
  'npc.cole_sol.tip.1': 'Credit is a tool. Use it wisely, not desperately.',
  'npc.cole_sol.tip.2':
    'Some traders leverage debt for bigger hauls. Risky but effective.',

  'npc.okonkwo_ross154.name': 'Father Okonkwo',
  'npc.okonkwo_ross154.role': 'Chaplain',
  'npc.okonkwo_ross154.station': 'Ross 154 Medical',
  'npc.okonkwo_ross154.tip.0':
    'The frontier stations pay more for medicine than you might think. Compassion and commerce are not always at odds.',
  'npc.okonkwo_ross154.tip.1':
    'Many traders overlook grain as unprofitable. But hungry miners at the outer systems will pay what they must.',
  'npc.okonkwo_ross154.tip.2':
    'If you must carry restricted goods, know that the authorities are less watchful beyond the core systems.',

  'npc.whisper_sirius.name': 'Whisper',
  'npc.whisper_sirius.role': 'Information Broker',
  'npc.whisper_sirius.station': 'Sirius Exchange',
  'npc.whisper_sirius.tip.0':
    'Procyon is buying ore at premium prices this week.',
  'npc.whisper_sirius.tip.1': 'Avoid Tau Ceti. Inspections are up 300%.',
  'npc.whisper_sirius.tip.2':
    'Someone at Ross 154 is looking for electronics. Big buyer.',

  'npc.vasquez_epsilon.name': 'Captain Vasquez',
  'npc.vasquez_epsilon.role': 'Retired Trader',
  'npc.vasquez_epsilon.station': 'Eridani Hub',
  'npc.vasquez_epsilon.tip.0':
    "Barnard's Star always needs ore. Mining station, you know.",
  'npc.vasquez_epsilon.tip.1':
    "Buy medicine at Sol, sell it at Sirius. Rich folks. But mind customs: it's restricted there.",
  'npc.vasquez_epsilon.tip.2':
    'The Procyon run is profitable if you can afford the fuel.',

  'npc.kim_tau_ceti.name': 'Dr. Sarah Kim',
  'npc.kim_tau_ceti.role': 'Station Administrator',
  'npc.kim_tau_ceti.station': 'Tau Ceti Station',
  'npc.kim_tau_ceti.tip.0':
    'We have strict customs here. Keep your cargo manifest accurate.',
  'npc.kim_tau_ceti.tip.1':
    'Medicine prices are stable at Ross 154. Good for planning.',
  'npc.kim_tau_ceti.tip.2':
    'Fuel efficiency matters on long routes. Upgrade your engine.',

  'npc.rodriguez_procyon.name': '"Rusty" Rodriguez',
  'npc.rodriguez_procyon.role': 'Mechanic',
  'npc.rodriguez_procyon.station': 'Procyon Depot',
  'npc.rodriguez_procyon.tip.0':
    "Don't let your hull drop below 50%. Expensive to fix after that.",
  'npc.rodriguez_procyon.tip.1':
    'Engine degradation is real. Budget for maintenance.',
  'npc.rodriguez_procyon.tip.2':
    'Life support is critical. Never skip those repairs.',

  'npc.osman_luyten.name': 'Zara Osman',
  'npc.osman_luyten.role': 'Trader',
  'npc.osman_luyten.station': "Luyten's Outpost",
  'npc.osman_luyten.tip.0':
    'Buy low at mining stations, sell high at rich systems.',
  'npc.osman_luyten.tip.1':
    'Electronics have the best margins if you can afford the capital. Not legal everywhere, though.',
  'npc.osman_luyten.tip.2':
    'Watch for economic events. They shift prices dramatically.',

  'npc.kowalski_alpha_centauri.name': 'Station Master Kowalski',
  'npc.kowalski_alpha_centauri.role': 'Station Master',
  'npc.kowalski_alpha_centauri.station': 'Centauri Station',
  'npc.kowalski_alpha_centauri.tip.0':
    'Alpha Centauri is a hub. Good for buying and selling most goods.',
  'npc.kowalski_alpha_centauri.tip.1':
    'We get a lot of traffic. Prices are competitive.',
  'npc.kowalski_alpha_centauri.tip.2':
    'Keep your ship in good shape. We have standards here.',

  'npc.liu_wolf359.name': '"Lucky" Liu',
  'npc.liu_wolf359.role': 'Gambler',
  'npc.liu_wolf359.station': 'Wolf 359 Station',
  'npc.liu_wolf359.tip.0':
    'Sometimes you gotta take risks. Big risks, big rewards.',
  'npc.liu_wolf359.tip.1': 'I heard about a high-stakes cargo run. Interested?',
  'npc.liu_wolf359.tip.2':
    "Don't play it safe all the time. Fortune favors the bold.",

  'npc.tanaka_barnards.name': 'Yuki Tanaka',
  'npc.tanaka_barnards.role': 'Engineer',
  'npc.tanaka_barnards.station': 'Bore Station 7',
  'npc.tanaka_barnards.tip.0':
    'Your drive runs more efficiently when hull integrity is high. A damaged ship wastes fuel compensating for structural drag.',
  'npc.tanaka_barnards.tip.1':
    'The wormhole network has patterns. Some routes see less traffic, which means fewer pirates but also fewer rescue options.',
  'npc.tanaka_barnards.tip.2':
    'Parts are cheap at the core systems where they are manufactured. The further out you go, the more they cost.',

  'npc.yumi_delta_pavonis.name': 'Yumi Tanaka',
  'npc.yumi_delta_pavonis.role': 'Colony Director',
  'npc.yumi_delta_pavonis.station': 'Delta Pavonis Colony',
  'npc.yumi_delta_pavonis.tip.0':
    'The credits already rolled. There is literally nothing left to do here.',
};
