// Reads Android's dex files (compiled code), and has the facts about the
// format that writing them needs too.
"use strict";

// Each instruction's name by its code, then what its operands look like. The
// letter after a colon says what it refers to: string, type, field or method.
const OPCODES = [];
const OPCODE_BY_NAME = new Map();
{
  const add = (code, format, names) => {
    const [layout, refers] = format.split(":");
    for (const name of names.split(" ")) {
      const opcode = { code, name, format: layout, refers, units: Number(layout[0]) };
      OPCODES[code++] = opcode;
      OPCODE_BY_NAME.set(name, opcode);
    }
  };
  const kinds = (name) => ["", "-wide", "-object", "-boolean", "-byte", "-char", "-short"].map((kind) => name + kind).join(" ");
  const moves = (code, name) => {
    add(code, "12x", name);
    add(code + 1, "22x", `${name}/from16`);
    add(code + 2, "32x", `${name}/16`);
  };
  const intMath = ["add", "sub", "mul", "div", "rem", "and", "or", "xor", "shl", "shr", "ushr"];
  const math = [
    ...intMath.map((name) => `${name}-int`),
    ...intMath.map((name) => `${name}-long`),
    ...["float", "double"].flatMap((type) => intMath.slice(0, 5).map((name) => `${name}-${type}`)),
  ];
  const invokes = ["virtual", "super", "direct", "static", "interface"].map((name) => `invoke-${name}`);

  add(0x00, "10x", "nop");
  moves(0x01, "move");
  moves(0x04, "move-wide");
  moves(0x07, "move-object");
  add(0x0a, "11x", "move-result move-result-wide move-result-object move-exception");
  add(0x0e, "10x", "return-void");
  add(0x0f, "11x", "return return-wide return-object");
  add(0x12, "11n", "const/4");
  add(0x13, "21s", "const/16");
  add(0x14, "31i", "const");
  add(0x15, "21ih", "const/high16");
  add(0x16, "21s", "const-wide/16");
  add(0x17, "31i", "const-wide/32");
  add(0x18, "51l", "const-wide");
  add(0x19, "21lh", "const-wide/high16");
  add(0x1a, "21c:string", "const-string");
  add(0x1b, "31c:string", "const-string/jumbo");
  add(0x1c, "21c:type", "const-class");
  add(0x1d, "11x", "monitor-enter monitor-exit");
  add(0x1f, "21c:type", "check-cast");
  add(0x20, "22c:type", "instance-of");
  add(0x21, "12x", "array-length");
  add(0x22, "21c:type", "new-instance");
  add(0x23, "22c:type", "new-array");
  add(0x24, "35c:type", "filled-new-array");
  add(0x25, "3rc:type", "filled-new-array/range");
  add(0x26, "31t", "fill-array-data");
  add(0x27, "11x", "throw");
  add(0x28, "10t", "goto");
  add(0x29, "20t", "goto/16");
  add(0x2a, "30t", "goto/32");
  add(0x2b, "31t", "packed-switch sparse-switch");
  add(0x2d, "23x", "cmpl-float cmpg-float cmpl-double cmpg-double cmp-long");
  add(0x32, "22t", "if-eq if-ne if-lt if-ge if-gt if-le");
  add(0x38, "21t", "if-eqz if-nez if-ltz if-gez if-gtz if-lez");
  add(0x44, "23x", `${kinds("aget")} ${kinds("aput")}`);
  add(0x52, "22c:field", `${kinds("iget")} ${kinds("iput")}`);
  add(0x60, "21c:field", `${kinds("sget")} ${kinds("sput")}`);
  add(0x6e, "35c:method", invokes.join(" "));
  add(0x74, "3rc:method", invokes.map((name) => `${name}/range`).join(" "));
  add(0x7b, "12x", "neg-int not-int neg-long not-long neg-float neg-double " +
    "int-to-long int-to-float int-to-double long-to-int long-to-float long-to-double " +
    "float-to-int float-to-long float-to-double double-to-int double-to-long double-to-float " +
    "int-to-byte int-to-char int-to-short");
  add(0x90, "23x", math.join(" "));
  add(0xb0, "12x", math.map((name) => `${name}/2addr`).join(" "));
  add(0xd0, "22s", "add-int/lit16 rsub-int " + intMath.slice(2, 8).map((name) => `${name}-int/lit16`).join(" "));
  add(0xd8, "22b", "add-int/lit8 rsub-int/lit8 " + intMath.slice(2).map((name) => `${name}-int/lit8`).join(" "));
}

