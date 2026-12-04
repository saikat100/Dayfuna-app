module.exports = {
  preset: '@react-native/jest-preset',
  setupFiles: ['<rootDir>/jest.setup.js'],
  // lucide-react-native and the navigation / gesture libraries ship untranspiled ESM.
  transformIgnorePatterns: [
    'node_modules/(?!((jest-)?react-native|@react-native(-community)?|@react-navigation|nativewind|react-native-css-interop|react-native-gesture-handler|react-native-safe-area-context|react-native-svg|react-native-keychain|react-native-haptic-feedback|react-native-webview)/)',
  ],
  // The ESM build is .mjs, which the RN preset does not transform: use the CJS build.
  moduleNameMapper: {
    '^lucide-react-native$': '<rootDir>/node_modules/lucide-react-native/dist/cjs/lucide-react-native.js',
  },
  testPathIgnorePatterns: ['/node_modules/', '/ios/', '/android/', '/vendor/'],
};
