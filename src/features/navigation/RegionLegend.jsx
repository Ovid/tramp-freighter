/** @fileoverview The key to the star map's Regions view. */

import { regionLegend } from '@game/engine/region-tint.js';
import { useT } from '@hooks/useLocale.js';

import styles from './RegionLegend.module.css';

export function RegionLegend() {
  const t = useT();
  return (
    <ul
      className={styles.regionLegend}
      aria-label={t('navigation.regionLegend.label')}
    >
      {regionLegend().map(({ region, css }) => (
        <li key={region} className={styles.regionLegendItem}>
          <span
            aria-hidden="true"
            className={styles.regionLegendSwatch}
            style={css === null ? undefined : { backgroundColor: css }}
          />
          {css === null
            ? t('navigation.regionLegend.untinted', {
                region: t(`region.${region}.name`),
              })
            : t(`region.${region}.name`)}
        </li>
      ))}
    </ul>
  );
}
