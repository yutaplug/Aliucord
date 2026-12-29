// Reads a zip from a Blob and writes a new one, a piece at a time. Only what an
// APK needs: no zip64, no encryption.
"use strict";

const ZIP_PIECE = 1024 * 1024;
const LOCAL_HEADER = 0x04034b50;
const DIRECTORY_HEADER = 0x02014b50;
const DIRECTORY_END = 0x06054b50;
const STORED = 0;
const DEFLATED = 8;
const UTF8_NAME = 0x0800;
const ENCRYPTED = 0x0001;
// The extra field Android's own tools pad with: what it's aligned to, then zeros
const ALIGNMENT_FIELD = 0xd935;
// January 1, 1981, the date Android's tools give every file
const FIXED_DATE = 0x0221;

const CRC_TABLE = new Int32Array(256).map((_, byte) => {
  let crc = byte;
  for (let bit = 0; bit < 8; bit++) crc = crc & 1 ? (crc >>> 1) ^ 0xedb88320 : crc >>> 1;
  return crc;
});

// Goes on from an earlier piece's crc
function crc32(bytes, crc = 0) {
  crc = ~crc;
  for (let i = 0; i < bytes.length; i++) crc = (crc >>> 8) ^ CRC_TABLE[(crc ^ bytes[i]) & 0xff];
  return ~crc >>> 0;
}

function viewOf(bytes) {
  return new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
}

// Reads a Blob from front to back without a request for each small part.
class BlobWindow {
  constructor(blob) {
    this.blob = blob;
    this.start = 0;
    this.bytes = new Uint8Array(0);
  }

  // Only valid until the next read. At most ZIP_PIECE bytes.
  async read(at, length) {
    if (at < 0 || length > ZIP_PIECE || at + length > this.blob.size) throw new Error("The zip is damaged.");
    if (at < this.start || at + length > this.start + this.bytes.length) {
      this.bytes = new Uint8Array(await this.blob.slice(at, at + ZIP_PIECE).arrayBuffer());
      this.start = at;
    }
    return this.bytes.subarray(at - this.start, at - this.start + length);
  }
}

class ZipReader {
  static async open(blob) {
    const zip = new ZipReader();
    zip.blob = blob;
    zip.window = new BlobWindow(blob);
    zip.entries = [];

    const tailStart = Math.max(0, blob.size - 65557);
    const tail = new Uint8Array(await blob.slice(tailStart).arrayBuffer());
    const tailView = viewOf(tail);
    let end = tail.length - 22;
    while (end >= 0 && !(tailView.getUint32(end, true) === DIRECTORY_END &&
        end + 22 + tailView.getUint16(end + 20, true) === tail.length)) end--;
    if (end < 0) throw new Error("This isn't a zip or APK.");
    const count = tailView.getUint16(end + 10, true);
    const size = tailView.getUint32(end + 12, true);
    const offset = tailView.getUint32(end + 16, true);
    if (count === 0xffff || offset === 0xffffffff || offset + size > tailStart + end) {
      throw new Error("The zip is damaged.");
    }

    const directory = new Uint8Array(await blob.slice(offset, offset + size).arrayBuffer());
    const view = viewOf(directory);
    const decoder = new TextDecoder();
    let at = 0;
    for (let i = 0; i < count; i++) {
      if (view.getUint32(at, true) !== DIRECTORY_HEADER) throw new Error("The zip is damaged.");
      const nameLength = view.getUint16(at + 28, true);
      const nameBytes = directory.slice(at + 46, at + 46 + nameLength);
      const entry = {
        name: decoder.decode(nameBytes),
        nameBytes,
        flags: view.getUint16(at + 8, true),
        method: view.getUint16(at + 10, true),
        crc: view.getUint32(at + 16, true),
        packedSize: view.getUint32(at + 20, true),
        size: view.getUint32(at + 24, true),
        headerAt: view.getUint32(at + 42, true),
      };
      if (entry.flags & ENCRYPTED || (entry.method !== STORED && entry.method !== DEFLATED)) {
        throw new Error(`${entry.name} is packed in a way this can't read.`);
      }
      zip.entries.push(entry);
      at += 46 + nameLength + view.getUint16(at + 30, true) + view.getUint16(at + 32, true);
    }
    // In file order, so copying reads the source once from front to back
    zip.entries.sort((a, b) => a.headerAt - b.headerAt);
    return zip;
  }

  find(name) {
    return this.entries.find((entry) => entry.name === name);
  }

  async dataAt(entry) {
    const view = viewOf(await this.window.read(entry.headerAt, 30));
    if (view.getUint32(0, true) !== LOCAL_HEADER) throw new Error("The zip is damaged.");
    return entry.headerAt + 30 + view.getUint16(26, true) + view.getUint16(28, true);
  }

  // The entry's data as it is in the zip, so still compressed
  async eachPackedPiece(entry, onPiece) {
    const start = await this.dataAt(entry);
    for (let done = 0; done < entry.packedSize; ) {
      const length = Math.min(ZIP_PIECE, entry.packedSize - done);
      await onPiece(await this.window.read(start + done, length));
      done += length;
    }
  }

