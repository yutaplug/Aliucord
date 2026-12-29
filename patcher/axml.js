// Reads Android's binary XML into plain objects and writes it again. The format
// is in AOSP's ResourceTypes.h. Used after zip.js, for viewOf.
//
// A document is a list of nodes in file order:
//   { kind: "start", line, ns, name, attributes }   { kind: "end", line, ns, name }
//   { kind: "openNs" / "closeNs", line, prefix, uri }   { kind: "text", line, text }
// An attribute is { ns, name, id, raw, type, value }. id is its resource id, or 0.
// value is a number, or the text itself for AXML_STRING.
"use strict";

const ANDROID_NS = "http://schemas.android.com/apk/res/android";
const AXML_STRING = 0x03;
const AXML_INT = 0x10;
const AXML_BOOLEAN = 0x12;

const AXML_FILE = 0x0003;
const AXML_POOL = 0x0001;
const AXML_IDS = 0x0180;
const AXML_NODES = { openNs: 0x0100, closeNs: 0x0101, start: 0x0102, end: 0x0103, text: 0x0104 };
const NO_STRING = 0xffffffff;
const UTF8_POOL = 0x100;

function readAxml(bytes) {
  const view = viewOf(bytes);
  if (view.getUint16(0, true) !== AXML_FILE) throw new Error("This isn't Android's binary XML.");
  const kinds = new Map(Object.entries(AXML_NODES).map(([kind, type]) => [type, kind]));
  const nodes = [];
  let strings = [];
  let ids = [];
  const text = (index) => {
    if (index === NO_STRING) return null;
    if (index >= strings.length) throw new Error("The binary XML is damaged.");
    return strings[index];
  };

  const end = view.getUint32(4, true);
  for (let at = view.getUint16(2, true); at < end; ) {
    const type = view.getUint16(at, true);
    const headerSize = view.getUint16(at + 2, true);
    const size = view.getUint32(at + 4, true);
    if (size < 8 || at + size > bytes.length) throw new Error("The binary XML is damaged.");
    if (type === AXML_POOL) {
      strings = readPool(bytes.subarray(at, at + size));
    } else if (type === AXML_IDS) {
      ids = [];
      for (let i = at + headerSize; i < at + size; i += 4) ids.push(view.getUint32(i, true));
    } else if (kinds.has(type)) {
      const node = { kind: kinds.get(type), line: view.getUint32(at + 8, true) };
      const body = at + headerSize;
      const first = text(view.getUint32(body, true));
      if (node.kind === "text") {
        node.text = first;
      } else {
        const second = text(view.getUint32(body + 4, true));
        if (node.kind === "openNs" || node.kind === "closeNs") Object.assign(node, { prefix: first, uri: second });
        else Object.assign(node, { ns: first, name: second });
      }
      if (node.kind === "start") node.attributes = readAttributes(view, body, text, ids);
      nodes.push(node);
    } else {
      throw new Error("The binary XML has a part this doesn't know.");
    }
    at += size;
  }
  return nodes;
}

function readAttributes(view, body, text, ids) {
  const attributes = [];
  const start = body + view.getUint16(body + 8, true);
  const size = view.getUint16(body + 10, true);
  const count = view.getUint16(body + 12, true);
  for (let i = 0; i < count; i++) {
    const at = start + i * size;
    const nameIndex = view.getUint32(at + 4, true);
    const type = view.getUint8(at + 15);
    const data = view.getUint32(at + 16, true);
    attributes.push({
      ns: text(view.getUint32(at, true)),
      name: text(nameIndex),
      id: ids[nameIndex] || 0,
      raw: text(view.getUint32(at + 8, true)),
      type,
      value: type === AXML_STRING ? text(data) : data,
    });
  }
  return attributes;
}

function readPool(bytes) {
  const view = viewOf(bytes);
  const headerSize = view.getUint16(2, true);
  const count = view.getUint32(8, true);
  // Only text with formatting in it has these, and XML files don't
  if (view.getUint32(12, true) > 0) throw new Error("The binary XML has styled text.");
  const utf8 = (view.getUint32(16, true) & UTF8_POOL) !== 0;
  const dataAt = view.getUint32(20, true);
  const decoder = new TextDecoder(utf8 ? "utf-8" : "utf-16le", { ignoreBOM: true });
  const strings = [];
  for (let i = 0; i < count; i++) {
    let at = dataAt + view.getUint32(headerSize + i * 4, true);
    let length;
    if (utf8) {
      // Two lengths, in characters and in bytes, each one or two bytes long
      at += view.getUint8(at) & 0x80 ? 2 : 1;
      length = view.getUint8(at++);
      if (length & 0x80) length = ((length & 0x7f) << 8) | view.getUint8(at++);
    } else {
      length = view.getUint16(at, true);
      at += 2;
      if (length & 0x8000) {
        length = (length & 0x7fff) * 0x10000 + view.getUint16(at, true);
        at += 2;
      }
      length *= 2;
    }
    strings.push(decoder.decode(bytes.subarray(at, at + length)));
  }
  return strings;
}

