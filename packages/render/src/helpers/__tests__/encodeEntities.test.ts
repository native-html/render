import encodeEntities from '../encodeEntities';

describe('encodeEntities', () => {
  it.each([
    ['plain text 123', 'plain text 123'],
    ['"', '&#x22;'],
    ['&', '&#x26;'],
    ["'", '&#x27;'],
    ['<', '&#x3C;'],
    ['>', '&#x3E;'],
    ['`', '&#x60;'],
    ['\u0000', '\u0000'],
    ['\t', '&#x9;'],
    ['\n', '\n'],
    ['\u000B', '&#xB;'],
    ['\f', '&#xC;'],
    ['\r', '\r'],
    ['\u001F', '&#x1F;'],
    ['\u007F', '&#x7F;'],
    ['\u0080', '\u0080'],
    ['\u0081', '&#x81;'],
    ['\u009E', '\u009E'],
    ['\u00A0', '&#xA0;'],
    ['\u00E9', '&#xE9;'],
    ['\u4E2D', '&#x4E2D;'],
    ['\uD83D\uDE00', '&#x1F600;'],
    ['\uD800', '&#xD800;'],
    ['\uDC00', '&#xDC00;'],
    [
      '<a href="x?y=1&z=2">it\'s</a>',
      '&#x3C;a href=&#x22;x?y=1&#x26;z=2&#x22;&#x3E;it&#x27;s&#x3C;/a&#x3E;'
    ]
  ])('should encode %j as %j', (input, expected) => {
    expect(encodeEntities(input)).toBe(expected);
  });
});
