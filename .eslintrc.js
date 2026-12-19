module.exports = {
  root: true,
  extends: ['@react-native'],
  parser: '@typescript-eslint/parser',
  plugins: ['@react-native', 'redos'],
  ignorePatterns: ['lib/', 'types/'],
  rules: {
    '@typescript-eslint/no-unused-vars': [
      'error',
      { vars: 'all', args: 'after-used', ignoreRestSiblings: true }
    ],
    // Regexes run on the rendered HTML, which may be untrusted, so they must
    // match in linear time at most. A regex which recheck fails to analyse
    // is reported instead of passing silently.
    'redos/no-vulnerable': ['error', { ignoreErrors: false }]
  }
};
