// The picture on the wall: 2048 x 2048 pixels of brick, written as a PNG, so that no large file lies in the repo.
import { writeFileSync } from "node:fs";
import { crc32, deflateSync } from "node:zlib";

export function wall(file, side = 2048) {
  const rows = Buffer.alloc(side * (side * 3 + 1));
  let grain = 7;
  for (let y = 0, i = 0; y < side; y++) {
    i++; // the first byte of a row names its filter: none
    for (let x = 0; x < side; x++) {
      grain = (grain * 16807) % 2147483647;
      const row = y >> 7;
      const joint = (y & 127) < 9 || ((x + (row & 1) * 128) & 255) < 9;
      const tint = ((row * 37 + ((x + (row & 1) * 128) >> 8) * 61) % 40) + (grain % 24);
      for (const base of joint ? [168, 160, 148] : [120, 62, 44]) rows[i++] = base + tint;
    }
  }
  const part = (name, data) => {
    const body = Buffer.concat([Buffer.from(name), data]);
    const [size, sum] = [Buffer.alloc(4), Buffer.alloc(4)];
    size.writeUInt32BE(data.length);
    sum.writeUInt32BE(crc32(body));
    return Buffer.concat([size, body, sum]);
  };
  const head = Buffer.alloc(13);
  head.writeUInt32BE(side, 0);
  head.writeUInt32BE(side, 4);
  head.set([8, 2], 8);
  const start = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  writeFileSync(
    file,
    Buffer.concat([start, part("IHDR", head), part("IDAT", deflateSync(rows, { level: 1 })), part("IEND", Buffer.alloc(0))]),
  );
}
