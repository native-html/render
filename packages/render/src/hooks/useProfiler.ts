import { useCallback, useRef } from 'react';

declare const performance: { now: () => number };

export type ProfiledValues = object;

export type Profile = (values: ProfiledValues) => void;

const useProfiler: (config: { name?: string }) => Profile =
  typeof __DEV__ === 'boolean' && __DEV__ && typeof performance === 'object'
    ? (function () {
        /**
         * A prop changing again within this delay (in milliseconds) is
         * considered as updating too frequently.
         */
        const FAST_UPDATE_THRESHOLD_MS = 60;

        interface ProfiledPropState {
          hasWarned: boolean;
          lastChangedAt: number;
          lastValue: unknown;
        }

        function formatPropNames(propNames: string[]) {
          const quotedNames = propNames.map((propName) => `"${propName}"`);
          if (quotedNames.length === 1) {
            return `the ${quotedNames[0]} prop`;
          }
          return `the ${quotedNames.slice(0, -1).join(', ')} and ${
            quotedNames[quotedNames.length - 1]
          } props`;
        }

        function getRerenderWarning({
          componentName,
          msSinceLastChange,
          propNames
        }: {
          componentName: string;
          msSinceLastChange: number;
          propNames: string[];
        }) {
          return (
            `You seem to update ${formatPropNames(
              propNames
            )} of the "${componentName}" component ` +
            `in short periods of time (last update was ${msSinceLastChange.toFixed(
              2
            )}ms ago), causing costly tree re-renders. ` +
            'If the value is created inline during render, declare it outside of your component ' +
            'or memoize it with useMemo or useCallback. ' +
            'If it genuinely changes this often, consider restructuring so that it changes less frequently. ' +
            'See https://stackoverflow.com/q/68966120/2779871'
          );
        }

        return function useDevProfiler({ name }: { name?: string }) {
          const stateRef = useRef(new Map<string, ProfiledPropState>());
          return useCallback<Profile>(
            function profile(values) {
              const propStates = stateRef.current;
              const now = performance.now();
              const propsUpdatingTooFrequently: string[] = [];
              let shortestMsSinceLastChange = Infinity;
              for (const [propName, value] of Object.entries(values)) {
                const propState = propStates.get(propName);
                if (!propState) {
                  // First time this prop is profiled (mount).
                  propStates.set(propName, {
                    hasWarned: false,
                    lastChangedAt: now,
                    lastValue: value
                  });
                  continue;
                }
                if (Object.is(value, propState.lastValue)) {
                  // Unchanged, e.g. StrictMode replaying a memo.
                  continue;
                }
                const msSinceLastChange = now - propState.lastChangedAt;
                propState.lastChangedAt = now;
                propState.lastValue = value;
                if (
                  msSinceLastChange < FAST_UPDATE_THRESHOLD_MS &&
                  !propState.hasWarned
                ) {
                  propState.hasWarned = true;
                  propsUpdatingTooFrequently.push(propName);
                  shortestMsSinceLastChange = Math.min(
                    shortestMsSinceLastChange,
                    msSinceLastChange
                  );
                }
              }
              if (propsUpdatingTooFrequently.length) {
                console.warn(
                  getRerenderWarning({
                    componentName: name || 'RenderHTML',
                    msSinceLastChange: shortestMsSinceLastChange,
                    propNames: propsUpdatingTooFrequently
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
