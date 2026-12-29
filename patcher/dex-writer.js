// Makes a dex file of classes that assemble.js read. Used after dex.js and assemble.js.
"use strict";

const DEX_HEADER_SIZE = 112;
const NO_INDEX = 0xffffffff;

// Bytes that are added one after the other
class ByteList {
  constructor() {
    this.bytes = new Uint8Array(1 << 18);
    this.view = new DataView(this.bytes.buffer);
    this.size = 0;
  }

  room(count) {
    if (this.size + count > this.bytes.length) {
      const bigger = new Uint8Array(Math.max(2 * this.bytes.length, this.size + count));
      bigger.set(this.bytes);
      this.bytes = bigger;
      this.view = new DataView(bigger.buffer);
    }
    this.size += count;
    return this.size - count;
  }

  // Making room can replace the bytes and the view, so that comes first
  byte(value) {
    const at = this.room(1);
    this.bytes[at] = value;
  }

  short(value) {
    const at = this.room(2);
    this.view.setUint16(at, value, true);
  }

  int(value) {
    const at = this.room(4);
    this.view.setUint32(at, value, true);
  }

  all(bytes) {
    const at = this.room(bytes.length);
    this.bytes.set(bytes, at);
  }

  unsigned(value) {
    for (; value > 0x7f; value >>>= 7) this.byte((value & 0x7f) | 0x80);
    this.byte(value);
  }

  signed(value) {
    for (; value > 63 || value < -64; value >>= 7) this.byte((value & 0x7f) | 0x80);
    this.byte(value & 0x7f);
  }

  align(size) {
    this.room((size - (this.size % size)) % size);
    return this.size;
  }

  done() {
    return this.bytes.slice(0, this.size);
  }
}

// Strings, types and so on each get a number, by their order
class Numbers {
  constructor(compare) {
    this.compare = compare;
    this.items = new Map();
  }

  // make gives what's kept for a key that's new, and is only called then
  add(key, make) {
    if (!this.items.has(key)) this.items.set(key, make ? make() : key);
  }

  number() {
    this.sorted = [...this.items].sort(([, a], [, b]) => this.compare(a, b));
    this.numbers = new Map(this.sorted.map(([key], i) => [key, i]));
  }

  of(key) {
    const number = this.numbers.get(key);
    if (number === undefined) throw new Error(`${key} has no number.`);
    return number;
  }

  get size() {
    return this.items.size;
  }
}

class DexWriter {
  constructor(classes) {
    this.classes = this.inOrder(classes);
    const byNumbers = (...parts) => (a, b) => {
      for (const part of parts) {
        const difference = part(a) - part(b);
        if (difference) return difference;
      }
      return 0;
    };
    // Compares UTF-16 units, which is the order dex files want
    this.strings = new Numbers((a, b) => (a < b ? -1 : 1));
    this.types = new Numbers(byNumbers((type) => this.strings.of(type)));
    this.protos = new Numbers((a, b) => {
      const difference = this.types.of(a.result) - this.types.of(b.result);
      if (difference) return difference;
      for (let i = 0; i < a.parameters.length && i < b.parameters.length; i++) {
        const next = this.types.of(a.parameters[i]) - this.types.of(b.parameters[i]);
        if (next) return next;
      }
      return a.parameters.length - b.parameters.length;
    });
    this.fields = new Numbers(byNumbers(
      ({ owner }) => this.types.of(owner), ({ name }) => this.strings.of(name), ({ type }) => this.types.of(type)));
    this.methods = new Numbers(byNumbers(
      ({ owner }) => this.types.of(owner), ({ name }) => this.strings.of(name), ({ proto }) => this.protos.of(proto)));
    this.out = new ByteList();
    this.sections = [];
  }

  // Android wants a class after the ones it extends
  inOrder(classes) {
    const byType = new Map(classes.map((def) => [def.type, def]));
    if (byType.size !== classes.length) throw new Error("A class is there twice.");
    const ordered = new Set();
    const add = (def, path) => {
      if (!def || ordered.has(def)) return;
      if (path.includes(def)) throw new Error(`${def.type} extends itself.`);
      for (const type of [def.superType, ...def.interfaces]) add(byType.get(type), [...path, def]);
      ordered.add(def);
    };
    for (const def of classes) add(def, []);
    return [...ordered];
  }

