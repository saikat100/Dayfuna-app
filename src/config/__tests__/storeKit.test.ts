// No @types/node in this project: type the calls we need (same pattern as version.test.ts).
const fs = jest.requireActual<{ readFileSync(p: string, enc: string): string; existsSync(p: string): boolean }>('fs');
const path = jest.requireActual<{ join(...p: string[]): string }>('path');
const proc = jest.requireActual<{ cwd(): string }>('process');
const abs = (p: string) => path.join(proc.cwd(), p);
const read = (p: string) => fs.readFileSync(abs(p), 'utf8').replace(/\n$/, '');

/** Store limits (chars): App Store Connect and Play Console. See scripts/release/validate-metadata.sh. */
const LIMITS: [string, number][] = [
  ['publish/text/name.txt', 30],
  ['publish/text/subtitle.txt', 30],
  ['publish/text/promotional_text.txt', 170],
  ['publish/text/description.txt', 4000],
  ['publish/text/keywords.txt', 100],
  ['publish/text/release_notes.txt', 4000],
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
    expect(read('publish/text/keywords.txt')).not.toMatch(/, /);
    ['ios', 'android'].forEach(p =>
      expect(read(p === 'ios' ? 'publish/text/description.txt' : 'store/metadata/android/en-US/full_description.txt')).not.toMatch(/globeadmit|study.?abroad/i),
    );
  });
  it('never carries the local demo credentials', () => {
    ['publish/text/review_notes.txt', 'publish/text/description.txt'].forEach(f =>
      expect(read(f)).not.toMatch(/Demo@12345|@example\.com/),
    );
  });
});

describe('web drafts', () => {
  it('association files are valid JSON for the right app', () => {
    const aasa = JSON.parse(read('store/web/apple-app-site-association'));
    expect(aasa.applinks.details[0].appIDs[0]).toMatch(/\.com\.dayfuna\.dayfuna$/);
    const links = JSON.parse(read('store/web/assetlinks.json'));
    expect(links[0].target.package_name).toBe('com.dayfuna.app');
  });
});

describe('iOS build matches what was distributed', () => {
  it('uses the App Store bundle id and the iPhone + iPad device family', () => {
    const pbx = read('ios/Dayfuna.xcodeproj/project.pbxproj');
    const ids = pbx.match(/PRODUCT_BUNDLE_IDENTIFIER = [^;]+;/g) ?? [];
    expect(ids.length).toBeGreaterThan(0);
    ids.forEach(i => expect(i).toBe('PRODUCT_BUNDLE_IDENTIFIER = com.dayfuna.dayfuna;'));
    const families = pbx.match(/TARGETED_DEVICE_FAMILY = [^;]+;/g) ?? [];
    expect(families.length).toBeGreaterThan(0);
    families.forEach(f => expect(f).toBe('TARGETED_DEVICE_FAMILY = "1,2";'));
  });
});
