// Makes Aliucord's changes to Discord's own code: writes the classes they
// change as text, changes the text as the patches say and makes a dex file of
// the result. Used after dex.js, disassemble.js, assemble.js, dex-writer.js and zip.js.
"use strict";

// What a patch file ("unified diff") changes, as { at, lines: [sign, text][] }
function readPatch(text) {
  const changes = [];
  let left = { old: 0, new: 0 };
  for (const line of text.replace(/\r\n/g, "\n").replace(/\n+$/, "").split("\n")) {
    if (left.old > 0 || left.new > 0) {
      const sign = line[0] || " ";
      if (sign === "\\") continue;
      if (!" +-".includes(sign)) throw new Error("the patch is damaged");
      if (sign !== "+") left.old--;
      if (sign !== "-") left.new--;
      changes[changes.length - 1].lines.push([sign, line.slice(1)]);
      continue;
    }
    const match = /^@@ -(\d+)(?:,(\d+))? \+\d+(?:,(\d+))? @@/.exec(line);
    if (!match) continue;
    const [, start, before = "1", after = "1"] = match;
    left = { old: Number(before), new: Number(after) };
    // Where nothing is replaced, the number is of the line before
    changes.push({ at: Number(start) - (left.old ? 1 : 0), lines: [] });
  }
  if (!changes.length || left.old > 0 || left.new > 0) throw new Error("the patch is damaged");
  return changes;
}

// Every line a patch mentions has to be exactly where it says, or nothing is changed
function applyPatch(lines, changes) {
  const result = [];
  let from = 0;
  for (const change of changes) {
    if (change.at < from) throw new Error("the patch is damaged");
    while (from < change.at) result.push(lines[from++]);
    for (const [sign, text] of change.lines) {
      if (sign === "+") {
        result.push(text);
        continue;
      }
      if (lines[from] !== text) throw new Error(`line ${from + 1} isn't what the patch expects`);
      if (sign === " ") result.push(text);
      from++;
    }
  }
  while (from < lines.length) result.push(lines[from++]);
  return result;
}

// patches: the bytes of Aliucord's patches.zip
// discordDex: functions that each give the bytes of one of Discord's dex files.
// They're called one after the other, so only one is in memory at a time.
async function makePatchedDex(patches, discordDex) {
  const zip = await ZipReader.open(new Blob([patches]));
  const waiting = new Map();
  for (const entry of zip.entries) {
    if (!entry.name.endsWith(".patch")) continue;
    waiting.set(`L${entry.name.slice(0, -".patch".length)};`, new TextDecoder().decode(await zip.bytes(entry)));
  }
  if (!waiting.size) throw new Error("Aliucord's patches are empty.");

  const classes = [];
  for (const read of discordDex) {
    if (!waiting.size) break;
    const dex = new DexFile(await read());
    const disassembler = new Disassembler(dex);
    for (const [type, index] of dex.findClasses(waiting.keys())) {
      try {
        const lines = applyPatch(disassembler.lines(index), readPatch(waiting.get(type)));
        classes.push(new Assembler(lines.join("\n")).class());
      } catch (error) {
        throw new Error(`Aliucord's change to ${type} failed: ${error.message}`);
      }
      waiting.delete(type);
    }
  }
  if (waiting.size) throw new Error(`Discord has no ${[...waiting.keys()].join(", ")}.`);
  return new DexWriter(classes).write();
}
