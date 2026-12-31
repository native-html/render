const rootConfig = require('../../eslint.config.js');

module.exports = [
  ...rootConfig,
  {
    files: ['**/*.ts', '**/*.tsx'],
    rules: {
      '@typescript-eslint/member-ordering': [
        'error',
        {
          default: {
            order: 'alphabetically'
          }
        }
      ]
    }
  }
];
