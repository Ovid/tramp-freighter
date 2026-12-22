import { regionLegend } from '@game/engine/region-tint.js';
import { useT } from '@hooks/useLocale.js';

import styles from './RegionLegend.module.css';

const ENTRIES = regionLegend();

/** Names each region beside its colour on the star map's Regions view. */
export function RegionLegend() {
  const t = useT();
  return (
    <ul
      className={styles.regionLegend}
      aria-label={t('navigation.regionLegend.label')}
    >
      {ENTRIES.map(({ region, css }) => (
        <li key={region} className={styles.regionLegendItem}>
          <span
            aria-hidden="true"
            className={styles.regionLegendSwatch}
            style={css === null ? undefined : { backgroundColor: css }}
          />
          {t(`region.${region}.name`)}
          {css === null && ` (${t('navigation.regionLegend.untinted')})`}
        </li>
      ))}
    </ul>
  );
}
