/** @fileoverview The small icon shown before a good's name. */

import portraitStyles from '@components/styles/portrait.module.css';

import { Portrait } from './Portrait.jsx';
import { getGoodIconUrl } from './portrait-url.js';

/**
 * A good's icon, drawn inline before its name. Decorative: the name is
 * always beside it.
 *
 * @param {Object} props
 * @param {string} props.good
 */
export function GoodIcon({ good }) {
  const src = getGoodIconUrl(good);
  if (!src) return null;
  return <Portrait src={src} className={portraitStyles.goodIcon} />;
}
