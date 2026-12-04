import { tokenStorage, prefs } from '../storage';

describe('tokenStorage', () => {
  it('stores, reads and clears the token pair', async () => {
    await tokenStorage.setTokens('a1', 'r1');
    await expect(tokenStorage.getAccessToken()).resolves.toBe('a1');
    await expect(tokenStorage.getRefreshToken()).resolves.toBe('r1');
    await tokenStorage.setAccessToken('a2');
    await expect(tokenStorage.getAccessToken()).resolves.toBe('a2');
    await expect(tokenStorage.getRefreshToken()).resolves.toBe('r1');
    await tokenStorage.clearTokens();
    await expect(tokenStorage.getAccessToken()).resolves.toBeNull();
  });
});

describe('prefs', () => {
  it('round-trips JSON with a fallback', async () => {
    await expect(prefs.getJSON('favourites', [])).resolves.toEqual([]);
    await prefs.setJSON('favourites', [1, 2]);
    await expect(prefs.getJSON('favourites', [])).resolves.toEqual([1, 2]);
    await prefs.remove('favourites');
    await expect(prefs.getJSON('favourites', ['x'])).resolves.toEqual(['x']);
  });
});
