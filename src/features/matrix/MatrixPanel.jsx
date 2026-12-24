/**
 * @fileoverview The code viewer's evidence, in text: figures, lists of files,
 * and links. Everything on the sphere can be reached from here, so the viewer
 * works without it.
 */

import { useId, useLayoutEffect, useRef } from 'react';
import { Color } from 'three';

import { MATRIX_CONFIG } from '@game/render-config.js';
import { mayTakeFocus } from '@hooks/useFocusTrap';
import { useT } from '@hooks/useLocale.js';

import { WEAK_SPOT_COUNT } from '@components/ui-config.js';

import { regionLinks } from './matrix-layout.js';
import { levelOf, regionKey } from './matrix-navigation.js';

import styles from './MatrixPanel.module.css';

/** @typedef {import('virtual:code-map').CodeFile} CodeFile */
/** @typedef {import('virtual:code-map').CodeMap} CodeMap */
/** @typedef {(move: import('./matrix-navigation.js').Move) => void} OnMove */
/** @typedef {(paths: string[]) => CodeFile[]} FilesAt */

/**
 * The colour something has on the sphere. Decoration: the words beside it say
 * what it is.
 * @param {{color: number | undefined}} props
 */
function Swatch({ color }) {
  if (color === undefined) return null;
  return (
    <span
      className={styles.swatch}
      data-swatch
      style={{ backgroundColor: new Color(color).getStyle() }}
    />
  );
}

/** @param {{title: string, color?: number, children: React.ReactNode}} props */
function Section({ title, color, children }) {
  const id = useId();
  return (
    <section aria-labelledby={id}>
      <h3 id={id} className={styles.sectionTitle}>
        <Swatch color={color} />
        {title}
      </h3>
      {children}
    </section>
  );
}

/** @param {{term: string, note?: string | null, children: React.ReactNode}} props */
function Figure({ term, note, children }) {
  return (
    <div className={styles.figure}>
      <dt>{term}</dt>
      <dd className={styles.figureValue}>
        {children}
        {note && <span className={styles.note}>{note}</span>}
      </dd>
    </div>
  );
}

/**
 * @param {object} props
 * @param {CodeFile[]} props.files
 * @param {(file: CodeFile) => string[]} props.details - Shown after the name
 * @param {OnMove} props.onMove
 */
function FileList({ files, details, onMove }) {
  return (
    <ul role="list" className={styles.list}>
      {files.map((file) => (
        <li key={file.path}>
          <button
            className={styles.item}
            onClick={() =>
              onMove({ type: 'open', region: file.region, file: file.path })
            }
          >
            <span lang="en">{file.label}</span>
            {details(file).map((detail) => (
              <span key={detail} className={styles.detail}>
                {' '}
                {detail}
              </span>
            ))}
          </button>
        </li>
      ))}
    </ul>
  );
}

/** @param {{regions: Array<{id: string, detail: string}>, onMove: OnMove}} props */
function RegionList({ regions, onMove }) {
  const t = useT();
  return (
    <ul role="list" className={styles.list}>
      {regions.map(({ id, detail }) => (
        <li key={id}>
          <button
            className={styles.item}
            onClick={() => onMove({ type: 'open', region: id })}
          >
            <span>
              <Swatch color={MATRIX_CONFIG.regionColors[id]} />
              {t(regionKey(id))}
            </span>{' '}
            <span className={styles.detail}>{detail}</span>
          </button>
        </li>
      ))}
    </ul>
  );
}

/** @param {{links: Array<{url: string, text: string, lang?: string}>}} props */
function LinkList({ links }) {
  return (
    <ul role="list" className={styles.list}>
      {links.map(({ url, text, lang }) => (
        <li key={url}>
          <a
            className={styles.item}
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            lang={lang}
          >
            {text}
          </a>
        </li>
      ))}
    </ul>
  );
}

