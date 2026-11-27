const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

console.log('📦 [1/3] Synchronizing version across platforms (preserving Android untouched)...');
execSync('node scripts/version-sync.cjs --skip-android', { stdio: 'inherit' });

console.log('🏗️ [2/3] Building Vite production web & API distribution...');
execSync('npm run build', { stdio: 'inherit' });

console.log('📦 [3/3] Packaging definitive offlo-PRODUCTION-COMPLETE.zip...');

const stagingDir = path.resolve('dist-package');
if (fs.existsSync(stagingDir)) {
  fs.rmSync(stagingDir, { recursive: true, force: true });
}
fs.mkdirSync(stagingDir, { recursive: true });

// Copy dist contents (skipping large android binaries like aab or apk)
const distDir = path.resolve('dist');
fs.readdirSync(distDir).forEach((file) => {
  if (file.endsWith('.apk') || file.endsWith('.aab')) return;
  const src = path.join(distDir, file);
  const dest = path.join(stagingDir, file);
  fs.cpSync(src, dest, { recursive: true });
});

// Ensure .well-known is included
const wellKnownSrc = path.resolve('public', '.well-known');
const wellKnownDest = path.join(stagingDir, '.well-known');
if (fs.existsSync(wellKnownSrc)) {
  fs.cpSync(wellKnownSrc, wellKnownDest, { recursive: true });
}

// Ensure uploads/.htaccess security file is included
const uploadsHtaccess = path.resolve('uploads', '.htaccess');
const stagingUploadsDir = path.join(stagingDir, 'uploads');
if (fs.existsSync(uploadsHtaccess)) {
  fs.mkdirSync(stagingUploadsDir, { recursive: true });
  fs.copyFileSync(uploadsHtaccess, path.join(stagingUploadsDir, '.htaccess'));
}

// Define the single master zip path
const masterZip = path.resolve('offlo-PRODUCTION-COMPLETE.zip');

// Remove older confusing zip files to avoid any upload mistakes
const oldZips = [
  path.resolve('offlo-backend-complete.zip'),
  path.resolve('offlo-backend-api-only.zip'),
  path.resolve('offlo-full-web-production.zip'),
];
oldZips.forEach((z) => {
  if (fs.existsSync(z)) {
    try {
      fs.unlinkSync(z);
    } catch {}
  }
});

// Create cross-platform Linux/Unix compliant zip archive with forward slashes (/)
if (fs.existsSync(masterZip)) {
  try { fs.unlinkSync(masterZip); } catch {}
}

if (process.platform === 'win32') {
  execSync(
    `powershell -ExecutionPolicy Bypass -File "scripts/make-zip.ps1" -SourceDir "${stagingDir}" -OutZip "${masterZip}"`,
    { stdio: 'inherit' }
  );
} else {
  execSync(`zip -r "${masterZip}" ./*`, { cwd: stagingDir, stdio: 'inherit' });
}

fs.rmSync(stagingDir, { recursive: true, force: true });

const sizeMB = (fs.statSync(masterZip).size / (1024 * 1024)).toFixed(2);

console.log('\n======================================================');
console.log('✅ SINGLE DEFINITIVE PRODUCTION PACKAGE READY:');
console.log(`📁 File: offlo-PRODUCTION-COMPLETE.zip (${sizeMB} MB)`);
console.log('📦 Contains: Full Website + Backend API + .well-known + .htaccess + Schema');
console.log('🚀 Deploy with 1-Click: npm run deploy:web');
console.log('📂 Or Manual Upload: Drop & extract this ONE zip in /alifmall.com/offlo/');
console.log('======================================================\n');
