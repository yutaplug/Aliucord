// Saves the signing key the way Aliucord's Manager does: a BKS keystore, Android's
// own kind, in the APK as aliucord.keystore. An update has to be signed with the
// same key, so without it the app could only be replaced by uninstalling it.
//
// The Manager uses the same password for everyone, so this doesn't keep the key
// secret: whoever has the APK has the key. Used after signing.js and des.js.
"use strict";

const KEYSTORE_PASSWORD = "password";
const KEYSTORE_ROUNDS = 1024;
// What a key made from the password is for, in PKCS #12
const FOR_ENCRYPTING = 1;
const FOR_IV = 2;
const FOR_CHECKSUM = 3;

async function sha1(bytes) {
  return new Uint8Array(await crypto.subtle.digest("SHA-1", bytes));
}

// Big-endian, as Java writes its numbers
function javaInt(value) {
  return uint32(value).reverse();
}

function javaLong(value) {
  return uint64(value).reverse();
}

function javaText(text) {
  const bytes = new TextEncoder().encode(text);
  return joined([bytes.length >>> 8, bytes.length], bytes);
}

function javaBytes(bytes) {
  return joined(javaInt(bytes.length), bytes);
}

// PKCS #12's way to make a key from a password (RFC 7292, appendix B)
async function keyFromPassword(password, salt, rounds, purpose, length) {
  const filled = (bytes) => {
    const all = new Uint8Array(Math.ceil(bytes.length / 64) * 64);
    return all.map((_, i) => bytes[i % bytes.length]);
  };
  // UTF-16, big-endian, with a zero at the end
  const wide = new Uint8Array(password.length * 2 + 2);
  for (let i = 0; i < password.length; i++) viewOf(wide).setUint16(i * 2, password.charCodeAt(i));
  const input = joined(filled(salt), filled(wide));
  const parts = [];
  for (let made = 0; made < length; made += 20) {
    let part = joined(new Uint8Array(64).fill(purpose), input);
    for (let i = 0; i < rounds; i++) part = await sha1(part);
    parts.push(part);
    // For the next part: each 64 bytes, as one big number, plus this part and 1
    for (let block = 0; block < input.length; block += 64) {
      let carry = 1;
      for (let i = 63; i >= 0; i--) {
        carry += input[block + i] + part[i % 20];
        input[block + i] = carry;
        carry >>= 8;
      }
    }
  }
  return joined(...parts).subarray(0, length);
}

async function sealedKey(privateKey) {
  const salt = crypto.getRandomValues(new Uint8Array(20));
  const make = (purpose, length) => keyFromPassword(KEYSTORE_PASSWORD, salt, KEYSTORE_ROUNDS, purpose, length);
  // 0 is a private key
  const content = joined([0], javaText("PKCS#8"), javaText("RSA"), javaBytes(privateKey));
  const encrypted = encryptTripleDes(content, await make(FOR_ENCRYPTING, 24), await make(FOR_IV, 8));
  return joined(javaBytes(salt), javaInt(KEYSTORE_ROUNDS), encrypted);
}

// Reads what Java wrote, one thing after the other
class JavaReader {
  constructor(bytes) {
    this.bytes = bytes;
    this.at = 0;
  }

  take(length) {
    if (length > this.bytes.length - this.at) throw new Error("The key file is damaged.");
    this.at += length;
    return this.bytes.slice(this.at - length, this.at);
  }

  byte() {
    return this.take(1)[0];
  }

  int() {
    return viewOf(this.take(4)).getUint32(0);
  }

  text() {
    return new TextDecoder().decode(this.take(viewOf(this.take(2)).getUint16(0)));
  }

  sizedBytes() {
    return this.take(this.int());
  }
}

function keystoreMacKey(salt, rounds) {
  return keyFromPassword(KEYSTORE_PASSWORD, salt, rounds, FOR_CHECKSUM, 20).then((bytes) =>
    crypto.subtle.importKey("raw", bytes, { name: "HMAC", hash: "SHA-1" }, false, ["sign", "verify"]));
}

function checkedRounds(rounds) {
  // Java writes 1024 to 2047. A made-up number could keep this busy for hours.
  if (rounds < 1 || rounds > 100000) throw new Error("The key file is damaged.");
  return rounds;
}

// The key of an Aliucord made by the Manager or by this page
async function readKeystore(bytes) {
  const from = new JavaReader(bytes);
  if (from.int() !== 2) throw new Error("This isn't an Aliucord key.");
  const salt = from.sizedBytes();
  const macKey = await keystoreMacKey(salt, checkedRounds(from.int()));
  const content = bytes.slice(from.at, -20);
  if (!(await crypto.subtle.verify("HMAC", macKey, bytes.slice(-20), content))) {
    throw new Error("The key file is damaged, or has another password.");
  }

  for (let type = from.byte(); type !== 0; type = from.byte()) {
    from.text();
    from.take(8);
    const certificates = Array.from({ length: from.int() }, () => {
      from.text();
      return from.sizedBytes();
    });
    if (type !== 4 || certificates.length !== 1) throw new Error("This isn't an Aliucord key.");
    const sealed = new JavaReader(from.sizedBytes());
    const keySalt = sealed.sizedBytes();
    const rounds = checkedRounds(sealed.int());
    const make = (purpose, length) => keyFromPassword(KEYSTORE_PASSWORD, keySalt, rounds, purpose, length);
    const encrypted = sealed.take(sealed.bytes.length - sealed.at);
    const inside = new JavaReader(decryptTripleDes(encrypted, await make(FOR_ENCRYPTING, 24), await make(FOR_IV, 8)));
    if (inside.byte() !== 0 || inside.text() !== "PKCS#8" || inside.text() !== "RSA") {
      throw new Error("This isn't an Aliucord key.");
    }
    const key = await SigningKey.load(inside.sizedBytes(), certificates[0]);
    // Kept as it is, so that the next update finds the same file
    key.keystore = bytes;
    return key;
  }
  throw new Error("The key file has no key in it.");
}

async function writeKeystore(signingKey) {
  const privateKey = new Uint8Array(await crypto.subtle.exportKey("pkcs8", signingKey.privateKey));
  const content = joined(
    // An entry of type 4, an encrypted key, with one certificate
    [4], javaText("alias"), javaLong(Date.now()),
    javaInt(1), javaText("X.509"), javaBytes(signingKey.certificate),
    javaBytes(await sealedKey(privateKey)),
    // No more entries
    [0],
  );
  const salt = crypto.getRandomValues(new Uint8Array(20));
  const macKey = await keystoreMacKey(salt, KEYSTORE_ROUNDS);
  const mac = new Uint8Array(await crypto.subtle.sign("HMAC", macKey, content));
  return joined(javaInt(2), javaBytes(salt), javaInt(KEYSTORE_ROUNDS), content, mac);
}
