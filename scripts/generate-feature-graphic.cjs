const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

function generateFeatureGraphic() {
  const width = 1024;
  const height = 500;
  const rawData = Buffer.alloc((width * 4 + 1) * height);

  for (let y = 0; y < height; y++) {
    const rowOffset = y * (width * 4 + 1);
    rawData[rowOffset] = 0; // PNG filter type None

    for (let x = 0; x < width; x++) {
      const pixelOffset = rowOffset + 1 + x * 4;

      // Dark futuristic slate-to-navy background gradient
      const factor = (x / width + y / height) / 2;
      let r = Math.round(15 + factor * 20);
      let g = Math.round(23 + factor * 40);
      let b = Math.round(42 + factor * 80);

      // Centered Offlo Logo Card (around x: 440 to 584, y: 150 to 350)
      const centerX = 512;
      const centerY = 230;
      const logoW = 160;
      const logoH = 160;

      const lx = x - (centerX - logoW / 2);
      const ly = y - (centerY - logoH / 2);

      if (lx >= 0 && lx < logoW && ly >= 0 && ly < logoH) {
        // Rounded box for logo container
        const cornerR = 36;
        let inside = true;
        if (lx < cornerR && ly < cornerR) {
          inside = (lx - cornerR) ** 2 + (ly - cornerR) ** 2 <= cornerR ** 2;
        } else if (lx > logoW - cornerR && ly < cornerR) {
          inside = (lx - (logoW - cornerR)) ** 2 + (ly - cornerR) ** 2 <= cornerR ** 2;
        } else if (lx < cornerR && ly > logoH - cornerR) {
          inside = (lx - cornerR) ** 2 + (ly - (logoH - cornerR)) ** 2 <= cornerR ** 2;
        } else if (lx > logoW - cornerR && ly > logoH - cornerR) {
          inside = (lx - (logoW - cornerR)) ** 2 + (ly - (logoH - cornerR)) ** 2 <= cornerR ** 2;
        }

        if (inside) {
          // Blue gradient container
          r = Math.round(37 + (lx / logoW) * 20);
          g = Math.round(99 + (ly / logoH) * 40);
          b = Math.round(235 + (ly / logoH) * 20);

          // Left column bar
          if (lx >= 35 && lx <= 72 && ly >= 35 && ly <= 125) {
            r = 255; g = 255; b = 255;
          }
          // Right column top card
          if (lx >= 88 && lx <= 125 && ly >= 35 && ly <= 85) {
            r = 255; g = 255; b = 255;
          }
          // Right column bottom card (cyan accent)
          if (lx >= 88 && lx <= 125 && ly >= 95 && ly <= 125) {
            r = 56; g = 189; b = 248;
          }
        }
      }

      rawData[pixelOffset] = r;
      rawData[pixelOffset + 1] = g;
      rawData[pixelOffset + 2] = b;
      rawData[pixelOffset + 3] = 255;
    }
  }

  const compressed = zlib.deflateSync(rawData);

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

  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // color type RGBA
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  const png = Buffer.concat([
    sig,
    makeChunk('IHDR', ihdr),
    makeChunk('IDAT', compressed),
    makeChunk('IEND', Buffer.alloc(0)),
  ]);

  const dest = path.resolve('public', 'icons', 'feature-graphic.png');
  fs.writeFileSync(dest, png);
  console.log('✓ Successfully generated feature-graphic.png (1024x500) at:', dest);
}

generateFeatureGraphic();
