// Writes public/llms.txt from src/lib/llmsTxt.ts so the committed file, `next dev` and production stay the same.
// Runs before `next build` and `next build:static`; tests fail when the committed file is stale.
import fs from "node:fs";
import { registerHooks } from "node:module";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const src = path.join(root, "src");

registerHooks({
  resolve(specifier, context, next) {
    if (specifier.startsWith("@/")) specifier = pathToFileURL(path.join(src, specifier.slice(2))).href;
    if ((specifier.startsWith(".") || specifier.startsWith("file:")) && !/\.[cm]?[jt]sx?$/.test(specifier)) {
      const base = specifier.startsWith("file:") ? fileURLToPath(specifier) : fileURLToPath(new URL(specifier, context.parentURL));
      if (fs.existsSync(`${base}.ts`)) return next(pathToFileURL(`${base}.ts`).href, context);
      if (fs.existsSync(`${base}.tsx`)) return next(pathToFileURL(`${base}.tsx`).href, context);
      if (fs.existsSync(path.join(base, "index.ts"))) return next(pathToFileURL(path.join(base, "index.ts")).href, context);
    }
    return next(specifier, context);
  },
});

const { llmsTxt } = await import(pathToFileURL(path.join(src, "lib", "llmsTxt.ts")).href);
const text = llmsTxt();
const file = path.join(root, "public", "llms.txt");
if (!fs.existsSync(file) || fs.readFileSync(file, "utf8") !== text) fs.writeFileSync(file, text);
console.log(`llms.txt: wrote ${text.length} bytes to public/llms.txt`);
