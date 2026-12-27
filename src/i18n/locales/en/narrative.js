/**
 * @fileoverview English narrative events, newsfeed, and economic events.
 * Numbered keys are an event's lines, in order.
 */

export default {
  'narrative.dockworker.approach':
    'A dockworker sidles up while you wait for clearance.',
  'narrative.choice.mindOwnBusiness': '"Mind your own business."',
  'narrative.cole.message': 'A message from Marcus Cole.',

  'narrative.dock_sol_first.0': 'Sol Station. The heart of human civilization.',
  'narrative.dock_sol_first.1': 'Massive. Gleaming. Expensive.',
  'narrative.dock_sol_first.2': 'You feel very small, and very poor.',
  'narrative.dock_sol_first.choice.work': 'Time to get to work.',

  'narrative.dock_barnards_first.0':
    'The docking clamps engage with a shudder.',
  'narrative.dock_barnards_first.1':
    "Barnard's Station is smaller than you expected — a retrofitted mining platform.",
  'narrative.dock_barnards_first.2':
    "A dock worker waves you toward Bay 3. Her jumpsuit says 'CHEN' in faded stencil.",
  'narrative.dock_barnards_first.choice.wave':
    'Wave back and head to the trading post.',
  'narrative.dock_barnards_first.choice.introduce':
    'Stop to introduce yourself.',
  'narrative.dock_barnards_first.choice.ignore':
    'Ignore her and check your cargo manifest.',

  // good is the commodity id, which reads as the English word
  'narrative.dock_generic_rumor.tip':
    '"Heard {good} prices are through the roof at {system}. Just saying."',
  'narrative.dock_generic_rumor.vague':
    '"Markets are shifting out there. Keep your eyes open."',
  'narrative.dock_generic_rumor.choice.thanks': '"Thanks for the tip."',

  // The words of narrative.dockworker.approach, but this dockworker is a woman,
  // which French and Spanish show
  'narrative.dock_beyond_the_lanes_rumor.0':
    'A dockworker sidles up while you wait for clearance.',
  'narrative.dock_beyond_the_lanes_rumor.1':
    '"You ever talk to the old hands? Some of them swear there are routes that don\'t show on any starmap. Places beyond the wormhole network."',
  'narrative.dock_beyond_the_lanes_rumor.2':
    'She shrugs. "Probably just spacer talk. But who knows?"',
  'narrative.dock_beyond_the_lanes_rumor.choice.where':
    '"Interesting. Where would I hear more?"',
  'narrative.dock_beyond_the_lanes_rumor.choice.enough':
    '"I\'ve got enough to worry about on the known routes."',

  'narrative.dock_barnards_engineer_rumor.1':
    '"Hey, you run a Tanaka drive, right? Heard the designer\'s daughter works out of Barnard\'s Star. Does something with experimental drive tech — pushing ships further than the wormhole network was meant to go."',
  'narrative.dock_barnards_engineer_rumor.2':
    'He lowers his voice. "Picky about who she works with, though."',
  'narrative.dock_barnards_engineer_rumor.choice.visit':
    '"Thanks. Might be worth a visit."',

  'narrative.dock_cheap_fuel.0':
    'A mechanic notices your fuel gauge as you dock.',
  'narrative.dock_cheap_fuel.1':
    '"Running on fumes, huh? I can hook you up off the books. Half price, no questions."',
  'narrative.dock_cheap_fuel.choice.deal': '"Deal. Fill me to {fuel} fuel."',
  'narrative.dock_cheap_fuel.choice.no':
    '"No thanks, I like living dangerously."',

  'narrative.dock_region_sol_sphere.0':
    'Sol Sphere customs. Every bay has a queue and every queue has a clipboard.',
  'narrative.dock_region_sol_sphere.1':
    'An officer taps the form. "Berth permit, cargo declaration, hull attestation. Unless it\'s an emergency?"',
  'narrative.dock_region_sol_sphere.choice.forms':
    'Fill in the forms and wait your turn.',
  'narrative.dock_region_sol_sphere.choice.jump':
    'Invent an emergency and jump the queue.',
  'narrative.dock_region_centauri_cluster.0':
    'The Centauri Cluster runs on harvest. A long table is set on the dock apron, loaded with fresh bread and tubers.',
  'narrative.dock_region_centauri_cluster.1':
    'A farmer waves you over. "Sit. Eat. Nobody trades hungry out here."',
  'narrative.dock_region_centauri_cluster.choice.share':
    'Sit down and share the meal.',
  'narrative.dock_region_centauri_cluster.choice.decline':
    'Thank them and get on with business.',
  'narrative.dock_region_sirius_compact.0':
    'Sirius Compact money has a way of turning every dock into a party. Tonight it is a gala, glass in every hand.',
  'narrative.dock_region_sirius_compact.1':
    'A steward offers you a glass. "The Compact toasts all visitors. Do join us."',
  'narrative.dock_region_sirius_compact.choice.toast':
    'Raise a glass and mean it.',
  'narrative.dock_region_sirius_compact.choice.slip':
    'Pocket the silverware on your way out.',
  'narrative.dock_region_eridani_federation.0':
    'Union pickets ring the yard gate. They are not blocking it exactly, just standing very close.',
  'narrative.dock_region_eridani_federation.1':
    'A woman in a hard hat points at your hull. "Federation yards are on a work stoppage. Respect the line, spacer."',
  'narrative.dock_region_eridani_federation.choice.respect':
    'Respect the picket and wait it out.',
  'narrative.dock_region_eridani_federation.choice.cross':
    'Cross the line and see to your cargo.',
  'narrative.dock_region_outer_reach.0':
    'Nobody in the Outer Reach asks what you carry. A man leans on a crate by your airlock, hands visible. The stencil says it belongs to the station clinic.',
  'narrative.dock_region_outer_reach.1':
    '"You never saw this crate," he says, and waits for you to walk on.',
  'narrative.dock_region_outer_reach.choice.lookAway':
    'Walk on and say nothing.',
  'narrative.dock_region_outer_reach.choice.tellClinic':
    'Tell the clinic where its crate is.',

  'narrative.jump_salvage.0': 'Your sensors ping. Debris field ahead.',
  'narrative.jump_salvage.1': 'Looks like a cargo container. Intact, maybe.',
  'narrative.jump_salvage.choice.investigate': 'Investigate the wreckage.',
  'narrative.jump_salvage.choice.keepMoving': 'Keep moving.',

  'narrative.jump_salvage_result.0':
    'You crack the seal. Inside: a crate of spare parts.',
  'narrative.jump_salvage_result.1': 'Salvage rights. Finders keepers.',
  'narrative.jump_salvage_result.choice.load': 'Load it up.',

  'narrative.jump_quiet_moment.0':
    'The wormhole transit is smooth. Unusually smooth.',
  'narrative.jump_quiet_moment.1':
    'For a moment, the stars outside look almost peaceful.',
  'narrative.jump_quiet_moment.2':
    'You wonder how many other freighter captains are out here right now, alone with their thoughts.',
  'narrative.jump_quiet_moment.choice.enjoy': 'Enjoy the silence.',
  'narrative.jump_quiet_moment.choice.work': 'Back to work.',

  'narrative.jump_strange_signal.0':
    'Your comms array picks up a signal. Old. Looping.',
  'narrative.jump_strange_signal.1':
    'It sounds like a distress beacon, but the encryption is centuries out of date.',
  'narrative.jump_strange_signal.2': 'Whatever sent it is long gone.',
  'narrative.jump_strange_signal.choice.log':
    'Log the coordinates and move on.',
  'narrative.jump_strange_signal.choice.ignore': 'Ignore it. Not your problem.',

  'narrative.time_debt_warning.1':
    '"You still owe me{captainForm, select, masculine {, sir} feminine {, madam} other {}}. Interest builds every month, and I keep my share of what you earn until the debt is gone."',
  'narrative.time_debt_warning.choice.delete': 'Delete message.',

  'narrative.cole_first_payment_hint.1':
    '"Good. You\'re learning{captainForm, select, masculine {, sir} feminine {, madam} other {}}." A pause. "But paying me back is just the first step — the captains who really get out of this life? They made the right friends along the way."',
  'narrative.cole_first_payment_hint.choice.keepInMind':
    '"I\'ll keep that in mind."',

  'narrative.cole_favor_offer.0':
    'A message from Marcus Cole is waiting for you.',
  'narrative.cole_favor_offer.choice.take': 'Take the job.',

  'narrative.time_news_broadcast.0':
    'The newsfeed crackles to life, then fades to static.',

  'narrative.cond_low_fuel.0': 'The fuel warning light blinks insistently.',
  'narrative.cond_low_fuel.1': 'You tap it. It keeps blinking.',
  'narrative.cond_low_fuel.2': "You're running on fumes.",
  'narrative.cond_low_fuel.choice.topOff': 'Time to top off the tanks.',

  'narrative.cond_hull_damage.0': 'A deep groan reverberates through the hull.',
  'narrative.cond_hull_damage.1':
    'The patch job from last time is holding, but barely.',
  'narrative.cond_hull_damage.2':
    "One more hard knock and you'll be breathing vacuum.",
  'narrative.cond_hull_damage.choice.repair':
    'Note to self: find a repair dock.',

  'narrative.cond_debt_free.0':
    'You stare at the balance sheet. Read it again.',
  'narrative.cond_debt_free.1': 'Zero. You owe nothing.',
  'narrative.cond_debt_free.2':
    'The weight lifts. For the first time since you bought this ship, you can breathe.',
  'narrative.cond_debt_free.3':
    "Perhaps it's time to see what opportunities the stations ahead have to offer.",
  'narrative.cond_debt_free.choice.free': "I'm free.",

  'narrative.passenger_complaint_comfort.0':
    'Your passenger complains about the cramped quarters.',
  'narrative.passenger_complaint_comfort.1': "They're clearly uncomfortable.",
  'narrative.passenger_complaint_comfort.choice.apologize':
    'Apologize and offer refreshments.',
  'narrative.passenger_complaint_comfort.choice.freighter':
    "It's a freighter, not a cruise ship.",
  'narrative.passenger_complaint_comfort.choice.ignore':
    'Ignore the complaint.',

  'narrative.passenger_wealthy_tip.0':
    'Your wealthy passenger is impressed with your service.',
  'narrative.passenger_wealthy_tip.1': 'They offer a generous tip.',
  'narrative.passenger_wealthy_tip.choice.accept': 'Accept graciously.',
  'narrative.passenger_wealthy_tip.choice.decline': 'Decline politely.',

  'narrative.passenger_family_children.0': 'The children are getting restless.',
  'narrative.passenger_family_children.1': 'The parents look apologetic.',
  'narrative.passenger_family_children.choice.cockpit':
    'Show them the cockpit.',
  'narrative.passenger_family_children.choice.snacks': 'Give them some snacks.',
  'narrative.passenger_family_children.choice.ignore': 'Ignore it.',

  'narrative.dock_barnards_pre_tanaka.0':
    'You ask around about an engineer who works on drive modifications.',
  'narrative.dock_barnards_pre_tanaka.1':
    'A dock tech looks you over. "Tanaka? Yeah, she\'s here. But she doesn\'t talk to green pilots."',
  'narrative.dock_barnards_pre_tanaka.2':
    '"She wants pilots who\'ve seen the sector — been to enough ports to prove they\'re not just running one lane back and forth."',
  'narrative.dock_barnards_pre_tanaka.choice.howMany':
    '"How many ports are we talking?"',
  'narrative.dock_barnards_pre_tanaka.choice.back': '"I\'ll be back."',

  'narrative.dock_barnards_pre_tanaka_followup.0':
    '"More than you\'ve got." The dock tech counts on her fingers.',
  'narrative.dock_barnards_pre_tanaka_followup.1':
    '"Visit more systems. Get to know the network. She\'ll notice when you\'ve earned your stripes."',
  'narrative.dock_barnards_pre_tanaka_followup.choice.explore':
    '"Got it. I\'ll explore more first."',

  'narrative.tanaka_intro.0':
    "A woman in engineer's coveralls watches your ship dock. She approaches as you exit the airlock.",
  'narrative.tanaka_intro.1':
    '"Tanaka drive. Mark III, if I\'m not mistaken{captainForm, select, masculine {, sir} feminine {, madam} other {}}."',
  'narrative.tanaka_intro.2':
    'She circles your ship, running a hand along the hull.',
  'narrative.tanaka_intro.3':
    '"I\'m Yuki Tanaka. I designed that drive. Well, my father did. I improved it."',
  'narrative.tanaka_intro.choice.goodDrive': '"It\'s a good drive. Reliable."',
  'narrative.tanaka_intro.choice.theTanaka':
    '"You\'re THE Tanaka? I\'ve heard of you."',
  'narrative.tanaka_intro.choice.whatWant': '"What do you want?"',

  'news.open': 'The newsfeed crackles to life.',
  'news.close': 'The signal dissolves into static.',
  'news.listen': 'Keep listening.',
  'news.off': 'Switch it off.',
  'news.snippet.tradeDisputes':
    '"...trade disputes continue between the inner and outer colonies. Commodity prices remain volatile..."',
  'news.snippet.solAssembly':
    '"...the Sol Assembly has voted, for the fourth time this year, to postpone the vote on whether to hold a vote..."',
  'news.snippet.altairChoir':
    "\"...Altair's habitat choir took first prize at the Interstellar Arts Festival, though judges admit the transmission delay made the live round 'interesting'...\"",
  'news.snippet.rossPark':
    '"...Ross 154\'s first public park has opened to great fanfare. It contains one tree. The tree already has a fan club..."',
  'news.snippet.calendars':
    '"...a reminder that the outer colonies\' standard calendar and Sol\'s standard calendar still disagree by three days, and both committees insist the other is wrong..."',
  'news.snippet.handball':
    '"...in sport, the Tau Ceti Comets lost again at zero-g handball, extending their losing streak to forty-one matches. Fans describe the team as \'consistent\'..."',
  'news.snippet.lowGravity':
    '"...children raised on low-gravity habitats are now officially taller than their grandparents. Tailors across the outer colonies are said to be delighted..."',
  'news.snippet.lalandeFounding':
    '"...the Lalande 21185 settlement celebrates its fiftieth founding day. Residents are marking the occasion the traditional way: complaining about the air recyclers..."',
  'news.snippet.keychain':
    '"...archaeologists on Earth have uncovered what may be the oldest surviving spaceflight souvenir: a plastic keychain shaped like a rocket..."',
  'news.snippet.cat':
    '"...a habitat cat on Wolf 359 has been elected honorary deputy mayor. Its first act in office was to knock the ceremonial gavel off the table..."',
  'news.snippet.weather':
    '"...the weather inside Ross 128\'s habitat ring will be warm and slightly humid, as it is every day, because the weather is set by a committee..."',
  'news.snippet.dialect':
    '"...linguists report a new dialect forming among long-haul crews. It consists mostly of acronyms and sighs..."',
  'news.snippet.philharmonic':
    '"...the Procyon Philharmonic resumes its season now that the concert hall\'s pressure seals have been replaced. Patrons are asked to stop bringing their own helmets..."',
  'news.snippet.safetyManual':
    '"...a survey finds that nine out of ten spacers have never read a safety manual cover to cover. The tenth wrote the manual..."',
  'news.snippet.nearby':
    "\"...Sol's Department of Standards has published a four-hundred-page document defining the word 'nearby'...\"",
  'news.snippet.oldestResident':
    '"...the oldest resident of Kapteyn\'s Star turned one hundred and twelve today. She credits her long life to never once trusting an airlock..."',
  'news.snippet.firstChild':
    '"...historians mark the anniversary of the first child born beyond Sol. She is now a grandmother and would like everyone to stop asking about it..."',
  'news.snippet.hullBreach':
    '"...the long-running drama \'Hull Breach\' begins its ninetieth season. Critics note the fictional ship has now been rebuilt more times than any real vessel in history..."',
  'news.snippet.comet':
    '"...the 70 Ophiuchi amateur astronomy club has announced a new comet. On closer inspection it was a smudge on the telescope. The club stands by its announcement..."',
  'news.snippet.postal':
    '"...a reminder from the Inner Systems Postal Service: parcels addressed simply to \'the colonies\' will be returned to sender..."',
  'news.snippet.danceFestival':
    '"...Groombridge 1618 reports record attendance at its zero-gravity dance festival, and a record number of sprained ankles on the way home..."',
  'news.snippet.coffee':
    '"...medical researchers say spacers who drink recycled coffee live just as long as those who don\'t. It only feels longer..."',
  'news.snippet.oldestFreighter':
    '"...the oldest working freighter in human space marks one hundred and twenty years in service. Her owner says the secret is \'patience, patches and denial\'..."',
  'news.snippet.robot':
    '"...students at a station school have built a working robot from classroom scraps. It has already filed a complaint about the scraps..."',
  'news.snippet.plugs':
    '"...after years of talks, the inner and outer colonies have agreed on a single standard for the shape of electrical plugs. Both sides are calling it a victory..."',
  'news.snippet.longestShift':
    '"...a Sirius habitat engineer has set a new record for the longest continuous shift: seventy-two hours. Supervisors are investigating how, and also why..."',
  'news.snippet.vacuumOde':
    '"...poets across the outer colonies are competing to write the definitive ode to the vacuum. Early entries have been described as \'empty\'..."',
  'news.snippet.spaceSmell':
    '"...a new study confirms that space smells faintly of burnt steak and hot metal. Several station diners are already advertising it as a flavor..."',
  'news.snippet.chess':
    '"...the Epsilon Eridani chess final ended in a draw after both finalists fell asleep at the board. Officials have declared them co-champions and sent them home..."',
  'news.snippet.signOff':
    '"...and finally: whatever system you\'re in tonight, somebody out there is looking up at your star and wondering what it\'s like..."',

  'event.mining_strike.name': 'Mining Strike',
  'event.mining_strike.description':
    'Workers strike — ore and tritium in short supply',
  'event.medical_emergency.name': 'Medical Emergency',
  'event.medical_emergency.description': 'Outbreak requires urgent medicine',
  'event.festival.name': 'Cultural Festival',
  'event.festival.description':
    'Celebration drives demand for electronics and grain',
};
