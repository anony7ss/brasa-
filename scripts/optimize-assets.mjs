import sharp from "sharp";
import { mkdir, copyFile, stat } from "node:fs/promises";
await mkdir("src/fonts", { recursive: true });
for (const name of ["chango-latin-400-normal.woff2", "dm-sans-latin-400-normal.woff2", "dm-sans-latin-600-normal.woff2", "dm-sans-latin-700-normal.woff2"]) {
  const family = name.startsWith("chango") ? "chango" : "dm-sans";
  await copyFile(`node_modules/@fontsource/${family}/files/${name}`, `src/fonts/${name}`);
}
for (const [input, output, width] of [["burger-original.png", "burger.webp", 1300], ["burger-duplo-original.png", "burger-duplo.webp", 1100], ["burger-editorial.jpg", "burger-editorial.webp", 1100], ["burger-table.jpg", "burger-table.webp", 1100], ["fries.jpg", "fries.webp", 900]]) {
  await sharp(`public/images/${input}`).resize({ width, withoutEnlargement: true }).webp({ quality: 83, effort: 6 }).toFile(`public/images/${output}`);
  const result = await stat(`public/images/${output}`);
  console.log(`${output}: ${Math.round(result.size / 1024)} KB`);
}
