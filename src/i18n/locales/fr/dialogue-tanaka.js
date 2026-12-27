/**
 * @fileoverview French messages for Yuki and Yumi Tanaka, and the karma and
 * faction asides other NPCs add.
 */

/** @type {Partial<Record<import('../en/index.js').MessageKey, string>>} */
const FR = {
  'dialogue.tanaka_barnards.greeting.readyPavonis':
    '« {captainForm, select, masculine {Je suis prêt pour le saut} feminine {Je suis prête pour le saut} other {On peut tenter le saut}} vers Pavonis. »',
  'dialogue.tanaka_barnards.greeting.finalPreparations':
    '« Parle-moi des derniers préparatifs. »',
  'dialogue.tanaka_barnards.greeting.vasquezUnderstood':
    '« Vasquez a compris. Le message est entre de bonnes mains. »',
  'dialogue.tanaka_barnards.greeting.personalRequest':
    '« À propos de cette requête personnelle… »',
  'dialogue.tanaka_barnards.greeting.impressiveWork':
    '{captainRegister, select, tu {« Ton travail est impressionnant, Tanaka. Le vaisseau n’est plus le même. »} other {« Votre travail est impressionnant, Tanaka. Le vaisseau n’est plus le même. »}}',
  'dialogue.tanaka_barnards.greeting.readyPrototype':
    '« {captainForm, select, masculine {Je suis prêt pour l’installation du prototype} feminine {Je suis prête pour l’installation du prototype} other {On peut installer le prototype}}. »',
  'dialogue.tanaka_barnards.greeting.worthTheTrip':
    '« Il a fallu chercher, mais le voyage en valait la peine. »',
  'dialogue.tanaka_barnards.greeting.whatDoYouNeed':
    '{captainRegister, select, tu {« De quoi as-tu besoin ? »} other {« De quoi avez-vous besoin ? »}}',
  'dialogue.tanaka_barnards.greeting.dataWorkedOut':
    '{captainRegister, select, tu {« Tant mieux si les données te servent. Le vaisseau s’est bien tenu, là-bas. »} other {« Tant mieux si les données vous servent. Le vaisseau s’est bien tenu, là-bas. »}}',
  'dialogue.tanaka_barnards.greeting.fieldTest':
    '{captainRegister, select, tu {« Tu parlais d’un essai en conditions réelles ? »} other {« Vous parliez d’un essai en conditions réelles ? »}}',
  'dialogue.tanaka_barnards.greeting.bringSupplies':
    '{captainRegister, select, tu {« J’ai apporté des fournitures pour tes recherches. »} other {« J’ai apporté des fournitures pour vos recherches. »}}',
  'dialogue.tanaka_barnards.greeting.askWork':
    '{captainRegister, select, tu {Parle-moi de ton travail.} other {Parlez-moi de votre travail.}}',
  'dialogue.tanaka_barnards.greeting.askYourself':
    '{captainRegister, select, tu {Parle-moi de toi.} other {Parlez-moi de vous.}}',
  'dialogue.tanaka_barnards.greeting.goodbye':
    '{captainRegister, select, tu {Toujours un plaisir. Prends soin de toi.} other {Toujours un plaisir. Prenez soin de vous.}}',
  'dialogue.tanaka_barnards.about_work':
    '{register, select, tu {« Je conçois des systèmes de propulsion. Mon père a créé le propulseur Tanaka d’origine — celui de ton vaisseau. Je travaille à l’améliorer. Plus précisément, à un extenseur de portée capable de mener un vaisseau au-delà du réseau de trous de ver. » Elle marque une pause. « Bien au-delà. »} other {« Je conçois des systèmes de propulsion. Mon père a créé le propulseur Tanaka d’origine — celui de votre vaisseau. Je travaille à l’améliorer. Plus précisément, à un extenseur de portée capable de mener un vaisseau au-delà du réseau de trous de ver. » Elle marque une pause. « Bien au-delà. »}}',
  'dialogue.tanaka_barnards.about_work.howFar': '« Jusqu’où ? »',
  'dialogue.tanaka_barnards.about_work.ambitious': '« Ambitieux. »',
  'dialogue.tanaka_barnards.range_extender':
    '« Delta du Paon. Dix-neuf virgule quatre-vingt-neuf années-lumière de Sol. Aucune liaison par trou de ver. Les vaisseaux coloniaux ont mis des années à s’y traîner. Personne n’a jamais fait le trajet d’un seul saut. » Ses yeux s’illuminent — le seul signe d’émotion que vous lui ayez vu. « L’extenseur de portée le rend possible. Un saut. Aller simple. »',
  'dialogue.tanaka_barnards.range_extender.whyPavonis':
    '« Pourquoi Delta du Paon ? »',
  'dialogue.tanaka_barnards.range_extender.oneWay':
    '« Aller simple ? C’est un sacré engagement. »',
  'dialogue.tanaka_barnards.range_extender.leave':
    '« Intéressant. Je dois y aller. »',
  'dialogue.tanaka_barnards.why_pavonis':
    '« Les données suggèrent des conditions habitables. Mais surtout… ma sœur est partie là-bas. À bord du vaisseau colonial Meridian, il y a dix ans. Un aller simple. » Elle détourne le regard. « Je veux la retrouver. »',
  'dialogue.tanaka_barnards.why_pavonis.hopeYouFind':
    '{captainRegister, select, tu {« J’espère que tu la retrouveras. »} other {« J’espère que vous la retrouverez. »}}',
  'dialogue.tanaka_barnards.why_pavonis.mightNot':
    '« Ça fait longtemps. Elle n’est peut-être plus— »',
  'dialogue.tanaka_barnards.might_not':
    '{register, select, tu {« Je connais les probabilités. » Sa voix est glaciale. « Je les ai calculées en détail. Ne prétends pas m’apprendre ce que je sais déjà. »} other {« Je connais les probabilités. » Sa voix est glaciale. « Je les ai calculées en détail. Ne prétendez pas m’apprendre ce que je sais déjà. »}}',
  'dialogue.tanaka_barnards.might_not.apologise':
    '« Pardon. Je ne voulais pas— »',
  'dialogue.tanaka_barnards.might_not.fairEnough': '« C’est juste. »',
  'dialogue.tanaka_barnards.one_way':
    '« Oui. L’extenseur de portée ne sert qu’une fois. L’énergie nécessaire à un saut de 20 années-lumière est… considérable. Aucun retour possible, à moins que Delta du Paon ne dispose d’une infrastructure de trous de ver. » Elle hausse les épaules. « Ce n’est probablement pas le cas. »',
  'dialogue.tanaka_barnards.one_way.wouldYouJump':
    '{captainRegister, select, tu {« Et tu ferais ce saut ? »} other {« Et vous feriez ce saut ? »}}',
  'dialogue.tanaka_barnards.one_way.goodLuck': '« Eh bien, bonne chance. »',
  'dialogue.tanaka_barnards.backstory':
    '« Mon père s’appelait Kenji Tanaka. Il a inventé le propulseur qui porte notre nom. Mort lors d’un vol d’essai quand j’avais douze ans. » Elle parle sans émotion. « J’ai poursuivi ses travaux. Amélioré le rendement de trente-deux pour cent. Mais l’extenseur de portée est entièrement de ma conception. »',
  'dialogue.tanaka_barnards.backstory.proud':
    '{captainRegister, select, tu {« Il serait fier de toi. »} other {« Il serait fier de vous. »}}',
  'dialogue.tanaka_barnards.backstory.askSister':
    '{captainRegister, select, tu {« Qu’est-il arrivé à ta sœur ? »} other {« Qu’est-il arrivé à votre sœur ? »}}',
  'dialogue.tanaka_barnards.backstory.thanks':
    '« Je vois. Merci de me l’avoir dit. »',
  'dialogue.tanaka_barnards.proud':
    'Elle reste silencieuse un long moment. « Peut-être. Il préférait les résultats aux sentiments. Moi aussi. » Mais quelque chose dans son expression laisse penser le contraire.',
  'dialogue.tanaka_barnards.proud.peopleMatter':
    '« Les résultats comptent. Les gens aussi. »',
  'dialogue.tanaka_barnards.proud.understand': '« Je comprends. »',
  'dialogue.tanaka_barnards.sister':
    '« Yumi. Trois ans de plus que moi. Biologiste brillante. Elle s’est engagée dans la mission coloniale du Meridian sans prévenir personne. Elle a laissé un mot. » La mâchoire de Tanaka se crispe. « Je ne lui ai pas parlé depuis dix ans. Le Meridian n’a aucun relais de communication vers Sol. »',
  'dialogue.tanaka_barnards.sister.reachPavonis':
    '{captainRegister, select, tu {« C’est pour ça que tu veux atteindre Delta du Paon. »} other {« C’est pour ça que vous voulez atteindre Delta du Paon. »}}',
  'dialogue.tanaka_barnards.sister.sympathy':
    '« {captainForm, select, masculine {Je suis désolé.} feminine {Je suis désolée.} other {Ça a dû être dur.}} »',
  'dialogue.tanaka_barnards.mission_1_offer':
    '{register, select, tu {« J’ai besoin de quelqu’un pour tester en conditions réelles mon dernier étalonnage du propulseur. Trois sauts avec le micrologiciel modifié. Ton vaisseau, ton itinéraire. Il me faut seulement les données de télémétrie. » Elle brandit une puce de données. « Rémunération : dix mille crédits et une remise à neuf complète du moteur. »} other {« J’ai besoin de quelqu’un pour tester en conditions réelles mon dernier étalonnage du propulseur. Trois sauts avec le micrologiciel modifié. Votre vaisseau, votre itinéraire. Il me faut seulement les données de télémétrie. » Elle brandit une puce de données. « Rémunération : dix mille crédits et une remise à neuf complète du moteur. »}}',
  'dialogue.tanaka_barnards.mission_1_offer.accept':
    '« J’accepte. Trois sauts, données de télémétrie. »',
  'dialogue.tanaka_barnards.mission_1_offer.later':
    '« Pas maintenant. Plus tard, peut-être. »',
  'dialogue.tanaka_barnards.mission_1_accepted':
    '{register, select, tu {« Bien. Le micrologiciel est déjà en cours de chargement. Suis simplement tes itinéraires habituels — la puce enregistrera tout automatiquement. » Elle se retourne vers son poste de travail. « Trois sauts. Ensuite, reviens. »} other {« Bien. Le micrologiciel est déjà en cours de chargement. Suivez simplement vos itinéraires habituels — la puce enregistrera tout automatiquement. » Elle se retourne vers son poste de travail. « Trois sauts. Ensuite, revenez. »}}',
  'dialogue.tanaka_barnards.mission_1_accepted.done':
    '{captainRegister, select, tu {« Considère que c’est fait. »} other {« Considérez que c’est fait. »}}',
  'dialogue.tanaka_barnards.mission_1_complete':
    '{register, select, tu {« Excellentes données. Les oscillations harmoniques sont à moins de deux pour cent des valeurs prévues. » Elle télécharge la télémétrie et vous verse votre paiement. « Ton moteur a été entièrement remis à neuf, comme promis. »} other {« Excellentes données. Les oscillations harmoniques sont à moins de deux pour cent des valeurs prévues. » Elle télécharge la télémétrie et vous verse votre paiement. « Votre moteur a été entièrement remis à neuf, comme promis. »}}',
  'dialogue.tanaka_barnards.mission_1_complete.whatsNext': '« Et ensuite ? »',
  'dialogue.tanaka_barnards.mission_1_complete.pleasure':
    '{captainRegister, select, tu {« Un plaisir de faire affaire avec toi. »} other {« Un plaisir de faire affaire avec vous. »}}',
  'dialogue.tanaka_barnards.mission_2_offer':
    '{register, select, tu {« L’extenseur de portée a besoin de matière exotique — des isotopes précis qu’on ne trouve que dans les stations situées à plus de quinze années-lumière de Sol. Il me faut cinq échantillons. » Elle vous tend un module scanner. « Toutes les stations lointaines n’en ont pas. Ce scanner te préviendra quand tu accosteras. »} other {« L’extenseur de portée a besoin de matière exotique — des isotopes précis qu’on ne trouve que dans les stations situées à plus de quinze années-lumière de Sol. Il me faut cinq échantillons. » Elle vous tend un module scanner. « Toutes les stations lointaines n’en ont pas. Ce scanner vous préviendra quand vous accosterez. »}}',
  'dialogue.tanaka_barnards.mission_2_offer.keepEyesOpen':
    '« J’ouvrirai l’œil pendant mes voyages. »',
  'dialogue.tanaka_barnards.mission_2_offer.lotOfSearching':
    '« Ça fait beaucoup de recherches. »',
  'dialogue.tanaka_barnards.mission_2_accepted':
    '{register, select, tu {« Le scanner se connecte aux capteurs de ton vaisseau. Quand tu accosteras à des stations lointaines, il te signalera tout échantillon exploitable. » Elle marque une pause. « Paiement à la livraison : trente mille crédits et une amélioration avancée des capteurs. »} other {« Le scanner se connecte aux capteurs de votre vaisseau. Quand vous accosterez à des stations lointaines, il vous signalera tout échantillon exploitable. » Elle marque une pause. « Paiement à la livraison : trente mille crédits et une amélioration avancée des capteurs. »}}',
  'dialogue.tanaka_barnards.mission_2_accepted.findThem':
    '« Je les trouverai. »',
  'dialogue.tanaka_barnards.mission_2_complete':
    '{register, select, tu {« Les cinq échantillons. Les signatures isotopiques sont… » Elle les examine un à un avec soin. « Parfaites. Ils formeront le cœur de la masse de réaction de l’extenseur de portée. » Elle installe l’amélioration des capteurs sur votre vaisseau. « Tu l’as méritée. »} other {« Les cinq échantillons. Les signatures isotopiques sont… » Elle les examine un à un avec soin. « Parfaites. Ils formeront le cœur de la masse de réaction de l’extenseur de portée. » Elle installe l’amélioration des capteurs sur votre vaisseau. « Vous l’avez méritée. »}}',
  'dialogue.tanaka_barnards.mission_2_complete.whatComesNext':
    '« Et maintenant ? »',
  'dialogue.tanaka_barnards.mission_3_offer':
    '{register, select, tu {« Le prototype de l’extenseur de portée est prêt à être installé. Ton vaisseau doit être en bon état — coque à soixante-dix pour cent minimum, moteur à quatre-vingts. » Elle jauge votre vaisseau du regard. « Je l’installerai moi-même, puis je lancerai les diagnostics. »} other {« Le prototype de l’extenseur de portée est prêt à être installé. Votre vaisseau doit être en bon état — coque à soixante-dix pour cent minimum, moteur à quatre-vingts. » Elle jauge votre vaisseau du regard. « Je l’installerai moi-même, puis je lancerai les diagnostics. »}}',
  'dialogue.tanaka_barnards.mission_3_offer.install':
    '{captainRegister, select, tu {« Installe-le. Voyons ce dont ce propulseur est capable. »} other {« Installez-le. Voyons ce dont ce propulseur est capable. »}}',
  'dialogue.tanaka_barnards.mission_3_offer.repairFirst':
    '« Je dois d’abord remettre mon vaisseau en état. »',
  'dialogue.tanaka_barnards.mission_3_accepted':
    '{register, select, tu {« Installation terminée. L’extenseur de portée reste en veille jusqu’à son activation — il ne gênera pas le fonctionnement normal. » Elle s’essuie les mains. « Laisse-moi lancer les diagnostics, puis nous parlerons. »} other {« Installation terminée. L’extenseur de portée reste en veille jusqu’à son activation — il ne gênera pas le fonctionnement normal. » Elle s’essuie les mains. « Laissez-moi lancer les diagnostics, puis nous parlerons. »}}',
  'dialogue.tanaka_barnards.mission_3_accepted.thankYou': '« Merci, Tanaka. »',
  'dialogue.tanaka_barnards.mission_3_complete':
    '« Tous les relevés sont nominaux. Le prototype est stable. » Elle vous verse votre paiement et vous regarde autrement — avec quelque chose qui ressemble à de la confiance. « J’ai besoin d’autre chose. Quelque chose de personnel. »',
  'dialogue.tanaka_barnards.mission_3_complete.nameIt':
    '{captainRegister, select, tu {« Dis-moi tout. »} other {« Dites-moi tout. »}}',
  'dialogue.tanaka_barnards.mission_3_complete.hearYouOut':
    '{captainRegister, select, tu {« Je t’écoute. »} other {« Je vous écoute. »}}',
  'dialogue.tanaka_barnards.mission_4_offer':
    '{register, select, tu {« Vasquez, à Epsilon de l’Éridan, a servi avec ma sœur, il y a des années. » Elle hésite — c’est la première fois que vous la voyez incertaine. « J’ai écrit un message. Pour Yumi. Au cas où… au cas où elle serait là-bas à notre arrivée. Pourrais-tu le remettre à Vasquez ? Vasquez saura quoi en faire. »} other {« Vasquez, à Epsilon de l’Éridan, a servi avec ma sœur, il y a des années. » Elle hésite — c’est la première fois que vous la voyez incertaine. « J’ai écrit un message. Pour Yumi. Au cas où… au cas où elle serait là-bas à notre arrivée. Pourriez-vous le remettre à Vasquez ? Vasquez saura quoi en faire. »}}',
  'dialogue.tanaka_barnards.mission_4_offer.deliverPersonally':
    '« Bien sûr. Je le remettrai en main propre. »',
  'dialogue.tanaka_barnards.mission_4_offer.takeCare': '« Je m’en occupe. »',
  'dialogue.tanaka_barnards.mission_4_offer.moreYumi':
    '{captainRegister, select, tu {« Parle-moi d’abord de Yumi. »} other {« Parlez-moi d’abord de Yumi. »}}',
  'dialogue.tanaka_barnards.mission_4_offer.notHeadingThere':
    '« Je ne vais pas dans cette direction pour l’instant. »',
  'dialogue.tanaka_barnards.mission_4_yumi_backstory':
    '« Yumi est — était — biologiste. Brillante. Partie avec la colonie du Meridian il y a dix ans. Aller simple pour Delta du Paon. » Tanaka maîtrise sa voix. « Partie sans dire au revoir. Juste un mot. » Un silence. « Ce message, c’est tout ce que je ne lui ai jamais dit. Si Vasquez peut le lui faire parvenir… » Elle s’interrompt. « Ça compte pour moi. Plus que le propulseur. Plus que tout. »',
  'dialogue.tanaka_barnards.mission_4_yumi_backstory.getItThere':
    '« Il arrivera à destination. »',
  'dialogue.tanaka_barnards.mission_4_yumi_backstory.thinkAboutIt':
    '« J’ai besoin d’y réfléchir. »',
  'dialogue.tanaka_barnards.mission_4_accepted':
    'Elle vous tend une puce de données scellée. Sa main tremble légèrement. « Ce n’est… qu’une lettre. Dix ans de choses que j’aurais dû dire. » Elle se redresse. « Vasquez est à Eridani Hub. Epsilon de l’Éridan. »',
  'dialogue.tanaka_barnards.mission_4_accepted.makeSure':
    '« Je veillerai à ce qu’elle arrive à destination. »',
  'dialogue.tanaka_barnards.mission_4_complete':
    '{register, select, tu {« Tu l’as remis. » Sa voix est douce. « Ce message… il compte plus que tout. » Elle se reprend. « Quand tu voudras passer aux derniers préparatifs, nous devrions en parler. »} other {« Vous l’avez remis. » Sa voix est douce. « Ce message… il compte plus que tout. » Elle se reprend. « Quand vous voudrez passer aux derniers préparatifs, nous devrions en parler. »}}',
  'dialogue.tanaka_barnards.mission_4_complete.wantToHear':
    '{captainRegister, select, tu {« Elle voudrait avoir de tes nouvelles. »} other {« Elle voudrait avoir de vos nouvelles. »}}',
  'dialogue.tanaka_barnards.mission_4_complete.gladICouldHelp':
    '« C’était la moindre des choses. »',
  'dialogue.tanaka_barnards.mission_5_offer.ready':
    '« {captainForm, select, masculine {Je suis prêt. Allons-y.} feminine {Je suis prête. Allons-y.} other {Allons-y. C’est le moment.}} »',
  'dialogue.tanaka_barnards.mission_5_offer.moreTime':
    '« Il me faut plus de temps pour me préparer. »',
  'dialogue.tanaka_barnards.mission_5_accepted':
    '{register, select, tu {« L’extenseur de portée est entièrement étalonné. J’ai installé les derniers composants. » Elle recule pour admirer son travail. « C’est l’héritage de mon père. Et le mien. Et maintenant le tien. » Elle vous tend la clé d’activation. « Quand {captainForm, select, masculine {tu seras prêt} feminine {tu seras prête} other {tu voudras}}, nous partirons pour Delta du Paon. Ensemble. »} other {« L’extenseur de portée est entièrement étalonné. J’ai installé les derniers composants. » Elle recule pour admirer son travail. « C’est l’héritage de mon père. Et le mien. Et maintenant le vôtre. » Elle vous tend la clé d’activation. « Quand {captainForm, select, masculine {vous serez prêt} feminine {vous serez prête} other {vous voudrez}}, nous partirons pour Delta du Paon. Ensemble. »}}',
  'dialogue.tanaka_barnards.mission_5_accepted.together': '« Ensemble. »',
  'dialogue.tanaka_barnards.research_supply.gladToHelp': '« Avec plaisir. »',
  'dialogue.tanaka_barnards.pavonis_ready':
    '« Coordonnées verrouillées. Delta du Paon. Dix-neuf virgule quatre-vingt-neuf années-lumière. » Elle se tient au sas. « Une fois l’extenseur de portée activé, il n’y aura pas de retour. Le saut est un aller simple. » Sa voix est parfaitement calme. {register, select, tu {« {captainForm, select, masculine {Tu en es certain ?} feminine {Tu en es certaine ?} other {C’est vraiment ce que tu veux ?}} »} other {« {captainForm, select, masculine {Vous en êtes certain ?} feminine {Vous en êtes certaine ?} other {C’est vraiment ce que vous voulez ?}} »}}',
  'dialogue.tanaka_barnards.pavonis_ready.letsFly': '« En route. »',
  'dialogue.tanaka_barnards.pavonis_ready.notYet':
    '« Pas encore. Il me faut plus de temps. »',
  'dialogue.tanaka_barnards.greeting.line.noContext': 'Tanaka hoche la tête.',
  'dialogue.tanaka_barnards.greeting.line.ready':
    '{register, select, tu {« Tout est en place. L’extenseur de portée est étalonné. Ton vaisseau est prêt. » Elle vous regarde droit dans les yeux. « Et toi ? »} other {« Tout est en place. L’extenseur de portée est étalonné. Votre vaisseau est prêt. » Elle vous regarde droit dans les yeux. « Et vous ? »}}',
  'dialogue.tanaka_barnards.greeting.line.stage4Claimed':
    '{register, select, tu {« Vasquez a mon message. Cela suffit. » Elle se tourne vers les schémas du propulseur. « Quand tu voudras passer aux derniers préparatifs, nous devrions en parler. »} other {« Vasquez a mon message. Cela suffit. » Elle se tourne vers les schémas du propulseur. « Quand vous voudrez passer aux derniers préparatifs, nous devrions en parler. »}}',
  'dialogue.tanaka_barnards.greeting.line.stage4Delivered':
    '{register, select, tu {« Tu as remis le message. Merci. » Sa voix est ferme, mais son regard en dit plus. « Quand tu voudras passer aux derniers préparatifs, nous devrions en parler. »} other {« Vous avez remis le message. Merci. » Sa voix est ferme, mais son regard en dit plus. « Quand vous voudrez passer aux derniers préparatifs, nous devrions en parler. »}}',
  'dialogue.tanaka_barnards.greeting.line.stage4Pending':
    '{register, select, tu {« Mon message pour Vasquez — l’as-tu remis ? » Elle croise brièvement votre regard. « Vasquez est à Eridani Hub. Epsilon de l’Éridan. »} other {« Mon message pour Vasquez — l’avez-vous remis ? » Elle croise brièvement votre regard. « Vasquez est à Eridani Hub. Epsilon de l’Éridan. »}}',
  'dialogue.tanaka_barnards.greeting.line.stage3Claimed':
    '« Le prototype tient bon. » Elle pose ses outils. « À propos de cette requête personnelle, {captainNamed, select, yes {{captainName}} other {capitaine}}… »',
  'dialogue.tanaka_barnards.greeting.line.stage3Done':
    '« L’intégration du prototype est terminée. Les diagnostics sont bons. » Elle marque une pause. « J’ai une dernière requête. Une requête personnelle. »',
  'dialogue.tanaka_barnards.greeting.line.stage2Claimed':
    '« Les échantillons restent stables. La masse de réaction est prête. » Elle jette un œil à votre vaisseau. « Le prototype est la prochaine étape. »',
  'dialogue.tanaka_barnards.greeting.line.stage2Done':
    '{register, select, tu {« Tu as trouvé les {needed, number} échantillons. Excellent travail. » Elle les examine avec soin. « Les rapports isotopiques sont parfaits. Nous pouvons continuer. »} other {« Vous avez trouvé les {needed, number} échantillons. Excellent travail. » Elle les examine avec soin. « Les rapports isotopiques sont parfaits. Nous pouvons continuer. »}}',
  'dialogue.tanaka_barnards.greeting.line.stage2Progress':
    '{register, select, tu {« La recherche de matière exotique continue. Échantillons trouvés : {found, number} sur {needed, number}. » Elle vérifie ses instruments. « Continue à fouiller les stations situées à plus de {distance, number} années-lumière de Sol. »} other {« La recherche de matière exotique continue. Échantillons trouvés : {found, number} sur {needed, number}. » Elle vérifie ses instruments. « Continuez à fouiller les stations situées à plus de {distance, number} années-lumière de Sol. »}}',
  'dialogue.tanaka_barnards.greeting.line.stage1Claimed':
    '{register, select, tu {« Les modifications du propulseur tiennent bien. » Elle tapote ses écrans. « J’ai une autre tâche pour toi. »} other {« Les modifications du propulseur tiennent bien. » Elle tapote ses écrans. « J’ai une autre tâche pour vous. »}}',
  'dialogue.tanaka_barnards.greeting.line.stage1Done':
    '{register, select, tu {« Les données de l’essai sont excellentes. Les modifications du propulseur fonctionnent dans les paramètres prévus. » Elle sourit, pour de bon. « J’ai une autre tâche pour toi. »} other {« Les données de l’essai sont excellentes. Les modifications du propulseur fonctionnent dans les paramètres prévus. » Elle sourit, pour de bon. « J’ai une autre tâche pour vous. »}}',
  'dialogue.tanaka_barnards.greeting.line.stage1Progress':
    '« L’essai est en cours. Encore {remaining, plural, one {# saut} other {# sauts}} pour étalonner les harmoniques du propulseur. » Elle étudie ses relevés avec attention.',
  'dialogue.tanaka_barnards.greeting.line.friendly':
    '{register, select, tu {« Capitaine. » Un bref signe de tête. « J’apprécie tes visites régulières. Il y a beaucoup à faire. »} other {« Capitaine. » Un bref signe de tête. « J’apprécie vos visites régulières. Il y a beaucoup à faire. »}}',
  'dialogue.tanaka_barnards.greeting.line.warm':
    '{register, select, tu {« Ton vaisseau m’intéresse. Le propulseur Tanaka Mark III est l’une de mes meilleures conceptions. » Elle vous étudie. « Nous pourrions peut-être nous entraider. »} other {« Votre vaisseau m’intéresse. Le propulseur Tanaka Mark III est l’une de mes meilleures conceptions. » Elle vous étudie. « Nous pourrions peut-être nous entraider. »}}',
  'dialogue.tanaka_barnards.greeting.line.neutralHigh':
    '{register, select, tu {« Capitaine. » Elle lève les yeux de son travail. « Tu continues d’apporter des fournitures. Sans rien demander en retour. » Un silence. « Cette fiabilité pourrait m’être utile. »} other {« Capitaine. » Elle lève les yeux de son travail. « Vous continuez d’apporter des fournitures. Sans rien demander en retour. » Un silence. « Cette fiabilité pourrait m’être utile. »}}',
  'dialogue.tanaka_barnards.greeting.line.neutralMid':
    '{register, select, tu {« Encore toi. » Elle ne lève pas les yeux, mais ne se détourne pas non plus. « Tes livraisons ont été… satisfaisantes. »} other {« Encore vous. » Elle ne lève pas les yeux, mais ne se détourne pas non plus. « Vos livraisons ont été… satisfaisantes. »}}',
  'dialogue.tanaka_barnards.greeting.line.stranger':
    '{register, select, tu {« Tanaka. Ingénieure. » Elle tend la main, puis la retire. « J’ai du travail. À moins que tu ne viennes pour affaires ? »} other {« Tanaka. Ingénieure. » Elle tend la main, puis la retire. « J’ai du travail. À moins que vous ne veniez pour affaires{captainForm, select, masculine {, monsieur} feminine {, madame} other {}} ? »}}',
  'dialogue.tanaka_barnards.hint.engine':
    '{register, select, tu {« Ton propulseur tourne mal. Je ne confierais pas mon micrologiciel à un moteur dans cet état. » Elle jette un œil à votre vaisseau. « Fais-le régler, et nous en reparlerons. »} other {« Votre propulseur tourne mal. Je ne confierais pas mon micrologiciel à un moteur dans cet état. » Elle jette un œil à votre vaisseau. « Faites-le régler, et nous en reparlerons. »}}',
  'dialogue.tanaka_barnards.hint.hull':
    '{register, select, tu {« Ta coque a beaucoup souffert. Fais-la réparer avant que nous parlions de la suite. » Elle passe la main sur une bosse du blindage de votre vaisseau.} other {« Votre coque a beaucoup souffert. Faites-la réparer avant que nous parlions de la suite. » Elle passe la main sur une bosse du blindage de votre vaisseau.}}',
  'dialogue.tanaka_barnards.hint.debt':
    '{register, select, tu {« Tu es encore dans la poche de Cole. Règle d’abord cela. » Elle croise les bras. « Je ne travaille pas avec des gens qui ont un fil à la patte. »} other {« Vous êtes encore dans la poche de Cole. Réglez d’abord cela. » Elle croise les bras. « Je ne travaille pas avec des gens qui ont un fil à la patte. »}}',
  'dialogue.tanaka_barnards.hint.credits':
    '{register, select, tu {« Ce que j’ai en tête n’est pas donné. Il te faudra au moins {credits, number} crédits avant d’aller plus loin. » Elle jette un œil à votre vaisseau. « Continue à commercer. »} other {« Ce que j’ai en tête n’est pas donné. Il vous faudra au moins {credits, number} crédits avant d’aller plus loin. » Elle jette un œil à votre vaisseau. « Continuez à commercer. »}}',
  'dialogue.tanaka_barnards.hint.rep':
    '{register, select, tu {« Je t’apprécie, capitaine. Mais je ne te connais pas encore assez pour la suite. » Elle se remet au travail. « Reviens me voir. Nous y arriverons. » Elle jette un œil à une étagère qui se vide. « J’use l’électronique plus vite que je ne peux en commander. Les médicaments aussi. {quantity, number} unités de l’un ou de l’autre me durent {days, number} jours. »} other {« Je vous apprécie, capitaine. Mais je ne vous connais pas encore assez pour la suite. » Elle se remet au travail. « Revenez me voir{captainForm, select, masculine {, monsieur} feminine {, madame} other {}}. Nous y arriverons. » Elle jette un œil à une étagère qui se vide. « J’use l’électronique plus vite que je ne peux en commander. Les médicaments aussi. {quantity, number} unités de l’un ou de l’autre me durent {days, number} jours. »}}',
  'dialogue.tanaka_barnards.research_supply.line.high1':
    '« Chaque livraison me rapproche du but. Je ne l’oublierai pas. »',
  'dialogue.tanaka_barnards.research_supply.line.high2':
    '« Exactement la qualité qu’il me fallait. Utile pour le boîtier de confinement. Merci. »',
  'dialogue.tanaka_barnards.research_supply.line.mid1':
    '{register, select, tu {« Rien ne t’y obligeait. Mais je ne prétendrai pas que cela n’aide pas. »} other {« Rien ne vous y obligeait. Mais je ne prétendrai pas que cela n’aide pas. »}}',
  'dialogue.tanaka_barnards.research_supply.line.mid2':
    '« Cela m’épargne des semaines de paperasse de réquisition. Merci. »',
  'dialogue.tanaka_barnards.research_supply.line.low1':
    '« Bonne qualité. Cela servira pour le réseau de couplage. »',
  'dialogue.tanaka_barnards.research_supply.line.low2':
    '« Je peux m’en servir. Le prototype du propulseur consomme des composants plus vite que prévu. »',
  'dialogue.tanaka_barnards.mission_5_offer':
    '{register, select, tu {« Nous y voilà. La dernière étape. » Elle se tient devant votre vaisseau, outils en main. « Pour faire le saut vers Pavonis, il te faut : zéro dette, {credits, number} crédits pour le carburant et les provisions, une coque à quatre-vingts pour cent, un moteur à quatre-vingt-dix. » Elle vous regarde droit dans les yeux. « Et ma confiance. Totale. »} other {« Nous y voilà. La dernière étape. » Elle se tient devant votre vaisseau, outils en main. « Pour faire le saut vers Pavonis, il vous faut : zéro dette, {credits, number} crédits pour le carburant et les provisions, une coque à quatre-vingts pour cent, un moteur à quatre-vingt-dix. » Elle vous regarde droit dans les yeux. « Et ma confiance. Totale. »}}',
  'dialogue.tanaka_barnards.region_talk':
    '« Ici, c’est la Sphère de Sol. Trop de monde, trop de règlements, et les meilleurs laboratoires du secteur — c’est pour ça que je suis là. Les médicaments sont bon marché ; les labos en produisent plus que les systèmes centraux n’en consomment. Les céréales, non. Personne ici n’a la place d’en cultiver. »',
  'dialogue.yumi_delta_pavonis.greeting.findYou':
    '{captainRegister, select, tu {« J’ai fait tout ce chemin pour te retrouver. »} other {« J’ai fait tout ce chemin pour vous retrouver. »}}',
  'dialogue.yumi_delta_pavonis.greeting.secretEnding':
    '« Il y a une fin secrète ? »',
  'dialogue.yumi_delta_pavonis.greeting.colony':
    '« Comment c’est, Delta du Paon ? »',
  'dialogue.yumi_delta_pavonis.greeting.sister':
    '{captainRegister, select, tu {« Ta sœur parle beaucoup de toi. »} other {« Votre sœur parle beaucoup de vous. »}}',
  'dialogue.yumi_delta_pavonis.greeting.job':
    '{captainRegister, select, tu {« Et tu fais quoi, au juste, ici ? »} other {« Et vous faites quoi, au juste, ici ? »}}',
  'dialogue.yumi_delta_pavonis.greeting.advice':
    '« {captainForm, select, masculine {Un conseil pour un capitaine de cargo ?} feminine {Un conseil pour une capitaine de cargo ?} other {Un conseil pour les capitaines de cargo ?}} »',
  'dialogue.yumi_delta_pavonis.greeting.like': '« Je me plais bien ici. »',
  'dialogue.yumi_delta_pavonis.greeting.meridian':
    '{captainRegister, select, tu {« Parle-moi du voyage du Meridian. »} other {« Parlez-moi du voyage du Meridian. »}}',
  'dialogue.yumi_delta_pavonis.greeting.seeTanaka':
    '« Est-ce que je reverrai Tanaka un jour ? »',
  'dialogue.yumi_delta_pavonis.goodbye': '« Au revoir. »',
  'dialogue.yumi_delta_pavonis.r1_find':
    '« C’est mignon. Vraiment. Mais ça fait dix ans que je vis ici. J’étais pas perdue. Yuki s’inquiète, c’est tout. »',
  'dialogue.yumi_delta_pavonis.r1_secret':
    '« C’est pas ce genre de jeu. Y a pas de boss caché. Pas de teaser pour une suite après le générique. Juste moi et une montagne de paperasse. »',
  'dialogue.yumi_delta_pavonis.r1_colony':
    '« Poussiéreux. Sous-financé. La bouffe est immonde. Mais on l’a construit nous-mêmes, alors on fait semblant d’aimer. »',
  'dialogue.yumi_delta_pavonis.r2_sister':
    '« Laisse-moi deviner — elle m’a décrite comme « déterminée mais émotionnellement indisponible ». En langage d’ingénieur, ça veut dire « tu me manques ». »',
  'dialogue.yumi_delta_pavonis.r2_job':
    '« Je dirige une colonie de trois mille personnes sur une planète qui essaie activement de nous tuer tous les mardis. C’est comme de la gestion de projet, mais avec plus de radiations. »',
  'dialogue.yumi_delta_pavonis.r2_advice':
    '« Ouais. Quand le générique défile, tu pars. C’est un conseil de vie, en fait. »',
  'dialogue.yumi_delta_pavonis.r3_like':
    '« Y a littéralement rien ici. Je suis une PNJ dans une scène post-générique. Toute mon existence, c’est cette conversation. Va prendre l’air. »',
  'dialogue.yumi_delta_pavonis.r3_meridian':
    '« Dix ans sur un vaisseau colonial. Tu sais c’était quoi, les divertissements ? Une base de données de films du XXᵉ siècle et un type, Doug, qui connaissait des tours de cartes. J’ai vu tous les tours de cartes, Capitaine. »',
  'dialogue.yumi_delta_pavonis.r3_tanaka':
    '« Elle est sur ton vaisseau, génie. …Attends, elle vient pas avec toi après— ? Pff, je vais en parler aux développeurs. »',
  'dialogue.yumi_delta_pavonis.greeting.line.round0':
    '« {captainForm, select, masculine {Mon grand, t’es} feminine {Ma grande, t’es} other {T’es}} encore là ? Le générique est passé. L’histoire est finie. Tu t’attends à quoi, au juste ? »',
  'dialogue.yumi_delta_pavonis.greeting.line.round1':
    '« Oh, te revoilà. La plupart des gens comprennent le message quand le générique défile. Toi, apparemment, t’es pas comme la plupart des gens. »',
  'dialogue.yumi_delta_pavonis.greeting.line.round2':
    '« Sérieusement ? Qu’est-ce que tu fais encore là ? Tu vis dans les menus, c’est ça ? C’est ton truc ? »',
  'dialogue.yumi_delta_pavonis.greeting.line.later':
    '« Encore toi. Je commence à croire que t’as nulle part ailleurs où aller. …Enfin, littéralement, t’as nulle part où aller. Le jeu est terminé. »',
  'dialogue.yumi_delta_pavonis.region_talk':
    '« Les Confins. Le tritium est bon marché parce qu’on est assis dessus. Les pièces détachées coûtent une fortune parce que tout casse, ici. Le recycleur d’eau. Le sas. Le quatrième mur. »',
  'dialogue.faction.karma.veryGood.lawful':
    '{register, select, tu { Tu as l’air honnête.} other { Vous avez l’air honnête.}}',
  'dialogue.faction.karma.veryGood.chaotic':
    '{register, select, tu { Tu as l’air… un peu trop propre pour le coin.} other { Vous avez l’air… un peu trop propre pour le coin.}}',
  'dialogue.faction.karma.veryGood.neutral':
    '{register, select, tu { Tu inspires confiance.} other { Vous inspirez confiance.}}',
  'dialogue.faction.karma.good.lawful':
    '{register, select, tu { Tu m’as l’air de quelqu’un de bien.} other { Vous m’avez l’air de quelqu’un de bien.}}',
  'dialogue.faction.karma.good.chaotic':
    '{register, select, tu { Tu as l’air de suivre les règles.} other { Vous avez l’air de suivre les règles.}}',
  'dialogue.faction.karma.good.neutral':
    '{register, select, tu { Tu sembles fiable.} other { Vous semblez fiable.}}',
  'dialogue.faction.karma.veryBad.lawful':
    '{register, select, tu { Je lis les ennuis dans tes yeux.} other { Je lis les ennuis dans vos yeux.}}',
  'dialogue.faction.karma.veryBad.chaotic':
    '{register, select, other { Enfin quelqu’un qui sait comment marche vraiment le secteur.}}',
  'dialogue.faction.karma.veryBad.neutral':
    '{register, select, tu { Tu as un air dangereux.} other { Vous avez un air dangereux.}}',
  'dialogue.faction.karma.bad.lawful':
    '{register, select, tu { Tu as l’air de quelqu’un dont je devrais me méfier.} other { Vous avez l’air de quelqu’un dont je devrais me méfier.}}',
  'dialogue.faction.karma.bad.chaotic':
    '{register, select, tu { Tu as l’air de savoir contourner les règles.} other { Vous avez l’air de savoir contourner les règles.}}',
  'dialogue.faction.karma.bad.neutral':
    '{register, select, tu { Tu sembles en avoir vu de dures.} other { Vous semblez en avoir vu de dures.}}',
  'dialogue.faction.attitude.veryHigh':
    '{register, select, tu { {captainForm, select, masculine {Tu es un véritable ami de notre cause.} feminine {Tu es une véritable amie de notre cause.} other {Notre cause n’a pas de meilleur soutien que toi.}}} other { {captainForm, select, masculine {Vous êtes un véritable ami de notre cause.} feminine {Vous êtes une véritable amie de notre cause.} other {Notre cause n’a pas de meilleur soutien que vous.}}}}',
  'dialogue.faction.attitude.high':
    '{register, select, tu { Nous apprécions ton soutien.} other { Nous apprécions votre soutien.}}',
  'dialogue.faction.attitude.extremeLow':
    '{register, select, tu { Ta réputation te précède, et elle n’est pas bonne.} other { Votre réputation vous précède, et elle n’est pas bonne.}}',
  'dialogue.faction.attitude.veryLow':
    '{register, select, tu { Tes activités nous… préoccupent.} other { Vos activités nous… préoccupent.}}',
};

export default FR;
