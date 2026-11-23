import { describe, it, expect } from "vitest";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";

// TASK-092 — the old "Configuração" screen of the secretarIA site is retired.
//
// Decision (clinic owner, 2026-11-23): this site only serves the landing page and
// the link into the Portal. The clinic is configured in the Portal
// (Brain-Message-Frontend, "Contexto" screen); the old screen here saved the
// whole clinic together with the professional and would fail for a non-manager
// doctor after TASK-091.
//
// What survives of /configuracao is a one-file stub, because the URL is already
// bookmarked and was emailed/linked from places this repo does not control. The
// stub sends the visitor to the Portal. The site is a static export behind nginx,
// and the Portal address is a BUILD-TIME variable (PLATFORM_LOGIN_HREF), so a
// server-side redirect in nginx.conf cannot know it — the redirect has to happen
// in the browser, with a visible link as the fallback.
//
// WHY SOURCE TESTS: vitest runs in the `node` environment (no jsdom), so the
// wiring is asserted as text — same tactic as session-affordances.test.ts.

const repoRoot = process.cwd();
const read = (rel: string) => readFileSync(path.join(repoRoot, rel), "utf8");

const STUB_DIR = "app/(site)/configuracao";
const STUB = `${STUB_DIR}/page.tsx`;

// Every non-test source file under a directory.
function sourceFiles(dir: string): string[] {
  const out: string[] = [];
  const abs = path.join(repoRoot, dir);
  if (!existsSync(abs)) return out;
  for (const name of readdirSync(abs)) {
    const rel = `${dir}/${name}`;
    if (name === "node_modules" || name === "__tests__") continue;
    if (statSync(path.join(repoRoot, rel)).isDirectory()) {
      out.push(...sourceFiles(rel));
    } else if (/\.(ts|tsx)$/.test(name)) {
      out.push(rel);
    }
  }
  return out;
}

describe("/configuracao is only a redirect to the Portal", () => {
  it("keeps nothing but page.tsx in the folder", () => {
    // The whole old screen (sections, hydration, save, hub mapping…) is gone.
    expect(readdirSync(path.join(repoRoot, STUB_DIR))).toEqual(["page.tsx"]);
  });

  it("sends the visitor to the Portal login href, from the browser", () => {
    const src = read(STUB);
    expect(src).toContain('from "@/lib/platform-links"');
    expect(src).toContain("PLATFORM_LOGIN_HREF");
    expect(src).toMatch(/window\.location\.replace\(\s*PLATFORM_LOGIN_HREF\s*\)/);
  });

  it("shows a visible 'Ir para o Portal' link as the no-script / slow-redirect fallback", () => {
    const src = read(STUB);
    expect(src).toMatch(/<a[^>]*href=\{PLATFORM_LOGIN_HREF\}/);
    expect(src).toContain("Ir para o Portal");
  });

  it("does not load the old hub, session or configuration code", () => {
    const src = read(STUB);
    expect(src).not.toContain("useSecretariaHub");
    expect(src).not.toContain("@/lib/secretaria-hub");
    expect(src).not.toContain("@/lib/manage-api");
  });

  it("ignores ?secao= — it just goes to the Portal", () => {
    // The old screen read `?secao=prof` to open a section. Nothing here may read
    // it any more: the Portal owns the sections now.
    // Comments are stripped first: the stub's own header explains the old param.
    const code = read(STUB).replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");
    expect(code).not.toMatch(/secao|searchParams|location\.search/);
  });
});

describe("nothing in the site links to /configuracao any more", () => {
  const files = [...sourceFiles("app"), ...sourceFiles("lib")].filter((f) => f !== STUB);

  // href="/configuracao…", href={"/configuracao…"}, fixHref="/configuracao…",
  // router.replace/push("/configuracao…") — in any quote style.
  const LINK = /(?:\bhref|\bfixHref)=\{?\s*["'`]\/configuracao|\b(?:replace|push)\(\s*["'`]\/configuracao/;

  it("scans a real set of files", () => {
    // A rename of app/ would otherwise make this suite pass by finding nothing.
    expect(files.length).toBeGreaterThan(20);
  });

  it("has no href, fixHref, router.replace or router.push pointing at it", () => {
    const offenders = files.filter((f) => LINK.test(read(f)));
    expect(offenders).toEqual([]);
  });
});

describe("the places that used to land on /configuracao now land on the Portal", () => {
  it.each([
    "app/(site)/checkout/sucesso/page.tsx",
    "app/(site)/convite/page.tsx",
  ])("%s ends by sending the person to the Portal", (file) => {
    const src = read(file);
    expect(src).toContain("PLATFORM_LOGIN_HREF");
    expect(src).toContain('from "@/lib/platform-links"');
    expect(src).toMatch(/window\.location\.replace\(\s*PLATFORM_LOGIN_HREF\s*\)/);
  });

  it("checkout/sucesso has no router.replace left (all 3 exits go to the Portal)", () => {
    expect(read("app/(site)/checkout/sucesso/page.tsx")).not.toMatch(/router\.replace\(/);
  });

  it.each([
    "app/(site)/inicio/page.tsx",
    "app/(site)/agenda/page.tsx",
    "app/(site)/app/onboarding/page.tsx",
  ])("%s links to the Portal", (file) => {
    const src = read(file);
    expect(src).toContain("PLATFORM_LOGIN_HREF");
    expect(src).toContain('from "@/lib/platform-links"');
  });

  it("/inicio points all three of its former /configuracao links at the Portal", () => {
    const src = read("app/(site)/inicio/page.tsx");
    // the ConfigGapBanner "corrigir" + the two QuickLinks (Configurações, Convidar equipe)
    expect(src).toMatch(/fixHref=\{PLATFORM_LOGIN_HREF\}/);
    expect(src.match(/href=\{PLATFORM_LOGIN_HREF\}/g) ?? []).toHaveLength(2);
  });

  it("/agenda points its ConfigGapBanner 'corrigir' at the Portal", () => {
    expect(read("app/(site)/agenda/page.tsx")).toMatch(/fixHref=\{PLATFORM_LOGIN_HREF\}/);
  });
});
