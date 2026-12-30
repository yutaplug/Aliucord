// Gives the app its icon: Discord's own logo on another color. The options'
// icon is { type: "original" } or { type: "color", color: "ff00c853" }, as
// aliucord.json has it. Used after axml.js, manifest.js, arsc.js
// and resources.js.
"use strict";

const ATTR_DRAWABLE = 0x01010199;
const ANDROID_8 = 26;
const ICON_COLOR_NAME = "icon_background_replacement";
// Discord's own background, red, green and blue
const DISCORD_COLOR = [0x58, 0x65, 0xf2];

function checkIcon(icon) {
  if (icon.type === "original") return;
  if (icon.type !== "color" || !/^ff[0-9a-f]{6}$/.test(icon.color)) throw new Error("That isn't a color for the icon.");
}

// roundIcon is for launchers that leave an adaptive icon square, like Honor's.
// Without the adaptive ones, Android takes the round pictures for older versions.
async function changeIcons(resources, { icon, roundIcon, sdk }) {
  const usesPictures = roundIcon || sdk < ANDROID_8;
  // Android 12 and newer can color icons to fit the wallpaper, which needs a part Discord's icon lacks
  const themed = sdk >= ANDROID_12 && !usesPictures;
  if (icon.type === "original" && !themed && !roundIcon) return;

  const table = await resources.table();
  const files = [
    ...table.files(await resources.idOf("icon")),
    ...table.files(await resources.idOf("roundIcon")),
  ];
  const namesOf = (isAdaptive) =>
    new Set(files.filter(({ density }) => (density === ANY_DENSITY) === isAdaptive).map(({ name }) => name));

  if (usesPictures) {
    const pictures = namesOf(false);
    if (!pictures.size) throw new Error("Discord's icon isn't what this expects.");
    if (icon.type === "color") {
      for (const name of pictures) {
        resources.change(name, await recolored(await resources.read(name), icon.color));
      }
    }
    if (roundIcon) {
      for (const name of ["icon", "roundIcon"]) table.removeFiles(await resources.idOf(name), ANY_DENSITY);
    }
    return;
  }

  const adaptive = namesOf(true);
  if (!adaptive.size) throw new Error("Discord's icon isn't what this expects.");
  const color = icon.type === "color" ? table.addColor(ICON_COLOR_NAME, parseInt(icon.color, 16)) : null;
  for (const name of adaptive) {
    resources.change(name, adaptiveIcon(await resources.read(name), color, themed));
  }
}

function adaptiveIcon(bytes, color, themed) {
  const nodes = readAxml(bytes);
  const find = (kind, name) => nodes.findIndex((node) => node.kind === kind && node.name === name);
  const background = nodes[find("start", "background")];
  const foreground = nodes[find("start", "foreground")];
  const end = find("end", "adaptive-icon");
  if (!background || !foreground || end < 0) throw new Error("Discord's icon isn't what this expects.");
  if (color !== null) setAttribute(background, "drawable", ATTR_DRAWABLE, VALUE_REFERENCE, color);
  if (themed && find("start", "monochrome") < 0) {
    // Android only looks at how see-through this is, and Discord's foreground is just the logo
    const { value } = attributeOf(foreground, "drawable");
    nodes.splice(end, 0, ...element(nodes[end].line, "monochrome", ["drawable", ATTR_DRAWABLE, VALUE_REFERENCE, value]));
  }
  return writeAxml(nodes);
}

// Older Android, and roundIcon, show a finished picture: a white logo on Discord's color. Each
// pixel is somewhere between the two, and gets to the same place between white
// and the new color.
async function recolored(png, color) {
  const picture = await createImageBitmap(new Blob([png], { type: "image/png" }));
  const canvas = new OffscreenCanvas(picture.width, picture.height);
  const context = canvas.getContext("2d");
  context.drawImage(picture, 0, 0);
  picture.close();
  const image = context.getImageData(0, 0, canvas.width, canvas.height);
  const wanted = [2, 4, 6].map((at) => parseInt(color.slice(at, at + 2), 16));
  const { data } = image;
  for (let at = 0; at < data.length; at += 4) {
    // Red differs the most from white, so it tells best
    const white = Math.min(Math.max((data[at] - DISCORD_COLOR[0]) / (255 - DISCORD_COLOR[0]), 0), 1);
    for (let i = 0; i < 3; i++) data[at + i] = Math.round(wanted[i] + (255 - wanted[i]) * white);
  }
  context.putImageData(image, 0, 0);
  return new Uint8Array(await (await canvas.convertToBlob({ type: "image/png" })).arrayBuffer());
}
