import { readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const pkg = JSON.parse(await readFile(resolve(root, 'package.json'), 'utf8'));
const version = pkg.version;
const versionCode = Number(pkg.androidVersionCode || 4);
const gradlePath = resolve(root, 'android/app/build.gradle');
const manifestPath = resolve(root, 'android/app/src/main/AndroidManifest.xml');

let gradle = await readFile(gradlePath, 'utf8');
if (!/versionCode\s+\d+/.test(gradle) || !/versionName\s+"[^"]+"/.test(gradle)) {
  throw new Error('android/app/build.gradle 缺少 versionCode / versionName');
}
gradle = gradle.replace(/versionCode\s+\d+/, `versionCode ${versionCode}`);
gradle = gradle.replace(/versionName\s+"[^"]+"/, `versionName "${version}"`);
await writeFile(gradlePath, gradle);

let manifest = await readFile(manifestPath, 'utf8');
if (!manifest.includes('android:windowSoftInputMode')) {
  manifest = manifest.replace(
    /android:name="\.MainActivity"/,
    'android:name=".MainActivity"\n            android:windowSoftInputMode="adjustResize"'
  );
}
// 学习进度与笔记属个人数据，不参与系统备份 / adb backup
if (/android:allowBackup="true"/.test(manifest)) {
  manifest = manifest.replace('android:allowBackup="true"', 'android:allowBackup="false"');
} else if (!manifest.includes('android:allowBackup')) {
  manifest = manifest.replace('<application', '<application\n        android:allowBackup="false"');
}
await writeFile(manifestPath, manifest);
console.log(`android project patched: version ${version} (${versionCode}) / adjustResize / allowBackup=false`);
