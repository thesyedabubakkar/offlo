const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

const iconsDir = path.resolve('public', 'icons');
if (!fs.existsSync(iconsDir)) {
  fs.mkdirSync(iconsDir, { recursive: true });
}

// 1. High-Resolution Vector SVG Icon
const svgIcon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="100%" height="100%">
  <defs>
    <linearGradient id="bgGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#2563eb" />
      <stop offset="50%" stop-color="#1d4ed8" />
      <stop offset="100%" stop-color="#0f172a" />
    </linearGradient>
    <linearGradient id="glowGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#60a5fa" stop-opacity="0.6" />
      <stop offset="100%" stop-color="#3b82f6" stop-opacity="0" />
    </linearGradient>
    <filter id="shadow" x="-10%" y="-10%" width="120%" height="120%">
      <feDropShadow dx="0" dy="12" stdDeviation="16" flood-color="#000000" flood-opacity="0.45" />
    </filter>
  </defs>

  <!-- Outer Rounded Container -->
  <rect x="32" y="32" width="448" height="448" rx="108" fill="url(#bgGrad)" filter="url(#shadow)" />
  <rect x="34" y="34" width="444" height="444" rx="106" fill="none" stroke="url(#glowGrad)" stroke-width="4" />

  <!-- Inner Kanban Columns / Offlo Symbol -->
  <!-- Left Column -->
  <rect x="120" y="128" width="112" height="256" rx="24" fill="#ffffff" fill-opacity="0.95" />
  <!-- Right Column Top Card -->
  <rect x="272" y="128" width="112" height="152" rx="24" fill="#ffffff" fill-opacity="0.95" />
  <!-- Right Column Bottom Card (Accent) -->
  <rect x="272" y="304" width="112" height="80" rx="24" fill="#38bdf8" />