  addString(text) {
    if (text !== null && text !== undefined) this.strings.add(text);
  }

  addType(type) {
    if (type === null) return;
    this.types.add(type);
    this.strings.add(type);
  }

  addProto(proto) {
    this.protos.add(proto, () => {
      const end = proto.indexOf(")");
      const made = { parameters: splitTypes(proto.slice(1, end)), result: proto.slice(end + 1) };
      made.shorty = [made.result, ...made.parameters].map((type) => (type.length > 1 ? "L" : type)).join("");
      this.addString(made.shorty);
      this.addType(made.result);
      made.parameters.forEach((type) => this.addType(type));
      return made;
    });
  }

  addField(text) {
    this.fields.add(text, () => {
      const match = /^(.+?)->(.+?):(.+)$/.exec(text);
      if (!match) throw new Error(`"${text}" isn't a field.`);
      const [, owner, name, type] = match;
      this.addType(owner);
      this.addString(name);
      this.addType(type);
      return { owner, name, type };
    });
  }

  addMethod(text) {
    this.methods.add(text, () => {
      const match = /^(.+?)->(.+?)(\(.*\).+)$/.exec(text);
      if (!match) throw new Error(`"${text}" isn't a method.`);
      const [, owner, name, proto] = match;
      this.addType(owner);
      this.addString(name);
      this.addProto(proto);
      return { owner, name, proto };
    });
  }

  addReference(kind, value) {
    if (kind === "string") this.addString(value);
    else if (kind === "type") this.addType(value);
    else if (kind === "field") this.addField(value);
    else this.addMethod(value);
  }

  addValue({ type, value }) {
    if (type === VALUE.STRING) this.addString(value);
    else if (type === VALUE.TYPE) this.addType(value);
    else if (type === VALUE.FIELD || type === VALUE.ENUM) this.addField(value);
    else if (type === VALUE.METHOD) this.addMethod(value);
    else if (type === VALUE.METHOD_TYPE) this.addProto(value);
    else if (type === VALUE.ARRAY) value.forEach((item) => this.addValue(item));
    else if (type === VALUE.ANNOTATION) this.addAnnotations([value]);
  }

  addAnnotations(annotations) {
    for (const { type, elements } of annotations) {
      this.addType(type);
      for (const { name, value } of elements) {
        this.addString(name);
        this.addValue(value);
      }
    }
  }

  collect() {
    for (const def of this.classes) {
      this.addType(def.type);
      this.addType(def.superType);
      def.interfaces.forEach((type) => this.addType(type));
      this.addString(def.source);
      this.addAnnotations(def.annotations);
      for (const field of def.fields) {
        field.key = `${def.type}->${field.name}:${field.type}`;
        this.addField(field.key);
        if (field.value) this.addValue(field.value);
        this.addAnnotations(field.annotations);
      }
      for (const method of def.methods) {
        method.key = `${def.type}->${method.name}${method.proto}`;
        this.addMethod(method.key);
        this.addAnnotations(method.annotations);
        method.parameterAnnotations.forEach((annotations) => this.addAnnotations(annotations));
        method.parameterNames.forEach((name) => this.addString(name));
        if (!method.code) continue;
        for (const { opcode, reference } of method.code.items) {
          if (reference !== undefined) this.addReference(opcode.refers, reference);
        }
        for (const { type } of method.code.tries) this.addType(type);
        for (const { kind, name, type, signature, source } of method.code.debug) {
          if (kind === "source") this.addString(source);
          if (kind !== "local") continue;
          this.addString(name);
          this.addType(type);
          this.addString(signature);
        }
      }
    }
    for (const numbers of [this.strings, this.types, this.protos, this.fields, this.methods]) numbers.number();
    for (const numbers of [this.types, this.protos, this.fields, this.methods]) {
      if (numbers.size > 0x10000) throw new Error("That's too much for one dex file.");
    }
  }

  // Writes things of one kind, and remembers where for the list at the file's end
  section(type, alignment, items, write) {
    let count = 0;
    let start = 0;
    for (const item of items) {
      const at = this.out.align(alignment);
      if (!count++) start = at;
      write(item, at);
    }
    if (count) this.sections.push({ type, count, start });
  }

