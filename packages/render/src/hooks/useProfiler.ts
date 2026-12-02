import { useCallback, useRef } from 'react';

export type ProfiledValues = object;

export type Profile = (values: ProfiledValues) => void;

const useProfiler: (config: { name?: string }) => Profile =
  typeof __DEV__ === 'boolean' && __DEV__
    ? (function () {
        /**
         * Number of consecutive updates in which a prop must be recreated with
         * identical content before warning. Requiring more than one avoids flagging
         * a single coincidental recreation (or a StrictMode replay on mount).
         */
        const RECREATIONS_BEFORE_WARNING = 2;

        /**
         * Maximum nesting depth explored when comparing values. Deeper structures are
         * compared by reference, which keeps the check cheap and safe with cycles.
         */
        const MAX_DEPTH = 6;

        /**
         * Structural equality where functions are considered equal when their source
         * is identical, which is what happens when the same inline function is
         * recreated on each render.
         */
        function hasSameContent(a: unknown, b: unknown, depth = 0): boolean {
          if (Object.is(a, b)) {
            return true;
          }
          if (typeof a === 'function' && typeof b === 'function') {
            return a.toString() === b.toString();
          }
          if (
            depth >= MAX_DEPTH ||
            typeof a !== 'object' ||
            typeof b !== 'object' ||
            a === null ||
            b === null ||
            Object.getPrototypeOf(a) !== Object.getPrototypeOf(b)
          ) {
            return false;
          }
          const proto = Object.getPrototypeOf(a);
          if (proto !== Object.prototype && proto !== Array.prototype) {
            // Class instances (Date, RegExp, Map...) are not inspected.
            return false;
          }
          const keysA = Object.keys(a as object);
          const keysB = Object.keys(b as object);
          if (keysA.length !== keysB.length) {
            return false;
          }
          return keysA.every(
            (key) =>
              Object.prototype.hasOwnProperty.call(b, key) &&
              hasSameContent(
                (a as Record<string, unknown>)[key],
                (b as Record<string, unknown>)[key],
                depth + 1
              )
          );
        }

        function formatPropNames(names: string[]) {
          const quoted = names.map((n) => `"${n}"`);
          if (quoted.length === 1) {
            return `a new ${quoted[0]} value`;
          }
          return `new ${quoted.slice(0, -1).join(', ')} and ${
            quoted[quoted.length - 1]
          } values`;
        }

        function getRerenderWarning({
          componentName,
          props
        }: {
          componentName: string;
          props: string[];
        }) {
          return (
            `You seem to pass ${formatPropNames(
              props
            )} with identical content to the "${componentName}" component ` +
            'on every render, causing costly tree re-renders. ' +
            'This usually happens when an object, array or function is created inline during render. ' +
            'Declare it outside of your component, or memoize it with useMemo or useCallback. ' +
            'See https://stackoverflow.com/q/68966120/2779871'
          );
        }

        return function useDevProfiler({ name }: { name?: string }) {
          const state = useRef<{
            previous: Record<string, unknown> | null;
            recreations: Record<string, number>;
            warned: Set<string>;
          }>({
            previous: null,
            recreations: {},
            warned: new Set()
          });
          return useCallback<Profile>(
            function profile(values) {
              const s = state.current;
              const previous = s.previous;
              const current = values as Record<string, unknown>;
              s.previous = current;
              if (previous === null) {
                return;
              }
              const toWarn: string[] = [];
              for (const key of Object.keys(current)) {
                if (Object.is(current[key], previous[key])) {
                  // Unchanged (or a StrictMode replay); keep the streak as is.
                  continue;
                }
                if (!hasSameContent(current[key], previous[key])) {
                  // A genuine change of value.
                  s.recreations[key] = 0;
                  continue;
                }
                s.recreations[key] = (s.recreations[key] || 0) + 1;
                if (
                  s.recreations[key] >= RECREATIONS_BEFORE_WARNING &&
                  !s.warned.has(key)
                ) {
                  s.warned.add(key);
                  toWarn.push(key);
                }
              }
              if (toWarn.length) {
                console.warn(
                  getRerenderWarning({
                    componentName: name || 'RenderHTML',
                    props: toWarn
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
