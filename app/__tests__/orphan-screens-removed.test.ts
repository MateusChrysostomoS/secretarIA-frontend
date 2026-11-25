import { describe, it, expect } from "vitest";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import path from "node:path";

// TASK-093 — the secretarIA site is only the storefront plus links to the other Brain
// sites. Signup, Stripe return pages, subscription restart and team invite live on the
// Brain (brain-frontend), which every brain-api URL (Stripe returns, e-mails) already
// points to. Their copies here were orphans — nothing linked to them — and were removed
// by the owner's decision (2026-11-25). This guards against them coming back, or against
// a new link to a screen that no longer exists.
//
// Asserts on the SOURCE (node environment, no jsdom), like the other guards here.

const root = process.cwd();
const exists = (rel: string) => existsSync(path.join(root, rel));
const read = (rel: string) => readFileSync(path.join(root, rel), "utf8");

const stripComments = (src: string) =>
  src.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");

function sourceFiles(dir: string): string[] {
  const out: string[] = [];
  for (const name of readdirSync(path.join(root, dir))) {
    const rel = `${dir}/${name}`;
    if (name === "__tests__" || name === "node_modules") continue;
    if (statSync(path.join(root, rel)).isDirectory()) out.push(...sourceFiles(rel));
    else if (/\.(ts|tsx)$/.test(name)) out.push(rel);
  }
  return out;
}

describe("orphan screens are gone (TASK-093)", () => {
  it.each([
    "app/(site)/cadastro",
    "app/(site)/checkout",
    "app/(site)/convite",
    "app/(site)/app/reativar",
  ])("%s no longer exists", (dir) => {
    expect(exists(dir)).toBe(false);
  });

  it.each([
    "app/(site)/_components/CheckoutTrialNotice.tsx", // only the signup wizard used it
    "app/(site)/_lib/launch.ts", // only the signup page used the pre-launch gate
  ])("%s, used only by those screens, is gone too", (file) => {
    expect(exists(file)).toBe(false);
  });

  it("no source file links to a removed screen", () => {
    const hits: string[] = [];
    for (const file of [...sourceFiles("app"), ...sourceFiles("lib")]) {
      const code = stripComments(read(file));
      if (/["'`]\/(cadastro|checkout\/|convite|app\/reativar)/.test(code)) hits.push(file);
    }
    expect(hits).toEqual([]);
  });
});

describe("what is still live keeps working (TASK-093)", () => {
  it.each([
    "app/(site)/app/onboarding/page.tsx",
    "app/(site)/calendar/connected/page.tsx",
    "app/(site)/inicio/page.tsx",
    "app/(site)/agenda/page.tsx",
    "app/(site)/configuracao/page.tsx",
    "app/(auth)/entrar/page.tsx",
    "app/(auth)/esqueci_senha/token/page.tsx",
  ])("%s is still there", (file) => {
    expect(exists(file)).toBe(true);
  });

  it("/calendar/connected owns its stylesheet instead of borrowing the checkout one", () => {
    const page = read("app/(site)/calendar/connected/page.tsx");
    expect(page).not.toMatch(/checkout\//);
    expect(exists("app/(site)/calendar/connected/connected.css")).toBe(true);
  });
});
