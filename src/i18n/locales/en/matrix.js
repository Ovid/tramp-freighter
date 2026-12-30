/** @fileoverview English messages for the code viewer. Keys are permanent. */

export default {
  'matrix.open': 'Enter the Matrix',
  'matrix.back': 'Back to game',
  'matrix.up': 'Up',
  'matrix.loading': 'Loading the code...',
  'matrix.failed':
    'The code viewer could not be downloaded. Check your connection, then go back to the game and open it again. If that fails too, reload the page: your game is saved.',
  'matrix.trail.label': 'Where you are',
  'matrix.trail.top': 'Code',
  'matrix.trail.source': 'Source',
  'matrix.region.encounters.name': 'Encounters',
  'matrix.region.people.name': 'People and stories',
  'matrix.region.travel.name': 'Starmap and travel',
  'matrix.region.trade.name': 'Trade and ship',
  'matrix.region.language.name': 'Language and sound',
  'matrix.region.state.name': 'Game state and saves',
  'matrix.region.rules.name': 'Rules and tools',
  'matrix.region.screens.name': 'Screens and controls',
  'matrix.top.heading': "This game's own code",
  'matrix.top.intro':
    "This is the code behind the game you're playing. Every star is a file, and the longer the file, the bigger the star. Pick a region to see its files, then pick a file to see what it does, what it depends on, and how well it's tested. Or how badly.",
  'matrix.top.beams':
    "The beams aren't wormholes. They show which regions rely on each other, and the thicker the beam, the more links there are between their files.",
  'matrix.top.source':
    "These are the project's own figures, so you shouldn't have to take them on faith. They were measured when this version was built. Run “make cover” in a copy of the code and you can check the coverage and the test results yourself.",
  'matrix.figures': 'Figures',
  'matrix.figure.files': 'Code files',
  'matrix.figure.testFiles': 'Test files',
  'matrix.figure.coverage': 'Statement coverage',
  'matrix.figure.decisions': 'Recorded design decisions',
  'matrix.figure.untested': 'Files no test imports directly',
  'matrix.figure.untestedNote':
    "That doesn't mean they're untested. Many are tested through the files that use them.",
  'matrix.figure.lines': 'Lines',
  'matrix.figure.notMeasured': 'Not measured',
  'matrix.figure.notMeasuredBuild': 'Not measured in this build',
  'matrix.figure.unmeasured':
    '{count, plural, one {# file was not measured and is not counted.} other {# files were not measured and are not counted.}}',
  'matrix.number': '{value, number}',
  'matrix.lines': '{count, plural, one {# line} other {# lines}}',
  'matrix.fileCount': '{count, plural, one {# file} other {# files}}',
  'matrix.linkCount': '{count, plural, one {# link} other {# links}}',
  'matrix.weak.leastCovered': 'Least covered files',
  'matrix.weak.notMeasured':
    "Coverage wasn't measured in this build, so there's nothing honest to show here.",
  'matrix.weak.largest': 'Largest files',
  'matrix.regions': 'Regions',
  'matrix.decisions': 'Design decisions',
  'matrix.issues': 'Known issues',
  'matrix.issues.backlog': 'Main backlog',
  'matrix.issues.reviews': 'Findings left by code reviews',
  'matrix.issues.reviewsNote':
    'Nobody has checked these. Some may be wrong, and others may be out of date.',
  'matrix.region.files': 'Files',
  'matrix.region.links': 'Linked regions',
  'matrix.region.noLinks': 'No other regions.',
  'matrix.file.uses': 'Uses',
  'matrix.file.usedBy': 'Used by',
  'matrix.file.noLinks': 'No files on this map.',
  'matrix.file.tests': 'Tests that import it',
  'matrix.file.noTests':
    "No test imports this file directly. That doesn't mean it's untested, because tests can still reach it through the files that use it.",
  'matrix.region.encounters.about':
    'Pirates, customs inspections, breakdowns, and distress calls. This code decides when they happen, what you can do about them, and what it costs you.',
  'matrix.region.people.about':
    'The people you meet, what they say and offer, and the jobs you take. The stories that run through the game are here, too.',
  'matrix.region.travel.about':
    'The stars, the wormholes between them, the 3D map, and what happens when you jump.',
  'matrix.region.trade.about':
    "Buying, selling, cargo, and that debt you're trying to pay off. Your ship is here, too: fuel, repairs, and upgrades.",
  'matrix.region.language.about':
    'This is how the game speaks English, French, German, Spanish, Portuguese, Indonesian, Chinese, Japanese, and Russian. It also makes all of the sounds.',
  'matrix.region.state.about':
    'Everything the game remembers about you, along with the code that saves it, loads it, and repairs it when something goes wrong.',
  'matrix.region.rules.about':
    'Small tools and rules that the rest of the game leans on, such as the calendar and randomness that can be repeated exactly.',
  'matrix.region.screens.about':
    'The title screen, the panels, and the buttons, along with the code that decides which screen you should be looking at.',
  'matrix.source.open': 'Read the source',
  'matrix.source.loading': 'Loading the file...',
  'matrix.source.failed':
    'This file could not be downloaded. Check your connection, then go up and open it again. If that fails too, reload the page: your game is saved.',
  'matrix.source.width': 'Width of the source',
  'matrix.sphere.failed':
    "The 3D view can't be drawn in this browser. Everything on it is in the text here, too.",
};
