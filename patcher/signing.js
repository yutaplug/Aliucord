// Signs an APK with APK Signature Scheme v2 and v3 (source.android.com has both
// formats). Without v1, so for Android 7 and newer. Needs https or localhost,
// as browsers only have crypto.subtle there.
"use strict";

const CHUNK = 1024 * 1024;
const V2_BLOCK = 0x7109871a;
const V3_BLOCK = 0xf05368c0;
const RSA_PKCS1_SHA256 = 0x0103;
// Tells Android 9+ that there was a v3 signature too, if someone removes it
const STRIPPING_PROTECTION = 0xbeeff00d;
const V3_FROM_SDK = 28;
const EVERY_SDK = 0x7fffffff;
const KEY_TYPE = { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" };

function joined(...parts) {
  const all = new Uint8Array(parts.reduce((sum, part) => sum + part.length, 0));
  let at = 0;
  for (const part of parts) {
    all.set(part, at);
    at += part.length;
  }
  return all;
}

function uint32(value) {
  return new Uint8Array([value, value >>> 8, value >>> 16, value >>> 24]);
}

function uint64(value) {
  return joined(uint32(value % 0x100000000), uint32(Math.floor(value / 0x100000000)));
}

// The parts together, with their length in front
function sized(...parts) {
  const all = joined(...parts);
  return joined(uint32(all.length), all);
}

async function sha256(bytes) {
  return new Uint8Array(await crypto.subtle.digest("SHA-256", bytes));
}

// Certificates are DER: a type, a length, then the content.
const Der = {
  tag(type, ...parts) {
    const content = joined(...parts);
    let length = [content.length];
    if (content.length > 127) {
      length = [];
      for (let rest = content.length; rest > 0; rest >>>= 8) length.unshift(rest & 0xff);
      length.unshift(0x80 | length.length);
    }
    return joined([type, ...length], content);
  },
  sequence: (...parts) => Der.tag(0x30, ...parts),
  // Big-endian and positive, with no zeros in front that aren't needed
  integer(bytes) {
    let from = 0;
    while (from < bytes.length - 1 && bytes[from] === 0) from++;
    const short = bytes.subarray(from);
    return Der.tag(0x02, short[0] > 127 ? [0] : [], short);
  },
  bits: (bytes) => Der.tag(0x03, [0], bytes),
  time(date) {
    const digits = date.toISOString().replace(/\.\d+|[-:T]/g, "");
    const ascii = (text) => new TextEncoder().encode(text);
    return date.getUTCFullYear() < 2050 ? Der.tag(0x17, ascii(digits.slice(2))) : Der.tag(0x18, ascii(digits));
  },
  // CN=<name>
  name(name) {
    const commonName = Der.tag(0x06, [0x55, 0x04, 0x03]);
    return Der.sequence(Der.tag(0x31, Der.sequence(commonName, Der.tag(0x0c, new TextEncoder().encode(name)))));
  },
};

// 1.2.840.113549.1.1.11, sha256WithRSAEncryption
const SHA256_WITH_RSA = Der.sequence(
  Der.tag(0x06, [0x2a, 0x86, 0x48, 0x86, 0xf7, 0x0d, 0x01, 0x01, 0x0b]),
  Der.tag(0x05),
);

// What an APK is signed with: the private key, the public one and a certificate
// for it. Android only updates an app when these are the same.
class SigningKey {
  static async generate(name) {
    const pair = await crypto.subtle.generateKey(
      { ...KEY_TYPE, modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]) },
      true,
      ["sign", "verify"],
    );
    const key = new SigningKey();
    key.privateKey = pair.privateKey;
    key.publicKey = new Uint8Array(await crypto.subtle.exportKey("spki", pair.publicKey));
    key.certificate = await key.makeCertificate(name);
    return key;
  }

  // A key that was made before, in PKCS #8, and its certificate
  static async load(privateKey, certificate) {
    const key = new SigningKey();
    key.privateKey = await crypto.subtle.importKey("pkcs8", privateKey, KEY_TYPE, true, ["sign"]);
    key.certificate = certificate;
    const { kty, n, e } = await crypto.subtle.exportKey("jwk", key.privateKey);
    const publicKey = await crypto.subtle.importKey("jwk", { kty, n, e }, KEY_TYPE, true, ["verify"]);
    key.publicKey = new Uint8Array(await crypto.subtle.exportKey("spki", publicKey));
    // The certificate has the public key in it as it is
    const fits = certificate.some((_, at) => key.publicKey.every((byte, i) => certificate[at + i] === byte));
    if (!fits) throw new Error("The key and its certificate don't belong together.");
    return key;
  }

  async sign(bytes) {
    return new Uint8Array(await crypto.subtle.sign(KEY_TYPE.name, this.privateKey, bytes));
  }

  async makeCertificate(name) {
    const serial = crypto.getRandomValues(new Uint8Array(16));
    // From yesterday, for phones whose clock is behind
    const from = new Date(Date.now() - 86400000);
    const until = new Date(from);
    until.setUTCFullYear(from.getUTCFullYear() + 100);
    const content = Der.sequence(
      Der.tag(0xa0, Der.integer(new Uint8Array([2]))),
      Der.integer(serial),
      SHA256_WITH_RSA,
      Der.name(name),
      Der.sequence(Der.time(from), Der.time(until)),
      Der.name(name),
      this.publicKey,
    );
    return Der.sequence(content, SHA256_WITH_RSA, Der.bits(await this.sign(content)));
  }
}

