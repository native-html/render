import { CSSProcessor } from '../CSSProcessor';
import { defaultCSSProcessorConfig } from '../default';

const processor = new CSSProcessor(defaultCSSProcessorConfig);

// Inline styles come from the rendered HTML, which may be untrusted. Each
// input below takes a few milliseconds when processed in linear time, and
// seconds when a regex or a loop is quadratic, so the limit leaves a wide
// margin on both sides.
const MAX_DURATION_MS = 500;

function measureCompileInlineCSS(inlineCSS: string) {
  const start = Date.now();
  processor.compileInlineCSS(inlineCSS);
  return Date.now() - start;
}

describe('CSSProcessor', () => {
  describe('compileInlineCSS method', () => {
    it.each([
      ['whitespace not followed by !important', `color:${' '.repeat(1e5)}red`],
      ['digits not followed by a unit', `margin-top: ${'0'.repeat(1e5)}v`],
      ['digits not followed by a unit in font', `font: ${'0'.repeat(1e5)}!`],
      ['many declarations', 'color:red;'.repeat(5e4)]
    ])('should process long inputs in linear time: %s', (_, inlineCSS) => {
      expect(measureCompileInlineCSS(inlineCSS)).toBeLessThan(MAX_DURATION_MS);
    });
  });
});
