import React, { StrictMode } from 'react';
import { render, renderHook } from '@testing-library/react-native';
import RenderHTML from '../../RenderHTML';
import { RenderHTMLProps } from '../../shared-types';
import useProfiler from '../useProfiler';

function getRerenderWarnings() {
  return (console.warn as jest.Mock).mock.calls
    .map(([m]) => m)
    .filter((m) => typeof m === 'string' && m.startsWith('You seem to pass'));
}

describe('useProfiler', () => {
  beforeEach(() => {
    console.warn = jest.fn();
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

  it('should not warn when a value is recreated only once', () => {
    const profile = setup();
    profile({ tagsStyles: { p: { color: 'red' } } });
    profile({ tagsStyles: { p: { color: 'red' } } });
    expect(console.warn).not.toHaveBeenCalled();
  });

  it('should not warn when content genuinely changes', () => {
    const profile = setup();
    for (let i = 0; i < 5; i++) {
      profile({ baseStyle: { opacity: i / 5 } });
    }
    expect(console.warn).not.toHaveBeenCalled();
  });

  it('should warn once per prop, naming only recreated props', () => {
    const profile = setup();
    const stable = () => {};
    for (let i = 0; i < 6; i++) {
      profile({
        renderersProps: { a: { onPress() {} } },
        onTTreeChange: stable
      });
    }
    expect(console.warn).toHaveBeenCalledTimes(1);
    const message = (console.warn as jest.Mock).mock.calls[0][0] as string;
    expect(message).toContain(
      'a new "renderersProps" value with identical content to the "Comp" component'
    );
    expect(message).toContain('useMemo or useCallback');
    expect(message).not.toContain('onTTreeChange');
  });

  it('should compare nested objects and arrays by content', () => {
    const profile = setup();
    for (let i = 0; i < 3; i++) {
      profile({ tagsStyles: { p: { color: 'red' } }, list: [1, { a: 2 }] });
    }
    expect(console.warn).toHaveBeenCalledTimes(1);
    const message = (console.warn as jest.Mock).mock.calls[0][0] as string;
    expect(message).toContain('new "tagsStyles" and "list" values');
  });

  it('should treat functions with different source as genuine changes', () => {
    const profile = setup();
    profile({ onPress: () => 1 });
    profile({ onPress: () => 2 });
    profile({ onPress: () => 3 });
    expect(console.warn).not.toHaveBeenCalled();
  });

  it('should not inspect class instances', () => {
    const profile = setup();
    for (let i = 0; i < 3; i++) {
      profile({ date: new Date(0) });
    }
    expect(console.warn).not.toHaveBeenCalled();
  });

  it('should terminate on cyclic structures', () => {
    const profile = setup();
    const makeCyclic = () => {
      const o: any = {};
      o.self = o;
      return o;
    };
    expect(() => {
      for (let i = 0; i < 3; i++) {
        profile({ cyclic: makeCyclic() });
      }
    }).not.toThrow();
  });

  it('should list several recreated props in one warning', () => {
    const profile = setup();
    for (let i = 0; i < 3; i++) {
      profile({ a: {}, b: [], c: () => null });
    }
    expect(console.warn).toHaveBeenCalledTimes(1);
    const message = (console.warn as jest.Mock).mock.calls[0][0] as string;
    expect(message).toContain('new "a", "b" and "c" values');
  });
});

describe('RenderHTML re-render warnings', () => {
  const source = { html: '<p>Hello</p>' };
  beforeEach(() => {
    console.warn = jest.fn();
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
    renderTimes(
      () => ({ renderers: {}, renderersProps: {}, tagsStyles: {} }),
      1
    );
    expect(getRerenderWarnings()).toEqual([]);
  });

  it('should warn about inline props on repeated re-renders', () => {
    renderTimes(() => ({ tagsStyles: { p: { color: 'red' } } }), 4);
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

  it('should not warn when props genuinely change on re-renders', () => {
    renderTimes((i) => ({ baseStyle: { fontSize: 10 + i } }), 4);
    expect(getRerenderWarnings()).toEqual([]);
  });
});