// Hashes data in the signature's 1 MB chunks. A new section starts a new chunk.
class ChunkDigests {
  constructor() {
    // 0xa5 and the length go in front of each chunk
    this.buffer = new Uint8Array(5 + CHUNK);
    this.buffer[0] = 0xa5;
    this.used = 0;
    this.digests = [];
  }

  // onChunk gets each full chunk too, so a file can be written in the same pieces
  async add(bytes, onChunk) {
    for (let at = 0; at < bytes.length; ) {
      const count = Math.min(CHUNK - this.used, bytes.length - at);
      this.buffer.set(bytes.subarray(at, at + count), 5 + this.used);
      this.used += count;
      at += count;
      if (this.used === CHUNK) await this.endChunk(onChunk);
    }
  }

  async endChunk(onChunk) {
    if (this.used === 0) return;
    this.buffer.set(uint32(this.used), 1);
    this.digests.push(await sha256(this.buffer.subarray(0, 5 + this.used)));
    if (onChunk) await onChunk(this.buffer.subarray(5, 5 + this.used));
    this.used = 0;
  }

  total() {
    return sha256(joined([0x5a], uint32(this.digests.length), ...this.digests));
  }
}

// Give this to a ZipWriter to write the APK to a file of storage.js, then call sign.
class ApkFile {
  constructor(file) {
    this.file = file;
    this.length = 0;
    this.chunks = new ChunkDigests();
    this.write = (chunk) => file.append(chunk);
  }

  async append(bytes) {
    await this.chunks.add(bytes, this.write);
    this.length += bytes.length;
  }

  // The signature goes between the zip's files and its directory
  async sign(zipWriter, key) {
    const { directory, end } = zipWriter.finish();
    await this.chunks.endChunk(this.write);
    await this.chunks.add(directory);
    await this.chunks.endChunk();
    // Signed as if the directory were where the signature starts
    await this.chunks.add(end);
    await this.chunks.endChunk();
    const block = await signatureBlock(await this.chunks.total(), key);
    viewOf(end).setUint32(16, this.length + block.length, true);
    await this.file.append(block);
    await this.file.append(directory);
    await this.file.append(end);
  }
}

async function signatureBlock(digest, key) {
  const digests = sized(sized(uint32(RSA_PKCS1_SHA256), sized(digest)));
  const certificates = sized(sized(key.certificate));
  const signatures = async (data) => sized(sized(uint32(RSA_PKCS1_SHA256), sized(await key.sign(data))));

  const v2Data = joined(digests, certificates, sized(sized(uint32(STRIPPING_PROTECTION), uint32(3))));
  const v2 = sized(sized(sized(v2Data), await signatures(v2Data), sized(key.publicKey)));

  const versions = joined(uint32(V3_FROM_SDK), uint32(EVERY_SDK));
  const v3Data = joined(digests, certificates, versions, sized());
  const v3 = sized(sized(sized(v3Data), versions, await signatures(v3Data), sized(key.publicKey)));

  const pair = (id, value) => joined(uint64(4 + value.length), uint32(id), value);
  const pairs = joined(pair(V2_BLOCK, v2), pair(V3_BLOCK, v3));
  const size = uint64(pairs.length + 24);
  return joined(size, pairs, size, new TextEncoder().encode("APK Sig Block 42"));
}
