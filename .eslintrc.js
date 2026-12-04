module.exports = {
  root: true,
  extends: '@react-native',
  rules: {
    // Styles depend on theme tokens at render time, so inline style objects are the norm here.
    'react-native/no-inline-styles': 'off',
  },
};
