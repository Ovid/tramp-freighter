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
    'Everything you are playing, as a map. Pick a region to see its files, and a file to see what it does, what it links to, and how well it is tested.',
  'matrix.top.source':
    "These are the project's own figures, measured when this version was built. Run “make cover” in a copy of the code to reproduce the coverage and the test results.",
  'matrix.figures': 'Figures',
  'matrix.figure.files': 'Code files',
  'matrix.figure.testFiles': 'Test files',
  'matrix.figure.coverage': 'Statement coverage',
  'matrix.figure.decisions': 'Recorded design decisions',
  'matrix.figure.untested': 'Files no test imports directly',
  'matrix.figure.untestedNote':
    'This does not mean untested: many are tested through the files that use them.',
  'matrix.figure.lines': 'Lines',
  'matrix.figure.notMeasured': 'Not measured',
  'matrix.figure.notMeasuredBuild': 'Not measured in this build',
  'matrix.figure.unmeasured':
    '{count, plural, one {# file was not measured and is not counted.} other {# files were not measured and are not counted.}}',
  'matrix.number': '{value, number}',
  'matrix.lines': '{count, plural, one {# line} other {# lines}}',
  'matrix.fileCount': '{count, plural, one {# file} other {# files}}',
  'matrix.weak.leastCovered': 'Least covered files',
  'matrix.weak.notMeasured': 'Coverage was not measured in this build.',
  'matrix.weak.largest': 'Largest files',
  'matrix.regions': 'Regions',
  'matrix.decisions': 'Design decisions',
  'matrix.issues': 'Known issues',
  'matrix.issues.backlog': 'Main backlog',
  'matrix.issues.reviews': 'Findings left by code reviews',
  'matrix.issues.reviewsNote': 'These are unchecked and may be out of date.',
  'matrix.region.files': 'Files',
  'matrix.file.uses': 'Uses',
  'matrix.file.usedBy': 'Used by',
  'matrix.file.noLinks': 'No files in the game.',
  'matrix.file.tests': 'Tests that import it',
  'matrix.file.noTests':
    'No test imports it directly. That does not mean untested: tests can reach it through the files that use it.',
  'matrix.region.encounters.about':
    'Pirates, customs inspections, breakdowns, and distress calls: when they happen, what you can do, and what it costs.',
  'matrix.region.people.about':
    'The people you meet, what they say and offer, the jobs you take, and the stories that run through the game.',
  'matrix.region.travel.about':
    'The stars, the wormholes between them, the 3D map, and the jumps you make on it.',
  'matrix.region.trade.about':
    'Buying and selling, cargo, money and debt, and everything about your ship: fuel, repairs, and upgrades.',
  'matrix.region.language.about':
    'Showing the game in English, French, or Spanish, and making its sounds.',
  'matrix.region.state.about':
    'What the game remembers about you, and how it saves, loads, and repairs that.',
  'matrix.region.rules.about':
    'Small tools and rules that the rest of the game shares, such as repeatable randomness and the calendar.',
  'matrix.region.screens.about':
    'The title screen, the panels and buttons, and the code that puts the right screen in front of you.',
  'matrix.source.open': 'Read the source',
  'matrix.source.loading': 'Loading the file...',
  'matrix.source.failed':
    'This file could not be downloaded. Check your connection, then go up and open it again.',
  'matrix.sphere.failed':
    "The 3D view can't be drawn in this browser. Everything on it is in the text here, too.",
};
