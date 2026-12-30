import { act, render, screen, waitFor } from '@testing-library/react';
import * as THREE from 'three';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { setLocale } from '@i18n/index.js';

import { TOP } from '../../src/features/matrix/matrix-navigation.js';
import { MatrixSphere } from '../../src/features/matrix/MatrixSphere.jsx';

// jsdom has no WebGL, so the renderer is stubbed; everything else is real
vi.mock('three', async (importOriginal) => ({
  ...(await importOriginal()),
  WebGLRenderer: vi.fn(() => ({
    domElement: document.createElement('canvas'),
    setSize: vi.fn(),
    setPixelRatio: vi.fn(),
    setTransparentSort: vi.fn(),
    render: vi.fn(),
    dispose: vi.fn(),
    forceContextLoss: vi.fn(),
  })),
}));

const map = {
  files: [
    { path: 'a', label: 'a', region: 'trade', lines: 9, uses: [], usedBy: [] },
  ],
  regions: [{ id: 'trade', files: ['a'] }],
};
const renderer = () => THREE.WebGLRenderer.mock.results.at(-1).value;
const show = () =>
  render(<MatrixSphere map={map} place={TOP} onMove={() => {}} />);

describe('the sphere in the page', () => {
  let resized;

  beforeEach(() => {
    THREE.WebGLRenderer.mockClear();
    vi.stubGlobal(
      'ResizeObserver',
      class {
        constructor(callback) {
          resized = callback;
        }
        observe() {}
        disconnect() {
          resized = null;
        }
      }
    );
    vi.spyOn(Element.prototype, 'clientWidth', 'get').mockReturnValue(400);
    vi.spyOn(Element.prototype, 'clientHeight', 'get').mockReturnValue(300);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('is hidden from screen readers, and one context lasts the visit', () => {
    const { rerender, unmount } = show();
    const { domElement, forceContextLoss } = renderer();
    expect(domElement.closest('[aria-hidden="true"]')).not.toBeNull();
    rerender(
      <MatrixSphere
        map={map}
        place={{ ...TOP, region: 'trade' }}
        onMove={() => {}}
      />
    );
    expect(THREE.WebGLRenderer).toHaveBeenCalledOnce();
    unmount();
    expect(forceContextLoss).toHaveBeenCalledOnce();
    expect(resized).toBeNull();
  });

  it('names the regions again when a language arrives late', async () => {
    show();
    const { forceContextLoss, render: draw } = renderer();
    const names = () =>
      draw.mock.lastCall?.[0].children
        .filter(({ userData }) => userData.kind === 'label')
        .map(({ userData }) => userData.text);
    await waitFor(() => expect(names()).toEqual(['Trade and ship']));
    await act(async () => setLocale('es'));
    expect(names()).toEqual(['Comercio y nave']);
    expect(THREE.WebGLRenderer).toHaveBeenCalledOnce();
    expect(forceContextLoss).not.toHaveBeenCalled();
  });

  it('follows the size of its box', async () => {
    show();
    vi.spyOn(Element.prototype, 'clientWidth', 'get').mockReturnValue(200);
    resized();
    await waitFor(() =>
      expect(renderer().setSize).toHaveBeenLastCalledWith(200, 300)
    );
  });

  it('shows a message when there is no WebGL, and logs why', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const reason = new Error('Error creating WebGL context.');
    THREE.WebGLRenderer.mockImplementationOnce(() => {
      throw reason;
    });
    show();
    expect(screen.getByText(/can't be drawn/)).toBeInTheDocument();
    expect(console.error).toHaveBeenCalledWith(expect.any(String), reason);
  });

  it('shows the message, and lets go, when the context is dropped', () => {
    show();
    const { domElement, dispose } = renderer();
    act(() => {
      domElement.dispatchEvent(new Event('webglcontextlost'));
    });
    expect(screen.getByText(/can't be drawn/)).toBeInTheDocument();
    expect(dispose).toHaveBeenCalledOnce();
    expect(THREE.WebGLRenderer).toHaveBeenCalledOnce();
  });
});
