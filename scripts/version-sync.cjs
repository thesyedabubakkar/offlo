const fs = require('fs');
const path = require('path');

const configFile = path.resolve('version.config.json');
if (!fs.existsSync(configFile)) {
  console.error('❌ version.config.json not found!');
  process.exit(1);
}

const config = JSON.parse(fs.readFileSync(configFile, 'utf8'));

// Check for --bump flag
const shouldBump = process.argv.includes('--bump');
if (shouldBump) {
  config.versionCode = (config.versionCode || 22) + 1;
  config.buildNumber = config.versionCode;
  config.releaseDate = new Date().toISOString().split('T')[0];
  console.log(`🔼 Bumped versionCode to: ${config.versionCode} (versionName strictly kept as "${config.versionName}")`);
  fs.writeFileSync(configFile, JSON.stringify(config, null, 2) + '\n');
}

console.log(`🔄 Synchronizing Version: ${config.versionName} (Build ${config.versionCode}) across all platforms...`);

// 1. Sync src/config/version.ts
const tsVersionContent = `/**
 * Local Build Version Configuration for Offlo
 * Generated automatically from version.config.json - DO NOT EDIT DIRECTLY
 */
export const CURRENT_APP_VERSION = {
  versionCode: ${config.versionCode},
  versionName: '${config.versionName}',
  buildNumber: ${config.buildNumber || config.versionCode},
  releaseDate: '${config.releaseDate}',
};
`;
fs.writeFileSync(path.resolve('src', 'config', 'version.ts'), tsVersionContent);
console.log('✓ Updated src/config/version.ts');

// 2. Sync android/app/build.gradle (strictly skipped if --skip-android flag is provided)
if (!process.argv.includes('--skip-android')) {
  const gradleFile = path.resolve('android', 'app', 'build.gradle');
  if (fs.existsSync(gradleFile)) {
    let gradle = fs.readFileSync(gradleFile, 'utf8');
    gradle = gradle.replace(/versionCode\s+\d+/, `versionCode ${config.versionCode}`);
    gradle = gradle.replace(/versionName\s+["'][^"']+["']/, `versionName "${config.versionName}"`);
    fs.writeFileSync(gradleFile, gradle);
    console.log('✓ Updated android/app/build.gradle');
  }
}

// 3. Sync api/version.json
const apiVersionData = {
  success: true,
  latestVersionCode: config.versionCode,
  latestVersionName: config.versionName,
  minSupportedVersionCode: config.minSupportedVersionCode || 1,
  releaseDate: config.releaseDate,
  title: config.title || `Offlo Update ${config.versionName}! 🚀`,
  description: config.description || 'Seamless in-app Google Play updates and collaboration improvements.',
  releaseHighlights: config.releaseHighlights || [],
  playStoreUrl: config.playStoreUrl || 'https://play.google.com/store/apps/details?id=com.techorbit.offlo',
  webUrl: config.webUrl || 'https://offlo.techorbitpvt.com',
  forceUpdate: Boolean(config.forceUpdate),
};

const apiVersionJsonPath = path.resolve('api', 'version.json');
fs.writeFileSync(apiVersionJsonPath, JSON.stringify(apiVersionData, null, 2) + '\n');
console.log('✓ Updated api/version.json');

const distApiVersionJsonPath = path.resolve('dist', 'api', 'version.json');
if (fs.existsSync(path.dirname(distApiVersionJsonPath))) {
  fs.writeFileSync(distApiVersionJsonPath, JSON.stringify(apiVersionData, null, 2) + '\n');
  console.log('✓ Updated dist/api/version.json');
}

// 4. Sync package.json version
const pkgFile = path.resolve('package.json');
if (fs.existsSync(pkgFile)) {
  const pkg = JSON.parse(fs.readFileSync(pkgFile, 'utf8'));
  pkg.version = config.versionName.split('.').length === 2 ? `${config.versionName}.0` : config.versionName;
  fs.writeFileSync(pkgFile, JSON.stringify(pkg, null, 2) + '\n');
  console.log(`✓ Updated package.json version to ${pkg.version}`);
}

console.log(`\n✅ All platforms 100% in sync: versionName "${config.versionName}", versionCode ${config.versionCode}\n`);
