// The startup crash fix: a changed liblsplant.so in place of Aliuhook's own. The
// files are in startup-fix/, with their source and license. Used after parts.js.
"use strict";

// The Aliuhook that the files are made for. They may not fit another one.
const FIXED_ALIUHOOK = "1.1.4";
const FIXED_LIBRARIES = {
  "arm64-v8a": "6f478d14a55dadca02e80ffc06e8984b54e26d80a6c1dc152a2794f77b556667",
  "armeabi-v7a": "d14e9aafb98837610ecce80d12e624363fedfc501392ebf3f0107e7e0d72b9e1",
  "x86": "fcae082d1104c97cbbfff494f4f28fbac1ffa686b0aa280939071b7b575608b3",
  "x86_64": "048df41ea47c2c196e709eba194bc8e9e81b7aeb7ff2affdcc3aa043cc3d71f8",
};

// False when Aliucord uses another Aliuhook by now: then the APK is made without
// the fix, since it's on by default and nobody could make one otherwise.
async function addStartupFix(parts, abi) {
  if (parts.versions.aliuhook !== FIXED_ALIUHOOK) return false;
  const library = await fetchBytes(`startup-fix/${abi}.so`);
  if (new Sha256().update(library).hex() !== FIXED_LIBRARIES[abi]) {
    throw new Error("The downloaded startup crash fix is damaged.");
  }
  parts.libraries.set(`lib/${abi}/liblsplant.so`, library);
  return true;
}
