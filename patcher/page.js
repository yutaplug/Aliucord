// The patcher page: what's picked, the progress and the result. The work itself
// is in patch-worker.js, so the page stays usable.
"use strict";

const byId = (id) => document.getElementById(id);
const form = byId("form");
const ALIUCORD_COLOR = "#00c853";
const DISCORD_ICON_COLOR = "#5865f2";
const STEPS = { download: "Downloading Discord", build: "Making your Aliucord" };

// The "?v=" that index.html loads this with, for the other scripts too: browsers
// keep files for a while, and old ones don't fit a new page.
const VERSION = new URL(document.currentScript.src).search;

let worker = null;
// "", "reading" (the old APK) or "making"
let busy = "";
let oldFile = null;
let hasOldKey = false;
// Whether the old APK's name and icon go into the form
let fillsIn = true;
// What this browser saved about the picked one, when it isn't from a file
let savedItem = null;
// The Android version, when the browser told it
let foundSdk = null;
let screenLock = null;

const isUpdate = () => form.elements.kind.value === "update";

function startWorker() {
  if (worker) worker.terminate();
  worker = new Worker(`patch-worker.js${VERSION}`);
  worker.onmessage = ({ data }) => handlers[data.type](data);
  worker.onerror = () => {
    worker = null;
    handlers.failed({ message: "Something went wrong in your browser. Load this page again and retry." });
  };
}

function showError(message) {
  byId("error").textContent = message;
  byId("error").hidden = !message;
  if (message) byId("error").scrollIntoView({ block: "center" });
}

function setBusy(what) {
  busy = what;
  const isMaking = what === "making";
  for (const part of form.querySelectorAll("fieldset")) part.disabled = isMaking;
  byId("make").disabled = Boolean(what);
  byId("working").hidden = !isMaking;
  keepScreenOn(isMaking);
}

// Android stops a page's work when the screen turns off
async function keepScreenOn(on) {
  if (screenLock) screenLock.release().catch(() => {});
  screenLock = null;
  if (!on || !navigator.wakeLock) return;
  try {
    const lock = await navigator.wakeLock.request("screen");
    if (busy === "making") screenLock = lock;
    else await lock.release();
  } catch (error) {
    // Refused with a low battery, for example. It works without.
  }
}

function setProgress(part) {
  byId("filled").style.transform = `scaleX(${part})`;
  byId("filled").parentElement.setAttribute("aria-valuenow", Math.floor(part * 100));
}

function setText(id, text) {
  if (byId(id).textContent !== text) byId(id).textContent = text;
}

function showLook() {
  const colors = { green: ALIUCORD_COLOR, original: DISCORD_ICON_COLOR, own: byId("color").value };
  byId("icon").style.setProperty("--icon", colors[form.elements.icon.value]);
  byId("icon").classList.toggle("rounded", form.elements.shape.value === "rounded");
  byId("icon-name").textContent = byId("app-name").value;
}

function pickedIcon() {
  const picked = form.elements.icon.value;
  if (picked === "original") return { type: "original" };
  return { type: "color", color: `ff${(picked === "own" ? byId("color").value : ALIUCORD_COLOR).slice(1)}` };
}

function showKind() {
  byId("old-part").hidden = !isUpdate();
  // An update with another package name would be a second app
  byId("package").readOnly = isUpdate() && hasOldKey && byId("package").dataset.fromApk === "yes";
}

// Lists the Aliucords made in this browser, with the given one picked
function listSaved(key) {
  const items = savedKeys();
  const options = items.map(({ key: value, appName, packageName, madeAt }) =>
    new Option(`${appName} (${packageName}), ${new Date(madeAt).toLocaleDateString()}`, value));
  byId("saved").replaceChildren(...options, new Option("Another one, from its APK or key", ""));
  byId("saved").value = items.some((item) => item.key === key) ? key : "";
  showSource();
}

function showSource() {
  const isSaved = byId("saved").value !== "";
  byId("saved-part").hidden = byId("saved").options.length < 2;
  byId("file-part").hidden = byId("old-help").hidden = isSaved;
  byId("forget").hidden = !isSaved;
}

// Takes the key of what's picked in the list, or of the picked file
function pickSaved() {
  savedItem = savedKeys().find(({ key }) => key === byId("saved").value) || null;
  if (savedItem) oldFile = keyToFile(savedItem.key);
  else [oldFile = null] = byId("old").files;
  showSource();
  readOldFile(true);
}

async function remember(keyFile) {
  const key = await keyToText(keyFile);
  const isSaved = rememberKey({
    key,
    packageName: byId("package").value.trim(),
    appName: byId("app-name").value.trim(),
    icon: pickedIcon(),
    iconShape: form.elements.shape.value,
    separateFolder: byId("separate-folder").checked,
    sdk: byId("sdk").value,
    abi: byId("abi").value,
    madeAt: Date.now(),
  });
  byId("remembered").hidden = !isSaved;
  listSaved(isSaved ? key : "");
  // Loads the key again when it's updated next, as a new one was made for this
  hasOldKey = false;
  savedItem = null;
}

