/**
 * @fileoverview English dialogue for Rusty, Wei Chen, and Whisper, and the
 * storage lines every storage NPC shares. Keys are permanent: a choice's
 * English is its rep-gain claim, so changing it pays the gain again.
 */

export default {
  'dialogue.storage.storeAsk': 'Can you store some cargo for me?',
  'dialogue.storage.retrieveAsk': 'I want to retrieve my stored cargo.',
  'dialogue.storage.retrieveConfirm': 'Let me choose what to take.',

  'dialogue.rodriguez_procyon.request_storage':
    "Cargo storage? Sure, I got secure space in the back of the shop. Up to {limit, number} units, safe from the elements and prying eyes. Consider it a favor between professionals - we mechanics gotta stick together, even if you're on the other side of the wrench.",
  'dialogue.rodriguez_procyon.request_storage.confirm':
    'That would be a huge help.',
  'dialogue.rodriguez_procyon.request_storage.decline':
    'I appreciate the offer, Rusty.',
  'dialogue.rodriguez_procyon.retrieve_cargo':
    "Retrieve your cargo? Sure thing, {captainNamed, select, yes {{captainName}} other {captain}}. *heads to the back* Got your stuff safe and sound. Let me get it loaded back onto your ship. If your hold's getting tight, just say the word - we can work something out.",
  'dialogue.rodriguez_procyon.retrieve_cargo.decline':
    'Let me make some room first.',
  'dialogue.rodriguez_procyon.greeting.family':
    "Well, well{captainNamed, select, yes {, {captainName}} other {}}! Look who's back. Your ship's been treating you right, I hope? She's a good one - I can tell by how you care for her. What can old Rusty do for you today?",
  'dialogue.rodriguez_procyon.greeting.trusted':
    "Good to see you again, {captainNamed, select, yes {{captainName}} other {captain}}. Your ship's looking better each time I see her. You're learning to treat her right. What brings you to my shop?",
  'dialogue.rodriguez_procyon.greeting.friendly':
    "Hey there! Your ship's been behaving herself, I hope? I can always tell when {captainForm, select, masculine {a man knows what he's doing} feminine {a woman knows what she's doing} other {a captain knows what they're doing}}. How can I help you?",
  'dialogue.rodriguez_procyon.greeting.warm':
    "Back again, eh? Your ship's looking decent. Better than some of the rust buckets that limp in here. What do you need?",
  'dialogue.rodriguez_procyon.greeting.neutral':
    "Another ship, another captain. Let me guess{captainForm, select, masculine {, sir} feminine {, ma'am} other {}} - something's broken and you need it fixed yesterday. What's the problem?",
  'dialogue.rodriguez_procyon.greeting.loanDueToday':
    "\n\n*About that loan, captain... {amount, number} credits, and it's due today. Your ship needs you to be reliable.*",
  'dialogue.rodriguez_procyon.greeting.loanDueSoon':
    "\n\n*Don't forget - you owe me {amount, number} credits, due in {days, plural, one {# day} other {# days}}. Your ship's counting on you.*",
  'dialogue.rodriguez_procyon.greeting.loanOwed':
    '\n\n*By the way, you still owe me {amount, number} credits - {days, plural, one {# day} other {# days}} left to pay up.*',
  'dialogue.rodriguez_procyon.greeting.shipTalk':
    'Tell me about ship maintenance.',
  'dialogue.rodriguez_procyon.greeting.askTip': 'Any maintenance tips for me?',
  'dialogue.rodriguez_procyon.greeting.requestLoan':
    'I need an emergency loan.',
  'dialogue.rodriguez_procyon.greeting.repayLoan': 'I want to repay my loan.',
  'dialogue.rodriguez_procyon.greeting.leave':
    'Nothing right now. Thanks, Rusty.',
  'dialogue.rodriguez_procyon.ship_talk':
    "Ships are living things, you know. Not literally, but... they got personalities. Quirks. Moods. Treat 'em right, and they'll get you home safe. Neglect 'em, and they'll strand you in the void when you least expect it. Your ship talks to you - you just gotta learn to listen.",
  'dialogue.rodriguez_procyon.ship_talk.takeCare':
    'I try to take good care of my ship.',
  'dialogue.rodriguez_procyon.ship_talk.maintenance':
    'Regular maintenance is important.',
  'dialogue.rodriguez_procyon.ship_talk.justMachine':
    "It's just a machine to me.",
  'dialogue.rodriguez_procyon.ship_talk.interesting':
    'Interesting perspective.',
  'dialogue.rodriguez_procyon.ship_care':
    "Now that's what I like to hear! {captainForm, select, masculine {A man who respects his ship.} feminine {A woman who respects her ship.} other {A captain who respects their ship.}} She'll remember that kindness when things get rough out there. I've seen ships push beyond their limits for captains who treated 'em right. It's not just maintenance - it's partnership.",
  'dialogue.rodriguez_procyon.ship_care.team': 'My ship and I are a team.',
  'dialogue.rodriguez_procyon.ship_care.deserves':
    'She deserves the best care I can give.',
  'dialogue.rodriguez_procyon.maintenance_matters':
    "Exactly! Regular maintenance isn't just about preventing breakdowns - though that's important too. It's about understanding your ship's rhythms. When the engine sounds different, when the hull flexes under stress, when life support cycles change. Knowledge keeps you alive out there.",
  'dialogue.rodriguez_procyon.maintenance_matters.whatToWatch':
    'What should I watch for specifically?',
  'dialogue.rodriguez_procyon.maintenance_matters.thanks':
    'Good advice. Thank you.',
  'dialogue.rodriguez_procyon.what_to_watch':
    "Three numbers. Learn 'em by heart. Hull under {hull, number}% and she can spring a breach mid-jump - you'll lose cargo to vacuum. Engine under {engine, number}% and she can quit on you between systems. Life support under {lifeSupport, number}% and she'll start choking on you. Keep her above all three and she'll never let you down.",
  'dialogue.rodriguez_procyon.what_to_watch.gauges':
    "I'll keep an eye on her gauges.",
  'dialogue.rodriguez_procyon.just_machine':
    "Just a machine? *shakes head* That's where you're wrong, {captainNamed, select, yes {{captainName}} other {captain}}. Machines don't develop quirks that save your life. Machines don't push past their specs when you need 'em most. Your ship's more than metal and circuits - she's your lifeline. Better start treating her like one.",
  'dialogue.rodriguez_procyon.just_machine.maybeRight':
    "Maybe you're right about that.",
  'dialogue.rodriguez_procyon.just_machine.thinkAboutIt':
    "I'll think about what you said.",
  'dialogue.rodriguez_procyon.just_machine.stillMachine':
    'Still just a machine to me.',
  'dialogue.rodriguez_procyon.ask_tip':
    "Sure thing, {captainNamed, select, yes {{captainName}} other {{captainForm, select, masculine {sir} feminine {ma'am} other {captain}}}}. Been working on ships for twenty years - learned a thing or two about keeping 'em healthy. Here's something that might save you some trouble down the line...",
  'dialogue.rodriguez_procyon.ask_tip.saveTrouble':
    'That could save me a lot of trouble.',
  'dialogue.rodriguez_procyon.ask_tip.thanks':
    'Thanks for the maintenance advice.',
  'dialogue.rodriguez_procyon.request_loan':
    "Emergency loan, eh? {amount, number} credits... *wipes hands on coveralls* Look, I know what it's like when your ship needs work and your wallet's empty. I can spot you the credits, but I expect it back in {days, plural, one {# day} other {# days}}. Fair enough?",
  'dialogue.rodriguez_procyon.request_loan.accept':
    'I accept those terms. Thank you.',
  'dialogue.rodriguez_procyon.request_loan.think':
    'Let me think about it first.',
  'dialogue.rodriguez_procyon.repay_loan':
    "Loan repayment? *wipes hands on coveralls* Good to see you're keeping your word, {captainNamed, select, yes {{captainName}} other {captain}}. {amount, number} credits, right? Your ship'll be proud - she likes it when her captain's reliable.",
  'dialogue.rodriguez_procyon.repay_loan.pay':
    'Here are the credits. Thanks for the help.',
  'dialogue.rodriguez_procyon.repay_loan.moreTime':
    'I need a bit more time to get the credits.',
  'dialogue.rodriguez_procyon.region_talk':
    "Sol Sphere, kid. Crowded core, regulations thicker than hull plating. Upside is the big labs - medicine's cheap, so stock your med kit. Downside, grain costs plenty. Too many people, not a farm in sight. A ship that hauls grain in here leaves a whole lot lighter and a whole lot richer.",

  'dialogue.chen_barnards.greeting.friendly':
    'Hey there, {captainNamed, select, yes {{captainName}} other {{captainForm, select, masculine {brother} feminine {sister} other {friend}}}}! Good to see you again. Ship treating you well?',
  'dialogue.chen_barnards.greeting.warm':
    "Oh, it's you. How's business? Ship holding together?",
  'dialogue.chen_barnards.greeting.neutral':
    'Another trader. Docking fees paid? Good. What you need{captainForm, select, masculine {, mister} feminine {, miss} other {}}?',
  'dialogue.chen_barnards.greeting.cold':
    'You again. Keep your business quick. Got work to do.',
  'dialogue.chen_barnards.greeting.hostile':
    "Don't want trouble. State your business and move along.",
  'dialogue.chen_barnards.greeting.smallTalk':
    "Just making conversation. How's work?",
  'dialogue.chen_barnards.greeting.askTip': 'Any dock worker tips for me?',
  'dialogue.chen_barnards.greeting.aboutYou': 'Tell me about yourself.',
  'dialogue.chen_barnards.greeting.badDeals':
    'I understand the risks of bad deals.',
  'dialogue.chen_barnards.greeting.authorities':
    'Any advice for staying out of trouble with authorities?',
  'dialogue.chen_barnards.greeting.helpPeople':
    'I try to help people when I can.',
  'dialogue.chen_barnards.greeting.boreStation':
    '"What\'s the deal with Bore Station 7?"',
  'dialogue.chen_barnards.greeting.tanakaGossip':
    '"Know anything about Tanaka?"',
  'dialogue.chen_barnards.greeting.tanakaProgress':
    '"How\'s Tanaka doing these days?"',
  'dialogue.chen_barnards.greeting.leave': 'Nothing right now. Take care.',
  'dialogue.chen_barnards.afterStory.advice': 'Any advice for me?',
  'dialogue.chen_barnards.afterStory.thanks':
    'Thanks for sharing that with me.',
  'dialogue.chen_barnards.small_talk':
    "Work's work. Docks don't run themselves. Ships come, ships go. Some captains know what they're doing, others... well, you learn to spot the difference.",
  'dialogue.chen_barnards.small_talk.boring': 'Sounds boring.',
  'dialogue.chen_barnards.small_talk.honest': 'Honest work is good work.',
  'dialogue.chen_barnards.small_talk.getBack':
    'I should let you get back to it.',
  'dialogue.chen_barnards.boring_response':
    "Boring? Maybe to you. But every ship that docks safe, every cargo load that gets where it's going... that matters. Not everything has to be exciting to be important.",
  'dialogue.chen_barnards.boring_response.sorry':
    "You're right. I didn't mean to sound dismissive.",
  'dialogue.chen_barnards.boring_response.ifYouSay': 'If you say so.',
  'dialogue.chen_barnards.honest_work':
    "Exactly. Used to think excitement was everything. Adventure, risk, big scores... learned better. Steady work, steady pay, steady ground under your feet. That's worth something.",
  'dialogue.chen_barnards.honest_work.story':
    "Sounds like there's a story there.",
  'dialogue.chen_barnards.honest_work.wise': 'Wise words. Thanks for the chat.',
  'dialogue.chen_barnards.honest_work_story':
    'Wei Chen gives you a long look. "Maybe there is. Ask me again when I know you better."',
  'dialogue.chen_barnards.honest_work_story.holdYou':
    "Fair enough. I'll hold you to that.",
  'dialogue.chen_barnards.backstory.trusted':
    "Since you asked... used to captain my own ship. The 'Lucky Strike.' Thought I was smart, taking risks others wouldn't. One bad deal with the wrong people, and... well, now I work the docks. Ship's gone, crew scattered. But I'm still here.",
  'dialogue.chen_barnards.backstory.other':
    "Had my own ship once. Took a bad deal, trusted the wrong people. Lost everything. But that's ancient history now. Docks are good to me.",
  'dialogue.chen_barnards.backstory.sorry': "I'm sorry that happened to you.",
  'dialogue.chen_barnards.backstory.whatDeal': 'What kind of bad deal?',
  'dialogue.chen_barnards.backstory.mistakes': 'We all make mistakes.',
  'dialogue.chen_barnards.backstory_2':
    "Appreciate that. Point is, learned my lesson. These days I help other captains avoid the same mistakes. See a lot of young hotshots come through here, think they know everything. Try to give them good advice when they'll listen.",
  'dialogue.chen_barnards.bad_deal':
    "That deal? Cargo run for a broker who swore the papers were clean. They weren't. Customs impounded the ship, and the broker vanished with everything I'd put up. Point is, learned my lesson. These days I help other captains avoid the same mistakes.",
  'dialogue.chen_barnards.wei_advice':
    "Two things. Know who you're dealing with before you shake on it - ask around, check their record. And never stake everything on one run. Keep enough back that a bad deal stings instead of sinks you. Wish someone had told me.",
  'dialogue.chen_barnards.wei_advice.remember': "I'll remember that.",
  'dialogue.chen_barnards.ask_tip':
    "Dock worker tip? Sure. Been working these docks for years - learned a few things about keeping cargo and ships safe. Here's something that might help you out there...",
  'dialogue.chen_barnards.ask_tip.helpful': "That's really helpful. Thanks!",
  'dialogue.chen_barnards.ask_tip.appreciate': 'Good to know. I appreciate it.',
  'dialogue.chen_barnards.bad_deal_sympathy':
    "Yeah... I can see it in your eyes. You've made some hard choices, haven't you? The sector doesn't always give you clean options. Sometimes you do what you have to do to survive. I get that.",
  'dialogue.chen_barnards.bad_deal_sympathy.noGoodChoices':
    'Exactly. Sometimes there are no good choices.',
  'dialogue.chen_barnards.bad_deal_sympathy.doBetter':
    'I try to do better when I can.',
  'dialogue.chen_barnards.bad_deal_sympathy.survival': 'Survival comes first.',
  'dialogue.chen_barnards.authority_advice':
    "Authorities giving you trouble? Look, I've seen plenty of captains get sideways with the law. Best advice? Keep your head down, pay your fines, and don't give them more reasons to notice you. Time heals most grudges if you let it.",
  'dialogue.chen_barnards.authority_advice.goodAdvice':
    'Good advice. I appreciate the warning.',
  'dialogue.chen_barnards.authority_advice.hardToStayClean':
    'Sometimes they make it hard to stay clean.',
  'dialogue.chen_barnards.good_karma_response':
    "That's good to hear. Sector needs more people like that. Too many captains only look out for themselves. When you help others, word gets around. Makes a difference in how people see you.",
  'dialogue.chen_barnards.good_karma_response.lookOut':
    'We all need to look out for each other.',
  'dialogue.chen_barnards.good_karma_response.rightThing':
    'It feels like the right thing to do.',
  'dialogue.chen_barnards.station_gossip.ready':
    '"Engineer works in the back bay. Tanaka. Keeps to herself mostly. Does something with drive systems — way over my head." She glances toward the engineering section. "You\'ve been around enough, she might actually talk to you. Worth checking in next time you dock."',
  'dialogue.chen_barnards.station_gossip.notYet':
    '"Engineer works in the back bay. Tanaka. Keeps to herself mostly. Does something with drive systems — way over my head." She shrugs. "Doesn\'t talk to just anyone though. Wants to see you\'ve actually been around the network before she\'ll give you the time of day. Can\'t blame her."',
  'dialogue.chen_barnards.station_gossip.keepInMind':
    '"I\'ll keep that in mind."',
  'dialogue.chen_barnards.station_gossip.driveSystems':
    '"What kind of drive systems?"',
  'dialogue.chen_barnards.drive_systems':
    '"Couldn\'t tell you." Wei Chen shrugs. "Heard her muttering about range once. Getting a ship further than it has any business going. Ask her yourself, if she\'ll talk to you."',
  'dialogue.chen_barnards.drive_systems.maybe': '"Maybe I will."',
  'dialogue.chen_barnards.tanaka_gossip':
    '"She\'s always short on supplies for her research. Electronics, medicine — that kind of thing. Bring her {quantity, number} units of either and she\'ll notice." Wei Chen lowers her voice. "Not the type to ask for help, but she won\'t turn it down."',
  'dialogue.chen_barnards.tanaka_gossip.thanks': '"Good to know. Thanks."',
  // Choice text takes no parameters: the number is TANAKA_SUPPLY_CONFIG.QUANTITY
  'dialogue.chen_barnards.tanaka_gossip.canManage':
    '"5 units? I can manage that."',
  'dialogue.chen_barnards.tanaka_progress':
    "\"Tanaka's been mentioning your name. She's warming up, but she's careful. Keep bringing her research supplies — electronics or medicine. She notices, even if she doesn't say it.\"",
  'dialogue.chen_barnards.tanaka_progress.keepAt': '"I\'ll keep at it."',
  'dialogue.chen_barnards.tanaka_progress.headsUp':
    '"Thanks for the heads up."',
  'dialogue.chen_barnards.region_talk':
    "Sol Sphere. Crowded, rules everywhere, inspectors everywhere. Big labs, though, so medicine's cheap here. Grain? Grain costs. Too many mouths, not enough dirt.",

  'dialogue.whisper_sirius.request_storage':
    'Cargo storage... I maintain secure facilities for valued clients. Up to {limit, number} units, held safely until you return. Consider it a service between associates.',
  'dialogue.whisper_sirius.request_storage.confirm':
    'That would be very helpful.',
  'dialogue.whisper_sirius.request_storage.decline':
    'Good to know that option exists.',
  'dialogue.whisper_sirius.retrieve_cargo':
    'Cargo retrieval... Yes, I have your items secured. Let me transfer them back to your ship. Note that if your cargo hold is full, some items may need to remain in storage.',
  'dialogue.whisper_sirius.retrieve_cargo.decline':
    'Let me make some space first.',
  'dialogue.whisper_sirius.greeting.trusted':
    "I've been expecting you{captainNamed, select, yes {, {captainName}} other {{captainForm, select, masculine {, sir} feminine {, madam} other {}}}}. We need to talk.",
  'dialogue.whisper_sirius.greeting.friendly':
    'Good to see you. I have something interesting.',
  'dialogue.whisper_sirius.greeting.warm':
    'Ah, a familiar face. Looking for intel?',
  'dialogue.whisper_sirius.greeting.neutral':
    'Welcome{captainForm, select, masculine {, sir} feminine {, madam} other {}}. I deal in information. What do you need?',
  'dialogue.whisper_sirius.greeting.cold': 'Information costs credits.',
  'dialogue.whisper_sirius.greeting.wanted':
    'I hear the authorities have taken an interest in you.',
  'dialogue.whisper_sirius.greeting.outlaws':
    "Word is you've made some interesting connections in the underworld.",
  'dialogue.whisper_sirius.greeting.clean':
    'Your clean record opens certain doors, you know.',
  'dialogue.whisper_sirius.greeting.loanDueToday':
    '\n\n*Your loan of {credits} is due today. Repayment is expected.*',
  'dialogue.whisper_sirius.greeting.loanDueSoon':
    '\n\n*Reminder: Your loan of {credits} is due in {days, plural, one {# day} other {# days}}.*',
  'dialogue.whisper_sirius.greeting.loanOutstanding':
    '\n\n*Outstanding loan: {credits}, {days, plural, one {# day} other {# days}} remaining.*',
  'dialogue.whisper_sirius.greeting.intel':
    'Tell me about your information services.',
  'dialogue.whisper_sirius.greeting.askTip': 'Any trading tips for me?',
  'dialogue.whisper_sirius.greeting.requestLoan': 'I need an emergency loan.',
  'dialogue.whisper_sirius.greeting.repayLoan': 'I want to repay my loan.',
  'dialogue.whisper_sirius.greeting.patrols':
    'I need information about authority patrol patterns.',
  'dialogue.whisper_sirius.greeting.outlawIntel':
    'Any intel on outlaw activities?',
  'dialogue.whisper_sirius.greeting.allKinds':
    'I hear you deal with all kinds of people.',
  'dialogue.whisper_sirius.greeting.leave':
    'Nothing right now. Until next time.',
  'dialogue.whisper_sirius.intel_business':
    'Information is the most valuable commodity in the sector. Market conditions, shipping schedules, customs patterns... I know what moves where, and when. Knowledge properly applied becomes profit.',
  'dialogue.whisper_sirius.intel_business.whatKind':
    'What kind of information do you have?',
  'dialogue.whisper_sirius.intel_business.cost':
    'How much do your services cost?',
  'dialogue.whisper_sirius.intel_business.maybeBack':
    'Interesting. I may be back.',
  'dialogue.whisper_sirius.intel_details.trusted':
    'For trusted clients, I provide advance warnings. Customs sweeps, inspection schedules, enforcement patterns. Information that keeps cargo manifests... flexible.',
  'dialogue.whisper_sirius.intel_details.friendly':
    'Market intelligence, shipping manifests, price trends. I also hear rumors - some more reliable than others. For established clients, I share the better sources.',
  'dialogue.whisper_sirius.intel_details.basic':
    'Basic market data, shipping schedules, general sector news. Standard intelligence package. Build a relationship with me, and access to... deeper information becomes available.',
  'dialogue.whisper_sirius.intel_details.useful': 'That could be very useful.',
  'dialogue.whisper_sirius.intel_details.ownInfo':
    'I prefer to gather my own information.',
  'dialogue.whisper_sirius.intel_prices.family':
    'For family... information flows freely. Consider it an investment in our mutual success.',
  'dialogue.whisper_sirius.intel_prices.trusted':
    'Trusted clients receive preferential rates. Fifteen percent below standard pricing. Trust is a rare commodity - I reward it accordingly.',
  'dialogue.whisper_sirius.intel_prices.warm':
    'Regular clients enjoy a modest discount. Ten percent below posted rates. Loyalty has its privileges, even in the information trade.',
  'dialogue.whisper_sirius.intel_prices.standard':
    'Standard rates apply. Credits for information, information for credits. Simple transaction.',
  'dialogue.whisper_sirius.intel_prices.fair':
    'Fair enough. I may need your services.',
  'dialogue.whisper_sirius.intel_prices.keepInMind': "I'll keep that in mind.",
  'dialogue.whisper_sirius.ask_tip':
    'Knowledge shared is knowledge multiplied. I have something that might interest you...',
  'dialogue.whisper_sirius.ask_tip.appreciate': 'I appreciate the information.',
  'dialogue.whisper_sirius.ask_tip.useful': 'Useful. Thank you.',
  'dialogue.whisper_sirius.request_loan':
    'An emergency loan... {amount, number} credits is a significant sum. But trust, once established, must be honored. I can arrange this, with the understanding that repayment is expected within {days, plural, one {# day} other {# days}}.',
  'dialogue.whisper_sirius.request_loan.accept': 'I accept those terms.',
  'dialogue.whisper_sirius.request_loan.think': 'Let me think about it.',
  'dialogue.whisper_sirius.repay_loan':
    'Loan repayment... Yes, I see the record. {amount, number} credits, as agreed. Your prompt attention to obligations is noted and appreciated.',
  'dialogue.whisper_sirius.repay_loan.pay': 'Here are the credits.',
  'dialogue.whisper_sirius.repay_loan.moreTime':
    'I need more time to gather the credits.',
  'dialogue.whisper_sirius.authority_intel':
    'Patrol patterns... Sensitive information. But for someone in your position, it could be vital. The authorities follow predictable routes - they have to, for efficiency. I can share what I know, but this information comes at a premium.',
  'dialogue.whisper_sirius.authority_intel.needHelp':
    'I need all the help I can get.',
  'dialogue.whisper_sirius.authority_intel.layLow':
    'Maybe I should lay low instead.',
  'dialogue.whisper_sirius.outlaw_intel':
    'Outlaw activities... Your clean record makes this request interesting. The authorities would pay well for such information. I can provide details on known smuggling routes and pirate havens, but consider carefully - knowledge like this changes how others see you.',
  'dialogue.whisper_sirius.outlaw_intel.threats':
    'I need to know what threats are out there.',
  'dialogue.whisper_sirius.outlaw_intel.ignorance':
    'Perhaps ignorance is safer.',
  'dialogue.whisper_sirius.threats_out_there':
    'Then listen carefully. Pirates choose their prey; they do not stumble on it. {systems} are the safest lanes, though not even they are certain. Within {distance, number} light-years of Sol, the lanes are contested, and pirates hunt them often. Beyond that, they belong to the pirates.',
  'dialogue.whisper_sirius.threats_out_there.whatElse': 'What else draws them?',
  'dialogue.whisper_sirius.what_draws_them':
    "They read manifests: a hold worth {low} draws their eye, and one worth {high} holds it. An engine below {engine, number}% tells them you cannot run. And a discreet delivery in your hold... they always seem to know. A good sensor array helps; you see them before they see you. Run with outlaws and the lanes turn friendlier; earn the authorities' trust and their patrols stay close.",
  'dialogue.whisper_sirius.what_draws_them.watchFor':
    'Then I know what to watch for.',
  'dialogue.whisper_sirius.mixed_reputation_comment':
    'Indeed. Information flows from all corners of the sector. Your... complex reputation opens doors that remain closed to others. {captainForm, select, masculine {Some say he is a friend, others that he is an enemy.} feminine {Some say she is a friend, others that she is an enemy.} other {Some see you as a friend, others as an enemy.}} In my business, that makes you very interesting.',
  'dialogue.whisper_sirius.mixed_reputation_comment.options':
    'I try to keep all my options open.',
  'dialogue.whisper_sirius.mixed_reputation_comment.pickSide':
    'Sometimes you have to pick a side.',
  'dialogue.whisper_sirius.mixed_reputation_comment.tool':
    'Reputation is just another tool.',
  'dialogue.whisper_sirius.region_talk':
    'The Sirius Compact. Wealthy, and growing old in comfort. Everyone here wants another decade, and that adds a margin to the price of medicine. Electronics, on the other hand, they make in abundance, and that shaves the price. Draw your own conclusions.',
};
