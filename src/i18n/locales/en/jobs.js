/**
 * @fileoverview English messages for the job board and job completion. Keys
 * are permanent.
 */

export default {
  'jobs.board.close': 'Close mission board',
  'jobs.board.title': 'Job Board',
  'jobs.board.accepted': 'Accepted: {title}',
  'jobs.board.priority': 'PRIORITY',
  'jobs.board.passengerType':
    '{type, select, refugee {Refugee} business {Business} wealthy {Wealthy} scientist {Scientist} family {Family} other {{type}}}',
  'jobs.board.passengerLine': '“{line}”',
  'jobs.board.spaceRequired':
    'Space Required: {count, plural, one {# unit} other {# units}}',
  'jobs.board.cargo': 'Cargo: {quantity} {good}',
  'jobs.board.deliver': 'Deliver: {quantity} {good}',
  'jobs.board.discreet': 'Discreet Delivery',
  'jobs.board.deadline':
    'Deadline: {count, plural, one {# day} other {# days}}',
  'jobs.board.pays': 'Pays: {credits}',
  'jobs.board.saturatedTitle':
    'Haulers on this route are plentiful — reduced pay',
  'jobs.board.saturatedLabel':
    'Reduced pay: haulers on this route are plentiful',
  'jobs.board.onTimeBonus': '+{percent}% if delivered on time',
  'jobs.board.failureCost':
    'Miss the deadline or abandon: {fee} fee, no work here for {days, plural, one {# day} other {# days}}.',
  'jobs.board.accept': 'Accept',
  'jobs.board.banned':
    "The station master remembers the contract you didn't finish. No work for you here for another {days, plural, one {# day} other {# days}}.",
  'jobs.board.empty': 'No contracts available. Check back tomorrow.',
  'jobs.board.back': 'Back to Station',
  'jobs.route.direct': '1 hop — direct jump',
  'jobs.route.multi':
    '{hops, plural, one {# hop} other {# hops}} — ~{days} days travel',
  'jobs.feasibility.impossible': 'Deadline likely impossible',
  'jobs.feasibility.tight': 'Tight deadline',
  'jobs.complete.title': 'Job Complete!',
  'jobs.complete.disembarks': '{name} disembarks.',
  'jobs.complete.satisfaction': 'Satisfaction: {value}% ({label})',
  'jobs.complete.satisfaction.verySatisfied': 'Very Satisfied',
  'jobs.complete.satisfaction.satisfied': 'Satisfied',
  'jobs.complete.satisfaction.neutral': 'Neutral',
  'jobs.complete.satisfaction.dissatisfied': 'Dissatisfied',
  'jobs.complete.satisfaction.veryDissatisfied': 'Very Dissatisfied',
  'jobs.complete.payment': 'Payment:',
  'jobs.complete.unpaid': 'Unpaid. Cole rep +{rep}',
  'jobs.complete.fareCut': 'Fare reduced for low satisfaction',
  'jobs.complete.onTimeBonus': 'Includes on-time bonus',
  'jobs.complete.coleCut': "Cole's cut: -{amount} (does not reduce your debt)",
  'jobs.complete.youReceive': 'You receive: {amount}',
  'jobs.complete.collect': 'Collect Payment',
};
