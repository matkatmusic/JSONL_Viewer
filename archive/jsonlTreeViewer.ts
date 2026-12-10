#!/usr/bin/env npx tsx

import { writeFileSync } from "fs";
import { buildRawLineMap } from "./jsonlTreeViewer/buildRawLineMap.ts";
import { buildVisibleTree } from "./jsonlTreeViewer/buildVisibleTree.ts";
import { generateHTML } from "./jsonlTreeViewer/generateHtml.ts";
import { parseJSONL } from "./jsonlTreeViewer/parseJsonl.ts";

function main() {
    const args = process.argv.slice(2);
    if (args.length < 1) {
        console.error(
            "Usage: npx tsx jsonlTreeViewer.ts <input.jsonl> [output.html]"
        );
        process.exit(1);
    }

    const inputFile = args[0]!;
    const outputFile = args[1] ?? inputFile.replace(/\.jsonl$/, "-tree.html");

    console.log(`Parsing ${inputFile}...`);
    const entries = parseJSONL(inputFile);
    console.log(`  ${entries.length} total JSONL lines`);

    const tree = buildVisibleTree(entries);
    console.log(`  ${tree.totalRawNodes} linked entries`);
    console.log(`  ${tree.totalVisNodes} visible nodes`);
    console.log(`  ${tree.totalBranches} branch points (rewind events)`);
    console.log(`  Active leaf: ${tree.activeLeafUuid?.slice(0, 8) ?? "none"}`);

    const html = generateHTML(tree, inputFile, outputFile);
    writeFileSync(outputFile, html, "utf-8");

    // Generate sidecar data file with raw JSONL lines keyed by uuid
    const dataFile = outputFile.replace(/\.html$/, "-data.js");
    const rawMap = buildRawLineMap(entries);
    writeFileSync(
        dataFile,
        `window.JSONL_RAW = ${JSON.stringify(rawMap)};\n`,
        "utf-8"
    );

    console.log(`\nWrote ${outputFile}`);
    console.log(`Wrote ${dataFile} (${Object.keys(rawMap).length} entries)`);
}

main();
