// Génère les icônes de l'app installable (PWA) à partir de l'emblème KasAaf.
// Usage : node scripts/generate-icons.mjs
import sharp from "sharp";
import { readFile } from "node:fs/promises";

const seal = await readFile(new URL("../public/brand/kasaaf-seal.svg", import.meta.url), "utf8");
const inner = seal.replace(/^[\s\S]*?<svg[^>]*>/, "").replace(/<\/svg>\s*$/, "");
// Fond crème, emblème centré. « safe » = proportion occupée par l'emblème.
const icon = (safe) => {
  const scale = (512 * safe) / 390;
  const x = (512 - 360 * scale) / 2, y = (512 - 390 * scale) / 2;
  return Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 512 512"><rect width="512" height="512" fill="#F5F2EC"/><g transform="translate(${x} ${y}) scale(${scale})">${inner}</g></svg>`);
};
const out = (name, safe, size) => sharp(icon(safe)).resize(size, size).png().toFile(new URL(`../public/icons/${name}`, import.meta.url).pathname);
await Promise.all([
  out("icon-192.png", 0.8, 192),
  out("icon-512.png", 0.8, 512),
  out("maskable-512.png", 0.6, 512),
  out("apple-touch-icon.png", 0.78, 180),
]);
console.log("Icônes générées dans public/icons/");
