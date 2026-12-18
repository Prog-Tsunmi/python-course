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

// —— 正式签名 ——
// 密钥只走环境变量（CI 从 Secrets 解码到 $RUNNER_TEMP），仓库里不出现任何 keystore 或口令。
// 没有 ANDROID_KEYSTORE_PATH 时保持 Capacitor 默认（debug 签名），本地开发不受影响。
let signed = false;
if (process.env.ANDROID_KEYSTORE_PATH) {
  const required = ['ANDROID_KEYSTORE_PASSWORD', 'ANDROID_KEY_ALIAS', 'ANDROID_KEY_PASSWORD'];
  const missing = required.filter((k) => !process.env[k]);
  if (missing.length) throw new Error(`缺少签名环境变量：${missing.join(', ')}`);

  if (!/signingConfigs\s*\{/.test(gradle)) {
    const block = [
      '    signingConfigs {',
      '        release {',
      '            storeFile file(System.getenv("ANDROID_KEYSTORE_PATH"))',
      '            storePassword System.getenv("ANDROID_KEYSTORE_PASSWORD")',
      '            keyAlias System.getenv("ANDROID_KEY_ALIAS")',
      '            keyPassword System.getenv("ANDROID_KEY_PASSWORD")',
      '            enableV1Signing true',
      '            enableV2Signing true',
      '        }',
      '    }'
    ].join('\n');
    if (!/\nandroid\s*\{/.test(gradle)) throw new Error('android/app/build.gradle 结构异常：找不到 android {}');
    gradle = gradle.replace(/\nandroid\s*\{/, `\nandroid {\n${block}`);
  }

  if (!/signingConfig\s+signingConfigs\.release/.test(gradle)) {
    if (!/buildTypes\s*\{[\s\S]*?release\s*\{/.test(gradle)) throw new Error('android/app/build.gradle 结构异常：找不到 buildTypes.release');
    gradle = gradle.replace(/(buildTypes\s*\{[\s\S]*?release\s*\{)/, '$1\n            signingConfig signingConfigs.release');
  }
  signed = true;
}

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
console.log(
  `android project patched: version ${version} (${versionCode}) / adjustResize / allowBackup=false / signing=${signed ? 'release' : 'debug'}`
);
