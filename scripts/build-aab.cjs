const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

console.log('🚀 [1/4] Building Vite web distribution...');
execSync('npm run build', { stdio: 'inherit' });

console.log('🔄 [2/4] Syncing web assets to Android...');
execSync('npx cap sync android', { stdio: 'inherit' });

console.log('📦 [3/4] Compiling signed production release AAB (bundleRelease)...');
const gradlewCmd = process.platform === 'win32' ? 'gradlew.bat' : './gradlew';
execSync(`${gradlewCmd} bundleRelease --no-daemon`, {
  cwd: path.resolve('android'),
  stdio: 'inherit',
});

console.log('📋 [4/4] Finalizing offlo.aab for Google Play Store upload...');
const releaseAab = path.resolve('android', 'app', 'build', 'outputs', 'bundle', 'release', 'app-release.aab');
const rootDest = path.resolve('offlo.aab');
const distDest = path.resolve('dist', 'offlo.aab');

if (fs.existsSync(releaseAab)) {
  fs.copyFileSync(releaseAab, rootDest);
  fs.copyFileSync(releaseAab, distDest);
  const stats = fs.statSync(rootDest);
  const mb = (stats.size / (1024 * 1024)).toFixed(2);
  console.log(`\n✅ Production release AAB ready! (${mb} MB)`);
  console.log(`📁 Project Root: ${rootDest}`);
  console.log(`📁 Dist Folder: ${distDest}`);
} else {
  console.error('❌ Could not locate release AAB at:', releaseAab);
  process.exit(1);
}