/** @param {{map: CodeMap, onMove: OnMove}} props */
function Overall({ map, onMove }) {
  const t = useT();
  const { totals } = map;
  const leastCovered = map.files
    .flatMap((file) =>
      file.coverage === null ? [] : [{ file, coverage: file.coverage }]
    )
    .sort((a, b) => a.coverage - b.coverage)
    .slice(0, WEAK_SPOT_COUNT)
    .map(({ file }) => file);
  const largest = [...map.files]
    .sort((a, b) => b.lines - a.lines)
    .slice(0, WEAK_SPOT_COUNT);

  return (
    <>
      <p>{t('matrix.top.intro')}</p>
      <p>{t('matrix.top.beams')}</p>
      <Section title={t('matrix.figures')}>
        <dl className={styles.figures}>
          <Figure term={t('matrix.figure.files')}>
            {t('matrix.number', { value: totals.files })}
          </Figure>
          <Figure term={t('matrix.figure.testFiles')}>
            {t('matrix.number', { value: totals.testFiles })}
          </Figure>
          <Figure
            term={t('matrix.figure.coverage')}
            note={
              totals.coverage !== null && totals.unmeasured > 0
                ? t('matrix.figure.unmeasured', { count: totals.unmeasured })
                : null
            }
          >
            {totals.coverage === null
              ? t('matrix.figure.notMeasuredBuild')
              : t('common.percent', { value: totals.coverage })}
          </Figure>
          <Figure term={t('matrix.figure.decisions')}>
            {t('matrix.number', { value: map.adrs.length })}
          </Figure>
          <Figure
            term={t('matrix.figure.untested')}
            note={t('matrix.figure.untestedNote')}
          >
            {t('matrix.number', { value: totals.untested })}
          </Figure>
        </dl>
        <p className={styles.note}>{t('matrix.top.source')}</p>
      </Section>
      <Section title={t('matrix.regions')}>
        <RegionList
          regions={map.regions.map(({ id, files }) => ({
            id,
            detail: t('matrix.fileCount', { count: files.length }),
          }))}
          onMove={onMove}
        />
      </Section>
      <Section title={t('matrix.weak.leastCovered')}>
        {leastCovered.length === 0 ? (
          <p>{t('matrix.weak.notMeasured')}</p>
        ) : (
          <FileList
            files={leastCovered}
            details={({ coverage }) => [
              t('common.percent', { value: coverage }),
            ]}
            onMove={onMove}
          />
        )}
      </Section>
      <Section title={t('matrix.weak.largest')}>
        <FileList
          files={largest}
          details={({ lines }) => [t('matrix.lines', { count: lines })]}
          onMove={onMove}
        />
      </Section>
      <Section title={t('matrix.issues')}>
        <LinkList
          links={[
            { url: map.links.backlog, text: t('matrix.issues.backlog') },
            { url: map.links.reviewBacklog, text: t('matrix.issues.reviews') },
          ]}
        />
        <p className={styles.note}>{t('matrix.issues.reviewsNote')}</p>
      </Section>
      <Section title={t('matrix.decisions')}>
        <LinkList
          links={map.adrs.map(({ url, title }) => ({
            url,
            text: title,
            lang: 'en',
          }))}
        />
      </Section>
    </>
  );
}

/** @param {{region: string, map: CodeMap, files: CodeFile[], onMove: OnMove}} props */
function Region({ region, map, files, onMove }) {
  const t = useT();
  // What the beams show, for anyone who can't see them
  const linked = regionLinks(map.files)
    .filter(({ from, to }) => from === region || to === region)
    .sort((a, b) => b.count - a.count)
    .map(({ from, to, count }) => ({
      id: from === region ? to : from,
      detail: t('matrix.linkCount', { count }),
    }));
  return (
    <>
      <p>{t(regionKey(region, 'about'))}</p>
      <Section title={t('matrix.region.files')}>
        <FileList
          files={files}
          details={({ lines, coverage }) => [
            t('matrix.lines', { count: lines }),
            coverage === null
              ? t('matrix.figure.notMeasured')
              : t('common.percent', { value: coverage }),
          ]}
          onMove={onMove}
        />
      </Section>
      <Section title={t('matrix.region.links')}>
        {linked.length === 0 ? (
          <p>{t('matrix.region.noLinks')}</p>
        ) : (
          <RegionList regions={linked} onMove={onMove} />
        )}
      </Section>
    </>
  );
}