</svg>`;

fs.writeFileSync(path.join(iconsDir, 'icon.svg'), svgIcon, 'utf8');
fs.writeFileSync(path.resolve('public', 'favicon.svg'), svgIcon, 'utf8');
console.log('✓ Generated public/icons/icon.svg and public/favicon.svg');

// Helper to write valid PNG with RGB/RGBA buffer
function generatePng(size, isMaskable = false) {
  const width = size;
  const height = size;
  const rawData = Buffer.alloc((width * 4 + 1) * height);

  const radius = Math.floor(size * 0.22);
  const margin = isMaskable ? Math.floor(size * 0.12) : Math.floor(size * 0.06);
  const innerW = width - margin * 2;
  const innerH = height - margin * 2;

  for (let y = 0; y < height; y++) {
    const rowOffset = y * (width * 4 + 1);
    rawData[rowOffset] = 0; // Filter: None

    for (let x = 0; x < width; x++) {
      const pxOffset = rowOffset + 1 + x * 4;

      // Check if inside rounded square container
      let insideBox = false;
      const nx = x - margin;
      const ny = y - margin;

      if (nx >= 0 && nx < innerW && ny >= 0 && ny < innerH) {
        // Corner checks
        const inLeft = nx < radius;
        const inRight = nx >= innerW - radius;
        const inTop = ny < radius;
        const inBottom = ny >= innerH - radius;

        if (inLeft && inTop) {
          const dx = radius - nx;
          const dy = radius - ny;
          insideBox = (dx * dx + dy * dy) <= (radius * radius);
        } else if (inRight && inTop) {
          const dx = nx - (innerW - radius);
          const dy = radius - ny;
          insideBox = (dx * dx + dy * dy) <= (radius * radius);
        } else if (inLeft && inBottom) {
          const dx = radius - nx;
          const dy = ny - (innerH - radius);
          insideBox = (dx * dx + dy * dy) <= (radius * radius);
        } else if (inRight && inBottom) {
          const dx = nx - (innerW - radius);
          const dy = ny - (innerH - radius);
          insideBox = (dx * dx + dy * dy) <= (radius * radius);
        } else {
          insideBox = true;
        }
      }

      if (insideBox) {
        // Linear vertical gradient from #2563eb (37, 99, 235) to #0f172a (15, 23, 42)
        const t = y / height;
        let r = Math.round(37 * (1 - t) + 15 * t);
        let g = Math.round(99 * (1 - t) + 23 * t);
        let b = Math.round(235 * (1 - t) + 42 * t);
        let a = 255;

        // Check if inside columns
        // Column coordinates relative to inner box
        const scale = innerW / 448;
        const cx = (nx) / scale;
        const cy = (ny) / scale;

        // Left Column: x 88..200, y 96..352
        const inCol1 = cx >= 88 && cx <= 200 && cy >= 96 && cy <= 352;
        // Right Column 1: x 248..360, y 96..248
        const inCol2 = cx >= 248 && cx <= 360 && cy >= 96 && cy <= 248;
        // Right Column 2 (Accent blue): x 248..360, y 272..352
        const inCol3 = cx >= 248 && cx <= 360 && cy >= 272 && cy <= 352;

        if (inCol1 || inCol2) {
          r = 250;
          g = 250;
          b = 255;
        } else if (inCol3) {
          r = 56;
          g = 189;
          b = 248;
        }

        rawData[pxOffset] = r;
        rawData[pxOffset + 1] = g;
        rawData[pxOffset + 2] = b;
        rawData[pxOffset + 3] = a;
      } else {
        // Transparent
        rawData[pxOffset] = 0;
        rawData[pxOffset + 1] = 0;
        rawData[pxOffset + 2] = 0;
        rawData[pxOffset + 3] = 0;
      }
    }
  }

  const compressed = zlib.deflateSync(rawData);

  function crc32(buf) {
    let c = 0xffffffff;
    for (let i = 0; i < buf.length; i++) {
      c ^= buf[i];
      for (let k = 0; k < 8; k++) c = (c >>> 1) ^ ((c & 1) ? 0xedb88320 : 0);
    }
    return (c ^ 0xffffffff) >>> 0;
  }

  function chunk(type, data) {
    const len = Buffer.alloc(4);
    len.writeUInt32BE(data.length, 0);
    const t = Buffer.from(type, 'ascii');
    const crc = Buffer.alloc(4);
    crc.writeUInt32BE(crc32(Buffer.concat([t, data])), 0);
    return Buffer.concat([len, t, data, crc]);
  }

  const header = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // 8 bits per channel
  ihdr[9] = 6; // RGBA
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  return Buffer.concat([
    header,
    chunk('IHDR', ihdr),
    chunk('IDAT', compressed),
    chunk('IEND', Buffer.alloc(0))
  ]);
}

// Write the required PNG sizes
fs.writeFileSync(path.join(iconsDir, 'icon-192.png'), generatePng(192));
fs.writeFileSync(path.join(iconsDir, 'icon-512.png'), generatePng(512));
fs.writeFileSync(path.join(iconsDir, 'icon-maskable-512.png'), generatePng(512, true));
fs.writeFileSync(path.join(iconsDir, 'apple-touch-icon.png'), generatePng(180));
fs.writeFileSync(path.resolve('public', 'favicon.png'), generatePng(64));

console.log('✓ Generated icon-192.png, icon-512.png, icon-maskable-512.png, apple-touch-icon.png');

// Write the Android launcher mipmap PNGs
const androidResDir = path.resolve('android', 'app', 'src', 'main', 'res');
if (fs.existsSync(androidResDir)) {
  const densities = [
    { dir: 'mipmap-mdpi', size: 48, fgSize: 108 },
    { dir: 'mipmap-hdpi', size: 72, fgSize: 162 },
    { dir: 'mipmap-xhdpi', size: 96, fgSize: 216 },
    { dir: 'mipmap-xxhdpi', size: 144, fgSize: 324 },
    { dir: 'mipmap-xxxhdpi', size: 192, fgSize: 432 },
  ];

  densities.forEach(({ dir, size, fgSize }) => {
    const targetDir = path.join(androidResDir, dir);
    if (!fs.existsSync(targetDir)) fs.mkdirSync(targetDir, { recursive: true });
    
    // Standard icon
    fs.writeFileSync(path.join(targetDir, 'ic_launcher.png'), generatePng(size));
    // Round icon
    fs.writeFileSync(path.join(targetDir, 'ic_launcher_round.png'), generatePng(size));
    // Adaptive foreground (with safe margin)
    fs.writeFileSync(path.join(targetDir, 'ic_launcher_foreground.png'), generatePng(fgSize, true));
  });

  // Update ic_launcher_background to Offlo's navy color
  const bgXmlPath = path.join(androidResDir, 'values', 'ic_launcher_background.xml');
  const bgXml = `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <color name="ic_launcher_background">#0f172a</color>
</resources>
`;
  fs.writeFileSync(bgXmlPath, bgXml, 'utf8');

  // If drawable-v24/ic_launcher_foreground.xml exists, remove it so adaptive icon uses mipmap/ic_launcher_foreground.png
  const legacyFgXml = path.join(androidResDir, 'drawable-v24', 'ic_launcher_foreground.xml');
  if (fs.existsSync(legacyFgXml)) {
    try { fs.unlinkSync(legacyFgXml); } catch {}
  }

  console.log('✓ Synchronized all Android launcher mipmap icons with official Offlo brand');
}
