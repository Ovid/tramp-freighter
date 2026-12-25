/**
 * @fileoverview French NPC names, roles, stations, and tips. Titles translate,
 * personal names and nicknames stay. Each tip keeps its NPC's register: tu for
 * the spacers, dockhands, and gamblers; vous for officials, Cole, Okonkwo,
 * Whisper, and Tanaka, who say tu to family. Vasquez is they/them: no gendered
 * agreement.
 */

/** @type {Partial<Record<import('../en/index.js').MessageKey, string>>} */
const FR = {
  'npc.nameWithRole': '{name} ({role})',

  'npc.chen_barnards.name': 'Wei Chen',
  'npc.chen_barnards.role': 'Docker',
  'npc.chen_barnards.station': 'Bore Station 7',
  'npc.chen_barnards.tip.0':
    'Cargaison lourde, ça bouge en transit. Arrime-la bien.',
  'npc.chen_barnards.tip.1':
    'Frais d’amarrage changent selon station. Sol et Alpha du Centaure facturent prix fort.',
  'npc.chen_barnards.tip.2':
    'Certains capitaines surchargent soute. Mauvaise idée quand espace est agité.',

  'npc.cole_sol.name': 'Marcus Cole',
  'npc.cole_sol.role': 'Usurier',
  'npc.cole_sol.station': 'Sol Central',
  'npc.cole_sol.tip.0':
    '{register, select, tu {Les intérêts s’accumulent. Rembourse tôt quand tu le peux.} other {Les intérêts s’accumulent. Remboursez tôt quand vous le pouvez.}}',
  'npc.cole_sol.tip.1':
    '{register, select, tu {Le crédit est un outil. Sers-t’en avec sagesse, pas par désespoir.} other {Le crédit est un outil. Servez-vous-en avec sagesse, pas par désespoir.}}',
  'npc.cole_sol.tip.2':
    'Certains négociants s’endettent pour de plus grosses cargaisons. Risqué, mais efficace.',

  'npc.okonkwo_ross154.name': 'Père Okonkwo',
  'npc.okonkwo_ross154.role': 'Aumônier',
  'npc.okonkwo_ross154.station': 'Centre médical de Ross 154',
  'npc.okonkwo_ross154.tip.0':
    'Les stations de la frontière paient les médicaments plus cher qu’on ne le croit. Compassion et commerce ne s’opposent pas toujours.',
  'npc.okonkwo_ross154.tip.1':
    'Beaucoup de négociants dédaignent les céréales, faute de profit. Mais les mineurs affamés des systèmes extérieurs paieront ce qu’il faudra.',
  'npc.okonkwo_ross154.tip.2':
    '{register, select, tu {S’il te faut transporter des marchandises réglementées, sache que les autorités surveillent moins au-delà des systèmes centraux.} other {S’il vous faut transporter des marchandises réglementées, sachez que les autorités surveillent moins au-delà des systèmes centraux.}}',

  'npc.whisper_sirius.name': 'Whisper',
  'npc.whisper_sirius.role': 'Courtière en informations',
  'npc.whisper_sirius.station': 'Bourse de Sirius',
  'npc.whisper_sirius.tip.0':
    'Procyon achète le minerai au prix fort cette semaine.',
  'npc.whisper_sirius.tip.1':
    '{register, select, tu {Évite Tau de la Baleine. Les contrôles ont augmenté de 300 %.} other {Évitez Tau de la Baleine. Les contrôles ont augmenté de 300 %.}}',
  'npc.whisper_sirius.tip.2':
    'Quelqu’un à Ross 154 cherche de l’électronique. Gros acheteur.',

  'npc.vasquez_epsilon.name': 'Capitaine Vasquez',
  'npc.vasquez_epsilon.role': 'Capitaine de cargo à la retraite',
  'npc.vasquez_epsilon.station': 'Eridani Hub',
  'npc.vasquez_epsilon.tip.0':
    'L’Étoile de Barnard a toujours besoin de minerai. Station minière, tu comprends.',
  'npc.vasquez_epsilon.tip.1':
    'Achète des médicaments à Sol, revends-les à Sirius. Du beau monde, là-bas. Mais gare à la douane : ils y sont réglementés.',
  'npc.vasquez_epsilon.tip.2':
    'La ligne de Procyon rapporte bien, si tu peux te payer le carburant.',

  'npc.kim_tau_ceti.name': 'Dr Sarah Kim',
  'npc.kim_tau_ceti.role': 'Administratrice de la station',
  'npc.kim_tau_ceti.station': 'Station Tau de la Baleine',
  'npc.kim_tau_ceti.tip.0':
    '{register, select, tu {Nos douanes sont strictes. Tiens ton manifeste de cargaison exact.} other {Nos douanes sont strictes. Tenez votre manifeste de cargaison exact.}}',
  'npc.kim_tau_ceti.tip.1':
    'Les prix des médicaments sont stables à Ross 154. Utile pour planifier.',
  'npc.kim_tau_ceti.tip.2':
    '{register, select, tu {Le rendement du carburant compte sur les longs trajets. Améliore ton moteur.} other {Le rendement du carburant compte sur les longs trajets. Améliorez votre moteur.}}',

  'npc.rodriguez_procyon.name': '« Rusty » Rodriguez',
  'npc.rodriguez_procyon.role': 'Mécanicien',
  'npc.rodriguez_procyon.station': 'Dépôt de Procyon',
  'npc.rodriguez_procyon.tip.0':
    'Laisse jamais ta coque passer sous 50 %. Après, ça coûte une fortune à réparer.',
  'npc.rodriguez_procyon.tip.1':
    'L’usure du moteur, c’est pas une légende. Prévois un budget d’entretien.',
  'npc.rodriguez_procyon.tip.2':
    'Le support vital, c’est vital. Zappe jamais ces réparations-là.',

  'npc.osman_luyten.name': 'Zara Osman',
  'npc.osman_luyten.role': 'Négociante',
  'npc.osman_luyten.station': 'Avant-poste de Luyten',
  'npc.osman_luyten.tip.0':
    'Achète pas cher aux stations minières, revends cher dans les systèmes riches.',
  'npc.osman_luyten.tip.1':
    'L’électronique a les meilleures marges, si t’as le capital. Mais c’est pas légal partout.',
  'npc.osman_luyten.tip.2':
    'Surveille les événements économiques. Ils font valser les prix.',

  'npc.kowalski_alpha_centauri.name': 'Chef de station Kowalski',
  'npc.kowalski_alpha_centauri.role': 'Chef de station',
  'npc.kowalski_alpha_centauri.station': 'Station du Centaure',
  'npc.kowalski_alpha_centauri.tip.0':
    'Alpha du Centaure est une plaque tournante. Bon endroit pour acheter et vendre presque tout.',
  'npc.kowalski_alpha_centauri.tip.1':
    'Beaucoup de trafic ici. Les prix sont serrés.',
  'npc.kowalski_alpha_centauri.tip.2':
    '{register, select, tu {Garde ton vaisseau en bon état. On a des normes, ici.} other {Gardez votre vaisseau en bon état. On a des normes, ici.}}',

  'npc.liu_wolf359.name': '« Lucky » Liu',
  'npc.liu_wolf359.role': 'Flambeur',
  'npc.liu_wolf359.station': 'Station Wolf 359',
  'npc.liu_wolf359.tip.0':
    'Faut savoir prendre des risques. Grosse mise, gros gain.',
  'npc.liu_wolf359.tip.1':
    'J’ai entendu parler d’une livraison à gros enjeux. Ça te tente ?',
  'npc.liu_wolf359.tip.2':
    'Joue pas toujours la sécurité. La chance sourit aux audacieux.',

  'npc.tanaka_barnards.name': 'Yuki Tanaka',
  'npc.tanaka_barnards.role': 'Ingénieure',
  'npc.tanaka_barnards.station': 'Bore Station 7',
  'npc.tanaka_barnards.tip.0':
    '{register, select, tu {Ton propulseur est plus efficace quand l’intégrité de la coque est élevée. Un vaisseau endommagé gaspille du carburant à compenser la traînée structurelle.} other {Votre propulseur est plus efficace quand l’intégrité de la coque est élevée. Un vaisseau endommagé gaspille du carburant à compenser la traînée structurelle.}}',
  'npc.tanaka_barnards.tip.1':
    'Le réseau de trous de ver a ses régularités. Certaines routes sont moins fréquentées : moins de pirates, mais aussi moins de secours.',
  'npc.tanaka_barnards.tip.2':
    '{register, select, tu {Les pièces sont bon marché dans les systèmes centraux, où on les fabrique. Plus tu t’éloignes, plus elles coûtent cher.} other {Les pièces sont bon marché dans les systèmes centraux, où on les fabrique. Plus vous vous éloignez, plus elles coûtent cher.}}',

  'npc.yumi_delta_pavonis.name': 'Yumi Tanaka',
  'npc.yumi_delta_pavonis.role': 'Directrice de la colonie',
  'npc.yumi_delta_pavonis.station': 'Colonie de Delta du Paon',
  'npc.yumi_delta_pavonis.tip.0':
    'Le générique est déjà passé. Il n’y a littéralement plus rien à faire ici.',
};

export default FR;
