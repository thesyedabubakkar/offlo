const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

const screenshotsDir = path.resolve('public', 'screenshots');
if (!fs.existsSync(screenshotsDir)) {
  fs.mkdirSync(screenshotsDir, { recursive: true });
}

function crc32(buf) {
  let crc = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    crc = (crc >>> 8) ^ crcTable[(crc ^ buf[i]) & 0xff];
  }
  return (crc ^ 0xffffffff) >>> 0;
}

const crcTable = [];
for (let i = 0; i < 256; i++) {
  let c = i;
  for (let k = 0; k < 8; k++) {
    c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  }
  crcTable[i] = c >>> 0;
}

function makeChunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const typeBuf = Buffer.from(type, 'ascii');
  const crcBuf = Buffer.alloc(4);
  const toCrc = Buffer.concat([typeBuf, data]);
  crcBuf.writeUInt32BE(crc32(toCrc), 0);
  return Buffer.concat([len, toCrc, crcBuf]);
}

function savePng(filename, width, height, bufferRgba) {
  const rawData = Buffer.alloc((width * 4 + 1) * height);
  for (let y = 0; y < height; y++) {
    const rowOffset = y * (width * 4 + 1);
    rawData[rowOffset] = 0; // PNG filter None
    bufferRgba.copy(rawData, rowOffset + 1, y * width * 4, (y + 1) * width * 4);
  }

  const compressed = zlib.deflateSync(rawData);
  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8;
  ihdr[9] = 6; // RGBA
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  const png = Buffer.concat([
    sig,
    makeChunk('IHDR', ihdr),
    makeChunk('IDAT', compressed),
    makeChunk('IEND', Buffer.alloc(0)),
  ]);

  const filePath = path.join(screenshotsDir, filename);
  fs.writeFileSync(filePath, png);
  console.log(`✓ Generated ${filename} (${width}x${height})`);
}

function fillRect(buf, width, x1, y1, w, h, r, g, b, radius = 0) {
  const x2 = Math.min(width, x1 + w);
  const y2 = y1 + h;
  for (let y = y1; y < y2; y++) {
    for (let x = x1; x < x2; x++) {
      if (radius > 0) {
        let inCorner = false;
        if (x < x1 + radius && y < y1 + radius) {
          if ((x - (x1 + radius)) ** 2 + (y - (y1 + radius)) ** 2 > radius ** 2) continue;
        } else if (x > x2 - radius && y < y1 + radius) {
          if ((x - (x2 - radius)) ** 2 + (y - (y1 + radius)) ** 2 > radius ** 2) continue;
        } else if (x < x1 + radius && y > y2 - radius) {
          if ((x - (x1 + radius)) ** 2 + (y - (y2 - radius)) ** 2 > radius ** 2) continue;
        } else if (x > x2 - radius && y > y2 - radius) {
          if ((x - (x2 - radius)) ** 2 + (y - (y2 - radius)) ** 2 > radius ** 2) continue;
        }
      }
      const idx = (y * width + x) * 4;
      buf[idx] = r;
      buf[idx + 1] = g;
      buf[idx + 2] = b;
      buf[idx + 3] = 255;
    }
  }
}

const W = 1080;
const H = 1920;

// Screenshot 1: Boards & Workspace
{
  const buf = Buffer.alloc(W * H * 4);
  // Background light slate / zinc
  for (let i = 0; i < W * H * 4; i += 4) {
    buf[i] = 248; buf[i + 1] = 250; buf[i + 2] = 252; buf[i + 3] = 255;
  }
  // Top App Bar (Navy)
  fillRect(buf, W, 0, 0, W, 220, 15, 23, 42);
  // App Title bar
  fillRect(buf, W, 80, 80, 260, 60, 37, 99, 235, 16);
  fillRect(buf, W, 380, 95, 300, 30, 148, 163, 184, 8);
  // Search bar
  fillRect(buf, W, 80, 260, W - 160, 90, 255, 255, 255, 24);

  // Column 1: To Do
  fillRect(buf, W, 80, 390, 430, 1200, 241, 245, 249, 32);
  fillRect(buf, W, 120, 430, 200, 40, 71, 85, 105, 12);
  // Cards in Column 1
  fillRect(buf, W, 110, 510, 370, 220, 255, 255, 255, 20);
  fillRect(buf, W, 140, 545, 240, 30, 30, 41, 59, 8);
  fillRect(buf, W, 140, 600, 160, 20, 100, 116, 139, 6);
  fillRect(buf, W, 140, 650, 100, 40, 59, 130, 246, 12); // Tag

  fillRect(buf, W, 110, 760, 370, 200, 255, 255, 255, 20);
  fillRect(buf, W, 140, 795, 220, 30, 30, 41, 59, 8);
  fillRect(buf, W, 140, 850, 90, 40, 16, 185, 129, 12); // Tag

  // Column 2: In Progress
  fillRect(buf, W, 570, 390, 430, 1200, 241, 245, 249, 32);
  fillRect(buf, W, 610, 430, 220, 40, 37, 99, 235, 12);
  // Cards in Column 2
  fillRect(buf, W, 600, 510, 370, 240, 255, 255, 255, 20);
  fillRect(buf, W, 630, 545, 250, 30, 30, 41, 59, 8);
  fillRect(buf, W, 630, 600, 180, 20, 100, 116, 139, 6);
  fillRect(buf, W, 630, 650, 120, 40, 245, 158, 11, 12); // Tag

  // Bottom Navigation Bar
  fillRect(buf, W, 0, 1720, W, 200, 255, 255, 255);
  fillRect(buf, W, 140, 1780, 80, 80, 37, 99, 235, 24);
  fillRect(buf, W, 390, 1780, 80, 80, 148, 163, 184, 24);
  fillRect(buf, W, 640, 1780, 80, 80, 148, 163, 184, 24);
  fillRect(buf, W, 890, 1780, 80, 80, 148, 163, 184, 24);

  savePng('screenshot-1-boards.png', W, H, buf);
}

