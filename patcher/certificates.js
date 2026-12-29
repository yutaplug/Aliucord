// Android 7 is too old to know the certificates many servers use now, so the app
// gets its own copies of them, or Discord and Aliucord couldn't connect. They're
// in certificates/, from https://pki.goog and https://letsencrypt.org. Used
// after axml.js, arsc.js, resources.js, icons.js and parts.js.
"use strict";

const CERTIFICATES = [
  "isrg_root_x1", "isrg_root_x2",
  "gts_root_r1", "gts_root_r2", "gts_root_r3", "gts_root_r4", "globalsign_root_r4",
];

// null when the phone doesn't need them
async function fetchCertificates(sdk) {
  if (sdk >= ANDROID_8) return null;
  return Promise.all(CERTIFICATES.map(async (name) => {
    const bytes = await fetchBytes(`certificates/${name}.der`);
    // One DER sequence with a two byte length, as long as the file
    if (bytes[0] !== 0x30 || bytes[1] !== 0x82 || viewOf(bytes).getUint16(2) + 4 !== bytes.length) {
      throw new Error("A downloaded certificate is damaged.");
    }
    return { name, file: `res/${name}.der`, bytes };
  }));
}

async function addCertificates(resources, certificates) {
  const table = await resources.table();
  const [settings] = table.files(await resources.idOf("networkSecurityConfig"));
  const nodes = readAxml(await resources.read(settings.name));
  const base = nodes.findIndex((node) => node.kind === "end" && node.name === "base-config");
  if (base < 0 || nodes.slice(0, base).some(({ name }) => name === "trust-anchors")) {
    throw new Error("Discord's network settings aren't what this expects.");
  }

  const { line } = nodes[base];
  const start = (name, ...attributes) => ({ kind: "start", line, ns: null, name, attributes });
  const end = (name) => ({ kind: "end", line, ns: null, name });
  const source = (type, value) => [
    start("certificates", { ns: null, name: "src", id: 0, raw: null, type, value }),
    end("certificates"),
  ];
  const ids = table.addRawFiles(certificates);
  nodes.splice(
    base, 0,
    start("trust-anchors"),
    // The phone's own still count
    ...source(AXML_STRING, "system"),
    ...ids.flatMap((id) => source(VALUE_REFERENCE, id)),
    end("trust-anchors"),
  );
  resources.change(settings.name, writeAxml(nodes));
  for (const { file, bytes } of certificates) resources.change(file, bytes);
}
