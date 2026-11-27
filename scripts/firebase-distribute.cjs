const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const apkPath = path.resolve('offlo.apk');
const googleServicesPath = path.resolve('android', 'app', 'google-services.json');

// 1. Ensure production APK exists
if (!fs.existsSync(apkPath)) {
  console.log('⚠️ offlo.apk not found. Running build:apk first...');
  execSync('npm run build:apk', { stdio: 'inherit' });
}

// 2. Discover Firebase App ID
let appId = process.env.FIREBASE_APP_ID;

// Try reading from google-services.json if available
if (!appId && fs.existsSync(googleServicesPath)) {
  try {
    const gsContent = JSON.parse(fs.readFileSync(googleServicesPath, 'utf8'));
    const client = gsContent.client && gsContent.client[0];
    if (client && client.client_info && client.client_info.mobilesdk_app_id) {
      appId = client.client_info.mobilesdk_app_id;
      console.log(`✓ Detected Firebase App ID from google-services.json: ${appId}`);
    }
  } catch (err) {
    // Ignore JSON parse errors
  }
}

// Check .env or .env.local
if (!appId) {
  const envFiles = ['.env.local', '.env'];
  for (const envFile of envFiles) {
    const fullPath = path.resolve(envFile);
    if (fs.existsSync(fullPath)) {
      const content = fs.readFileSync(fullPath, 'utf8');
      const match = content.match(/FIREBASE_APP_ID=(.+)/);
      if (match) {
        appId = match[1].trim();
        break;
      }
    }
  }
}

// Check command line arguments: --app <ID>
const args = process.argv.slice(2);
const appIndex = args.indexOf('--app');
if (appIndex !== -1 && args[appIndex + 1]) {
  appId = args[appIndex + 1];
}

console.log('🔥 Preparing Firebase App Distribution for Offlo...');
console.log(`📁 Target APK: ${apkPath}`);

if (!appId) {
  console.log('\n-------------------------------------------------------------');
  console.log('ℹ️  HOW TO COMPLETE FIREBASE APP DISTRIBUTION:');
  console.log('-------------------------------------------------------------');
  console.log('1. Go to Firebase Console: https://console.firebase.google.com');
  console.log('2. Add an Android app with Package Name: com.techorbit.offlo');
  console.log('3. Download google-services.json and save it in: android/app/google-services.json');
  console.log('   (OR add FIREBASE_APP_ID=your_app_id to your .env file)');
  console.log('4. In Firebase Console, open "App Distribution" and create an "Invite Link"');
  console.log('-------------------------------------------------------------');
  console.log('💡 Quick Option: You can also drag and drop "offlo.apk" directly into');
  console.log('   Firebase Console -> App Distribution -> Upload APK to share immediately!');
  console.log('-------------------------------------------------------------\n');
  process.exit(0);
}

// 3. Execute Firebase distribution CLI
try {
  const releaseNotes = `Production build ${new Date().toISOString().split('T')[0]}`;
  const cmd = `npx firebase appdistribution:distribute "${apkPath}" --app "${appId}" --release-notes "${releaseNotes}"`;
  console.log(`🚀 Executing: ${cmd}`);
  execSync(cmd, { stdio: 'inherit' });
  console.log('\n✅ Successfully distributed offlo.apk via Firebase App Distribution!');
} catch (err) {
  console.error('\n❌ Firebase distribution error. Make sure you are logged in via: npx firebase login');
  process.exit(1);
}
