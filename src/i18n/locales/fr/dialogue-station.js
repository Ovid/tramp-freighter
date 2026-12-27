/**
 * @fileoverview French dialogue of the station NPCs Kim, Osman, Kowalski, and
 * Liu.
 */

/** @type {Partial<Record<import('../en/index.js').MessageKey, string>>} */
const FR = {
  'dialogue.kim_tau_ceti.greeting.stationOperations':
    '{captainRegister, select, tu {Parle-moi des opérations de la station.} other {Parlez-moi des opérations de la station.}}',
  'dialogue.kim_tau_ceti.greeting.askTip':
    '{captainRegister, select, tu {Aurais-tu des conseils opérationnels pour moi ?} other {Auriez-vous des conseils opérationnels pour moi ?}}',
  'dialogue.kim_tau_ceti.greeting.requestLoan':
    'J’ai besoin d’un prêt d’urgence.',
  'dialogue.kim_tau_ceti.greeting.repayLoan': 'Je veux rembourser mon prêt.',
  'dialogue.kim_tau_ceti.greeting.leave': 'Rien pour l’instant. Merci.',
  'dialogue.kim_tau_ceti.station_operations':
    'La station Tau de la Baleine fonctionne selon des protocoles d’efficacité stricts, conformément au règlement 47-B. Nous appliquons les normes les plus élevées en matière de manutention, de douane et d’entretien des vaisseaux. Une documentation correcte et le respect des procédures garantissent le bon déroulement des opérations pour tous.',
  'dialogue.kim_tau_ceti.station_operations.proceduresSafety':
    'Les procédures sont essentielles à la sécurité.',
  'dialogue.kim_tau_ceti.station_operations.efficiencyMatters':
    'L’efficacité compte, dans le commerce.',
  'dialogue.kim_tau_ceti.station_operations.regulationsSlow':
    'Les règlements ralentissent parfois les choses.',
  'dialogue.kim_tau_ceti.station_operations.understand': 'Je comprends. Merci.',
  'dialogue.kim_tau_ceti.procedures_important':
    '{register, select, tu {Exactement ! Tu comprends l’importance d’opérations méthodiques. Le règlement 23-C l’établit clairement : des procédures correctes préviennent 94 % des incidents opérationnels. Des professionnels comme toi me facilitent grandement la tâche.} other {Exactement ! Vous comprenez l’importance d’opérations méthodiques. Le règlement 23-C l’établit clairement : des procédures correctes préviennent 94 % des incidents opérationnels. Des professionnels comme vous me facilitent grandement la tâche.}}',
  'dialogue.kim_tau_ceti.procedures_important.wellRun':
    'J’apprécie les stations bien tenues.',
  'dialogue.kim_tau_ceti.procedures_important.goodSystems':
    'De bons systèmes profitent à tous.',
  'dialogue.kim_tau_ceti.efficiency_matters':
    'Précisément. Des opérations efficaces profitent à toutes les parties : temps de traitement réduit, coûts opérationnels moindres, marges de sécurité accrues. Quand les négociants suivent les protocoles établis, nous traitons les demandes 40 % plus vite, d’après nos derniers indicateurs d’efficacité.',
  'dialogue.kim_tau_ceti.efficiency_matters.impressive':
    'Ce sont des chiffres impressionnants.',
  'dialogue.kim_tau_ceti.efficiency_matters.keepInMind':
    'J’en prends bonne note.',
  'dialogue.kim_tau_ceti.regulation_defense':
    '{register, select, tu {Je comprends ce point de vue, mais considère ceci : le règlement 15-D existe parce que des transferts de cargaison non contrôlés ont provoqué trois incidents majeurs en 2387. Ces procédures sont là pour protéger tout le monde : négociants, personnel de la station et intégrité des cargaisons.} other {Je comprends ce point de vue, mais considérez ceci : le règlement 15-D existe parce que des transferts de cargaison non contrôlés ont provoqué trois incidents majeurs en 2387. Ces procédures sont là pour protéger tout le monde : négociants, personnel de la station et intégrité des cargaisons.}}',
  'dialogue.kim_tau_ceti.regulation_defense.safetyAspect':
    'Je n’avais pas pensé à la sécurité.',
  'dialogue.kim_tau_ceti.regulation_defense.fairPoint':
    'C’est vrai, pour les incidents.',
  'dialogue.kim_tau_ceti.regulation_defense.excessive':
    'Ça me semble quand même excessif.',
  'dialogue.kim_tau_ceti.ask_tip':
    '{register, select, tu {Certainement. Une bonne planification et le respect des protocoles établis améliorent l’efficacité opérationnelle. Voici quelque chose qui devrait t’aider à optimiser tes opérations commerciales…} other {Certainement. Une bonne planification et le respect des protocoles établis améliorent l’efficacité opérationnelle. Voici quelque chose qui devrait vous aider à optimiser vos opérations commerciales…}}',
  'dialogue.kim_tau_ceti.ask_tip.useful': 'Cette information est très utile.',
  'dialogue.kim_tau_ceti.ask_tip.thanks':
    'Merci pour ces conseils opérationnels.',
  'dialogue.kim_tau_ceti.request_loan.accept': 'J’accepte ces conditions.',
  'dialogue.kim_tau_ceti.request_loan.review':
    'Je vais d’abord examiner les conditions.',
  'dialogue.kim_tau_ceti.repay_loan.pay': 'Voici les crédits.',
  'dialogue.kim_tau_ceti.repay_loan.later':
    'Il me faut plus de temps pour réunir les crédits.',
  'dialogue.kim_tau_ceti.greeting.family':
    'Ravie de te revoir{captainNamed, select, yes {, {captainName}} other {}} ! C’est toujours un plaisir de traiter avec quelqu’un d’aussi professionnel. Tes standards opérationnels sont exemplaires. Comment puis-je t’aider aujourd’hui ?',
  'dialogue.kim_tau_ceti.greeting.trusted':
    'Ravie de vous revoir{captainForm, select, masculine {, monsieur} feminine {, madame} other {}}. Votre respect constant des protocoles de la station a été noté, et il est apprécié. Que puis-je faire pour vous ?',
  'dialogue.kim_tau_ceti.greeting.friendly':
    'Bonjour ! Votre approche professionnelle des opérations de la station est rafraîchissante. Comment vont vos affaires ?',
  'dialogue.kim_tau_ceti.greeting.warm':
    'Vous revoilà à la station Tau de la Baleine. J’ai remarqué votre souci des procédures en bonne et due forme. Qu’est-ce qui vous amène aujourd’hui ?',
  'dialogue.kim_tau_ceti.greeting.neutral':
    'Bienvenue à la station Tau de la Baleine{captainForm, select, masculine {, monsieur} feminine {, madame} other {}}. Veuillez vous assurer que tous vos documents sont en règle. Où puis-je vous orienter ?',
  'dialogue.kim_tau_ceti.greeting.loanDueToday':
    '{register, select, tu {*Conformément au règlement financier 12-A, ton prêt de {amount} arrive à échéance aujourd’hui. Le remboursement est exigé avant la fin de la journée.*} other {*Conformément au règlement financier 12-A, votre prêt de {amount} arrive à échéance aujourd’hui. Le remboursement est exigé avant la fin de la journée.*}}',
  'dialogue.kim_tau_ceti.greeting.loanDueSoon':
    '{register, select, tu {*Rappel financier : ton prêt de {amount} arrive à échéance dans {days}, selon les conditions standard.*} other {*Rappel financier : votre prêt de {amount} arrive à échéance dans {days}, selon les conditions standard.*}}',
  'dialogue.kim_tau_ceti.greeting.loanActive':
    '*Obligation financière en cours : {amount}, encore {days} selon l’accord.*',
  'dialogue.kim_tau_ceti.request_loan':
    'Une demande de prêt d’urgence… Conformément au règlement financier 12-A, je peux autoriser une avance d’urgence de {amount, number} crédits aux négociants de confiance dont le dossier opérationnel est établi. Les conditions standard de remboursement sous {days, number} jours s’appliquent.',
  'dialogue.kim_tau_ceti.repay_loan':
    '{register, select, tu {Traitement du remboursement… Conformément au règlement financier 12-A, je confirme la réception de ton remboursement de {amount, number} crédits. Transaction enregistrée : ton compte est à jour. Merci de ta diligence à honorer tes obligations financières.} other {Traitement du remboursement… Conformément au règlement financier 12-A, je confirme la réception de votre remboursement de {amount, number} crédits. Transaction enregistrée : votre compte est à jour. Merci de votre diligence à honorer vos obligations financières.}}',
  'dialogue.kim_tau_ceti.request_storage':
    'Des services d’entreposage sont proposés aux négociants établis en vertu du protocole de station 8-C. Notre entrepôt sécurisé peut accueillir jusqu’à {limit, number} unités. Chaque article est enregistré et suivi selon les procédures d’inventaire standard.',
  'dialogue.kim_tau_ceti.request_storage.confirm': 'Ce serait très utile.',
  'dialogue.kim_tau_ceti.request_storage.decline':
    'Bon à savoir que ce service existe.',
  'dialogue.kim_tau_ceti.retrieve_cargo':
    '{register, select, tu {Demande de retrait de cargaison enregistrée. Conformément au protocole de station 8-C, je peux transférer tes articles entreposés vers ton vaisseau. Note que le transfert est limité par la place disponible dans ta soute.} other {Demande de retrait de cargaison enregistrée. Conformément au protocole de station 8-C, je peux transférer vos articles entreposés vers votre vaisseau. Veuillez noter que le transfert est limité par la place disponible dans votre soute.}}',
  'dialogue.kim_tau_ceti.retrieve_cargo.decline':
    'Je vais d’abord faire de la place.',
  'dialogue.kim_tau_ceti.region_talk':
    'La station Tau de la Baleine relève de la Fédération de l’Éridan et de ses accords de chantiers syndiqués. L’industrie de la Fédération consomme du carburant à un rythme considérable, et le tritium est tarifé en conséquence : cher. Le minerai, à l’inverse, est excédentaire et se vend sous la moyenne du secteur. Il convient d’en tenir compte dans tout manifeste.',
  'dialogue.osman_luyten.greeting.tradingBusiness': 'Parle-moi du commerce.',
  'dialogue.osman_luyten.greeting.askTip': 'Tu as des tuyaux sur le marché ?',
  'dialogue.osman_luyten.greeting.requestLoan':
    'J’ai besoin d’un prêt d’urgence.',
  'dialogue.osman_luyten.greeting.repayLoan': 'Je veux rembourser mon prêt.',
  'dialogue.osman_luyten.greeting.leave': 'Rien pour l’instant. À plus tard.',
  'dialogue.osman_luyten.trading_business':
    'Le commerce, c’est savoir lire le courant, tu vois ? Les marchés respirent : ils gonflent, se contractent, changent avec les courants. Les malins suivent les tendances, mais les plus malins les devancent. C’est pas juste acheter bas et vendre haut : c’est savoir quand la marée va tourner.',
  'dialogue.osman_luyten.trading_business.readPatterns':
    'Comment tu lis les tendances du marché ?',
  'dialogue.osman_luyten.trading_business.competition':
    'La concurrence a l’air rude.',
  'dialogue.osman_luyten.trading_business.unpredictable':
    'Les marchés peuvent être imprévisibles.',
  'dialogue.osman_luyten.trading_business.interesting':
    'Point de vue intéressant.',
  'dialogue.osman_luyten.market_knowledge':
    'Là, tu poses les bonnes questions ! Tout repose sur les contacts, les infos et le timing. Surveille les stations minières : quand elles croulent sous le minerai, les systèmes de luxe sont ta mine d’or. Les événements économiques se propagent dans le secteur comme des vagues. Prends la vague au bon moment, et elle te porte jusqu’au pays du profit.',
  'dialogue.osman_luyten.market_knowledge.askIntel':
    'Où tu trouves tes infos sur le marché ?',
  'dialogue.osman_luyten.market_knowledge.makesSense': 'Ça se tient.',
  'dialogue.osman_luyten.competition_talk':
    'La concurrence nous garde affûtés, et elle garde les marchés honnêtes. Que d’autres se fassent des crédits, ça me dérange pas : le secteur est assez grand pour tous ceux qui ont le talent. Mais les amateurs qui font plonger les prix en vendant dans la panique, ça, ça me dérange. Ça plombe les marges de tout le monde.',
  'dialogue.osman_luyten.competition_talk.askCrashes':
    'Comment tu gères les effondrements de prix ?',
  'dialogue.osman_luyten.competition_talk.fairCompetition':
    'Une concurrence loyale profite à tout le monde.',
  'dialogue.osman_luyten.competition_talk.everyoneForThemselves':
    'Chacun pour soi, moi je dis.',
  'dialogue.osman_luyten.market_intel.keepFresh':
    'Je garderai mes données à jour.',
  'dialogue.osman_luyten.price_crashes.waitOrMove':
    'Attendre ou vendre ailleurs. Malin.',
  'dialogue.osman_luyten.market_unpredictable':
    'Tu l’as dit ! Les marchés peuvent se retourner plus vite qu’un vaisseau dans un puits gravitationnel. C’est pour ça qu’il faut plusieurs cordes à son arc : une cargaison diversifiée, des routes souples, des contacts solides. Ne mets jamais tous tes crédits dans un seul coup, même s’il a l’air juteux. Le vide est plein de négociants qui l’ont appris à leurs dépens.',
  'dialogue.osman_luyten.market_unpredictable.diversify':
    'Diversifier, c’est malin.',
  'dialogue.osman_luyten.market_unpredictable.thanks': 'Bon conseil. Merci.',
  'dialogue.osman_luyten.ask_tip':
    'Bien sûr ! Toujours contente de partager un peu de sagesse du marché avec quelqu’un du métier. L’info circule dans les deux sens dans ce business : tout ce qui part finit par revenir. Voilà un truc tout chaud, tout droit sorti des réseaux commerciaux…',
  'dialogue.osman_luyten.ask_tip.worthCredits':
    'Cette info pourrait valoir un paquet de crédits.',
  'dialogue.osman_luyten.ask_tip.thanks': 'Merci pour le tuyau, Zara.',
  'dialogue.osman_luyten.request_loan.accept': 'Marché conclu. Merci, Zara.',
  'dialogue.osman_luyten.request_loan.decline':
    'Laisse-moi réfléchir à ces conditions.',
  'dialogue.osman_luyten.repay_loan.pay':
    'Voilà les crédits. Merci pour la mise de fonds.',
  'dialogue.osman_luyten.repay_loan.later':
    'Il me faut plus de temps pour réunir les crédits.',
  'dialogue.osman_luyten.greeting.family':
    'Salut, {captainNamed, select, yes {{captainName}} other {partenaire}} ! Ça fait toujours plaisir de voir la famille dans le métier. Les affaires tournent bien… et toi ? On se fait un bon paquet de crédits ensemble ?',
  'dialogue.osman_luyten.greeting.trusted':
    'Tiens, tiens ! Regarde qui revoilà. Tu as vraiment pris le coup de main pour le commerce, hein ? Alors, c’est quoi le plan aujourd’hui, l’as du commerce ?',
  'dialogue.osman_luyten.greeting.friendly':
    'Hé, ravie de te revoir ! Tu commences à vraiment sentir les marchés. J’aime ça, chez quelqu’un du métier. Qu’est-ce qui t’amène ?',
  'dialogue.osman_luyten.greeting.warm':
    'De retour pour un peu d’action, hein ? Je respecte ça. Les marchés ont été intéressants, ces temps-ci. C’est quoi, ton plan ?',
  'dialogue.osman_luyten.greeting.neutral':
    '{captainForm, select, masculine {Encore un marchand} feminine {Encore une marchande} other {Encore quelqu’un}} qui vient faire fortune dans le commerce. Le secteur a de la place pour tout le monde… si on sait ce qu’on fait. Qu’est-ce qu’il te faut ?',
  'dialogue.osman_luyten.greeting.loanDueToday':
    '*Hé, pour ce prêt : {amount, number} crédits, et c’est pour aujourd’hui. L’heure de régler, partenaire.*',
  'dialogue.osman_luyten.greeting.loanDueSoon':
    '*Petit rappel : tu me dois {amount, number} crédits, à rendre dans {days}. Laisse pas filer, hein ?*',
  'dialogue.osman_luyten.greeting.loanActive':
    '*Ah, et tu me dois toujours {amount, number} crédits. Il te reste {days} au compteur.*',
  'dialogue.osman_luyten.market_intel':
    'Deux options, {captainForm, select, masculine {mon ami} feminine {mon amie} other {partenaire}}. Tu y vas et tu lis le tableau des prix toi-même : rien ne vaut tes propres yeux. Ou tu achètes l’info à un courtier quand tu peux pas être partout à la fois. Dans les deux cas, vérifie la date. Des prix de plus de {days, plural, one {# jour} other {# jours}}, c’est plus de l’info, c’est de l’histoire.',
  'dialogue.osman_luyten.price_crashes':
    'Facile : je vends jamais en pleine chute ! Si tu déverses trop de cargaison sur un marché, le prix s’effondre. Mais les marchés guérissent : environ {percent, number} % de l’excédent se résorbe chaque jour. Par contre, si tu en inondes un assez fort, le prix reste au plancher un moment avant de remonter. Alors garde ta cargaison et laisse le marché se remettre, ou va la vendre là où on en a encore faim. Vendre dans la panique, c’est pour les amateurs.',
  'dialogue.osman_luyten.request_loan':
    'Un prêt d’urgence ? {amount, number} crédits… *se cale dans son fauteuil* Écoute, je suis passée par là : parfois les marchés te prennent à revers et il te faut du capital, vite. Je peux t’avancer les crédits, mais conditions standard : {days, number} jours, pas de rallonge. Marché conclu ?',
  'dialogue.osman_luyten.repay_loan':
    'Un remboursement ? *vérifie son registre* Exact, {amount, number} crédits. Ça fait plaisir de voir que tu tiens parole : c’est ce qui sépare les pros des amateurs, dans ce métier. Dans le commerce, la réputation, c’est tout.',
  'dialogue.osman_luyten.request_storage':
    'Entreposer ta cargaison ? Ouais, je peux arranger ça. J’ai de la place sécurisée ici, à l’avant-poste : jusqu’à {limit, number} unités, climatisée, tout le confort. Vois ça comme une courtoisie entre gens du métier. Dans ce business, faut se serrer les coudes.',
  'dialogue.osman_luyten.request_storage.confirm':
    'Ça me rendrait vraiment service.',
  'dialogue.osman_luyten.request_storage.decline':
    'Merci pour la courtoisie professionnelle.',
  'dialogue.osman_luyten.retrieve_cargo':
    'Récupérer ta cargaison ? Pas de souci{captainForm, select, masculine {, champion} feminine {, championne} other {}}. *se dirige vers l’entrepôt* Tes affaires sont bien bouclées : climatisées, sous surveillance, la totale. Je te fais transférer tout ça sur ton vaisseau. Si ta soute est à l’étroit, on peut s’arranger.',
  'dialogue.osman_luyten.retrieve_cargo.decline':
    'Je vais d’abord faire de la place.',
  'dialogue.osman_luyten.region_talk':
    'Le Pacte de Sirius. L’argent coule à flots, tu vois ? Ici, les gens achètent des années, pas des choses : les médicaments partent au prix fort. L’électronique va dans l’autre sens, pas chère, tout droit sortie de la chaîne. Lis le courant : les puces sortent, les médocs entrent.',
  'dialogue.kowalski_alpha_centauri.greeting.stationBusiness':
    '{captainRegister, select, tu {Parle-moi de la gestion de cette station.} other {Parlez-moi de la gestion de cette station.}}',
  'dialogue.kowalski_alpha_centauri.greeting.askTip':
    'Un conseil sur les opérations de la station ?',
  'dialogue.kowalski_alpha_centauri.greeting.requestLoan':
    'J’ai besoin d’un prêt d’urgence.',
  'dialogue.kowalski_alpha_centauri.greeting.repayLoan':
    'Je veux rembourser mon prêt.',
  'dialogue.kowalski_alpha_centauri.greeting.leave':
    'Rien pour l’instant. Merci, chef de station.',
  'dialogue.kowalski_alpha_centauri.station_business':
    'Faire tourner une station, ce n’est pas glorieux, mais c’est important. On garde la lumière allumée, l’air qui circule et les quais dégagés. Les négociants vont et viennent, la station reste. Ça demande de la compétence, de la discipline et du respect pour les procédures. Pas de place pour les cow-boys ni les têtes brûlées ici.',
  'dialogue.kowalski_alpha_centauri.station_business.competence':
    'La compétence, c’est ce qui compte le plus.',
  'dialogue.kowalski_alpha_centauri.station_business.standardsSafety':
    'Les normes sont essentielles à la sécurité.',
  'dialogue.kowalski_alpha_centauri.station_business.bureaucracy':
    'Ça fait beaucoup de bureaucratie.',
  'dialogue.kowalski_alpha_centauri.station_business.understand':
    'Je comprends. Merci.',
  'dialogue.kowalski_alpha_centauri.competence_matters':
    '{register, select, tu {Exactement. Ton âge, ton espèce, je m’en fiche. Tu sais t’amarrer sans érafler la coque ? Tu suis les protocoles de sécurité ? Tu paies tes frais à l’heure ? C’est ça qui compte. Ici, la compétence force le respect.} other {Exactement. Votre âge, votre espèce, je m’en fiche. Vous savez vous amarrer sans érafler la coque ? Vous suivez les protocoles de sécurité ? Vous payez vos frais à l’heure ? C’est ça qui compte. Ici, la compétence force le respect.}}',
  'dialogue.kowalski_alpha_centauri.competence_matters.professional':
    'J’essaie d’agir en pro dans toutes mes affaires.',
  'dialogue.kowalski_alpha_centauri.competence_matters.goodStandards':
    'De bonnes normes profitent à tous.',
  'dialogue.kowalski_alpha_centauri.standards_important':
    '{register, select, tu {Exact. Les normes, ce n’est pas pour te compliquer la vie : c’est pour garder les gens en vie. J’ai vu trop d’accidents dus à des procédures bâclées, des amarrages précipités, des contrôles de sécurité ignorés. Chaque règlement ici est écrit avec le sang de quelqu’un. Souviens-t’en.} other {Exact. Les normes, ce n’est pas pour vous compliquer la vie : c’est pour garder les gens en vie. J’ai vu trop d’accidents dus à des procédures bâclées, des amarrages précipités, des contrôles de sécurité ignorés. Chaque règlement ici est écrit avec le sang de quelqu’un. Souvenez-vous-en.}}',
  'dialogue.kowalski_alpha_centauri.standards_important.neverThought':
    'Je ne l’avais jamais vu sous cet angle.',
  'dialogue.kowalski_alpha_centauri.standards_important.safetyFirst':
    'La sécurité doit toujours passer en premier.',
  'dialogue.kowalski_alpha_centauri.bureaucracy_response':
    '{register, select, tu {De la bureaucratie ? *plisse les yeux* C’est comme ça que les amateurs appellent les procédures. Le jour où ton support vital lâche et qu’il te faut un amarrage d’urgence, tu la béniras, notre « bureaucratie ». C’est elle qui fait tourner cette station quand tout le reste part en vrille.} other {De la bureaucratie ? *plisse les yeux* C’est comme ça que les amateurs appellent les procédures. Le jour où votre support vital lâche et qu’il vous faut un amarrage d’urgence, vous la bénirez, notre « bureaucratie ». C’est elle qui fait tourner cette station quand tout le reste part en vrille.}}',
  'dialogue.kowalski_alpha_centauri.bureaucracy_response.apologize':
    '{captainRegister, select, tu {Tu as raison. Je retire ce que j’ai dit.} other {Vous avez raison. Je retire ce que j’ai dit.}}',
  'dialogue.kowalski_alpha_centauri.bureaucracy_response.notDismissive':
    'Je ne voulais pas manquer de respect.',
  'dialogue.kowalski_alpha_centauri.bureaucracy_response.redTape':
    'Ça fait quand même beaucoup de paperasse.',
  'dialogue.kowalski_alpha_centauri.ask_tip':
    'Un conseil sur les opérations de la station ? D’accord. Vingt ans que je dirige des stations : j’ai appris deux ou trois choses sur l’efficacité. Voilà de quoi mieux travailler avec le personnel de station…',
  'dialogue.kowalski_alpha_centauri.ask_tip.useful':
    'Cette information est très utile.',
  'dialogue.kowalski_alpha_centauri.ask_tip.thanks': 'Merci pour le conseil.',
  'dialogue.kowalski_alpha_centauri.request_loan.accept':
    'J’accepte ces conditions.',
  'dialogue.kowalski_alpha_centauri.request_loan.consider':
    'Je vais d’abord réfléchir aux conditions.',
  'dialogue.kowalski_alpha_centauri.repay_loan.pay':
    'Voici les crédits. Merci pour le prêt.',
  'dialogue.kowalski_alpha_centauri.repay_loan.later':
    'Il me faut plus de temps pour réunir la somme.',
  'dialogue.kowalski_alpha_centauri.greeting.family':
    'Tiens, regarde qui revoilà ! {captainForm, select, masculine {Tu as prouvé que tu étais un vrai professionnel} feminine {Tu as prouvé que tu étais une vraie professionnelle} other {Tu as prouvé ton professionnalisme}}, {captainNamed, select, yes {{captainName}} other {capitaine}}. Cette station tourne mieux avec des gens comme toi. Qu’est-ce qu’il te faut ?',
  'dialogue.kowalski_alpha_centauri.greeting.trusted':
    'Content de vous revoir, capitaine. Votre approche professionnelle des opérations de la station est notée. Que puis-je faire pour vous aujourd’hui ?',
  'dialogue.kowalski_alpha_centauri.greeting.friendly':
    'On vous voit souvent, ici. J’apprécie les négociants qui suivent les procédures et respectent la station. Qu’est-ce qui vous amène ?',
  'dialogue.kowalski_alpha_centauri.greeting.warm':
    'Encore vous, à ce que je vois. Vous apprenez comment ça marche, ici. C’est bien. Qu’est-ce qu’il vous faut ?',
  'dialogue.kowalski_alpha_centauri.greeting.neutral':
    '{captainForm, select, masculine {Encore un négociant} feminine {Encore une négociante} other {Encore un vaisseau marchand}}. Frais d’amarrage réglés ? Bien. Restons professionnels et on n’aura pas de problème. Vous venez pour quoi ?',
  'dialogue.kowalski_alpha_centauri.greeting.loanDueToday':
    '{register, select, tu {*Ton prêt de {amount, number} crédits arrive à échéance aujourd’hui, capitaine. Le règlement de la station exige le remboursement avant la fin de la journée.*} other {*Votre prêt de {amount, number} crédits arrive à échéance aujourd’hui, capitaine. Le règlement de la station exige le remboursement avant la fin de la journée.*}}',
  'dialogue.kowalski_alpha_centauri.greeting.loanDueSoon':
    '{register, select, tu {*Rappel : ton prêt de {amount, number} crédits arrive à échéance dans {days}. Règlement de la station : pas de prolongation.*} other {*Rappel : votre prêt de {amount, number} crédits arrive à échéance dans {days}. Règlement de la station : pas de prolongation.*}}',
  'dialogue.kowalski_alpha_centauri.greeting.loanActive':
    '*Prêt en cours : {amount, number} crédits, encore {days} selon le règlement de la station.*',
  'dialogue.kowalski_alpha_centauri.request_loan':
    '{register, select, tu {Un prêt d’urgence ? {amount, number} crédits… *consulte les registres* Ton dossier montre de la compétence et de la fiabilité. Je peux autoriser l’avance, mais j’attends le remboursement sous {days, number} jours. Règlement de la station : pas d’exception.} other {Un prêt d’urgence ? {amount, number} crédits… *consulte les registres* Votre dossier montre de la compétence et de la fiabilité. Je peux autoriser l’avance, mais j’attends le remboursement sous {days, number} jours. Règlement de la station : pas d’exception.}}',
  'dialogue.kowalski_alpha_centauri.repay_loan':
    '{register, select, tu {Remboursement enregistré. *consulte les registres de la station* {amount, number} crédits, comme convenu. Ta ponctualité à honorer tes obligations est notée. C’est ce genre de conduite professionnelle qui fait tourner la station.} other {Remboursement enregistré. *consulte les registres de la station* {amount, number} crédits, comme convenu. Votre ponctualité à honorer vos obligations est notée. C’est ce genre de conduite professionnelle qui fait tourner la station.}}',
  'dialogue.kowalski_alpha_centauri.request_storage':
    'De l’entreposage ? Nous avons un stockage sécurisé pour les négociants établis. Jusqu’à {limit, number} unités dans notre entrepôt sous douane. Un service professionnel pour des pros. Protocoles de sécurité standard.',
  'dialogue.kowalski_alpha_centauri.request_storage.confirm':
    'Ce serait très utile.',
  'dialogue.kowalski_alpha_centauri.request_storage.decline':
    'J’apprécie ce service professionnel.',
  'dialogue.kowalski_alpha_centauri.retrieve_cargo':
    '{register, select, tu {Demande de retrait traitée. *consulte l’inventaire de la station* Tes articles sont en sécurité dans l’entrepôt sous douane, selon les protocoles standard. Transfert vers ton vaisseau en cours. Le transfert reste limité par la place disponible dans ta soute.} other {Demande de retrait traitée. *consulte l’inventaire de la station* Vos articles sont en sécurité dans l’entrepôt sous douane, selon les protocoles standard. Transfert vers votre vaisseau en cours. Le transfert reste limité par la place disponible dans votre soute.}}',
  'dialogue.kowalski_alpha_centauri.retrieve_cargo.decline':
    'Je vais d’abord faire de la place dans ma soute.',
  'dialogue.kowalski_alpha_centauri.region_talk':
    'Amas du Centaure. Des fermes de la frontière, surtout. On fait pousser plus de céréales qu’on n’en mange, et ça fait un peu baisser le prix. L’électronique, c’est l’inverse. Tout ce qui a un circuit vient d’ailleurs, et on nous fait payer le voyage.',
  'dialogue.liu_wolf359.greeting.gamblingTalk': 'Parle-moi du business du jeu.',
  'dialogue.liu_wolf359.greeting.askTip':
    'T’as des tuyaux pour prendre des risques ?',
  'dialogue.liu_wolf359.greeting.requestLoan':
    'J’ai besoin d’un prêt d’urgence.',
  'dialogue.liu_wolf359.greeting.repayLoan': 'Je veux rembourser mon prêt.',
  'dialogue.liu_wolf359.greeting.leave':
    'Rien pour l’instant. À la prochaine, Lucky.',
  'dialogue.liu_wolf359.gambling_talk':
    'Le jeu ? Nan, ça, c’est le mot des amateurs. Moi, je préfère « évaluation calculée du risque avec potentiel de profit ». Tu vois, la plupart des gens jouent la sécurité : petites mises, coups sûrs, rendements réguliers. Mais le vrai fric ? Il est dans les cotes auxquelles tout le monde a trop la trouille de toucher. Gros risque, gros gain, et que ça saute !',
  'dialogue.liu_wolf359.gambling_talk.philosophy':
    'C’est quoi ta philosophie du risque ?',
  'dialogue.liu_wolf359.gambling_talk.calculateOdds':
    'Comment tu calcules les cotes ?',
  'dialogue.liu_wolf359.gambling_talk.preferSafe':
    'Moi, je préfère les placements plus sûrs.',
  'dialogue.liu_wolf359.gambling_talk.interesting': 'Point de vue intéressant.',
  'dialogue.liu_wolf359.risk_philosophy':
    'Ma philosophie ? Simple : l’argent qui a peur rapporte rien. Faut accepter de tout perdre pour gagner gros. Mais attention, le truc, c’est que c’est pas une question d’imprudence. C’est savoir quand le paquet est truqué en ta faveur, et avoir les tripes de faire tapis au bon moment.',
  'dialogue.liu_wolf359.risk_philosophy.rightMoment':
    'Comment tu sais que c’est le bon moment ?',
  'dialogue.liu_wolf359.risk_philosophy.courage': 'Faut du cran.',
  'dialogue.liu_wolf359.risk_philosophy.goBroke': 'Bon moyen de tout perdre.',
  'dialogue.liu_wolf359.right_moment':
    'Ha ! Personne sonne la cloche, {captainForm, select, masculine {gamin} feminine {gamine} other {partenaire}}. Ça se lit. Compte ce que tu sais, devine ce qu’ils savent, et regarde qui transpire. Quand les cotes sont bonnes et que personne l’a encore remarqué : c’est ton moment. Si tout le monde en parle déjà, t’arrives trop tard à la table.',
  'dialogue.liu_wolf359.right_moment.earlyOrOut':
    'Arriver tôt, ou pas du tout.',
  'dialogue.liu_wolf359.odds_discussion':
    'Calculer les cotes ? C’est là que la plupart se plantent : ils regardent que les chiffres. Mais les vraies cotes comptent des choses qui se mesurent pas : le désespoir, l’avidité, la peur, le timing. Une livraison qui a l’air perdue d’avance sur le papier peut valoir de l’or si tu sais que les bonnes personnes commencent à désespérer.',
  'dialogue.liu_wolf359.odds_discussion.information':
    'L’information fait partie de l’équation.',
  'dialogue.liu_wolf359.odds_discussion.psychology':
    'La psychologie compte autant que les maths.',
  'dialogue.liu_wolf359.odds_discussion.numbers':
    'Les chiffres mentent pas, pourtant.',
  'dialogue.liu_wolf359.safe_investments':
    'Des placements sûrs ? *glousse* Bien sûr, tu toucheras tes 3 % de rendement, tu dormiras sur tes deux oreilles et tu prendras une retraite peinarde à 70 ans. Mais pendant que tu joues la sécurité, quelqu’un d’autre rafle le gros lot. La vie est un pari, de toute façon : autant qu’il soit intéressant.',
  'dialogue.liu_wolf359.safe_investments.moreChances':
    'Je devrais peut-être prendre plus de risques.',
  'dialogue.liu_wolf359.safe_investments.bothApproaches':
    'Les deux approches ont du bon.',
  'dialogue.liu_wolf359.safe_investments.steadyReturns':
    'Je m’en tiens aux rendements réguliers.',
  'dialogue.liu_wolf359.ask_tip':
    'Un tuyau pour prendre des risques ? Oh, j’en ai plein ! Tu vois, la plupart des marchands voient petit : ils ont peur de miser gros quand les cartes sont chaudes. Mais voilà un truc qui pourrait changer ta façon de voir les occasions…',
  'dialogue.liu_wolf359.ask_tip.worthCredits':
    'Ça pourrait valoir un paquet de crédits.',
  'dialogue.liu_wolf359.ask_tip.thanks':
    'Merci pour la sagesse du joueur, Lucky.',
  'dialogue.liu_wolf359.request_loan.accept':
    'Marché conclu. Merci pour la mise, Lucky.',
  'dialogue.liu_wolf359.request_loan.thinkOdds':
    'Laisse-moi d’abord réfléchir à ces cotes.',
  'dialogue.liu_wolf359.repay_loan.pay':
    'Voilà les crédits. Merci pour la mise.',
  'dialogue.liu_wolf359.repay_loan.later':
    'Il me faut plus de temps pour réunir la somme.',
  'dialogue.liu_wolf359.greeting.family':
    'Hé, {captainForm, select, masculine {le flambeur} feminine {la flambeuse} other {l’as des tables}} ! Te revoilà à ma table. T’as maintenant le cran de jouer dans la cour des grands. Qu’est-ce qu’on joue aujourd’hui, {captainNamed, select, yes {{captainName}} other {partenaire}} ?',
  'dialogue.liu_wolf359.greeting.trusted':
    'Tiens, tiens ! Regarde qui a appris à jouer les probabilités. Tu y prends vraiment goût, au jeu, pas vrai ? Qu’est-ce qui t’amène dans le coin de Lucky ?',
  'dialogue.liu_wolf359.greeting.friendly':
    'Salut, l’artiste ! Ça fait plaisir de voir quelqu’un qui a pas peur de tenter sa chance. La maison gagne toujours, mais les joueurs malins savent quand miser gros. C’est quoi, ton coup ?',
  'dialogue.liu_wolf359.greeting.warm':
    'De retour pour un peu d’action, hein ? J’aime ça. La fortune sourit aux audacieux, comme on dit. Qu’est-ce que Lucky peut faire pour toi ?',
  'dialogue.liu_wolf359.greeting.neutral':
    '{captainForm, select, masculine {Un nouveau joueur} feminine {Une nouvelle joueuse} other {Une nouvelle tête}} à la table. Reste à savoir : tu viens jouer, ou juste regarder depuis la touche ? C’est quoi, ton jeu, capitaine ?',
  'dialogue.liu_wolf359.greeting.loanDueToday':
    '*À propos de la mise que je t’ai avancée : {amount, number} crédits, à rendre aujourd’hui, et la maison encaisse toujours. L’heure de régler, partenaire.*',
  'dialogue.liu_wolf359.greeting.loanDueSoon':
    '*Petit rappel pour ta mise : {amount, number} crédits à rendre dans {days}. Laisse pas courir trop longtemps, hein ?*',
  'dialogue.liu_wolf359.greeting.loanActive':
    '*Ah, et tu me dois toujours {amount, number} crédits sur cette mise. Il te reste {days} au compteur.*',
  'dialogue.liu_wolf359.request_loan':
    'Un prêt d’urgence ? *se cale dans son fauteuil* {amount, number} crédits… Ça, c’est intéressant. La plupart des gens viennent me voir pour une mise, pas pour un prêt. Mais j’aime ton style : parfois faut doubler la mise quand t’es à court de jetons. {days, number} jours pour rembourser, conditions standard. Tu suis ?',
  'dialogue.liu_wolf359.repay_loan':
    'Un remboursement ? *sourit et vérifie son registre* {amount, number} crédits, pile à l’heure. J’aime les joueurs qui savent quand encaisser et régler leurs dettes. Ça montre que tu comprends le jeu : c’est pas que les gros gains, c’est rester dans la partie.',
  'dialogue.liu_wolf359.request_storage':
    'Entreposer ta cargaison ? Pas de problème, l’artiste. J’ai de la place sécurisée dans l’arrière-salle : jusqu’à {limit, number} unités, à l’abri des chapardeurs et des regards indiscrets. Vois ça comme un service entre joueurs. Faut parfois planquer ses gains avant la prochaine grosse partie, pas vrai ?',
  'dialogue.liu_wolf359.request_storage.confirm':
    'Ça m’aiderait vraiment dans mon jeu.',
  'dialogue.liu_wolf359.request_storage.decline':
    'Merci. Entre joueurs, on se serre les coudes.',
  'dialogue.liu_wolf359.retrieve_cargo':
    'Récupérer ton magot ? *file vers l’arrière-salle* Pas de souci, partenaire. Tes marchandises sont sous clé : mieux gardées que dans la plupart des banques, et deux fois plus discrètement. Je te fais transférer ta cargaison sur ton vaisseau. Si ta soute déborde, on s’arrangera pour les détails.',
  'dialogue.liu_wolf359.retrieve_cargo.decline':
    'Je vais d’abord faire de la place.',
  'dialogue.liu_wolf359.region_talk':
    'Le Pacte de Sirius, la table des gros joueurs ! Des richards qui veulent vivre éternellement, et qui rallongent la mise sur les médicaments pour essayer. L’électronique ? Au rabais, ils en sortent à la pelle. Une remise sur les puces, un pourboire sur le remède. C’est la règle de la maison.',
};

export default FR;
