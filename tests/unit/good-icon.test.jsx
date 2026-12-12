import { describe, it, expect, afterEach } from 'vitest';
import { render, cleanup } from '@testing-library/react';
import { GoodIcon } from '@components/portraits/GoodIcon.jsx';

const src = (container) => container.querySelector('img')?.getAttribute('src');

describe('GoodIcon', () => {
  afterEach(cleanup);

  it('shows a commodity icon', () => {
    const { container } = render(<GoodIcon good="grain" />);
    expect(src(container)).toBe('/portraits/icon/commodity_grain.webp');
  });

  it("shows a Cole job's cargo icon", () => {
    const { container } = render(<GoodIcon good="sealed_package" />);
    expect(src(container)).toBe('/portraits/icon/cargo_sealed_package.webp');
  });

  it('shows a board job cargo icon', () => {
    const { container } = render(<GoodIcon good="unmarked_crates" />);
    expect(src(container)).toBe('/portraits/icon/cargo_unmarked_crates.webp');
  });

  it('draws nothing for an unknown good', () => {
    const { container } = render(<GoodIcon good="nonsense" />);
    expect(container.querySelector('img')).toBeNull();
  });
});
