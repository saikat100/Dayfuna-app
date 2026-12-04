/* eslint-env jest */
// Native modules the unit tests never exercise, replaced by in-memory fakes.

jest.mock('@react-native-async-storage/async-storage', () => {
  let store = {};
  const api = {
    getItem: jest.fn(async key => (key in store ? store[key] : null)),
    setItem: jest.fn(async (key, value) => {
      store[key] = value;
    }),
    removeItem: jest.fn(async key => {
      delete store[key];
    }),
    clear: jest.fn(async () => {
      store = {};
    }),
  };
  return { __esModule: true, default: api, ...api };
});

jest.mock('react-native-keychain', () => {
  let saved = null;
  return {
    ACCESSIBLE: { AFTER_FIRST_UNLOCK_THIS_DEVICE_ONLY: 'AccessibleAfterFirstUnlockThisDeviceOnly' },
    setGenericPassword: jest.fn(async (username, password) => {
      saved = { username, password };
      return true;
    }),
    getGenericPassword: jest.fn(async () => saved || false),
    resetGenericPassword: jest.fn(async () => {
      saved = null;
      return true;
    }),
  };
});

jest.mock('react-native-haptic-feedback', () => ({ __esModule: true, default: { trigger: jest.fn() } }));

jest.mock('@react-native-community/netinfo', () => require('@react-native-community/netinfo/jest/netinfo-mock.js'));

jest.mock('react-native-safe-area-context', () => require('react-native-safe-area-context/jest/mock').default);

require('react-native-gesture-handler/jestSetup');
