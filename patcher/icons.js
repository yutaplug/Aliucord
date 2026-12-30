// Gives the app its icon: Discord's own logo on another color. The options'
// icon is { type: "original" } or { type: "color", color: "ff00c853" }, as
// aliucord.json has it, and iconShape is one of ICON_SHAPES. Used after axml.js,
// manifest.js, arsc.js and resources.js.
"use strict";

const ATTR_DRAWABLE = 0x01010199;
const ANDROID_8 = 26;
const ICON_COLOR_NAME = "icon_background_replacement";
// Discord's own background, red, green and blue
const DISCORD_COLOR = [0x58, 0x65, 0xf2];
// The launcher cuts an adaptive icon's shape, but some leave it square, like
// Honor's. The others make it a finished picture, which those show as it is.
const ICON_SHAPES = ["launcher", "rounded", "circle"];
// How round the corners are, as a part of the icon's width
const CORNER = 0.24;

function checkIcon(icon) {
  if (icon.type === "original") return;
  if (icon.type !== "color" || !/^ff[0-9a-f]{6}$/.test(icon.color)) throw new Error("That isn't a color for the icon.");
}

function checkIconShape(shape) {
  if (!ICON_SHAPES.includes(shape)) throw new Error("That isn't a shape for the icon.");
}

async function changeIcons(resources, { icon, iconShape, sdk }) {
  const hasShape = iconShape !== "launcher";
  const usesPictures = hasShape || sdk < ANDROID_8;
  // Android 12 and newer can color icons to fit the wallpaper, which needs a part Discord's icon lacks
  const themed = sdk >= ANDROID_12 && !usesPictures;
  if (icon.type === "original" && !themed && !hasShape) return;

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
    const isRounded = iconShape === "rounded";
    if (icon.type === "color" || isRounded) {
      const wanted = icon.type === "color"
        ? [2, 4, 6].map((at) => parseInt(icon.color.slice(at, at + 2), 16))
        : DISCORD_COLOR;
      for (const name of pictures) {
        resources.change(name, await redrawn(await resources.read(name), wanted, isRounded));
      }
    }
    // Without the adaptive ones, Android takes the pictures for older versions
    if (hasShape) {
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

// The finished pictures are a white logo on a circle of Discord's color. Each
// pixel is somewhere between the two, and gets to the same place between white
// and the new color. For rounded corners, the same color goes behind the circle.
async function redrawn(png, wanted, isRounded) {
  const picture = await createImageBitmap(new Blob([png], { type: "image/png" }));
  const canvas = new OffscreenCanvas(picture.width, picture.height);
  const context = canvas.getContext("2d");
  context.drawImage(picture, 0, 0);
  picture.close();
  const image = context.getImageData(0, 0, canvas.width, canvas.height);
  const { data } = image;
  for (let at = 0; at < data.length; at += 4) {
    // Red differs the most from white, so it tells best
    const white = Math.min(Math.max((data[at] - DISCORD_COLOR[0]) / (255 - DISCORD_COLOR[0]), 0), 1);
    for (let i = 0; i < 3; i++) data[at + i] = Math.round(wanted[i] + (255 - wanted[i]) * white);
  }
  context.putImageData(image, 0, 0);
  if (isRounded) {
    context.globalCompositeOperation = "destination-over";
    context.fillStyle = `rgb(${wanted.join(", ")})`;
    context.beginPath();
    context.roundRect(0, 0, canvas.width, canvas.height, canvas.width * CORNER);
    context.fill();
  }
  return new Uint8Array(await (await canvas.convertToBlob({ type: "image/png" })).arrayBuffer());
}
