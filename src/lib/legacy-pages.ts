type LegacyPageModule = string;

export type LegacyPage = {
  route: string;
  sourcePath: string;
  lang: string;
  bodyClass: string;
  head: string;
  body: string;
};

const modules = import.meta.glob<LegacyPageModule>(
  "../legacy-pages/**/*.html",
  {
    query: "?raw",
    import: "default",
    eager: true,
  },
);

function capture(html: string, expression: RegExp, fallback = "") {
  return html.match(expression)?.[1] ?? fallback;
}

function routeFromSourcePath(sourcePath: string) {
  const relativePath = sourcePath
    .replace("../legacy-pages/", "")
    .replaceAll("\\", "/");

  if (relativePath === "index.html") return "";
  if (relativePath === "404.html" || relativePath === "404/index.html") {
    return "404";
  }

  return relativePath.replace(/\/index\.html$/, "");
}

function parsePage(sourcePath: string, html: string): LegacyPage {
  const htmlAttributes = capture(html, /<html\b([^>]*)>/i);
  const bodyAttributes = capture(html, /<body\b([^>]*)>/i);

  return {
    route: routeFromSourcePath(sourcePath),
    sourcePath,
    lang: capture(htmlAttributes, /\blang=["']([^"']+)["']/i, "th"),
    bodyClass: capture(bodyAttributes, /\bclass=["']([^"']*)["']/i),
    head: capture(html, /<head\b[^>]*>([\s\S]*?)<\/head>/i),
    body: capture(html, /<body\b[^>]*>([\s\S]*?)<\/body>/i),
  };
}

const parsedPages = Object.entries(modules).map(([sourcePath, html]) =>
  parsePage(sourcePath, html),
);

const preferredPages = new Map<string, LegacyPage>();

for (const page of parsedPages) {
  const existing = preferredPages.get(page.route);
  const isTopLevel404 = page.sourcePath.endsWith("/404.html");

  if (!existing || isTopLevel404) {
    preferredPages.set(page.route, page);
  }
}

export const homePage = preferredPages.get("");
export const notFoundPage = preferredPages.get("404");

export const routePages = [...preferredPages.values()]
  .filter((page) => page.route !== "" && page.route !== "404")
  .sort((first, second) => first.route.localeCompare(second.route));

