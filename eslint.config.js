const reactNativeConfig = require('@react-native/eslint-config/flat');
const redos = require('eslint-plugin-redos');

module.exports = [
  {
    ignores: ['**/lib/', '**/types/']
  },
  ...reactNativeConfig,
  {
    files: ['**/*.ts', '**/*.tsx'],
    rules: {
      '@typescript-eslint/no-unused-vars': [
        'error',
        { vars: 'all', args: 'after-used', ignoreRestSiblings: true }
      ]
    }
  },
  {
    plugins: { redos },
    rules: {
      // Regexes run on the rendered HTML, which may be untrusted, so they must
      // match in linear time at most. A regex which recheck fails to analyse
      // is reported instead of passing silently.
      'redos/no-vulnerable': ['error', { ignoreErrors: false }]
    }
  }
];
