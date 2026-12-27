/**
 * @fileoverview French dialogue for Rusty, Wei Chen, and Whisper, and the
 * storage lines every storage NPC shares. Rusty and Wei Chen say tu; Whisper
 * says vous, but tu to family.
 */

/** @type {Partial<Record<import('../en/index.js').MessageKey, string>>} */
const FR = {
  'dialogue.storage.storeAsk': 'Un peu de place pour ma cargaison ?',
  'dialogue.storage.retrieveAsk': 'Je viens récupérer ma cargaison entreposée.',
  'dialogue.storage.retrieveConfirm': 'Je vais choisir ce que je reprends.',

  'dialogue.rodriguez_procyon.request_storage':
    'Du stockage ? Bien sûr, j’ai de la place au fond de l’atelier, et ça ferme à clé. Jusqu’à {limit, number} unités, à l’abri des intempéries et des curieux. Vois ça comme un service entre pros : nous autres mécanos, on se serre les coudes, même avec ceux qui sont de l’autre côté de la clé à molette.',
  'dialogue.rodriguez_procyon.request_storage.confirm':
    'Ça m’aiderait énormément.',
  'dialogue.rodriguez_procyon.request_storage.decline':
    'Merci pour la proposition, Rusty.',
  'dialogue.rodriguez_procyon.retrieve_cargo':
    'Récupérer ta cargaison ? Pas de souci, {captainNamed, select, yes {{captainName}} other {capitaine}}. *file vers l’arrière-boutique* Tes affaires sont au chaud, intactes. Je te recharge tout ça à bord. Si ta soute commence à être juste, dis-le-moi : on trouvera un arrangement.',
  'dialogue.rodriguez_procyon.retrieve_cargo.decline':
    'Je vais d’abord faire de la place.',
  'dialogue.rodriguez_procyon.greeting.family':
    'Tiens, tiens{captainNamed, select, yes {, {captainName}} other {}} ! Regarde qui revoilà. Ta belle te traite bien, j’espère ? C’est un sacré bon vaisseau, je le vois à la façon dont tu en prends soin. Qu’est-ce que le vieux Rusty peut faire pour toi aujourd’hui ?',
  'dialogue.rodriguez_procyon.greeting.trusted':
    'Content de te revoir, {captainNamed, select, yes {{captainName}} other {capitaine}}. Ta belle a meilleure mine à chaque passage. Tu apprends à la traiter comme il faut. Qu’est-ce qui t’amène à l’atelier ?',
  'dialogue.rodriguez_procyon.greeting.friendly':
    'Salut ! Ta belle se tient sage, j’espère ? Je vois toujours tout de suite quand on a affaire à quelqu’un qui connaît son métier. Je peux t’aider ?',
  'dialogue.rodriguez_procyon.greeting.warm':
    'Encore toi, hein ? Ton vaisseau a l’air correct. Mieux que certains tas de rouille qui arrivent ici en boitant. Il te faut quoi ?',
  'dialogue.rodriguez_procyon.greeting.neutral':
    'Encore un vaisseau, {captainForm, select, masculine {encore un capitaine} feminine {encore une capitaine} other {encore un équipage}}. Laisse-moi deviner : un truc est cassé et il te le faut réparé pour hier. C’est quoi, le problème ?',
  'dialogue.rodriguez_procyon.greeting.loanDueToday':
    '\n\n*À propos de ce prêt, capitaine… {amount, number} crédits, à rembourser aujourd’hui. Ta belle a besoin que tu sois fiable.*',
  'dialogue.rodriguez_procyon.greeting.loanDueSoon':
    '\n\n*N’oublie pas : tu me dois {amount, number} crédits, à rendre d’ici {days, plural, one {# jour} other {# jours}}. Ta belle compte sur toi.*',
  'dialogue.rodriguez_procyon.greeting.loanOwed':
    '\n\n*Au fait, tu me dois toujours {amount, number} crédits. Il te reste {days, plural, one {# jour} other {# jours}} pour payer.*',
  'dialogue.rodriguez_procyon.greeting.shipTalk':
    'Parle-moi de l’entretien des vaisseaux.',
  'dialogue.rodriguez_procyon.greeting.askTip':
    'Un conseil d’entretien pour moi ?',
  'dialogue.rodriguez_procyon.greeting.requestLoan':
    'J’ai besoin d’un prêt d’urgence.',
  'dialogue.rodriguez_procyon.greeting.repayLoan':
    'Je veux rembourser mon prêt.',
  'dialogue.rodriguez_procyon.greeting.leave':
    'Rien pour l’instant. Merci, Rusty.',
  'dialogue.rodriguez_procyon.ship_talk':
    'Les vaisseaux, c’est vivant, tu sais. Pas au sens propre, mais… ils ont du caractère. Des manies. Des humeurs. Traite-les bien, et ils te ramènent à bon port. Néglige-les, et ils te lâchent en plein vide au pire moment. Ton vaisseau te parle : faut juste apprendre à l’écouter.',
  'dialogue.rodriguez_procyon.ship_talk.takeCare':
    'J’essaie de bien prendre soin de mon vaisseau.',
  'dialogue.rodriguez_procyon.ship_talk.maintenance':
    'L’entretien régulier, c’est important.',
  'dialogue.rodriguez_procyon.ship_talk.justMachine':
    'Pour moi, ce n’est qu’une machine.',
  'dialogue.rodriguez_procyon.ship_talk.interesting':
    'Point de vue intéressant.',
  'dialogue.rodriguez_procyon.ship_care':
    'Voilà ce que j’aime entendre ! Quelqu’un qui respecte son vaisseau. Ta belle s’en souviendra quand ça se gâtera là-dehors. J’ai vu des vaisseaux aller au-delà de leurs limites pour ceux qui les traitaient bien. C’est pas juste de l’entretien : c’est un partenariat.',
  'dialogue.rodriguez_procyon.ship_care.team':
    'Mon vaisseau et moi, on fait équipe.',
  'dialogue.rodriguez_procyon.ship_care.deserves':
    'Ma belle mérite ce que je peux lui offrir de mieux.',
  'dialogue.rodriguez_procyon.maintenance_matters':
    'Exactement ! L’entretien, c’est pas seulement éviter les pannes, même si ça compte aussi. C’est comprendre les rythmes de ton vaisseau. Quand le moteur change de bruit, quand la coque fléchit sous la contrainte, quand le support vital change de cycle. C’est le savoir qui te garde en vie là-dehors.',
  'dialogue.rodriguez_procyon.maintenance_matters.whatToWatch':
    'Je dois surveiller quoi, au juste ?',
  'dialogue.rodriguez_procyon.maintenance_matters.thanks':
    'Bon conseil. Merci.',
  'dialogue.rodriguez_procyon.what_to_watch':
    'Trois chiffres. Apprends-les par cœur. Coque sous {hull, number} % : ta belle peut se fissurer en plein saut, et ta cargaison part dans le vide. Moteur sous {engine, number} % : elle peut te lâcher entre deux systèmes. Support vital sous {lifeSupport, number} % : elle commence à s’étouffer. Garde-la au-dessus des trois et elle ne te laissera jamais tomber.',
  'dialogue.rodriguez_procyon.what_to_watch.gauges':
    'Je garderai un œil sur ses jauges.',
  'dialogue.rodriguez_procyon.just_machine':
    'Qu’une machine ? *secoue la tête* C’est là que tu te trompes, {captainNamed, select, yes {{captainName}} other {capitaine}}. Une machine, ça ne se découvre pas des manies qui te sauvent la vie. Une machine, ça ne dépasse pas ses specs quand t’en as le plus besoin. Ta belle, c’est plus que du métal et des circuits : c’est ta bouée de sauvetage. Commence à la traiter comme telle.',
  'dialogue.rodriguez_procyon.just_machine.maybeRight':
    'T’as peut-être raison.',
  'dialogue.rodriguez_procyon.just_machine.thinkAboutIt':
    'Je vais réfléchir à ce que tu as dit.',
  'dialogue.rodriguez_procyon.just_machine.stillMachine':
    'Pour moi, ça reste une machine.',
  'dialogue.rodriguez_procyon.ask_tip':
    'Bien sûr, {captainNamed, select, yes {{captainName}} other {capitaine}}. Vingt ans que je bosse sur des vaisseaux : j’ai appris deux-trois trucs pour les garder en forme. Voilà de quoi t’éviter des ennuis plus tard…',
  'dialogue.rodriguez_procyon.ask_tip.saveTrouble':
    'Ça pourrait m’éviter bien des ennuis.',
  'dialogue.rodriguez_procyon.ask_tip.thanks':
    'Merci pour le conseil d’entretien.',
  'dialogue.rodriguez_procyon.request_loan':
    'Un prêt d’urgence, hein ? {amount, number} crédits… *s’essuie les mains sur sa combinaison* Écoute, je sais ce que c’est quand ton vaisseau a besoin de travaux et que ton portefeuille est vide. Je peux t’avancer les crédits, mais je veux les revoir d’ici {days, plural, one {# jour} other {# jours}}. Ça te va ?',
  'dialogue.rodriguez_procyon.request_loan.accept':
    'J’accepte ces conditions. Merci.',
  'dialogue.rodriguez_procyon.request_loan.think':
    'Laisse-moi d’abord y réfléchir.',
  'dialogue.rodriguez_procyon.repay_loan':
    'Un remboursement ? *s’essuie les mains sur sa combinaison* Ça fait plaisir de voir que tu tiens parole, {captainNamed, select, yes {{captainName}} other {capitaine}}. {amount, number} crédits, c’est ça ? Ta belle sera fière : {captainForm, select, masculine {elle aime pouvoir compter sur son capitaine} feminine {elle aime pouvoir compter sur sa capitaine} other {elle aime pouvoir compter sur toi}}.',
  'dialogue.rodriguez_procyon.repay_loan.pay':
    'Voilà les crédits. Merci pour le coup de main.',
  'dialogue.rodriguez_procyon.repay_loan.moreTime':
    'Il me faut encore un peu de temps pour réunir les crédits.',
  'dialogue.rodriguez_procyon.region_talk':
    'La Sphère de Sol, {captainForm, select, masculine {gamin} feminine {gamine} other {capitaine}}. Des systèmes centraux bondés, des règlements plus épais qu’un blindage de coque. Le bon côté, c’est les grands labos : les médicaments sont pas chers, alors remplis ta trousse. Le mauvais côté, les céréales coûtent une fortune. Trop de monde, pas une ferme en vue. Un vaisseau qui arrive ici chargé de céréales repart bien plus léger, et bien plus riche.',

  'dialogue.chen_barnards.greeting.friendly':
    'Hé, salut{captainNamed, select, yes {, {captainName}} other {{captainForm, select, masculine {, l’ami} feminine {, l’amie} other {}}}} ! Contente de te revoir. Vaisseau te traite bien ?',
  'dialogue.chen_barnards.greeting.warm':
    'Oh, c’est toi. Affaires, ça va ? Vaisseau tient le coup ?',
  'dialogue.chen_barnards.greeting.neutral':
    '{captainForm, select, masculine {Encore un marchand} feminine {Encore une marchande} other {Nouvel arrivage}}. Frais d’amarrage réglés ? Bien. Besoin de quoi ?',
  'dialogue.chen_barnards.greeting.cold':
    'Encore toi. Fais vite. Boulot qui attend.',
  'dialogue.chen_barnards.greeting.hostile':
    'Veux pas d’histoires. Dis ce que tu veux et circule.',
  'dialogue.chen_barnards.greeting.smallTalk':
    'Je fais juste la conversation. Le boulot, ça va ?',
  'dialogue.chen_barnards.greeting.askTip': 'Un conseil de docker pour moi ?',
  'dialogue.chen_barnards.greeting.aboutYou': 'Parle-moi de toi.',
  'dialogue.chen_barnards.greeting.badDeals':
    'Je connais les risques des mauvaises affaires.',
  'dialogue.chen_barnards.greeting.authorities':
    'Un conseil pour éviter les ennuis avec les autorités ?',
  'dialogue.chen_barnards.greeting.helpPeople':
    'J’essaie d’aider les gens quand je peux.',
  'dialogue.chen_barnards.greeting.boreStation':
    '« C’est quoi, l’histoire de Bore Station 7 ? »',
  'dialogue.chen_barnards.greeting.tanakaGossip':
    '« Tu sais quelque chose sur Tanaka ? »',
  'dialogue.chen_barnards.greeting.tanakaProgress':
    '« Comment va Tanaka, ces temps-ci ? »',
  'dialogue.chen_barnards.greeting.leave':
    'Rien pour l’instant. Prends soin de toi.',
  'dialogue.chen_barnards.afterStory.advice': 'Un conseil pour moi ?',
  'dialogue.chen_barnards.afterStory.thanks': 'Merci de m’avoir raconté ça.',
  'dialogue.chen_barnards.small_talk':
    'Boulot, c’est boulot. Quais tournent pas tout seuls. Vaisseaux arrivent, vaisseaux repartent. Certains capitaines savent ce qu’ils font, d’autres… bon, on apprend à faire la différence.',
  'dialogue.chen_barnards.small_talk.boring': 'Ça a l’air ennuyeux.',
  'dialogue.chen_barnards.small_talk.honest':
    'Un travail honnête, c’est du bon travail.',
  'dialogue.chen_barnards.small_talk.getBack': 'Je vais te laisser travailler.',
  'dialogue.chen_barnards.boring_response':
    'Ennuyeux ? Pour toi, peut-être. Mais chaque vaisseau qui s’amarre sans casse, chaque cargaison qui arrive à bon port… ça compte. Pas besoin d’être excitant pour être important.',
  'dialogue.chen_barnards.boring_response.sorry':
    'Tu as raison. Je ne voulais pas te manquer de respect.',
  'dialogue.chen_barnards.boring_response.ifYouSay': 'Si tu le dis.',
  'dialogue.chen_barnards.honest_work':
    'Exactement. Croyais que l’excitation, c’était tout. Aventure, risque, gros coups… appris le contraire. Travail stable, paie stable, sol stable sous les pieds. Ça vaut quelque chose.',
  'dialogue.chen_barnards.honest_work.story':
    'On dirait qu’il y a une histoire là-dessous.',
  'dialogue.chen_barnards.honest_work.wise':
    'Sages paroles. Merci pour la discussion.',
  'dialogue.chen_barnards.honest_work_story':
    'Wei Chen vous dévisage longuement. « Peut-être bien. Redemande-moi quand je te connaîtrai mieux. »',
  'dialogue.chen_barnards.honest_work_story.holdYou':
    'D’accord. Je te prends au mot.',
  'dialogue.chen_barnards.backstory.trusted':
    'Puisque tu demandes… avais mon propre vaisseau. Le « Lucky Strike ». Me croyais maligne, à prendre des risques que d’autres prenaient pas. Une mauvaise affaire avec les mauvaises personnes, et… bon, maintenant je bosse aux quais. Vaisseau perdu, équipage dispersé. Mais je suis toujours là.',
  'dialogue.chen_barnards.backstory.other':
    'Avais mon propre vaisseau, avant. Mauvaise affaire, mauvaises personnes. Tout perdu. Mais c’est de l’histoire ancienne. Quais me traitent bien.',
  'dialogue.chen_barnards.backstory.sorry':
    '{captainForm, select, masculine {Je suis désolé que} feminine {Je suis désolée que} other {Je regrette que}} ça te soit arrivé.',
  'dialogue.chen_barnards.backstory.whatDeal':
    'Quel genre de mauvaise affaire ?',
  'dialogue.chen_barnards.backstory.mistakes':
    'Tout le monde fait des erreurs.',
  'dialogue.chen_barnards.backstory_2':
    'Merci. Bref, leçon apprise. Aujourd’hui, j’aide d’autres capitaines à éviter les mêmes erreurs. Vois passer plein de jeunes têtes brûlées qui croient tout savoir. Essaie de leur donner de bons conseils, quand ils écoutent.',
  'dialogue.chen_barnards.bad_deal':
    'Cette affaire ? Une livraison pour un courtier qui jurait que les papiers étaient en règle. Ils l’étaient pas. Douanes ont saisi le vaisseau, et le courtier a disparu avec tout ce que j’avais misé. Bref, leçon apprise. Aujourd’hui, j’aide d’autres capitaines à éviter les mêmes erreurs.',
  'dialogue.chen_barnards.wei_advice':
    'Deux choses. Sache à qui tu as affaire avant de toper : renseigne-toi, vérifie son passé. Et mise jamais tout sur une seule course. Garde assez de réserve pour qu’une mauvaise affaire te pique au lieu de te couler. Aurais aimé qu’on me le dise.',
  'dialogue.chen_barnards.wei_advice.remember': 'Je m’en souviendrai.',
  'dialogue.chen_barnards.ask_tip':
    'Un conseil de docker ? Bien sûr. Des années que je bosse sur ces quais : appris deux-trois choses pour garder cargaisons et vaisseaux en sécurité. Voilà qui pourrait t’aider là-dehors…',
  'dialogue.chen_barnards.ask_tip.helpful': 'Ça m’aide vraiment. Merci !',
  'dialogue.chen_barnards.ask_tip.appreciate': 'Bon à savoir. Merci bien.',
  'dialogue.chen_barnards.bad_deal_sympathy':
    'Ouais… je le vois dans tes yeux. T’as fait des choix difficiles, hein ? Le secteur offre pas toujours des options propres. Parfois on fait ce qu’il faut pour survivre. Je comprends.',
  'dialogue.chen_barnards.bad_deal_sympathy.noGoodChoices':
    'Exactement. Parfois, il n’y a pas de bon choix.',
  'dialogue.chen_barnards.bad_deal_sympathy.doBetter':
    'J’essaie de faire mieux quand je peux.',
  'dialogue.chen_barnards.bad_deal_sympathy.survival': 'La survie avant tout.',
  'dialogue.chen_barnards.authority_advice':
    'Les autorités te cherchent des noises ? Écoute, j’ai vu plein de capitaines se mettre la loi à dos. Meilleur conseil ? Fais profil bas, paie tes amendes, et leur donne pas d’autres raisons de te remarquer. Le temps efface la plupart des rancunes, si tu le laisses faire.',
  'dialogue.chen_barnards.authority_advice.goodAdvice':
    'Bon conseil. Merci de l’avertissement.',
  'dialogue.chen_barnards.authority_advice.hardToStayClean':
    'Parfois, elles ne facilitent pas la tâche à qui veut rester dans les clous.',
  'dialogue.chen_barnards.good_karma_response':
    'Ça fait plaisir à entendre. Secteur a besoin de plus de gens comme ça. Trop de capitaines pensent qu’à eux. Quand t’aides les autres, ça se sait. Ça change la façon dont les gens te voient.',
  'dialogue.chen_barnards.good_karma_response.lookOut':
    'On doit tous veiller les uns sur les autres.',
  'dialogue.chen_barnards.good_karma_response.rightThing':
    'Ça me semble juste.',
  'dialogue.chen_barnards.station_gossip.ready':
    '« Ingénieure qui bosse dans la baie du fond. Tanaka. Reste dans son coin, surtout. Fait un truc avec les systèmes de propulsion, ça me dépasse complètement. » Elle jette un œil vers la section technique. « T’as assez bourlingué, elle pourrait bien te parler. Vaut le coup de passer la voir à ta prochaine escale. »',
  'dialogue.chen_barnards.station_gossip.notYet':
    '« Ingénieure qui bosse dans la baie du fond. Tanaka. Reste dans son coin, surtout. Fait un truc avec les systèmes de propulsion, ça me dépasse complètement. » Elle hausse les épaules. « Parle pas à n’importe qui, par contre. Veut voir que t’as vraiment roulé ta bosse sur le réseau avant de t’accorder une minute. Peux pas lui en vouloir. »',
  'dialogue.chen_barnards.station_gossip.keepInMind':
    '« Je garde ça en tête. »',
  'dialogue.chen_barnards.station_gossip.driveSystems':
    '« Quel genre de systèmes de propulsion ? »',
  'dialogue.chen_barnards.drive_systems':
    '« Saurais pas te dire. » Wei Chen hausse les épaules. « L’ai entendue marmonner sur l’autonomie, une fois. Emmener un vaisseau plus loin qu’il a le droit d’aller. Demande-lui toi-même, si elle veut bien te parler. »',
  'dialogue.chen_barnards.drive_systems.maybe': '« Peut-être bien que oui. »',
  'dialogue.chen_barnards.tanaka_gossip':
    '« Elle manque toujours de fournitures pour ses recherches. Électronique, médicaments, ce genre de choses. Apporte-lui {quantity, number} unités de l’un ou de l’autre et elle le remarquera. » Wei Chen baisse la voix. « Pas le genre à demander de l’aide, mais elle la refusera pas. »',
  'dialogue.chen_barnards.tanaka_gossip.thanks': '« Bon à savoir. Merci. »',
  'dialogue.chen_barnards.tanaka_gossip.canManage':
    '« 5 unités ? Je peux gérer ça. »',
  'dialogue.chen_barnards.tanaka_progress':
    '« Tanaka parle de toi. Elle se dégèle, mais elle reste prudente. Continue de lui apporter des fournitures de recherche : électronique ou médicaments. Elle le remarque, même si elle le dit pas. »',
  'dialogue.chen_barnards.tanaka_progress.keepAt': '« Je continue. »',
  'dialogue.chen_barnards.tanaka_progress.headsUp': '« Merci du tuyau. »',
  'dialogue.chen_barnards.region_talk':
    'Sphère de Sol. Du monde partout, règlements partout, contrôleurs partout. Gros labos, par contre, donc médicaments pas chers ici. Céréales ? Ça coûte. Trop de bouches, pas assez de terre.',

  'dialogue.whisper_sirius.request_storage':
    '{register, select, tu {Un entreposage… J’entretiens des installations sécurisées pour mes clients de valeur. Jusqu’à {limit, number} unités, gardées en lieu sûr jusqu’à ton retour. Considère cela comme un service entre associés.} other {Un entreposage… J’entretiens des installations sécurisées pour mes clients de valeur. Jusqu’à {limit, number} unités, gardées en lieu sûr jusqu’à votre retour. Considérez cela comme un service entre associés.}}',
  'dialogue.whisper_sirius.request_storage.confirm': 'Ce serait très utile.',
  'dialogue.whisper_sirius.request_storage.decline':
    'Bon à savoir que cette option existe.',
  'dialogue.whisper_sirius.retrieve_cargo':
    '{register, select, tu {Le retrait de ta cargaison… Oui, tes marchandises sont en sécurité. Je vais les faire transférer à bord. Note que si ta soute est pleine, certaines devront peut-être rester en entrepôt.} other {Le retrait de votre cargaison… Oui, vos marchandises sont en sécurité. Je vais les faire transférer à bord. Notez que si votre soute est pleine, certaines devront peut-être rester en entrepôt.}}',
  'dialogue.whisper_sirius.retrieve_cargo.decline':
    'Je vais d’abord faire de la place.',
  'dialogue.whisper_sirius.greeting.trusted':
    '{register, select, tu {Je t’attendais{captainNamed, select, yes {, {captainName}} other {}}. Nous devons parler.} other {Je vous attendais{captainNamed, select, yes {, {captainName}} other {}}. Nous devons parler.}}',
  'dialogue.whisper_sirius.greeting.friendly':
    '{register, select, tu {Un plaisir de te voir. J’ai quelque chose d’intéressant.} other {Un plaisir de vous voir. J’ai quelque chose d’intéressant.}}',
  'dialogue.whisper_sirius.greeting.warm':
    '{register, select, tu {Ah, un visage familier. Tu cherches des renseignements ?} other {Ah, un visage familier. Vous cherchez des renseignements ?}}',
  'dialogue.whisper_sirius.greeting.neutral':
    '{register, select, tu {Bienvenue. Je fais commerce d’informations. Que te faut-il ?} other {Bienvenue{captainForm, select, masculine {, monsieur} feminine {, madame} other {}}. Je fais commerce d’informations. Que vous faut-il ?}}',
  'dialogue.whisper_sirius.greeting.cold': 'L’information se paie en crédits.',
  'dialogue.whisper_sirius.greeting.wanted':
    '{register, select, tu {On me dit que les autorités s’intéressent à toi.} other {On me dit que les autorités s’intéressent à vous.}}',
  'dialogue.whisper_sirius.greeting.outlaws':
    '{register, select, tu {On dit que tu as noué des relations intéressantes dans le milieu.} other {On dit que vous avez noué des relations intéressantes dans le milieu.}}',
  'dialogue.whisper_sirius.greeting.clean':
    '{register, select, tu {Ton casier vierge ouvre certaines portes, tu sais.} other {Votre casier vierge ouvre certaines portes, vous savez.}}',
  'dialogue.whisper_sirius.greeting.loanDueToday':
    '{register, select, tu {\n\n*Ton prêt de {credits} arrive à échéance aujourd’hui. Le remboursement est attendu.*} other {\n\n*Votre prêt de {credits} arrive à échéance aujourd’hui. Le remboursement est attendu.*}}',
  'dialogue.whisper_sirius.greeting.loanDueSoon':
    '{register, select, tu {\n\n*Rappel : ton prêt de {credits} arrive à échéance dans {days, plural, one {# jour} other {# jours}}.*} other {\n\n*Rappel : votre prêt de {credits} arrive à échéance dans {days, plural, one {# jour} other {# jours}}.*}}',
  'dialogue.whisper_sirius.greeting.loanOutstanding':
    '\n\n*Prêt en cours : {credits}, encore {days, plural, one {# jour} other {# jours}}.*',
  'dialogue.whisper_sirius.greeting.intel':
    '{captainRegister, select, tu {Parle-moi de tes services de renseignement.} other {Parlez-moi de vos services de renseignement.}}',
  'dialogue.whisper_sirius.greeting.askTip': 'Un conseil commercial pour moi ?',
  'dialogue.whisper_sirius.greeting.requestLoan':
    'J’ai besoin d’un prêt d’urgence.',
  'dialogue.whisper_sirius.greeting.repayLoan': 'Je veux rembourser mon prêt.',
  'dialogue.whisper_sirius.greeting.patrols':
    'Il me faut des informations sur les patrouilles des autorités.',
  'dialogue.whisper_sirius.greeting.outlawIntel':
    'Des renseignements sur les activités des hors-la-loi ?',
  'dialogue.whisper_sirius.greeting.allKinds':
    '{captainRegister, select, tu {Il paraît que tu traites avec toutes sortes de gens.} other {Il paraît que vous traitez avec toutes sortes de gens.}}',
  'dialogue.whisper_sirius.greeting.leave':
    'Rien pour l’instant. À la prochaine.',
  'dialogue.whisper_sirius.intel_business':
    'L’information est la marchandise la plus précieuse du secteur. État des marchés, horaires d’expédition, habitudes des douanes… Je sais ce qui circule, où et quand. Un savoir bien employé devient profit.',
  'dialogue.whisper_sirius.intel_business.whatKind':
    '{captainRegister, select, tu {Quel genre d’informations as-tu ?} other {Quel genre d’informations avez-vous ?}}',
  'dialogue.whisper_sirius.intel_business.cost':
    '{captainRegister, select, tu {Combien coûtent tes services ?} other {Combien coûtent vos services ?}}',
  'dialogue.whisper_sirius.intel_business.maybeBack':
    'Intéressant. Je reviendrai peut-être.',
  'dialogue.whisper_sirius.intel_details.trusted':
    'À mes clients de confiance, je fournis des avertissements anticipés. Ratissages douaniers, calendriers de contrôle, habitudes des forces de l’ordre. Des informations qui gardent les manifestes… souples.',
  'dialogue.whisper_sirius.intel_details.friendly':
    'Renseignements de marché, manifestes d’expédition, tendances des prix. J’entends aussi des rumeurs, certaines plus fiables que d’autres. Aux clients de longue date, je confie les meilleures sources.',
  'dialogue.whisper_sirius.intel_details.basic':
    '{register, select, tu {Données de marché de base, horaires d’expédition, nouvelles générales du secteur. Le forfait standard. Tisse une relation avec moi, et l’accès à des informations… plus profondes deviendra possible.} other {Données de marché de base, horaires d’expédition, nouvelles générales du secteur. Le forfait standard. Tissez une relation avec moi, et l’accès à des informations… plus profondes deviendra possible.}}',
  'dialogue.whisper_sirius.intel_details.useful':
    'Cela pourrait être très utile.',
  'dialogue.whisper_sirius.intel_details.ownInfo':
    'Je préfère me renseigner par mes propres moyens.',
  'dialogue.whisper_sirius.intel_prices.family':
    'Pour la famille… l’information circule librement. Considère cela comme un investissement dans notre réussite commune.',
  'dialogue.whisper_sirius.intel_prices.trusted':
    'Les clients de confiance bénéficient de tarifs préférentiels. Quinze pour cent sous le prix standard. La confiance est une denrée rare : je la récompense en conséquence.',
  'dialogue.whisper_sirius.intel_prices.warm':
    'Les habitués profitent d’une remise modeste. Dix pour cent sous les tarifs affichés. La fidélité a ses privilèges, même dans le commerce de l’information.',
  'dialogue.whisper_sirius.intel_prices.standard':
    'Tarif standard. Des crédits contre de l’information, de l’information contre des crédits. Une transaction simple.',
  'dialogue.whisper_sirius.intel_prices.fair':
    '{captainRegister, select, tu {Entendu. J’aurai peut-être besoin de tes services.} other {Entendu. J’aurai peut-être besoin de vos services.}}',
  'dialogue.whisper_sirius.intel_prices.keepInMind': 'Je m’en souviendrai.',
  'dialogue.whisper_sirius.ask_tip':
    '{register, select, tu {Un savoir partagé est un savoir multiplié. J’ai quelque chose qui pourrait t’intéresser…} other {Un savoir partagé est un savoir multiplié. J’ai quelque chose qui pourrait vous intéresser…}}',
  'dialogue.whisper_sirius.ask_tip.appreciate': 'Merci pour l’information.',
  'dialogue.whisper_sirius.ask_tip.useful': 'Utile. Merci.',
  'dialogue.whisper_sirius.request_loan':
    'Un prêt d’urgence… {amount, number} crédits, c’est une somme considérable. Mais la confiance, une fois établie, doit être honorée. Je peux arranger cela, étant entendu que le remboursement est attendu sous {days, plural, one {# jour} other {# jours}}.',
  'dialogue.whisper_sirius.request_loan.accept': 'J’accepte ces conditions.',
  'dialogue.whisper_sirius.request_loan.think':
    '{captainRegister, select, tu {Laisse-moi y réfléchir.} other {Laissez-moi y réfléchir.}}',
  'dialogue.whisper_sirius.repay_loan':
    '{register, select, tu {Un remboursement… Oui, je vois l’inscription. {amount, number} crédits, comme convenu. Ta ponctualité envers tes obligations est notée, et appréciée.} other {Un remboursement… Oui, je vois l’inscription. {amount, number} crédits, comme convenu. Votre ponctualité envers vos obligations est notée, et appréciée.}}',
  'dialogue.whisper_sirius.repay_loan.pay': 'Voici les crédits.',
  'dialogue.whisper_sirius.repay_loan.moreTime':
    'Il me faut plus de temps pour réunir les crédits.',
  'dialogue.whisper_sirius.authority_intel':
    '{register, select, tu {Les patrouilles… Information sensible. Mais pour quelqu’un dans ta situation, elle pourrait être vitale. Les autorités suivent des routes prévisibles : l’efficacité l’exige. Je peux partager ce que je sais, mais cette information se paie au prix fort.} other {Les patrouilles… Information sensible. Mais pour quelqu’un dans votre situation, elle pourrait être vitale. Les autorités suivent des routes prévisibles : l’efficacité l’exige. Je peux partager ce que je sais, mais cette information se paie au prix fort.}}',
  'dialogue.whisper_sirius.authority_intel.needHelp':
    'J’ai besoin de toute l’aide possible.',
  'dialogue.whisper_sirius.authority_intel.layLow':
    'Je devrais peut-être plutôt faire profil bas.',
  'dialogue.whisper_sirius.outlaw_intel':
    '{register, select, tu {Les activités des hors-la-loi… Ton casier vierge rend cette demande intéressante. Les autorités paieraient cher pour de telles informations. Je peux te détailler les routes de contrebande et les repaires pirates connus, mais réfléchis bien : ce genre de savoir change le regard des autres sur toi.} other {Les activités des hors-la-loi… Votre casier vierge rend cette demande intéressante. Les autorités paieraient cher pour de telles informations. Je peux vous détailler les routes de contrebande et les repaires pirates connus, mais réfléchissez bien : ce genre de savoir change le regard des autres sur vous.}}',
  'dialogue.whisper_sirius.outlaw_intel.threats':
    'J’ai besoin de savoir quelles menaces rôdent là-dehors.',
  'dialogue.whisper_sirius.outlaw_intel.ignorance':
    'L’ignorance est peut-être plus sûre.',
  'dialogue.whisper_sirius.threats_out_there':
    '{register, select, tu {Alors écoute bien. Les pirates choisissent leurs proies ; ils ne tombent pas dessus par hasard. {systems} : voilà les routes les plus sûres, sans que rien n’y soit certain. À moins de {distance, number} années-lumière de Sol, les routes sont contestées, et les pirates y chassent souvent. Au-delà, elles leur appartiennent.} other {Alors écoutez bien. Les pirates choisissent leurs proies ; ils ne tombent pas dessus par hasard. {systems} : voilà les routes les plus sûres, sans que rien n’y soit certain. À moins de {distance, number} années-lumière de Sol, les routes sont contestées, et les pirates y chassent souvent. Au-delà, elles leur appartiennent.}}',
  'dialogue.whisper_sirius.threats_out_there.whatElse':
    'Qu’est-ce qui les attire encore ?',
  'dialogue.whisper_sirius.what_draws_them':
    '{register, select, tu {Ils lisent les manifestes : une soute qui vaut {low} attire leur regard, une soute qui vaut {high} le retient. Un moteur sous {engine, number} % leur dit que tu ne peux pas fuir. Et une livraison discrète dans ta soute… ils semblent toujours le savoir. Un bon réseau de capteurs aide ; tu les vois avant qu’ils ne te voient. Fraye avec les hors-la-loi et les routes se font plus clémentes ; gagne la confiance des autorités et leurs patrouilles restent proches.} other {Ils lisent les manifestes : une soute qui vaut {low} attire leur regard, une soute qui vaut {high} le retient. Un moteur sous {engine, number} % leur dit que vous ne pouvez pas fuir. Et une livraison discrète dans votre soute… ils semblent toujours le savoir. Un bon réseau de capteurs aide ; vous les voyez avant qu’ils ne vous voient. Frayez avec les hors-la-loi et les routes se font plus clémentes ; gagnez la confiance des autorités et leurs patrouilles restent proches.}}',
  'dialogue.whisper_sirius.what_draws_them.watchFor':
    'Alors je sais quoi surveiller.',
  'dialogue.whisper_sirius.mixed_reputation_comment':
    '{register, select, tu {En effet. L’information vient de tous les coins du secteur. Ta… réputation complexe ouvre des portes qui restent fermées aux autres. Pour certains, tu es {captainForm, select, masculine {un ami ; pour d’autres, un ennemi} feminine {une amie ; pour d’autres, une ennemie} other {un appui ; pour d’autres, une menace}}. Dans mon métier, cela fait de toi une personne très intéressante.} other {En effet. L’information vient de tous les coins du secteur. Votre… réputation complexe ouvre des portes qui restent fermées aux autres. Pour certains, vous êtes {captainForm, select, masculine {un ami ; pour d’autres, un ennemi} feminine {une amie ; pour d’autres, une ennemie} other {un appui ; pour d’autres, une menace}}. Dans mon métier, cela fait de vous une personne très intéressante.}}',
  'dialogue.whisper_sirius.mixed_reputation_comment.options':
    'J’essaie de garder toutes les portes ouvertes.',
  'dialogue.whisper_sirius.mixed_reputation_comment.pickSide':
    'Parfois, il faut choisir son camp.',
  'dialogue.whisper_sirius.mixed_reputation_comment.tool':
    'La réputation n’est qu’un outil de plus.',
  'dialogue.whisper_sirius.region_talk':
    'Le Pacte de Sirius. Riche, et vieillissant dans le confort. Tout le monde y veut une décennie de plus, et cela gonfle le prix des médicaments. L’électronique, en revanche, ils la fabriquent en abondance, et cela en rogne le prix. Libre à chacun d’en tirer ses conclusions.',
};

export default FR;
