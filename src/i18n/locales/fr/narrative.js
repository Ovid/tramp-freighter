/** @fileoverview French narrative events, newsfeed, and economic events. */

/** @type {Partial<Record<import('../en/index.js').MessageKey, string>>} */
const FR = {
  'narrative.dockworker.approach':
    'Un manutentionnaire s’approche l’air de rien pendant que vous attendez l’autorisation.',
  'narrative.choice.mindOwnBusiness': '« Occupe-toi de tes affaires. »',
  'narrative.cole.message': 'Un message de Marcus Cole.',

  'narrative.dock_sol_first.0':
    'La station Sol. Le cœur de la civilisation humaine.',
  'narrative.dock_sol_first.1': 'Immense. Rutilante. Hors de prix.',
  'narrative.dock_sol_first.2':
    'Vous vous sentez minuscule, et vos poches semblent bien vides.',
  'narrative.dock_sol_first.choice.work': 'Au travail.',

  'narrative.dock_barnards_first.0':
    'Les pinces d’amarrage s’enclenchent dans une secousse.',
  'narrative.dock_barnards_first.1':
    'La station de Barnard est plus petite que prévu — une ancienne plateforme minière reconvertie.',
  'narrative.dock_barnards_first.2':
    'Une manutentionnaire vous guide d’un geste vers le quai 3. Sa combinaison porte « CHEN » au pochoir délavé.',
  'narrative.dock_barnards_first.choice.wave':
    'Lui rendre son salut et filer au comptoir.',
  'narrative.dock_barnards_first.choice.introduce':
    'S’arrêter pour se présenter.',
  'narrative.dock_barnards_first.choice.ignore':
    'L’ignorer et vérifier le manifeste de cargaison.',

  'narrative.dock_generic_rumor.tip':
    '« Il paraît que les prix {good, select, ore {du minerai} tritium {du tritium} medicine {des médicaments} electronics {de l’électronique} grain {des céréales} other {de la marchandise}} crèvent le plafond dans le système {system}. Je dis ça, je dis rien. »',
  'narrative.dock_generic_rumor.vague':
    '« Ça bouge sur les marchés, là-dehors. Garde l’œil ouvert. »',
  'narrative.dock_generic_rumor.choice.thanks': '« Merci du tuyau. »',

  'narrative.dock_beyond_the_lanes_rumor.0':
    'Une manutentionnaire s’approche l’air de rien pendant que vous attendez l’autorisation.',
  'narrative.dock_beyond_the_lanes_rumor.1':
    '« T’as déjà causé avec les anciens ? Y en a qui jurent qu’il existe des routes qui figurent sur aucune carte. Des coins au-delà du réseau de trous de ver. »',
  'narrative.dock_beyond_the_lanes_rumor.2':
    'Elle hausse les épaules. « Sûrement des histoires de spatiaux. Mais qui sait ? »',
  'narrative.dock_beyond_the_lanes_rumor.choice.where':
    '« Intéressant. Où est-ce que je pourrais en savoir plus ? »',
  'narrative.dock_beyond_the_lanes_rumor.choice.enough':
    '« J’ai assez de soucis sur les routes connues. »',

  'narrative.dock_barnards_engineer_rumor.1':
    '« Dis, tu voles avec un propulseur Tanaka, non ? Il paraît que la fille du concepteur bosse du côté de l’étoile de Barnard. Un truc avec des propulseurs expérimentaux — emmener les vaisseaux plus loin que le réseau de trous de ver n’a jamais été censé aller. »',
  'narrative.dock_barnards_engineer_rumor.2':
    'Il baisse la voix. « Mais elle est difficile sur les gens avec qui elle bosse. »',
  'narrative.dock_barnards_engineer_rumor.choice.visit':
    '« Merci. Ça vaut peut-être le détour. »',

  'narrative.dock_cheap_fuel.0':
    'Un mécano remarque votre jauge de carburant pendant l’amarrage.',
  'narrative.dock_cheap_fuel.1':
    '« À sec, hein ? Je peux te dépanner, hors registre. Moitié prix, pas de questions. »',
  'narrative.dock_cheap_fuel.choice.deal':
    '« Marché conclu. Remplis jusqu’à {fuel} de carburant. »',
  'narrative.dock_cheap_fuel.choice.no':
    '« Non merci, j’aime vivre dangereusement. »',

  'narrative.dock_region_sol_sphere.0':
    'Douane de la Sphère de Sol. Chaque baie a sa file et chaque file son porte-bloc.',
  'narrative.dock_region_sol_sphere.1':
    'Une agente tapote le formulaire. « Permis d’amarrage, déclaration de fret, attestation de coque. Sauf urgence ? »',
  'narrative.dock_region_sol_sphere.choice.forms':
    'Remplir les formulaires et attendre son tour.',
  'narrative.dock_region_sol_sphere.choice.jump':
    'Inventer une urgence et passer devant tout le monde.',
  'narrative.dock_region_centauri_cluster.0':
    'L’Amas du Centaure vit au rythme des récoltes. Une longue table, chargée de pain frais et de tubercules, occupe le parvis du quai.',
  'narrative.dock_region_centauri_cluster.1':
    'Un fermier vous fait signe. « Assieds-toi. Mange. Ici, personne ne commerce le ventre vide. »',
  'narrative.dock_region_centauri_cluster.choice.share':
    'S’asseoir et partager le repas.',
  'narrative.dock_region_centauri_cluster.choice.decline':
    'Remercier et passer aux affaires.',
  'narrative.dock_region_sirius_compact.0':
    'L’argent du Pacte de Sirius transforme chaque quai en fête. Ce soir, c’est un gala, une coupe dans chaque main.',
  'narrative.dock_region_sirius_compact.1':
    'Un maître d’hôtel vous tend une coupe. « Le Pacte porte un toast à tous ses visiteurs. Joignez-vous à nous. »',
  'narrative.dock_region_sirius_compact.choice.toast':
    'Lever sa coupe, sincèrement.',
  'narrative.dock_region_sirius_compact.choice.slip':
    'Empocher l’argenterie en partant.',
  'narrative.dock_region_eridani_federation.0':
    'Des piquets syndicaux entourent la grille du chantier. Ils ne la bloquent pas vraiment, ils se tiennent juste très près.',
  'narrative.dock_region_eridani_federation.1':
    'Une femme en casque désigne votre coque. « Les chantiers de la Fédération sont en grève. Respecte le piquet, capitaine. »',
  'narrative.dock_region_eridani_federation.choice.respect':
    'Respecter le piquet et attendre.',
  'narrative.dock_region_eridani_federation.choice.cross':
    'Franchir le piquet et s’occuper de sa cargaison.',
  'narrative.dock_region_outer_reach.0':
    'Dans les Confins, personne ne demande ce que vous transportez. Un homme est adossé à une caisse près de votre sas, les mains bien en vue. D’après le marquage, elle appartient à la clinique de la station.',
  'narrative.dock_region_outer_reach.1':
    '« Cette caisse, tu ne l’as jamais vue », dit-il, et il attend que vous passiez votre chemin.',
  'narrative.dock_region_outer_reach.choice.lookAway':
    'Passer son chemin sans rien dire.',
  'narrative.dock_region_outer_reach.choice.tellClinic':
    'Dire à la clinique où se trouve sa caisse.',

  'narrative.jump_salvage.0':
    'Vos capteurs bipent. Champ de débris droit devant.',
  'narrative.jump_salvage.1':
    'On dirait un conteneur de fret. Intact, peut-être.',
  'narrative.jump_salvage.choice.investigate': 'Examiner l’épave.',
  'narrative.jump_salvage.choice.keepMoving': 'Passer son chemin.',

  'narrative.jump_salvage_result.0':
    'Vous forcez le scellé. À l’intérieur : une caisse de pièces détachées.',
  'narrative.jump_salvage_result.1': 'Droit de récupération. Qui trouve garde.',
  'narrative.jump_salvage_result.choice.load': 'Tout charger.',

  'narrative.jump_quiet_moment.0':
    'Le transit par le trou de ver se passe en douceur. Étrangement en douceur.',
  'narrative.jump_quiet_moment.1':
    'Un instant, les étoiles au-dehors semblent presque paisibles.',
  'narrative.jump_quiet_moment.2':
    'Vous vous demandez combien d’autres capitaines de cargo sont là-dehors en ce moment, seuls avec leurs pensées.',
  'narrative.jump_quiet_moment.choice.enjoy': 'Savourer le silence.',
  'narrative.jump_quiet_moment.choice.work': 'Retour au travail.',

  'narrative.jump_strange_signal.0':
    'Votre antenne capte un signal. Ancien. En boucle.',
  'narrative.jump_strange_signal.1':
    'On dirait une balise de détresse, mais son chiffrement date de plusieurs siècles.',
  'narrative.jump_strange_signal.2':
    'Ce qui l’a émis a disparu depuis longtemps.',
  'narrative.jump_strange_signal.choice.log':
    'Noter les coordonnées et repartir.',
  'narrative.jump_strange_signal.choice.ignore':
    'L’ignorer. Pas votre problème.',

  'narrative.time_debt_warning.1':
    '« Vous me devez toujours de l’argent{captainForm, select, masculine {, monsieur} feminine {, madame} other {}}. Les intérêts s’ajoutent chaque mois, et je garde ma part de vos gains jusqu’à ce que la dette disparaisse. »',
  'narrative.time_debt_warning.choice.delete': 'Supprimer le message.',

  'narrative.cole_first_payment_hint.1':
    '« Bien. Vous apprenez{captainForm, select, masculine {, monsieur} feminine {, madame} other {}}. » Un silence. « Mais me rembourser n’est que le premier pas — les capitaines qui sortent vraiment de cette vie ? Ils ont rencontré les bonnes personnes en chemin. »',
  'narrative.cole_first_payment_hint.choice.keepInMind':
    '« Je m’en souviendrai. »',

  'narrative.cole_favor_offer.0': 'Un message de Marcus Cole vous attend.',
  'narrative.cole_favor_offer.choice.take': 'Accepter le travail.',

  'narrative.time_news_broadcast.0':
    'Le fil d’infos grésille, puis se noie dans la friture.',

  'narrative.cond_low_fuel.0':
    'Le voyant de carburant clignote avec insistance.',
  'narrative.cond_low_fuel.1': 'Vous tapotez dessus. Il clignote toujours.',
  'narrative.cond_low_fuel.2': 'Vous volez sur la réserve.',
  'narrative.cond_low_fuel.choice.topOff': 'Il est temps de refaire le plein.',

  'narrative.cond_hull_damage.0': 'Un grondement sourd résonne dans la coque.',
  'narrative.cond_hull_damage.1':
    'La rustine de la dernière fois tient, mais tout juste.',
  'narrative.cond_hull_damage.2':
    'Encore un bon choc et vous respirerez du vide.',
  'narrative.cond_hull_damage.choice.repair':
    'Note pour plus tard : trouver un dock de réparation.',

  'narrative.cond_debt_free.0': 'Vous fixez le bilan. Vous le relisez.',
  'narrative.cond_debt_free.1': 'Zéro. Vous ne devez plus rien.',
  'narrative.cond_debt_free.2':
    'Le poids s’envole. Pour la première fois depuis l’achat de ce vaisseau, vous pouvez respirer.',
  'narrative.cond_debt_free.3':
    'Il est peut-être temps de voir ce que les stations plus loin ont à offrir.',
  'narrative.cond_debt_free.choice.free': 'Je suis libre.',

  'narrative.passenger_complaint_comfort.0':
    'La personne qui voyage à votre bord se plaint de l’exiguïté des quartiers.',
  'narrative.passenger_complaint_comfort.1':
    'Visiblement, le confort laisse à désirer.',
  'narrative.passenger_complaint_comfort.choice.apologize':
    'S’excuser et offrir des rafraîchissements.',
  'narrative.passenger_complaint_comfort.choice.freighter':
    'C’est un cargo, pas un paquebot de croisière.',
  'narrative.passenger_complaint_comfort.choice.ignore': 'Ignorer la plainte.',

  'narrative.passenger_wealthy_tip.0':
    'Votre service impressionne votre riche passagère.',
  'narrative.passenger_wealthy_tip.1':
    'Un généreux pourboire vous est proposé.',
  'narrative.passenger_wealthy_tip.choice.accept': 'Accepter avec grâce.',
  'narrative.passenger_wealthy_tip.choice.decline': 'Refuser poliment.',

  'narrative.passenger_family_children.0': 'Les enfants commencent à s’agiter.',
  'narrative.passenger_family_children.1': 'Les parents ont l’air gênés.',
  'narrative.passenger_family_children.choice.cockpit':
    'Leur montrer le cockpit.',
  'narrative.passenger_family_children.choice.snacks':
    'Leur donner quelques en-cas.',
  'narrative.passenger_family_children.choice.ignore': 'Ne rien faire.',

  'narrative.dock_barnards_pre_tanaka.0':
    'Vous vous renseignez sur une ingénieure qui modifie les propulseurs.',
  'narrative.dock_barnards_pre_tanaka.1':
    'Une technicienne du dock vous jauge. « Tanaka ? Ouais, elle est là. Mais elle cause pas aux pilotes débutants. »',
  'narrative.dock_barnards_pre_tanaka.2':
    '« Elle veut des pilotes qui ont vu du pays — assez de ports pour prouver qu’ils font pas juste la navette sur une seule ligne. »',
  'narrative.dock_barnards_pre_tanaka.choice.howMany':
    '« On parle de combien de ports ? »',
  'narrative.dock_barnards_pre_tanaka.choice.back': '« Je reviendrai. »',

  'narrative.dock_barnards_pre_tanaka_followup.0':
    '« Plus que t’en as. » La technicienne compte sur ses doigts.',
  'narrative.dock_barnards_pre_tanaka_followup.1':
    '« Visite d’autres systèmes. Apprends à connaître le réseau. Elle le remarquera quand t’auras fait tes preuves. »',
  'narrative.dock_barnards_pre_tanaka_followup.choice.explore':
    '« Compris. Je vais d’abord explorer. »',

  'narrative.tanaka_intro.0':
    'Une femme en combinaison d’ingénieur regarde votre vaisseau s’amarrer. Elle s’approche quand vous sortez du sas.',
  'narrative.tanaka_intro.1':
    '« Un propulseur Tanaka. Mark III, si je ne m’abuse{captainForm, select, masculine {, monsieur} feminine {, madame} other {}}. »',
  'narrative.tanaka_intro.2':
    'Elle fait le tour de votre vaisseau en passant la main sur la coque.',
  'narrative.tanaka_intro.3':
    '« Je suis Yuki Tanaka. C’est moi qui ai conçu ce propulseur. Enfin, mon père. Moi, je l’ai amélioré. »',
  'narrative.tanaka_intro.choice.goodDrive':
    '« C’est un bon propulseur. Fiable. »',
  'narrative.tanaka_intro.choice.theTanaka':
    '« Vous êtes LA Tanaka ? J’ai entendu parler de vous. »',
  'narrative.tanaka_intro.choice.whatWant': '« Que voulez-vous ? »',

  'news.open': 'Le fil d’infos grésille et s’anime.',
  'news.close': 'Le signal se dissout dans la friture.',
  'news.listen': 'Continuer d’écouter.',
  'news.off': 'Éteindre.',
  'news.snippet.tradeDisputes':
    '« … les différends commerciaux se poursuivent entre colonies intérieures et extérieures. Les cours des marchandises restent volatils… »',
  'news.snippet.solAssembly':
    '« … l’Assemblée de Sol a voté, pour la quatrième fois cette année, le report du vote sur la tenue d’un vote… »',
  'news.snippet.altairChoir':
    '« … la chorale de l’habitat d’Altaïr a remporté le premier prix du Festival interstellaire des arts, même si le jury reconnaît que le délai de transmission a rendu l’épreuve en direct « intéressante »… »',
  'news.snippet.rossPark':
    '« … le premier parc public de Ross 154 a ouvert en grande pompe. Il compte un arbre. L’arbre a déjà son fan-club… »',
  'news.snippet.calendars':
    '« … rappelons que le calendrier standard des colonies extérieures et celui de Sol ont toujours trois jours d’écart, et que chaque comité affirme que l’autre se trompe… »',
  'news.snippet.handball':
    '« … côté sport, les Comètes de Tau de la Baleine ont encore perdu au handball en apesanteur, ce qui porte leur série de défaites à quarante et un matchs. Leurs supporters les décrivent comme « réguliers »… »',
  'news.snippet.lowGravity':
    '« … les enfants élevés dans les habitats à faible gravité sont désormais officiellement plus grands que leurs grands-parents. Les tailleurs des colonies extérieures seraient ravis… »',
  'news.snippet.lalandeFounding':
    '« … la colonie de Lalande 21185 fête le cinquantième anniversaire de sa fondation. Les habitants marquent l’occasion à la manière traditionnelle : en se plaignant des recycleurs d’air… »',
  'news.snippet.keychain':
    '« … des archéologues ont mis au jour sur Terre ce qui pourrait être le plus ancien souvenir de vol spatial : un porte-clés en plastique en forme de fusée… »',
  'news.snippet.cat':
    '« … un chat d’habitat de Wolf 359 a été élu maire adjoint honoraire. Son premier acte officiel : faire tomber de la table le marteau de cérémonie… »',
  'news.snippet.weather':
    '« … la météo de l’anneau d’habitat de Ross 128 sera chaude et légèrement humide, comme chaque jour, puisque c’est un comité qui la décide… »',
  'news.snippet.dialect':
    '« … des linguistes signalent l’apparition d’un nouveau dialecte chez les équipages au long cours. Il se compose surtout de sigles et de soupirs… »',
  'news.snippet.philharmonic':
    '« … l’Orchestre philharmonique de Procyon reprend sa saison maintenant que les joints de pression de la salle de concert ont été remplacés. Le public est prié de ne plus apporter son propre casque… »',
  'news.snippet.safetyManual':
    '« … selon un sondage, neuf spatiaux sur dix n’ont jamais lu un manuel de sécurité en entier. Le dixième l’a écrit… »',
  'news.snippet.nearby':
    '« … le Bureau des normes de Sol a publié un document de quatre cents pages définissant le mot « proche »… »',
  'news.snippet.oldestResident':
    '« … la doyenne de l’étoile de Kapteyn a fêté aujourd’hui ses cent douze ans. Elle attribue sa longévité au fait de n’avoir jamais fait confiance à un sas… »',
  'news.snippet.firstChild':
    '« … les historiens célèbrent l’anniversaire de la première enfant née hors de Sol. Elle est aujourd’hui grand-mère et aimerait qu’on arrête de lui en parler… »',
  'news.snippet.hullBreach':
    '« … le feuilleton « Brèche dans la coque » entame sa quatre-vingt-dixième saison. Les critiques notent que le vaisseau fictif a désormais été reconstruit plus souvent que n’importe quel vaisseau réel de l’histoire… »',
  'news.snippet.comet':
    '« … le club d’astronomie amateur de 70 d’Ophiuchus a annoncé une nouvelle comète. Après examen, il s’agissait d’une tache sur le télescope. Le club maintient son annonce… »',
  'news.snippet.postal':
    '« … rappel du Service postal des systèmes intérieurs : les colis adressés simplement « aux colonies » seront retournés à l’expéditeur… »',
  'news.snippet.danceFestival':
    '« … Groombridge 1618 annonce une affluence record à son festival de danse en apesanteur, et un nombre record d’entorses sur le chemin du retour… »',
  'news.snippet.coffee':
    '« … selon des chercheurs en médecine, les spatiaux qui boivent du café recyclé vivent aussi longtemps que les autres. Ça paraît juste plus long… »',
  'news.snippet.oldestFreighter':
    '« … le plus vieux cargo encore en service de l’espace humain fête ses cent vingt ans. Son propriétaire affirme que le secret, c’est « de la patience, des rustines et du déni »… »',
  'news.snippet.robot':
    '« … des élèves d’une école de station ont construit un robot fonctionnel avec des chutes de matériel. Il a déjà déposé une plainte au sujet des chutes… »',
  'news.snippet.plugs':
    '« … après des années de pourparlers, colonies intérieures et extérieures se sont accordées sur une norme unique pour la forme des prises électriques. Les deux camps crient victoire… »',
  'news.snippet.longestShift':
    '« … un ingénieur d’habitat de Sirius a établi un nouveau record de la plus longue garde ininterrompue : soixante-douze heures. Ses supérieurs cherchent à savoir comment, et aussi pourquoi… »',
  'news.snippet.vacuumOde':
    '« … dans les colonies extérieures, les poètes rivalisent pour écrire l’ode définitive au vide. Les premières contributions ont été jugées « creuses »… »',
  'news.snippet.spaceSmell':
    '« … une nouvelle étude confirme que l’espace sent légèrement le steak brûlé et le métal chaud. Plusieurs restaurants de station en font déjà un argument publicitaire… »',
  'news.snippet.chess':
    '« … la finale d’échecs d’Epsilon de l’Éridan s’est soldée par une nulle après que les deux finalistes se sont endormis devant l’échiquier. Les arbitres les ont déclarés co-champions et renvoyés chez eux… »',
  'news.snippet.signOff':
    '« … et pour finir : où que vous soyez ce soir, quelqu’un, quelque part, lève les yeux vers votre étoile en se demandant à quoi elle ressemble… »',

  'event.mining_strike.name': 'Grève minière',
  'event.mining_strike.description':
    'Les mineurs sont en grève — minerai et tritium se font rares',
  'event.medical_emergency.name': 'Urgence médicale',
  'event.medical_emergency.description':
    'Une épidémie exige des médicaments en urgence',
  'event.festival.name': 'Festival culturel',
  'event.festival.description':
    'Les festivités font grimper la demande en électronique et en céréales',
};
export default FR;
