// Makes the APK.
//
// Takes { type: "old", file } to read an installed Aliucord's APK or saved key,
// and { type: "build", options }. A build uses the old key, unless its options
// say newKey.
"use strict";

importScripts(...[
  "sha256.js", "storage.js", "download.js", "zip.js", "signing.js",
  "axml.js", "manifest.js", "des.js", "keystore.js", "parts.js", "startup-fix.js",
  "dex.js", "disassemble.js", "assemble.js", "dex-writer.js", "code-patches.js", "separate-folder.js",
  "arsc.js", "resources.js", "icons.js", "certificates.js", "old-apk.js",
].map((name) => name + location.search)); // the page's version, see page.js

// 16 KB pages need more than the usual 4 KB
const LIBRARY_ALIGNMENT = 16384;
// Discord's own signature and Google Play's stamp, which don't fit the new APK
const OLD_SIGNATURE = /^META-INF\/([^/]+\.(SF|RSA|DSA|EC)|MANIFEST\.MF)$|^stamp-cert-sha256$/i;
const DEX = /^classes(\d*)\.dex$/;
// The Manager that this does the same as. Aliucord shows it in its debug info.
const MANAGER_VERSION = "1.3.0";

function progress(step, done, total) {
  postMessage({ type: "progress", step, done, total });
}

// The dex files in their new order. Android takes a class from the first one that
// has it, so what replaces Discord's classes goes first. The Discord files in its
// way move behind the rest of Discord's, and what only adds classes is last.
function orderDex(discord, first, last) {
  return [...first, ...discord.slice(first.length), ...discord.slice(0, first.length), ...last];
}

// What Aliucord and its Manager read back from the APK
function metadata(options, versions) {
  return JSON.stringify({
    customManager: true,
    // Only for this page: the Manager ignores them
    separateFolder: options.separateFolder,
    iconShape: options.iconShape,
    managerVersion: MANAGER_VERSION,
    aliuhookVersion: versions.aliuhook,
    injectorVersion: versions.injector,
    patchesVersion: versions.patches,
    kotlinVersion: versions.kotlin,
    options: {
      appName: options.appName,
      packageName: options.packageName,
      debuggable: options.debuggable,
      iconReplacement: options.icon,
    },
  });
}

async function changedResources(zip, { certificates }, options) {
  const resources = new AppResources(zip);
  await changeIcons(resources, options);
  if (certificates) await addCertificates(resources, certificates);
  return resources.finish();
}

async function build(source, target, parts, options, key) {
  const { abi } = options;
  const zip = await ZipReader.open(source);
  if (!zip.entries.some((entry) => entry.name.startsWith(`lib/${abi}/`))) {
    throw new Error(`Discord has no version for ${abi}.`);
  }
  const changed = await changedResources(zip, parts, options);
  const apk = new ApkFile(target);
  const writer = new ZipWriter(apk);
  let nextReport = 0;
  for (const entry of zip.entries) {
    if (entry.headerAt >= nextReport) {
      progress("build", entry.headerAt, source.size);
      nextReport = entry.headerAt + PIECE;
    }
    const { name } = entry;
    if (OLD_SIGNATURE.test(name) || DEX.test(name) || parts.libraries.has(name)) continue;
    if (name === "AndroidManifest.xml") {
      await writer.addStored(name, patchManifest(await zip.bytes(entry), options));
    } else if (name.startsWith("lib/")) {
      if (name.startsWith(`lib/${abi}/`)) await writer.copyStored(zip, entry, LIBRARY_ALIGNMENT);
    } else if (changed.has(name)) {
      await writer.addPieces(name, changed.get(name));
      // The resource table is big, and not needed anymore
      changed.delete(name);
    } else if (name === RESOURCE_TABLE) {
      await writer.copyStored(zip, entry, 4);
    } else {
      await writer.copy(zip, entry);
    }
  }
  // What's left are the files Discord doesn't have
  for (const [name, pieces] of changed) await writer.addPieces(name, pieces);

  for (const [name, bytes] of parts.libraries) await writer.addStored(name, bytes, LIBRARY_ALIGNMENT);

  const number = (entry) => Number(DEX.exec(entry.name)[1] || 1);
  const discordDex = zip.entries.filter((entry) => DEX.test(entry.name)).sort((a, b) => number(a) - number(b));
  const patched = await makePatchedDex(parts.patches, discordDex.map((entry) => () => zip.bytes(entry)));
  const separate = options.separateFolder ? [await makeSeparateFolder(parts.injector, options.packageName)] : [];
  const dexFiles = orderDex(discordDex, [...separate, parts.injector, patched], [parts.aliuhook, parts.kotlin]);
  for (let i = 0; i < dexFiles.length; i++) {
    const nameBytes = new TextEncoder().encode(`classes${i ? i + 1 : ""}.dex`);
    const name = new TextDecoder().decode(nameBytes);
    if (dexFiles[i] instanceof Uint8Array) await writer.addStored(name, dexFiles[i]);
    else await writer.copyStored(zip, { ...dexFiles[i], name, nameBytes }, 4);
  }

  await writer.addStored("aliucord.json", new TextEncoder().encode(metadata(options, parts.versions)));
  await writer.addStored(KEYSTORE_NAME, key.keystore);
  await apk.sign(writer, key);
  progress("build", source.size, source.size);
}