  // Like section, but writes things that are the same only once. Gives where each one is.
  shared(type, alignment, items, keyOf, write) {
    const places = new Map();
    const unique = new Map();
    for (const item of items) {
      const key = keyOf(item);
      if (!unique.has(key)) unique.set(key, item);
    }
    this.section(type, alignment, unique, ([key, item], at) => {
      places.set(key, at);
      write(item);
    });
    return places;
  }

  value({ type, value }) {
    const { out } = this;
    if (type === VALUE.NULL) return out.byte(type);
    if (type === VALUE.BOOLEAN) return out.byte(type | (value ? 0x20 : 0));
    if (type === VALUE.ARRAY) {
      out.byte(type);
      out.unsigned(value.length);
      value.forEach((item) => this.value(item));
      return;
    }
    if (type === VALUE.ANNOTATION) {
      out.byte(type);
      return this.annotation(value);
    }
    let bytes = [];
    if (type === VALUE.FLOAT || type === VALUE.DOUBLE) {
      const view = new DataView(new ArrayBuffer(8));
      if (type === VALUE.FLOAT) view.setFloat32(0, value, true);
      else view.setFloat64(0, value, true);
      bytes = [...new Uint8Array(view.buffer, 0, type === VALUE.FLOAT ? 4 : 8)];
      while (bytes.length > 1 && bytes[0] === 0) bytes.shift();
    } else {
      const isSigned = type === VALUE.BYTE || type === VALUE.SHORT || type === VALUE.INT || type === VALUE.LONG;
      let rest = isSigned || type === VALUE.CHAR ? value : BigInt(this.numberOf(type, value));
      if (isSigned && !inRange(rest, { [VALUE.BYTE]: 8, [VALUE.SHORT]: 16, [VALUE.INT]: 32, [VALUE.LONG]: 64 }[type])) {
        throw new Error(`The value ${value} is too big.`);
      }
      const fits = isSigned ? () => rest >= -128n && rest <= 127n : () => rest <= 255n;
      for (; !fits(); rest >>= 8n) bytes.push(Number(rest & 0xffn));
      bytes.push(Number(rest & 0xffn));
    }
    out.byte(type | ((bytes.length - 1) << 5));
    out.all(bytes);
  }

  numberOf(type, value) {
    switch (type) {
      case VALUE.STRING:
        return this.strings.of(value);
      case VALUE.TYPE:
        return this.types.of(value);
      case VALUE.FIELD:
      case VALUE.ENUM:
        return this.fields.of(value);
      case VALUE.METHOD:
        return this.methods.of(value);
      case VALUE.METHOD_TYPE:
        return this.protos.of(value);
    }
    throw new Error(`Unknown kind of value: ${type}`);
  }

  annotation({ type, elements }) {
    const { out, strings } = this;
    out.unsigned(this.types.of(type));
    out.unsigned(elements.length);
    for (const { name, value } of [...elements].sort((a, b) => strings.of(a.name) - strings.of(b.name))) {
      out.unsigned(strings.of(name));
      this.value(value);
    }
  }

  // The static fields' first values, up to the last one that isn't the default
  firstValues(fields) {
    let count = fields.length;
    while (count && !fields[count - 1].value) count--;
    return fields.slice(0, count).map(({ value, type }) => value || defaultValue(type));
  }

  debugInfo({ method, layout }) {
    const { out } = this;
    const { debug } = method.code;
    const optional = (numbers, key) => out.unsigned(key === null ? 0 : numbers.of(key) + 1);
    const first = debug.find(({ kind }) => kind === "line");
    let line = first ? first.line : 0;
    let at = 0;
    out.unsigned(line);
    out.unsigned(method.parameterNames.length);
    method.parameterNames.forEach((name) => optional(this.strings, name));
    for (const item of debug) {
      let ahead = layout.places[item.index] - at;
      at += ahead;
      if (item.kind === "line") {
        // One byte moves on both a little. More than that needs steps of their own first.
        let lines = item.line - line;
        line = item.line;
        if (lines < -4 || lines > 10) {
          out.byte(2);
          out.signed(lines);
          lines = 0;
        }
        if (10 + 15 * ahead + lines + 4 > 255) {
          out.byte(1);
          out.unsigned(ahead);
          ahead = 0;
        }
        out.byte(10 + 15 * ahead + lines + 4);
        continue;
      }
      if (ahead) {
        out.byte(1);
        out.unsigned(ahead);
      }
      if (item.kind === "prologue") {
        out.byte(7);
      } else if (item.kind === "source") {
        out.byte(9);
        optional(this.strings, item.source);
      } else if (item.kind === "local") {
        out.byte(item.signature === null ? 3 : 4);
        out.unsigned(item.register);
        optional(this.strings, item.name);
        optional(this.types, item.type);
        if (item.signature !== null) optional(this.strings, item.signature);
      } else {
        out.byte(item.kind === "end" ? 5 : 6);
        out.unsigned(item.register);
      }
    }
    out.byte(0);
  }

