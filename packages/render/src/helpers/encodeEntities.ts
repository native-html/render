/*
 * Ported from stringify-entities 3.1.0
 * (https://github.com/wooorm/stringify-entities): the default path of
 * lib/core.js, which encodes the characters below as hexadecimal
 * references the way lib/util/to-hexadecimal.js writes them.
 *
 * (The MIT License)
 *
 * Copyright (c) 2015 Titus Wormer <mailto:tituswormer@gmail.com>
 *
 * Permission is hereby granted, free of charge, to any person obtaining
 * a copy of this software and associated documentation files (the
 * 'Software'), to deal in the Software without restriction, including
 * without limitation the rights to use, copy, modify, merge, publish,
 * distribute, sublicense, and/or sell copies of the Software, and to
 * permit persons to whom the Software is furnished to do so, subject to
 * the following conditions:
 *
 * The above copyright notice and this permission notice shall be
 * included in all copies or substantial portions of the Software.
 *
 * THE SOFTWARE IS PROVIDED 'AS IS', WITHOUT WARRANTY OF ANY KIND,
 * EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF
 * MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT.
 * IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY
 * CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT,
 * TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE
 * SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.
 */

function shouldEncode(code: number): boolean {
  return (
    code === 0x22 ||
    code === 0x26 ||
    code === 0x27 ||
    code === 0x3c ||
    code === 0x3e ||
    code === 0x60 ||
    (code >= 0x01 && code <= 0x09) ||
    code === 0x0b ||
    code === 0x0c ||
    (code >= 0x0e && code <= 0x1f) ||
    code === 0x7f ||
    code === 0x81 ||
    code === 0x8d ||
    code === 0x8f ||
    code === 0x90 ||
    code === 0x9d ||
    code >= 0xa0
  );
}

export default function encodeEntities(value: string): string {
  let result = '';
  for (const character of value) {
    const code = character.codePointAt(0) as number;
    result += shouldEncode(code)
      ? `&#x${code.toString(16).toUpperCase()};`
      : character;
  }
  return result;
}
