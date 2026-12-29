// Reads a class written as text ("smali") back into its parts, which
// dex-writer.js makes a dex file of. Used after dex.js.
"use strict";

const FLAG_BITS = Object.fromEntries(
  Object.entries(ACCESS_FLAGS).map(([kind, flags]) => [kind, new Map(flags.map(([bit, word]) => [word, bit]))]));

const ESCAPED = { n: "\n", r: "\r", t: "\t", b: "\b", f: "\f" };

function unescaped(text) {
  return text.replace(/\\(?:u([0-9a-fA-F]{4})|(.))/g, (_, code, char) =>
    code ? String.fromCharCode(parseInt(code, 16)) : ESCAPED[char] || char);
}

function wholeNumber(word) {
  const match = /^(-?)(0x[0-9a-fA-F]+|\d+)[Lts]?$/.exec(word);
  if (!match) throw new Error(`"${word}" isn't a whole number.`);
  const value = BigInt(match[2]);
  return match[1] ? -value : value;
}

const inRange = (value, bits) => BigInt.asIntN(bits, value) === value;

class Assembler {
  constructor(text) {
    this.text = text;
    this.at = 0;
    // Spaces and comments, then a string, a character, a sign or a word
    this.pattern = /(?:\s|#[^\n]*)*(?:("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.[0-9a-fA-F]{0,4})')|([{},=])|([^\s{},="'][^\s{},=]*)|$)/y;
    this.next();
  }

  // Goes to the next piece of the text, and gives the one before it
  next() {
    const { piece } = this;
    this.pieceAt = this.at;
    this.pattern.lastIndex = this.at;
    const match = this.pattern.exec(this.text);
    if (!match) this.fail("isn't something this can read");
    this.at = this.pattern.lastIndex;
    this.piece = match[1] || match[2] || match[3] || "";
    return piece;
  }

  fail(problem) {
    const line = this.text.slice(0, this.at).split("\n").length;
    throw new Error(`Line ${line}: "${this.piece}" ${problem}.`);
  }

  // Skips this piece if it's next
  skip(piece) {
    if (this.piece !== piece) return false;
    this.next();
    return true;
  }

  expect(...pieces) {
    for (const piece of pieces) if (!this.skip(piece)) this.fail(`should be ${piece}`);
  }

  string() {
    if (this.piece[0] !== '"') this.fail("should be a string");
    return unescaped(this.next().slice(1, -1));
  }

  // An optional string; Discord's local variables can be without a name
  stringOrNull() {
    return this.skip("null") ? null : this.string();
  }

  flags(kind) {
    let flags = 0;
    while (FLAG_BITS[kind].has(this.piece)) flags |= FLAG_BITS[kind].get(this.next());
    return flags;
  }

  class() {
    this.expect(".class");
    const def = { flags: this.flags("class"), type: this.next(), superType: null, source: null };
    Object.assign(def, { interfaces: [], annotations: [], fields: [], methods: [] });
    while (this.piece) {
      if (this.skip(".super")) def.superType = this.next();
      else if (this.skip(".source")) def.source = this.string();
      else if (this.skip(".implements")) def.interfaces.push(this.next());
      else if (this.piece === ".annotation") def.annotations.push(this.annotation());
      else if (this.skip(".field")) def.fields.push(this.field());
      else if (this.skip(".method")) def.methods.push(this.method());
      else this.fail("shouldn't be here");
    }
    return def;
  }

  // Annotations that belong to what's before them only if this end follows
  annotationsUntil(end) {
    const { at, piece } = this;
    const annotations = [];
    while (this.piece === ".annotation") annotations.push(this.annotation());
    if (this.piece === ".end") {
      this.next();
      if (this.skip(end)) return annotations;
    }
    Object.assign(this, { at, piece });
    return [];
  }

  annotation() {
    this.expect(".annotation");
    const visibility = this.next();
    if (!VISIBILITIES.includes(visibility)) throw new Error(`Unknown annotation: ${visibility}`);
    return { visibility, ...this.annotationBody("annotation") };
  }

  annotationBody(end) {
    const type = this.next();
    const elements = [];
    while (this.piece !== ".end") {
      const name = this.next();
      this.expect("=");
      elements.push({ name, value: this.value() });
    }
    this.expect(".end", end);
    return { type, elements };
  }

  value() {
    if (this.piece[0] === '"') return { type: VALUE.STRING, value: this.string() };
    if (this.piece[0] === "'") {
      return { type: VALUE.CHAR, value: BigInt(unescaped(this.next().slice(1, -1)).charCodeAt(0)) };
    }
    if (this.skip("{")) {
      const value = [];
      while (!this.skip("}")) {
        value.push(this.value());
        if (this.piece !== "}") this.expect(",");
      }
      return { type: VALUE.ARRAY, value };
    }
    if (this.skip(".subannotation")) {
      return { type: VALUE.ANNOTATION, value: this.annotationBody("subannotation") };
    }
    if (this.skip(".enum")) return { type: VALUE.ENUM, value: this.next() };

    const word = this.next();
    if (word === "null") return { type: VALUE.NULL, value: null };
    if (word === "true" || word === "false") return { type: VALUE.BOOLEAN, value: word === "true" };
    if (word.includes("->")) return { type: word.includes("(") ? VALUE.METHOD : VALUE.FIELD, value: word };
    if (word[0] === "(") return { type: VALUE.METHOD_TYPE, value: word };
    if (/^\[*(?:[VZBSCIJFD]|L.*;)$/.test(word)) return { type: VALUE.TYPE, value: word };
    if (/^-?(?:0x[0-9a-fA-F]+|\d+)[Lts]?$/.test(word)) {
      const type = { L: VALUE.LONG, t: VALUE.BYTE, s: VALUE.SHORT }[word[word.length - 1]] ?? VALUE.INT;
      return { type, value: wholeNumber(word) };
    }
    const match = /^(-?(?:\d+\.\d+(?:E-?\d+)?|Infinity|NaN))(f?)$/.exec(word);
    if (!match) throw new Error(`"${word}" isn't a value.`);
    return { type: match[2] ? VALUE.FLOAT : VALUE.DOUBLE, value: Number(match[1]) };
  }

  field() {
    const flags = this.flags("field");
    const [name, type] = this.next().split(":");
    const value = this.skip("=") ? this.value() : undefined;
    return { flags, name, type, value, annotations: this.annotationsUntil("field") };
  }

  method() {
    const flags = this.flags("method");
    const word = this.next();
    const open = word.indexOf("(");
    const method = { flags, name: word.slice(0, open), proto: word.slice(open), annotations: [], code: null };
    const parameters = splitTypes(method.proto.slice(1, method.proto.indexOf(")")));
    method.parameterNames = parameters.map(() => null);
    method.parameterAnnotations = parameters.map(() => []);

    // Which parameter each of the registers p0, p1 and so on is
    const byRegister = flags & STATIC ? [] : [-1];
    parameters.forEach((type, i) => byRegister.push(...(isWide(type) ? [i, i] : [i])));
    const code = { registers: 0, inputs: byRegister.length, items: [], labels: new Map(), tries: [], debug: [] };

    for (;;) {
      if (this.skip(".end")) {
        if (this.skip("method")) break;
        this.expect("local");
        code.debug.push({ index: code.items.length, kind: "end", register: this.register(code) });
      } else if (this.skip(".locals")) {
        code.registers = Number(this.next()) + code.inputs;
        method.code = code;
      } else if (this.skip(".registers")) {
        code.registers = Number(this.next());
        method.code = code;
      } else if (this.skip(".param")) {
        const i = byRegister[Number(this.next().slice(1))];
        if (this.skip(",")) method.parameterNames[i] = this.string();
        method.parameterAnnotations[i] = this.annotationsUntil("param");
      } else if (this.piece === ".annotation") {
        method.annotations.push(this.annotation());
      } else {
        this.codeLine(code);
      }
    }
    if (method.code && !code.items.length) throw new Error(`${method.name} has no instructions.`);
    return method;
  }

  register(code) {
    const word = this.next();
    const match = /^([vp])(\d+)$/.exec(word);
    if (!match) throw new Error(`"${word}" isn't a register.`);
    const number = Number(match[2]) + (match[1] === "p" ? code.registers - code.inputs : 0);
    if (number >= code.registers) throw new Error(`There's no register ${word}.`);
    return number;
  }

  label() {
    const word = this.next();
    if (word[0] !== ":") throw new Error(`"${word}" isn't a label.`);
    return word;
  }

  codeLine(code) {
    const { items } = code;
    if (this.piece[0] === ":") {
      const label = this.label();
      if (code.labels.has(label)) throw new Error(`The label ${label} is there twice.`);
      code.labels.set(label, items.length);
      return;
    }
    const debug = (kind, values) => code.debug.push({ index: items.length, kind, ...values });
    const word = this.next();
    switch (word) {
      case ".line":
        return debug("line", { line: Number(this.next()) });
      case ".prologue":
        return debug("prologue");
      case ".source":
        return debug("source", { source: this.piece[0] === '"' ? this.string() : null });
      case ".local": {
        const register = this.register(code);
        const local = { name: null, type: null, signature: null };
        if (this.skip(",")) {
          local.name = this.stringOrNull();
          const type = this.label().slice(1);
          local.type = type === "V" ? null : type;
          if (this.skip(",")) local.signature = this.string();
        }
        return debug("local", { register, ...local });
      }
      case ".restart":
        this.expect("local");
        return debug("restart", { register: this.register(code) });
      case ".catch":
      case ".catchall": {
        const type = word === ".catch" ? this.next() : null;
        this.expect("{");
        const start = this.label();
        this.expect("..");
        const end = this.label();
        this.expect("}");
        code.tries.push({ type, start, end, handler: this.label() });
        return;
      }
      case ".packed-switch": {
        const table = { table: PACKED_SWITCH, first: Number(wholeNumber(this.next())), targets: [] };
        while (this.piece !== ".end") table.targets.push(this.label());
        this.expect(".end", "packed-switch");
        return this.addTable(code, table);
      }
      case ".sparse-switch": {
        const table = { table: SPARSE_SWITCH, keys: [], targets: [] };
        while (this.piece !== ".end") {
          table.keys.push(Number(wholeNumber(this.next())));
          this.expect("->");
          table.targets.push(this.label());
        }
        this.expect(".end", "sparse-switch");
        return this.addTable(code, table);
      }
      case ".array-data": {
        const table = { table: ARRAY_DATA, width: Number(this.next()), values: [] };
        while (this.piece !== ".end") table.values.push(wholeNumber(this.next()));
        this.expect(".end", "array-data");
        return this.addTable(code, table);
      }
    }
    const opcode = OPCODE_BY_NAME.get(word);
    if (!opcode) throw new Error(`Unknown instruction: ${word}`);
    items.push(this.instruction(code, opcode));
  }

  // A table has to start at an even place. The filler for that is put in when
  // the places are known, so the one that's in the text goes.
  addTable(code, table) {
    const { items, labels, debug } = code;
    const last = items.length - 1;
    if (last >= 0 && items[last].opcode && items[last].opcode.name === "nop") {
      items.pop();
      for (const [label, index] of labels) if (index > last) labels.set(label, last);
      for (const item of debug) item.index = Math.min(item.index, last);
    }
    items.push(table);
  }

  instruction(code, opcode) {
    const { format, refers } = opcode;
    const item = { opcode, registers: [] };
    const comma = () => this.expect(",");
    if (format === "10x") return item;
    if (format === "10t" || format === "20t" || format === "30t") return { ...item, target: this.label() };

    if (format === "35c" || format === "3rc") {
      this.expect("{");
      while (!this.skip("}")) {
        if (this.skip("..") || this.skip(",")) continue;
        item.registers.push(this.register(code));
      }
    } else {
      const count = { 1: 1, 2: 2, 3: 3, 5: 1 }[format[1]];
      for (let i = 0; i < count; i++) {
        if (i) comma();
        item.registers.push(this.register(code));
      }
    }
    if (refers) {
      comma();
      item.reference = refers === "string" ? this.string() : this.next();
    } else if (format.endsWith("t")) {
      comma();
      item.target = this.label();
    } else if (!format.endsWith("x")) {
      comma();
      item.number = wholeNumber(this.next());
    }
    return item;
  }
}

// Works out where each instruction goes, and gives the finished code
class CodeLayout {
  constructor(code) {
    this.code = code;
    this.items = code.items.map((item) => ({ ...item }));
    for (let changed = true; changed;) {
      this.place();
      changed = this.widenJumps();
    }
  }

  place() {
    let at = 0;
    this.places = this.items.map((item) => {
      if (item.table) {
        item.filler = at & 1;
        at += item.filler;
      }
      const place = at;
      at += item.table ? this.tableUnits(item) : item.opcode.units;
      return place;
    });
    this.places.push(at);
  }

  tableUnits({ table, targets, width, values }) {
    if (table === PACKED_SWITCH) return 4 + 2 * targets.length;
    if (table === SPARSE_SWITCH) return 2 + 4 * targets.length;
    return 4 + ((width * values.length + 1) >> 1);
  }

  addressOf(label) {
    const index = this.code.labels.get(label);
    if (index === undefined) throw new Error(`There's no label ${label}.`);
    return this.places[index];
  }

  // A jump that got too far for its instruction needs the longer one
  widenJumps() {
    let changed = false;
    this.items.forEach((item, i) => {
      if (!item.target || item.opcode.format === "31t" || item.opcode.format === "30t") return;
      const distance = this.addressOf(item.target) - this.places[i];
      const bits = item.opcode.format === "10t" ? 8 : 16;
      if (distance && inRange(BigInt(distance), bits)) return;
      if (item.opcode.format[1] !== "0") throw new Error("A condition's jump is too far.");
      item.opcode = OPCODE_BY_NAME.get(bits === 8 && distance ? "goto/16" : "goto/32");
      changed = true;
    });
    return changed;
  }

  // indexOf gives the number of a string, type, field or method
  units(indexOf) {
    const units = new Uint16Array(this.places[this.places.length - 1]);
    const bases = new Map();
    this.items.forEach((item, i) => {
      if (item.opcode && item.opcode.name.endsWith("-switch")) bases.set(this.addressOf(item.target), this.places[i]);
    });
    this.items.forEach((item, i) => {
      const at = this.places[i];
      if (item.table) this.writeTable(units, at, item, bases.get(at));
      else this.writeInstruction(units, at, item, indexOf);
    });
    return units;
  }

  writeTable(units, at, item, base) {
    const int = (i, value) => {
      units[at + i] = value;
      units[at + i + 1] = value >> 16;
    };
    units[at] = item.table;
    if (item.table === ARRAY_DATA) {
      units[at + 1] = item.width;
      int(2, item.values.length);
      const bytes = new Uint8Array(units.buffer, 2 * (at + 4), item.width * item.values.length);
      item.values.forEach((value, i) => {
        for (let n = 0; n < item.width; n++) bytes[i * item.width + n] = Number((value >> BigInt(8 * n)) & 0xffn);
      });
      return;
    }
    if (base === undefined) throw new Error("A switch's table belongs to no switch.");
    const count = item.targets.length;
    units[at + 1] = count;
    if (item.table === PACKED_SWITCH) int(2, item.first);
    else item.keys.forEach((key, i) => int(2 + 2 * i, key));
    const from = item.table === PACKED_SWITCH ? 4 : 2 + 2 * count;
    item.targets.forEach((label, i) => int(from + 2 * i, this.addressOf(label) - base));
  }

  writeInstruction(units, at, { opcode, registers, reference, number, target }, indexOf) {
    const { code, name, format, refers } = opcode;
    const fit = (value, bits) => {
      if (value >= 2 ** bits) throw new Error(`${name} can't use register or index ${value}.`);
      return value;
    };
    const signed = (value, bits) => {
      if (!inRange(value, bits)) throw new Error(`${value} is too big for ${name}.`);
      return Number(value);
    };
    const [a, b, c] = registers;
    const put = (...rest) => rest.forEach((value, i) => (units[at + i] = value));
    const nibbles = () => code | (fit(a, 4) << 8) | (fit(b, 4) << 12);
    const one = () => code | (fit(a, 8) << 8);
    const distance = target && this.addressOf(target) - at;
    const index = refers && indexOf(refers, reference);
    switch (format) {
      case "10x":
        return put(code);
      case "12x":
        return put(nibbles());
      case "11n":
        return put(code | (fit(a, 4) << 8) | ((signed(number, 4) & 0xf) << 12));
      case "11x":
        return put(one());
      case "10t":
        return put(code | ((distance & 0xff) << 8));
      case "20t":
        return put(code, distance);
      case "30t":
        return put(code, distance, distance >> 16);
      case "22x":
        return put(one(), b);
      case "32x":
        return put(code, a, b);
      case "21t":
        return put(one(), distance);
      case "21s":
        return put(one(), signed(number, 16));
      case "21ih":
        if (number & 0xffffn) throw new Error(`${name} can't have ${number}.`);
        return put(one(), Number(BigInt.asUintN(16, number >> 16n)));
      case "21lh":
        if (number & 0xffffffffffffn) throw new Error(`${name} can't have ${number}.`);
        return put(one(), Number(BigInt.asUintN(16, number >> 48n)));
      case "31i": {
        const value = signed(number, 32);
        return put(one(), value, value >> 16);
      }
      case "51l":
        return put(one(), ...[0n, 16n, 32n, 48n].map((shift) => Number((number >> shift) & 0xffffn)));
      case "21c":
        return put(one(), fit(index, 16));
      case "31c":
        return put(one(), index, index >> 16);
      case "31t":
        return put(one(), distance, distance >> 16);
      case "23x":
        return put(one(), fit(b, 8) | (fit(c, 8) << 8));
      case "22b":
        return put(one(), fit(b, 8) | ((signed(number, 8) & 0xff) << 8));
      case "22t":
        return put(nibbles(), distance);
      case "22s":
        return put(nibbles(), signed(number, 16));
      case "22c":
        return put(nibbles(), fit(index, 16));
      case "35c": {
        if (registers.length > 5) throw new Error(`${name} can have 5 registers at most.`);
        const [r0 = 0, r1 = 0, r2 = 0, r3 = 0, r4 = 0] = registers.map((register) => fit(register, 4));
        return put(code | (r4 << 8) | (registers.length << 12), fit(index, 16), r0 | (r1 << 4) | (r2 << 8) | (r3 << 12));
      }
      case "3rc": {
        const count = registers.length ? registers[registers.length - 1] - a + 1 : 0;
        return put(code | (fit(count, 8) << 8), fit(index, 16), a || 0);
      }
    }
    throw new Error(`Unknown instruction layout: ${format}`);
  }

  // How many registers it passes on at most, to a call or into a new array
  get outputs() {
    return this.items.reduce((most, { opcode, registers }) => {
      if (!opcode || !(opcode.format === "35c" || opcode.format === "3rc") || !registers.length) return most;
      const count = opcode.format === "3rc" ? registers[registers.length - 1] - registers[0] + 1 : registers.length;
      return Math.max(most, count);
    }, 0);
  }

  // The parts of the code that are watched for exceptions. In a dex file they
  // can't overlap, so they're cut where the text's ranges begin and end.
  get tries() {
    const ranges = this.code.tries.map(({ type, start, end, handler }) => ({
      type, start: this.addressOf(start), end: this.addressOf(end), address: this.addressOf(handler),
    }));
    const cuts = [...new Set(ranges.flatMap(({ start, end }) => [start, end]))].sort((a, b) => a - b);
    const tries = [];
    for (let i = 0; i + 1 < cuts.length; i++) {
      const handlers = [];
      for (const { type, start, end, address } of ranges) {
        if (start > cuts[i] || end < cuts[i + 1]) continue;
        if (!handlers.some((handler) => handler.type === type)) handlers.push({ type, address });
      }
      // Nothing gets past the one that takes every exception
      const all = handlers.findIndex((handler) => handler.type === null);
      if (all >= 0) handlers.push(...handlers.splice(all, 1));
      if (handlers.length) tries.push({ start: cuts[i], count: cuts[i + 1] - cuts[i], handlers });
    }
    return tries;
  }
}
