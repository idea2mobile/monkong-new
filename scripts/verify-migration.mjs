import { createHash } from "node:crypto";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { dirname, join, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const legacyRoot = join(projectRoot, "src", "legacy-pages");
const outputRoot = join(projectRoot, "dist");

function walk(directory, filename = "index.html") {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const entryPath = join(directory, entry.name);
    if (entry.isDirectory()) return walk(entryPath, filename);
    return entry.name === filename ? [entryPath] : [];
  });
}

function documentPart(html, tagName) {
  return (
    html.match(
      new RegExp(`<${tagName}\\b[^>]*>([\\s\\S]*?)<\\/${tagName}>`, "i"),
    )?.[1] ?? ""
  );
}

function digest(value) {
  return createHash("sha256").update(value).digest("hex");
}

function outputPathForLegacyPage(sourcePath) {
  const relativePath = relative(legacyRoot, sourcePath);

  if (relativePath === join("404", "index.html")) return null;
  if (relativePath === "404.html") return join(outputRoot, "404.html");

  return join(outputRoot, relativePath);
}

const pageErrors = [];
const legacyPages = walk(legacyRoot).concat(join(legacyRoot, "404.html"));

for (const sourcePath of legacyPages) {
  const outputPath = outputPathForLegacyPage(sourcePath);
  if (!outputPath) continue;

  if (!existsSync(outputPath)) {
    pageErrors.push(`ไม่พบ route: ${relative(legacyRoot, sourcePath)}`);
    continue;
  }

  const sourceHtml = readFileSync(sourcePath, "utf8");
  const outputHtml = readFileSync(outputPath, "utf8");

  for (const tagName of ["head", "body"]) {
    if (
      digest(documentPart(sourceHtml, tagName)) !==
      digest(documentPart(outputHtml, tagName))
    ) {
      pageErrors.push(
        `${tagName} ไม่ตรงกัน: ${relative(legacyRoot, sourcePath)}`,
      );
    }
  }
}

const assetErrors = [];
let checkedReferences = 0;

for (const htmlPath of walk(outputRoot)) {
  const html = readFileSync(htmlPath, "utf8");

  for (const match of html.matchAll(/(?:src|href)=["'](\/[^"']+)["']/g)) {
    const urlPath = match[1].split(/[?#]/)[0];
    if (!urlPath || urlPath.startsWith("//")) continue;

    checkedReferences += 1;
    const decodedPath = decodeURIComponent(urlPath).replaceAll("/", sep);
    const candidates = [
      join(outputRoot, decodedPath),
      join(outputRoot, decodedPath, "index.html"),
      join(outputRoot, `${decodedPath}.html`),
    ];

    if (!candidates.some(existsSync)) {
      assetErrors.push(
        `ลิงก์หรือ asset หาย: ${relative(outputRoot, htmlPath)} -> ${urlPath}`,
      );
    }
  }
}

const errors = [...pageErrors, ...new Set(assetErrors)];

if (errors.length > 0) {
  console.error(errors.join("\n"));
  process.exitCode = 1;
} else {
  console.log(
    `ผ่าน: เนื้อหา ${legacyPages.length - 1} หน้าและลิงก์/asset ${checkedReferences} จุดตรงกับต้นฉบับ`,
  );
}