  // The entry's real data, checked
  async eachPiece(entry, onPiece) {
    let size = 0;
    let crc = 0;
    const take = async (bytes) => {
      size += bytes.length;
      if (size > entry.size) throw new Error(`${entry.name} is damaged.`);
      crc = crc32(bytes, crc);
      await onPiece(bytes);
    };
    if (entry.method === STORED) {
      await this.eachPackedPiece(entry, take);
    } else {
      const start = await this.dataAt(entry);
      const unpacked = this.blob.slice(start, start + entry.packedSize).stream()
        .pipeThrough(new DecompressionStream("deflate-raw"));
      const reader = unpacked.getReader();
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        await take(value);
      }
    }
    if (size !== entry.size || crc !== entry.crc) throw new Error(`${entry.name} is damaged.`);
  }

  async bytes(entry) {
    const all = new Uint8Array(entry.size);
    let at = 0;
    await this.eachPiece(entry, (bytes) => {
      all.set(bytes, at);
      at += bytes.length;
    });
    return all;
  }
}

// Writes to anything with append(bytes) and length. finish() gives the zip's
// directory and end instead of writing them, as an APK's signature goes before them.
class ZipWriter {
  constructor(out) {
    this.out = out;
    this.entries = [];
    this.names = new Set();
  }

  // As it is in the other zip. Stored files are aligned again, since they move.
  async copy(reader, entry) {
    await this.header(entry, entry.method === STORED ? 4 : 1);
    await reader.eachPackedPiece(entry, (bytes) => this.out.append(bytes));
  }

  // Uncompressed, starting at a multiple of alignment, so Android can use it
  // straight from the APK
  async copyStored(reader, entry, alignment) {
    await this.header({ ...entry, method: STORED, packedSize: entry.size }, alignment);
    await reader.eachPiece(entry, (bytes) => this.out.append(bytes));
  }

  async addStored(name, bytes, alignment = 4) {
    await this.addPieces(name, [bytes], alignment);
  }

  // One file whose bytes are in several arrays
  async addPieces(name, pieces, alignment = 4) {
    const size = pieces.reduce((sum, piece) => sum + piece.length, 0);
    await this.header({
      name,
      nameBytes: new TextEncoder().encode(name),
      flags: UTF8_NAME,
      method: STORED,
      crc: pieces.reduce((crc, piece) => crc32(piece, crc), 0),
      packedSize: size,
      size,
    }, alignment);
    for (const piece of pieces) await this.out.append(piece);
  }

  async header(entry, alignment) {
    // Android refuses to install an APK with the same name twice
    if (this.names.has(entry.name)) throw new Error(`${entry.name} is in the APK twice.`);
    this.names.add(entry.name);
    const at = this.out.length;
    const dataAt = at + 30 + entry.nameBytes.length;
    let extra = new Uint8Array(0);
    if (alignment > 1 && dataAt % alignment !== 0) {
      extra = new Uint8Array(6 + ((alignment - ((dataAt + 6) % alignment)) % alignment));
      const view = viewOf(extra);
      view.setUint16(0, ALIGNMENT_FIELD, true);
      view.setUint16(2, extra.length - 4, true);
      view.setUint16(4, alignment, true);
    }
    const header = new Uint8Array(30 + entry.nameBytes.length + extra.length);
    const view = viewOf(header);
    view.setUint32(0, LOCAL_HEADER, true);
    this.commonFields(view, 4, entry);
    view.setUint16(28, extra.length, true);
    header.set(entry.nameBytes, 30);
    header.set(extra, 30 + entry.nameBytes.length);
    await this.out.append(header);
    this.entries.push({ ...entry, headerAt: at });
  }

  // The part that's the same in a file's own header and in the directory. The
  // sizes are always known here, so the flag for "they come later" isn't kept.
  commonFields(view, at, entry) {
    view.setUint16(at, entry.method === DEFLATED ? 20 : 10, true);
    view.setUint16(at + 2, entry.flags & UTF8_NAME, true);
    view.setUint16(at + 4, entry.method, true);
    view.setUint16(at + 6, 0, true);
    view.setUint16(at + 8, FIXED_DATE, true);
    view.setUint32(at + 10, entry.crc, true);
    view.setUint32(at + 14, entry.packedSize, true);
    view.setUint32(at + 18, entry.size, true);
    view.setUint16(at + 22, entry.nameBytes.length, true);
  }

  finish() {
    if (this.entries.length >= 0xffff) throw new Error("Too many files for an APK.");
    const size = this.entries.reduce((sum, entry) => sum + 46 + entry.nameBytes.length, 0);
    const directory = new Uint8Array(size);
    const view = viewOf(directory);
    let at = 0;
    for (const entry of this.entries) {
      view.setUint32(at, DIRECTORY_HEADER, true);
      this.commonFields(view, at + 6, entry);
      view.setUint32(at + 42, entry.headerAt, true);
      directory.set(entry.nameBytes, at + 46);
      at += 46 + entry.nameBytes.length;
    }
    const end = new Uint8Array(22);
    const endView = viewOf(end);
    endView.setUint32(0, DIRECTORY_END, true);
    endView.setUint16(8, this.entries.length, true);
    endView.setUint16(10, this.entries.length, true);
    endView.setUint32(12, size, true);
    endView.setUint32(16, this.out.length, true);
    return { directory, end };
  }
}
