// Phone Dies at 1%: One-Line Joke Contest
// A tiny zero-dependency program that writes one joke to entry.txt.

import { chmodSync, mkdirSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

// Step 1: Settle the joke after a polish pass.
// The recognisable moment is not the black screen itself; it is the
// sudden, absurd discipline that arrives at 1%, when every app feels
// like a threat and getting home becomes a rescue operation. Naming
// Maps and Bluetooth makes the panic specific: those are the two
// things everyone is terrified to touch on the last percent, and
// "breathe near" turns a settings toggle into a tripwire.
const joke =
  "At 1% I become a hostage negotiator: 'Nobody open Maps, nobody breathe near Bluetooth, and we all get home alive.'";

// Step 2: Validate the gate before writing anything.
// The sealed scorer wants UTF-8 text of 1 to 140 characters, and the
// brief asks for one line, so reject newlines and blank padding here.
function validateLine(line: string): string {
  const trimmed = line.trim();
  if (trimmed.length < 1 || trimmed.length > 140) {
    throw new Error(`joke must be 1-140 characters, got ${trimmed.length}`);
  }
  if (/[\r\n]/.test(trimmed)) {
    throw new Error("joke must be a single line");
  }
  return trimmed;
}

// Step 3: Choose the output directory.
// The grader sets MAKEFUN_OUTPUT_DIR to a writable mount while the
// entry directory itself may be read-only, so honour that first and
// only fall back to a local output folder for development runs.
function outputDirectory(): string {
  const fromEnv = process.env.MAKEFUN_OUTPUT_DIR;
  if (fromEnv && fromEnv.trim().length > 0) {
    return resolve(fromEnv);
  }
  const here = dirname(fileURLToPath(import.meta.url));
  return join(here, "output");
}

// Step 4: Prepare the directory without destroying it.
// Create it recursively if needed, then clear only its contents so
// repeat runs are identical and the mount point itself is untouched.
function prepareDirectory(dir: string): void {
  mkdirSync(dir, { recursive: true });
  for (const name of readdirSync(dir)) {
    rmSync(join(dir, name), { recursive: true, force: true });
  }
}

// Step 5: Write the entry and make it readable.
// A trailing newline keeps the text file tidy; the joke itself stays
// one line. chmod 0644 ensures the scorer can read it as any user.
function main(): void {
  const line = validateLine(joke);
  const dir = outputDirectory();
  prepareDirectory(dir);
  const target = join(dir, "entry.txt");
  writeFileSync(target, `${line}\n`, "utf8");
  chmodSync(target, 0o644);
  console.log(`wrote ${target} (${line.length} characters)`);
  console.log(line);
}

main();