  code({ method, layout }, debugAt) {
    const { out } = this;
    const { registers, inputs } = method.code;
    const { tries } = layout;
    const units = layout.units((kind, value) => this[`${kind}s`].of(value));
    out.short(registers);
    out.short(inputs);
    out.short(layout.outputs);
    out.short(tries.length);
    out.int(debugAt);
    out.int(units.length);
    for (const unit of units) out.short(unit);
    if (!tries.length) return;
    out.align(4);

    const lists = new Map();
    const handlers = new ByteList();
    for (const { handlers: list } of tries) lists.set(JSON.stringify(list), { list });
    handlers.unsigned(lists.size);
    for (const entry of lists.values()) {
      entry.at = handlers.size;
      const last = entry.list[entry.list.length - 1];
      const typed = last.type === null ? entry.list.slice(0, -1) : entry.list;
      handlers.signed(last.type === null ? -typed.length : typed.length);
      for (const { type, address } of typed) {
        handlers.unsigned(this.types.of(type));
        handlers.unsigned(address);
      }
      if (last.type === null) handlers.unsigned(last.address);
    }
    for (const { start, count, handlers: list } of tries) {
      out.int(start);
      out.short(count);
      out.short(lists.get(JSON.stringify(list)).at);
    }
    out.all(handlers.done());
  }

