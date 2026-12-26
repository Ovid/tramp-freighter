import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { CustomSelect } from '../../src/components/CustomSelect';
import { DOUBLE_CLICK_MS } from '../../src/components/ui-config.js';

/** A click as a pointer makes it: with a detail, and at a time we choose */
function pointerClick(element, timeStamp) {
  const event = new MouseEvent('click', { bubbles: true, detail: 1 });
  Object.defineProperty(event, 'timeStamp', { value: timeStamp });
  fireEvent(element, event);
}

describe('CustomSelect', () => {
  const options = [
    { value: '0', label: 'Sol' },
    { value: '1', label: 'Proxima Centauri C' },
    { value: '2', label: 'Alpha Centauri A' },
  ];

  let onChange;

  beforeEach(() => {
    onChange = vi.fn();
  });

  // A caller picks a look by name; the class itself is the module's business
  it.each([
    ['toolbar', 'toolbar'],
    ['dev-admin', 'dev-admin'],
  ])('variant %s adds its class to the root', (variant, cls) => {
    const { container } = render(
      <CustomSelect
        variant={variant}
        options={options}
        value=""
        onChange={onChange}
        aria-label="x"
      />
    );
    expect(container.firstElementChild?.classList.contains(cls)).toBe(true);
  });

  it('renders with placeholder when no value selected', () => {
    render(
      <CustomSelect
        options={options}
        onChange={onChange}
        placeholder="-- Select --"
        value=""
      />
    );
    expect(screen.getByText('-- Select --')).toBeTruthy();
  });

  it('shows selected option label when value is set', () => {
    render(<CustomSelect options={options} onChange={onChange} value="1" />);
    expect(screen.getByText('Proxima Centauri C')).toBeTruthy();
  });

  it('opens for a held Space without picking from the list', () => {
    render(<CustomSelect options={options} onChange={onChange} value="" />);
    const trigger = screen.getByRole('combobox');

    fireEvent.keyDown(trigger, { key: ' ' });
    // Not cancelled, a repeat would scroll the page or press the button
    expect(fireEvent.keyDown(trigger, { key: ' ', repeat: true })).toBe(false);
    fireEvent.keyDown(trigger, { key: ' ', repeat: true });

    expect(screen.getByRole('listbox')).toBeTruthy();
    expect(onChange).not.toHaveBeenCalled();
  });

  // At the foot of a scrolling menu, the options after the selected one opened
  // below the menu's edge
  it('scrolls the whole list into view when it opens', () => {
    const scrolled = [];
    const original = Element.prototype.scrollIntoView;
    Element.prototype.scrollIntoView = function () {
      scrolled.push(this.getAttribute('role'));
    };
    try {
      render(<CustomSelect options={options} onChange={onChange} value="0" />);
      fireEvent.click(screen.getByRole('combobox'));
      expect(scrolled).toEqual(['listbox', 'option']);
    } finally {
      Element.prototype.scrollIntoView = original;
    }
  });

  it('opens dropdown on click and shows all options', () => {
    render(
      <CustomSelect
        options={options}
        onChange={onChange}
        value=""
        placeholder="-- Select --"
      />
    );
    fireEvent.click(screen.getByText('-- Select --'));
    expect(screen.getByText('Sol')).toBeTruthy();
    expect(screen.getByText('Proxima Centauri C')).toBeTruthy();
    expect(screen.getByText('Alpha Centauri A')).toBeTruthy();
  });

  it('calls onChange with option value when option clicked', () => {
    render(
      <CustomSelect
        options={options}
        onChange={onChange}
        value=""
        placeholder="-- Select --"
      />
    );
    fireEvent.click(screen.getByText('-- Select --'));
    fireEvent.click(screen.getByText('Alpha Centauri A'));
    expect(onChange).toHaveBeenCalledWith('2');
  });

  // Opening can scroll the menu, which puts an option under the pointer
  it('ignores the second half of the double-click that opened the list', () => {
    render(<CustomSelect options={options} onChange={onChange} value="0" />);
    pointerClick(screen.getByRole('combobox'), 1000);
    const option = screen.getByRole('option', { name: 'Alpha Centauri A' });

    pointerClick(option, 1000 + DOUBLE_CLICK_MS - 1);
    expect(onChange).not.toHaveBeenCalled();
    expect(screen.getByRole('listbox')).toBeTruthy();

    pointerClick(option, 1000 + DOUBLE_CLICK_MS);
    expect(onChange).toHaveBeenCalledWith('2');
  });

  it('closes dropdown after selection', () => {
    render(
      <CustomSelect
        options={options}
        onChange={onChange}
        value=""
        placeholder="-- Select --"
      />
    );
    fireEvent.click(screen.getByText('-- Select --'));
    fireEvent.click(screen.getByText('Sol'));
    const solElements = screen.queryAllByText('Sol');
    // Only the trigger may still show it
    expect(solElements.length).toBeLessThanOrEqual(1);
  });

  it('applies aria-label to the trigger button', () => {
    render(
      <CustomSelect
        options={options}
        onChange={onChange}
        value=""
        placeholder="Pick one"
        aria-label="Find star system"
      />
    );
    expect(screen.getByLabelText('Find star system')).toBeTruthy();
  });

  it('closes dropdown when Escape is pressed', () => {
    render(
      <CustomSelect
        options={options}
        onChange={onChange}
        value=""
        placeholder="-- Select --"
      />
    );
    fireEvent.click(screen.getByText('-- Select --'));
    expect(screen.getByText('Sol')).toBeTruthy();
    fireEvent.keyDown(screen.getByText('-- Select --'), { key: 'Escape' });
    expect(screen.queryByText('Sol')).toBeNull();
  });

  // A host panel closes on a document-level Escape (useClickOutside)
  it('keeps the Escape that closes the list from closing its panel', () => {
    const onDocEscape = vi.fn();
    document.addEventListener('keydown', onDocEscape);
    render(<CustomSelect options={options} onChange={onChange} value="" />);
    const combo = screen.getByRole('combobox');
    fireEvent.click(combo);
    fireEvent.keyDown(combo, { key: 'Escape' });
    expect(onDocEscape).not.toHaveBeenCalled();
    fireEvent.keyDown(combo, { key: 'Escape' });
    expect(onDocEscape).toHaveBeenCalledTimes(1);
    document.removeEventListener('keydown', onDocEscape);
  });

  it('exposes the trigger as a combobox that controls the open list', () => {
    render(
      <CustomSelect
        options={options}
        onChange={onChange}
        value=""
        aria-label="Find star"
      />
    );
    const combo = screen.getByRole('combobox', { name: 'Find star' });
    fireEvent.click(combo);
    expect(combo.getAttribute('aria-controls')).toBe(
      screen.getByRole('listbox').id
    );
  });

  describe('keyboard focus', () => {
    const focusedLabel = () =>
      document.querySelector('.custom-select-option.focused')?.textContent;
    const trigger = () => screen.getByRole('combobox');

    it('focuses the selected option when opened', () => {
      render(<CustomSelect options={options} onChange={onChange} value="1" />);
      fireEvent.keyDown(trigger(), { key: 'ArrowDown' });
      expect(focusedLabel()).toBe('Proxima Centauri C');
    });

    it('focuses the first option when nothing is selected', () => {
      render(<CustomSelect options={options} onChange={onChange} value="" />);
      fireEvent.keyDown(trigger(), { key: 'ArrowDown' });
      expect(focusedLabel()).toBe('Sol');
    });

    it('moves focus with the arrow keys and selects with Enter', () => {
      render(<CustomSelect options={options} onChange={onChange} value="0" />);
      fireEvent.keyDown(trigger(), { key: 'ArrowDown' });
      fireEvent.keyDown(trigger(), { key: 'ArrowDown' });
      fireEvent.keyDown(trigger(), { key: 'ArrowDown' });
      fireEvent.keyDown(trigger(), { key: 'ArrowDown' });
      expect(focusedLabel()).toBe('Alpha Centauri A');
      fireEvent.keyDown(trigger(), { key: 'ArrowUp' });
      fireEvent.keyDown(trigger(), { key: 'Enter' });
      expect(onChange).toHaveBeenCalledWith('1');
    });

    it('starts again from the selected option after closing and reopening', () => {
      render(<CustomSelect options={options} onChange={onChange} value="0" />);
      fireEvent.keyDown(trigger(), { key: 'ArrowDown' });
      fireEvent.keyDown(trigger(), { key: 'End' });
      fireEvent.keyDown(trigger(), { key: 'Escape' });
      fireEvent.keyDown(trigger(), { key: 'ArrowDown' });
      expect(focusedLabel()).toBe('Sol');
      expect(trigger().getAttribute('aria-activedescendant')).toMatch(/-0$/);
    });

    it('has no active descendant while closed', () => {
      render(<CustomSelect options={options} onChange={onChange} value="0" />);
      expect(trigger().getAttribute('aria-activedescendant')).toBeNull();
    });
  });

  describe('filterable', () => {
    afterEach(() => vi.restoreAllMocks());

    const open = () =>
      fireEvent.click(screen.getByRole('combobox', { name: 'Find star' }));
    const renderFilterable = () =>
      render(
        <CustomSelect
          options={options}
          onChange={onChange}
          value=""
          filterable
          aria-label="Find star"
        />
      );
    const optionLabels = () =>
      screen.queryAllByRole('option').map((o) => o.textContent);

    it('keeps options whose label contains the typed text, ignoring case', () => {
      renderFilterable();
      open();
      fireEvent.change(screen.getByRole('textbox', { name: 'Filter' }), {
        target: { value: 'CENT' },
      });
      expect(optionLabels()).toEqual([
        'Proxima Centauri C',
        'Alpha Centauri A',
      ]);
    });

    // A keyboard types ' where French text has a curly apostrophe, and players
    // skip accents
    it.each([
      ["l'éridan", ['Omicron² de l’Éridan']],
      ['l’eridan', ['Omicron² de l’Éridan']],
      ['ETOILE', ['Étoile de Barnard']],
      ['étoile', ['Étoile de Barnard']],
      ['²', ['Omicron² de l’Éridan']],
    ])('finds French names typed as %s', (typed, found) => {
      render(
        <CustomSelect
          options={[
            { value: '4', label: 'Étoile de Barnard' },
            { value: '5', label: 'Omicron² de l’Éridan' },
            { value: '6', label: 'Wolf 359' },
          ]}
          onChange={onChange}
          value=""
          filterable
          aria-label="Find star"
        />
      );
      open();
      fireEvent.change(screen.getByRole('textbox', { name: 'Filter' }), {
        target: { value: typed },
      });
      expect(optionLabels()).toEqual(found);
    });

    it('picks from the filtered list with arrow keys and Enter in the box', () => {
      renderFilterable();
      open();
      const box = screen.getByRole('textbox', { name: 'Filter' });
      fireEvent.change(box, { target: { value: 'cent' } });
      fireEvent.keyDown(box, { key: 'ArrowDown' });
      fireEvent.keyDown(box, { key: 'Enter' });
      expect(onChange).toHaveBeenCalledWith('2');
    });

    // An input method uses these keys to choose a word and to cancel it
    it('leaves the keys to an input method that is composing a word', () => {
      const onPanelKey = vi.fn();
      render(
        <div onKeyDown={onPanelKey}>
          <CustomSelect
            options={options}
            onChange={onChange}
            value=""
            filterable
            aria-label="Find star"
          />
        </div>
      );
      open();
      const box = screen.getByRole('textbox', { name: 'Filter' });
      for (const key of ['Enter', 'Escape', 'ArrowDown', 'Tab']) {
        fireEvent.keyDown(box, { key, isComposing: true });
      }
      expect(onChange).not.toHaveBeenCalled();
      expect(box).toBeInTheDocument();
      // Escape would close the panel the list is in
      expect(onPanelKey).not.toHaveBeenCalled();
    });

    it('says so when nothing matches, and Enter picks nothing', () => {
      renderFilterable();
      open();
      const box = screen.getByRole('textbox', { name: 'Filter' });
      fireEvent.change(box, { target: { value: 'zzz' } });
      expect(screen.getByText('No matches')).toBeTruthy();
      box.focus();
      fireEvent.keyDown(box, { key: 'Enter' });
      expect(onChange).not.toHaveBeenCalled();
      // The list stays open, so the box keeps focus for fixing the typo
      expect(document.activeElement).toBe(box);
    });

    const withPointer = (fine) =>
      vi.spyOn(window, 'matchMedia').mockImplementation((q) => ({
        matches: q === '(pointer: fine)' && fine,
      }));

    it('leaves the box unfocused on a touch screen', () => {
      withPointer(false);
      renderFilterable();
      open();
      expect(document.activeElement).not.toBe(
        screen.getByRole('textbox', { name: 'Filter' })
      );
    });

    it('focuses the box on open with a mouse or trackpad', () => {
      withPointer(true);
      renderFilterable();
      open();
      expect(document.activeElement).toBe(
        screen.getByRole('textbox', { name: 'Filter' })
      );
    });
  });
});
