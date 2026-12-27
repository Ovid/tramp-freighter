/** @fileoverview Renames the captain from a settings menu. */

import { useState } from 'react';

import { useT } from '@hooks/useLocale.js';

import { CaptainNameField } from './CaptainNameField.jsx';

import styles from './CaptainNameSetting.module.css';

/**
 * @typedef {import('@game/state/game-coordinator.js').GameCoordinator} GameCoordinator
 */

/**
 * @param {Object} props
 * @param {string} props.name - The name when the menu opens, '' for none
 * @param {GameCoordinator['updateCaptainName']} props.onRename
 */
export function CaptainNameSetting({ name, onRename }) {
  const t = useT();
  const [typed, setTyped] = useState(name);
  const [result, setResult] = useState(
    /** @type {ReturnType<typeof onRename>|null} */ (null)
  );
  const save = () => setResult(onRename(typed));

  return (
    <div className={styles.captainNameSetting}>
      <CaptainNameField
        value={typed}
        onChange={(next) => {
          setTyped(next);
          setResult(null);
        }}
        onEnter={save}
        problem={result?.success === false ? result : null}
      />
      <div className={styles.saveRow}>
        <button type="button" onClick={save}>
          {t('components.captainName.save')}
        </button>
        {/* Always there: a live region that arrives with its text is not read */}
        <span role="status">
          {result?.success ? t('components.captainName.saved') : ''}
        </span>
      </div>
    </div>
  );
}