// The texts of a document while it's written. Names of attributes with a
// resource id come first: Android finds the id by the name's place in the pool.
class AxmlStrings {
  constructor(nodes) {
    this.list = [];
    this.ids = [];
    this.idIndex = new Map();
    this.index = new Map();
    for (const { attributes = [] } of nodes) {
      for (const { id, name } of attributes) if (id) this.idIndex.set(`${id} ${name}`, id);
    }
    const named = [...this.idIndex].sort((a, b) => a[1] - b[1]);
    named.forEach(([key, id], index) => {
      this.idIndex.set(key, index);
      this.ids.push(id);
      this.list.push(key.slice(key.indexOf(" ") + 1));
    });
  }

  of(text) {
    if (text === null) return NO_STRING;
    if (!this.index.has(text)) this.index.set(text, this.list.push(text) - 1);
    return this.index.get(text);
  }

  ofName({ id, name }) {
    return id ? this.idIndex.get(`${id} ${name}`) : this.of(name);
  }
}

function axmlChunk(type, header, ...body) {
  const content = joined(...body);
  const start = new Uint8Array(8);
  const view = viewOf(start);
  view.setUint16(0, type, true);
  view.setUint16(2, 8 + header.length, true);
  view.setUint32(4, 8 + header.length + content.length, true);
  return joined(start, header, content);
}

function writeAxml(nodes) {
  const strings = new AxmlStrings(nodes);
  // The nodes first, since that's what fills the string pool
  const chunks = nodes.map((node) => {
    const header = joined(uint32(node.line), uint32(NO_STRING));
    const type = AXML_NODES[node.kind];
    if (node.kind === "text") {
      return axmlChunk(type, header, uint32(strings.of(node.text)), uint32(8), uint32(0));
    }
    if (node.kind === "openNs" || node.kind === "closeNs") {
      return axmlChunk(type, header, uint32(strings.of(node.prefix)), uint32(strings.of(node.uri)));
    }
    const names = joined(uint32(strings.of(node.ns)), uint32(strings.of(node.name)));
    if (node.kind === "end") return axmlChunk(type, header, names);
    return axmlChunk(type, header, names, writeAttributes(node.attributes, strings));
  });
  const ids = axmlChunk(AXML_IDS, [], ...strings.ids.map(uint32));
  return axmlChunk(AXML_FILE, [], writePool(strings.list), ids, ...chunks);
}

function writeAttributes(attributes, strings) {
  // Android looks attributes up in the order of their ids, those without one last
  const order = (attribute) => attribute.id || Infinity;
  const sorted = attributes.slice().sort((a, b) => (order(a) === order(b) ? 0 : order(a) - order(b)));
  // Where the id, class and style attributes are, counted from 1
  const place = (name) => sorted.findIndex((attribute) => !attribute.ns && attribute.name === name) + 1;
  const info = new Uint8Array(12);
  const view = viewOf(info);
  [20, 20, sorted.length, place("id"), place("class"), place("style")].forEach((value, i) => {
    view.setUint16(i * 2, value, true);
  });
  return joined(info, ...sorted.map((attribute) => {
    const { ns, raw, type, value } = attribute;
    return joined(
      uint32(strings.of(ns)),
      uint32(strings.ofName(attribute)),
      uint32(strings.of(type === AXML_STRING ? value : raw)),
      [8, 0, 0, type],
      uint32(type === AXML_STRING ? strings.of(value) : value),
    );
  }));
}

function writePool(strings) {
  const offsets = [];
  const parts = [];
  let length = 0;
  for (const text of strings) {
    if (text.length > 0x7fff) throw new Error("A text in the binary XML is too long.");
    const bytes = new Uint8Array(text.length * 2 + 4);
    const view = viewOf(bytes);
    view.setUint16(0, text.length, true);
    for (let i = 0; i < text.length; i++) view.setUint16(2 + i * 2, text.charCodeAt(i), true);
    offsets.push(uint32(length));
    parts.push(bytes);
    length += bytes.length;
  }
  if (length % 4) parts.push(new Uint8Array(4 - (length % 4)));
  const header = joined(uint32(strings.length), uint32(0), uint32(0), uint32(28 + strings.length * 4), uint32(0));
  return axmlChunk(AXML_POOL, header, ...offsets, ...parts);
}