  async write() {
    const { out, strings, types, protos, fields, methods, classes } = this;
    this.collect();
    const tables = [[0, 1, 0], [1, strings.size, 4], [2, types.size, 4], [3, protos.size, 12],
      [4, fields.size, 8], [5, methods.size, 8], [6, classes.length, 32]];
    const tableAt = {};
    out.room(DEX_HEADER_SIZE);
    for (const [type, count, size] of tables) {
      tableAt[type] = type ? out.room(count * size) : 0;
      if (count) this.sections.push({ type, count, start: tableAt[type] });
    }
    const dataAt = out.align(4);

    // Everything here has a place before what points to it is written
    const listKey = (list) => list.join("");
    const typeLists = this.shared(0x1001, 4,
      [...protos.sorted.map(([, { parameters }]) => parameters), ...classes.map((def) => def.interfaces)].filter((list) => list.length),
      listKey, (list) => {
        out.int(list.length);
        list.forEach((type) => out.short(types.of(type)));
      });
    const listAt = (list) => (list.length ? typeLists.get(listKey(list)) : 0);

    const everyMethod = classes.flatMap((def) => def.methods);
    const codes = everyMethod.filter((method) => method.code).map((method) => {
      try {
        return { method, layout: new CodeLayout(method.code) };
      } catch (error) {
        throw new Error(`${method.key}: ${error.message}`);
      }
    });
    const debugAt = new Map();
    const hasDebug = ({ method }) => method.code.debug.length || method.parameterNames.some((name) => name !== null);
    this.section(0x2003, 1, codes.filter(hasDebug), (item, at) => {
      debugAt.set(item.method, at);
      this.debugInfo(item);
    });
    const codeAt = new Map();
    this.section(0x2001, 4, codes, (item, at) => {
      codeAt.set(item.method, at);
      try {
        this.code(item, debugAt.get(item.method) || 0);
      } catch (error) {
        throw new Error(`${item.method.key}: ${error.message}`);
      }
    });

    this.writeAnnotations(classes, everyMethod);

    const values = new Map();
    for (const def of classes) {
      const byNumber = (list, numbers) => list.sort((a, b) => numbers.of(a.key) - numbers.of(b.key));
      const isDirect = ({ flags, name }) => flags & (STATIC | 0x2) || name === "<init>";
      def.members = [
        byNumber(def.fields.filter((field) => field.flags & STATIC), fields),
        byNumber(def.fields.filter((field) => !(field.flags & STATIC)), fields),
        byNumber(def.methods.filter(isDirect), methods),
        byNumber(def.methods.filter((method) => !isDirect(method)), methods),
      ];
      const first = this.firstValues(def.members[0]);
      if (first.length) values.set(def, first);
    }
    const valuesAt = new Map();
    this.section(0x2005, 1, values, ([def, list], at) => {
      valuesAt.set(def, at);
      out.unsigned(list.length);
      list.forEach((value) => this.value(value));
    });

    const membersAt = new Map();
    this.section(0x2000, 1, classes.filter((def) => def.fields.length || def.methods.length), (def, at) => {
      membersAt.set(def, at);
      def.members.forEach((list) => out.unsigned(list.length));
      def.members.forEach((list, i) => {
        let last = 0;
        list.forEach((member, n) => {
          const number = (i < 2 ? fields : methods).of(member.key);
          if (n && number === last) throw new Error(`${member.key} is there twice.`);
          out.unsigned(number - last);
          out.unsigned(member.flags);
          if (i >= 2) out.unsigned(codeAt.get(member) || 0);
          last = number;
        });
      });
    });

    const stringAt = [];
    this.section(0x2002, 1, strings.sorted, ([text], at) => {
      stringAt.push(at);
      out.unsigned(text.length);
      for (let i = 0; i < text.length; i++) {
        const unit = text.charCodeAt(i);
        if (unit && unit < 0x80) {
          out.byte(unit);
        } else if (unit < 0x800) {
          out.byte(0xc0 | (unit >> 6));
          out.byte(0x80 | (unit & 0x3f));
        } else {
          out.byte(0xe0 | (unit >> 12));
          out.byte(0x80 | ((unit >> 6) & 0x3f));
          out.byte(0x80 | (unit & 0x3f));
        }
      }
      out.byte(0);
    });

    const mapAt = out.align(4);
    this.sections.push({ type: 0x1000, count: 1, start: mapAt });
    out.int(this.sections.length);
    for (const { type, count, start } of this.sections.sort((a, b) => a.start - b.start)) {
      out.short(type);
      out.short(0);
      out.int(count);
      out.int(start);
    }

    const bytes = out.done();
    const view = new DataView(bytes.buffer);
    const fill = (type, size, list, write) => list.forEach((item, i) => write(item, tableAt[type] + size * i));
    fill(1, 4, stringAt, (place, at) => view.setUint32(at, place, true));
    fill(2, 4, types.sorted, ([type], at) => view.setUint32(at, strings.of(type), true));
    fill(3, 12, protos.sorted, ([, { shorty, result, parameters }], at) => {
      view.setUint32(at, strings.of(shorty), true);
      view.setUint32(at + 4, types.of(result), true);
      view.setUint32(at + 8, listAt(parameters), true);
    });
    fill(4, 8, fields.sorted, ([, { owner, name, type }], at) => {
      view.setUint16(at, types.of(owner), true);
      view.setUint16(at + 2, types.of(type), true);
      view.setUint32(at + 4, strings.of(name), true);
    });
    fill(5, 8, methods.sorted, ([, { owner, name, proto }], at) => {
      view.setUint16(at, types.of(owner), true);
      view.setUint16(at + 2, protos.of(proto), true);
      view.setUint32(at + 4, strings.of(name), true);
    });
    fill(6, 32, classes, (def, at) => {
      const numbers = [
        types.of(def.type), def.flags, def.superType === null ? NO_INDEX : types.of(def.superType), listAt(def.interfaces),
        def.source === null ? NO_INDEX : strings.of(def.source), this.directories.get(def) || 0,
        membersAt.get(def) || 0, valuesAt.get(def) || 0,
      ];
      numbers.forEach((number, i) => view.setUint32(at + 4 * i, number, true));
    });

    bytes.set(new TextEncoder().encode("dex\n035\0"));
    const header = [bytes.length, DEX_HEADER_SIZE, 0x12345678, 0, 0, mapAt];
    for (const [type, count] of tables.slice(1)) header.push(count, count ? tableAt[type] : 0);
    header.push(bytes.length - dataAt, dataAt);
    header.forEach((number, i) => view.setUint32(32 + 4 * i, number, true));
    bytes.set(new Uint8Array(await crypto.subtle.digest("SHA-1", bytes.subarray(32))), 12);
    view.setUint32(8, adler32(bytes.subarray(12)), true);
    return bytes;
  }

