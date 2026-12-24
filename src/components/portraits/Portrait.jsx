/** @fileoverview The image component for character, scene, and item art. */

import { useState } from 'react';

import portraitStyles from '@components/styles/portrait.module.css';

/**
 * Character portrait. Decorative (alt=""), because the character's name is the
 * adjacent heading. Missing art renders nothing rather than a broken icon;
 * tests/unit/portrait-assets.test.js is what catches missing files.
 *
 * @param {Object} props
 * @param {string} props.src
 * @param {string} [props.className]
 */
export function Portrait({ src, className = portraitStyles.portrait }) {
  const [failedSrc, setFailedSrc] = useState(/** @type {string|null} */ (null));

  if (failedSrc === src) return null;

  return (
    <img
      src={src}
      alt=""
      loading="lazy"
      className={className}
      onError={() => setFailedSrc(src)}
    />
  );
}
