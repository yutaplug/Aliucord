// Finds things in an APK's resources.arsc and adds colors or files to it. The format is
// in AOSP's ResourceTypes.h. Discord's is 33 MB, so it's never copied: changes
// are written into it, and what's new is kept apart until pieces(). Used after
// zip.js and signing.js.
"use strict";

const ARSC_FILE = 0x0002;
const ARSC_POOL = 0x0001;
const ARSC_PACKAGE = 0x0200;
const ARSC_TYPE = 0x0201;
const ARSC_SPEC = 0x0202;
const ARSC_NO_ENTRY = 0xffffffff;
const VALUE_REFERENCE = 0x01;
const VALUE_STRING = 0x03;
const VALUE_COLOR = 0x1c;
const ANY_DENSITY = 0xfffe;

class ResourceTable {
  constructor(bytes) {
    this.bytes = bytes;
    this.view = viewOf(bytes);
    this.added = [];
    this.isChanged = false;
    if (this.view.getUint16(0, true) !== ARSC_FILE) throw new Error("This isn't Android's resource table.");
    this.chunks = [];
    for (const chunk of this.children({ at: 0, ...this.chunkAt(0) })) {
      if (chunk.type === ARSC_POOL) this.values = chunk;
      if (chunk.type !== ARSC_PACKAGE) continue;
      if (this.package) throw new Error("The resource table has more than one package.");
      this.package = chunk;
      this.chunks = this.children(chunk);
    }
    if (!this.values || !this.package) throw new Error("The resource table is damaged.");
    const typesAt = this.package.at + this.int(this.package.at + 268);
    const keysAt = this.package.at + this.int(this.package.at + 276);
    this.keys = this.chunks.find((chunk) => chunk.at === keysAt);
    const types = this.chunks.find((chunk) => chunk.at === typesAt);
    if (!this.keys || !types) throw new Error("The resource table is damaged.");
    this.typeNames = readPool(bytes.subarray(types.at, types.at + types.size));
  }

  int(at) {
    return this.view.getUint32(at, true);
  }

  grow(at, count) {
    this.view.setUint32(at, this.int(at) + count, true);
  }

  chunkAt(at) {
    return { type: this.view.getUint16(at, true), header: this.view.getUint16(at + 2, true), size: this.int(at + 4) };
  }

  children(parent) {
    const chunks = [];
    const end = parent.at + parent.size;
    for (let at = parent.at + parent.header; at < end;) {
      const chunk = { at, ...this.chunkAt(at) };
      if (chunk.size < 8 || at + chunk.size > end) throw new Error("The resource table is damaged.");
      chunks.push(chunk);
      at += chunk.size;
    }
    return chunks;
  }

  // The chunks with one type's values, one for each kind of screen, language and so on
  variants(typeId) {
    return this.chunks.filter(({ type, at }) => type === ARSC_TYPE && this.bytes[at + 8] === typeId).map((chunk) => {
      const { at } = chunk;
      if (this.bytes[at + 9]) throw new Error("The resource table is packed in a way this can't read.");
      const config = this.bytes.subarray(at + 24, at + 20 + this.int(at + 20));
      return {
        ...chunk,
        count: this.int(at + 12),
        entriesAt: this.int(at + 16),
        density: this.view.getUint16(at + 34, true),
        isDefault: config.every((byte) => byte === 0),
      };
    });
  }

  // The files a resource has, as { density, name }
  files(id) {
    if (id >>> 24 !== this.int(this.package.at + 8)) throw new Error("The resource isn't the app's own.");
    const number = id & 0xffff;
    const files = [];
    for (const { at, header, count, entriesAt, density } of this.variants((id >> 16) & 0xff)) {
      const offset = number < count ? this.int(at + header + 4 * number) : ARSC_NO_ENTRY;
      if (offset === ARSC_NO_ENTRY) continue;
      const value = at + entriesAt + offset + 8;
      if (this.view.getUint16(value - 6, true) & 1 || this.bytes[value + 3] !== VALUE_STRING) {
        throw new Error("The resource isn't a file.");
      }
      files.push({ density, name: this.valueText(this.int(value + 4)) });
    }
    return files;
  }

  // Takes away the files a resource has for one density, so Android uses its others
  removeFiles(id, wanted) {
    const number = id & 0xffff;
    for (const { at, header, count, density } of this.variants((id >> 16) & 0xff)) {
      if (density !== wanted || number >= count) continue;
      this.view.setUint32(at + header + 4 * number, ARSC_NO_ENTRY, true);
      this.isChanged = true;
    }
  }

