/**
 * @fileoverview A dropdown to use instead of a native <select>, whose list
 * browsers draw in the system's colours. It can filter its options as the
 * player types.
 */

import { useCallback, useEffect, useId, useRef, useState } from 'react';

import { useT } from '@hooks/useLocale.js';

import { isComposing } from './ime.js';
import { DOUBLE_CLICK_MS } from './ui-config.js';

import styles from './CustomSelect.module.css';

const VARIANT_CLASS = {
  toolbar: styles.toolbar,
  'dev-admin': styles.devAdmin,
};

/**
 * Text as the filter compares it. Players leave out accents, and keyboards
 * type a straight apostrophe where French labels have a curly one.
 * @param {string} text
 */
function foldForSearch(text) {
  // NFD, not NFKD, which would turn Omicron's superscript 2 into a plain 2
  return text
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .replace(/’/g, "'")
    .toLowerCase();
}

/**
 * Its keys follow the ARIA listbox pattern. Shows `placeholder` while no option
 * has `value`. `onChange` also runs when the player picks the option already
 * selected.
 *
 * @param {{
 *   options: Array<{value: string, label: string, lang?: string}>,
 *   value: string,
 *   onChange: (value: string) => void,
 *   placeholder?: string,
 *   variant?: 'toolbar' | 'dev-admin',
 *   'aria-label'?: string,
 *   filterable?: boolean,
 * }} props
 */
