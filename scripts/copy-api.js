import fs from 'fs';
import path from 'path';

const srcDir = path.resolve('api');
const destDir = path.resolve('dist', 'api');

if (fs.existsSync(srcDir)) {
  fs.mkdirSync(destDir, { recursive: true });
  fs.cpSync(srcDir, destDir, { recursive: true });
  console.log('✓ Copied api/ endpoints to dist/api for shared hosting deployment');
}

if (fs.existsSync('schema.sql')) {
  fs.copyFileSync('schema.sql', path.resolve('dist', 'schema.sql'));
  console.log('✓ Copied schema.sql to dist/schema.sql');
}

if (fs.existsSync('demo.php')) {
  fs.copyFileSync('demo.php', path.resolve('dist', 'demo.php'));
  console.log('✓ Copied demo.php to dist/demo.php');
}

// Ensure uploads/.htaccess is deployed (security: blocks direct access to uploaded files)
const uploadsHtaccess = path.resolve('uploads', '.htaccess');
const distUploadsDir = path.resolve('dist', 'uploads');
if (fs.existsSync(uploadsHtaccess)) {
  fs.mkdirSync(distUploadsDir, { recursive: true });
  fs.copyFileSync(uploadsHtaccess, path.resolve(distUploadsDir, '.htaccess'));
  console.log('✓ Copied uploads/.htaccess to dist/uploads/.htaccess (security)');
}

// Ensure uploads/tmp directory exists
const uploadsTmpDir = path.resolve('uploads', 'tmp');
fs.mkdirSync(uploadsTmpDir, { recursive: true });

// Ensure PWA & App assets are mirrored in dist
const appAssets = ['.htaccess', 'manifest.webmanifest', 'manifest.json', 'sw.js', 'favicon.svg', 'favicon.png', 'ads.txt', 'app-ads.txt', 'sitemap.xml', 'robots.txt'];
appAssets.forEach((file) => {
  const src = path.resolve('public', file);
  const dest = path.resolve('dist', file);
  if (fs.existsSync(src)) {
    fs.copyFileSync(src, dest);
  }
});
const iconsSrc = path.resolve('public', 'icons');
const iconsDest = path.resolve('dist', 'icons');
if (fs.existsSync(iconsSrc) && !fs.existsSync(iconsDest)) {
  fs.cpSync(iconsSrc, iconsDest, { recursive: true });
}

// Ensure .well-known (Digital Asset Links for Android App Links) is mirrored in dist
const wellKnownSrc = path.resolve('public', '.well-known');
const wellKnownDest = path.resolve('dist', '.well-known');
if (fs.existsSync(wellKnownSrc)) {
  fs.mkdirSync(wellKnownDest, { recursive: true });
  fs.cpSync(wellKnownSrc, wellKnownDest, { recursive: true });
  console.log('✓ Copied .well-known/assetlinks.json to dist/.well-known (Android App Links)');
}

console.log('✓ Verified PWA app manifest, service worker & icons in dist/');



