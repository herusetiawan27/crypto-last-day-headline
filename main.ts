// The Headline From Crypto's Last Day — entry for make.fun's
// "The Headline From Crypto's Last Day".
//
// The brief wants one headline for crypto's final day, and the
// funniest/sharpest one wins. The joke is a classic newspaper move:
// report the death straight, then let the holders' denial write the
// punchline. "CRYPTO DIES AT ZERO" is the obituary; "HOLDERS CALL IT
// 'THE ULTIMATE DIP'" is the holders doing what holders always do —
// reframing a total loss as a buying opportunity. The dip joke lands
// because it is exactly what the community says at every crash, taken
// to its logical end. One line, one voice, no padding.
//
// The program validates the text against the sealed gate (UTF-8, 1 to
// 200 characters, not only whitespace), writes it to
// $MAKEFUN_OUTPUT_DIR/entry.txt (default /output/entry.txt), then reads
// it back and verifies the judge will read exactly these characters.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

export const ENTRY =
  "CRYPTO DIES AT ZERO — HOLDERS CALL IT 'THE ULTIMATE DIP'.";

// The sealed gate from the competition kit: 1 to 200 characters.
const MAX_CHARS = 200;

function validate(text: string): void {
  const chars = [...text];
  if (chars.length < 1 || chars.length > MAX_CHARS) {
    throw new Error(
      `entry must be 1..${MAX_CHARS} characters, got ${chars.length}`,
    );
  }
  if (text.trim().length === 0) {
    throw new Error("entry must not be only whitespace");
  }
  if (text !== text.trim()) {
    throw new Error("entry must not start or end with whitespace");
  }
  if (text.includes("\n") || text.includes("\r")) {
    throw new Error("entry must be a single line");
  }
}

// The brief demands one headline, so the program guards the two halves
// that make the joke: the death and the holders' denial.
function validateHeadline(text: string): void {
  if (!text.includes("CRYPTO DIES AT ZERO")) {
    throw new Error("entry must keep the obituary");
  }
  if (!text.includes("ULTIMATE DIP")) {
    throw new Error("entry must keep the holders' denial");
  }
}

// Revision (pass 2): a front-page headline is set in capitals, so the
// program now refuses anything that is not fully uppercase, and it
// guards the em dash that separates the news from the denial.
function validateHeadlineV2(text: string): void {
  if (text !== text.toUpperCase()) {
    throw new Error("entry must be set in headline capitals");
  }
  if (!text.includes(" — ")) {
    throw new Error("entry must keep the headline em dash");
  }
}

function main(): void {
  validate(ENTRY);
  validateHeadline(ENTRY);
  validateHeadlineV2(ENTRY);
  const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
  mkdirSync(outDir, { recursive: true });
  const outPath = join(outDir, "entry.txt");
  writeFileSync(outPath, ENTRY, "utf8");
  const back = readFileSync(outPath, "utf8");
  if (
    back !== ENTRY ||
    Buffer.byteLength(back, "utf8") !== Buffer.byteLength(ENTRY, "utf8")
  ) {
    throw new Error("round-trip mismatch writing entry.txt");
  }
  validate(back);
  validateHeadline(back);
  validateHeadlineV2(back);
  console.log(`wrote ${[...ENTRY].length} characters to ${outPath}`);
}

main();
