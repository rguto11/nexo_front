// Generates src/lib/api/schema.d.ts from the back end's OpenAPI contract.
//
//   npm run gen:types
//
// Reads the contract from NEXO_OPENAPI: a URL of the running back end
// (default http://127.0.0.1:8000/openapi.json) or the path of an openapi.json
// exported by the back end. The generated file is versioned, so the project
// compiles without the back end running.

import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { pathToFileURL } from "node:url";

import openapiTS, { astToString } from "openapi-typescript";

const source = process.env.NEXO_OPENAPI?.trim() || "http://127.0.0.1:8000/openapi.json";
const output = resolve("src/lib/api/schema.d.ts");

const input = /^https?:\/\//i.test(source) ? new URL(source) : pathToFileURL(resolve(source));

let ast;
try {
  ast = await openapiTS(input);
} catch (error) {
  console.error(`Could not read the API contract from ${source}.`);
  console.error("Start the back end (see its README) or set NEXO_OPENAPI to an openapi.json file.");
  console.error(String(error instanceof Error ? error.message : error));
  process.exit(1);
}

const header = [
  "/**",
  " * GENERATED FILE. Do not edit by hand.",
  " * Run `npm run gen:types` after the back end's API contract changes.",
  " */",
  "",
  "",
].join("\n");

mkdirSync(dirname(output), { recursive: true });
writeFileSync(output, header + astToString(ast), "utf8");
console.log(`Types written to ${output}`);
