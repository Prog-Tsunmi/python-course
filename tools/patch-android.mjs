import { readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const gradlePath = resolve(root, 'android/app/build.gradle');
const manifestPath = resolve(root, 'android/app/src/main/AndroidManifest.xml');

let gradle = await readFile(gradlePath, 'utf8');
if (!/versionCode\s+\d+/.test(gradle) || !/versionName\s+"[^"]+"/.test(gradle)) {
  throw new Error('android/app/build.gradle 缺少 versionCode / versionName');
}
gradle = gradle.replace(/versionCode\s+\d+/, 'versionCode 3');
gradle = gradle.replace(/versionName\s+"[^"]+"/, 'versionName "1.2.0"');
await writeFile(gradlePath, gradle);

let manifest = await readFile(manifestPath, 'utf8');
if (!manifest.includes('android:windowSoftInputMode')) {
  manifest = manifest.replace(
    /android:name="\.MainActivity"/,
    'android:name=".MainActivity"\n            android:windowSoftInputMode="adjustResize"'
  );
  await writeFile(manifestPath, manifest);
}
console.log('android project patched: version 1.2.0 / adjustResize');
