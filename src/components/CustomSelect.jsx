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
 *   onChange: Callback,
 *   placeholder?: string,
 *   className?: string,
 *   'aria-label'?: string,
 * }} props - onChange receives the chosen option value
 */
export function CustomSelect({
  options,
  value,
  onChange,
  placeholder = '-- Select --',
  className = '',
  'aria-label': ariaLabel,
}) {
  const [isOpen, setIsOpenState] = useState(false);
  // null until the user moves focus; until then focus sits on the selection
  const [movedIndex, setMovedIndex] = useState(null);
  const containerRef = useRef(null);
  const listRef = useRef(null);
  const instanceId = useId();

  const selectedOption = options.find((opt) => opt.value === value);
  const displayText = selectedOption ? selectedOption.label : placeholder;
  const selectedIndex = options.indexOf(selectedOption);
  const focusedIndex = !isOpen
    ? -1
    : (movedIndex ?? (selectedIndex >= 0 ? selectedIndex : 0));

  const setIsOpen = useCallback((open) => {
    setIsOpenState(open);
    setMovedIndex(null);
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen, setIsOpen]);

  // Scroll focused option into view
  useEffect(() => {
    if (!isOpen || focusedIndex < 0 || !listRef.current) return;
    const items = listRef.current.querySelectorAll('[role="option"]');
    items[focusedIndex]?.scrollIntoView?.({ block: 'nearest' });
  }, [isOpen, focusedIndex]);

  const handleSelect = useCallback(
    (optionValue) => {
      onChange(optionValue);
      setIsOpen(false);
    },
    [onChange, setIsOpen]
  );

  const handleKeyDown = (e) => {
    if (e.key === 'Escape') {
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
          focusedIndex < options.length - 1 ? focusedIndex + 1 : focusedIndex
        );
        break;
      case 'ArrowUp':
        e.preventDefault();
        setMovedIndex(focusedIndex > 0 ? focusedIndex - 1 : focusedIndex);
        break;
      case 'Enter':
      case ' ':
        e.preventDefault();
        if (focusedIndex >= 0 && focusedIndex < options.length) {
          handleSelect(options[focusedIndex].value);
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
        setMovedIndex(options.length - 1);
        break;
    }
  };

  return (
    <div className={`custom-select ${className}`} ref={containerRef}>
      <button
        className="custom-select-trigger"
        onClick={() => setIsOpen(!isOpen)}
        // Focus stays here while the list is open (aria-activedescendant)
        onKeyDown={handleKeyDown}
        aria-label={ariaLabel}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-activedescendant={
          isOpen && focusedIndex >= 0
            ? `cs-opt-${instanceId}-${focusedIndex}`
            : undefined
        }
        type="button"
      >
        <span className="custom-select-text">{displayText}</span>
        <span className="custom-select-arrow">{isOpen ? '▴' : '▾'}</span>
      </button>
      {isOpen && (
        <ul
          className="custom-select-dropdown"
          role="listbox"
          ref={listRef}
          aria-label={ariaLabel}
        >
          {options.map((opt, idx) => (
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
      )}
    </div>
  );
}
