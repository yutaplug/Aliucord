// The Aliucords made in this browser: each one's key and what was picked for it,
// so an update needs no file. They stay in the browser's storage for this site.
"use strict";

const SAVED_KEYS = "aliucord-patcher-keys";
const MOST_SAVED = 8;

// Newest first: { key (Base64), packageName, appName, icon, roundIcon, separateFolder, sdk, abi, madeAt }
function savedKeys() {
  try {
    const saved = JSON.parse(localStorage.getItem(SAVED_KEYS));
    return Array.isArray(saved) ? saved.filter((item) => item && item.key && item.packageName) : [];
  } catch (error) {
    return [];
  }
}

// False when the browser doesn't keep it, as in some private windows
function storeKeys(items) {
  try {
    localStorage.setItem(SAVED_KEYS, JSON.stringify(items.slice(0, MOST_SAVED)));
    return true;
  } catch (error) {
    return false;
  }
}

function rememberKey(item) {
  return storeKeys([item, ...savedKeys().filter(({ key }) => key !== item.key)]);
}

function forgetKey(key) {
  return storeKeys(savedKeys().filter((item) => item.key !== key));
}

async function keyToText(file) {
  return btoa(String.fromCharCode(...new Uint8Array(await file.arrayBuffer())));
}

function keyToFile(text) {
  return new Blob([Uint8Array.from(atob(text), (letter) => letter.charCodeAt(0))]);
}
