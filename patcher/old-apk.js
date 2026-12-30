// Reads what an update needs from the Aliucord that's installed: its signing
// key, as Android only updates an app that's signed with the same one, and its
// names and icon. Used after zip.js, manifest.js, keystore.js and icons.js.
"use strict";

const KEYSTORE_NAME = "aliucord.keystore";
// Keys are under 4 KB
const BIGGEST_KEYSTORE = 65536;

// file is an old Aliucord APK, or a key that was saved. Gives { key }, and for
// an APK packageName, appName, icon, iconShape and separateFolder too. icon is null
// for one this can't make.
async function readOld(file) {
  const start = new Uint8Array(await file.slice(0, 4).arrayBuffer());
  const isZip = start.length === 4 && viewOf(start).getUint32(0, true) === LOCAL_HEADER;
  if (!isZip) {
    if (file.size > BIGGEST_KEYSTORE) throw new Error("This is neither an APK nor a key.");
    return { key: await readKeystore(new Uint8Array(await file.arrayBuffer())) };
  }

  const zip = await ZipReader.open(file);
  const saved = zip.find(KEYSTORE_NAME);
  const manifest = zip.find("AndroidManifest.xml");
  if (!saved || !manifest || saved.size > BIGGEST_KEYSTORE) {
    throw new Error("This APK has no key in it. If it's an Aliucord made by an old Manager, see below how to get its key.");
  }
  const key = await readKeystore(await zip.bytes(saved));
  const nodes = readAxml(await zip.bytes(manifest));
  const textOf = (element, name) => {
    const node = nodes.find((item) => item.kind === "start" && item.name === element);
    const attribute = node && attributeOf(node, name);
    return attribute && attribute.type === AXML_STRING ? attribute.value : null;
  };
  return {
    key,
    packageName: textOf("manifest", "package"),
    appName: textOf("application", "label"),
    ...(await oldOptions(zip)),
  };
}

// Older ones have no such file or another format, and that isn't worth failing for
async function oldOptions(zip) {
  let info;
  try {
    info = JSON.parse(new TextDecoder().decode(await zip.bytes(zip.find("aliucord.json"))));
  } catch {
    return { icon: null, iconShape: "launcher", separateFolder: false };
  }
  return {
    icon: oldIcon(info),
    iconShape: ICON_SHAPES.includes(info?.iconShape) ? info.iconShape : "launcher",
    separateFolder: info?.separateFolder === true,
  };
}

function oldIcon(info) {
  try {
    const { type, color } = info.options.iconReplacement;
    const icon = type === "color" ? { type, color } : { type };
    checkIcon(icon);
    return icon;
  } catch {
    return null;
  }
}