// Tables that belong to a switch or an array, stored between the instructions
const PACKED_SWITCH = 0x0100;
const SPARSE_SWITCH = 0x0200;
const ARRAY_DATA = 0x0300;

// The bits of access flags in the order they're written, for classes, fields and methods
const ACCESS_FLAGS = {
  class: [[0x1, "public"], [0x2, "private"], [0x4, "protected"], [0x8, "static"], [0x10, "final"],
    [0x200, "interface"], [0x400, "abstract"], [0x1000, "synthetic"], [0x2000, "annotation"], [0x4000, "enum"]],
  field: [[0x1, "public"], [0x2, "private"], [0x4, "protected"], [0x8, "static"], [0x10, "final"],
    [0x40, "volatile"], [0x80, "transient"], [0x1000, "synthetic"], [0x4000, "enum"]],
  method: [[0x1, "public"], [0x2, "private"], [0x4, "protected"], [0x8, "static"], [0x10, "final"],
    [0x20, "synchronized"], [0x40, "bridge"], [0x80, "varargs"], [0x100, "native"], [0x400, "abstract"],
    [0x800, "strictfp"], [0x1000, "synthetic"], [0x10000, "constructor"], [0x20000, "declared-synchronized"]],
};
const STATIC = 0x8;
const FINAL = 0x10;

const VISIBILITIES = ["build", "runtime", "system"];

// The kinds of values in annotations and of fields' first values
const VALUE = {
  BYTE: 0x00, SHORT: 0x02, CHAR: 0x03, INT: 0x04, LONG: 0x06, FLOAT: 0x10, DOUBLE: 0x11,
  METHOD_TYPE: 0x15, STRING: 0x17, TYPE: 0x18, FIELD: 0x19, METHOD: 0x1a, ENUM: 0x1b,
  ARRAY: 0x1c, ANNOTATION: 0x1d, NULL: 0x1e, BOOLEAN: 0x1f,
};

const isWide = (type) => type === "J" || type === "D";

