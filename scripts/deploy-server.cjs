const fs = require('fs');
const path = require('path');
const https = require('https');
const { execSync } = require('child_process');

// 1. Load environment variables
const envPath = path.resolve('.env');
let deployKey = process.env.OFFLO_DEPLOY_KEY || 'offlo_deploy_secure_prod_8f3a9e2c4d1b7';
let deployUrl = process.env.OFFLO_DEPLOY_URL || 'https://offlo.techorbitpvt.com/api/deploy.php';

if (fs.existsSync(envPath)) {
  const envContent = fs.readFileSync(envPath, 'utf8');
  envContent.split('\n').forEach((line) => {
    const trimmed = line.trim();
    if (trimmed.startsWith('OFFLO_DEPLOY_KEY=')) {
      deployKey = trimmed.split('=')[1].replace(/["']/g, '').trim();
    }
    if (trimmed.startsWith('OFFLO_DEPLOY_URL=')) {
      deployUrl = trimmed.split('=')[1].replace(/["']/g, '').trim();
    }
  });
}

console.log('🚀 [1/3] Building & Packaging complete production bundle...');
execSync('node scripts/package-production.cjs', { stdio: 'inherit' });

const zipPath = path.resolve('offlo-PRODUCTION-COMPLETE.zip');
if (!fs.existsSync(zipPath)) {
  console.error('❌ offlo-PRODUCTION-COMPLETE.zip was not found!');
  process.exit(1);
}

const zipStats = fs.statSync(zipPath);
const zipSizeMB = (zipStats.size / (1024 * 1024)).toFixed(2);
console.log(`📦 [2/3] Streaming offlo-PRODUCTION-COMPLETE.zip (${zipSizeMB} MB) to ${deployUrl}...`);

const startTime = Date.now();
const fileBuffer = fs.readFileSync(zipPath);

const urlObj = new URL(deployUrl);
const options = {
  hostname: urlObj.hostname,
  port: urlObj.port || 443,
  path: urlObj.pathname + urlObj.search,
  method: 'POST',
  headers: {
    'Content-Type': 'application/octet-stream',
    'Content-Length': fileBuffer.length,
    'X-Offlo-Deploy-Key': deployKey,
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko)',
  },
  timeout: 120000,
};

console.log('🌐 [3/3] Uploading & extracting directly on live Serverbyt.in server...');

const req = https.request(options, (res) => {
  let responseData = '';
  res.on('data', (chunk) => {
    responseData += chunk;
  });

  res.on('end', () => {
    const elapsed = ((Date.now() - startTime) / 1000).toFixed(2);
    try {
      const json = JSON.parse(responseData);
      if (res.statusCode === 200 && json.success) {
        console.log('\n======================================================');
        console.log(`🎉 DEPLOYMENT SUCCESSFUL in ${elapsed}s!`);
        console.log(`🌐 Live URL: https://offlo.techorbitpvt.com`);
        console.log(`📁 Files Extracted on Server: ${json.files_extracted || 'All'}`);
        console.log(`⏰ Timestamp: ${json.timestamp || new Date().toISOString()}`);
        console.log('======================================================\n');
      } else {
        console.error(`\n❌ Deployment Failed (HTTP ${res.statusCode}):`, json.error || responseData);
        process.exit(1);
      }
    } catch {
      if (res.statusCode === 200) {
        console.log(`\n🎉 Server Response (${elapsed}s):`, responseData);
      } else {
        console.error(`\n❌ Server Error (HTTP ${res.statusCode}):`, responseData);
        process.exit(1);
      }
    }
  });
});

req.on('error', (err) => {
  console.error('\n❌ Network error while deploying:', err.message);
  process.exit(1);
});

req.write(fileBuffer);
req.end();