// Android refuses to install an APK with a package name it doesn't like, and only says so then
function checkNames({ packageName, appName }) {
  if (packageName.length > 200 || !/^[a-z]\w*(\.[a-z]\w*)+$/i.test(packageName)) {
    throw new Error("The package name needs at least two parts with a dot between them, like com.aliucord. " +
      "Each starts with a letter, and has only the letters a to z, numbers and underscores.");
  }
  if (!appName.trim() || appName.length > 100) throw new Error("The app needs a name of up to 100 letters.");
}

// Two tabs would write over each other's files, so only one at a time may have
// them: the one that builds, until it closes, as the finished APK is one of them.
let leaveFolder = null;

async function takeFolder() {
  if (leaveFolder || !navigator.locks) return true;
  return new Promise((resolve, reject) => {
    navigator.locks.request(STORAGE_FOLDER, { ifAvailable: true }, (lock) => {
      resolve(Boolean(lock));
      return lock ? new Promise((leave) => (leaveFolder = leave)) : undefined;
    }).catch(reject);
  });
}

function giveFolderBack() {
  if (leaveFolder) leaveFolder();
  leaveFolder = null;
}

// Frees what an earlier visit left on the phone. A build tries this again, and
// tells when it fails.
const cleaned = takeFolder()
  .then((free) => (free ? clearDisk() : undefined))
  .catch(() => {})
  .then(giveFolderBack);

let oldKey = null;

async function openOld(file) {
  // A key read before must not stay when the next file turns out to be a wrong one
  oldKey = null;
  const { key, ...names } = await readOld(file);
  oldKey = key;
  postMessage({ type: "old", ...names });
}

async function newKey() {
  const key = await SigningKey.generate("Aliucord");
  key.keystore = await writeKeystore(key);
  return key;
}

// options: abi, sdk (the phone's Android as an API level), packageName, appName,
// debuggable, icon and iconShape (see icons.js), startupFix, separateFolder and newKey
async function run(options) {
  checkNames(options);
  checkIcon(options.icon);
  checkIconShape(options.iconShape);
  if (!options.newKey && !oldKey) throw new Error("An update needs the old APK or its key.");
  await cleaned;
  if (!(await takeFolder())) throw new Error("Another tab with this page is making an APK, or has one ready. Close that tab and try again.");
  const Storage = (await diskWorks()) ? DiskFile : BlobFile;
  const open = [];
  try {
    await clearDisk();
    const parts = await fetchParts(options.abi);
    const leftOutFix = options.startupFix && !(await addStartupFix(parts, options.abi));
    parts.certificates = await fetchCertificates(options.sdk);
    const original = await Storage.create("original.apk");
    open.push(original);
    await downloadTo(original, DISCORD, (done, total) => progress("download", done, total));
    const source = await original.finish(APK_TYPE);

    const startedAt = performance.now();
    const target = await Storage.create("aliucord.apk");
    open.push(target);
    const key = options.newKey ? await newKey() : oldKey;
    await build(source, target, parts, options, key);
    const file = await target.finish(APK_TYPE);
    // Room for saving the new one
    await original.remove();
    const keyFile = new Blob([key.keystore], { type: "application/octet-stream" });
    postMessage({ type: "done", file, keyFile, leftOutFix, seconds: (performance.now() - startedAt) / 1000 });
  } catch (error) {
    for (const file of open) await file.remove().catch(() => {});
    giveFolderBack();
    throw error;
  }
}

onmessage = async ({ data }) => {
  try {
    if (data.type === "old") await openOld(data.file);
    else await run(data.options);
  } catch (error) {
    console.error(error);
    const isFull = error.name === "QuotaExceededError";
    postMessage({ type: "failed", message: isFull ? "There isn't enough free space on this device." : error.message });
  }
};
