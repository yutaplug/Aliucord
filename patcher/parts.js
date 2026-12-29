// What Aliucord adds to Discord: Aliuhook (the hook library), the injector,
// Kotlin's library and the changes to Discord's own code, all from Aliucord's
// own servers. Used after download.js and zip.js.
"use strict";

const BUILDS_URL = "https://builds.aliucord.com";
const ALIUHOOK_URL = "https://maven.aliucord.com/releases/com/aliucord/Aliuhook";
const ALIUHOOK_LIBRARIES = ["libaliuhook.so", "libc++_shared.so", "liblsplant.so"];

// A small file, whole. Tries again when the connection breaks.
async function fetchBytes(url) {
  for (let attempt = 1; ; attempt++) {
    const stop = new AbortController();
    const timer = setTimeout(() => stop.abort(), STALL_MS);
    try {
      const response = await fetch(url, { cache: "no-cache", signal: stop.signal });
      if (!response.ok) throw new Error(`the server answered ${response.status}`);
      return new Uint8Array(await response.arrayBuffer());
    } catch (error) {
      if (attempt > MAX_RETRIES) throw new Error(`Download of ${url} failed: ${error.message}`);
      await wait(1000 * attempt);
    } finally {
      clearTimeout(timer);
    }
  }
}

async function fetchText(url) {
  return new TextDecoder().decode(await fetchBytes(url));
}

function version(text) {
  if (!/^\d+\.\d+\.\d+$/.test(text)) throw new Error("Aliucord's servers gave a version this can't read.");
  return text;
}

function checkDex(bytes, name) {
  if (new TextDecoder().decode(bytes.subarray(0, 4)) !== "dex\n" ||
      viewOf(bytes).getUint32(32, true) !== bytes.length) {
    throw new Error(`The downloaded ${name} is damaged.`);
  }
  return bytes;
}

async function fetchParts(abi) {
  const [data, releases] = await Promise.all([
    fetchText(`${BUILDS_URL}/data.json`).then(JSON.parse),
    fetchText(`${ALIUHOOK_URL}/maven-metadata.xml`),
  ]);
  if (data.versionCode !== "126021") throw new Error("Aliucord now uses another Discord version than this page.");
  const aliuhookVersion = version((/<release>(.+?)<\/release>/.exec(releases) || ["", ""])[1]);

  const aliuhookFile = `${ALIUHOOK_URL}/${aliuhookVersion}/Aliuhook-${aliuhookVersion}.aar`;
  const [aliuhook, aliuhookHash, injector, kotlin, patches] = await Promise.all([
    fetchBytes(aliuhookFile),
    fetchText(`${aliuhookFile}.sha256`),
    fetchBytes(`${BUILDS_URL}/Injector.dex`),
    fetchBytes(`${BUILDS_URL}/kotlin.dex`),
    fetchBytes(`${BUILDS_URL}/patches.zip`),
  ]);
  if (new Sha256().update(aliuhook).hex() !== aliuhookHash.trim()) {
    throw new Error("The downloaded Aliuhook is damaged.");
  }

  const aar = await ZipReader.open(new Blob([aliuhook]));
  const fromAar = (name) => {
    const entry = aar.find(name);
    if (!entry) throw new Error(`Aliuhook ${aliuhookVersion} has no ${name}.`);
    return aar.bytes(entry);
  };
  const libraries = new Map();
  for (const name of ALIUHOOK_LIBRARIES) libraries.set(`lib/${abi}/${name}`, await fromAar(`jni/${abi}/${name}`));

  return {
    libraries,
    aliuhook: checkDex(await fromAar("classes.dex"), "Aliuhook"),
    injector: checkDex(injector, "injector"),
    kotlin: checkDex(kotlin, "Kotlin library"),
    patches,
    versions: {
      patches: version(data.patchesVersion),
      aliuhook: aliuhookVersion,
      injector: version(data.injectorVersion),
      kotlin: version(data.kotlinVersion),
    },
  };
}