function offer(id, file, name) {
  const link = byId(id);
  if (link.href) URL.revokeObjectURL(link.href);
  link.href = URL.createObjectURL(file);
  link.download = name;
}

const handlers = {
  progress({ step, done, total }) {
    const part = done / total;
    const amount = step === "download"
      ? `${Math.floor(done / 1e6)} of ${Math.floor(total / 1e6)} MB`
      : `${Math.floor(part * 100)}%`;
    setText("step", `${STEPS[step]}: ${amount}`);
    // Nearly all of the time is the download
    setProgress(step === "download" ? part * 0.9 : 0.9 + part * 0.1);
  },

  old(found) {
    const { packageName, appName, icon, iconShape, separateFolder } = savedItem || found;
    hasOldKey = true;
    if (savedItem && fillsIn) {
      byId("abi").value = savedItem.abi;
      if (!foundSdk) byId("sdk").value = savedItem.sdk;
      showProcessorWarning();
    }
    if (packageName) {
      byId("package").value = packageName;
      byId("package").dataset.fromApk = "yes";
      if (fillsIn) byId("app-name").value = appName || "Aliucord";
      if (fillsIn && icon) pickIcon(icon);
      if (fillsIn) form.elements.shape.value = iconShape || "launcher";
      if (fillsIn) byId("separate-folder").checked = Boolean(separateFolder);
    }
    let text = "This is a key. Check that the package name below is the one of the Aliucord you have.";
    if (packageName) text = `Found the key of ${appName || packageName}.`;
    if (savedItem) text = "Ready to update. Everything below is as you picked it last time.";
    if (packageName && !icon) text += " Its icon can't be kept, so pick a color.";
    byId("old-status").textContent = text;
    byId("old-status").className = "good";
    if (!packageName) byId("package-part").open = true;
    setBusy("");
    showKind();
    showLook();
  },

  done({ file, keyFile, leftOutFix }) {
    setBusy("");
    byId("no-fix").hidden = !leftOutFix;
    form.hidden = true;
    const name = byId("app-name").value.replace(/[^\w -]/g, "").trim() || "Aliucord";
    offer("save", file, `${name}.apk`);
    offer("save-key", keyFile, `${name}.keystore`);
    byId("install-step").textContent = isUpdate()
      ? "Install it over the Aliucord you have. Don't uninstall that one, or you'll have to log in again."
      : "Install it. If Play Protect warns about it, that's because it isn't from the Play Store.";
    byId("first-step").hidden = isUpdate();
    remember(keyFile);
    byId("result").hidden = false;
    byId("result-title").focus();
  },

  failed({ message }) {
    const wasReading = busy === "reading";
    setBusy("");
    // Its field may be folded away
    if (message.startsWith("The package name")) byId("package-part").open = true;
    if (wasReading) {
      hasOldKey = false;
      byId("old-status").textContent = message;
      byId("old-status").className = "error";
    } else {
      showError(message);
    }
  },
};

function pickIcon({ type, color }) {
  const hex = color ? `#${color.slice(2)}` : null;
  if (type === "original") form.elements.icon.value = "original";
  else if (hex === ALIUCORD_COLOR) form.elements.icon.value = "green";
  else {
    form.elements.icon.value = "own";
    byId("color").value = hex;
  }
}

function readOldFile(isNew) {
  hasOldKey = false;
  fillsIn = isNew;
  delete byId("package").dataset.fromApk;
  byId("old-status").textContent = "";
  if (oldFile) {
    if (!worker) startWorker();
    byId("old-status").textContent = "Reading it…";
    byId("old-status").className = "muted";
    setBusy("reading");
    worker.postMessage({ type: "old", file: oldFile });
  }
  showKind();
}

// Gives the problem and the field it's about, or null
function problem() {
  if (isUpdate() && !hasOldKey) return ["Pick the APK of the Aliucord you have, or its key.", "old"];
  if (!byId("sdk").value) return ["Choose your phone's Android version. It's in your phone's settings, under About phone.", "sdk"];
  if (!byId("abi").value) return ["Choose the processor. Nearly every phone has 64-bit ARM, and WSA has 64-bit x86.", "abi"];
  if (!byId("app-name").value.trim()) return ["Give the app a name.", "app-name"];
  return null;
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  if (busy) return;
  const found = problem();
  showError(found ? found[0] : "");
  if (found) {
    byId(found[1]).focus();
    return;
  }
  if (!worker) startWorker();
  setBusy("making");
  setText("step", "Getting ready");
  setProgress(0);
  byId("working").scrollIntoView({ block: "center" });
  byId("step").focus({ preventScroll: true });
  worker.postMessage({
    type: "build",
    options: {
      abi: byId("abi").value,
      sdk: Number(byId("sdk").value),
      packageName: byId("package").value.trim(),
      appName: byId("app-name").value.trim(),
      debuggable: false,
      icon: pickedIcon(),
      iconShape: form.elements.shape.value,
      startupFix: byId("startup-fix").checked,
      separateFolder: byId("separate-folder").checked,
      newKey: !isUpdate(),
    },
  });
});