  writeAnnotations(classes, everyMethod) {
    const { out, types } = this;
    // Annotations, sets of them and lists of sets are known by what's in them
    const keys = new Map();
    const keyOf = (item) => {
      if (!keys.has(item)) {
        keys.set(item, JSON.stringify(item, (_, value) => {
          if (typeof value === "bigint") return `${value}n`;
          return Object.is(value, -0) || (typeof value === "number" && !Number.isFinite(value)) ? `number ${value}` : value;
        }));
      }
      return keys.get(item);
    };
    const setKey = (set) => set.map(keyOf).sort().join("\n");
    const listKey = (sets) => sets.map(setKey).join("\n\n");
    const withSets = everyMethod.filter((method) => method.parameterAnnotations.some((set) => set.length));
    const sets = [
      ...classes.flatMap((def) => [def.annotations, ...def.fields.map((field) => field.annotations)]),
      ...everyMethod.flatMap((method) => [method.annotations, ...method.parameterAnnotations]),
    ].filter((set) => set.length);

    const itemAt = this.shared(0x2004, 1, sets.flat(), keyOf, (annotation) => {
      out.byte(VISIBILITIES.indexOf(annotation.visibility));
      this.annotation(annotation);
    });
    const setAt = this.shared(0x1003, 4, sets, setKey, (set) => {
      out.int(set.length);
      for (const item of [...set].sort((a, b) => types.of(a.type) - types.of(b.type))) out.int(itemAt.get(keyOf(item)));
    });
    const placeOf = (set) => (set.length ? setAt.get(setKey(set)) : 0);
    const listAt = this.shared(0x1002, 4, withSets.map((method) => method.parameterAnnotations), listKey, (list) => {
      out.int(list.length);
      list.forEach((set) => out.int(placeOf(set)));
    });

    this.directories = new Map();
    const annotated = classes.map((def) => ({
      def,
      fields: def.fields.filter((field) => field.annotations.length),
      methods: def.methods.filter((method) => method.annotations.length),
      parameters: def.methods.filter((method) => withSets.includes(method)),
    })).filter(({ def, fields, methods, parameters }) =>
      def.annotations.length || fields.length || methods.length || parameters.length);
    this.section(0x2006, 4, annotated, ({ def, fields, methods, parameters }, at) => {
      this.directories.set(def, at);
      out.int(placeOf(def.annotations));
      for (const list of [fields, methods, parameters]) out.int(list.length);
      const entries = (list, numbers, place) => {
        for (const member of [...list].sort((a, b) => numbers.of(a.key) - numbers.of(b.key))) {
          out.int(numbers.of(member.key));
          out.int(place(member));
        }
      };
      entries(fields, this.fields, (field) => placeOf(field.annotations));
      entries(methods, this.methods, (method) => placeOf(method.annotations));
      entries(parameters, this.methods, (method) => listAt.get(listKey(method.parameterAnnotations)));
    });
  }
}

function defaultValue(type) {
  const kinds = { B: VALUE.BYTE, S: VALUE.SHORT, C: VALUE.CHAR, I: VALUE.INT, J: VALUE.LONG };
  if (type in kinds) return { type: kinds[type], value: 0n };
  if (type === "Z") return { type: VALUE.BOOLEAN, value: false };
  if (type === "F") return { type: VALUE.FLOAT, value: 0 };
  if (type === "D") return { type: VALUE.DOUBLE, value: 0 };
  return { type: VALUE.NULL, value: null };
}

function adler32(bytes) {
  let a = 1;
  let b = 0;
  for (let at = 0; at < bytes.length;) {
    const end = Math.min(at + 3800, bytes.length);
    for (; at < end; at++) {
      a += bytes[at];
      b += a;
    }
    a %= 65521;
    b %= 65521;
  }
  return ((b << 16) | a) >>> 0;
}
