// Command-line folders for the secret-repo mockup builder.

import { existsSync, statSync } from "node:fs";
import { resolve } from "node:path";
import { Path } from "../jfred/src/structures/domain.ts";

function getFlagValue(argv: string[], flag: string): string {
    const flagIndex = argv.indexOf(flag);
    if (flagIndex === -1) {
        throw new Error(`missing ${flag} <folder>`);
    }
    const value = argv[flagIndex + 1];
    if (value === undefined) {
        throw new Error(`${flag} needs a folder`);
    }
    return value;
}

function validateFolderExists(folder: string, flag: string): void {
    const doesExist = existsSync(folder);
    if (!doesExist) {
        throw new Error(`${flag} folder does not exist: ${folder}`);
    }
    const isFolder = statSync(folder).isDirectory();
    if (!isFolder) {
        throw new Error(`${flag} is not a folder: ${folder}`);
    }
}

function readFolderArgument(argv: string[], flag: string): Path {
    const folder = resolve(getFlagValue(argv, flag));
    validateFolderExists(folder, flag);
    return new Path(folder);
}

export function parseArguments(argv: string[]): { jsonlFolder: Path; repoFolder: Path } {
    const jsonlFolder = readFolderArgument(argv, "--jsonl");
    const repoFolder = readFolderArgument(argv, "--repo");
    return { jsonlFolder, repoFolder };
}
