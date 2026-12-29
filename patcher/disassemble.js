// Writes a class of a dex file as text ("smali"). Aliucord's patches are
// changes to that text as the baksmali tool writes it, so this has to give
// exactly the same text as baksmali does with Aliucord Manager's options. Used after dex.js.
"use strict";

// What goes in front of an instruction and after it, in this order
const ORDER = { PROLOGUE: -4, SOURCE: -3, LINE: -2, LOCAL: -1, LABEL: 0, CODE: 100, TRY_END: 101, CATCH: 102, GAP: 103 };

const hex = (value) => (value < 0 ? `-0x${(-value).toString(16)}` : `0x${value.toString(16)}`);

// A number, marked as a long when it's too big for an int
function literal(value) {
  return hex(value) + (value > 0x7fffffff || value < -0x80000000 ? "L" : "");
}

const SHORT_ESCAPES = { "\n": "\\n", "\r": "\\r", "\t": "\\t", "'": "\\'", '"': '\\"', "\\": "\\\\" };

function escaped(text) {
  return text.replace(/[^ !#-&(-[\]-~]/g, (char) =>
    SHORT_ESCAPES[char] || `\\u${char.charCodeAt(0).toString(16).padStart(4, "0")}`);
}

const quoted = (text) => `"${escaped(text)}"`;

// A decimal number like Java writes it
function decimal(value, isFloat) {
  if (Number.isNaN(value)) return "NaN";
  if (!Number.isFinite(value)) return value < 0 ? "-Infinity" : "Infinity";
  if (value === 0) return Object.is(value, -0) ? "-0.0" : "0.0";
  // Java picks the nearest number with at least two digits
  let short = value.toExponential();
  if (!short.includes(".")) short = value.toExponential(1);
  if (isFloat) {
    for (let digits = 1; digits < 9; digits++) {
      short = value.toExponential(digits);
      if (Math.fround(Number(short)) === value) break;
    }
  }
  const [mantissa, power] = short.split("e");
  const sign = value < 0 ? "-" : "";
  const digits = mantissa.replace(/[-.]/g, "").replace(/(?!^)0+$/, "");
  const exponent = Number(power);
  if (exponent < -3 || exponent >= 7) return `${sign}${digits[0]}.${digits.slice(1) || "0"}E${exponent}`;
  if (exponent < 0) return `${sign}0.${"0".repeat(-exponent - 1)}${digits}`;
  return `${sign}${digits.slice(0, exponent + 1).padEnd(exponent + 1, "0")}.${digits.slice(exponent + 1) || "0"}`;
}

// baksmali adds a decimal number as a comment where that looks like what a
// constant was: when it's shorter to write than the whole number
function looksDecimal(value, number) {
  const sign = value < 0n ? "-" : "";
  const digits = (value < 0n ? -value : value).toString();
  const rest = digits.slice(1).replace(/0+$/, "");
  const whole = `${sign}${digits[0]}${rest && "."}${rest}E${digits.length - 1}`;
  if (!Number.isFinite(number)) return (number < 0 ? 2 : 1) < whole.length;

  let text = number.toExponential().replace("e+", "E").replace("e", "E");
  if (Object.is(number, -0)) text = `-${text}`;
  const point = text.indexOf(".");
  const power = text.indexOf("E");
  for (const run of ["000", "999"]) {
    const at = text.indexOf(run);
    if (at > point && at < power) {
      text = text.slice(0, at) + text.slice(power);
      break;
    }
  }
  return text.length < whole.length;
}

function floatComment(value) {
  const bits = Number(BigInt.asUintN(32, value));
  const int = Number(BigInt.asIntN(32, value));
  if (bits === 0x7fc00000) return "    # Float.NaN";
  if (bits === 0x7f7fffff) return "    # Float.MAX_VALUE";
  if (bits === 0x40490fdb) return "    # (float)Math.PI";
  if (bits === 0x402df854) return "    # (float)Math.E";
  if (bits === 0x7fffffff || bits === 0x80000000) return "";
  // Probably the id of one of the app's resources
  const group = int >> 24;
  if ((group === 0x7f || group === 1) && ((int >> 16) & 0xff) < 0x1f && (int & 0xffff) < 0xfff) return "";
  const number = floatFromBits(bits);
  if (Number.isNaN(number) || !looksDecimal(BigInt(int), number)) return "";
  if (!Number.isFinite(number)) return `    # Float.${number < 0 ? "NEGATIVE" : "POSITIVE"}_INFINITY`;
  return `    # ${decimal(number, true)}f`;
}

function doubleComment(value) {
  const bits = BigInt.asUintN(64, value);
  if (bits === 0x7ff8000000000000n) return "    # Double.NaN";
  if (bits === 0x7fefffffffffffffn) return "    # Double.MAX_VALUE";
  if (bits === 0x7fffffffffffffffn || bits === 0x8000000000000000n) return "";
  const number = doubleFromBits(bits);
  if (number === Math.PI) return "    # Math.PI";
  if (number === Math.E) return "    # Math.E";
  if (Number.isNaN(number) || !looksDecimal(BigInt.asIntN(64, value), number)) return "";
  if (!Number.isFinite(number)) return `    # Double.${number < 0 ? "NEGATIVE" : "POSITIVE"}_INFINITY`;
  return `    # ${decimal(number, false)}`;
}

function flagWords(kind, flags) {
  return ACCESS_FLAGS[kind].filter(([bit]) => flags & bit).map(([, word]) => `${word} `).join("");
}

// The value's lines: the first goes on the line that's already begun
function valueLines({ type, value }) {
  switch (type) {
    case VALUE.BYTE:
      return [`${hex(value)}t`];
    case VALUE.SHORT:
      return [`${hex(value)}s`];
    case VALUE.INT:
      return [hex(value)];
    case VALUE.LONG:
      return [`${hex(value)}L`];
    case VALUE.CHAR:
      return [`'${escaped(String.fromCharCode(Number(value)))}'`];
    case VALUE.FLOAT:
      return [`${decimal(value, true)}f`];
    case VALUE.DOUBLE:
      return [decimal(value, false)];
    case VALUE.STRING:
      return [quoted(value)];
    case VALUE.ENUM:
      return [`.enum ${value}`];
    case VALUE.ARRAY: {
      if (!value.length) return ["{}"];
      const lines = ["{"];
      value.forEach((item, i) => {
        const inner = valueLines(item).map((line) => `    ${line}`);
        if (i < value.length - 1) inner[inner.length - 1] += ",";
        lines.push(...inner);
      });
      return [...lines, "}"];
    }
    case VALUE.ANNOTATION:
      return [`.subannotation ${value.type}`, ...elementLines(value.elements), ".end subannotation"];
    default:
      return [String(value)];
  }
}

function elementLines(elements) {
  return elements.flatMap(({ name, value }) => {
    const [first, ...rest] = valueLines(value);
    return [`    ${name} = ${first}`, ...rest.map((line) => `    ${line}`)];
  });
}

function annotationLines(annotations, indent = "") {
  return annotations.flatMap(({ visibility, type, elements }, i) => [
    ...(i ? [""] : []),
    `${indent}.annotation ${visibility} ${type}`,
    ...elementLines(elements).map((line) => indent + line),
    `${indent}.end annotation`,
  ]);
}

function isDefault({ type, value }) {
  if (type === VALUE.NULL || value === false) return true;
  if (type === VALUE.FLOAT || type === VALUE.DOUBLE) return value === 0;
  return typeof value === "bigint" && value === 0n;
}

class Disassembler {
  constructor(dex) {
    this.dex = dex;
  }

  // The class as lines of text
  lines(index) {
    const def = this.dex.readClass(index);
    const lines = [`.class ${flagWords("class", def.flags)}${def.type}`];
    if (def.superType) lines.push(`.super ${def.superType}`);
    if (def.source !== null) lines.push(`.source ${quoted(def.source)}`);
    if (def.interfaces.length) {
      lines.push("", "# interfaces", ...def.interfaces.map((type) => `.implements ${type}`));
    }
    if (def.annotations.length) lines.push("", "", "# annotations", ...annotationLines(def.annotations));

    const section = (title, members, write) => {
      if (members.length) lines.push("", "", `# ${title}`);
      members.forEach((member, i) => {
        if (i) lines.push("");
        for (const line of write(member)) lines.push(line);
      });
    };
    const setInCode = this.fieldsSetInCode(def);
    section("static fields", def.staticFields, (field) => this.fieldLines(field, setInCode));
    section("instance fields", def.instanceFields, (field) => this.fieldLines(field, setInCode));
    section("direct methods", def.directMethods, (method) => this.methodLines(def, method));
    section("virtual methods", def.virtualMethods, (method) => this.methodLines(def, method));
    return lines;
  }

  // The class' own static fields that its static constructor sets
  fieldsSetInCode(def) {
    const names = new Set();
    const setUp = def.directMethods.find((method) => method.name === "<clinit>" && method.codeAt);
    if (!setUp) return names;
    const { units } = this.dex.readCode(setUp.codeAt);
    for (let at = 0; at < units.length; at += this.unitsAt(units, at)) {
      const code = units[at] & 0xff;
      if (code < 0x67 || code > 0x6d) continue;
      const field = this.dex.field(units[at + 1]);
      if (field.owner === def.type) names.add(`${field.name}:${field.type}`);
    }
    return names;
  }

  fieldLines({ name, type, flags, value, annotations }, setInCode) {
    const lines = [];
    let first = value;
    if (first && flags & STATIC && flags & FINAL && setInCode.has(`${name}:${type}`)) {
      if (isDefault(first)) first = undefined;
      else lines.push("# The value of this static final field might be set in the static constructor");
    }
    const [start, ...rest] = first ? valueLines(first) : [];
    lines.push(`.field ${flagWords("field", flags)}${name}:${type}${start ? ` = ${start}` : ""}`, ...rest);
    if (annotations.length) lines.push(...annotationLines(annotations, "    "), ".end field");
    return lines;
  }

  methodLines(def, method) {
    const { name, proto, flags, codeAt, annotations, parameterAnnotations } = method;
    const parameters = splitTypes(proto.slice(1, proto.indexOf(")")));
    const code = codeAt ? this.dex.readCode(codeAt) : null;
    const debug = code && code.debugAt ? this.dex.cursor(code.debugAt) : null;
    let line = 0;
    let names = [];
    if (debug) {
      line = debug.unsigned();
      names = Array.from({ length: debug.unsigned() }, () => debug.optional());
    }
    const lines = [`.method ${flagWords("method", flags)}${name}${proto}`];
    const own = flags & STATIC ? 0 : 1;
    const inputs = parameters.reduce((sum, type) => sum + (isWide(type) ? 2 : 1), own);
    if (code) lines.push(`    .locals ${code.registers - inputs}`);

    const locals = [];
    if (own) locals.push({ name: "this", type: def.type });
    parameters.forEach((type, i) => {
      // With fewer sets of annotations than parameters, they belong to the first ones
      const notes = parameterAnnotations[i] || [];
      const known = names[i] >= 0 ? this.dex.string(names[i]) : null;
      if (known !== null || notes.length) {
        lines.push(`    .param p${locals.length}${known !== null ? `, ${quoted(known)}` : ""}    # ${type}`);
        if (notes.length) lines.push(...annotationLines(notes, "        "), "    .end param");
      }
      locals.push({ name: known, type });
      if (isWide(type)) locals.push({});
    });
    lines.push(...annotationLines(annotations, "    "));
    if (code) {
      lines.push("");
      const firstInput = code.registers - inputs;
      const items = this.codeItems(code, firstInput);
      if (debug) this.addDebug(items, debug, line, firstInput, locals);
      items.sort((a, b) => a.at - b.at || a.order - b.order || (a.order === ORDER.LABEL ? compareText(a.lines[0], b.lines[0]) : 0));
      for (const item of items) for (const text of item.lines) lines.push(text && `    ${text}`);
    }
    lines.push(".end method");
    return lines;
  }

  unitsAt(units, at) {
    switch (units[at]) {
      case PACKED_SWITCH:
        return 4 + 2 * units[at + 1];
      case SPARSE_SWITCH:
        return 2 + 4 * units[at + 1];
      case ARRAY_DATA:
        return 4 + ((units[at + 1] * (units[at + 2] | (units[at + 3] << 16)) + 1) >> 1);
    }
    const opcode = OPCODES[units[at] & 0xff];
    if (!opcode) throw new Error(`Unknown instruction: ${units[at] & 0xff}`);
    return opcode.units;
  }

  codeItems({ units, tries }, firstInput) {
    const items = [];
    const labels = new Set();
    const label = (at, kind) => {
      const text = `:${kind}_${at.toString(16)}`;
      if (!labels.has(text)) {
        labels.add(text);
        items.push({ at, order: ORDER.LABEL, lines: [text] });
      }
      return text;
    };
    const starts = [];
    const switches = new Map();
    for (let at = 0; at < units.length; at += this.unitsAt(units, at)) {
      starts.push(at);
      const code = units[at];
      if ((code & 0xff) === 0x2b || (code & 0xff) === 0x2c) {
        switches.set(at + (units[at + 1] | (units[at + 2] << 16)), at);
      }
    }
    for (const at of starts) {
      const table = units[at] === PACKED_SWITCH || units[at] === SPARSE_SWITCH || units[at] === ARRAY_DATA;
      const lines = table
        ? this.tableLines(units, at, switches.get(at), label)
        : [this.instruction(units, at, firstInput, label)];
      items.push({ at, order: ORDER.CODE, lines });
      if (at !== starts[starts.length - 1]) items.push({ at, order: ORDER.GAP, lines: [""] });
    }

    const ends = new Set();
    let last = 0;
    for (const { start, end, handlers } of tries) {
      while (last + 1 < starts.length && starts[last + 1] < end) last++;
      while (last > 0 && starts[last] >= end) last--;
      const at = starts[last];
      const endLabel = `:try_end_${end.toString(16)}`;
      for (const { type, address } of handlers) {
        const range = `{${label(start, "try_start")} .. ${endLabel}}`;
        const target = label(address, type === null ? "catchall" : "catch");
        items.push({ at, order: ORDER.CATCH, lines: [`${type === null ? ".catchall" : `.catch ${type}`} ${range} ${target}`] });
      }
      if (!ends.has(at)) items.push({ at, order: ORDER.TRY_END, lines: [endLabel] });
      ends.add(at);
    }
    return items;
  }

  tableLines(units, at, switchAt, label) {
    const int = (i) => units[at + i] | (units[at + i + 1] << 16);
    const count = units[at + 1];
    if (units[at] === ARRAY_DATA) {
      const width = count;
      const bytes = new DataView(units.buffer, units.byteOffset + 2 * (at + 4), width * int(2));
      const lines = [`.array-data ${width}`];
      for (let i = 0; i < bytes.byteLength; i += width) {
        if (width === 1) lines.push(`    ${literal(bytes.getInt8(i))}t`);
        else if (width === 2) lines.push(`    ${literal(bytes.getInt16(i, true))}s`);
        else {
          const value = width === 4 ? BigInt(bytes.getInt32(i, true)) : bytes.getBigInt64(i, true);
          lines.push(`    ${literal(value)}${width === 4 ? floatComment(value) : doubleComment(value)}`);
        }
      }
      return [...lines, ".end array-data"];
    }
    if (switchAt === undefined) throw new Error("A switch's table belongs to no switch.");
    if (units[at] === PACKED_SWITCH) {
      const lines = [`.packed-switch ${hex(count ? int(2) : 0)}`];
      for (let i = 0; i < count; i++) lines.push(`    ${label(switchAt + int(4 + 2 * i), "pswitch")}`);
      return [...lines, ".end packed-switch"];
    }
    const lines = [".sparse-switch"];
    for (let i = 0; i < count; i++) {
      lines.push(`    ${hex(int(2 + 2 * i))} -> ${label(switchAt + int(2 + 2 * (count + i)), "sswitch")}`);
    }
    return [...lines, ".end sparse-switch"];
  }

  instruction(units, at, firstInput, label) {
    const { dex } = this;
    const first = units[at];
    const opcode = OPCODES[first & 0xff];
    const { name, format, refers } = opcode;
    const register = (number) => (number >= firstInput ? `p${number - firstInput}` : `v${number}`);
    const reference = (index) => {
      if (refers === "string") return quoted(dex.string(index));
      if (refers === "type") return dex.type(index);
      return dex[refers](index).text;
    };
    const high = first >> 8;
    const low4 = high & 0xf;
    const high4 = high >> 4;
    const signed = (i) => (units[at + i] << 16) >> 16;
    const int = (i) => units[at + i] | (units[at + i + 1] << 16);
    const constant = (value) => {
      const wide = name.startsWith("const-wide");
      return `${name} ${register(high)}, ${literal(value)}${wide ? doubleComment(value) : floatComment(value)}`;
    };
    switch (format) {
      case "10x":
        return name;
      case "12x":
        return `${name} ${register(low4)}, ${register(high4)}`;
      case "11n":
        return `${name} ${register(low4)}, ${literal((high4 << 28) >> 28)}`;
      case "11x":
        return `${name} ${register(high)}`;
      case "10t":
        return `${name} ${label(at + ((high << 24) >> 24), "goto")}`;
      case "20t":
        return `${name} ${label(at + signed(1), "goto")}`;
      case "30t":
        return `${name} ${label(at + int(1), "goto")}`;
      case "22x":
        return `${name} ${register(high)}, ${register(units[at + 1])}`;
      case "32x":
        return `${name} ${register(units[at + 1])}, ${register(units[at + 2])}`;
      case "21t":
        return `${name} ${register(high)}, ${label(at + signed(1), "cond")}`;
      case "21s":
        return constant(BigInt(signed(1)));
      case "21ih":
        return constant(BigInt(signed(1) << 16));
      case "21lh":
        return constant(BigInt(signed(1)) << 48n);
      case "31i":
        return constant(BigInt(int(1)));
      case "51l": {
        const bits = [1, 2, 3, 4].reduce((sum, i) => sum | (BigInt(units[at + i]) << BigInt(16 * (i - 1))), 0n);
        return constant(BigInt.asIntN(64, bits));
      }
      case "21c":
        return `${name} ${register(high)}, ${reference(units[at + 1])}`;
      case "31c":
        return `${name} ${register(high)}, ${reference(int(1))}`;
      case "23x":
        return `${name} ${register(high)}, ${register(units[at + 1] & 0xff)}, ${register(units[at + 1] >> 8)}`;
      case "22b":
        return `${name} ${register(high)}, ${register(units[at + 1] & 0xff)}, ${literal(signed(1) >> 8)}`;
      case "22t":
        return `${name} ${register(low4)}, ${register(high4)}, ${label(at + signed(1), "cond")}`;
      case "22s":
        return `${name} ${register(low4)}, ${register(high4)}, ${literal(signed(1))}`;
      case "22c":
        return `${name} ${register(low4)}, ${register(high4)}, ${reference(units[at + 1])}`;
      case "31t": {
        const kind = { "fill-array-data": "array", "packed-switch": "pswitch_data", "sparse-switch": "sswitch_data" }[name];
        return `${name} ${register(high)}, ${label(at + int(1), kind)}`;
      }
      case "35c": {
        const packed = units[at + 2];
        const all = [packed & 0xf, (packed >> 4) & 0xf, (packed >> 8) & 0xf, packed >> 12, low4];
        return `${name} {${all.slice(0, high4).map(register).join(", ")}}, ${reference(units[at + 1])}`;
      }
      case "3rc": {
        const start = units[at + 2];
        // Named after the first one, also when only the rest are the method's inputs
        const offset = start >= firstInput ? firstInput : 0;
        const letter = start >= firstInput ? "p" : "v";
        const range = high ? `{${letter}${start - offset} .. ${letter}${start - offset + high - 1}}` : "{}";
        return `${name} ${range}, ${reference(units[at + 1])}`;
      }
    }
    throw new Error(`Unknown instruction layout: ${format}`);
  }

  addDebug(items, from, firstLine, firstInput, inputs) {
    const locals = [];
    inputs.forEach((input, i) => (locals[firstInput + i] = input));
    const register = (number) => (number >= firstInput ? `p${number - firstInput}` : `v${number}`);
    const text = (index) => (index < 0 ? null : this.dex.string(index));
    const about = ({ name = null, type = null, signature = null } = {}, before) => {
      if (name === null && type === null && signature === null) return "";
      const end = signature === null ? "" : `, ${quoted(signature)}`;
      return `${before}${name === null ? "null" : quoted(name)}:${type === null ? "V" : type}${end}`;
    };
    let at = 0;
    let line = firstLine;
    const add = (order, content) => items.push({ at, order, lines: [content] });
    for (;;) {
      const code = from.byte();
      switch (code) {
        case 0:
          return;
        case 1:
          at += from.unsigned();
          break;
        case 2:
          line += from.signed();
          break;
        case 3:
        case 4: {
          const number = from.unsigned();
          const name = text(from.optional());
          const typeIndex = from.optional();
          const local = { name, type: typeIndex < 0 ? null : this.dex.type(typeIndex), signature: code === 4 ? text(from.optional()) : null };
          locals[number] = local;
          add(ORDER.LOCAL, `.local ${register(number)}${about(local, ", ")}`);
          break;
        }
        case 5: {
          const number = from.unsigned();
          const local = locals[number];
          const ended = local && local.ended;
          add(ORDER.LOCAL, `.end local ${register(number)}${about(ended ? undefined : local, "    # ")}`);
          if (!ended) locals[number] = { ...local, ended: true };
          break;
        }
        case 6: {
          const number = from.unsigned();
          add(ORDER.LOCAL, `.restart local ${register(number)}${about(locals[number], "    # ")}`);
          locals[number] = { ...locals[number], ended: false };
          break;
        }
        case 7:
        case 8:
          add(ORDER.PROLOGUE, ".prologue");
          break;
        case 9: {
          const name = text(from.optional());
          add(ORDER.SOURCE, name === null ? ".source" : `.source ${quoted(name)}`);
          break;
        }
        default:
          at += Math.floor((code - 10) / 15);
          line += ((code - 10) % 15) - 4;
          add(ORDER.LINE, `.line ${line >>> 0}`);
      }
    }
  }
}

function compareText(a, b) {
  return a < b ? -1 : a > b ? 1 : 0;
}