byId("cancel").onclick = () => {
  setBusy("");
  // The key went with the old worker. What was changed in the form since stays.
  startWorker();
  if (hasOldKey) readOldFile(false);
  byId("make").focus();
};

byId("again").onclick = () => {
  byId("result").hidden = true;
  form.hidden = false;
  if (isUpdate()) pickSaved();
  form.querySelector("input").focus();
};

byId("old").onchange = byId("saved").onchange = () => {
  showError("");
  pickSaved();
};
byId("forget").onclick = () => {
  const { appName } = savedKeys().find(({ key }) => key === byId("saved").value);
  if (!confirm(`Forget the key of ${appName}? You can only update that one with its APK or saved key then.`)) return;
  forgetKey(byId("saved").value);
  listSaved((savedKeys()[0] || {}).key);
  pickSaved();
};
for (const input of form.querySelectorAll("[name=kind]")) {
  input.onchange = () => {
    showError("");
    showKind();
    if (isUpdate() && !hasOldKey && !busy) pickSaved();
  };
}
byId("color").oninput = byId("color").onclick = () => {
  form.elements.icon.value = "own";
  showLook();
};
form.addEventListener("input", showLook);

window.addEventListener("beforeunload", (event) => {
  if (busy !== "making") return;
  event.preventDefault();
  event.returnValue = "";
});
document.addEventListener("visibilitychange", () => {
  // Android takes the lock away when another app is opened
  if (!document.hidden && busy === "making") keepScreenOn(true);
});

// Chrome doesn't tell the processor on Android, but it shows in how it computes:
// infinity minus infinity gives a NaN with a minus sign on x86, and without on ARM.
function isX86() {
  const number = new Float32Array([Infinity]);
  number[0] -= number[0];
  return new Uint8Array(number.buffer)[3] === 0xff;
}

// An ARM Aliucord installs on x86 devices that translate ARM apps, like WSA,
// but crashes while it opens: its hooks can't work through the translation.
function showProcessorWarning() {
  const isWrong = /Android/.test(navigator.userAgent) && isX86() && byId("abi").value.startsWith("arm");
  byId("abi-warning").hidden = !isWrong;
}

// What this browser says about the phone. Newer Chromes hide it from the user
// agent and tell it when asked, but never the processor on Android.
async function detectPhone() {
  const agent = navigator.userAgent;
  if (!/Android/.test(agent)) {
    return { note: "This isn't an Android phone, so pick what your phone has. Most have 64-bit ARM. For WSA, pick 64-bit x86." };
  }
  let version = Number((/Android (\d+)/.exec(agent) || [])[1]);
  if (navigator.userAgentData && navigator.userAgentData.getHighEntropyValues) {
    const values = await navigator.userAgentData.getHighEntropyValues(["platformVersion"]).catch(() => ({}));
    version = parseInt(values.platformVersion, 10) || 0;
  } else if (version === 10) {
    // Some browsers say 10 for every version
    version = 0;
  }
  if (version && version < 7) return { tooOld: true };
  const system = navigator.platform || "";
  let abi = "arm64-v8a";
  let certainty = "The processor is a guess, and right for nearly every phone.";
  if (isX86()) {
    abi = /i[3-6]86/.test(system) ? "x86" : "x86_64";
    certainty = "It has an x86 processor, so don't pick ARM.";
  } else if (/armv7/.test(system)) {
    abi = "armeabi-v7a";
  }
  const sdk = [[12, 31], [11, 30], [10, 29], [9, 28], [8, 26], [7, 24]].find(([from]) => version >= from);
  const start = sdk ? `This phone has Android ${version}.` : "Your browser doesn't tell the Android version, so pick it.";
  return { sdk: sdk && sdk[1], abi, note: `${start} ${certainty}` };
}

// What's missing in this browser, or ""
function missing() {
  if (!window.isSecureContext) return "This page only works over https.";
  try {
    new DecompressionStream("deflate-raw");
    if (crypto.subtle && window.Worker) return "";
  } catch (error) {
    // Told below
  }
  return "Your browser is too old for this. Update it, or use Chrome 103 or newer.";
}

function refuse(message) {
  byId("unsupported").textContent = message;
  byId("unsupported").hidden = false;
  form.hidden = true;
}

const lacks = missing();
if (lacks) {
  refuse(lacks);
} else {
  startWorker();
  // Browsers keep what was picked when the page is loaded again, but not the file's key
  byId("old").value = "";
  listSaved("");
  showKind();
  showLook();
  detectPhone().then(({ sdk, abi, note, tooOld }) => {
    if (tooOld) {
      refuse("This needs Android 7 or newer.");
      return;
    }
    foundSdk = sdk;
    if (sdk) byId("sdk").value = sdk;
    if (abi) byId("abi").value = abi;
    byId("phone-note").textContent = note;
    showProcessorWarning();
    // Whoever made one here before most likely comes back to update it
    const [newest] = savedKeys();
    if (!newest) return;
    form.elements.kind.value = "update";
    listSaved(newest.key);
    pickSaved();
  });
  byId("abi").addEventListener("change", showProcessorWarning);
}