  // One text of the big pool, without reading the others
  valueText(index) {
    const { at, header } = this.values;
    if (!(this.int(at + 16) & UTF8_POOL)) throw new Error("The resource table's texts can't be read.");
    let from = at + this.int(at + 20) + this.int(at + header + 4 * index);
    from += this.bytes[from] & 0x80 ? 2 : 1;
    let length = this.bytes[from++];
    if (length & 0x80) length = ((length & 0x7f) << 8) | this.bytes[from++];
    return new TextDecoder().decode(this.bytes.subarray(from, from + length));
  }

  // Gives the new color's id
  addColor(name, color) {
    return this.add("color", [name], VALUE_COLOR, () => [color])[0];
  }

  // files is a list of { name, file }. Gives their ids.
  addRawFiles(files) {
    const paths = () => this.addTexts(this.values, [{ at: 0 }], files.map(({ file }) => file));
    return this.add("raw", files.map(({ name }) => name), VALUE_STRING, paths);
  }

  // Everything new has to be of one type and come at once: the places of what's
  // there are only right until the first change. makeValues runs after the checks.
  add(typeName, names, valueType, makeValues) {
    if (this.added.length) throw new Error("The resource table was changed already.");
    const typeId = this.typeNames.indexOf(typeName) + 1;
    const spec = this.chunks.find(({ type, at }) => type === ARSC_SPEC && this.bytes[at + 8] === typeId);
    const variants = this.variants(typeId);
    if (!spec || !variants.some((variant) => variant.isDefault)) {
      throw new Error(`The resource table has nothing of the type ${typeName}.`);
    }
    const first = this.int(spec.at + 12);
    if (variants.some(({ count }) => count !== first)) throw new Error("The resource table is damaged.");
    const values = makeValues();
    const keys = this.addTexts(this.keys, [this.package, { at: 0 }], names);
    const inPackage = [this.package, { at: 0 }];

    // Each variant has a place for every resource, also for those it doesn't have
    this.insert([spec, ...inPackage], spec.at + spec.size, new Uint8Array(4 * names.length));
    this.grow(spec.at + 12, names.length);
    for (const variant of variants) {
      const { at, header, size, entriesAt, isDefault } = variant;
      const offsets = names.map((_, i) => uint32(isDefault ? size - entriesAt + 16 * i : ARSC_NO_ENTRY));
      this.insert([variant, ...inPackage], at + header + 4 * first, joined(...offsets));
      this.grow(at + 12, names.length);
      this.grow(at + 16, 4 * names.length);
      if (!isDefault) continue;
      const entries = names.map((_, i) =>
        joined([8, 0, 0, 0], uint32(keys[i]), [8, 0, 0, valueType], uint32(values[i])));
      this.insert([variant, ...inPackage], at + size, joined(...entries));
    }
    const base = (this.int(this.package.at + 8) << 24) | (typeId << 16);
    return names.map((_, i) => (base | (first + i)) >>> 0);
  }

  // Adds texts to the end of a pool that's inside parents, and gives their numbers
  addTexts(pool, parents, texts) {
    const { at, header, size } = pool;
    const count = this.int(at + 8);
    // Texts with formatting have it described after all the texts
    const hasStyles = this.int(at + 12) > 0;
    const end = hasStyles ? this.int(at + 24) : size;
    const isUtf8 = this.int(at + 16) & UTF8_POOL;
    const offsets = [];
    const data = [];
    for (const text of texts) {
      if (!/^[\w./]{1,99}$/.test(text)) throw new Error("The resource table can't take that name.");
      const letters = [...new TextEncoder().encode(text)];
      offsets.push(uint32(end - this.int(at + 20) + data.length));
      if (isUtf8) data.push(letters.length, letters.length, ...letters, 0);
      else data.push(letters.length, 0, ...letters.flatMap((letter) => [letter, 0]), 0, 0);
    }
    while (data.length % 4) data.push(0);
    this.insert([pool, ...parents], at + header + 4 * count, joined(...offsets));
    this.insert([pool, ...parents], at + end, data);
    this.grow(at + 8, texts.length);
    this.grow(at + 20, 4 * texts.length);
    if (hasStyles) this.grow(at + 24, 4 * texts.length + data.length);
    return texts.map((_, i) => count + i);
  }

  // chunks are all those that get longer by it
  insert(chunks, at, bytes) {
    this.isChanged = true;
    this.added.push({ at, bytes: Uint8Array.from(bytes) });
    for (const { at: start } of chunks) this.grow(start + 4, bytes.length);
  }

  // The whole table, in parts that go after each other
  pieces() {
    const pieces = [];
    let from = 0;
    for (const { at, bytes } of this.added.slice().sort((a, b) => a.at - b.at)) {
      pieces.push(this.bytes.subarray(from, at), bytes);
      from = at;
    }
    return [...pieces, this.bytes.subarray(from)];
  }
}
