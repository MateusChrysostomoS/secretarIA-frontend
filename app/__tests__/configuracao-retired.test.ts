import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

// TASK-131 (redo of TASK-092 on today's main) — the old "Configuração" screen is
// retired. Owner's decision, 2026-11-23: this site is the storefront plus the way
// into the Portal, and the clinic is configured in the Portal ("Contexto").
//
// The ADDRESS survives as a one-file page, because links this repo does not control
// still use it (bookmarks; brain-frontend's lib/secretaria-app.ts, with `#gcal` and
// `?secao=prof`). It redirects in the browser: the Portal address is a build-time
// variable that the static nginx.conf cannot read.
//
// The node environment has no DOM, so the markup is rendered and the effect is read
// as source; the redirect itself was proven in a browser (see the checkpoint).

const root = process.cwd();
const read = (rel: string) => readFileSync(path.join(root, rel), "utf8");
const stripComments = (src: string) =>
  src.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");

const DIR = "app/(site)/configuracao";
const PAGE = `${DIR}/page.tsx`;
const PORTAL = "https://portal.exemplo.test/login/";

function sourceFiles(dir: string): string[] {
  return readdirSync(path.join(root, dir)).flatMap((name) => {
    const rel = `${dir}/${name}`;
    if (name === "__tests__") return [];
    if (statSync(path.join(root, rel)).isDirectory()) return sourceFiles(rel);
    return /\.tsx?$/.test(name) ? [rel] : [];
  });
}

describe("/configuracao only sends the visitor to the Portal", () => {
  beforeEach(() => vi.resetModules());
  afterEach(() => vi.unstubAllEnvs());

  const renderPage = async (portal: string) => {
    vi.stubEnv("NEXT_PUBLIC_PLATFORM_LOGIN_URL", portal);
    const { default: Page } = await import("../(site)/configuracao/page");
    return renderToStaticMarkup(createElement(Page));
  };

  it("keeps nothing but page.tsx in the folder", () => {
    expect(readdirSync(path.join(root, DIR))).toEqual(["page.tsx"]);
  });

  it("shows a visible link to the Portal, which also works without script", async () => {
    expect(await renderPage(PORTAL)).toMatch(
      new RegExp(`<a [^>]*href="${PORTAL}"[^>]*>Ir para o Portal</a>`),
    );
  });

  it("falls back to this site's own login when the build has no Portal address", async () => {
    expect(await renderPage("")).toMatch(/<a [^>]*href="\/entrar"[^>]*>Ir para o Portal<\/a>/);
  });

  it("redirects on mount with replace(), so Back does not bounce here again", () => {
    expect(stripComments(read(PAGE))).toMatch(
      /useEffect\(\(\) => \{\s*window\.location\.replace\(PLATFORM_LOGIN_HREF\);\s*\}, \[\]\)/,
    );
  });

  it("loads no session, hub or configuration code", () => {
    expect(stripComments(read(PAGE))).not.toMatch(/manage-api|secretaria-hub|useSecretariaHub/);
  });
});

describe("nothing in the site leads to the retired screen", () => {
  it("no source file has a /configuracao address in code", () => {
    const files = [...sourceFiles("app"), ...sourceFiles("lib")];
    expect(files.length).toBeGreaterThan(20);
    expect(files.filter((f) => /["'`]\/configuracao/.test(stripComments(read(f))))).toEqual([]);
  });

  it.each([
    ["app/(site)/inicio/page.tsx", 3], // the notice and the two cards
    ["app/(site)/agenda/page.tsx", 1],
    ["app/(site)/app/onboarding/page.tsx", 1],
  ])("%s links to the Portal instead", (file, count) => {
    expect(read(file).match(/(?:href|fixHref)=\{PLATFORM_LOGIN_HREF\}/g) ?? []).toHaveLength(count);
  });

  it.each(["Modal.tsx", "RadioPillGroup.tsx"])("%s, used only by that screen, is gone", (file) => {
    expect(existsSync(path.join(root, "app/(site)/_components", file))).toBe(false);
  });
});

// OnboardingBanner is the only way into /app/onboarding, and the retired screen was the
// only one that mounted it. Without a new host, turning WHATSAPP_ENABLED back on would
// bring back an activation screen nobody can reach.
describe("the WhatsApp activation keeps its entrance (TASK-117)", () => {
  it("/inicio mounts OnboardingBanner", () => {
    expect(stripComments(read("app/(site)/inicio/page.tsx"))).toMatch(
      /<OnboardingBanner session=\{session\} \/>/,
    );
  });
});
