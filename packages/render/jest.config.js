module.exports = {
  preset: '@react-native/jest-preset',
  moduleFileExtensions: ['ts', 'tsx', 'js', 'json', 'node'],
  moduleNameMapper: {
    '@native-html/css-processor': '<rootDir>/../css-processor/src',
    '@native-html/transient-render-engine':
      '<rootDir>/../transient-render-engine/src'
  },
  testRegex: 'src/.*\\.test\\.tsx?$',
  coveragePathIgnorePatterns: ['/node_modules/', '__tests__'],
  transformIgnorePatterns: [
    'node_modules/(?!(react-native|react-native-webview|ramda|@native-html/render|@react-native|htmlparser2|domhandler|domutils|domelementtype|dom-serializer|entities)/)'
  ],
  setupFiles: ['<rootDir>/jest/setup.ts'],
  setupFilesAfterEnv: ['<rootDir>/jest/setupAfterEnv.ts']
};
