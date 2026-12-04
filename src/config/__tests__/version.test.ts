import { APP_BUILD, APP_VERSION } from '../env';

// No @types/node in this project: type the two calls we need.
const fs = jest.requireActual<{ readFileSync(p: string, enc: string): string }>('fs');
const path = jest.requireActual<{ join(...p: string[]): string }>('path');
const proc = jest.requireActual<{ cwd(): string }>('process');

/** Jest runs from the repo root. */
const read = (p: string) => fs.readFileSync(path.join(proc.cwd(), p), 'utf8');

describe('release version is one number everywhere', () => {
  it('package.json matches APP_VERSION and keeps the safe package name', () => {
    const pkg = JSON.parse(read('package.json'));
    expect(pkg.version).toBe(APP_VERSION);
    expect(pkg.name).toBe('dayfuna');
  });
  it('iOS marketing version and build match', () => {
    const pbx = read('ios/Dayfuna.xcodeproj/project.pbxproj');
    const versions = [...pbx.matchAll(/MARKETING_VERSION = ([^;]+);/g)].map(m => m[1]);
    const builds = [...pbx.matchAll(/CURRENT_PROJECT_VERSION = ([^;]+);/g)].map(m => m[1]);
    expect(versions.length).toBeGreaterThan(0);
    versions.forEach(v => expect(v).toBe(APP_VERSION));
    builds.forEach(b => expect(b).toBe(APP_BUILD));
  });
  it('Android versionName and code match', () => {
    const gradle = read('android/app/build.gradle');
    expect(gradle).toContain(`versionName "${APP_VERSION}"`);
    expect(gradle).toContain(`versionCode ${APP_BUILD}`);
  });
});

describe('iOS privacy manifest', () => {
  const manifest = read('ios/Dayfuna/PrivacyInfo.xcprivacy');
  it('declares the data the store listing declares, none tracking', () => {
    ['Name', 'EmailAddress', 'PhoneNumber', 'PhotosorVideos', 'EmailsOrTextMessages', 'PurchaseHistory', 'UserID', 'OtherUserContent'].forEach(t =>
      expect(manifest).toContain(`<string>NSPrivacyCollectedDataType${t}</string>`),
    );
    expect(manifest.match(/<key>NSPrivacyCollectedDataTypeTracking<\/key>\s*<false\/>/g)).toHaveLength(8);
    expect(manifest).not.toMatch(/NSPrivacyCollectedDataTypeTracking<\/key>\s*<true/);
    expect(manifest).toMatch(/<key>NSPrivacyTracking<\/key>\s*<false\/>/);
  });
  it('keeps the required-reason entries the bundled libraries rely on', () => {
    ['C617.1', '3B52.1', '35F9.1', 'CA92.1'].forEach(r => expect(manifest).toContain(`<string>${r}</string>`));
  });
});
