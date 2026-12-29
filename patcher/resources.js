// The parts of Discord's APK that icons.js and certificates.js change, read only
// once and only when needed. Used after zip.js, axml.js, manifest.js and arsc.js.
"use strict";

const RESOURCE_TABLE = "resources.arsc";

class AppResources {
  constructor(zip) {
    this.zip = zip;
    this.changed = new Map();
  }

  read(name) {
    const entry = this.zip.find(name);
    if (!entry) throw new Error(`Discord's APK has no ${name}.`);
    return this.zip.bytes(entry);
  }

  change(name, bytes) {
    this.changed.set(name, [bytes]);
  }

  async table() {
    if (!this.arsc) this.arsc = new ResourceTable(await this.read(RESOURCE_TABLE));
    return this.arsc;
  }

  // The resource an attribute of the manifest's application points to
  async idOf(name) {
    if (!this.application) {
      const nodes = readAxml(await this.read("AndroidManifest.xml"));
      this.application = nodes.find((node) => node.kind === "start" && node.name === "application");
    }
    const attribute = attributeOf(this.application, name);
    if (!attribute || attribute.type !== VALUE_REFERENCE) throw new Error(`Discord's manifest has no ${name}.`);
    return attribute.value;
  }

  // The new and changed files by name, each as a list of pieces
  finish() {
    if (this.arsc && this.arsc.added.length) this.changed.set(RESOURCE_TABLE, this.arsc.pieces());
    return this.changed;
  }
}
