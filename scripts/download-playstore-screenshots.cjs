const https = require('https');
const fs = require('fs');
const path = require('path');

const url = 'https://play.google.com/store/apps/details?id=com.techorbit.offlo';
const outDir = path.resolve('public/screenshots/playstore');
if (!fs.existsSync(outDir)) {
  fs.mkdirSync(outDir, { recursive: true });
}

console.log('Fetching Google Play Store listing for Offlo...');

https.get(url, { headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36' } }, (res) => {
  let html = '';
  res.on('data', chunk => html += chunk);
  res.on('end', async () => {
    // Match all play-lh.googleusercontent.com URLs in the HTML
    const re = /https:\/\/play-lh\.googleusercontent\.com\/([a-zA-Z0-9_\-=]+)/g;
    let match;
    const baseIds = new Set();
    while ((match = re.exec(html)) !== null) {
      const raw = match[1];
      const base = raw.split('=')[0];
      baseIds.add(base);
    }

    console.log(`Found ${baseIds.size} unique Google asset IDs on page.`);

    // Check which ones are screenshots (w526-h296 or w1052-h592 in original HTML)
    const screenshotIds = [];
    for (const id of baseIds) {
      if (html.includes(id + '=w526') || html.includes(id + '=w1052') || html.includes(id + '=w240') || html.includes(id + '=w480')) {
        screenshotIds.push(id);
      }
    }

    console.log(`Identified ${screenshotIds.length} candidate screenshot IDs.`);
    
    // Download each screenshot at full resolution (=s0 or =w2560-h1440)
    let index = 1;
    for (const id of screenshotIds) {
      const imgUrl = `https://play-lh.googleusercontent.com/${id}=s0`;
      const destFile = path.join(outDir, `playstore-screenshot-${index}.png`);
      
      console.log(`Downloading Screenshot ${index} from ${imgUrl}...`);
      await downloadImage(imgUrl, destFile);
      index++;
    }

    console.log(`\n✅ All ${index - 1} Play Store screenshots downloaded to: ${outDir}`);
    const files = fs.readdirSync(outDir);
    console.log('Files:', files);
  });
}).on('error', err => console.error('Fetch error:', err.message));

function downloadImage(url, dest) {
  return new Promise((resolve) => {
    https.get(url, (res) => {
      if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
        return downloadImage(res.headers.location, dest).then(resolve);
      }
      const stream = fs.createWriteStream(dest);
      res.pipe(stream);
      stream.on('finish', () => {
        stream.close();
        resolve();
      });
    }).on('error', (err) => {
      console.error('Download error:', err.message);
      resolve();
    });
  });
}
