import React, { StrictMode } from 'react';
import { render, renderHook } from '@testing-library/react-native';
import RenderHTML from '../../RenderHTML';
import { RenderHTMLProps } from '../../shared-types';
import useProfiler from '../useProfiler';

declare const performance: { now: () => number };

function getRerenderWarnings() {
  return (console.warn as jest.Mock).mock.calls
    .map(([m]) => m)
    .filter((m) => typeof m === 'string' && m.startsWith('You seem to update'));
}

describe('useProfiler', () => {
  let now = 1000;
  beforeEach(() => {
    now = 1000;
    jest.spyOn(performance, 'now').mockImplementation(() => now);
    console.warn = jest.fn();
  });
  afterEach(() => {
    jest.restoreAllMocks();
  });

  function setup() {
    return renderHook(() => useProfiler({ name: 'Comp' })).result.current;
  }

  it('should not warn when the same references are profiled (StrictMode replays)', () => {
    const profile = setup();
    const renderers = {};
    for (let i = 0; i < 5; i++) {
      profile({ renderers });
    }
    expect(console.warn).not.toHaveBeenCalled();
  });

  it('should not warn when updates are spaced out', () => {
    const profile = setup();
    for (let i = 0; i < 5; i++) {
      profile({ renderers: {} });
      now += 100;
    }
    expect(console.warn).not.toHaveBeenCalled();
  });

  it('should warn on a fast update, even when the value genuinely changes', () => {
    const profile = setup();
    profile({ baseStyle: { fontSize: 10 } });
    now += 12.5;
    profile({ baseStyle: { fontSize: 11 } });
    expect(console.warn).toHaveBeenCalledTimes(1);
    const message = (console.warn as jest.Mock).mock.calls[0][0] as string;
    expect(message).toContain('the "baseStyle" prop of the "Comp" component');
    expect(message).toContain('last update was 12.50ms ago');
    expect(message).toContain('useMemo or useCallback');
  });

  it('should warn once per prop, naming only the props that changed', () => {
    const profile = setup();
    const stable = () => {};
    for (let i = 0; i < 6; i++) {
      profile({ renderersProps: {}, onTTreeChange: stable });
      now += 10;
    }
    expect(console.warn).toHaveBeenCalledTimes(1);
    const message = (console.warn as jest.Mock).mock.calls[0][0] as string;
    expect(message).toContain('the "renderersProps" prop');
    expect(message).not.toContain('onTTreeChange');
  });

  it('should time each prop separately', () => {
    const profile = setup();
    const b = {};
    profile({ a: {}, b });
    now += 100;
    profile({ a: {}, b });
    now += 10;
    // "b" changes for the first time since mount, "a" changed 10ms ago.
    profile({ a: {}, b: {} });
    expect(console.warn).toHaveBeenCalledTimes(1);
    const message = (console.warn as jest.Mock).mock.calls[0][0] as string;
    expect(message).toContain('the "a" prop');
    expect(message).not.toContain('"b"');
  });

  it('should list several fast-updated props in one warning', () => {
    const profile = setup();
    profile({ a: {}, b: [], c: () => null });
    now += 1;
    profile({ a: {}, b: [], c: () => null });
    expect(console.warn).toHaveBeenCalledTimes(1);
    const message = (console.warn as jest.Mock).mock.calls[0][0] as string;
    expect(message).toContain('the "a", "b" and "c" props');
  });
});

describe('RenderHTML re-render warnings', () => {
  const source = { html: '<p>Hello</p>' };
  beforeEach(() => {
    console.warn = jest.fn();
  });
  afterEach(() => {
    jest.restoreAllMocks();
  });

  function renderTimes(
    getProps: (i: number) => Partial<RenderHTMLProps>,
    times: number
  ) {
    const { rerender } = render(
      <StrictMode>
        <RenderHTML contentWidth={100} source={source} {...getProps(0)} />
      </StrictMode>
    );
    for (let i = 1; i < times; i++) {
      rerender(
        <StrictMode>
          <RenderHTML contentWidth={100} source={source} {...getProps(i)} />
        </StrictMode>
      );
    }
  }

  it('should not warn on mount in StrictMode, even with inline props', () => {
    jest.spyOn(performance, 'now').mockImplementation(() => 1000);
    renderTimes(
      () => ({ renderers: {}, renderersProps: {}, tagsStyles: {} }),
      1
    );
    expect(getRerenderWarnings()).toEqual([]);
  });

  it('should warn about props recreated on fast re-renders', () => {
    jest.spyOn(performance, 'now').mockImplementation(() => 1000);
    renderTimes(() => ({ tagsStyles: { p: { color: 'red' } } }), 3);
    const warnings = getRerenderWarnings();
    expect(warnings).toHaveLength(1);
    expect(warnings[0]).toContain('"tagsStyles"');
    expect(warnings[0]).toContain('"TRenderEngineProvider"');
  });

  it('should not warn when props are stable across re-renders', () => {
    const tagsStyles = { p: { color: 'red' } };
    const renderersProps = { a: { onPress() {} } };
    renderTimes(() => ({ tagsStyles, renderersProps }), 4);
    expect(getRerenderWarnings()).toEqual([]);
  });
});