// Screenshot 2: Collaborative Planning & Timeline
{
  const buf = Buffer.alloc(W * H * 4);
  for (let i = 0; i < W * H * 4; i += 4) {
    buf[i] = 15; buf[i + 1] = 23; buf[i + 2] = 42; buf[i + 3] = 255; // Dark slate theme
  }
  // Top App Bar
  fillRect(buf, W, 80, 80, 320, 60, 56, 189, 248, 16);
  fillRect(buf, W, 80, 180, W - 160, 180, 30, 41, 59, 24);
  fillRect(buf, W, 120, 230, 360, 40, 255, 255, 255, 10);
  fillRect(buf, W, 120, 290, 220, 24, 148, 163, 184, 6);

  // Calendar / Timeline blocks
  const colors = [
    [59, 130, 246],
    [16, 185, 129],
    [168, 85, 247],
    [249, 115, 22]
  ];
  for (let row = 0; row < 5; row++) {
    const y = 420 + row * 230;
    fillRect(buf, W, 80, y, W - 160, 190, 30, 41, 59, 24);
    const col = colors[row % colors.length];
    fillRect(buf, W, 80, y, 20, 190, col[0], col[1], col[2], 8);
    fillRect(buf, W, 140, y + 40, 400, 34, 255, 255, 255, 8);
    fillRect(buf, W, 140, y + 95, 260, 24, 148, 163, 184, 6);
    fillRect(buf, W, 140, y + 135, 110, 32, col[0], col[1], col[2], 10);
  }

  // Bottom Navigation Bar
  fillRect(buf, W, 0, 1720, W, 200, 30, 41, 59);
  fillRect(buf, W, 390, 1780, 80, 80, 56, 189, 248, 24);

  savePng('screenshot-2-calendar.png', W, H, buf);
}

// Screenshot 3: Offline First & Instant Sync
{
  const buf = Buffer.alloc(W * H * 4);
  for (let i = 0; i < W * H * 4; i += 4) {
    buf[i] = 248; buf[i + 1] = 250; buf[i + 2] = 252; buf[i + 3] = 255;
  }
  fillRect(buf, W, 0, 0, W, 260, 37, 99, 235);
  // Status badge (Offline Ready)
  fillRect(buf, W, 80, 90, 360, 60, 255, 255, 255, 18);
  fillRect(buf, W, 80, 180, 480, 34, 219, 234, 254, 8);

  // Cards
  fillRect(buf, W, 80, 320, W - 160, 380, 255, 255, 255, 28);
  fillRect(buf, W, 130, 370, 320, 42, 30, 41, 59, 10);
  fillRect(buf, W, 130, 435, 500, 28, 100, 116, 139, 8);
  fillRect(buf, W, 130, 485, 420, 28, 100, 116, 139, 8);
  fillRect(buf, W, 130, 570, 180, 60, 16, 185, 129, 16);

  fillRect(buf, W, 80, 750, W - 160, 380, 255, 255, 255, 28);
  fillRect(buf, W, 130, 800, 380, 42, 30, 41, 59, 10);
  fillRect(buf, W, 130, 865, 520, 28, 100, 116, 139, 8);
  fillRect(buf, W, 130, 915, 360, 28, 100, 116, 139, 8);
  fillRect(buf, W, 130, 1000, 180, 60, 37, 99, 235, 16);

  // Bottom Navigation Bar
  fillRect(buf, W, 0, 1720, W, 200, 255, 255, 255);
  fillRect(buf, W, 140, 1780, 80, 80, 37, 99, 235, 24);

  savePng('screenshot-3-offline.png', W, H, buf);
}
