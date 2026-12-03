import { useCallback, useEffect, useId, useRef, useState } from 'react';

/**
 * Custom styled select dropdown that replaces the native <select> element.
 * Native selects on macOS render an OS-level frosted glass dropdown that
 * cannot be styled with CSS. This component renders a fully styled dropdown
 * matching the game's dark sci-fi theme.
 *
 * Implements standard ARIA listbox keyboard pattern:
 * ArrowDown/ArrowUp to navigate, Enter/Space to select, Escape/Tab to close.
 */
/**
 * @param {{
 *   options: Array<{value: string, label: string}>,
 *   value: string,
 *   onChange: (value: string) => void,
 *   placeholder?: string,
 *   className?: string,
 *   'aria-label'?: string,
 *   filterable?: boolean,
 * }} props - onChange receives the chosen option value
 */
export function CustomSelect({
  options,
  value,
  onChange,
  placeholder = '-- Select --',
  className = '',
  'aria-label': ariaLabel,
  filterable = false,
}) {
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
  const instanceId = useId();

  const selectedOption = options.find((opt) => opt.value === value);
  const displayText = selectedOption ? selectedOption.label : placeholder;
  const needle = query.trim().toLowerCase();
  const shown = needle
    ? options.filter((opt) => opt.label.toLowerCase().includes(needle))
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

  // Scroll focused option into view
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

  /** @param {import('react').KeyboardEvent} e */
  const handleKeyDown = (e) => {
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
      case ' ':
        e.preventDefault();
        if (focusedIndex >= 0 && focusedIndex < shown.length) {
          handleSelect(shown[focusedIndex].value);
        }
        break;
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
    <div className={`custom-select ${className}`} ref={containerRef}>
      <button
        ref={triggerRef}
        className="custom-select-trigger"
        onClick={() => setIsOpen(!isOpen)}
        // Focus stays here while the list is open (aria-activedescendant)
        onKeyDown={handleKeyDown}
        aria-label={ariaLabel}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        role="combobox"
        aria-controls={isOpen ? listId : undefined}
        aria-activedescendant={activeId}
        type="button"
      >
        <span className="custom-select-text">{displayText}</span>
        <span className="custom-select-arrow">{isOpen ? '▴' : '▾'}</span>
      </button>
      {isOpen && (
        <div className="custom-select-dropdown">
          {filterable && (
            <input
              ref={filterRef}
              className="custom-select-filter"
              type="text"
              aria-label="Filter"
              value={query}
              aria-controls={listId}
              aria-activedescendant={activeId}
              onChange={(e) => {
                setQuery(e.target.value);
                setMovedIndex(null);
              }}
              onKeyDown={(e) => {
                // Space, Home and End edit the filter text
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
            className="custom-select-list"
            id={listId}
            role="listbox"
            ref={listRef}
            aria-label={ariaLabel}
          >
            {shown.map((opt, idx) => (
              // Keyboard selection runs through the trigger's onKeyDown
              // eslint-disable-next-line jsx-a11y/click-events-have-key-events
              <li
                key={opt.value}
                id={`cs-opt-${instanceId}-${idx}`}
                className={`custom-select-option${opt.value === value ? ' selected' : ''}${idx === focusedIndex ? ' focused' : ''}`}
                role="option"
                aria-selected={opt.value === value}
                data-selected={opt.value === value ? 'true' : undefined}
                onClick={() => handleSelect(opt.value)}
              >
                {opt.label}
              </li>
            ))}
          </ul>
          {shown.length === 0 && (
            <p className="custom-select-empty" role="status">
              No matches
            </p>
          )}
        </div>
      )}
    </div>
  );
}
