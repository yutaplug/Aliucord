// Where a big file goes while it's written piece by piece. Used in a worker.
// Both kinds have append(bytes), which copies the bytes, so the caller can use
// the same buffer again, and finish(type), which gives the whole as a Blob.
"use strict";

const STORAGE_FOLDER = "aliucord-patcher";

// The site's private files on the phone's storage. Only on https and localhost.
class DiskFile {
  static async create(name) {
    const root = await navigator.storage.getDirectory();
    const folder = await root.getDirectoryHandle(STORAGE_FOLDER, { create: true });
    const file = new DiskFile();
    file.handle = await folder.getFileHandle(name, { create: true });
    file.access = await file.handle.createSyncAccessHandle();
    file.length = 0;
    await file.access.truncate(0);
    return file;
  }

  async append(bytes) {
    const written = this.access.write(bytes, { at: this.length });
    if (written !== bytes.length) throw new Error("There isn't enough free space on this device.");
    this.length += written;
  }

  async finish(type) {
    // Older Chromes return promises here
    await this.access.flush();
    await this.close();
    const file = await this.handle.getFile();
    return file.slice(0, file.size, type);
  }

  async close() {
    if (this.access) await this.access.close();
    this.access = null;
  }

  async remove() {
    await this.close();
    const root = await navigator.storage.getDirectory();
    const folder = await root.getDirectoryHandle(STORAGE_FOLDER);
    await folder.removeEntry(this.handle.name);
  }
}

// Many small Blobs. The browser decides whether they're in memory or on disk.
class BlobFile {
  static async create() {
    const file = new BlobFile();
    file.parts = [];
    file.length = 0;
    return file;
  }

  async append(bytes) {
    this.parts.push(new Blob([bytes]));
    this.length += bytes.length;
  }

  async finish(type) {
    const blob = new Blob(this.parts, { type });
    this.parts = [];
    return blob;
  }

  async close() {
    this.parts = [];
  }

  async remove() {
    this.parts = [];
  }
}

// Deletes what earlier runs left on the phone, whichever kind the next one uses.
async function clearDisk() {
  if (!navigator.storage || !navigator.storage.getDirectory) return;
  try {
    const root = await navigator.storage.getDirectory();
    await root.removeEntry(STORAGE_FOLDER, { recursive: true });
  } catch (error) {
    // Nothing there, or private files are refused here
    if (error.name !== "NotFoundError" && error.name !== "SecurityError") throw error;
  }
}

// Whether DiskFile works here. Some browsers have it but refuse it, for example
// in private tabs, so this tries it.
async function diskWorks() {
  try {
    const file = await DiskFile.create("try");
    await file.append(new Uint8Array(1));
    await file.close();
    await clearDisk();
    return true;
  } catch (error) {
    return false;
  }
}
