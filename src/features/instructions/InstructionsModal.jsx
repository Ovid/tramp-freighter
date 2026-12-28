/**
 * @fileoverview The captain's briefing: the game's rules in one dialog. The
 * step-by-step introduction is Tutorial.jsx.
 */

import { useT } from '@hooks/useLocale.js';
import { withElements } from '@i18n/with-elements.jsx';

import { Modal } from '@components/Modal';
import { Portrait } from '@components/portraits/Portrait.jsx';
import { getPortraitUrl } from '@components/portraits/portrait-url.js';
import portraitStyles from '@components/styles/portrait.module.css';

import styles from './InstructionsModal.module.css';

/**
 * @param {Object} props
 * @param {boolean} props.isOpen
 * @param {() => void} props.onClose
 * @param {string|null} props.shipName - Null or empty shows the default name
 */
export function InstructionsModal({ isOpen, onClose, shipName }) {
  const t = useT();
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={t('instructions.modal.title')}
    >
      <div className={styles.instructionsContent}>
        <section className={styles.instructionsSection}>
          <h3>{t('instructions.goal.heading')}</h3>
          <p>{t('instructions.goal.retire')}</p>
          <p>
            {withElements(t, 'instructions.goal.debt', {
              finance: <strong>{t('station.menu.finance')}</strong>,
            })}
          </p>
          <p>{t('instructions.goal.reputation')}</p>
          <p>
            {withElements(t, 'instructions.goal.clearDebt', {
              more: <em>{t('instructions.goal.clearDebtMore')}</em>,
            })}
          </p>
          <p>
            {withElements(t, 'instructions.goal.cargo', {
              electronics: (
                <strong>{t('instructions.goal.electronics')}</strong>
              ),
              parts: <strong>{t('instructions.goal.parts')}</strong>,
              medicine: <strong>{t('instructions.goal.medicine')}</strong>,
              restricted: <strong>{t('trade.panel.restricted')}</strong>,
              manifest: <strong>{t('station.menu.cargoManifest')}</strong>,
            })}
          </p>
        </section>

        <section className={styles.instructionsSection}>
          <h3>{t('instructions.navigation.heading')}</h3>
          <p>
            {withElements(t, 'instructions.navigation.travel', {
              systemInfo: <strong>{t('hud.quickAccess.systemInfo')}</strong>,
            })}
          </p>
          <p>
            {withElements(t, 'instructions.navigation.buttons', {
              achievements: (
                <strong>{t('navigation.cameraControls.achievements')}</strong>
              ),
              settings: (
                <strong>{t('navigation.cameraControls.settings')}</strong>
              ),
            })}
          </p>
        </section>

        <section className={styles.instructionsSection}>
          <h3>{t('instructions.ship.heading')}</h3>
          <Portrait
            src={getPortraitUrl('ship', 'tanaka_mk3')}
            className={`${portraitStyles.portrait} ${styles.shipArt}`}
          />
          <p>
            {withElements(t, 'instructions.ship.quirks', {
              shipName: (
                <em>{shipName || t('instructions.ship.defaultName')}</em>
              ),
              shipStatus: <strong>{t('station.menu.shipStatus')}</strong>,
            })}
          </p>
          <p>{t('instructions.ship.wear')}</p>
        </section>

        <section className={styles.instructionsSection}>
          <h3>{t('instructions.stations.heading')}</h3>
          <p>
            {withElements(t, 'instructions.stations.dock', {
              dock: <strong>{t('hud.quickAccess.dock')}</strong>,
            })}
          </p>
          <p>
            {withElements(t, 'instructions.stations.infoBroker', {
              infoBroker: <strong>{t('station.menu.infoBroker')}</strong>,
            })}
          </p>
          <p>
            {withElements(t, 'instructions.stations.jobBoard', {
              jobBoard: <strong>{t('station.menu.jobBoard')}</strong>,
            })}
          </p>
          <p>
            {withElements(t, 'instructions.stations.people', {
              people: <strong>{t('instructions.stations.peopleLabel')}</strong>,
            })}
          </p>
        </section>

        <section className={styles.instructionsSection}>
          <h3>{t('instructions.science.heading')}</h3>
          <p>{t('instructions.science.realStars')}</p>
          <p>{t('instructions.science.catalogue')}</p>
          <p>{t('instructions.science.antimatter')}</p>
        </section>
      </div>
    </Modal>
  );
}
