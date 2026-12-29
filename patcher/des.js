// Triple DES in CBC mode (FIPS 46-3), which Android's keystore files use and
// browsers don't have. Works on lists of single bits: slow, but it's only for
// one small key. Not for protecting anything new.
"use strict";

const DES_START = [58, 60, 62, 64, 57, 59, 61, 63].flatMap((bit) => [0, 8, 16, 24, 32, 40, 48, 56].map((n) => bit - n));
const DES_END = DES_START.map((_, bit) => DES_START.indexOf(bit + 1) + 1);
const DES_MIX = [
  16, 7, 20, 21, 29, 12, 28, 17, 1, 15, 23, 26, 5, 18, 31, 10,
  2, 8, 24, 14, 32, 27, 3, 9, 19, 13, 30, 6, 22, 11, 4, 25,
];
const DES_KEY_START = [
  57, 49, 41, 33, 25, 17, 9, 1, 58, 50, 42, 34, 26, 18, 10, 2, 59, 51, 43, 35, 27, 19, 11, 3, 60, 52, 44, 36,
  63, 55, 47, 39, 31, 23, 15, 7, 62, 54, 46, 38, 30, 22, 14, 6, 61, 53, 45, 37, 29, 21, 13, 5, 28, 20, 12, 4,
];
const DES_KEY_PICK = [
  14, 17, 11, 24, 1, 5, 3, 28, 15, 6, 21, 10, 23, 19, 12, 4, 26, 8, 16, 7, 27, 20, 13, 2,
  41, 52, 31, 37, 47, 55, 30, 40, 51, 45, 33, 48, 44, 49, 39, 56, 34, 53, 46, 42, 50, 36, 29, 32,
];
const DES_KEY_SHIFTS = [1, 1, 2, 2, 2, 2, 2, 2, 1, 2, 2, 2, 2, 2, 2, 1];
// One string per S-box, its four rows after each other, a hex digit per value
const DES_BOXES = [
  "e4d12fb83a6c5907" + "0f74e2d1a6cb9538" + "41e8d62bfc973a50" + "fc8249175b3ea06d",
  "f18e6b34972dc05a" + "3d47f28ec01a69b5" + "0e7ba4d158c6932f" + "d8a13f42b67c05e9",
  "a09e63f51dc7b428" + "d709346a285ecbf1" + "d6498f30b12c5ae7" + "1ad069874fe3b52c",
  "7de3069a1285bc4f" + "d8b56f03472c1ae9" + "a690cb7df13e5284" + "3f06a1d8945bc72e",
  "2c417ab6853fd0e9" + "eb2c47d150fa3986" + "421bad78f9c5630e" + "b8c71e2d6f09a453",
  "c1af92680d34e75b" + "af427c9561de0b38" + "9ef528c3704a1db6" + "432c95fabe17608d",
  "4b2ef08d3c975a61" + "d0b7491ae35c2f86" + "14bdc37eaf680592" + "6bd814a7950fe23c",
  "d2846fb1a93e50c7" + "1fd8a374c56b0e92" + "7b419ce206adf358" + "21e74a8dfc90356b",
].map((box) => Array.from(box, (digit) => parseInt(digit, 16)));

function toBits(bytes) {
  return Array.from(bytes).flatMap((byte) => [7, 6, 5, 4, 3, 2, 1, 0].map((bit) => (byte >> bit) & 1));
}

function fromBits(bits) {
  const bytes = new Uint8Array(bits.length / 8);
  bits.forEach((bit, i) => (bytes[i >> 3] |= bit << (7 - (i & 7))));
  return bytes;
}

// The tables count bits from 1
function pick(bits, table) {
  return table.map((bit) => bits[bit - 1]);
}

function desKeys(key) {
  let bits = pick(toBits(key), DES_KEY_START);
  return DES_KEY_SHIFTS.map((shift) => {
    const left = bits.slice(0, 28);
    const right = bits.slice(28);
    bits = [...left.slice(shift), ...left.slice(0, shift), ...right.slice(shift), ...right.slice(0, shift)];
    return pick(bits, DES_KEY_PICK);
  });
}

function desRound(half, key) {
  const result = [];
  for (let box = 0; box < 8; box++) {
    // Six bits: the box's four and one of each neighbor
    const six = [];
    for (let i = 0; i < 6; i++) six.push(half[(box * 4 + i + 31) % 32] ^ key[box * 6 + i]);
    const row = six[0] * 2 + six[5];
    const value = DES_BOXES[box][row * 16 + six[1] * 8 + six[2] * 4 + six[3] * 2 + six[4]];
    result.push(value >> 3, (value >> 2) & 1, (value >> 1) & 1, value & 1);
  }
  return pick(result, DES_MIX);
}

// Decrypts when the keys are given in reverse
function desBlock(bits, keys) {
  const start = pick(bits, DES_START);
  let left = start.slice(0, 32);
  let right = start.slice(32);
  for (const key of keys) {
    const mixed = desRound(right, key);
    [left, right] = [right, left.map((bit, i) => bit ^ mixed[i])];
  }
  return pick([...right, ...left], DES_END);
}

function decryptTripleDes(bytes, key, iv) {
  if (!bytes.length || bytes.length % 8) throw new Error("The encrypted data is damaged.");
  const [first, second, third] = [0, 8, 16].map((at) => desKeys(key.subarray(at, at + 8)));
  const backwards = (keys) => keys.slice().reverse();
  const result = new Uint8Array(bytes.length);
  let last = toBits(iv);
  for (let at = 0; at < bytes.length; at += 8) {
    const block = toBits(bytes.subarray(at, at + 8));
    const plain = desBlock(desBlock(desBlock(block, backwards(third)), second), backwards(first));
    result.set(fromBits(plain.map((bit, i) => bit ^ last[i])), at);
    last = block;
  }
  const padding = result[result.length - 1];
  if (padding < 1 || padding > 8 || !result.subarray(-padding).every((byte) => byte === padding)) {
    throw new Error("The encrypted data is damaged.");
  }
  return result.slice(0, -padding);
}

// With PKCS #7 padding. The key is 24 bytes, the iv 8.
function encryptTripleDes(bytes, key, iv) {
  const [first, second, third] = [0, 8, 16].map((at) => desKeys(key.subarray(at, at + 8)));
  const padding = 8 - (bytes.length % 8);
  const padded = new Uint8Array(bytes.length + padding).fill(padding);
  padded.set(bytes);
  const result = new Uint8Array(padded.length);
  let last = toBits(iv);
  for (let at = 0; at < padded.length; at += 8) {
    const block = toBits(padded.subarray(at, at + 8)).map((bit, i) => bit ^ last[i]);
    last = desBlock(desBlock(desBlock(block, first), second.slice().reverse()), third);
    result.set(fromBits(last), at);
  }
  return result;
}
