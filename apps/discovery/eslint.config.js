const rootConfig = require('../../eslint.config.js');

module.exports = [
  ...rootConfig,
  {
    files: ['**/*.ts', '**/*.tsx'],
    rules: {
      '@typescript-eslint/no-shadow': 'off',
      'react-native/no-inline-styles': 'off',
      'react/no-unstable-nested-components': 'off'
    }
  }
];
