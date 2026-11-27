const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

console.log('🚀 [1/4] Building Vite web distribution...');
execSync('npm run build', { stdio: 'inherit' });

console.log('🔄 [2/4] Syncing web assets to Android...');
execSync('npx cap sync android', { stdio: 'inherit' });

console.log('📦 [3/4] Compiling signed production release APK (assembleRelease)...');
const gradlewCmd = process.platform === 'win32' ? 'gradlew.bat' : './gradlew';
execSync(`${gradlewCmd} assembleRelease --no-daemon`, {
  cwd: path.resolve('android'),
  stdio: 'inherit'
});

console.log('📋 [4/4] Finalizing offlo.apk for distribution...');
const releaseApk = path.resolve('android', 'app', 'build', 'outputs', 'apk', 'release', 'offlo.apk');
const rootDest = path.resolve('offlo.apk');
const distDest = path.resolve('dist', 'offlo.apk');

if (fs.existsSync(releaseApk)) {
  fs.copyFileSync(releaseApk, rootDest);
  fs.copyFileSync(releaseApk, distDest);
  const stats = fs.statSync(rootDest);
  const mb = (stats.size / (1024 * 1024)).toFixed(2);
  console.log(`\n✅ Production release APK ready! (${mb} MB)`);
  console.log(`📁 Project Root: ${rootDest}`);
  console.log(`📁 Dist Folder: ${distDest}`);
} else {
  console.error('❌ Could not locate release APK at:', releaseApk);
  process.exit(1);
}
