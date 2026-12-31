module.exports = {
  expo: {
    name: 'native-html Discovery',
    slug: '@native-html/render-discovery',
    description:
      'An App to discover Native HTML features and API!',
    version: require('./version').demo,
    primaryColor: '#6767e2',
    orientation: 'default',
    icon: './assets/images/icon.png',
    scheme: 'myapp',
    userInterfaceStyle: 'automatic',
    plugins: [['expo-splash-screen', { backgroundColor: '#6767e2' }]],
    updates: {
      fallbackToCacheTimeout: 0
    },
    assetBundlePatterns: ['**/*'],
    ios: {
      supportsTablet: false,
      bundleIdentifier: 'org.nativehtml.discovery',
      buildNumber: '1.0.0'
    },
    android: {
      package: 'org.nativehtml.discovery',
      versionCode: 1
    },
    web: {
      favicon: './assets/images/favicon.png'
    }
  }
};
