// No @types/node in this project: type the calls we need (same pattern as version.test.ts).
const fs = jest.requireActual<{ readFileSync(p: string, enc: string): string; existsSync(p: string): boolean }>('fs');
const path = jest.requireActual<{ join(...p: string[]): string }>('path');
const proc = jest.requireActual<{ cwd(): string }>('process');
const abs = (p: string) => path.join(proc.cwd(), p);
const read = (p: string) => fs.readFileSync(abs(p), 'utf8').replace(/\n$/, '');

/** Store limits (chars): App Store Connect and Play Console. See scripts/release/validate-metadata.sh. */
const LIMITS: [string, number][] = [
  ['store/metadata/ios/en-US/name.txt', 30],
  ['store/metadata/ios/en-US/subtitle.txt', 30],
  ['store/metadata/ios/en-US/promotional_text.txt', 170],
  ['store/metadata/ios/en-US/description.txt', 4000],
  ['store/metadata/ios/en-US/keywords.txt', 100],
  ['store/metadata/ios/en-US/release_notes.txt', 4000],
  ['store/metadata/android/en-US/title.txt', 30],
  ['store/metadata/android/en-US/short_description.txt', 80],
  ['store/metadata/android/en-US/full_description.txt', 4000],
  ['store/metadata/android/en-US/whatsnew.txt', 500],
];

describe('store metadata', () => {
  it.each(LIMITS)('%s fits its limit', (file, max) => {
    const s = read(file);
    expect(s.length).toBeGreaterThan(0);
    expect([...s].length).toBeLessThanOrEqual(max);
  });
  it('keywords have no spaces after commas and no brand-mixing wording', () => {
    expect(read('store/metadata/ios/en-US/keywords.txt')).not.toMatch(/, /);
    ['ios', 'android'].forEach(p =>
      expect(read(`store/metadata/${p}/en-US/${p === 'ios' ? 'description' : 'full_description'}.txt`)).not.toMatch(/globeadmit|study.?abroad/i),
    );
  });
  it('never carries the local demo credentials', () => {
    ['store/metadata/ios/en-US/review_notes.txt', 'store/metadata/ios/en-US/description.txt'].forEach(f =>
      expect(read(f)).not.toMatch(/Demo@12345|@example\.com/),
    );
  });
});

describe('web drafts', () => {
  it('association files are valid JSON for the right app', () => {
    const aasa = JSON.parse(read('store/web/apple-app-site-association'));
    expect(aasa.applinks.details[0].appIDs[0]).toMatch(/\.com\.dayfuna\.app$/);
    const links = JSON.parse(read('store/web/assetlinks.json'));
    expect(links[0].target.package_name).toBe('com.dayfuna.app');
  });
});
