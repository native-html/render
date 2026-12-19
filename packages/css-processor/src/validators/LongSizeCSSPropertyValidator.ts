import { CSSLengthUnit } from '../config';
import { lowercaseCSSValue } from '../helpers';
import { LongCSSPropertyValidator } from './LongCSSPropertyValidator';
import { CSSPropertyModel } from './types';

// The fraction is optional as a whole: in `\d+\.?\d*`, both quantifiers
// could match the same digits, which makes failing matches quadratic.
const LENGTH_REGEX =
  /^([+-]?(?:\d+(?:\.\d*)?|\.\d+))\s*(cm|mm|in|px|pt|pc|em|ex|ch|rem|vw|vh|vmin|vmax|%)$/;

const UNITLESS_ZERO_REGEX = /^[+-]?0$/;

export class LongSizeCSSPropertyValidator<
  C extends CSSPropertyModel
> extends LongCSSPropertyValidator<C, number | string> {
  /**
   * Whether this property accepts negative lengths. Most size properties
   * (padding, width, font-size...) don't, see
   * {@link LongSignedSizeCSSPropertyValidator} for those which do.
   */
  protected allowsNegativeValues(): boolean {
    return false;
  }

  protected computeSize(
    value: number,
    unit: CSSLengthUnit
  ): number | string | null {
    switch (unit) {
      case '%':
        return `${value}%`;
      case 'px':
        return value;
      case 'cm':
      case 'in':
      case 'mm':
      case 'pc':
      case 'pt':
        return value * this.config.absoluteLengthUnitsMultiplicators[unit];
      case 'em':
        return this.computeEmSize(value);
      case 'ex':
        // This is an approximation.
        return this.computeEmSize(value * 0.63);
      case 'rem':
        return this.config.rootFontSize * value;
    }
    return null;
  }

  protected computeEmSize(value: number) {
    return this.config.rootFontSize * value;
  }

  protected splitValueAndUnit(value: string): [number, CSSLengthUnit] | null {
    const match = LENGTH_REGEX.exec(value);
    if (match === null) {
      return null;
    }
    const size = Number(match[1]);
    if (size < 0 && !this.allowsNegativeValues()) {
      return null;
    }
    // Normalize -0 to 0
    return [size === 0 ? 0 : size, match[2] as CSSLengthUnit];
  }

  normalizeRawInlineCSSValue(value: string) {
    if (UNITLESS_ZERO_REGEX.test(value)) {
      return 0;
    }
    if (value === 'auto') {
      return value;
    }
    const split = this.splitValueAndUnit(value);
    if (split) {
      return this.computeSize(split[0], split[1]);
    }
    return null;
  }

  normalizeNativeValue(value: string | number) {
    return this.normalizeInlineCSSValue(value);
  }

  lowercaseInlineCSSValue(value: string): string {
    return lowercaseCSSValue(value);
  }
}