export function CustomSelect({
  options,
  value,
  onChange,
  placeholder,
  variant,
  'aria-label': ariaLabel,
  filterable = false,
}) {
  const t = useT();
  const [isOpen, setIsOpenState] = useState(false);
  // null until the user moves focus; until then focus sits on the selection
  const [movedIndex, setMovedIndex] = useState(
    /** @type {number|null} */ (null)
  );
  const [query, setQuery] = useState('');
  const containerRef = useRef(/** @type {HTMLDivElement|null} */ (null));
  const listRef = useRef(/** @type {HTMLUListElement|null} */ (null));
  const triggerRef = useRef(/** @type {HTMLButtonElement|null} */ (null));
  const filterRef = useRef(/** @type {HTMLInputElement|null} */ (null));
  const triggerClickedAt = useRef(0);
  const instanceId = useId();

  const selectedOption = options.find((opt) => opt.value === value);
  const displayText = selectedOption
    ? selectedOption.label
    : (placeholder ?? t('components.customSelect.placeholder'));
  const needle = foldForSearch(query.trim());
  const shown = needle
    ? options.filter((opt) => foldForSearch(opt.label).includes(needle))
    : options;
  const selectedIndex = selectedOption ? shown.indexOf(selectedOption) : -1;
  const focusedIndex = !isOpen
    ? -1
    : (movedIndex ?? (selectedIndex >= 0 ? selectedIndex : 0));
  const activeId =
    focusedIndex >= 0 && focusedIndex < shown.length
      ? `cs-opt-${instanceId}-${focusedIndex}`
      : undefined;
  const listId = `cs-list-${instanceId}`;

  const setIsOpen = useCallback((/** @type {boolean} */ open) => {
    setIsOpenState(open);
    setMovedIndex(null);
    setQuery('');
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    /** @param {MouseEvent} e */
    const handleClickOutside = (e) => {
      const target = /** @type {Node|null} */ (e.target);
      if (containerRef.current && !containerRef.current.contains(target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen, setIsOpen]);

  // On a phone, focusing the box would raise the on-screen keyboard every
  // time the list opens, so only a mouse or trackpad gets it focused.
  useEffect(() => {
    if (isOpen && window.matchMedia('(pointer: fine)').matches) {
      filterRef.current?.focus();
    }
  }, [isOpen]);

  // A menu that scrolls can cut off the options below the selected one. This
  // runs before the effect that shows the focused option, which must win when
  // the list is taller than the menu.
  useEffect(() => {
    if (isOpen) listRef.current?.scrollIntoView?.({ block: 'nearest' });
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen || focusedIndex < 0 || !listRef.current) return;
    const items = listRef.current.querySelectorAll('[role="option"]');
    items[focusedIndex]?.scrollIntoView?.({ block: 'nearest' });
  }, [isOpen, focusedIndex]);

  const handleSelect = useCallback(
    /** @param {string} optionValue */
    (optionValue) => {
      onChange(optionValue);
      setIsOpen(false);
    },
    [onChange, setIsOpen]
  );

  /**
   * Opening the list can scroll the menu it is in, so the second half of a
   * double-click on the trigger can land on an option.
   *
   * @param {import('react').MouseEvent} e
   * @param {string} optionValue
   */
  const handleOptionClick = (e, optionValue) => {
    // Assistive technology clicks with detail 0. Not detail > 1: a browser may
    // restart that count when the element under the pointer changes.
    const isDoubleClick =
      e.detail !== 0 &&
      e.timeStamp - triggerClickedAt.current < DOUBLE_CLICK_MS;
    if (!isDoubleClick) handleSelect(optionValue);
  };

  /** @param {import('react').KeyboardEvent} e */
  const handleKeyDown = (e) => {
    // A held Space would open the list, pick from it, open it again, and so on
    if (e.key === ' ' && e.repeat) {
      e.preventDefault();
      return;
    }

    if (e.key === 'Escape') {
      // Only the list closes; a hosting panel closes on a later Escape
      if (isOpen) e.stopPropagation();
      setIsOpen(false);
      return;
    }

    if (!isOpen) {
      if (
        e.key === 'ArrowDown' ||
        e.key === 'ArrowUp' ||
        e.key === 'Enter' ||
        e.key === ' '
      ) {
        e.preventDefault();
        setIsOpen(true);
      }
      return;
    }

    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        setMovedIndex(
          focusedIndex < shown.length - 1 ? focusedIndex + 1 : focusedIndex
        );
        break;
      case 'ArrowUp':
        e.preventDefault();
        setMovedIndex(focusedIndex > 0 ? focusedIndex - 1 : focusedIndex);
        break;
      case 'Enter':
      case ' ': {
        e.preventDefault();
        const focused = shown[focusedIndex];
        if (focused) handleSelect(focused.value);
        break;
      }
      case 'Tab':
        setIsOpen(false);
        break;
      case 'Home':
        e.preventDefault();
        setMovedIndex(0);
        break;
      case 'End':
        e.preventDefault();
        setMovedIndex(shown.length - 1);
        break;
    }
  };

  return (
    <div
      className={[styles.customSelect, variant && VARIANT_CLASS[variant]]
        .filter(Boolean)
        .join(' ')}
      ref={containerRef}
    >
      <button
        ref={triggerRef}
        className={styles.customSelectTrigger}
        onClick={(e) => {
          triggerClickedAt.current = e.timeStamp;
          setIsOpen(!isOpen);
        }}
        // Unless the filter box takes it, focus stays here while the list is open
        onKeyDown={handleKeyDown}
        aria-label={ariaLabel}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        role="combobox"
        aria-controls={isOpen ? listId : undefined}
        aria-activedescendant={activeId}
        type="button"
      >
        <span className={styles.customSelectText}>{displayText}</span>
        <span className={styles.customSelectArrow}>{isOpen ? '▴' : '▾'}</span>
      </button>
      {isOpen && (
        <div className={styles.customSelectDropdown}>
          {filterable && (
            <input
              ref={filterRef}
              className={styles.customSelectFilter}
              type="text"
              aria-label={t('components.customSelect.filter')}
              value={query}
              aria-controls={listId}
              aria-activedescendant={activeId}
              onChange={(e) => {
                setQuery(e.target.value);
                setMovedIndex(null);
              }}
              onKeyDown={(e) => {
                if (isComposing(e)) {
                  e.stopPropagation();
                  return;
                }
                // Space, Home, and End edit the filter text
                if ([' ', 'Home', 'End'].includes(e.key)) return;
                handleKeyDown(e);
                // The box unmounts when the list closes; Enter with no
                // matches picks nothing, so the list and box stay open
                if (e.key === 'Escape' || (e.key === 'Enter' && activeId)) {
                  triggerRef.current?.focus();
                }
              }}
            />
          )}
          <ul
            className={styles.customSelectList}
            id={listId}
            role="listbox"
            ref={listRef}
            aria-label={ariaLabel}
          >
            {shown.map((opt, idx) => (
              // Keyboard selection runs through handleKeyDown, because focus stays on
              // the trigger or the filter box
              // eslint-disable-next-line jsx-a11y/click-events-have-key-events
              <li
                key={opt.value}
                id={`cs-opt-${instanceId}-${idx}`}
                className={[
                  styles.customSelectOption,
                  opt.value === value && styles.selected,
                  idx === focusedIndex && styles.focused,
                ]
                  .filter(Boolean)
                  .join(' ')}
                role="option"
                lang={opt.lang}
                aria-selected={opt.value === value}
                data-selected={opt.value === value ? 'true' : undefined}
                onClick={(e) => handleOptionClick(e, opt.value)}
              >
                {opt.label}
              </li>
            ))}
          </ul>
          {shown.length === 0 && (
            <p className={styles.customSelectEmpty} role="status">
              {t('components.customSelect.noMatches')}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
