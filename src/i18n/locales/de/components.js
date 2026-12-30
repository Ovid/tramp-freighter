/** @fileoverview German messages for shared components. */

/** @type {Partial<Record<import('../en/index.js').MessageKey, string>>} */
const DE = {
  'components.customSelect.placeholder': '– Auswählen –',
  'components.customSelect.filter': 'Filter',
  'components.customSelect.noMatches': 'Keine Treffer',
  'components.languageSelect.label': 'Sprache',
  'components.languageSelect.failed':
    '{language} konnte nicht geladen werden. Prüf deine Verbindung und versuch es noch einmal. Klappt es dann immer noch nicht, lade die Seite neu.',
  'components.captainName.label': 'Dein Name als Captain',
  'components.captainName.hint':
    'Freiwillig, höchstens {max, number} Zeichen. Bleibt das Feld leer, wirst du mit „Captain“ angesprochen.',
  'components.captainName.tooLong':
    'Dieser Name ist {count, number} Zeichen lang. Erlaubt sind höchstens {max, number}.',
  'components.captainName.invalid':
    'Dieser Name enthält unsichtbare Zeichen oder Steuerzeichen. Tipp ihn noch einmal ein oder nimm einen anderen.',
  'components.captainName.save': 'Name speichern',
  'components.captainName.saved': 'Name gespeichert.',
  'components.captainForm.label': 'Wie möchtest du angesprochen werden?',
  'components.captainForm.neutral': 'Neutral',
  'components.captainForm.masculine': 'Männliche Formen (Händler, Kollege)',
  'components.captainForm.feminine': 'Weibliche Formen (Händlerin, Kollegin)',
  'components.captainForm.hint':
    'Das ändert nur, wie das Spiel dich anspricht. Du kannst es jederzeit ändern.',
  'components.errorBoundary.heading': 'Etwas ist schiefgegangen',
  'components.errorBoundary.message':
    'In der Anwendung ist ein Fehler aufgetreten. Lade die Seite neu, um weiterzuspielen.',
  'components.errorBoundary.errorLabel': 'Fehler: ',
  'components.errorBoundary.componentStack': 'Komponenten-Stack',
  'components.errorBoundary.close': 'Schließen',
  'components.errorBoundary.closeMessage':
    'Dieses Fenster konnte nicht angezeigt werden. Schließ es, um weiterzuspielen.',
  'components.errorBoundary.mapMessage':
    'Die Sternenkarte lässt sich nicht anzeigen. Sie braucht WebGL 2. Lade das Spiel neu, um es noch einmal zu versuchen. Hilft das nicht, aktualisiere deinen Browser oder schalte in seinen Einstellungen die Hardwarebeschleunigung ein. Du kannst diese Meldung auch schließen und ohne Karte weiterspielen.',
  'components.errorBoundary.reload': 'Neu laden',
  'components.modal.close': 'Fenster schließen',
  'components.confirmModal.title': 'Bestätigen',
  'components.notification.dismiss': 'Meldung schließen',
};
export default DE;
