// Sıkıştırmasız ZIP yazar; fotoğraflar zaten sıkıştırılmıştır. Dosyalar tek tek okunur, bellekte birikmez.
import { crc32 } from 'node:zlib';
import { once } from 'node:events';

/** entries: [ad, () => Promise<Buffer>] listesi */
export async function writeZip(out, entries) {
  const index = []; let at = 0;
  const put = async (b) => { at += b.length; if (!out.write(b)) await Promise.race([once(out, 'drain'), once(out, 'close')]); };
  for (const [name, read] of entries) {
    if (out.destroyed) return;
    const data = await read().catch(() => null);
    if (!data) continue;
    const n = Buffer.from(name); const common = Buffer.alloc(26);
    common.writeUInt16LE(20, 0); common.writeUInt16LE(0x0800, 2); common.writeUInt16LE(0x21, 8); // 1980-01-01
    common.writeUInt32LE(crc32(data), 10); common.writeUInt32LE(data.length, 14); common.writeUInt32LE(data.length, 18); common.writeUInt16LE(n.length, 22);
    index.push([n, common, at]);
    await put(Buffer.concat([Buffer.from('PK\x03\x04', 'latin1'), common, n])); await put(data);
  }
  const start = at;
  for (const [n, common, offset] of index) {
    const tail = Buffer.alloc(14); tail.writeUInt32LE(offset, 10);
    await put(Buffer.concat([Buffer.from('PK\x01\x02\x14\x00', 'latin1'), common, tail.subarray(0, 14), n]));
  }
  const end = Buffer.alloc(18); end.writeUInt16LE(index.length, 4); end.writeUInt16LE(index.length, 6); end.writeUInt32LE(at - start, 8); end.writeUInt32LE(start, 12);
  out.end(Buffer.concat([Buffer.from('PK\x05\x06', 'latin1'), end]));
}