// "ILjava/lang/String;[J" as a list of types
function splitTypes(text) {
  const types = text.match(/\[*(?:[ZBSCIJFDV]|L[^;]+;)/g) || [];
  if (types.join("") !== text) throw new Error(`"${text}" isn't a list of types.`);
  return types;
}

// Reads numbers one after the other
class DexCursor {
  constructor(dex, at) {
    this.dex = dex;
    this.at = at;
  }

  byte() {
    return this.dex.bytes[this.at++];
  }

  short() {
    this.at += 2;
    return this.dex.view.getUint16(this.at - 2, true);
  }

  int() {
    this.at += 4;
    return this.dex.view.getUint32(this.at - 4, true);
  }

  unsigned() {
    let value = 0;
    for (let shift = 0; ; shift += 7) {
      const byte = this.byte();
      value |= (byte & 0x7f) << shift;
      if (byte < 0x80) return value >>> 0;
    }
  }

  signed() {
    let value = 0;
    for (let shift = 0; ;) {
      const byte = this.byte();
      value |= (byte & 0x7f) << shift;
      shift += 7;
      if (byte < 0x80) return shift < 32 ? (value << (32 - shift)) >> (32 - shift) : value;
    }
  }

  // An index stored as one more than it is, so that 0 can mean none
  optional() {
    return this.unsigned() - 1;
  }

  value() {
    const { dex } = this;
    const header = this.byte();
    const type = header & 0x1f;
    const extra = header >> 5;
    if (type === VALUE.NULL) return { type, value: null };
    if (type === VALUE.BOOLEAN) return { type, value: extra === 1 };
    if (type === VALUE.ARRAY) {
      return { type, value: Array.from({ length: this.unsigned() }, () => this.value()) };
    }
    if (type === VALUE.ANNOTATION) return { type, value: this.annotation() };

    let bits = 0n;
    for (let i = 0; i <= extra; i++) bits |= BigInt(this.byte()) << BigInt(8 * i);
    const size = 8 * (extra + 1);
    switch (type) {
      case VALUE.BYTE:
      case VALUE.SHORT:
      case VALUE.INT:
      case VALUE.LONG:
        return { type, value: BigInt.asIntN(size, bits) };
      case VALUE.CHAR:
        return { type, value: bits };
      // Decimal numbers leave out the zeros at their end, not at their start
      case VALUE.FLOAT:
        return { type, value: floatFromBits(Number(bits << BigInt(32 - size))) };
      case VALUE.DOUBLE:
        return { type, value: doubleFromBits(bits << BigInt(64 - size)) };
    }
    const index = Number(bits);
    switch (type) {
      case VALUE.METHOD_TYPE:
        return { type, value: dex.proto(index) };
      case VALUE.STRING:
        return { type, value: dex.string(index) };
      case VALUE.TYPE:
        return { type, value: dex.type(index) };
      case VALUE.FIELD:
      case VALUE.ENUM:
        return { type, value: dex.field(index).text };
      case VALUE.METHOD:
        return { type, value: dex.method(index).text };
    }
    throw new Error(`Unknown kind of value: ${type}`);
  }

  annotation() {
    const type = this.dex.type(this.unsigned());
    const elements = Array.from({ length: this.unsigned() }, () => ({
      name: this.dex.string(this.unsigned()),
      value: this.value(),
    }));
    return { type, elements };
  }
}

const numberBits = new DataView(new ArrayBuffer(8));

function floatFromBits(bits) {
  numberBits.setUint32(0, bits);
  return numberBits.getFloat32(0);
}

function doubleFromBits(bits) {
  numberBits.setBigUint64(0, BigInt.asUintN(64, bits));
  return numberBits.getFloat64(0);
}

class DexFile {
  constructor(bytes) {
    this.bytes = bytes;
    this.view = new DataView(bytes.buffer, bytes.byteOffset, bytes.length);
    const table = (at) => ({ size: this.view.getUint32(at, true), at: this.view.getUint32(at + 4, true) });
    this.stringIds = table(56);
    this.typeIds = table(64);
    this.protoIds = table(72);
    this.fieldIds = table(80);
    this.methodIds = table(88);
    this.classDefs = table(96);
    this.strings = [];
  }

  cursor(at) {
    return new DexCursor(this, at);
  }

  int(at) {
    return this.view.getUint32(at, true);
  }

  short(at) {
    return this.view.getUint16(at, true);
  }

  string(index) {
    if (this.strings[index] !== undefined) return this.strings[index];
    const from = this.cursor(this.int(this.stringIds.at + 4 * index));
    const units = new Uint16Array(from.unsigned());
    for (let i = 0; i < units.length; i++) {
      const first = from.byte();
      if (first < 0x80) units[i] = first;
      else if (first < 0xe0) units[i] = ((first & 0x1f) << 6) | (from.byte() & 0x3f);
      else units[i] = ((first & 0x0f) << 12) | ((from.byte() & 0x3f) << 6) | (from.byte() & 0x3f);
    }
    let text = "";
    for (let i = 0; i < units.length; i += 4096) text += String.fromCharCode(...units.subarray(i, i + 4096));
    return (this.strings[index] = text);
  }

  type(index) {
    return this.string(this.int(this.typeIds.at + 4 * index));
  }

  typeList(at) {
    if (!at) return [];
    return Array.from({ length: this.int(at) }, (_, i) => this.type(this.short(at + 4 + 2 * i)));
  }

  proto(index) {
    const at = this.protoIds.at + 12 * index;
    return `(${this.typeList(this.int(at + 8)).join("")})${this.type(this.int(at + 4))}`;
  }

  field(index) {
    const at = this.fieldIds.at + 8 * index;
    const owner = this.type(this.short(at));
    const name = this.string(this.int(at + 4));
    const type = this.type(this.short(at + 2));
    return { owner, name, type, text: `${owner}->${name}:${type}` };
  }

  method(index) {
    const at = this.methodIds.at + 8 * index;
    const owner = this.type(this.short(at));
    const name = this.string(this.int(at + 4));
    const proto = this.proto(this.short(at + 2));
    return { owner, name, proto, text: `${owner}->${name}${proto}` };
  }

  // Where each of these classes is in the file's list; the ones it doesn't have are left out
  findClasses(types) {
    const wanted = new Set(types);
    const found = new Map();
    for (let index = 0; index < this.classDefs.size && found.size < wanted.size; index++) {
      const type = this.classType(index);
      if (wanted.has(type)) found.set(type, index);
    }
    return found;
  }

  classType(index) {
    return this.type(this.int(this.classDefs.at + 32 * index));
  }

  readClass(index) {
    const at = this.classDefs.at + 32 * index;
    const superType = this.int(at + 8);
    const source = this.int(at + 16);
    const annotationsAt = this.int(at + 20);
    const dataAt = this.int(at + 24);
    const valuesAt = this.int(at + 28);
    const notes = this.readAnnotations(annotationsAt);

    const values = [];
    if (valuesAt) {
      const from = this.cursor(valuesAt);
      for (let left = from.unsigned(); left > 0; left--) values.push(from.value());
    }
    const members = { staticFields: [], instanceFields: [], directMethods: [], virtualMethods: [] };
    if (dataAt) {
      const from = this.cursor(dataAt);
      const sizes = Array.from({ length: 4 }, () => from.unsigned());
      for (const [i, list] of [members.staticFields, members.instanceFields].entries()) {
        for (let n = 0, id = 0; n < sizes[i]; n++) {
          id += from.unsigned();
          const { name, type } = this.field(id);
          const flags = from.unsigned();
          list.push({ name, type, flags, value: i === 0 ? values[n] : undefined, annotations: notes.fields.get(id) || [] });
        }
      }
      for (const [i, list] of [members.directMethods, members.virtualMethods].entries()) {
        for (let n = 0, id = 0; n < sizes[i + 2]; n++) {
          id += from.unsigned();
          const { name, proto } = this.method(id);
          list.push({
            name,
            proto,
            flags: from.unsigned(),
            codeAt: from.unsigned(),
            annotations: notes.methods.get(id) || [],
            parameterAnnotations: notes.parameters.get(id) || [],
          });
        }
      }
    }
    return {
      type: this.classType(index),
      flags: this.int(at + 4),
      superType: superType === 0xffffffff ? null : this.type(superType),
      interfaces: this.typeList(this.int(at + 12)),
      source: source === 0xffffffff ? null : this.string(source),
      annotations: notes.ofClass,
      ...members,
    };
  }

  readAnnotations(at) {
    const notes = { ofClass: [], fields: new Map(), methods: new Map(), parameters: new Map() };
    if (!at) return notes;
    notes.ofClass = this.annotationSet(this.int(at));
    const from = this.cursor(at + 4);
    const [fields, methods, parameters] = [from.int(), from.int(), from.int()];
    for (let i = 0; i < fields; i++) notes.fields.set(from.int(), this.annotationSet(from.int()));
    for (let i = 0; i < methods; i++) notes.methods.set(from.int(), this.annotationSet(from.int()));
    for (let i = 0; i < parameters; i++) {
      const id = from.int();
      const sets = this.cursor(from.int());
      notes.parameters.set(id, Array.from({ length: sets.int() }, () => this.annotationSet(sets.int())));
    }
    return notes;
  }

  annotationSet(at) {
    if (!at) return [];
    const from = this.cursor(at);
    return Array.from({ length: from.int() }, () => {
      const item = this.cursor(from.int());
      return { visibility: VISIBILITIES[item.byte()], ...item.annotation() };
    });
  }

  readCode(at) {
    const size = this.int(at + 12);
    const triesAt = at + 16 + 2 * (size + (size & 1));
    const tryCount = this.short(at + 6);
    const tries = [];
    for (let i = 0; i < tryCount; i++) {
      const start = this.int(triesAt + 8 * i);
      const from = this.cursor(triesAt + 8 * tryCount + this.short(triesAt + 8 * i + 6));
      const count = from.signed();
      const handlers = Array.from({ length: Math.abs(count) }, () => ({
        type: this.type(from.unsigned()),
        address: from.unsigned(),
      }));
      if (count <= 0) handlers.push({ type: null, address: from.unsigned() });
      tries.push({ start, end: start + this.short(triesAt + 8 * i + 4), handlers });
    }
    return {
      registers: this.short(at),
      debugAt: this.int(at + 8),
      units: new Uint16Array(this.bytes.slice(at + 16, at + 16 + 2 * size).buffer),
      tries,
    };
  }
}
