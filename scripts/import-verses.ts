/**
 * Imports verses from a JSON file into the database (local dev or a one-off on the server).
 *   bun scripts/import-verses.ts verses.json
 * File format: [{ "reference": "يوحنا 3: 16", "text": "..." }, ...]
 */
import { readFileSync } from "node:fs";
import { parseReference } from "@/lib/reference";
import { createVerse } from "@/lib/verses";

const file = process.argv[2];
if (!file) {
  console.error("Usage: bun scripts/import-verses.ts <file.json>");
  process.exit(1);
}
const rows: { reference: string; text: string }[] = JSON.parse(readFileSync(file, "utf8"));
let added = 0;
for (const row of rows) {
  const ref = parseReference(row.reference);
  if (!ref) {
    console.warn("Skipped (can't read reference):", row.reference);
    continue;
  }
  const result = await createVerse({ ...ref, text: row.text });
  if ("error" in result) console.warn("Skipped", row.reference, result.error);
  else added++;
}
console.log(`Added ${added} of ${rows.length} verses.`);
