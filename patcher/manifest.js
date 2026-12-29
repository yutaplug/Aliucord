// Turns Discord's AndroidManifest.xml into Aliucord's. Has to end up with what
// Aliucord's Manager makes, or the app behaves differently. Used after axml.js.
"use strict";

const DISCORD_PACKAGE = "com.discord";
// Attributes' resource ids, from android.R.attr
const ATTR_LABEL = 0x01010001;
const ATTR_NAME = 0x01010003;
const ATTR_DEBUGGABLE = 0x0101000f;
const ATTR_VALUE = 0x01010024;
const ATTR_EXTRACT_NATIVE_LIBS = 0x010104ea;
const ATTR_USE_EMBEDDED_DEX = 0x0101059e;
const ATTR_LEGACY_STORAGE = 0x01010603;
const ANDROID_10 = 29;
const ANDROID_12 = 31;

const ADDED_PERMISSIONS = [
  // For the Aliucord folder on Android 11 and newer
  "android.permission.MANAGE_EXTERNAL_STORAGE",
  // For Meta Quest headsets
  "horizonos.permission.HEADSET_CAMERA",
  "com.oculus.permission.PLAY_AUDIO_BACKGROUND",
  "com.oculus.permission.RECORD_AUDIO_BACKGROUND",
];

function attributeOf(node, name) {
  return node.attributes.find((attribute) => attribute.name === name);
}

function changeAttribute(node, name, type, value) {
  const attribute = attributeOf(node, name);
  if (attribute) Object.assign(attribute, { type, value, raw: null });
  return Boolean(attribute);
}

function setAttribute(node, name, id, type, value) {
  if (changeAttribute(node, name, type, value)) return;
  node.attributes.push({ ns: ANDROID_NS, name, id, raw: null, type, value });
}

function renamePackage(node, name, packageName) {
  const attribute = attributeOf(node, name);
  if (attribute && attribute.type === AXML_STRING) {
    attribute.value = attribute.value.replaceAll(DISCORD_PACKAGE, packageName);
  }
}

// An element with nothing in it
function element(line, name, ...attributes) {
  const start = { kind: "start", line, ns: null, name, attributes: [] };
  for (const attribute of attributes) setAttribute(start, ...attribute);
  return [start, { kind: "end", line, ns: null, name }];
}

// Where the element that starts at index is over
function endOf(nodes, index) {
  let depth = 0;
  for (let i = index; i < nodes.length; i++) {
    if (nodes[i].kind === "start") depth++;
    if (nodes[i].kind === "end" && --depth === 0) return i;
  }
  throw new Error("The manifest is damaged.");
}

function patchManifest(bytes, { packageName, appName, debuggable, sdk }) {
  const nodes = readAxml(bytes);
  const all = (name) => nodes.filter((node) => node.kind === "start" && node.name === name);
  const yes = 0xffffffff;

  const [manifest] = all("manifest");
  const [application] = all("application");
  const [usesSdk] = all("uses-sdk");
  if (!manifest || !application || !usesSdk || attributeOf(manifest, "package").value !== DISCORD_PACKAGE) {
    throw new Error("This isn't Discord's manifest.");
  }

  changeAttribute(manifest, "package", AXML_STRING, packageName);
  changeAttribute(manifest, "compileSdkVersion", AXML_INT, 23);
  changeAttribute(manifest, "compileSdkVersionCodename", AXML_STRING, "6.0-2438415");
  changeAttribute(usesSdk, "targetSdkVersion", AXML_INT, sdk >= ANDROID_12 ? 30 : 28);

  // Two apps can't have the same permission or provider, so Aliucord's get its
  // own names and it can be installed next to Discord
  for (const node of all("permission")) renamePackage(node, "name", packageName);
  for (const node of all("provider")) renamePackage(node, "authorities", packageName);
  for (const node of all("uses-permission")) {
    node.attributes = node.attributes.filter((attribute) => attribute.name !== "maxSdkVersion");
  }

  for (const node of [application, ...all("activity")]) changeAttribute(node, "label", AXML_STRING, appName);
  setAttribute(application, "extractNativeLibs", ATTR_EXTRACT_NATIVE_LIBS, AXML_BOOLEAN, 0);
  if (sdk >= ANDROID_10) {
    setAttribute(application, "requestLegacyExternalStorage", ATTR_LEGACY_STORAGE, AXML_BOOLEAN, yes);
    // Android then runs the dex files as they are instead of compiling them ahead
    setAttribute(application, "useEmbeddedDex", ATTR_USE_EMBEDDED_DEX, AXML_BOOLEAN, yes);
  }
  if (debuggable) setAttribute(application, "debuggable", ATTR_DEBUGGABLE, AXML_BOOLEAN, yes);

  // How the Manager recognizes an Aliucord with any package name
  nodes.splice(nodes.indexOf(application) + 1, 0, ...element(
    application.line,
    "meta-data",
    ["name", ATTR_NAME, AXML_STRING, "isAliucord"],
    ["value", ATTR_VALUE, AXML_BOOLEAN, yes],
  ));

  const storage = all("uses-permission")
    .find((node) => attributeOf(node, "name").value === "android.permission.WRITE_EXTERNAL_STORAGE");
  if (!storage) throw new Error("The manifest has no storage permission.");
  nodes.splice(endOf(nodes, nodes.indexOf(storage)) + 1, 0, ...ADDED_PERMISSIONS.flatMap(
    (permission) => element(storage.line, "uses-permission", ["name", ATTR_NAME, AXML_STRING, permission]),
  ));

  return writeAxml(nodes);
}
