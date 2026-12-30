/** @fileoverview French messages for shared components. */

/** @type {Partial<Record<import('../en/index.js').MessageKey, string>>} */
const FR = {
  'components.customSelect.placeholder': '-- Choisir --',
  'components.customSelect.filter': 'Filtrer',
  'components.customSelect.noMatches': 'Aucun résultat',
  'components.languageSelect.label': 'Langue',
  'components.languageSelect.failed':
    'Impossible de charger la langue ({language}). Vérifiez votre connexion et réessayez. Si l’échec persiste, rechargez la page.',
  'components.captainName.label': 'Votre nom de capitaine',
  'components.captainName.hint':
    'Facultatif, {max, number} caractères au maximum. Laissez vide pour qu’on vous appelle « Capitaine ».',
  'components.captainName.tooLong':
    'Ce nom compte {count, number} caractères. Utilisez-en {max, number} au maximum.',
  'components.captainName.invalid':
    'Ce nom contient des caractères invisibles ou de contrôle. Saisissez-le de nouveau ou choisissez-en un autre.',
  'components.captainName.save': 'Enregistrer le nom',
  'components.captainName.saved': 'Nom enregistré.',
  'components.captainForm.label':
    'Comment souhaitez-vous qu’on s’adresse à vous ?',
  'components.captainForm.neutral': 'Neutre',
  'components.captainForm.masculine': 'Au masculin (prêt)',
  'components.captainForm.feminine': 'Au féminin (prête)',
  'components.captainForm.hint':
    'Ce choix change seulement la façon dont le jeu parle de vous. Vous pouvez le modifier à tout moment.',
  'components.errorBoundary.heading': 'Une erreur est survenue',
  'components.errorBoundary.message':
    'Une erreur s’est produite dans l’application. Rechargez la page pour reprendre.',
  'components.errorBoundary.errorLabel': 'Erreur : ',
  'components.errorBoundary.componentStack': 'Pile des composants',
  'components.errorBoundary.close': 'Fermer',
  'components.errorBoundary.closeMessage':
    'Cette fenêtre n’a pas pu s’afficher. Fermez-la pour continuer à jouer.',
  'components.errorBoundary.mapMessage':
    'La carte stellaire ne peut pas s’afficher. Elle a besoin de WebGL 2. Rechargez le jeu pour réessayer. Si cela ne suffit pas, mettez votre navigateur à jour ou activez l’accélération matérielle dans ses paramètres. Vous pouvez aussi fermer ce message et jouer sans la carte.',
  'components.errorBoundary.reload': 'Recharger l’application',
  'components.modal.close': 'Fermer la fenêtre',
  'components.confirmModal.title': 'Confirmer',
  'components.notification.dismiss': 'Fermer la notification',
};
export default FR;
