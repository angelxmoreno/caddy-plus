import { afterEach, beforeEach, describe, expect, test } from "bun:test";
import { chmod, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

const cli = join(import.meta.dir, "../src/index.ts");
const fixture = `a-bob.localhost {
    reverse_proxy localhost:3000
}

bob.localhost {
    reverse_proxy localhost:3000
}
`;

let dir: string;

// Fake `caddy` and browser openers shadow the real ones, so tests never touch a running Caddy
beforeEach(async () => {
  dir = await mkdtemp(join(tmpdir(), "caddy-plus-"));
  await writeFile(join(dir, "Caddyfile"), fixture);
  for (const bin of ["caddy", "open", "xdg-open"]) {
    await writeFile(join(dir, bin), `#!/bin/sh\necho "${bin} $*" >> "${dir}/calls.log"\n`);
    await chmod(join(dir, bin), 0o755);
  }
});

afterEach(() => rm(dir, { recursive: true, force: true }));

async function run(...args: string[]) {
  const proc = Bun.spawn([process.execPath, cli, ...args], {
    env: { ...process.env, CADDYFILE: join(dir, "Caddyfile"), PATH: `${dir}:${process.env.PATH}` },
    stdout: "pipe",
    stderr: "pipe",
  });
  const [stdout, stderr, code] = await Promise.all([
    new Response(proc.stdout).text(),
    new Response(proc.stderr).text(),
    proc.exited,
  ]);
  return { stdout, stderr, code };
}

const caddyfile = () => readFile(join(dir, "Caddyfile"), "utf8");
const calls = () => readFile(join(dir, "calls.log"), "utf8").catch(() => "");

// The fakes are shell scripts
describe.skipIf(process.platform === "win32")("caddy+", () => {
  test("list --json", async () => {
    const { stdout, code } = await run("list", "--json");
    expect(code).toBe(0);
    expect(JSON.parse(stdout)).toEqual([
      { domain: "a-bob.localhost", port: 3000 },
      { domain: "bob.localhost", port: 3000 },
    ]);
  });

  test("add appends a block and reloads", async () => {
    expect((await run("add", "api", "4000")).code).toBe(0);
    expect(await caddyfile()).toEndWith("\n\napi.localhost {\n    tls internal\n    reverse_proxy localhost:4000\n}\n");
    expect(await calls()).toContain(`caddy reload --config ${join(dir, "Caddyfile")}`);
  });

  test.each([
    ["bob", "4000"],
    ["Bad_Name", "4000"],
    ["api", "0"],
    ["api", "65536"],
    ["api", "abc"],
  ])("add %s %s is rejected without writing", async (name, port) => {
    expect((await run("add", name, port)).code).toBe(1);
    expect(await caddyfile()).toBe(fixture);
    expect(await calls()).toBe("");
  });

  test("remove deletes only the named block, even when its text also ends another", async () => {
    expect((await run("remove", "bob")).code).toBe(0);
    expect((await caddyfile()).trim()).toBe("a-bob.localhost {\n    reverse_proxy localhost:3000\n}");
  });

  test("remove refuses a block with nested braces", async () => {
    const nested = "bob.localhost {\n    header {\n        -Server\n    }\n}\n";
    await writeFile(join(dir, "Caddyfile"), nested);
    expect((await run("remove", "bob")).code).toBe(1);
    expect(await caddyfile()).toBe(nested);
  });

  test("remove and open fail on an unknown name", async () => {
    expect((await run("remove", "nope")).code).toBe(1);
    expect((await run("open", "nope")).code).toBe(1);
    expect(await calls()).toBe("");
  });

  test("missing Caddyfile fails", async () => {
    await rm(join(dir, "Caddyfile"));
    const { code, stdout, stderr } = await run("list");
    expect(code).not.toBe(0);
    expect(stdout + stderr).toContain("Caddyfile not found");
  });
});
