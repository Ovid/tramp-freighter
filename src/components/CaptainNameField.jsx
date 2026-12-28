/** @fileoverview The field for the captain's name, wherever it is asked for. */

import { useId } from 'react';

import { CAPTAIN_NAME } from '@game/constants/game.js';
import { useT } from '@hooks/useLocale.js';

import { NameField } from './NameField.jsx';

/**
 * @param {Pick<import('react').ComponentProps<typeof NameField>, 'value' | 'onChange' | 'onEnter' | 'problem'>} props
 */
export function CaptainNameField(props) {
  const t = useT();
  return (
    <NameField
      {...props}
      id={useId()}
      label={t('components.captainName.label')}
      placeholder={t('common.captain')}
      hint={t('components.captainName.hint', {
        max: CAPTAIN_NAME.MAX_CHARACTERS,
      })}
    />
  );
}
