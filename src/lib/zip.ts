export interface ZipEntry {
  name: string;
  content: string | Uint8Array;
}

const CRC32_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let k = 0; k < 8; k++) {
      c = (c & 1) !== 0 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[i] = c >>> 0;
  }
  return table;
})();

export function crc32(bytes: Uint8Array): number {
  let crc = 0xffffffff;
  for (let i = 0; i < bytes.length; i++) {
    crc = CRC32_TABLE[(crc ^ bytes[i]) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function normalizeZipPath(rawName: string): string {
  const normalized = rawName
    .replaceAll("\\", "/")
    .replace(/^\/+/, "")
    .replace(/\/+/g, "/");
  if (!normalized || normalized.split("/").some((seg) => seg === "..")) {
    throw new Error(`Invalid ZIP entry path: "${rawName}"`);
  }
  return normalized;
}

// Fixed deterministic DOS timestamp: 2025-01-01 00:00:00
const DOS_TIME = 0x0000;
const DOS_DATE = ((2025 - 1980) << 9) | (1 << 5) | 1;
const UTF8_FLAG = 0x0800; // Bit 11: UTF-8 filename & comment encoding
const VERSION_NEEDED = 20; // 2.0
const VERSION_MADE_BY = (3 << 8) | 20; // Unix + 2.0
const EXTERNAL_FILE_ATTR = (0o100644 << 16) >>> 0; // -rw-r--r--

interface PreparedEntry {
  nameBytes: Uint8Array;
  dataBytes: Uint8Array;
  crc: number;
  localHeaderOffset: number;
}

/**
 * Pure zero-dependency ZIP archive generator (PKWARE STORE method 0, CRC-32, UTF-8).
 */
export function createZipArchive(entries: ZipEntry[]): Uint8Array {
  const encoder = new TextEncoder();
  const prepared: PreparedEntry[] = [];

  let localSectionSize = 0;
  let centralDirSize = 0;

  for (const entry of entries) {
    const safeName = normalizeZipPath(entry.name);
    const nameBytes = encoder.encode(safeName);
    const dataBytes =
      typeof entry.content === "string"
        ? encoder.encode(entry.content)
        : entry.content;

    const localHeaderOffset = localSectionSize;
    const entryCrc = crc32(dataBytes);

    prepared.push({
      nameBytes,
      dataBytes,
      crc: entryCrc,
      localHeaderOffset,
    });

    localSectionSize += 30 + nameBytes.byteLength + dataBytes.byteLength;
    centralDirSize += 46 + nameBytes.byteLength;
  }

  const totalSize = localSectionSize + centralDirSize + 22;
  const output = new Uint8Array(totalSize);
  const view = new DataView(output.buffer, output.byteOffset, output.byteLength);

  // 1. Write Local File Headers + File Data
  let offset = 0;
  for (const item of prepared) {
    view.setUint32(offset, 0x04034b50, true); // PK\x03\x04
    view.setUint16(offset + 4, VERSION_NEEDED, true);
    view.setUint16(offset + 6, UTF8_FLAG, true);
    view.setUint16(offset + 8, 0, true); // Compression: STORE (0)
    view.setUint16(offset + 10, DOS_TIME, true);
    view.setUint16(offset + 12, DOS_DATE, true);
    view.setUint32(offset + 14, item.crc, true);
    view.setUint32(offset + 18, item.dataBytes.byteLength, true);
    view.setUint32(offset + 22, item.dataBytes.byteLength, true);
    view.setUint16(offset + 26, item.nameBytes.byteLength, true);
    view.setUint16(offset + 28, 0, true); // Extra field length
    offset += 30;

    output.set(item.nameBytes, offset);
    offset += item.nameBytes.byteLength;

    output.set(item.dataBytes, offset);
    offset += item.dataBytes.byteLength;
  }

  // 2. Write Central Directory Headers
  const centralDirOffset = offset;
  for (const item of prepared) {
    view.setUint32(offset, 0x02014b50, true); // PK\x01\x02
    view.setUint16(offset + 4, VERSION_MADE_BY, true);
    view.setUint16(offset + 6, VERSION_NEEDED, true);
    view.setUint16(offset + 8, UTF8_FLAG, true);
    view.setUint16(offset + 10, 0, true); // Compression: STORE (0)
    view.setUint16(offset + 12, DOS_TIME, true);
    view.setUint16(offset + 14, DOS_DATE, true);
    view.setUint32(offset + 16, item.crc, true);
    view.setUint32(offset + 20, item.dataBytes.byteLength, true);
    view.setUint32(offset + 24, item.dataBytes.byteLength, true);
    view.setUint16(offset + 28, item.nameBytes.byteLength, true);
    view.setUint16(offset + 30, 0, true); // Extra field length
    view.setUint16(offset + 32, 0, true); // File comment length
    view.setUint16(offset + 34, 0, true); // Disk number start
    view.setUint16(offset + 36, 0, true); // Internal file attributes
    view.setUint32(offset + 38, EXTERNAL_FILE_ATTR, true);
    view.setUint32(offset + 42, item.localHeaderOffset, true);
    offset += 46;

    output.set(item.nameBytes, offset);
    offset += item.nameBytes.byteLength;
  }

  // 3. Write End of Central Directory Record (EOCD)
  view.setUint32(offset, 0x06054b50, true); // PK\x05\x06
  view.setUint16(offset + 4, 0, true); // Disk number
  view.setUint16(offset + 6, 0, true); // Disk with central dir
  view.setUint16(offset + 8, prepared.length, true);
  view.setUint16(offset + 10, prepared.length, true);
  view.setUint32(offset + 12, centralDirSize, true);
  view.setUint32(offset + 16, centralDirOffset, true);
  view.setUint16(offset + 20, 0, true); // Comment length

  return output;
}
