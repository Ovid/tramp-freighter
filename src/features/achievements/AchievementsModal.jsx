/**
 * @fileoverview The achievements dialog: the player's statistics, then the
 * list of achievements.
 */

import { useT } from '@hooks/useLocale.js';

import { Modal } from '@components/Modal';

import { AchievementsList } from './AchievementsList';
import { StatsSection } from './StatsSection';

/**
 * @param {Object} props
 * @param {boolean} props.isOpen
 * @param {() => void} props.onClose
 */
export function AchievementsModal({ isOpen, onClose }) {
  const t = useT();
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={t('achievements.modal.title')}
    >
      <div id="achievements-modal">
        <StatsSection />
        <hr
          style={{ borderColor: 'rgba(255, 255, 255, 0.1)', margin: '15px 0' }}
        />
        <AchievementsList />
      </div>
    </Modal>
  );
}