/** @param {{file: CodeFile, map: CodeMap, filesAt: FilesAt, onMove: OnMove}} props */
function File({ file, map, filesAt, onMove }) {
  const t = useT();
  /** @param {string[]} paths */
  const linked = (paths) =>
    paths.length === 0 ? (
      <p>{t('matrix.file.noLinks')}</p>
    ) : (
      <FileList
        files={filesAt(paths)}
        // Said only when following the link leaves this region
        details={({ region }) =>
          region === file.region ? [] : [t(regionKey(region))]
        }
        onMove={onMove}
      />
    );
  return (
    <>
      <p lang="en" className={styles.path}>
        {file.path}
      </p>
      <p lang="en" className={styles.overview}>
        {file.overview}
      </p>
      <button
        className={styles.openSource}
        onClick={() => onMove({ type: 'openSource' })}
      >
        {t('matrix.source.open')}
      </button>
      <dl className={styles.figures}>
        <Figure term={t('matrix.figure.lines')}>
          {t('matrix.number', { value: file.lines })}
        </Figure>
        <Figure term={t('matrix.figure.coverage')}>
          {file.coverage === null
            ? t('matrix.figure.notMeasured')
            : t('common.percent', { value: file.coverage })}
        </Figure>
      </dl>
      <Section
        title={t('matrix.file.uses')}
        color={MATRIX_CONFIG.laneColors.uses}
      >
        {linked(file.uses)}
      </Section>
      <Section
        title={t('matrix.file.usedBy')}
        color={MATRIX_CONFIG.laneColors.usedBy}
      >
        {linked(file.usedBy)}
      </Section>
      <Section title={t('matrix.file.tests')}>
        {file.tests.length === 0 ? (
          <p>{t('matrix.file.noTests')}</p>
        ) : (
          <LinkList
            links={file.tests.map((path) => ({
              url: map.links.built + path,
              text: path,
              lang: 'en',
            }))}
          />
        )}
      </Section>
    </>
  );
}

/**
 * Give it a new key for each place, so that it starts at the top, with focus
 * on the heading.
 *
 * @param {object} props
 * @param {CodeMap} props.map
 * @param {import('./matrix-navigation.js').Place} props.place
 * @param {OnMove} props.onMove
 */
export function MatrixPanel({ map, place, onMove }) {
  const t = useT();
  const headingRef = useRef(/** @type {HTMLHeadingElement | null} */ (null));
  // A screen reader reads out what gets focus, so this announces the move
  useLayoutEffect(() => {
    const heading = headingRef.current;
    if (heading && mayTakeFocus(heading)) heading.focus();
  }, []);

  const byPath = new Map(map.files.map((file) => [file.path, file]));
  /** @type {FilesAt} */
  const filesAt = (paths) => paths.flatMap((path) => byPath.get(path) ?? []);
  const file = place.file ? byPath.get(place.file) : undefined;
  const region = map.regions.find(({ id }) => id === place.region);

  return (
    <div className={styles.panel} data-level={levelOf(place)}>
      <h2 ref={headingRef} tabIndex={-1} className={styles.heading}>
        {file ? (
          <span lang="en">{file.label}</span>
        ) : region ? (
          t(regionKey(region.id))
        ) : (
          t('matrix.top.heading')
        )}
      </h2>
      {file ? (
        <File file={file} map={map} filesAt={filesAt} onMove={onMove} />
      ) : region ? (
        <Region
          region={region.id}
          map={map}
          files={filesAt(region.files)}
          onMove={onMove}
        />
      ) : (
        <Overall map={map} onMove={onMove} />
      )}
    </div>
  );
}
