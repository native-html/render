import { useCallback, useRef } from 'react';

declare const performance: { now: () => number };

export type ProfiledValues = object;

export type Profile = (values: ProfiledValues) => void;

const useProfiler: (config: { name?: string }) => Profile =
  typeof __DEV__ === 'boolean' && __DEV__ && typeof performance === 'object'
    ? (function () {
        /**
         * A prop changing again within this delay (in milliseconds) is
         * considered a fast update.
         */
        const FAST_UPDATE_THRESHOLD_MS = 60;

        function formatPropNames(names: string[]) {
          const quoted = names.map((n) => `"${n}"`);
          if (quoted.length === 1) {
            return `the ${quoted[0]} prop`;
          }
          return `the ${quoted.slice(0, -1).join(', ')} and ${
            quoted[quoted.length - 1]
          } props`;
        }

        function getRerenderWarning({
          componentName,
          elapsed,
          props
        }: {
          componentName: string;
          elapsed: number;
          props: string[];
        }) {
          return (
            `You seem to update ${formatPropNames(props)} of the "${componentName}" component ` +
            `in short periods of time (last update was ${elapsed.toFixed(
              2
            )}ms ago), causing costly tree re-renders. ` +
            'If the value is created inline during render, declare it outside of your component ' +
            'or memoize it with useMemo or useCallback. ' +
            'If it genuinely changes this often, consider restructuring so that it changes less frequently. ' +
            'See https://stackoverflow.com/q/68966120/2779871'
          );
        }

        return function useDevProfiler({ name }: { name?: string }) {
          const state = useRef<{
            lastChange: Record<string, number>;
            previous: Record<string, unknown> | null;
            warned: Set<string>;
          }>({
            lastChange: {},
            previous: null,
            warned: new Set()
          });
          return useCallback<Profile>(
            function profile(values) {
              const s = state.current;
              const previous = s.previous;
              const current = values as Record<string, unknown>;
              const now = performance.now();
              s.previous = current;
              const fast: string[] = [];
              let elapsed = Infinity;
              for (const key of Object.keys(current)) {
                if (previous === null) {
                  // First computation (mount).
                  s.lastChange[key] = now;
                  continue;
                }
                if (Object.is(current[key], previous[key])) {
                  // Unchanged, e.g. StrictMode replaying a memo.
                  continue;
                }
                const sinceLastChange = now - (s.lastChange[key] ?? -Infinity);
                s.lastChange[key] = now;
                if (
                  sinceLastChange < FAST_UPDATE_THRESHOLD_MS &&
                  !s.warned.has(key)
                ) {
                  s.warned.add(key);
                  fast.push(key);
                  elapsed = Math.min(elapsed, sinceLastChange);
                }
              }
              if (fast.length) {
                console.warn(
                  getRerenderWarning({
                    componentName: name || 'RenderHTML',
                    elapsed,
                    props: fast
                  })
                );
              }
            },
            [name]
          );
        };
      })()
    : /* istanbul ignore next */
      function useProfiler() {
        return noop;
      };

/* istanbul ignore next */
function noop() {}

export default useProfiler;
