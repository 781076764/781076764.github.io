import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const distDir = path.join(root, "dist");
const candidates = [
  path.join(distDir, "src", "index.html"),
  path.join(distDir, "index.html"),
];
const builtHtmlPath = candidates.find((p) => fs.existsSync(p));

if (!builtHtmlPath) {
  console.error("sync-build: cannot find built index.html in dist/");
  process.exit(1);
}

let html = fs.readFileSync(builtHtmlPath, "utf8");
html = html.replace(/(href|src)="\.\.\/assets\/app\//g, '$1="/assets/app/');
html = html.replace(/(href|src)="\.\/assets\/app\//g, '$1="/assets/app/');
fs.writeFileSync(path.join(root, "index.html"), html, "utf8");

const srcAssetsDir = path.join(distDir, "assets", "app");
const dstAssetsDir = path.join(root, "assets", "app");

if (fs.existsSync(dstAssetsDir)) {
  fs.rmSync(dstAssetsDir, { recursive: true, force: true });
}

if (fs.existsSync(srcAssetsDir)) {
  fs.mkdirSync(dstAssetsDir, { recursive: true });
  for (const entry of fs.readdirSync(srcAssetsDir)) {
    fs.cpSync(path.join(srcAssetsDir, entry), path.join(dstAssetsDir, entry), {
      recursive: true,
    });
  }
}

console.log("sync-build: synced index.html and assets/app/");
