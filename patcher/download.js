// Discord's APK, and downloading it in pieces. Used in a worker, after sha256.js.
"use strict";

const DISCORD = {
  url: "https://maven.aliucord.com/releases/com/discord/discord/126021/discord-126021.apk",
  size: 113688490,
  sha256: "e354d29388d2b85c134c731e2ed0525f5f97fb90691528c432584b9dee7e36f6",
};
const APK_TYPE = "application/vnd.android.package-archive";
const PIECE = 1024 * 1024;
const STALL_MS = 30000;
const MAX_RETRIES = 5;

function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// Hands the download to onBytes as it comes in. Goes on where it was when the
// connection breaks or nothing arrives for a while. Returns how often it did.
async function download({ url, size }, onBytes) {
  let done = 0;
  let retries = 0;
  let allRetries = 0;
  while (done < size) {
    const startedAt = done;
    const stop = new AbortController();
    let timer = setTimeout(() => stop.abort(), STALL_MS);
    let storageError = null;
    try {
      const response = await fetch(url, {
        // Or the browser keeps another copy of it in its cache
        cache: "no-store",
        signal: stop.signal,
        headers: done > 0 ? { Range: `bytes=${done}-` } : {},
      });
      if (response.status !== (done > 0 ? 206 : 200)) throw new Error(`the server answered ${response.status}`);
      const reader = response.body.getReader();
      for (;;) {
        const { done: ended, value } = await reader.read();
        if (ended) break;
        clearTimeout(timer);
        timer = setTimeout(() => stop.abort(), STALL_MS);
        if (done + value.length > size) throw new Error("the file is bigger than expected");
        try {
          await onBytes(value);
        } catch (error) {
          storageError = error;
          throw error;
        }
        done += value.length;
      }
      if (done < size) throw new Error("the download ended too early");
    } catch (error) {
      stop.abort();
      // Only the connection is worth another try, not a full storage
      if (storageError) throw storageError;
      retries = done > startedAt ? 1 : retries + 1;
      allRetries++;
      if (retries > MAX_RETRIES) throw new Error(`Download failed: ${error.message}`);
      await wait(1000 * retries);
    } finally {
      clearTimeout(timer);
    }
  }
  return allRetries;
}

// Collects small chunks into one PIECE-sized buffer, which is used again and again.
class Pieces {
  constructor(onPiece) {
    this.buffer = new Uint8Array(PIECE);
    this.used = 0;
    this.onPiece = onPiece;
  }

  async add(bytes) {
    let at = 0;
    while (at < bytes.length) {
      const count = Math.min(PIECE - this.used, bytes.length - at);
      this.buffer.set(bytes.subarray(at, at + count), this.used);
      this.used += count;
      at += count;
      if (this.used === PIECE) await this.flush();
    }
  }

  async flush() {
    if (this.used === 0) return;
    await this.onPiece(this.buffer.subarray(0, this.used));
    this.used = 0;
  }
}

// Downloads to a file of storage.js and checks it.
async function downloadTo(file, wanted, onProgress) {
  const hash = new Sha256();
  const pieces = new Pieces(async (bytes) => {
    hash.update(bytes);
    await file.append(bytes);
    onProgress(file.length, wanted.size);
  });
  const retries = await download(wanted, (bytes) => pieces.add(bytes));
  await pieces.flush();
  if (hash.hex() !== wanted.sha256) throw new Error("The downloaded file isn't the right one.");
  return retries;
}
