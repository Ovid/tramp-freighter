/**
 * @fileoverview French dialogue of Marcus Cole, Father Okonkwo, and Captain
 * Vasquez. Cole says vous with cold politeness and Okonkwo a warm vous, but both
 * say tu to family; Vasquez, an old spacer, always says tu. Vasquez is they/them
 * in English: the French names them rather than use il or elle.
 */

/** @type {Partial<Record<import('../en/index.js').MessageKey, string>>} */
const FR = {
  'dialogue.cole_sol.greeting.debtCleared':
    '{register, select, tu {Tu m’as surpris. La plupart n’arrivent jamais jusque-là. Ton compte affiche zéro. Je ne t’en croyais pas capable.} other {Vous m’avez surpris{captainForm, select, masculine {, monsieur} feminine {, madame} other {}}. La plupart n’arrivent jamais jusque-là. Votre compte affiche zéro. Je ne vous en croyais pas capable.}}',
  'dialogue.cole_sol.greeting.heatCritical':
    '{register, select, tu {Tu sais pourquoi je suis là. Fini les jeux. Fini les excuses. Tu feras exactement ce que je dis, ou je récupérerai mon investissement par d’autres moyens. Assieds-toi.} other {Vous savez pourquoi je suis là{captainForm, select, masculine {, monsieur} feminine {, madame} other {}}. Fini les jeux. Fini les excuses. Vous ferez exactement ce que je dis, ou je récupérerai mon investissement par d’autres moyens. Asseyez-vous.}}',
  'dialogue.cole_sol.greeting.heatHighNeutral':
    '{register, select, tu {Le temps t’est compté. J’ai été patient. Plus que patient. Mais la patience a un prix, et le tien arrive à échéance. J’ai un travail pour toi.} other {Le temps vous est compté{captainForm, select, masculine {, monsieur} feminine {, madame} other {}}. J’ai été patient. Plus que patient. Mais la patience a un prix, et le vôtre arrive à échéance. J’ai un travail pour vous.}}',
  'dialogue.cole_sol.greeting.heatHigh':
    '{register, select, tu {{captainForm, select, masculine {Je t’avais prévenu. Je t’avais prévenu} feminine {Je t’avais prévenue. Je t’avais prévenue} other {J’ai été clair. J’ai été clair}}, et tu n’as pas écouté. Désormais, nous faisons les choses à ma manière. J’ai un travail pour toi, et tu vas l’accepter.} other {{captainForm, select, masculine {Je vous avais prévenu. Je vous avais prévenu} feminine {Je vous avais prévenue. Je vous avais prévenue} other {J’ai été clair. J’ai été clair}}, et vous n’avez pas écouté. Désormais, nous faisons les choses à ma manière. J’ai un travail pour vous, et vous allez l’accepter.}}',
  'dialogue.cole_sol.greeting.heatMediumWarm':
    '{register, select, tu {J’ai observé tes chiffres. Tu as du potentiel, mais la trajectoire de ta dette m’inquiète. Ne m’oblige pas à revoir les conditions.} other {J’ai observé vos chiffres{captainForm, select, masculine {, monsieur} feminine {, madame} other {}}. Vous avez du potentiel, mais la trajectoire de votre dette m’inquiète. Ne m’obligez pas à revoir les conditions.}}',
  'dialogue.cole_sol.greeting.heatMediumNeutral':
    '{register, select, tu {Je vois une tendance se dessiner sur ton compte. Elle ne me plaît pas. Nous devons parler de ton calendrier de remboursement.} other {Je vois une tendance se dessiner sur votre compte{captainForm, select, masculine {, monsieur} feminine {, madame} other {}}. Elle ne me plaît pas. Nous devons parler de votre calendrier de remboursement.}}',
  'dialogue.cole_sol.greeting.heatMedium':
    '{register, select, tu {Ton compte évolue dans la mauvaise direction. Je remarque ces choses-là. Je remarque tout. Parlons de tes obligations.} other {Votre compte évolue dans la mauvaise direction{captainForm, select, masculine {, monsieur} feminine {, madame} other {}}. Je remarque ces choses-là. Je remarque tout. Parlons de vos obligations.}}',
  'dialogue.cole_sol.greeting.heatLowWarm':
    '{register, select, tu {Ah, {captainForm, select, masculine {mon client le plus fiable} feminine {ma cliente la plus fiable} other {mon meilleur dossier}}. Ton compte est en ordre. En quoi puis-je t’être utile aujourd’hui ?} other {Ah, {captainForm, select, masculine {mon client le plus fiable} feminine {ma cliente la plus fiable} other {mon meilleur dossier}}. Votre compte est en ordre. En quoi puis-je vous être utile aujourd’hui ?}}',
  'dialogue.cole_sol.greeting.heatLowNeutral':
    '{register, select, tu {Tu es à l’heure. J’apprécie cela chez ceux qui me doivent de l’argent. Qu’est-ce qui t’amène à mon bureau ?} other {Vous êtes à l’heure{captainForm, select, masculine {, monsieur} feminine {, madame} other {}}. J’apprécie cela chez ceux qui me doivent de l’argent. Qu’est-ce qui vous amène à mon bureau ?}}',
  'dialogue.cole_sol.greeting.heatLowCold':
    '{register, select, tu {Ta dette reste impayée. J’ose espérer que tu m’apportes de bonnes nouvelles.} other {Votre dette reste impayée{captainForm, select, masculine {, monsieur} feminine {, madame} other {}}. J’ose espérer que vous m’apportez de bonnes nouvelles.}}',
  'dialogue.cole_sol.greeting.heatLow':
    '{register, select, tu {Tu ne manques pas d’aplomb pour te montrer ici. J’espère pour toi qu’il s’agit d’un paiement.} other {Vous ne manquez pas d’aplomb pour vous montrer ici{captainForm, select, masculine {, monsieur} feminine {, madame} other {}}. J’espère pour vous qu’il s’agit d’un paiement.}}',
  'dialogue.cole_sol.greeting.askOpportunity':
    '{captainRegister, select, tu {Tu disais que quelque chose pourrait valoir le détour ?} other {Vous disiez que quelque chose pourrait valoir le détour ?}}',
  'dialogue.cole_sol.greeting.aboutDebt': 'À propos de ma dette…',
  'dialogue.cole_sol.greeting.askTip': 'Un conseil financier pour moi ?',
  'dialogue.cole_sol.greeting.discussBusiness':
    'Je voulais parler d’opportunités d’affaires.',
  'dialogue.cole_sol.greeting.whatJob': 'Quel genre de travail ?',
  'dialogue.cole_sol.greeting.listening':
    '{captainRegister, select, tu {Je t’écoute.} other {Je vous écoute.}}',
  'dialogue.cole_sol.greeting.leave': 'Je ne faisais que passer. Je m’en vais.',
  'dialogue.cole_sol.debt_talk.critical':
    '{register, select, tu {Ta dette n’est plus un sujet de négociation. C’est un fait. Et les faits ont des conséquences. La seule question est de savoir si ces conséquences joueront pour toi ou contre toi.} other {Votre dette n’est plus un sujet de négociation. C’est un fait. Et les faits ont des conséquences. La seule question est de savoir si ces conséquences joueront pour vous ou contre vous.}}',
  'dialogue.cole_sol.debt_talk.highNeutral':
    '{register, select, tu {Ton solde grimpe pendant que tes paiements stagnent. J’ai été plus que juste. Ne prends pas mon calme pour de la faiblesse.} other {Votre solde grimpe pendant que vos paiements stagnent. J’ai été plus que juste. Ne prenez pas mon calme pour de la faiblesse.}}',
  'dialogue.cole_sol.debt_talk.high':
    '{register, select, tu {Ton solde grimpe. Tes paiements, non. J’ai été plus que juste. Ne prends pas mon calme pour de la faiblesse.} other {Votre solde grimpe. Vos paiements, non. J’ai été plus que juste. Ne prenez pas mon calme pour de la faiblesse.}}',
  'dialogue.cole_sol.debt_talk.medium':
    '{register, select, tu {Les conditions étaient claires quand tu as signé. Les intérêts courent. Les paiements sont attendus. Je te suggère d’établir tes priorités en conséquence.} other {Les conditions étaient claires quand vous avez signé. Les intérêts courent. Les paiements sont attendus. Je vous suggère d’établir vos priorités en conséquence.}}',
  'dialogue.cole_sol.debt_talk.lowWarm':
    '{register, select, tu {Ton compte est à jour. Les conditions restent celles convenues. Continue à payer régulièrement et nous n’aurons aucune difficulté.} other {Votre compte est à jour. Les conditions restent celles convenues. Continuez à payer régulièrement et nous n’aurons aucune difficulté.}}',
  'dialogue.cole_sol.debt_talk.lowNeutral':
    '{register, select, tu {Cent mille crédits. Plus les intérêts. Les conditions étaient claires quand tu as signé. J’attends des paiements réguliers. Faire défaut serait… malavisé.} other {Cent mille crédits. Plus les intérêts. Les conditions étaient claires quand vous avez signé. J’attends des paiements réguliers. Faire défaut serait… malavisé.}}',
  'dialogue.cole_sol.debt_talk.low':
    '{register, select, tu {Ta dette est considérable et ton historique de paiement laisse à désirer. Je te conseille d’en faire une priorité. Je ne suis pas un homme patient.} other {Votre dette est considérable et votre historique de paiement laisse à désirer. Je vous conseille d’en faire une priorité. Je ne suis pas un homme patient.}}',
  'dialogue.cole_sol.debt_talk.moreTime':
    'Il me faut plus de temps pour payer.',
  'dialogue.cole_sol.debt_talk.defiant':
    '{captainRegister, select, tu {Je paierai quand je pourrai. Ne me menace pas.} other {Je paierai quand je pourrai. Ne me menacez pas.}}',
  'dialogue.cole_sol.debt_talk.working': 'Je comprends. J’y travaille.',
  'dialogue.cole_sol.payment_plan':
    '{register, select, tu {Le temps, c’est de l’argent. Mon argent. Cela dit, je ne suis pas déraisonnable. Continue à commercer. Paie régulièrement. Montre des progrès. Je sais être patient avec ceux qui font preuve de bonne foi.} other {Le temps, c’est de l’argent. Mon argent. Cela dit, je ne suis pas déraisonnable. Continuez à commercer. Payez régulièrement. Montrez des progrès. Je sais être patient avec ceux qui font preuve de bonne foi.}}',
  'dialogue.cole_sol.payment_plan.thanks':
    '{captainRegister, select, tu {Merci de ta compréhension.} other {Merci de votre compréhension.}}',
  'dialogue.cole_sol.payment_plan.doBest': 'Je ferai de mon mieux.',
  'dialogue.cole_sol.defiant_response.heated':
    '{register, select, tu {De l’insolence. Comme c’est rafraîchissant. Et comme c’est stupide. Tu sembles oublier qui tient le registre. Un seul appel de ma part, et chaque station du secteur gèle tes comptes. Choisis tes prochains mots avec le plus grand soin.} other {De l’insolence. Comme c’est rafraîchissant. Et comme c’est stupide. Vous semblez oublier qui tient le registre. Un seul appel de ma part, et chaque station du secteur gèle vos comptes. Choisissez vos prochains mots avec le plus grand soin.}}',
  'dialogue.cole_sol.defiant_response.neutral':
    '{register, select, tu {Des menaces ? Je m’en tiens aux faits. Fait : tu me dois de l’argent. Fait : j’ai des ressources qui te manquent. Fait : la coopération nous sert mieux tous les deux que l’affrontement. Réfléchis bien à ta position.} other {Des menaces ? Je m’en tiens aux faits. Fait : vous me devez de l’argent. Fait : j’ai des ressources qui vous manquent. Fait : la coopération nous sert mieux tous les deux que l’affrontement. Réfléchissez bien à votre position.}}',
  'dialogue.cole_sol.defiant_response.cold':
    '{register, select, tu {Des menaces ? De ta part ? J’ai ruiné des hommes qui avaient plus de crédits et plus de relations que tu n’en auras jamais. La coopération est ta seule option viable. Médite cela.} other {Des menaces ? De votre part ? J’ai ruiné des hommes qui avaient plus de crédits et plus de relations que vous n’en aurez jamais. La coopération est votre seule option viable. Méditez cela.}}',
  'dialogue.cole_sol.defiant_response.apologize':
    '{captainRegister, select, tu {Tu as raison. Je te présente mes excuses.} other {Vous avez raison. Je vous présente mes excuses.}}',
  'dialogue.cole_sol.defiant_response.remember': 'Je m’en souviendrai.',
  'dialogue.cole_sol.business':
    'Les affaires. Bien. J’apprécie la franchise. J’ai des relations dans tout le secteur. Des informations. Des opportunités. Au bon client, je peux offrir… quelques orientations.',
  'dialogue.cole_sol.business.whatOpportunities': 'Quel genre d’opportunités ?',
  'dialogue.cole_sol.business.anotherTime': 'Une autre fois, peut-être.',
  'dialogue.cole_sol.business_details':
    'Renseignements de marché. Manifestes de cargaison. Calendriers d’expédition. Le savoir, bien appliqué, c’est du profit. Bien entendu, de tels services exigent de la confiance. Et la confiance se mérite.',
  'dialogue.cole_sol.business_details.earnTrust':
    'Comment gagner cette confiance ?',
  'dialogue.cole_sol.business_details.keepInMind': 'Je le garderai à l’esprit.',
  'dialogue.cole_sol.earning_trust':
    '{register, select, tu {Simplement. Respecte chaque échéance. Rembourse ce que tu dois — je remarque chaque crédit, et je remarque davantage quand le solde atteint zéro. Manque une échéance, ou refuse un service quand je t’en demande un, et je le remarque aussi. La confiance est un registre, Capitaine. Garde le tien dans le vert.} other {Simplement. Respectez chaque échéance. Remboursez ce que vous devez — je remarque chaque crédit, et je remarque davantage quand le solde atteint zéro. Manquez une échéance, ou refusez un service quand je vous en demande un, et je le remarque aussi. La confiance est un registre, Capitaine. Gardez le vôtre dans le vert.}}',
  'dialogue.cole_sol.earning_trust.understood':
    'Compris. Payer à temps, tenir parole.',
  'dialogue.cole_sol.ask_tip':
    '{register, select, tu {Un conseil financier ? Soit. La gestion du crédit est un art que peu de marchands maîtrisent. La dette est un outil — dangereux entre de mauvaises mains, puissant quand on sait s’en servir. Voici de quoi améliorer ta situation financière…} other {Un conseil financier ? Soit. La gestion du crédit est un art que peu de marchands maîtrisent. La dette est un outil — dangereux entre de mauvaises mains, puissant quand on sait s’en servir. Voici de quoi améliorer votre situation financière…}}',
  'dialogue.cole_sol.ask_tip.valuable': 'Un conseil précieux. Merci.',
  'dialogue.cole_sol.ask_tip.consider': 'J’y réfléchirai. Merci.',
  'dialogue.cole_sol.cole_threat':
    '{register, select, tu {Une livraison. Assez simple pour quelqu’un de tes… capacités. Un colis doit atteindre une destination précise dans un délai précis. Mène-la à bien, et je réduis ta dette. Refuse, et ta situation deviendra nettement moins confortable.} other {Une livraison. Assez simple pour quelqu’un de vos… capacités. Un colis doit atteindre une destination précise dans un délai précis. Menez-la à bien, et je réduis votre dette. Refusez, et votre situation deviendra nettement moins confortable.}}',
  'dialogue.cole_sol.cole_threat.take': 'J’accepte le travail.',
  'dialogue.cole_sol.cole_threat.refuse':
    'Je ne fais de commissions pour personne.',
  'dialogue.cole_sol.cole_threat.details': 'Quels sont les détails ?',
  'dialogue.cole_sol.comply':
    '{register, select, tu {Bien. Le pragmatisme te va bien. Consulte tes missions en cours pour les détails. Livre à temps et en totalité. Pas de questions sur le contenu. Pas de détours. Nous nous comprenons.} other {Bien. Le pragmatisme vous va bien. Consultez vos missions en cours pour les détails. Livrez à temps et en totalité. Pas de questions sur le contenu. Pas de détours. Nous nous comprenons.}}',
  'dialogue.cole_sol.comply.understood': 'Compris.',
  'dialogue.cole_sol.comply.willDeliver':
    '{captainRegister, select, tu {Tu auras ta livraison.} other {Vous aurez votre livraison.}}',
  'dialogue.cole_sol.refuse_job':
    '{register, select, tu {Refuser un travail de son créancier. Audacieux. Stupide, mais audacieux. L’offre tient toujours. Elle ne s’améliorera pas avec le temps. Ton solde non plus. Réfléchis bien avant que je perde le peu de patience qu’il me reste.} other {Refuser un travail de son créancier. Audacieux. Stupide, mais audacieux. L’offre tient toujours. Elle ne s’améliorera pas avec le temps. Votre solde non plus. Réfléchissez bien avant que je perde le peu de patience qu’il me reste.}}',
  'dialogue.cole_sol.refuse_job.willDo': 'Bon. Je vais le faire.',
  'dialogue.cole_sol.refuse_job.saidNo': 'J’ai dit non.',
  'dialogue.cole_sol.cole_demand':
    '{register, select, tu {Ce n’est pas une demande. Ce n’est pas une négociation. Tu as un colis à livrer. Tu le livreras. La destination et le délai ne sont pas négociables. Échoue, et je commence à liquider tes biens. À commencer par ton vaisseau.} other {Ce n’est pas une demande. Ce n’est pas une négociation. Vous avez un colis à livrer. Vous le livrerez. La destination et le délai ne sont pas négociables. Échouez, et je commence à liquider vos biens. À commencer par votre vaisseau.}}',
  'dialogue.cole_sol.cole_demand.willHandle': 'Je comprends. Je m’en occupe.',
  'dialogue.cole_sol.cole_demand.cannotTakeShip':
    '{captainRegister, select, tu {Tu ne peux pas prendre mon vaisseau.} other {Vous ne pouvez pas prendre mon vaisseau.}}',
  'dialogue.cole_sol.comply_demand.neutral':
    '{register, select, tu {Nous avons un passé, toi et moi. Ce passé est la seule raison pour laquelle tu as encore le choix. Ne gâche pas cette chance. Consulte tes missions en cours. Va.} other {Nous avons un passé, vous et moi. Ce passé est la seule raison pour laquelle vous avez encore le choix. Ne gâchez pas cette chance. Consultez vos missions en cours. Allez.}}',
  'dialogue.cole_sol.comply_demand.cold':
    '{register, select, tu {Ta dette m’appartient. Ton emploi du temps m’appartient. Tant que ce solde n’affiche pas zéro, tes priorités m’appartiennent. Consulte tes missions en cours. Maintenant, quitte mon bureau et fais le travail.} other {Votre dette m’appartient. Votre emploi du temps m’appartient. Tant que ce solde n’affiche pas zéro, vos priorités m’appartiennent. Consultez vos missions en cours. Maintenant, quittez mon bureau et faites le travail.}}',
  'dialogue.cole_sol.comply_demand.done':
    '{captainRegister, select, tu {Considère que c’est fait.} other {Considérez que c’est fait.}}',
  'dialogue.cole_sol.debt_cleared':
    '{register, select, tu {Maintenant que ton ardoise est effacée, je vais te confier quelque chose. Une ingénieure travaille depuis l’Étoile de Barnard. Technologie de saut expérimentale. Cela pourrait mériter ton attention, maintenant que tu es libre.} other {Maintenant que votre ardoise est effacée, je vais vous confier quelque chose. Une ingénieure travaille depuis l’Étoile de Barnard. Technologie de saut expérimentale. Cela pourrait mériter votre attention, maintenant que vous êtes libre.}}',
  'dialogue.cole_sol.debt_cleared.aboutEngineer':
    '{captainRegister, select, tu {Dis-m’en plus sur cette ingénieure.} other {Dites-m’en plus sur cette ingénieure.}}',
  'dialogue.cole_sol.debt_cleared.futureBusiness':
    'Des affaires à venir entre nous ?',
  'dialogue.cole_sol.debt_cleared.done': 'Bien. Nous en avons terminé.',
  'dialogue.cole_sol.tanaka_detail':
    '{register, select, tu {Elle s’appelle Tanaka. Elle travaille depuis l’Étoile de Barnard. Obsédée par un projet expérimental de propulseur de saut. Toujours à la recherche de pilotes pour des essais en conditions réelles. Il pourrait être utile de te présenter.} other {Elle s’appelle Tanaka. Elle travaille depuis l’Étoile de Barnard. Obsédée par un projet expérimental de propulseur de saut. Toujours à la recherche de pilotes pour des essais en conditions réelles. Il pourrait être utile de vous présenter.}}',
  'dialogue.cole_sol.tanaka_detail.lookInto': 'Je vais me renseigner.',
  'dialogue.cole_sol.tanaka_detail.why':
    '{captainRegister, select, tu {Pourquoi me dis-tu cela ?} other {Pourquoi me dites-vous cela ?}}',
  'dialogue.cole_sol.tanaka_motive':
    '{register, select, tu {Disons, une courtoisie professionnelle. Tu as payé ta dette. Cela mérite une certaine… considération. D’ailleurs, si son projet aboutit, il y aura de l’argent à gagner. J’ai toujours un intérêt.} other {Disons, une courtoisie professionnelle. Vous avez payé votre dette. Cela mérite une certaine… considération. D’ailleurs, si son projet aboutit, il y aura de l’argent à gagner. J’ai toujours un intérêt.}}',
  'dialogue.cole_sol.tanaka_motive.ofCourse': 'Évidemment. Merci du tuyau.',
  'dialogue.cole_sol.future_business':
    '{register, select, tu {Peut-être. Tu as fait preuve de fiabilité. Cela a de la valeur dans mon métier. Quand des occasions se présenteront, je saurai où te trouver.} other {Peut-être. Vous avez fait preuve de fiabilité. Cela a de la valeur dans mon métier. Quand des occasions se présenteront, je saurai où vous trouver.}}',
  'dialogue.cole_sol.future_business.keepInMind': 'Je le garderai à l’esprit.',
  'dialogue.cole_sol.future_business.ratherNot': 'Je préfère m’abstenir.',
  'dialogue.cole_sol.region_talk':
    'La Sphère de Sol. Dense, réglementée, et fort bien financée. Les grands laboratoires y produisent des médicaments par caisses entières, qui se vendent donc à bas prix. Les céréales, c’est une autre affaire : chaque bouche des systèmes centraux doit être nourrie par d’autres, et un marché affamé paie. Cela mérite d’être noté. Je l’ai noté.',

  'dialogue.okonkwo_ross154.greeting.friendly':
    '{register, select, tu {{captainForm, select, masculine {{captainNamed, select, yes {{captainName}, mon} other {Mon}} cher ami, quelle joie de te revoir !} feminine {{captainNamed, select, yes {{captainName}, ma} other {Ma}} chère amie, quelle joie de te revoir !} other {{captainNamed, select, yes {{captainName}, quelle} other {Quelle}} joie de te revoir !}} Ta présence illumine cette station. Comment puis-je te servir aujourd’hui ? Ton corps et ton esprit se portent-ils bien ?} other {{captainForm, select, masculine {{captainNamed, select, yes {{captainName}, mon} other {Mon}} cher ami, quelle joie de vous revoir !} feminine {{captainNamed, select, yes {{captainName}, ma} other {Ma}} chère amie, quelle joie de vous revoir !} other {{captainNamed, select, yes {{captainName}, quelle} other {Quelle}} joie de vous revoir !}} Votre présence illumine cette station. Comment puis-je vous servir aujourd’hui ? Votre corps et votre esprit se portent-ils bien ?}}',
  'dialogue.okonkwo_ross154.greeting.warm':
    '{register, select, tu {Te voilà de retour, mon enfant. Cela me réchauffe le cœur de te savoir en sécurité. Le vide entre les étoiles peut être bien solitaire — ici, {captainForm, select, masculine {tu seras toujours le bienvenu} feminine {tu seras toujours la bienvenue} other {tu trouveras toujours une porte ouverte}}.} other {Vous voilà de retour, mon enfant. Cela me réchauffe le cœur de vous savoir en sécurité. Le vide entre les étoiles peut être bien solitaire — ici, {captainForm, select, masculine {vous serez toujours le bienvenu} feminine {vous serez toujours la bienvenue} other {vous trouverez toujours une porte ouverte}}.}}',
  'dialogue.okonkwo_ross154.greeting.neutral':
    '{register, select, tu {La paix soit avec toi{captainForm, select, masculine {, voyageur. Tu sembles épuisé par la route.} feminine {, voyageuse. Tu sembles épuisée par la route.} other {. Le voyage te pèse, je le vois.}} Je t’en prie, repose-toi un instant. Que puis-je faire pour toi ?} other {La paix soit avec vous{captainForm, select, masculine {, voyageur. Vous semblez épuisé par la route.} feminine {, voyageuse. Vous semblez épuisée par la route.} other {. Le voyage vous pèse, je le vois.}} Je vous en prie, reposez-vous un instant. Que puis-je faire pour vous ?}}',
  'dialogue.okonkwo_ross154.greeting.cold':
    '{register, select, tu {Même les âmes égarées sont accueillies ici. Quel que soit le fardeau que tu portes, l’espoir de rédemption demeure toujours.} other {Même les âmes égarées sont accueillies ici. Quel que soit le fardeau que vous portez, l’espoir de rédemption demeure toujours.}}',
  'dialogue.okonkwo_ross154.greeting.hostile':
    '{register, select, tu {Je vois de la douleur dans tes yeux, mon enfant. Ici, on vient pour guérir. Quelles que soient les ténèbres qui te suivent, elles ne peuvent entrer ici.} other {Je vois de la douleur dans vos yeux, mon enfant. Ici, on vient pour guérir. Quelles que soient les ténèbres qui vous suivent, elles ne peuvent entrer ici.}}',
  'dialogue.okonkwo_ross154.greeting.askFaith':
    '{captainRegister, select, tu {Parle-moi de ta foi.} other {Parlez-moi de votre foi.}}',
  'dialogue.okonkwo_ross154.greeting.askHelp': 'J’aurais bien besoin d’aide.',
  'dialogue.okonkwo_ross154.greeting.leave': 'Je ne fais que passer. Merci.',
  'dialogue.okonkwo_ross154.faith_talk':
    '{register, select, tu {La foi ressemble à la navigation, mon enfant. Quand on s’égare dans l’obscurité entre les étoiles, il faut quelque chose pour retrouver le chemin de chez soi. Pour certains, ce sont les instruments et les cartes. Pour d’autres, c’est la lumière intérieure. Les deux peuvent te mener à bon port.} other {La foi ressemble à la navigation, mon enfant. Quand on s’égare dans l’obscurité entre les étoiles, il faut quelque chose pour retrouver le chemin de chez soi. Pour certains, ce sont les instruments et les cartes. Pour d’autres, c’est la lumière intérieure. Les deux peuvent vous mener à bon port.}}',
  'dialogue.okonkwo_ross154.faith_talk.beautiful':
    'Voilà une belle façon de le dire.',
  'dialogue.okonkwo_ross154.faith_talk.instruments':
    'Je préfère me fier à mes instruments.',
  'dialogue.okonkwo_ross154.faith_talk.think': 'J’y réfléchirai.',
  'dialogue.okonkwo_ross154.agree':
    '{register, select, tu {Il y a de la sagesse en toi{captainForm, select, masculine {, mon ami} feminine {, mon amie} other {}}. L’univers est vaste et rempli de merveilles. Que l’on trouve un sens dans la danse des planètes ou dans la bonté des inconnus, l’essentiel est de le trouver. Le lien. Un but. L’amour.} other {Il y a de la sagesse en vous{captainForm, select, masculine {, mon ami} feminine {, mon amie} other {}}. L’univers est vaste et rempli de merveilles. Que l’on trouve un sens dans la danse des planètes ou dans la bonté des inconnus, l’essentiel est de le trouver. Le lien. Un but. L’amour.}}',
  'dialogue.okonkwo_ross154.agree.thanks': 'Merci pour ce regard.',
  'dialogue.okonkwo_ross154.agree.gift':
    '{captainRegister, select, tu {Tu as le don des mots, mon Père.} other {Vous avez le don des mots, mon Père.}}',
  'dialogue.okonkwo_ross154.skeptical':
    '{register, select, tu {Il y a de la sagesse là aussi, mon enfant. De bons instruments sauvent des vies. Mais même le meilleur ordinateur de navigation ne peut te dire pourquoi le voyage compte. Cela, chaque âme doit le découvrir par elle-même.} other {Il y a de la sagesse là aussi, mon enfant. De bons instruments sauvent des vies. Mais même le meilleur ordinateur de navigation ne peut vous dire pourquoi le voyage compte. Cela, chaque âme doit le découvrir par elle-même.}}',
  'dialogue.okonkwo_ross154.skeptical.maybeRight':
    '{captainRegister, select, tu {Tu as peut-être raison.} other {Vous avez peut-être raison.}}',
  'dialogue.okonkwo_ross154.skeptical.ownWay':
    'Je suppose que chacun trouve sa propre voie.',
  'dialogue.okonkwo_ross154.help':
    '{register, select, tu {Bien sûr, chère âme. Cette station accueille tous ceux qui voyagent dans le vide. Des fournitures médicales, un conseil spirituel, un port sûr dans la tempête. Qu’est-ce qui te pèse sur le cœur ?} other {Bien sûr, chère âme. Cette station accueille tous ceux qui voyagent dans le vide. Des fournitures médicales, un conseil spirituel, un port sûr dans la tempête. Qu’est-ce qui vous pèse sur le cœur ?}}',
  'dialogue.okonkwo_ross154.help.whatHelp':
    '{captainRegister, select, tu {Quel genre d’aide proposes-tu ?} other {Quel genre d’aide proposez-vous ?}}',
  'dialogue.okonkwo_ross154.help.knowing':
    '{captainRegister, select, tu {Savoir que tu es là, cela m’aide déjà.} other {Savoir que vous êtes là, cela m’aide déjà.}}',
  'dialogue.okonkwo_ross154.help_details':
    '{register, select, tu {Des soins pour le corps, des conseils pour l’esprit, et parfois simplement une oreille attentive. Le vide entre les étoiles est froid, mais la bonté humaine peut réchauffer le plus sombre des voyages. {captainForm, select, masculine {Tu n’auras jamais à affronter tes épreuves seul.} feminine {Tu n’auras jamais à affronter tes épreuves seule.} other {Dans l’épreuve, il y aura toujours quelqu’un à tes côtés.}}} other {Des soins pour le corps, des conseils pour l’esprit, et parfois simplement une oreille attentive. Le vide entre les étoiles est froid, mais la bonté humaine peut réchauffer le plus sombre des voyages. {captainForm, select, masculine {Vous n’aurez jamais à affronter vos épreuves seul.} feminine {Vous n’aurez jamais à affronter vos épreuves seule.} other {Dans l’épreuve, il y aura toujours quelqu’un à vos côtés.}}}}',
  'dialogue.okonkwo_ross154.help_details.meansMore':
    '{captainRegister, select, tu {Cela compte plus que tu ne le penses.} other {Cela compte plus que vous ne le pensez.}}',
  'dialogue.okonkwo_ross154.help_details.remember':
    'Merci, mon Père. Je m’en souviendrai.',
  'dialogue.okonkwo_ross154.region_talk':
    'L’Amas du Centaure est une terre de fermes, mon enfant. Ses gens sèment et récoltent sous une lumière empruntée, et la moisson est généreuse, ce qui allège un peu le prix des céréales. Mais les champs ne font pas pousser de circuits, ce qui alourdit un peu celui de l’électronique. Chaque lieu reçoit une bénédiction et doit se passer d’une autre.',

  'dialogue.vasquez_epsilon.greeting.family':
    'Tiens, voilà la famille ! Viens, assieds-toi avec moi{captainNamed, select, yes {, {captainName}} other {}}. Je repensais justement au bon vieux temps, quand les marchands se serraient les coudes. Comment se porte ton vaisseau ?',
  'dialogue.vasquez_epsilon.greeting.trusted':
    '{captainForm, select, masculine {{captainNamed, select, yes {{captainName}, mon} other {Mon}} fidèle ami !} feminine {{captainNamed, select, yes {{captainName}, ma} other {Ma}} fidèle amie !} other {Te voilà, {captainNamed, select, yes {{captainName}} other {toi}} !}} Ça fait plaisir de te revoir. Tu sais, ça fait des décennies que je sillonne ces routes, et je reconnais les gens bien. Tu en fais partie. Qu’est-ce qui t’amène ?',
  'dialogue.vasquez_epsilon.greeting.friendly':
    'Salut{captainNamed, select, yes {, {captainName}} other {{captainForm, select, masculine {, mon ami} feminine {, mon amie} other { à toi}}}} ! Toujours un plaisir de voir quelqu’un du métier. Tu prends de l’assurance à chaque visite. Le vaisseau tourne bien ?',
  'dialogue.vasquez_epsilon.greeting.warm':
    'Oh, c’est encore toi ! Ça fait plaisir de voir que tu fais toujours tes rotations. Alors, le commerce, ça te réussit ?',
  'dialogue.vasquez_epsilon.greeting.letterDelivered':
    'Te revoilà, {captainNamed, select, yes {{captainName}} other {capitaine}}. La lettre de Yuki est en sécurité chez moi. Qu’est-ce que je peux faire pour toi ?',
  'dialogue.vasquez_epsilon.greeting.metBefore':
    'Te revoilà, {captainNamed, select, yes {{captainName}} other {capitaine}}. Qu’est-ce que je peux faire pour toi ?',
  'dialogue.vasquez_epsilon.greeting.firstMeeting':
    'Bienvenue, {captainForm, select, masculine {mon cher capitaine} feminine {ma chère capitaine} other {capitaine}}. Moi, c’est Vasquez — j’ai longtemps transporté du fret dans ces systèmes. Qu’est-ce que je peux faire pour toi ?',
  'dialogue.vasquez_epsilon.greeting.goodKarma':
    'Je vois bien que tu fais partie des gens bien — le secteur a besoin de plus de marchands de ta trempe.',
  'dialogue.vasquez_epsilon.greeting.badKarma':
    'Il y a quelque chose de dur en toi, maintenant. Le secteur fait ça aux gens.',
  'dialogue.vasquez_epsilon.greeting.civilianFriend':
    'On dit que tu aides les gens, là-dehors. C’est ça, l’esprit marchand dont je me souviens.',
  'dialogue.vasquez_epsilon.greeting.loanDueToday':
    '*Capitaine, ton prêt de {amount} arrive à échéance aujourd’hui. Tu n’as pas oublié, j’espère ?*',
  'dialogue.vasquez_epsilon.greeting.loanDueSoon':
    '*Petit rappel amical — ton prêt de {amount} est à rembourser dans {days}.*',
  'dialogue.vasquez_epsilon.greeting.loanOwed':
    '*Au fait, tu me dois encore {amount} — il te reste {days} pour rembourser.*',
  'dialogue.vasquez_epsilon.greeting.tradingTalk':
    '{captainRegister, select, tu {Parle-moi du commerce dans ce secteur.} other {Parlez-moi du commerce dans ce secteur.}}',
  'dialogue.vasquez_epsilon.greeting.askTip':
    'Un conseil de commerce pour moi ?',
  'dialogue.vasquez_epsilon.greeting.backstory':
    '{captainRegister, select, tu {Raconte-moi tes années de commerce.} other {Racontez-moi vos années de commerce.}}',
  'dialogue.vasquez_epsilon.greeting.askLoan':
    'J’ai besoin d’un prêt d’urgence.',
  'dialogue.vasquez_epsilon.greeting.repayLoan': 'Je veux rembourser mon prêt.',
  'dialogue.vasquez_epsilon.greeting.yukiMessage':
    '« J’ai un message de Yuki Tanaka. »',
  'dialogue.vasquez_epsilon.greeting.debtCleared':
    '« J’ai remboursé ma dette. Et maintenant ? »',
  'dialogue.vasquez_epsilon.greeting.stillGreen':
    '« Je débute encore, par ici. »',
  'dialogue.vasquez_epsilon.greeting.askBarnards':
    '{captainRegister, select, tu {« Tu connais quelqu’un d’intéressant à Barnard ? »} other {« Vous connaissez quelqu’un d’intéressant à Barnard ? »}}',
  'dialogue.vasquez_epsilon.greeting.metEngineer':
    '« J’ai rencontré cette ingénieure à Barnard. Elle m’a à peine adressé la parole. »',
  'dialogue.vasquez_epsilon.greeting.tanakaTrust':
    '« Un conseil pour gagner la confiance de Tanaka ? »',
  'dialogue.vasquez_epsilon.greeting.tanakaReady':
    '« Tanaka dit qu’elle n’attend plus que moi. »',
  'dialogue.vasquez_epsilon.greeting.leave':
    '{captainRegister, select, tu {Je ne faisais que passer. Prends soin de toi, Capitaine.} other {Je ne faisais que passer. Prenez soin de vous, Capitaine.}}',
  'dialogue.vasquez_epsilon.greeting.goodKarmaTalk':
    'J’essaie d’aider les gens quand je peux.',
  'dialogue.vasquez_epsilon.greeting.badKarmaTalk':
    'Parfois, là-dehors, il faut faire des choix difficiles.',
  'dialogue.vasquez_epsilon.request_storage':
    'Stocker ta cargaison ? Bien sûr ! J’ai de la place bien gardée ici, au hub. Jusqu’à {limit, number} unités, en lieu sûr jusqu’à ton retour. Vois ça comme un service entre marchands — dans ce métier, on se serre les coudes.',
  'dialogue.vasquez_epsilon.request_storage.confirm':
    'Ça m’aiderait énormément.',
  'dialogue.vasquez_epsilon.request_storage.decline':
    'Merci pour la proposition.',
  'dialogue.vasquez_epsilon.retrieve_cargo':
    'Récupérer ta cargaison ? Bien sûr ! *consulte le registre du dépôt* Tes affaires sont en lieu sûr. Je les fais transférer sur ton vaisseau. Si ta soute commence à déborder, dis-le-moi — on trouvera une solution.',
  'dialogue.vasquez_epsilon.retrieve_cargo.decline':
    'Je vais d’abord faire de la place.',
  'dialogue.vasquez_epsilon.trading_talk':
    'Ah, le commerce ! J’en ai fait pendant trente ans avant de prendre ma retraite. Ce secteur a de bonnes bases — des routes fiables, une demande régulière. Le secret, c’est de comprendre les besoins de chaque système. Les stations minières veulent toujours des produits manufacturés, et les systèmes centraux, surpeuplés, paient le prix fort pour les céréales.',
  'dialogue.vasquez_epsilon.trading_talk.routes':
    '{captainRegister, select, tu {Quelles routes recommandes-tu ?} other {Quelles routes recommandez-vous ?}}',
  'dialogue.vasquez_epsilon.trading_talk.fuel':
    'Le carburant coûte cher sur les longues routes.',
  'dialogue.vasquez_epsilon.trading_talk.thanks': 'Merci pour l’éclairage.',
  'dialogue.vasquez_epsilon.route_advice':
    'Bonne question ! Le triangle Sol–Alpha du Centaure–Ross 154, c’est du solide pour débuter. Sauts courts, bonnes marges. Une fois que tu as du capital, transporter des médicaments de Sol à Alpha du Centaure rapporte bien. Mais surveille ton carburant — rien de pire que de rester en rade entre deux systèmes.',
  'dialogue.vasquez_epsilon.route_advice.avoid': 'Des routes à éviter ?',
  'dialogue.vasquez_epsilon.route_advice.thanks': 'Merci du conseil.',
  'dialogue.vasquez_epsilon.fuel_costs':
    'À qui le dis-tu ! Le carburant, c’est l’ennemi juré du marchand. De mon temps, on planifiait les routes comme des campagnes militaires — chaque saut calculé, chaque tonne de cargaison justifiée. Améliore ton moteur dès que tu peux. L’efficacité finit toujours par payer.',
  'dialogue.vasquez_epsilon.fuel_costs.profitable':
    '{captainRegister, select, tu {Comment calcules-tu une route rentable ?} other {Comment calculez-vous une route rentable ?}}',
  'dialogue.vasquez_epsilon.fuel_costs.thanks': 'Bon conseil. Merci.',
  'dialogue.vasquez_epsilon.ask_tip':
    'Bien sûr ! Toujours un plaisir de partager ce que je sais avec quelqu’un du métier. Voilà de quoi t’aider, là-dehors…',
  'dialogue.vasquez_epsilon.ask_tip.helpful':
    'Ces informations me sont très utiles.',
  'dialogue.vasquez_epsilon.ask_tip.thanks': 'Merci du tuyau, Capitaine.',
  'dialogue.vasquez_epsilon.backstory.trusted':
    'Trente ans à transporter du fret à travers l’espace connu. J’ai commencé avec un vieux tas de ferraille, et j’ai fini aux commandes d’un vrai cargo. J’ai vu des systèmes s’épanouir puis décliner, les routes commerciales évoluer. Mais il reste de l’espace inexploré là-dehors… des endroits comme Pavonis, qui appellent les âmes aventureuses.',
  'dialogue.vasquez_epsilon.backstory.other':
    'Je fais du commerce sur ces routes depuis avant la construction de certaines de ces stations. J’ai commencé petit, travaillé dur, économisé chaque crédit. J’ai pris ma retraite à l’aise, mais la liberté du vide me manque parfois. Le frisson d’une bonne rotation, tu vois ?',
  'dialogue.vasquez_epsilon.backstory.pavonis':
    '{captainRegister, select, tu {Parle-moi de Pavonis.} other {Parlez-moi de Pavonis.}}',
  'dialogue.vasquez_epsilon.backstory.retire':
    '{captainRegister, select, tu {Pourquoi avoir pris ta retraite ?} other {Pourquoi avoir pris votre retraite ?}}',
  'dialogue.vasquez_epsilon.backstory.career': 'Quelle carrière !',
  'dialogue.vasquez_epsilon.pavonis_hints':
    'Pavonis… voilà un nom que je n’avais pas prononcé depuis des années. C’est là-bas, au-delà des routes connues. On dit que c’est riche en minerais rares, mais le voyage… il te faudrait un Extenseur de portée rien que pour essayer. La plupart des marchands y voient un mythe, mais j’ai vu les vieilles cartes. Un jour, quelqu’un avec le bon équipement et assez de courage fera ce voyage.',
  'dialogue.vasquez_epsilon.pavonis_hints.whereExtender':
    'Où trouver un Extenseur de portée ?',
  'dialogue.vasquez_epsilon.pavonis_hints.dangerous':
    'Ça a l’air d’un voyage dangereux.',
  'dialogue.vasquez_epsilon.range_extender_hint':
    'C’est la question à un million de crédits, pas vrai ? Les Extenseurs de portée, c’est de la technologie militaire, strictement réglementée. Mais j’ai entendu des rumeurs… certains contacts dans les systèmes extérieurs connaîtraient quelqu’un qui connaît quelqu’un. Bâtis ta réputation, fréquente les bonnes personnes, et peut-être qu’un jour tu trouveras ce que tu cherches.',
  'dialogue.vasquez_epsilon.range_extender_hint.appreciate':
    'Merci de m’avoir confié tout ça.',
  'dialogue.vasquez_epsilon.range_extender_hint.keepInMind':
    'Je m’en souviendrai.',
  'dialogue.vasquez_epsilon.retirement_story':
    'L’âge, surtout. Les réflexes ralentissent, et l’espace ne pardonne pas les erreurs. Et puis j’avais mis assez de côté pour vivre confortablement. Mais la vraie raison ? Je voulais aider la nouvelle génération de marchands. Transmettre ce que j’ai appris, et peut-être en préserver quelques-uns des erreurs que j’ai commises.',
  'dialogue.vasquez_epsilon.retirement_story.mistakes':
    'Quelles erreurs devrais-je éviter ?',
  'dialogue.vasquez_epsilon.retirement_story.generous':
    '{captainRegister, select, tu {C’est très généreux de ta part.} other {C’est très généreux de votre part.}}',
  'dialogue.vasquez_epsilon.routes_to_avoid':
    'Éviter ? Ça dépend de ton courage ! {safeSystems}, c’est à peu près ce qu’il y a de plus sûr — les pirates les laissent tranquilles la plupart du temps. Partout ailleurs à moins de {distance, number} années-lumière de Sol, c’est une zone contestée, et les pirates y sont assez courants pour qu’on en tienne compte. Au-delà de {distance, number} années-lumière, c’est le pays des pirates. Il y a de l’argent à se faire là-bas, mais pars avec le plein et une soute que tu peux te permettre de perdre.',
  'dialogue.vasquez_epsilon.routes_to_avoid.closeToHome':
    'Je vais rester près de chez moi pour l’instant.',
  'dialogue.vasquez_epsilon.profitable_routes':
    'Des maths toutes simples. Prends ce que la cargaison va te rapporter, puis retire ce que les sauts te coûtent en carburant. Les longs trajets ont l’air juteux jusqu’à ce que tu fasses le compte du carburant. Et ne revends pas toujours la même marchandise sur le même marché — à chaque vente, le prix baisse, et il lui faut du temps pour remonter. Diversifie tes ventes.',
  'dialogue.vasquez_epsilon.profitable_routes.runNumbers':
    'Je ferai mes calculs avant de sauter.',
  'dialogue.vasquez_epsilon.mistakes_to_avoid':
    'Trois, surtout. Voler avec les réservoirs presque vides — j’ai vu de bons capitaines coincés avec une soute pleine et aucun moyen de rentrer. Repousser les réparations pour économiser quelques crédits — un vaisseau fatigué tombe en panne au pire moment. Et transporter une fortune à plus de {distance, number} années-lumière de Sol. Les pirates flairent une soute bien remplie. Apprends de mes cicatrices, pas des tiennes.',
  'dialogue.vasquez_epsilon.mistakes_to_avoid.gotIt':
    'Le carburant, les réparations, et pas d’étalage. Compris.',
  'dialogue.vasquez_epsilon.request_loan':
    'Un prêt d’urgence ? Eh bien, j’ai connu ça aussi — parfois le vide te joue un sale tour et il te faut de l’aide. {amount, number} crédits, à rembourser sous {days, number} jours. Je sais que tu es fiable, sinon on n’aurait pas cette conversation.',
  'dialogue.vasquez_epsilon.request_loan.accept':
    'J’accepte ces conditions. Merci.',
  'dialogue.vasquez_epsilon.request_loan.think':
    '{captainRegister, select, tu {Laisse-moi d’abord y réfléchir.} other {Laissez-moi d’abord y réfléchir.}}',
  'dialogue.vasquez_epsilon.repay_loan':
    'Rembourser ton prêt ? Bien sûr ! *consulte ses registres* {amount, number} crédits, pile dans les temps. J’apprécie les marchands qui tiennent leurs engagements — c’est la confiance qui fait tourner ce métier.',
  'dialogue.vasquez_epsilon.repay_loan.pay':
    '{captainRegister, select, tu {Voici les crédits. Merci pour ton aide.} other {Voici les crédits. Merci pour votre aide.}}',
  'dialogue.vasquez_epsilon.repay_loan.moreTime':
    'Il me faut encore un peu de temps pour réunir les crédits.',
  'dialogue.vasquez_epsilon.good_karma_discussion':
    'Voilà ce que j’aime entendre ! Tu sais, de mon temps, les marchands se serraient les coudes. On savait qu’aider les autres, ce n’était pas seulement bon pour les affaires — c’était la chose à faire. Le secteur se porte mieux quand des gens comme toi sont là-dehors.',
  'dialogue.vasquez_epsilon.good_karma_discussion.together':
    'Il faut se serrer les coudes.',
  'dialogue.vasquez_epsilon.good_karma_discussion.feelsRight':
    'Aider quand je peux, ça me semble juste.',
  'dialogue.vasquez_epsilon.bad_karma_discussion':
    'Je vois le poids dans ton regard, {captainNamed, select, yes {{captainName}} other {capitaine}}. Le secteur peut être cruel, et parfois il nous pousse dans des coins où on n’aurait jamais voulu se trouver. J’ai vu de bons marchands faire de mauvais choix juste pour survivre. L’important, c’est de te rappeler qui tu veux être.',
  'dialogue.vasquez_epsilon.bad_karma_discussion.survive':
    'Je fais ce qu’il faut pour survivre.',
  'dialogue.vasquez_epsilon.bad_karma_discussion.doBetter':
    'Je veux faire mieux, mais ce n’est pas toujours facile.',
  'dialogue.vasquez_epsilon.bad_karma_discussion.noGoodChoices':
    'Parfois, il n’y a pas de bon choix.',
  'dialogue.vasquez_epsilon.tanaka_message':
    'Vasquez lit le message lentement. Son expression change — quelque chose entre la tristesse et la compréhension. « J’ai connu Tanaka, à l’époque. Avant le départ de sa sœur. Dis-lui… dis-lui que ça me fait plaisir qu’elle n’ait jamais abandonné. »',
  'dialogue.vasquez_epsilon.tanaka_message.nod':
    'Hocher la tête et prendre congé.',
  'dialogue.vasquez_epsilon.tanaka_message.delivered': 'Message remis.',
  'dialogue.vasquez_epsilon.explore_more':
    '« Tu débutes encore. Visite quelques systèmes de plus — vois comment circule le réseau. Il y a des gens intéressants là-dehors, mais ils veulent d’abord voir que tu as fait tes preuves. »',
  'dialogue.vasquez_epsilon.explore_more.recommend':
    '« Des systèmes à me recommander ? »',
  'dialogue.vasquez_epsilon.explore_more.getOut': '« J’y vais. »',
  'dialogue.vasquez_epsilon.barnards_engineer':
    '« Ton vaisseau a un propulseur Tanaka Mark III, non ? Il paraît que la fille du concepteur travaille à Barnard. Une ingénieure, Tanaka — elle fait des modifications de propulseurs. » Vasquez se penche vers vous. « Des ingénieurs comme ça, ça ne court pas les rues. Ça vaut le coup d’aller te présenter. »',
  'dialogue.vasquez_epsilon.barnards_engineer.lookUp':
    '« J’irai la voir la prochaine fois que je passerai à Barnard. »',
  'dialogue.vasquez_epsilon.barnards_engineer.thanks':
    '« Merci du tuyau, Capitaine. »',
  'dialogue.vasquez_epsilon.debt_cleared_tanaka_hint':
    'Tu as remboursé ta dette ? Ce n’est pas rien, par ici. Écoute, il y a quelqu’un que tu devrais rencontrer. Une ingénieure, Tanaka, à l’Étoile de Barnard. Elle travaille sur un propulseur de saut expérimental — il lui faut quelqu’un de confiance aux commandes. Avec ton ardoise effacée, tu es exactement la personne qu’elle cherche.',
  'dialogue.vasquez_epsilon.debt_cleared_tanaka_hint.checkOut':
    '« Intéressant. J’irai voir. »',
  'dialogue.vasquez_epsilon.debt_cleared_tanaka_hint.why':
    '{captainRegister, select, tu {« Pourquoi voudrait-elle mon aide, à ton avis ? »} other {« Pourquoi voudrait-elle mon aide, à votre avis ? »}}',
  'dialogue.vasquez_epsilon.debt_cleared_tanaka_hint.think':
    '« Merci, Capitaine. J’y réfléchirai. »',
  'dialogue.vasquez_epsilon.tanaka_recommendation':
    'Parce que {captainForm, select, masculine {je t’ai vu piloter} feminine {je t’ai vue piloter} other {j’ai vu comment tu pilotes}}. Tu réponds présent, tu livres, tu traites les gens correctement. Ça compte plus que les diplômes, par ici. Tanaka ne fait pas facilement confiance, mais si tu lui apportes ce dont elle a besoin — de l’électronique, des médicaments — elle finira par s’ouvrir. Il faut juste de la patience.',
  'dialogue.vasquez_epsilon.tanaka_recommendation.confidence':
    '« Merci pour cette marque de confiance. »',
  'dialogue.vasquez_epsilon.tanaka_recommendation.headThere':
    '« J’irai à Barnard dès que possible. »',
  'dialogue.vasquez_epsilon.tanaka_advice':
    '« Tanaka ? Ouais, elle n’accorde pas sa confiance gratuitement. Apporte-lui du matériel de recherche — de l’électronique ou des médicaments. {quantity, number} unités à la fois. » Vasquez tapote le comptoir. « Reviens régulièrement. Elle s’adoucira quand elle verra que tu ne plaisantes pas. »',
  'dialogue.vasquez_epsilon.tanaka_advice.helpful':
    '« Ça m’aide. Merci, Capitaine. »',
  'dialogue.vasquez_epsilon.tanaka_advice.keepBringing':
    '« Je continuerai à lui apporter du matériel. »',
  'dialogue.vasquez_epsilon.tanaka_patience':
    '« Gagner la confiance de quelqu’un comme Tanaka, ça prend du temps. Continue de venir, continue de l’aider dans ses recherches. Apporte du matériel quand tu peux — de l’électronique, des médicaments. C’est comme ça que ça marche avec les têtes de mule. »',
  'dialogue.vasquez_epsilon.tanaka_patience.hearYou':
    '{captainRegister, select, tu {« La patience n’est pas mon fort, mais je t’entends. »} other {« La patience n’est pas mon fort, mais je vous entends. »}}',
  'dialogue.vasquez_epsilon.tanaka_patience.keepAt': '« Je persévère. »',
  'dialogue.vasquez_epsilon.pavonis_prep':
    '« Elle n’attend plus que toi. Mais un voyage pareil — il te faut un vaisseau en parfait état. Coque solide, moteur quasi parfait, assez de crédits pour le carburant et les provisions, et aucune dette sur le dos. Mets d’abord de l’ordre dans tes affaires. »',
  'dialogue.vasquez_epsilon.pavonis_prep.squaredAway':
    '« Je vais m’assurer que tout est en ordre. »',
  'dialogue.vasquez_epsilon.pavonis_prep.howMany':
    '« Combien de crédits, au juste ? »',
  'dialogue.vasquez_epsilon.pavonis_prep_credits':
    '« {credits, number} crédits, au minimum. Ça couvre le carburant, les provisions et une marge pour les imprévus. Et ton vaisseau doit être libre de toute dette. Aucun prêteur ne te laissera filer dans le vide en lui devant de l’argent. »',
  'dialogue.vasquez_epsilon.pavonis_prep_credits.getTrading':
    '« C’est beaucoup. Je ferais bien de me remettre au commerce. »',
  'dialogue.vasquez_epsilon.pavonis_prep_credits.gotIt':
    '« Compris. Merci, Capitaine. »',
  'dialogue.vasquez_epsilon.region_talk':
    'Tu es dans la Fédération de l’Éridan. Des chantiers syndiqués, du travail honnête, et une industrie qui brûle du carburant comme s’il n’y avait pas de lendemain. Le minerai est bon marché par ici — on en extrait plus qu’on ne peut en fondre. Le tritium, c’est ce qui se paie. Apportes-en et tu t’en sortiras bien.',
};

export default FR;
