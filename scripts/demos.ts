/**
 * The screens of organizers and participants with made-up data, for a visitor to try without an
 * installation. They are built from TenkaCloud itself. `demo/server.js` answers in the browser what
 * a server would answer.
 */

import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { chmodSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

/** The installer of Rust, for a machine that has none, such as the one of Cloudflare Pages. */
const RUSTUP = {
  url: "https://static.rust-lang.org/rustup/archive/1.29.4/x86_64-unknown-linux-gnu/rustup-init",
  sha256: "dd881cd289f588cae10e098b675fe77e2dc66cba7246a2ef2381f33a0f363c13",
};

/** Where the programs of Rust are. TenkaCloud names the version that it wants by itself. */
async function rust(directory: string): Promise<NodeJS.ProcessEnv> {
  if (Bun.which("rustup")) return process.env;
  if (process.platform !== "linux" || process.arch !== "x64")
    throw new Error("Install Rust from https://rustup.rs, then run this again.");
  const [home, installer] = [join(directory, "cargo"), join(directory, "rustup-init")];
  const environment = {
    ...process.env,
    CARGO_HOME: home,
    RUSTUP_HOME: join(directory, "rustup"),
    PATH: `${join(home, "bin")}:${process.env.PATH}`,
  };
  if (existsSync(join(home, "bin/rustup"))) return environment;
  const answer = await fetch(RUSTUP.url);
  if (!answer.ok) throw new Error(`${RUSTUP.url} answered ${answer.status}.`);
  const program = Buffer.from(await answer.arrayBuffer());
  const digest = createHash("sha256").update(program).digest("hex");
  if (digest !== RUSTUP.sha256) throw new Error(`${RUSTUP.url} is not the expected file.`);
  mkdirSync(directory, { recursive: true });
  writeFileSync(installer, program);
  chmodSync(installer, 0o700);
  const options = ["-y", "--no-modify-path", "--profile", "minimal", "--default-toolchain", "none"];
  execFileSync(installer, options, { env: environment, stdio: "inherit" });
  return environment;
}

/** Builds both screens in a checkout of TenkaCloud. Returns the directory with them. */
export async function buildScreens(checkout: string, tools: string): Promise<string> {
  const options = {
    cwd: join(checkout, "rust"),
    env: { ...(await rust(tools)), CARGO_INCREMENTAL: "0" },
    stdio: "inherit" as const,
  };
  execFileSync("rustup", ["toolchain", "install", "--profile", "minimal"], options);
  const build = ["run", "--quiet", "--locked", "--package", "tenkacloud-build", "--"];
  execFileSync("cargo", [...build, "interfaces", "--summary"], options);
  return join(checkout, ".tenkacloud/host-build");
}
