# Build plan for spec step l9-build (task 361): Layer 9 writes a ruler range to the hidden jfred git branch

Written 2026-11-05 at jfred HEAD `3979244` (branch Layer3-9). Paths are relative to `jfred/` unless they start with `plans/` or `specs/`. Source of truth, newest first: the code; `plans/task-l9-mockup-plan.md` (signed off, commit 88bcfcb); S24 in `specs/from-scratch-SPEC.md`; then the old `plans/task-361-plan.md` (reused only where the newer inputs agree). Every path and line number in older docs is stale: find each anchor by symbol with `rg`. Claims I did not run are marked "unverified".

## BUILD ORDER (user, 2026-11-05): no test-first

This block overrides every "Tests first", "RED" and "GREEN" wording below.
1. Helpers write the code of ALL phases first. They run NO tests while they do.
2. After the whole build, helpers write the tests. Only tests that verify behavior are written: an outcome seen through a page click, a web route, or a main exported function (`commitJfredMark`, `deleteJfredBranch`, `listJfredBranchCommits`, and the `runJfredGit` temp-repo-only safety proof).
3. No test of a constant, a type, or an inner helper is written. Each such test of the first draft is struck from its phase below (for example the `JFRED_BRANCH_NAME` constant test, the type-level "accepts no base" test, the `readParentModes` shape test). Each phase keeps a "Tests (written after the whole build)" list that holds only behavior tests.
4. The coordinator runs `tsc` and `npm run test:ci` once, at the very end (section 10). A separate workflow is commenting out non-behavior tests across `jfred/tests` now: this plan does not edit any existing test file. Existing tests that the build breaks are listed in section 9 for the test-writing step.
5. Phases 3 and 4 call the slow engine build. Tests of those phases build a tiny transcript in a temp folder (reuse the builders of `tests/viewer_api_layer1_edit_file.test.ts`) and call `clearBuiltDocumentCache()` (`src/viewer_api.ts`) first, so a cached document of another test cannot answer.

## 0. Hard rules and what is already settled

Intent: fix the safety rules once, so no phase can write git in the wrong place.

- Nothing pushes. L9 is the only layer that writes git. No Docker (the script-box project is separate).
- Every git write in a test goes to a temp repo that the test creates. The first write to a real repo (the jot repo) needs the user's go-ahead and is NOT part of this build. It belongs to step `l9-real-check`.
- The write routes refuse every call unless the server starts with `--allow-jfred-writes` (Phase 4). Without the flag the real page can still mark and show the message, and Commit shows a refusal toast.
- Settled, not re-opened: S24 exists, `l9-signoff` is done, L3 landed (b36b849). Do not allocate an S-number.
- Do not touch (another chat owns them, read only): `webapp/layer1-widgets.ts`, `webapp/layer1-pair-widget.ts`, `webapp/layer1-components/file-nav/layer1-filenav.ts`, `.../file-nav/layer1-filenav-resize.ts`, `.../top-bars/layer1-find-file.ts`, `.../ruler/layer1-ruler-click.ts`, `.../jsonls-nav/layer1-sessions.ts`. Do not edit `tasks.json`. Leave ports 7420, 7421, 7343 alone. Stage by explicit path only.
- Style: 4-space indent in all new code and test snippets (existing `webapp/` tests use 2; match the file you edit). Verb-first function names. One condition per `if` (nest). No `try/catch` except the two named in Decision 10. Domain types over primitives. New files at most 150 lines, edited files at most 250 (`wc -l` before and after).

## 1. What the newer inputs change (read this before the old plan)

Intent: list the places where the code or the mockup contradicts the old plan or the S24 text, so the builder does not follow stale instructions.

1. Old Phase 1 (new `resolveStepAtOrBefore` in `layer1-diff-wash.ts`): dropped. `layer1-diff-wash.ts` stays untouched.
2. Old Phase 5 (arming inside `layer1-ruler-click.ts`) and Phase 6 (new strip): dropped. Both exist: `layer1-cut-marks.ts` (one capture listener on `#ruler`) and `layer1-jfred-strip.ts`. `layer1-ruler-click.ts` is not edited (also on the do-not-touch list).
3. Old Phases 2-3 (client posts base and target bytes, server runs `getGitUnifiedDiff`, `git apply --cached`): replaced. `getGitUnifiedDiff` in `src/render_git_diff.ts` writes every side with a forced trailing newline, so a patch built from it cannot reproduce a file that has no final newline. The plan builds the commit tree from exact bytes (Phase 3) and gets the diff from `git diff <parent> <commit>`. This contradicts the S24 line "`git apply` then `git commit --date`". Decision 1.
4. Mockup wire: `jfredCommits` is fixture-only and `base` is required; a test says the real view never emits it (`tests/viewer_api_layer1.test.ts:46`). A real repo with no jfred branch would hide the "Commit mode" button (`layer1-jfred-mode.ts`) and the user could never place the first base. The build makes `base` optional, makes the real builder always emit `jfredCommits`, and flips that test.
5. `layer1-jfred-state.ts` `commitPending()` invents `c0ffee..` hashes, and `layer1-jfred-mode.ts` loads the wire data once per page (`isBranchLoaded`). With Decision 26 the canned page posts Commit to the fixture server too, so `commitPending()` is no longer called (comment it out, do not delete). The wire flag `isCanned` (new) stays for three things only: the canned view loads once, the canned base is not saved to settings, and the canned Delete stays DOM-only.
6. `JFRED_BRANCH_NAME` goes in `layer1-wire-jfred.ts`, not `layer1-wire.ts`. The refs filter anchor is the `branches` const in `buildLayer1RefsView` (`src/viewer_api_layer1_refs.ts`, about line 58).
7. The strip only exists while Commit mode is on (`renderJfredStrip` removes it otherwise). The real-page check arms the mode first.
8. `tasks.json` `modifiableFiles` for 361 is stale (all `webapp/` paths moved in 3979244). Section 9 lists the real paths; the coordinator must widen the list.
9. The per-dot design (page sends one drawer query per file; server reads that dot) is DROPPED (Decision 19). A commit's files come from the engine at the mark instant. What the code offers for that, verified with `rg`:
    - `computeRepoStateAtTime(histories, when)` (`src/reconstruction_steps.ts:72`) returns every file's text at `when` as a `Map<Path, string>` keyed by ABSOLUTE path; `computeFilesAtStep` (`:85`) is the plain-object form.
    - `histories` (`FileHistory[]`) come from `buildStepTimeline(records, reader)` (`:109`). No `/api/layer1-*` VIEW route builds them: the L1 routes use `collectViewEditEventsByRelativePath` and `computePathReplay` (Edit form), and `buildGroupHistories` (`src/layer1_branches_lanes.ts:63-76`) builds a per-session disk timeline for lane drawers only.
    - The one server path that returns whole-project `stepFileHistories` is `buildReconstructionWithConsent(jsonlPaths, target, allowScripts, onProgress, reconstructPreBaseline)` (`src/viewer_api.ts:74`), used by `/api/range-patch` and `/api/step-files` (`src/viewer_server_range_routes.ts:29,50`). It is cached (memory and disk) and returns `{ document, stepFileHistories }`; `document.steps[i].when` are the engine's step instants. This plan reuses it, as the commit route's engine call (3a).
10. `rememberJfredCommits(view)` runs in `renderLayer1View` BEFORE `renderLayer1Stage(view)` (`webapp/layer1-view-render.ts`, lines 120 and 122). The stage DOM does not exist yet at that moment. A base restore after reload (Decision 12) therefore reads the wire `view.pairs[*].commits[*]` (`{ instant, axisPx, hash }`), never the DOM.
11. `isBeaconNode` (`layer1-cut-beacons.ts`, lines 11-17) accepted only `n-commit`, `n-disk` and `n-snap`. Decision 14 makes an Edit dot (`n-edit`) count. With Decision 19 this only decides which ruler ticks accept a mark and what the message lists; it no longer decides any file's bytes. Phase 5a0.
12. No shared Yes/No function exists. `webapp/app-progress.ts:56-78` (`buildCancelControls`) and `webapp/layer1-components/loading-bar/layer1-progress.ts:73-87` (`attachLayer1CancelButton`) each build their own in-DOM confirm row, tied to one question. `openRunConsent` (`layer1-run-consent.ts:100`) is script-specific. `openToast` (`webapp/layer1-components/details-drawer/layer1-diff-pane-support.ts:40`) has no buttons. Decisions 5, 7 and 15 therefore add ONE small new Yes/No row function (5g). `window.confirm` is not used.
13. Facts about the engine call that the plan must respect:
    - Paths are absolute; the L1 page and git use paths relative to `dir`. `convertToProjectRelativePath(dir, absolute)` (`src/layer1_snapshot_wire.ts:18`) converts and returns `undefined` outside `dir`; those files are not part of the repo and are skipped.
    - The engine text has no final newline (`reconstruction_steps.ts:77`): Decision 20.
    - The engine reads transcripts, sidecar blobs and git evidence, never a project file on the working tree (`rg readFileSync src/reconstruction_*.ts` finds only sidecar, blob, JSONL and sandbox reads). So the first draft's disk-mtime refusal is DROPPED: no engine text comes from the disk file.
    - Engine inputs beyond `jsonlPaths` ride PROCESS-WIDE overrides (`getPathOverrides()`, `src/reconstruction_overrides.ts:23`: `fileHistoryRoot`, `projectCwd`, `repoDir`, `baseCommit`, `sources`), set only by `applyProjectOverrides(projectName)` (`src/viewer_api_projects.ts:79`, project routes) and the CLI. The L1 page has no project name; its `repo` and `dir` are NOT applied to the engine. The L1 routes also ignore the page's `snapshots` list: they find the file-history root through `getFileHistoryRoot(records)` (override, transcript sibling, `~/.claude/file-history`).
    - KNOWN LIMIT (Decision 22, settled): script-run changes are not in the commit (`allowScripts: false`), and the engine finds the project through the process-wide overrides, not through the page's `dir` and `repo`. No new overrides are set.
    - `buildReconstructionWithConsent` blocks the server for the whole build (minutes the first time, cached after). The page shows its progress (Decision 25, 4b and 5c). A disk-cached document revives `Date`, `Path` and `Uuid` leaves (`src/reconstruction_document_cache.ts:30-67`), so `step.when` is a `Date` after a cache hit.
14. Commit mode turns on every node type (Decision 18). `toggleKindBox(box)` (`webapp/layer1-components/show-row/layer1-kind-filter.ts`, exported) already loads edits (`loadEditsOnce`, `webapp/layer1-edits.ts:28`), script runs (`loadScriptRunsOnce`, `webapp/layer1-script-runs.ts:28`) and branches (`loadBranchesOnce`, `webapp/layer1-components/bubbles/layer1-branches.ts:45`) when its box turns on; each of them reads the page URL (`new URLSearchParams(location.search)`) and shows the busy shield. Each toggle also saves the project's hidden kinds (`saveHiddenKinds`), so arming Commit mode saves "no kind hidden" (Decision 24).

## 2. Phase 0: write rails and the no-outside-write proof (the rail code is written first; the proof test is written after the whole build)

Intent: make every git write go through one runner that cannot land outside the temp repo, even when the process runs inside a git hook or from another repo, and prove it once the build is done.

Why the proof is needed: unverified, but git hooks export `GIT_DIR` and `GIT_INDEX_FILE`; a test run from a pre-commit hook would then write to the wrong repo. The runner scrubs those variables and requires an absolute repo path.

Files (new): `src/viewer_api_layer1_jfred_git.ts` (about 45 lines), `tests/jfred-write-test-helpers.ts` (about 90, helper, not a test), `tests/viewer_api_layer1_jfred_git.test.ts` (about 50).

Helpers in `tests/jfred-write-test-helpers.ts` (reuse `executeGitCommand` from `tests/layer1-view-test-helpers.ts`; all instants stated, never read from the clock):
- `createJfredTempRepo(): { repoDir: string; commitHashes: string[] }`: `git init -b trunk` in a `mkdtempSync` dir; `git config user.name` and `user.email` set inside that repo; files `a.txt`, `sub/b.txt`, `run.sh` (mode 755), each ending with a newline; commit C1 at `2026-07-01T10:00:00Z`; edit `a.txt`, commit C2 at `2026-07-01T15:00:00Z`.
- `snapshotRepoState(repoDir): string`: joins `for-each-ref` output, `rev-parse HEAD`, `status --porcelain`, `ls-files -s`, and the sorted list of every file under `.git` with size and `mtimeMs` (so a new object file shows).
- `runWithHostileGitEnvironment(decoyRepoDir, action)`: sets `process.chdir(decoyRepoDir)`, `GIT_DIR=<decoy>/.git`, `GIT_WORK_TREE=<decoy>`, `GIT_INDEX_FILE=<decoy>/.git/index`; runs `action`; restores all four in a `finally`.

Tests (written after the whole build), file `tests/viewer_api_layer1_jfred_git.test.ts`. Only the safety proof is kept.
1. `test_runJfredGit_write_lands_only_in_the_temp_repo`: create temp repo A and decoy repo B (both from `createJfredTempRepo`); record `snapshotRepoState` of B and of A (minus the ref); inside `runWithHostileGitEnvironment(B, ...)` call `runJfredGit(A, ["update-ref", "refs/heads/probe", "HEAD"])`; assert A now lists `refs/heads/probe`; assert B's `snapshotRepoState` is byte-equal to before; assert A's `rev-parse HEAD`, `status --porcelain` and `.git/index` mtime are unchanged.

Code, `src/viewer_api_layer1_jfred_git.ts`, pattern of `readGitOutput` in `src/viewer_api_layer1_refs.ts` (argument array, never a shell string):
```ts
// Git variables that would point a spawned git at another repo or index.
const REPO_POINTER_VARIABLES = ["GIT_DIR", "GIT_WORK_TREE", "GIT_INDEX_FILE", "GIT_OBJECT_DIRECTORY", "GIT_ALTERNATE_OBJECT_DIRECTORIES", "GIT_COMMON_DIR", "GIT_PREFIX"];

export interface JfredGitOptions {
    input?: string;
    env?: Record<string, string>;
}

function buildCleanEnvironment(extra: Record<string, string>): NodeJS.ProcessEnv {
    const environment = { ...process.env };
    for (const name of REPO_POINTER_VARIABLES) {
        delete environment[name];
    }
    return { ...environment, ...extra };
}

export function runJfredGit(repoDir: Path, args: string[], options: JfredGitOptions = {}): string {
    if (!isAbsolute(repoDir.toString()))
        throw new Error(`jfred git needs an absolute repo path: ${repoDir.toString()}`);
    const result = spawnSync("git", args, {
        cwd: repoDir.toString(),
        env: buildCleanEnvironment(options.env ?? {}),
        input: options.input,
        encoding: "utf8",
        maxBuffer: 64 * 1024 * 1024,
    });
    if (result.status !== 0)
        throw new Error(`git ${args[0]} failed in ${repoDir.toString()}: ${result.stderr}`);
    return result.stdout.trim();
}
```
`runJfredGit` trims its output and decodes UTF-8, so it is for text answers (hashes, names, lists). File bytes are read through `readCommittedFileBytes` (`src/viewer_api_layer1_file.ts:29`, already exported). The same hostile-environment proof repeats on the whole commit in Phase 3 (3d test 11).

## 3. Phase 1: wire vocabulary (one home, `layer1-wire-jfred.ts`)

Intent: fix the shared names and types once, so the page, the readers and the writers use one vocabulary.

Files: `webapp/layer1-components/commits-column/layer1-wire-jfred.ts` (18 lines now, about 50 after), `src/viewer_api_layer9_fixture_data.ts` (47, 48). Existing test that must compile after `base` becomes optional (for the test-writing step, not edited now): `tests/viewer_api_layer1_fixture_view.test.ts` (line 33 becomes `base?.shortHash`).

Tests (written after the whole build): none. The first draft's constant test, type-level tests, canned-flag test and subject-prefix test are struck (constants, types, inner helper). `tsc` checks the types; the Phase 2, 3 and 5 behavior tests use the constants.

Code:
```ts
export const JFRED_BRANCH_NAME = "jfred";
export const JFRED_SUBJECT_PREFIX = "jfred: reconstruct to ";
export const JFRED_SHORT_HASH_LENGTH = 8;

export interface WireJfredCommitsOf<I> {
    // Undefined while no base is chosen and no jfred branch exists.
    base?: WireJfredBaseOf<I>;
    commits: WireJfredCommitOf<I>[];
    // Only the fixture sets it: the canned view loads once, the canned base is not saved, the canned Delete stays DOM-only.
    isCanned?: true;
}

// POST body of /api/layer1-jfred-commit; parentShortHash is undefined only for the first commit.
// The files are not in the request: the server computes them from the engine at markInstant (Decision 19).
export interface WireJfredCommitRequestOf<I> {
    baseShortHash: string;
    parentShortHash?: string;
    markInstant: I;
    message: string;
}

export const JfredCommitOutcome = { committed: "committed", unchanged: "unchanged" } as const;

// The reply of /api/layer1-jfred-commit. `unchanged` means the range changes no file and nothing was written;
// nextInstant is the first later engine instant at which some file's text differs, or undefined when none exists.
export type WireJfredCommitReplyOf<I> =
    | { outcome: typeof JfredCommitOutcome.committed; commit: WireJfredCommitOf<I> }
    | { outcome: typeof JfredCommitOutcome.unchanged; nextInstant?: I };
```
Also export the `<string>` instantiations (`WireJfredCommitRequest`, `WireJfredCommitReply`) like `layer1-wire.ts` does. `layer1-jfred-message.ts` builds its first line from `JFRED_SUBJECT_PREFIX` (one-line edit). `buildFixtureJfredCommits` adds `isCanned: true` (type: `Layer1WireView["jfredCommits"]`).

## 4. Phase 2: read side, the real `jfredCommits` and the hidden branch

Intent: make the real server fill `jfredCommits` from `refs/heads/jfred`, and hide that branch from the branch picker.

Files (new): `src/viewer_api_layer1_jfred_read.ts` (about 85), `tests/viewer_api_layer1_jfred_read.test.ts` (about 120). Edited: `src/viewer_api_layer1.ts` (120, 123), `src/viewer_api_layer1_refs.ts` (74, 82), `tests/viewer_api_layer1.test.ts` (77, about 95), `tests/viewer_api_layer1_refs.test.ts` (93, about 125).

Facts the reader relies on (all in the code): jfred commits carry subject `JFRED_SUBJECT_PREFIX + markInstant` (from `buildCommitMessage`); the first commit's parent is the base; author date is the mark instant; `buildLayer1View(...)` already receives `repoDir` and `timeSource`; the ruler places a commit node by committer date unless `CommitTimeSource.author` is chosen, so the base instant must follow `timeSource` or `computeAxisPixelsAt` misaligns the base.

Tests (written after the whole build; behavior only), `tests/viewer_api_layer1_jfred_read.test.ts` (temp repo from `createJfredTempRepo`; build the jfred branch by plain git in the test: `commit-tree` with a message starting `jfred: reconstruct to`, `update-ref refs/heads/jfred`):
1. `test_listJfredBranchCommits_is_undefined_when_the_branch_is_absent`.
2. `test_listJfredBranchCommits_finds_the_base_by_walking_first_parents_to_the_first_non_jfred_subject`: two jfred commits on C2; base hash is C2's full hash.
3. `test_listJfredBranchCommits_lists_commits_oldest_first_with_author_date_short_hash_parent_and_message`: instants equal the stated author dates; `shortHash` has 8 characters; the first commit's `parentShortHash` is the base's short hash; message has no trailing newline.
4. `test_layer1_view_endpoint_places_the_jfred_base_by_committer_date_unless_author_time_is_chosen` (web route): make C2's author date differ from its committer date; call the view endpoint with and without `time=author`; assert `view.jfredCommits.base.instant` for both.
5. In `tests/viewer_api_layer1.test.ts`: change `test_layer1_view_endpoint_never_emits_annotations_or_tool_nodes` to stop asserting the `jfredCommits` absence (keep annotations and toolNodes); add `test_layer1_view_endpoint_emits_empty_jfredCommits_when_the_repo_has_no_jfred_branch`: `view.jfredCommits` deep-equals `{ commits: [] }` and has no `isCanned`.
6. In `tests/viewer_api_layer1_refs.test.ts`: `test_layer1_refs_endpoint_hides_the_jfred_branch_from_the_branch_list`: extend `makeRefsFixtureRepo` use with `git branch jfred`; assert `view.branches` lacks `jfred` and still lists `trunk` and `sidecar`; `head` still `trunk`.

Code:
```ts
export interface JfredBranchRead {
    baseHash: string;
    commits: WireJfredCommitOf<Date>[];
}

// ponytail: one git log of the whole first-parent chain; page it past a few thousand jfred commits.
export function listJfredBranchCommits(repoDir: Path): JfredBranchRead | undefined {
    if (!hasJfredBranch(repoDir))
        return undefined;
    const records = parseJfredLog(runJfredGit(repoDir, ["log", "--first-parent", "--format=%H%x1f%aI%x1f%cI%x1f%P%x1f%B%x1e", `refs/heads/${JFRED_BRANCH_NAME}`]));
    return splitBaseFromCommits(records);
}

export function buildJfredBranchView(repoDir: Path, timeSource: CommitTimeSource): WireJfredCommitsOf<Date> {
    const branch = listJfredBranchCommits(repoDir);
    if (branch === undefined)
        return { commits: [] };
    return { base: readBaseWire(repoDir, branch.baseHash, timeSource), commits: branch.commits };
}
```
`hasJfredBranch` uses `for-each-ref refs/heads/jfred` and tests for empty output (needs no new runner). `parseJfredLog` splits on the `\x1e` record mark and the `\x1f` field mark (unverified: git prints a newline after each record, so trim each record). `splitBaseFromCommits` walks newest-first until a record whose message does not start with `JFRED_SUBJECT_PREFIX`; that record is the base; the commits before it, reversed, are the list; reaching the end with no base throws. The caller reads only `%aI` for commit instants and `%aI` or `%cI` for the base according to `timeSource`. Date type: `new Date(text)`; `shortHash = hash.slice(0, JFRED_SHORT_HASH_LENGTH)`.

`src/viewer_api_layer1.ts` `buildLayer1View` return: add `jfredCommits: buildJfredBranchView(repoDir, timeSource)`. One extra `git for-each-ref` per view; a second `git log` only when the branch exists.

`src/viewer_api_layer1_refs.ts`: replace the `branches` const with a loop (no `filter`, per `plans/coding-requirements.md`):
```ts
const allBranches = splitNonEmptyLines(readGitOutput(...));
const branches: string[] = [];
for (const branch of allBranches) {
    if (branch !== JFRED_BRANCH_NAME)
        branches.push(branch);
}
```
This is the only exclusion point (S24 requirement). Do not add a second filter in `layer1-refs.ts` (client).

## 5. Phase 3: write side, the engine files and the commit on the jfred branch

Intent: turn one pending mark into one commit on `refs/heads/jfred`: the files are the engine's text at the mark instant (Decision 19), written without touching HEAD, the working tree or the user's index; a range that changes no file writes nothing (Decision 21).

Files (new): `src/viewer_api_layer1_jfred_engine.ts` (about 85), `src/viewer_api_layer1_jfred_newline.ts` (about 100), `src/viewer_api_layer1_jfred_compare.ts` (about 70), `src/viewer_api_layer1_jfred_tree.ts` (about 80), `src/viewer_api_layer1_jfred_write.ts` (about 100); test `tests/viewer_api_layer1_jfred_write.test.ts` (about 150, split a second file by the 150-line rule). Edited: `src/viewer_api_layer1_file.ts` (92, 92): only the word `export` before `const COMMIT_HASH_PATTERN`. `src/viewer_api_layer1_route.ts` (91, 91): only the word `export` before `function getRequestedTimeSource` (line 41), so the commit route reads the same `time` param the view route does.

Design (git plumbing, all through `runJfredGit`; unverified until the tests run):
```
GIT_INDEX_FILE=<scratch>/index
git read-tree <parent>                       # seed scratch index from the parent commit
git hash-object -w --stdin-paths             # one call: changed files written as blobs (ONLY after the unchanged check)
git update-index -z --index-info             # "<mode> <blob>\t<path>\0" per changed file; mode kept from the parent
git write-tree
git commit-tree <tree> -p <parent>           # message on stdin; GIT_AUTHOR_DATE / GIT_COMMITTER_DATE in env
git update-ref refs/heads/jfred <new> <old>  # compare-and-swap; 40 zeros means "must not exist"
```
Author date is the mark instant as `"<epoch seconds> +0000"` (milliseconds are dropped, Decision 12a). Committer date is `committedAt` (the route passes `new Date()`). Author and committer names come from the repo's git config; git fails loudly when none is set (Decision 9). The scratch index lives in `mkdtempSync(join(tmpdir(), "jfred-index-"))` and is removed in a `finally` (the `try/finally` precedent is `getGitUnifiedDiff` in `src/render_git_diff.ts`; it hides no error).

3a. Engine files. Intent: get every file's text at the mark instant from the engine, and find the first later instant at which a file's text differs.

New file `src/viewer_api_layer1_jfred_engine.ts`. The function that builds the histories for the route is `buildReconstructionWithConsent` (`src/viewer_api.ts:74`), the same call `/api/range-patch` and `/api/step-files` make. Inputs the request must carry: the view query (`dir`, `repo`, `ref`, repeatable `jsonl`, `time`), the same query `/api/layer1-edits` takes (the page sends `new URLSearchParams(location.search)`, like `webapp/layer1-edits.ts:33`); the server turns `jsonl` into `jsonlPaths` with `listTranscriptFiles(query.getAll("jsonl"))` (`src/viewer_api_layer1_sources.ts`). The `snapshots` (file-history) list is not read by any L1 route today; the engine finds the file-history root itself (section 1 item 13).
```ts
// onProgress is the route's writeNdjsonLine (Decision 25): the engine's stage events reach the page's loading bar.
export function buildJfredReconstruction(jsonlPaths: Path[], onProgress: ProgressSink): BuiltReconstruction {
    return buildReconstructionWithConsent(jsonlPaths, undefined, false, onProgress, true);
}

// Engine text per project-relative path at `when`; a file outside the project folder is not part of the repo.
export function listEngineFilesAt(dir: Path, histories: FileHistory[], when: Date): Map<string, string> {
    const files = new Map<string, string>();
    for (const [absolutePath, text] of computeRepoStateAtTime(histories, when)) {
        const relativePath = convertToProjectRelativePath(dir, absolutePath.toString());
        if (relativePath !== undefined)
            files.set(relativePath, text);
    }
    return files;
}

// The first engine step after the mark at which some file has a text it did not have at the mark; undefined when none.
// ponytail: recomputes the whole state per later step; stop early by changedPaths when a project has thousands of steps.
export function findNextChangingInstant(dir: Path, built: BuiltReconstruction, markInstant: Date, markFiles: Map<string, string>): Date | undefined {
    for (const step of built.document.steps) {
        if (step.when.getTime() > markInstant.getTime()) {
            if (hasChangedText(markFiles, listEngineFilesAt(dir, built.stepFileHistories, step.when)))
                return step.when;
        }
    }
    return undefined;
}
```
`hasChangedText(before, after)`: true when some path of `after` is missing in `before` or has another text; a path only in `before` (a deletion) is not a change, because jfred trees keep repo-only files (Decision 6). `allowScripts: false` means no script is replayed for the commit (Decision 22). Tests: none of its own; proven by the route tests of Phase 4.

3b. Final newline. Intent: give each written file its final newline back when the file's last exact copy at or before the mark ended with one (Decision 20).

New file `src/viewer_api_layer1_jfred_newline.ts`. The engine text drops one final newline (`reconstruction_steps.ts:77`). The last EXACT copy of a file at or before the mark is the latest of three kinds, each with its own instant:
- A git commit blob. One `git log --name-only --no-renames -c core.quotepath=false --format=%x1e%H%x1f<stamp> <ref>` pass (`<stamp>` is `%aI` when the query's `time` is `author`, else `%cI`, the same choice the view makes through `getRequestedTimeSource`) gives, for each path, its newest commit at or before the mark (first occurrence while reading newest first). `ref` is the view's `ref` (`getRequestedRef`, `src/viewer_api_layer1_route.ts:28`). Its bytes: `readCommittedFileBytes(repoDir, path, hash)`. `// ponytail: a path with a newline or a leading quote is not supported.`
- A file-history snapshot. `collectViewSnapshotsByRelativePath(dir, sessionFiles)` (`src/layer1_snapshot_wire.ts:28`) returns each path's `SnapshotPlacement[]` sorted by `instant` (fields `instant`, `sessionId`, `sessionFile`, `version`, `backupFileName`, `isBackupMissing`, `src/layer1_snapshots.ts:12`); take the last one with `instant <= mark` and `isBackupMissing` false. Its bytes: `readSnapshotFileContent(new URLSearchParams({ snapshotSession: sessionFile, sessionId, version, path, dir })).content` (the exact reader the drawer uses, `src/viewer_api_layer1_snapshot.ts:60`).
- The disk file. `statSync(join(dir, path)).mtime` at or before the mark makes the file an exact copy at that mtime. Its bytes: `readWorkingTreeFileBytes(dir, path)` (`src/viewer_api_layer1_file.ts:45`, keeps its escape check).
```ts
export interface ExactCopySource {
    dir: Path;
    repoDir: Path;
    ref: string;
    timeSource: CommitTimeSource;
    sessionFiles: Path[];
}

// The paths whose last exact copy at or before markInstant ended with a newline; a path with no copy is absent.
export function listPathsEndingWithNewline(source: ExactCopySource, relativePaths: string[], markInstant: Date): Set<string>
```
Inside: build the commit map and the snapshot map once, then per path pick the latest of the three copies (equal instants: commit, then snapshot, then disk) and test `bytes.at(-1) === 0x0a`. Tests: none of its own (inner helper); proven by the route tests of Phase 4 (commit copy, snapshot copy, disk copy, and no copy).

3c. Compare and tree. Intent: decide which files differ from the parent tree without writing anything, then build the new tree from the parent tree plus those files.

New file `src/viewer_api_layer1_jfred_compare.ts`:
```ts
// "<path>" to mode for every file of the parent commit, one ls-tree call.
export function readParentModes(repoDir: Path, parentHash: string): Map<string, string>

// The files to write: engine text (plus its final newline when findNewlinePaths says so) that differs from the parent's blob.
// Read-only: no ref, blob or object is written here (`git show parent:path` and a text compare, no `hash-object`).
export function listChangedFiles(repoDir: Path, parentHash: string, engineTexts: ReadonlyMap<string, string>, findNewlinePaths: (relativePaths: string[]) => Set<string>): Map<string, Buffer>
```
`listChangedFiles` algorithm (Decisions 21 and 23, no shortcut): call `findNewlinePaths(allEnginePaths)` once; build each file's final bytes `Buffer.from(text + (hasNewline ? "\n" : ""), "utf8")`; a path absent from the parent modes is a change (a new file); for a present path read the parent blob with `readCommittedFileBytes` and compare the bytes exactly: a difference that is ONLY the re-added final newline IS a change and makes a commit. Return the changed files. Cost: one lookup per engine file per Commit click (one `git log` pass and one snapshot pass are shared; each file then costs a blob or sidecar read and a `git show`); `// ponytail: one process spawn per file; batch with git cat-file --batch when a project has thousands of files.` Files of the parent that the engine does not list stay (Decision 6).

New file `src/viewer_api_layer1_jfred_tree.ts`: `buildTreeWithFiles(repoDir, parentHash, files)` writes each file's bytes to `<scratch>/blob-<n>`, runs `hash-object -w --stdin-paths` with the path list as `input`, formats index-info lines using `readParentModes` (mode kept; a new path is `100644`), runs `update-index` then `write-tree`. `// ponytail: modes of new files are 100644 and symlinks are not special-cased; add when a real repo needs it.`

Tests: none of their own (inner helpers). `commitJfredMark` tests (3d) prove them.

3d. Commit and Delete. Intent: create the commit, move the branch only forward, delete the whole branch as the only undo, and write nothing when the range changes no file.
Tests (written after the whole build), `tests/viewer_api_layer1_jfred_write.test.ts` (each one behavior through `commitJfredMark` or `deleteJfredBranch`; temp repo from `createJfredTempRepo`; `engineTexts` is a hand-made `Map<string, string>` such as `{ "a.txt": "new text" }`, and `findNewlinePaths` is a stub returning a fixed `Set`; split a second file by the 150-line rule):
1. `test_commitJfredMark_first_commit_creates_the_branch_with_the_base_as_parent` (parent is C2's full hash; ref exists).
2. `test_commitJfredMark_never_moves_head_the_working_tree_or_the_index` (`rev-parse HEAD`, `status --porcelain`, `ls-files -s` equal before and after).
3. `test_commitJfredMark_second_commit_has_the_first_commit_as_parent_not_the_base`.
4. `test_commitJfredMark_author_date_is_the_mark_instant_and_committer_date_is_committedAt` (`git log -1 --format=%aI%n%cI`; compare at second precision).
5. `test_commitJfredMark_stores_the_message_verbatim_including_includes_line_and_footnote`.
6. `test_commitJfredMark_tree_holds_the_engine_text_and_keeps_every_other_file_of_the_parent` (`git show jfred:a.txt` equals the engine text; `sub/b.txt` and `run.sh` equal the parent's; a path the engine does not list stays).
7. `test_commitJfredMark_diff_applies_cleanly_to_the_parent_tree`: after the commit, `git clone -q` the temp repo into another temp dir, `git checkout -q <parent>` there, pipe `git diff <parent> <commit>` (run in the temp repo) into `git apply --check` there; assert exit 0 (the S24 proof).
8. `test_commitJfredMark_refuses_a_stale_parent_short_hash` (`/stale/`; branch unchanged).
9. `test_commitJfredMark_refuses_a_missing_parent_when_the_branch_exists_and_a_given_parent_when_it_does_not`.
10. `test_commitJfredMark_returns_the_new_commit_as_the_last_listed_commit`.
11. `test_commitJfredMark_changes_nothing_outside_the_temp_repo`: the Phase 0 scaffold (`runWithHostileGitEnvironment`, decoy repo, `snapshotRepoState`) around a whole commit.
12. `test_commitJfredMark_returns_undefined_and_writes_nothing_when_no_file_differs_from_the_parent` (Decision 21: engine texts equal the parent's files without their final newline and the stub names every path, so the final bytes equal the parent's; `snapshotRepoState` of the temp repo is byte-equal before and after, which includes every file under `.git/objects`, so no blob, tree or commit was written).
13. `test_commitJfredMark_treats_a_final_newline_only_difference_as_a_change` (Decision 23: engine text equals the parent text without its final newline and the stub names no path: a commit is made and `git show jfred:a.txt` lacks the final newline the parent had).
14. `test_commitJfredMark_adds_the_final_newline_for_a_path_the_stub_names_and_not_for_the_others` (Decision 20).
15. `test_commitJfredMark_adds_a_new_path_as_mode_100644` and `..._keeps_the_executable_bit_of_an_existing_path` (`run.sh`).
16. `test_commitJfredMark_leaves_no_jfred_index_folder_in_tmpdir` (count `jfred-index-*` in `tmpdir()` before and after, also after a refused commit).
17. `test_deleteJfredBranch_removes_only_the_jfred_ref` (other refs, HEAD and the working tree equal before and after; the objects stay).
18. `test_deleteJfredBranch_throws_when_the_branch_is_absent`.
Code outline:
```ts
// Undefined means: the range changes no file, and nothing was written.
export function commitJfredMark(
    repoDir: Path,
    request: WireJfredCommitRequest,
    committedAt: Date,
    engineTexts: ReadonlyMap<string, string>,
    findNewlinePaths: (relativePaths: string[]) => Set<string>,
): WireJfredCommitOf<Date> | undefined {
    const tipHash = readJfredTipHash(repoDir);
    const parentHash = resolveParentHash(repoDir, request, tipHash);
    const changedFiles = listChangedFiles(repoDir, parentHash, engineTexts, findNewlinePaths);
    if (changedFiles.size === 0)
        return undefined;
    const treeHash = buildTreeWithFiles(repoDir, parentHash, changedFiles);
    assertTreeChanged(repoDir, parentHash, treeHash);
    const commitHash = createCommitObject(repoDir, treeHash, parentHash, request, committedAt);
    moveJfredBranch(repoDir, commitHash, tipHash);
    return listJfredBranchCommits(repoDir)!.commits.at(-1)!;
}

export function deleteJfredBranch(repoDir: Path): void {
    runJfredGit(repoDir, ["branch", "-D", JFRED_BRANCH_NAME]);
}
```
`assertTreeChanged` throws when the new tree equals the parent's tree: a second guard that can only fire if `listChangedFiles` is wrong (blobs were already written then; they stay unreachable). `resolveParentHash`: tip absent: require `request.parentShortHash === undefined`, then `rev-parse --verify <baseShortHash>^{commit}` after `COMMIT_HASH_PATTERN` (exported in 3) passes; tip present: require `tipHash.startsWith(request.parentShortHash)` and return `tipHash`. `moveJfredBranch` passes the old tip, or 40 zeros when absent, as the third `update-ref` argument (unverified for SHA-256 repos). The branch is append-only: no amend, reset or force path exists in this code.

## 6. Phase 4: routes and the write gate

Intent: expose Commit and Delete over HTTP, refused unless the user started the server with the flag, and answer a no-change range with the next changing instant.

Files (new): `src/viewer_api_layer1_jfred_route.ts` (about 90: body reading, gate, both handlers), `src/viewer_api_layer1_jfred_reply.ts` (about 60: `buildCommitReply`), `src/viewer_api_layer9_fixture_commit.ts` (about 60: the fixture answer, 4b), `tests/viewer_api_layer1_jfred_route.test.ts` (about 150). Edited: `src/viewer_server_layer1_routes.ts` (70, 73), `src/viewer_api_layer1_fixture_routes.ts` (104, 106), `src/viewer_api_layer9_fixture_data.ts` (47, about 55), `src/viewer_server_args.ts` (68, 72), `tests/viewer_server_layer1_routes.test.ts` (62, about 78), `package.json` (see section 8).

Code: routes `POST /api/layer1-jfred-commit?dir=&repo=&ref=&jsonl=...&time=` (the page's `location.search`; body `WireJfredCommitRequest`, reply `WireJfredCommitReply`) and `POST /api/layer1-jfred-delete?repo=` (reply `{ deleted: true }`), copied in shape from `receiveScriptNeeds` (`src/viewer_api_layer1_script_needs.ts`): `assertLocalJsonPost`, `validateExistingFolderParam` for `dir` and `repo`, read the body in `data`/`end` callbacks. The one `try/catch` is the route-body boundary: a throw inside the `end` callback would be uncaught, so the catch sends `sendText(response, 400, String(error))` (`src/viewer_server_routes.ts`, used by `src/viewer_server_range_routes.ts`). It hides nothing (the page shows the text). Decision 10. Why plain text and not `{ error }` JSON: the page reads a non-OK reply with `new Error(await response.text())` (`readLayer1ViewStream`, `layer1-progress.ts:119-121`), so the toast then shows the bare message.

The commit route STREAMS progress (Decision 25) exactly like `/api/layer1-edits?progress=1`: `sendNdjsonBuild(response, build)` (`src/viewer_api_layer1_route.ts:46`) writes the headers, hands `build` a `writeNdjsonLine`, writes each progress event as one NDJSON line and the return value of `build` as the last line; a failure after the headers becomes one `{ kind: "error", label }` line, which the page's `applyStreamLines` throws (`layer1-progress.ts:95-97`). Every check that can fail cheaply runs BEFORE the headers, so a refusal is an HTTP 400 text: the write gate, `assertLocalJsonPost`, `dir` and `repo`, the JSON body, a valid `markInstant`. The engine's own progress events (`{ kind: "progress", label, current?, total? }`, the `ProgressSink` of `src/parse/loadTranscript.ts:11-17`) go out through the same `writeNdjsonLine`: it is passed as the `onProgress` of `buildReconstructionWithConsent`, whose `applyBuildGates` sets it as the reconstruction progress sink. A browser that closes the connection (the loading bar's Cancel) makes the next write throw "client disconnected — build cancelled" (`viewer_api_layer1_route.ts:50-60`), which stops the build; once the last progress line is written the commit step runs to the end (same as the document route, `src/viewer_server_document_stream.ts:35-48`). Unverified: the engine's per-file `try/catch` (`src/reconstruction_renderable.ts:54`) may record that throw as a file failure and let the build continue; the document route has the same behavior, so it is accepted. The delete route is a plain JSON POST (no stream).

The route file, in this order (the write gate comes first so a refused call does no engine work):
```ts
export function receiveJfredCommit(request: IncomingMessage, response: ServerResponse, url: URL): void {
    assertLocalJsonPost(request);
    let body = "";
    request.on("data", (chunk: Buffer) => {
        body += chunk.toString();
    });
    request.on("end", () => answerCommitBody(response, url.searchParams, body));
}

function answerCommitBody(response: ServerResponse, query: URLSearchParams, body: string): void {
    try {
        assertJfredWritesEnabled();
        const input = parseCommitInput(query, body);
        sendNdjsonBuild(response, (writeNdjsonLine) => buildCommitReply(input, writeNdjsonLine));
    }
    catch (error) {
        sendText(response, 400, String(error));
    }
}
```
`parseCommitInput(query, body)` validates `dir` and `repo` (`validateExistingFolderParam`), parses the JSON body into a `WireJfredCommitRequest`, throws when `markInstant` is not a valid date, and returns `{ query, dir, repoDir, request, markInstant }`. In `viewer_api_layer1_jfred_reply.ts`:
```ts
export function buildCommitReply(input: CommitInput, onProgress: ProgressSink): WireJfredCommitReplyOf<Date> {
    const sessionFiles = listTranscriptFiles(input.query.getAll("jsonl"));
    const built = buildJfredReconstruction(sessionFiles, onProgress);
    reportStage(onProgress, "reading the files at the mark");
    const engineTexts = listEngineFilesAt(input.dir, built.stepFileHistories, input.markInstant);
    const source = { dir: input.dir, repoDir: input.repoDir, ref: getRequestedRef(input.query), timeSource: getRequestedTimeSource(input.query), sessionFiles };
    const findNewlinePaths = (relativePaths: string[]): Set<string> => listPathsEndingWithNewline(source, relativePaths, input.markInstant);
    reportStage(onProgress, "comparing the files with the parent commit");
    const commit = commitJfredMark(input.repoDir, input.request, new Date(), engineTexts, findNewlinePaths);
    if (commit !== undefined)
        return { outcome: JfredCommitOutcome.committed, commit };
    reportStage(onProgress, "looking for the next change");
    const nextInstant = findNextChangingInstant(input.dir, built, input.markInstant, engineTexts);
    return { outcome: JfredCommitOutcome.unchanged, nextInstant };
}
```
`buildJfredReconstruction(jsonlPaths, onProgress)` (3a) passes `onProgress` to `buildReconstructionWithConsent`; `reportStage` is `src/viewer_api_records.ts:11`. `nextInstant` is `undefined` (key dropped by `JSON.stringify`) when no later change exists. The reply for an unchanged range is a normal reply (last NDJSON line), not an error. `receiveJfredDelete(request, response, url)` has the same body reading, the gate, `validateExistingFolderParam(query, "repo")`, `deleteJfredBranch`, and `sendJson(response, 200, { deleted: true })`, inside the same one `try/catch` shape (a 400 text on a throw).

4b. Fixture answer (Decision 26). Intent: let the canned page run the real Commit client code against a canned server answer.
New `src/viewer_api_layer9_fixture_commit.ts`, registered in `FIXTURE_ROUTES` (`src/viewer_api_layer1_fixture_routes.ts`) as `["/api/layer1-jfred-commit", (request, response) => receiveFixtureJfredCommit(request, response)]`. It reads the body with the existing `readFixtureRequestBody` (`src/viewer_api_layer6_fixture_needs.ts`), parses it (a malformed body throws: a test bug, loud) and answers through `sendNdjsonBuild` with one progress line (`{ kind: "progress", label: "building the commit" }`) and the reply, so the page's real streaming code runs:
- When `Date.parse(request.markInstant)` equals `Date.parse(FIXTURE_UNCHANGED_MARK_AT)` the reply is `{ outcome: "unchanged", nextInstant: FIXTURE_NEXT_CHANGE_AT }`. The two constants live in `src/viewer_api_layer9_fixture_data.ts`: `FIXTURE_UNCHANGED_MARK_AT = new Date("2026-06-03T11:00:00Z")` (the `early` tick, commit `c7d8e9f0`, `src/viewer_api_layer1_fixture_data.ts:24`) and `FIXTURE_NEXT_CHANGE_AT = new Date("2026-06-03T18:20:00Z")` (the `late` tick, commit `0a1b2c3d`, `:27`). Why this mark: the signed-off flow marks `early`, moves to `late` and commits `late`; it never clicks Commit on `early`, so the canned unchanged reply cannot disturb an existing check.
- Any other mark: `{ outcome: "committed", commit: { instant: <markInstant>, shortHash, parentShortHash, message: <request.message> } }` with `parentShortHash = request.parentShortHash ?? request.baseShortHash` and `shortHash = "c0ffee" + two-digit counter`, where the counter is the number in `parentShortHash` after `c0ffee` plus one (`01` when the parent is the base). This reproduces what the removed `commitPending()` made (the canned commits are `c0ffee01`, `c0ffee02`, so the new one is `c0ffee03`).
Canned Delete does NOT post: after Yes the canned page runs the DOM-only `applyCannedDelete`. Why the smaller change: a fixture delete handler adds a route and nothing the checks read (`validateDelete` reads entries and ticks, not requests). The canned base is not saved to settings either (`saveBaseUnlessCanned`, 5f).
Tests (written after the whole build): `tests/viewer_server_layer1_routes.test.ts` fixture-mode test (the last in the file) now asserts the commit route is answered in fixture mode (an NDJSON body whose last line is the committed reply) and the delete route is not; `test_fixture_commit_route_replies_unchanged_with_the_next_instant_for_the_chosen_mark` and `..._replies_committed_with_the_next_canned_hash_for_any_other_mark`.
```ts
let jfredWritesEnabled = false;
export function enableJfredWrites(): void {
    jfredWritesEnabled = true;
}
function assertJfredWritesEnabled(): void {
    if (!jfredWritesEnabled)
        throw new Error("jfred git writes are off: start the server with --allow-jfred-writes");
}
```
`LAYER1_ROUTES` gets two entries (the dispatch table is the "non-fixture chain"; fixture mode reaches only the commit route, through 4b). `viewer_server_args.ts`: `--allow-jfred-writes` calls `enableJfredWrites()` and is added to `USAGE`. Tests of other modules must not enable the flag for the process: the route test enables it inside the test file only (node runs each file in its own process).

Tests (written after the whole build; web routes only). Struck: the `tests/viewer_server_args.test.ts` flag tests (an inner parse helper); the flag is proven by the route tests. `tests/viewer_api_layer1_jfred_route.test.ts` calls the handlers directly with stand-in `IncomingMessage`/`ServerResponse` as `tests/viewer_api_layer1_refs.test.ts` does for refs (for the body use a `Readable` with `headers` and `socket.localPort`). The engine tests build a temp project folder inside the temp repo with one transcript (builders of `tests/viewer_api_layer1_edit_file.test.ts`): a Write of `a.txt` at an instant after C2, then a second Write at a later instant; `jsonl` names the transcript folder:
- `test_commit_route_refuses_when_writes_are_off` (status 400, text names `--allow-jfred-writes`, repo unchanged by `snapshotRepoState`).
- `test_commit_route_refuses_a_non_json_content_type` and `..._a_foreign_host` (the `assertLocalJsonPost` throws).
- `test_commit_route_with_writes_on_commits_the_engine_text_at_the_mark_instant` (`git show jfred:a.txt` equals the first Write's text, not the second's; the reply holds the commit).
- `test_commit_route_replies_unchanged_with_the_next_changing_instant` (the parent's `a.txt` equals the engine text at the mark: reply `unchanged` with `nextInstant` equal to the second Write's instant; `snapshotRepoState` unchanged).
- `test_commit_route_replies_unchanged_without_a_next_instant_when_no_later_change_exists`.
- `test_commit_route_adds_the_final_newline_when_the_last_commit_copy_of_the_file_ended_with_one` and `..._does_not_add_it_when_that_copy_had_none` (Decision 20, commit copy; the temp repo files end with a newline, so the first case is the default).
- `test_commit_route_takes_the_newline_from_a_snapshot_copy_that_is_newer_than_the_commit_copy` (reuse the snapshot fixture builders of `tests/viewer_api_layer1_snapshot.test.ts`) and `..._from_a_disk_file_whose_mtime_is_at_or_before_the_mark` (`writeFileWithPinnedMtime`).
- `test_commit_route_answers_400_with_the_error_text_for_a_stale_parent`.
- `test_delete_route_with_writes_on_removes_the_branch` and `test_delete_route_refuses_when_writes_are_off`.
- In `tests/viewer_server_layer1_routes.test.ts`: add both paths to `ROUTE_PATHS` (the non-fixture dispatch reaches them: throws `/content type must be/`); the fixture-mode test (last in the file) changes as 4b says.
- The route tests read the commit reply as NDJSON: split the body on newlines; every line before the last is a progress line (`kind: "progress"`), the last line is the reply. `test_commit_route_streams_progress_lines_before_the_reply` asserts at least one progress line and that the last line parses to `{ outcome }`. `test_commit_route_ends_with_an_error_line_when_the_engine_fails` (a `jsonl` folder that makes the build throw: the last line is `{ kind: "error", label }`).

## 7. Phase 5: the page, real Commit and Delete

Intent: make Commit and Delete act on the server for real data; the canned page runs the same Commit client code against the fixture server (Decision 26) and keeps only Delete DOM-only.

Files (new, code): `webapp/layer1-components/commits-column/layer1-jfred-api.ts` (about 60), `webapp/layer1-components/popups/layer1-yes-no-row.ts` (about 40, 5g). Edited (code): `layer1-cut-beacons.ts` (42, 43), `layer1-cut-rules.ts` (32, 32), `layer1-jfred-state.ts` (70, about 120), `layer1-jfred-mode.ts` (31, about 75), `layer1-jfred-message.ts` (46, 47), `layer1-jfred-strip.ts` (125, about 200), `layer1-cut-marks.ts` (82, about 115), `webapp/layer1-settings.ts` (129, about 150), `src/viewer_api_layer1_settings.ts` (82, 83), `webapp/layer1-components/popups/toast-and-hover-popup.css` (10, about 18), `webapp/layer1-components/loading-bar/layer1-progress.ts` (148, about 150: the `init` parameter of `readLayer1ViewStream`, 5c). Tests (written after the whole build, behavior only): new `tests/layer1-jfred-strip-real.test.ts` (about 150: real Commit and Delete clicks, the unchanged popup), new `tests/layer1-cut-marks-edit-dots.test.ts` (about 90: mark clicks, edit dots, base save), edited `tests/layer1-jfred-mode.test.ts` (91, about 150: arming turns every kind on, base restore on render), edited `tests/viewer_api_layer1_settings.test.ts` (118, about 140: `/api/layer1-settings` route). Struck from the first draft (inner helpers or superseded designs): the `layer1-jfred-files` and `layer1-jfred-empty-range` modules and their tests, the `layer1-jfred-api` test, the state, message and cut-beacons helper tests, the `layer1-jfred-base-settings` test. `layer1-settings-restore.ts` is NOT edited: its boot GET already feeds `setCachedProjectSettings`, which is where the saved base is read (5f). `src/viewer_api_layer1_fixture_settings.ts` is NOT edited (5f says why).

5a0. Edit dots count as a beacon (Decision 14). Intent: let a ruler tick that holds only a replayed Edit or Write dot accept a mark, because the engine's text changes at exactly such instants.

Code, one rule, one place: `isBeaconNode` in `webapp/layer1-components/commits-column/layer1-cut-beacons.ts` (lines 11-17) returns true also for `n-edit`: `return classes.contains("n-commit") || classes.contains("n-disk") || classes.contains("n-snap") || classes.contains("n-edit");` (keep the `n-created` and `node` guards first; update the file's header comment). `n-read` (Read dots) and branch lane dots (`bnode`) stay out: the engine text is what the commit holds, so Read dots stop mattering (Decision 19). Every caller goes through `isBeaconNode`; no other branch is added:
- `findLatestBeaconNode` / `listSnapLines` (`layer1-jfred-message.ts:25-45`): an edit dot can be a file's latest dot at or before the mark, so the MESSAGE can list `<path>: [e] at <instant>` (the label is the next sibling, `appendEditNode` writes `[e]`). The message is text for the reader; the commit's bytes come from the engine, so the message line may name a different source than the engine used (unverified that this is acceptable for a reader).
- `readTickBeaconFacts` (`layer1-cut-beacons.ts:18-30`): a tick that holds only an edit dot has `isBeacon: true`, `isCommit: false`, so `findCutRefusal` (`layer1-cut-rules.ts:25-31`) accepts it for a mark and still refuses it as a base (`baseNeedsCommit`).
- `countSkippedBeaconTicks` (`layer1-cut-beacons.ts:32-42`): edit-only ticks between two marks count in "includes N unmarked changes".
- `layer1-cut-paint.ts:58` and `layer1-cut-marks.ts:34,36,72`: scissors paint and mark acceptance follow `readTickBeaconFacts`; no edit needed.
- `CUT_REFUSAL_TEXT[noVerifiedNode]` (`layer1-cut-rules.ts:17`) says "(commit, on-disk or snapshot)": change it to `"No mark here: this time has no node that holds file contents (commit, on-disk, snapshot or edit)."`.
Signed-off scripts this changes:
- `scripts/visual/layer9-probes.ts:39` `BEACON` mirrors the rule as a string (`['n-commit', 'n-disk', 'n-snap']`) and feeds `buildBeaconInstantCount` (line 100, the independent count behind the "includes N unmarked changes" checks): add `'n-edit'` there.
- Commit mode now shows every kind (5h), so the canned page now has edit dots in the DOM when armed. The canned messages `FIRST_SNAP_LINES`, `SECOND_SNAP_LINES` and the "includes 2 unmarked changes" text in `src/viewer_api_layer9_fixture_data.ts:12-33` were pasted from `listSnapLines` with no edit dots, and `layer9-checks.ts:90-92` and `layer9-flow-checks.ts` `isMovedMarkRight` compare them with the page. Re-run the layer9 checks after the build; any fixture edit dot at or before a canned mark changes those lines or counts and the pasted fixture text must be re-pasted. Unverified: whether the canned fixture view has edit dots in those ranges.
- The `derivedOnly` refusal (`TICK_LABELS.derivedOnly`, 07-21 10:00, `layer9-probes.ts:26`) is the tool node `l7-tool-0` (`src/viewer_api_layer7_fixture_data.ts:130`, a `tnode`), not an `n-edit` dot, so it stays. The refusal text is read from `CUT_REFUSAL_TEXT` in `layer9-flow-checks.ts:14`, not typed.
Existing tests this changes (listed for the test-writing step; not edited now): `tests/layer1-cut-beacons.test.ts` lines 63-72 `test_derived_nodes_are_not_beacons` (lists `node n-edit` as a non-beacon: move it to the beacon cases); `tests/layer1-cut-rules.test.ts:56` (the refusal text literal). `tests/layer1-cut-paint.test.ts:60,133` read the text from `CUT_REFUSAL_TEXT` and have no `n-edit` fixture (checked with `rg`), so they stay.
Tests (written after the whole build): page-click, in `tests/layer1-cut-marks-edit-dots.test.ts`: `test_a_tick_that_holds_only_an_edit_dot_accepts_a_mark_and_refuses_a_base` (a REAL edit dot made by `appendEditNode`, `webapp/layer1-components/bubbles/layer1-lane-nodes.ts:63`, from a `WireEdit`; no toast on a mark click; `baseNeedsCommit` toast on a base click) and `test_the_mark_message_lists_the_edit_dot_as_the_files_latest_dot`. Placing a mark sends no request: `test_placing_a_mark_sends_no_request` (stub `fetch`, count 0).

5a. Request query. Intent: send the view query with every jfred request, as the other view-wide routes do.
No code of its own: `layer1-jfred-api.ts` (5c) builds the query with `new URLSearchParams(location.search)` (`webapp/layer1-edits.ts:33`), which holds `dir`, `repo`, `ref`, the repeated `jsonl` and `snapshots`, and `time`. The first draft's per-dot `listSnapNodes`, `buildJfredFile` and `listSnapFiles` are not built. `JfredDraft` stays `{ instant, message }`. Tests: see 5d.

5b. State. Intent: let the state take the server's reply and know whether it is canned.
Code: `JfredBranch.isCanned: boolean`; `loadJfredBranch` sets it from `view.jfredCommits?.isCanned === true`; `appendCommit(commit: JfredCommit)`; `buildCommitRequest(): WireJfredCommitRequest` (`baseShortHash`, `parentShortHash` undefined for the first commit else the tip's short hash, `markInstant` and `message` of the pending draft; throws without a pending mark or a base); `restoreBaseFromHash(view: WireLayer1View, savedHash: string): void` loops `view.pairs[*].commits[*]`, and on `commit.hash === savedHash` sets `branch.base = { instant: commit.instant, shortHash: savedHash.slice(0, JFRED_SHORT_HASH_LENGTH) }` and returns (nested `for` and `if`, no `find`); `movePendingMark(instant)` is not state (5e). `commitPending()` stays, canned only.
Tests (written after the whole build): none of the state functions gets its own test (inner helpers, struck). They are proven by the page-click tests of 5d.

5c. API. Intent: send the two writes, show the busy label while the slow engine build runs, and hand the reply back.
Code: Commit reuses the page's existing streaming reader and loading bar (Decision 25). The existing view loads (`loadEditsOnce`, `webapp/layer1-edits.ts:28-55`; script runs; branches) do the same three things, and Commit copies that shape: `openBusyShield("starting")`, `renderLayer1Progress("starting")`, `readLayer1ViewStream(url, renderBothProgress)`, then `hideLayer1Progress()` and `closeBusyShield()`. `renderBothProgress(label, current, total)` calls `renderLayer1Progress` and `renderBusyShield` (a 3-line copy of the private one in `layer1-edits.ts:14-17`; the project keeps one copy per loader). Differences: the route is a POST, so one edit to `webapp/layer1-components/loading-bar/layer1-progress.ts` (148 lines, +2): `readLayer1ViewStream<ViewType>(url, onProgress = renderLayer1Progress, init?: RequestInit)` passes `{ ...init, signal: controller.signal }` to `fetch` (line 118); and no `try/catch/finally` here (the project rule allows only two): a failure leaves the bar and the shield up, so `reportJfredFailure` (5d) calls `hideLayer1Progress()` and `closeBusyShield()` before its toast.
`layer1-jfred-api.ts`:
```ts
export async function postJfredCommit(request: WireJfredCommitRequest): Promise<WireJfredCommitReply | undefined> {
    openBusyShield("starting");
    renderLayer1Progress("starting");
    const reply = await readLayer1ViewStream<WireJfredCommitReply>(
        `/api/layer1-jfred-commit?${new URLSearchParams(location.search)}`,
        renderBothProgress,
        { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(request) },
    );
    hideLayer1Progress();
    closeBusyShield();
    return reply;
}

export async function postJfredDelete(): Promise<void> {
    const response = await fetch(`/api/layer1-jfred-delete?${new URLSearchParams(location.search)}`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: "{}",
    });
    if (!response.ok)
        throw new Error(await response.text());
}
```
`readLayer1ViewStream` returns `undefined` when the user clicked the loading bar's Cancel (`stopLayer1Load`, `layer1-progress.ts:73-90`, aborts the fetch): the page then keeps the pending mark and shows nothing (5d `applyCommitReply`). The non-OK reply (a 400 text) and an error line both throw `Error(text)`, which `reportJfredFailure` shows.
Tests (written after the whole build): none of their own; the route, query (the page's `location.search`), JSON header, the streamed progress painting (the loading bar label changes while the stream runs: a stub `fetch` returning a `ReadableStream` of NDJSON lines) and the error text on a 400 are asserted through the click tests of 5d.

5d. Strip actions and mode. Intent: post Commit on every branch, branch only Delete and the view load on `isCanned`; ask before Delete on every branch; turn an `unchanged` reply into the Yes/No question.
Tests (written after the whole build; page clicks and the page render only):
- `tests/layer1-jfred-strip-real.test.ts` (new; stub `globalThis.fetch`; answer a Yes/No row by clicking its `.yesno-yes` or `.yesno-no` button; the existing `tests/layer1-jfred-strip.test.ts` and `layer1-jfred-strip-mode.test.ts` delete tests must also click Yes now, section 9):
    - `test_commit_click_on_a_real_branch_posts_the_view_query_and_shows_the_server_hash` (one request to `/api/layer1-jfred-commit` with the page's `location.search` params and the JSON header; the body holds `baseShortHash`, `parentShortHash` (undefined for the first commit), `markInstant`, `message` and NO `files`; entry hash equal to the reply's; drawer shows the message; no `c0ffee`).
    - `test_commit_click_on_a_canned_branch_posts_like_a_real_one` (Decision 26: an `isCanned` view, one request, the entry is appended from the reply).
    - `test_commit_click_paints_the_streamed_progress_on_the_loading_bar_and_closes_it_after_the_reply` (stub `fetch` returns a `ReadableStream` of two progress lines and the reply; the loading bar label shows the progress label, then the bar and the busy shield are hidden).
    - `test_cancelling_the_commit_keeps_the_pending_mark_and_shows_no_toast` (the stream aborts through the loading bar's Cancel).
    - `test_failed_commit_keeps_the_pending_mark_shows_the_error_toast_and_rethrows` (a 400 text, and separately an error line in the stream; both hide the bar and the shield).
    - `test_an_unchanged_reply_asks_to_move_the_mark_and_changes_no_entry` (reply `{ outcome: "unchanged", nextInstant }`: one `#yesno-row` whose text names `nextInstant`; the pending entry and the commits are unchanged).
    - `test_answering_yes_moves_the_pending_mark_to_the_first_markable_tick_at_or_after_the_next_instant` (the pending entry's instant equals that tick's, whatever the DOM order of the ticks; the drawer shows the pending message again with the Commit button; no second request is sent until the user clicks Commit).
    - `test_answering_no_keeps_the_pending_mark_where_it_was`.
    - `test_an_unchanged_reply_without_a_next_instant_shows_the_no_later_change_toast_and_no_row`.
    - `test_answering_yes_with_no_markable_tick_after_the_next_instant_shows_the_no_tick_toast`.
    - `test_delete_click_asks_a_yes_no_question_before_any_request` (real and canned branch alike, Decision 16: the row shows `DELETE_QUESTION`, zero requests, entries unchanged).
    - `test_delete_click_answered_no_sends_no_request_and_keeps_the_entries`.
    - `test_delete_click_answered_yes_on_a_real_branch_posts_to_the_delete_route_then_clears_the_entries`.
    - `test_delete_click_answered_yes_on_a_real_branch_clears_the_saved_base_hash` (the settings route receives `{ dir, jfredBaseHash: "" }`).
    - `test_delete_click_answered_yes_on_a_canned_branch_clears_the_entries_and_sends_no_request`.
- `tests/layer1-jfred-mode.test.ts`: `test_real_view_shows_the_button_with_no_base`; `test_real_view_reload_replaces_commits_from_the_server`; `test_real_view_reload_restores_the_base_from_the_saved_hash_when_the_server_has_none` (seed the cache with `setCachedProjectSettings({ [dir]: { ..., jfredBaseHash } })` as the boot GET would, render a view whose `pairs` hold that commit, click Commit mode, assert the strip shows the base entry); `test_real_view_reload_prefers_the_server_base_over_the_saved_hash`; `test_real_view_reload_clears_a_saved_hash_that_no_commit_of_the_view_has` (Decision 17: no base entry, and the settings route receives `{ dir, jfredBaseHash: "" }`); `test_real_view_reload_ignores_a_saved_hash_for_another_project_folder` (cache keyed by `dir`); `test_canned_view_loads_only_once` and `test_canned_view_ignores_the_saved_hash`; and the arming tests of 5h.
Code, `layer1-jfred-strip.ts`:
```ts
function applyPendingCommit(): void {
    void postJfredCommit(buildCommitRequest()).then(applyCommitReply, reportJfredFailure);
}

function applyCommitReply(reply: WireJfredCommitReply | undefined): void {
    if (reply === undefined)
        return;
    if (reply.outcome === JfredCommitOutcome.committed) {
        applyServerCommit(reply.commit);
        return;
    }
    offerMoveForUnchangedRange(reply.nextInstant);
}
```
The canned page runs this same code (Decision 26): the fixture server answers (4b). `commitPending()` in `layer1-jfred-state.ts` and the canned branch of `applyPendingCommit` are no longer called: comment them out (disable, do not delete). `reply === undefined` means the user cancelled through the loading bar: nothing changes. `reportJfredFailure(error)` calls `hideLayer1Progress()` and `closeBusyShield()` (a failed stream leaves them up, 5c), then `openToast(String(error))`, then `throw error` (Decision 8). `applyServerCommit(commit)` does `appendCommit`, `renderJfredEntries`, `repaintCutMarks`, `openJfredMessage(commit)`.
Delete asks first on the real AND the canned branch (Decisions 7, 15, 16), through `askYesNo` (5g):
```ts
const DELETE_QUESTION = "Delete the jfred branch? This removes every jfred commit from the list.";

function executeDeleteClick(): void {
    void askYesNo(DELETE_QUESTION, "Yes, delete", "No").then(applyDeleteAnswer);
}

function applyDeleteAnswer(isYes: boolean): void {
    if (!isYes)
        return;
    if (readJfredBranch().isCanned) {
        applyCannedDelete();
        return;
    }
    void postJfredDelete().then(applyServerDelete, reportJfredFailure);
}

function applyServerDelete(): void {
    deleteJfredBranch();
    saveJfredBaseHash("");
    renderJfredEntries();
    repaintCutMarks();
}
```
`applyCannedDelete` is the current body of `executeDeleteClick` (`deleteJfredBranch`, `renderJfredEntries`, `repaintCutMarks`), moved unchanged. Signed-off checks that change because the canned page now asks: section 8 (6b).
`layer1-jfred-mode.ts`: keep `isBranchLoaded` for the canned branch (load once). For a real view call `loadJfredBranch(view)` on every `renderLayer1View`; then `restoreSavedBase(view)` (5f). Without a flag in the wire the page cannot tell fixture from real except through `isCanned`, so no other switch is added.

5e. Unchanged range. Intent: when the server says the range changes no file, ask whether to move the range-end mark to the first later ruler item at which some file's text differs (Decisions 5 and 21).

How the page knows: it does not. Placing a mark sends no request (the signed-off layer9 check stays). The server compares the engine's files at the mark instant, with the newline rule, to the parent commit's tree at Commit click, before any write (3c, 3d), and replies `unchanged` with `nextInstant`. The page then asks (`askYesNo`, 5g); `openToast` says "no later change" when `nextInstant` is absent (text only, no move offered). The first draft's dot-identity check is dropped.
The move needs the ruler, which `layer1-cut-marks.ts` owns, while the question lives in the strip. `layer1-cut-marks.ts` already imports the strip, so the strip cannot import it back without a cycle; use the registration pattern the project already has (`registerKindFilterChange`, `layer1-kind-filter.ts:21`). In `layer1-jfred-strip.ts`:
```ts
const MOVE_QUESTION_START = "This range changes no file, so no commit is made. Move the end mark to ";
const NO_LATER_CHANGE_TEXT = "No commit: this range changes no file, and no later time changes a file.";
const NO_LATER_TICK_TEXT = "No commit: a later time changes a file, but no ruler item can hold a mark there.";

let movePendingMark: (instant: string) => boolean = () => {
    throw new Error("no pending-mark mover is registered");
};

export function registerPendingMarkMover(mover: (instant: string) => boolean): void {
    movePendingMark = mover;
}

function offerMoveForUnchangedRange(nextInstant: string | undefined): void {
    if (nextInstant === undefined) {
        openToast(NO_LATER_CHANGE_TEXT);
        return;
    }
    const question = `${MOVE_QUESTION_START}${nextInstant}, the first later time that changes a file?`;
    void askYesNo(question, "Yes, move it", "No").then((isYes) => applyMoveAnswer(isYes, nextInstant));
}

function applyMoveAnswer(isYes: boolean, nextInstant: string): void {
    if (!isYes)
        return;
    if (!movePendingMark(nextInstant))
        openToast(NO_LATER_TICK_TEXT);
}
```
In `layer1-cut-marks.ts`: `installCutMarkClick()` also calls `registerPendingMarkMover(movePendingMarkToInstant)`, and
```ts
// The earliest markable ruler tick at or after the instant; false when none exists.
function movePendingMarkToInstant(instant: string): boolean {
    const snapshot = collectStageBubbles();
    let bestTick: HTMLElement | undefined;
    let bestMs = Infinity;
    for (const tick of getRequiredElementById("ruler").querySelectorAll<HTMLElement>(".tick")) {
        const facts = readTickBeaconFacts(tick, snapshot);
        if (facts.instantMs >= Date.parse(instant)) {
            if (facts.instantMs < bestMs) {
                if (findCutRefusal({ ...facts, tipMs: readTipMs() }) === undefined) {
                    bestTick = tick;
                    bestMs = facts.instantMs;
                }
            }
        }
    }
    if (bestTick === undefined)
        return false;
    setPendingMark(readTickInstant(bestTick));
    renderJfredEntries();
    repaintCutMarks();
    openPendingMessage();
    return true;
}
```
The move re-creates the pending mark and re-opens its message with the Commit button; the user clicks Commit again (no automatic commit). `applyBaseMark` is `applyTickMark`'s base branch moved to its own function: it reads `readCommitHash(tick, snapshot)` (was `readCommitShortHash`; returns the full `event.element.title`), calls `setBase({ instant, shortHash: hash.slice(0, JFRED_SHORT_HASH_LENGTH) })` and `saveBaseUnlessCanned(hash)` (5f). The forward-mark branch is unchanged from today.
The canned page: the fixture server answers `unchanged` plus `nextInstant` for one chosen mark (4b: the `early` tick answers with the `late` instant), so the canned page runs this code and shows the popup (Decisions 16 and 26).
Tests (written after the whole build): the unchanged-reply click tests of 5d. The tick choice (earliest markable tick, DOM order not trusted, a tick with no beacon is skipped) is proven by `test_answering_yes_moves_the_pending_mark_to_the_first_markable_tick_at_or_after_the_next_instant` with ticks added in reverse order and one beacon-less tick between.

5f. Base survives a page reload. Intent: keep the base chosen before the first Commit across a reload, with no new route (Decision 12c).

How it flows. Save: `applyBaseMark` in `layer1-cut-marks.ts` calls `saveJfredBaseHash(fullCommitHash)`, which POSTs `{ dir, jfredBaseHash }` to the existing `/api/layer1-settings` (the server merges partial records by `dir`, `saveLayer1Project` in `src/viewer_api_layer1_settings.ts`). Restore: the boot GET `loadSavedSettings` (`webapp/layer1-settings-restore.ts`) already calls `setCachedProjectSettings(saved.projects)`, so the field arrives in `cachedProjectSettings` with no edit to the restore file; `rememberJfredCommits` reads it through `getJfredBaseHashForProject(dir)` and `restoreBaseFromHash` (5b). The server's base wins once the branch exists, because `restoreBaseFromHash` runs only while `readJfredBranch().base` is undefined. Clear: Delete's `applyServerDelete` (5d) calls `saveJfredBaseHash("")`. The empty string is the clear value because `JSON.stringify` drops `undefined` and the server merge (`{ ...existing, ...project }`) would keep the old hash. A saved hash that no commit of the current view has is CLEARED (Decision 17): `restoreSavedBase` calls `saveJfredBaseHash("")` after a restore that left the base unset.

Tests (written after the whole build; page clicks, page render and the settings route):
- `tests/layer1-cut-marks-edit-dots.test.ts`: `test_placing_the_base_on_a_real_branch_saves_the_full_commit_hash` (the recorded settings POST is `{ dir, jfredBaseHash: <40-character hash> }`); `test_placing_the_base_on_a_canned_branch_sends_no_request` (keeps the fixture's request-count checks true).
- `tests/viewer_api_layer1_settings.test.ts` (web route): `test_layer1_settings_route_keeps_jfredBaseHash_when_other_fields_are_saved_later`; `test_layer1_settings_route_replaces_jfredBaseHash_with_the_empty_clear_value`.
- Restore, clear on Delete, and clear on an unmatched hash: the mode tests and the Delete tests of 5d.
Code:
- `src/viewer_api_layer1_settings.ts` and `webapp/layer1-settings.ts` (two copies of `Layer1ProjectSettings`): add `jfredBaseHash?: string;`. No other server change.
- `webapp/layer1-settings.ts`, modeled on `saveHiddenKinds` / `getHiddenKindsForProject` (no `.catch`: a failed save stays loud, per the no-hiding rule; `saveFolderCollapseState` swallows, this one does not):
```ts
export function getJfredBaseHashForProject(dir: string): string {
    return cachedProjectSettings[dir]?.jfredBaseHash ?? "";
}

// The base chosen before the first Commit auto-saves like view state; "" clears it.
export function saveJfredBaseHash(jfredBaseHash: string): void {
    const dir = getInputById("dir").value.trim();
    if (dir === "") {
        return;
    }
    cachedProjectSettings[dir] = { ...cachedProjectSettings[dir], dir, jfredBaseHash } as Layer1ProjectSettings;
    void fetch("/api/layer1-settings", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ dir, jfredBaseHash }),
    });
}
```
- `layer1-cut-marks.ts`: `saveBaseUnlessCanned(hash)`: `if (!readJfredBranch().isCanned) saveJfredBaseHash(hash);` (one condition).
- `layer1-jfred-mode.ts`:
```ts
function restoreSavedBase(view: WireLayer1View): void {
    if (readJfredBranch().base !== undefined)
        return;
    const savedHash = getJfredBaseHashForProject(getInputById("dir").value.trim());
    if (savedHash === "")
        return;
    restoreBaseFromHash(view, savedHash);
    if (readJfredBranch().base === undefined)
        saveJfredBaseHash("");
}
```
- Fixture settings (`src/viewer_api_layer1_fixture_settings.ts`): unaffected. `buildFixtureSettings` never carries the field, so a fixture page restores nothing; `receiveFixtureSettings` discards every POST body, and the canned branch never posts (`saveBaseUnlessCanned`), so `layer9-flow-checks.ts` request counts stay equal. The Save button's `readCurrentSettings` does not send the field, and the server merge keeps the stored value.
- Do-not-touch check: no file of section 9 is on the section 0 list. `layer1-ruler-click.ts` stays read-only (imported by `layer1-cut-marks.ts` for `collectStageBubbles`).

5g. Yes/No row (Decision 15). Intent: one small in-page Yes/No question that the Delete button (5d) and the unchanged-range popup (5e) both use, in the house style of the cancel confirm rows (`webapp/app-progress.ts:56-78`, `webapp/layer1-components/loading-bar/layer1-progress.ts:73-87`: a row with the question and two buttons, no `window.confirm`).

It lives in a NEW file, `webapp/layer1-components/popups/layer1-yes-no-row.ts` (about 40 lines, at most 150), next to the other popups; callers import `askYesNo` from `../popups/layer1-yes-no-row.ts`. It stays one function: the row, the two buttons and the promise are all inside it. The buttons are plain `button` elements (`layer1.html` does not load `styles.css`, so `toolbar-btn` has no style there; the loading bar styles plain `.loadbar button`).
```ts
const ROW_ID = "yesno-row";

export function askYesNo(question: string, yesText: string, noText: string): Promise<boolean> {
    if (document.getElementById(ROW_ID) !== null)
        throw new Error("a yes/no question is already open");
    return new Promise((resolve) => {
        const yesButton = createElement("button", { class: "yesno-yes", text: yesText });
        const noButton = createElement("button", { class: "yesno-no", text: noText });
        const row = createElement("div", { id: ROW_ID, class: "yesno-row" }, [createElement("span", { text: question }), yesButton, noButton]);
        const answer = (isYes: boolean): void => {
            row.remove();
            resolve(isYes);
        };
        yesButton.addEventListener("click", () => answer(true));
        noButton.addEventListener("click", () => answer(false));
        document.body.append(row);
    });
}
```
A second call while a row is open throws (loud, not silent). Style: add `.yesno-row` (fixed at the bottom right like `.dtoast`, `z-index` above it, `display: flex`, gap, `var(--surface)`, `var(--border)`, `var(--ink)`) and `.yesno-row button { font-size: 11px; padding: 1px 8px; }` to `webapp/layer1-components/popups/toast-and-hover-popup.css` (already imported by `webapp/layer1-styles.css:30`). `createElement` is `webapp/app-dom.ts:20`. Tests (written after the whole build): none for `askYesNo` itself (inner helper); the click tests of 5d prove it.

5h. Commit mode turns on every node type (Decision 18). Intent: make sure edit dots (and every other kind) are loaded and shown whenever Commit mode is on, so every ruler item that can change a file can take a mark.

In `layer1-jfred-mode.ts`, `toggleCommitMode` becomes async. Turning the mode ON first turns on every kind box through the exported `toggleKindBox` (it loads edits, script runs and branches when their box turns on, and saves the hidden kinds); the mode arms only when every box ended up checked. Turning the mode OFF leaves the kinds as they are.
```ts
const KINDS_NOT_LOADED_TEXT = "Commit mode needs every node type, and one did not load. Commit mode stays off.";

async function turnOnEveryKind(): Promise<boolean> {
    for (const box of document.querySelectorAll<HTMLInputElement>("#show-row input[data-kind]")) {
        if (!box.checked) {
            box.checked = true;
            await toggleKindBox(box);
        }
    }
    for (const box of document.querySelectorAll<HTMLInputElement>("#show-row input[data-kind]")) {
        if (!box.checked)
            return false;
    }
    return true;
}

async function toggleCommitMode(): Promise<void> {
    if (!readJfredBranch().isArmed) {
        if (!(await turnOnEveryKind())) {
            openToast(KINDS_NOT_LOADED_TEXT);
            return;
        }
    }
    setArmed(!readJfredBranch().isArmed);
    getRequiredElementById("commit-mode").classList.toggle("current", readJfredBranch().isArmed);
    repaintCutMarks();
    refreshJfredStrip();
}
```
(Write the nested `if` as two nested ifs; the snippet's `!(await ...)` is the one condition.) `toggleKindBox` resets a box to unchecked when its load fails or is cancelled (`layer1-kind-filter.ts`), so a cancelled edit load leaves the mode off with the toast. The loaders read `location.search`, so `dir`, `repo`, `ref` and `jsonl` are the page's.
Effects to know: each toggle saves the project's hidden kinds, so arming saves "no kind hidden", and turning Commit mode off does NOT restore the earlier hidden kinds: every kind stays shown (Decision 24, no code for it: the off branch of `toggleCommitMode` touches no box); the first arming on a real project runs the edit, script-run and branch loads with their busy shield (slow on a large project).
Signed-off checks this changes, because arming is now asynchronous and the canned page then shows edit, script-run, branch and tool nodes: every script that clicks `#commit-mode` through `COMMIT_MODE_CLICK` (`scripts/visual/layer9-probes.ts:49`, a click plus a fixed 200 ms settle) and then reads tick or strip state: `layer9-flow-checks.ts:137`, `layer9-branch-checks.ts:99`, `layer9-layout-checks.ts:118,120`, `layer9-checks.ts:80,151`, `computed-style-states.ts:69`, `ruler-ui-review-checks.ts:90,93`, `ruler-ui-commit-checks.ts:38`. Change `COMMIT_MODE_CLICK` to click and then wait until `#commit-mode` has the `current` class (or the toast shows) and the loading bar is hidden, with a timeout. The tick-state expectations (`isArmedPaintRight`, `isUnarmedPaintRight`, the layout slack and overlap numbers) were signed off with only the default kinds shown: re-run them after the build and re-baseline any number that moved because edit dots and ticks now exist. Unverified: that the fixture server answers `/api/layer1-edits`, `/api/layer1-script-runs` and `/api/layer1-branches` (fixtures exist: `src/viewer_api_layer3_fixture_replay.ts`, `tests/viewer_api_layer1_fixture_branches.test.ts`).
Existing tests this changes (test-writing step): `tests/layer1-jfred-mode.test.ts` (it reads `#commit-mode` at line 25; arming is async and needs the show row and stubbed loader routes).
Tests (written after the whole build; page clicks), in `tests/layer1-jfred-mode.test.ts`: `test_arming_commit_mode_checks_every_kind_box_and_loads_edits` (stub `fetch` for `/api/layer1-edits`, `/api/layer1-script-runs`, `/api/layer1-branches`; click `#commit-mode`; every `#show-row input[data-kind]` is checked, the mode is on); `test_arming_commit_mode_stays_off_with_a_toast_when_a_kind_does_not_load` (one route answers 500); `test_turning_commit_mode_off_leaves_the_kinds_on`.

## 8. Phase 6: glossary and browser checks

Intent: document the two named surfaces and prove the real page end to end against a temp repo.

6a. Intent: close the glossary gap S24 names (no Branch picker row) and name the new column.
`docs/ui-component-glossary.md` (32, 35): add rows "Branch picker" (`layer1-refs.ts`, `#branch`, `#commit` as the commit picker, `.repo-only` until `.repo-ok`; note that the jfred branch is hidden by `buildLayer1RefsView`) and "Commits column / Commit mode" (`layer1-jfred-strip.ts`, `layer1-cut-marks.ts`, `#jfred-strip`, `#commit-mode`, `.jnode`, `.jchain`, `#yesno-row`). The glossary is a project doc, not truth: verify each id with `rg` before writing it.

6b. Intent: keep the signed-off fixture checks valid now that the canned page posts Commit to the fixture server, asks the Delete question and arms with every kind on (Decisions 16, 18, 26).
The canned page now sends ONE jfred request, the Commit POST (answered by 4b); canned Delete stays DOM-only and the canned base is not saved to settings. What must change in `scripts/visual` (checked by `rg` on `jdelete`, `DELETE_CLICK`, `COMMIT_CLICK`, `isCommitRight`, `COMMIT_MODE_CLICK`, `BEACON`):
1. `layer9-probes.ts:47` `DELETE_CLICK` clicks `#jfred-strip .jdelete` and settles; the Yes/No row now appears and nothing is deleted. Change it to click `.jdelete`, wait, then click `#yesno-row .yesno-yes`, then settle. It is used once, in `validateDelete` (`layer9-branch-checks.ts:73-75`), so the three checks after it stay as written.
2. Add one new check before `validateDelete` in `layer9-branch-checks.ts`: "L9 Delete asks first": click `.jdelete` only (new probe `DELETE_OPEN`), assert exactly one `#yesno-row`, the entries unchanged, the request count unchanged (`REQUEST_COUNT`), then click `.yesno-no` (new probe) and assert the row is gone and the entries unchanged.
3. `layer9-probes.ts:39` `BEACON` gets `'n-edit'` (5a0).
4. `COMMIT_MODE_CLICK` waits for the mode to be on (5h), and the tick-state and layout numbers are re-run and re-baselined (5h list).
5. F6 request-count checks (Decision 26), the only checks that read a request count (`REQUEST_COUNT` is `performance.getEntriesByType('resource').length`, `layer7-probes.ts:27`, so the streamed POST counts as one entry):
    - `validatePendingMark` (`layer9-flow-checks.ts:~150-160`): "placing and moving a mark sends no request" stays TRUE and unchanged: placing a mark sends nothing, and `requestsBefore` is read inside the function.
    - `isCommitRight` (`layer9-flow-checks.ts:109-113`): `after.requests === before.requests` becomes `after.requests === before.requests + 1`, and the check title at `validateCommit` (`layer9-flow-checks.ts:166`) changes from "...with no request" to "...with one commit request". `tests/layer9-flow-checks.test.ts:177` (`isCommitRight(PENDING_FACTS, COMMITTED_FACTS)`) and the `requests: 101` mutation near line 170 need `COMMITTED_FACTS.requests` to be the pending value plus one (test-writing step).
    - `COMMIT_CLICK` (`layer9-probes.ts:48`, a click plus the fixed 200 ms `SETTLE`): the click now starts an async stream. Change it to click `#jfred-commit-button`, then wait (`page.waitFor`, as `rerenderThroughTimeToggle` does, `layer9-branch-checks.ts:~66`) until `document.getElementById('jfred-commit-button') === null || document.getElementById('yesno-row') !== null`, with a timeout.
    - `isMessageKept` and the "parent is the last commit" part of `isCommitRight` stay true: the fixture reply returns `request.message` verbatim and `parentShortHash = request.parentShortHash`, and the new hash is `c0ffee03`.
    - No other check reads a request count after a Commit: `COMMIT_CLICK` is used only at `layer9-flow-checks.ts:164` (checked with `rg`); `ruler-ui-commit-checks.ts` clicks Delete, not Commit.
6. One NEW check, `validateUnchangedRange`, in `layer9-flow-checks.ts`, run in `validateCommitMode` (`layer9-checks.ts:~150-158`) right after `validateRefusals` and BEFORE `validatePendingMark`: click the `early` tick (the canned unchanged mark, 4b); click Commit (`COMMIT_CLICK`, which waits for the row); assert exactly one `#yesno-row` whose text includes `2026-06-03T18:20:00`, one pending entry still present, the entry count unchanged, and the request count up by one; click `.yesno-no` (new probe) and assert the pending entry is still on the `early` tick; click Commit again, then `.yesno-yes` (new probe): assert the pending entry now sits on the `late` tick (`cut-pending` class) and the drawer shows the Commit button again. Why this position: the state after it (pending at `late`) is a state `validatePendingMark` re-creates anyway (it clicks `early`, then `late`), and the later `validateCommit` still commits `late`.
7. `mockup.ts` and `mockup-checks*.ts` never click Delete, mark a tick or arm Commit mode (checked with `rg`), so they stay unchanged.
Run `npm run visual:mockup` and `npm run visual` (layer9 checks) one at a time at the end as the regression gate.

6c. Intent: prove the real page writes a real commit from the engine text, against a temp repo only.
New files: `scripts/visual/layer9-real-repo.ts` (about 110: creates the temp repo, the project folder and one transcript folder with stated dates: a Write of `a.txt` after the base commit and a second Write later; builders as `scripts/visual/layer6-real.ts` and `tests/viewer_api_layer1_edit_file.test.ts` build theirs, unverified that they fit), `scripts/visual/layer9-real-checks.ts` (about 140), `scripts/visual/layer9-real-judges.ts` (about 80, pure judges), `scripts/visual/layer9-real.ts` (about 110, runner modeled on `scripts/visual/layer6-real.ts`: free port, temp `--settings-file`, `--cache-file`, `--sandbox-memo-file`, settings-hash guard, `tsc -p tsconfig.webapp.json` first; the page URL carries `jsonl=<the transcript folder>`). Tests (written after the whole build): none for these scripts; the real-page run itself is the behavior proof. The runner takes no repo argument and builds its own temp repo, so it cannot reach the jot repo.
Checks (each is a `reportCheck`, one per line):
1. R1 with no jfred branch the "Commit mode" button is visible (not hidden), and no `#jfred-strip` exists until the mode is on.
2. R2 server started WITHOUT the flag: arm, mark, click Commit; a toast names `--allow-jfred-writes`; `git for-each-ref refs/heads/jfred` in the temp repo is empty.
3. R3 server restarted WITH the flag: arming turns on every kind box (R3c); a click on a commit tick sets the base entry; a click on a later tick gives a pending entry and the Commit button.
3a. R3a base survives a reload: after the base click and before any Commit, the temp `--settings-file` holds `jfredBaseHash` equal to the full hash of that commit; reload the page, arm, and the strip shows the same base entry again.
3b. R3b unchanged range: mark a tick at which the engine text of every file equals the base tree; click Commit; the page shows one `#yesno-row` naming the next changing instant; `git for-each-ref refs/heads/jfred` is still empty and `snapshotRepoState`-style listing of `.git/objects` is unchanged; click `.yesno-no` and the pending entry is still there; click Commit again and `.yesno-yes`: the pending entry moves to the first markable tick at or after that instant; click Commit: the commit is made (R4 holds).
3c. R3c arming turns on every kind: after the click on `#commit-mode` every `#show-row input[data-kind]` is checked and edit dots exist in `#stage`.
4. R4 Commit: the temp repo has `refs/heads/jfred`; its first commit's parent starts with the base short hash; `git show jfred:a.txt` equals the engine text of the first Write at the mark instant (with its final newline when the last exact copy had one); author date equals the mark instant at second precision; committer date lies between the check's start and end; `git log -1 --format=%B` equals the drawer text; `HEAD`, `status --porcelain` and the working-tree files equal their values before the click; the entry hash on the page equals the real short hash and does not start with `c0ffee`.
5. R5 a second mark and Commit: the new parent equals the first jfred commit, and `a.txt` holds the second Write's text.
6. R6 `git diff <parent> <commit>` piped to `git apply --check` in a clone checked out at `<parent>` exits 0 (both folders in temp).
7. R7 page reload and arm: the strip lists the base and the two commits with the same hashes (read from the server).
8. R8 `/api/layer1-refs` branches and the `#branch` options exclude `jfred`.
9. R9 Delete asks first: a click on Delete shows the Yes/No row; `.yesno-no` sends no request and `refs/heads/jfred` still exists; after a second click on Delete, `.yesno-yes` empties the strip, `refs/heads/jfred` is gone, the temp settings file holds `jfredBaseHash` equal to `""`, and the next mark on a non-commit tick shows the `baseNeedsCommit` toast.
10. R10 the first draft's disk-mtime check is dropped (no engine text comes from the disk file). A disk copy only decides the final newline (3b), proven by the route test.
11. R11 the real layer1 settings file hash (`~/.jfred-layer1-settings.json`) is the same before and after; the temp `--settings-file` is allowed to change (R3a, R9; and the hidden kinds, 5h).
11a. R11a progress (Decision 25): while the first Commit runs, poll `#loadbar-label` every 50 ms and assert at least two different labels were seen (the engine stages stream through the real loading bar), and that the loading bar and the busy shield are hidden after the reply.
12. R12 screenshots `21-layer9-real-armed` and `22-layer9-real-committed` exist and are above 10 KB; the coordinator opens both.
`package.json`: add `"visual:layer9-real": "node --import tsx scripts/visual/layer9-real.ts"` after the `visual:layer6-real` line (the script is not part of `npm run visual`). Browser checks run one at a time and never with `test:ci`; check `lsof` on 7343 first; back up and restore the layer1 settings (see MEMORY: restore-layer1-settings-around-browser-checks).

## 9. Real file paths for `modifiableFiles` (replaces the stale list)

Intent: give the coordinator the exact list, so the task fence does not block the build.

Code to edit: `webapp/layer1-components/commits-column/{layer1-wire-jfred,layer1-cut-beacons,layer1-cut-rules,layer1-jfred-state,layer1-jfred-mode,layer1-jfred-message,layer1-jfred-strip,layer1-cut-marks}.ts`; `webapp/layer1-components/popups/toast-and-hover-popup.css`; `webapp/layer1-settings.ts`; `webapp/layer1-components/loading-bar/layer1-progress.ts` (the `init` parameter, 5c); `src/{viewer_api_layer1,viewer_api_layer1_refs,viewer_api_layer1_file,viewer_api_layer1_route,viewer_api_layer1_settings,viewer_server_layer1_routes,viewer_api_layer1_fixture_routes,viewer_server_args,viewer_api_layer9_fixture_data}.ts`; `docs/ui-component-glossary.md`; `package.json`; `scripts/visual/{layer9-probes,layer9-branch-checks}.ts` and the other scripts of 5h if their numbers move.
New code: `src/viewer_api_layer1_jfred_{git,read,engine,newline,compare,tree,write,route,reply}.ts`; `src/viewer_api_layer9_fixture_commit.ts` (4b); `webapp/layer1-components/commits-column/layer1-jfred-api.ts`; `webapp/layer1-components/popups/layer1-yes-no-row.ts`; `tests/jfred-write-test-helpers.ts` (helper, written with the write tests); `scripts/visual/layer9-real{,-repo,-checks,-judges}.ts`.
Removed from the first draft (not built): `src/viewer_api_layer1_jfred_files.ts`, `readLayer1FormBytes`, `layer1-jfred-files.ts`, `layer1-jfred-empty-range.ts`, the `WireJfredFile` wire type and `JfredDraft.files`.
Tests written after the whole build (behavior only; new): `tests/viewer_api_layer1_jfred_{git,read,write,route}.test.ts`; `tests/layer1-jfred-strip-real.test.ts`; `tests/layer1-cut-marks-edit-dots.test.ts`. No tree, compare, newline, engine, files, api, empty-range or base-settings test, no `layer9-real-*.test.ts`, no wire, fixture-data or args test (all struck).
Existing tests to edit in the test-writing step (a separate workflow is commenting out non-behavior tests now; skip any test it has already commented out; this plan edits none of them): `tests/viewer_api_layer1_fixture_view.test.ts` (line 33, `base?.shortHash`, needed to compile); `tests/viewer_api_layer1.test.ts` (jfredCommits absence assertion at line 46 flips); `tests/viewer_api_layer1_refs.test.ts` (jfred branch hidden); `tests/viewer_server_layer1_routes.test.ts` (route paths); `tests/viewer_api_layer1_settings.test.ts` (route round trip); `tests/layer1-jfred-mode.test.ts` (base restore; async arming, line 25); `tests/layer1-cut-beacons.test.ts` lines 63-72 (`n-edit` becomes a beacon); `tests/layer1-cut-rules.test.ts:56` (refusal text); `tests/layer1-jfred-strip.test.ts` lines 88 and 147 and `tests/layer1-jfred-strip-mode.test.ts` line 67 (the `.jdelete` click now opens the Yes/No row: also click `.yesno-yes`); `tests/layer1-jfred-strip.test.ts:129` (the Commit click now posts: stub `fetch` with a streamed committed reply); `tests/layer1-jfred-state.test.ts` lines 66, 76, 83 and `tests/layer1-jfred-mode.test.ts:75` (they call `commitPending()`, which is commented out); `tests/layer9-flow-checks.test.ts` lines 170-177 (`isCommitRight` needs requests plus one, 6b); `tests/viewer_server_layer1_routes.test.ts` fixture-mode test (4b). `tests/layer1-cut-marks.test.ts` needs NO change now: placing a mark sends no request and asks nothing, so the first draft's `isCanned` or `.fname` workaround is not needed; `buildPage` stays as it is.
Read only (imported, never edited): `webapp/layer1-components/show-row/layer1-kind-filter.ts` (`toggleKindBox`), `webapp/layer1-edits.ts`, `webapp/layer1-components/popups/layer1-busy-shield.ts`, `webapp/app-dom.ts` (`createElement`), `webapp/layer1-components/bubbles/layer1-lane-nodes.ts` (`appendEditNode`, used by tests), `webapp/layer1-components/details-drawer/layer1-diff-pane-support.ts` (`openToast`), `webapp/layer1-settings-restore.ts`, `src/viewer_api.ts` (`buildReconstructionWithConsent`), `src/reconstruction_steps.ts` (`computeRepoStateAtTime`), `src/layer1_snapshot_wire.ts`, `src/viewer_api_layer1_snapshot.ts`, `src/viewer_api_layer1_sources.ts`, `src/viewer_api_records.ts` (`reportStage`), `src/viewer_api_layer6_fixture_needs.ts` (`readFixtureRequestBody`), `src/viewer_server_routes.ts` (`sendText`, `sendJson`), `src/viewer_api_layer1_fixture_settings.ts`.
Never touched: `webapp/layer1-components/ruler/layer1-ruler-click.ts`, `webapp/layer1-components/bubbles/layer1-diff-wash.ts` (and its test), `src/render_git_diff.ts`, `webapp/layer1-components/details-drawer/layer1-diff-pane.ts` (the per-file patch download stays unchanged, as S24 requires). No file in this section is on the section 0 do-not-touch list (checked by name against all seven entries).

## 10. Ordered phases, with the files each touches

Intent: give the order and the file fence of every phase, so helpers can work in parallel without sharing a file.

All phases below are CODE phases and run first, with no tests (BUILD ORDER). The "Tests" column lists what is written after the whole build.

| # | Phase | Code files touched | Tests written after the build | Starts after |
|---|---|---|---|---|
| 0 | Write rails | `src/viewer_api_layer1_jfred_git.ts` | `tests/jfred-write-test-helpers.ts`, `tests/viewer_api_layer1_jfred_git.test.ts` (safety proof) | none |
| 1 | Wire vocabulary | `layer1-wire-jfred.ts`, `src/viewer_api_layer9_fixture_data.ts`, `layer1-jfred-message.ts` (1 line) | none | none (parallel with 0) |
| 2 | Read side and refs filter | `src/viewer_api_layer1_jfred_read.ts`, `src/viewer_api_layer1.ts`, `src/viewer_api_layer1_refs.ts` | `viewer_api_layer1_jfred_read`, `viewer_api_layer1`, `viewer_api_layer1_refs` tests | 0, 1 |
| 3 | Write side: engine, newline, compare, tree, commit | `src/viewer_api_layer1_jfred_{engine,newline,compare,tree,write}.ts`, `src/viewer_api_layer1_file.ts`, `src/viewer_api_layer1_route.ts` (two `export` words) | `tests/viewer_api_layer1_jfred_write.test.ts` | 0, 1, 2 (3d reads the branch) |
| 4 | Routes, write gate, streamed progress | `src/viewer_api_layer1_jfred_{route,reply}.ts`, `src/viewer_server_layer1_routes.ts`, `src/viewer_server_args.ts` | `viewer_api_layer1_jfred_route`, `viewer_server_layer1_routes` tests | 3 |
| 4b | Fixture answers the commit route | `src/viewer_api_layer9_fixture_commit.ts`, `src/viewer_api_layer1_fixture_routes.ts`, `src/viewer_api_layer9_fixture_data.ts` | `viewer_server_layer1_routes` fixture-mode test | 1 |
| 5a0 | Edit dots count | `layer1-cut-beacons.ts`, `layer1-cut-rules.ts`, `scripts/visual/layer9-probes.ts` (`BEACON`) | `layer1-cut-marks-edit-dots.test.ts` | none |
| 5g | Yes/No row | `layer1-yes-no-row.ts`, `toast-and-hover-popup.css` | none | none |
| 5 | Page: state, api, strip, mode (5b-5e, 5h) | `layer1-jfred-api.ts`, `loading-bar/layer1-progress.ts` (`init` parameter), `layer1-jfred-{state,mode,strip}.ts`, `layer1-cut-marks.ts` | `layer1-jfred-strip-real`, `layer1-jfred-mode` tests | 1, 5g; 4 for the live check |
| 5f | Base survives reload | `webapp/layer1-settings.ts`, `src/viewer_api_layer1_settings.ts`, `layer1-cut-marks.ts`, `layer1-jfred-mode.ts` | `viewer_api_layer1_settings` test; page tests above | 5b (`restoreBaseFromHash`), 5d |
| 6 | Glossary and checks | `docs/ui-component-glossary.md`, `package.json`, `scripts/visual/layer9-real*.ts`, `layer9-probes.ts`, `layer9-branch-checks.ts`, `layer9-flow-checks.ts`, `layer9-checks.ts` | none | 2, 4, 4b, 5 |

Phases 2, 5a0, 5g and 5b-5c can run in parallel after phase 1 (disjoint files). Phase 3 follows phase 2. `layer1-cut-marks.ts` is edited by 5e, 5f and 5a0's callers only through `layer1-cut-beacons.ts`: give the `layer1-cut-marks.ts` edits of 5e and 5f to ONE helper. `layer1-jfred-mode.ts` is edited by 5d, 5f and 5h: one helper. `layer1-jfred-strip.ts` is edited by 5d and 5e: one helper. `layer1-jfred-state.ts` is edited by 5b only. `layer1-jfred-message.ts` is edited by Phase 1 (one line) only. `scripts/visual/layer9-probes.ts` is edited by 5a0, 5h and 6b: one helper. Helpers run no tests while they build. The coordinator runs the gates once at the very end (`tsc` and `test:ci` first): `./node_modules/.bin/tsc --noEmit`, `./node_modules/.bin/tsc -p tsconfig.webapp.json`, `npm run test:ci`, then one at a time `npm run visual`, `npm run visual:layer2`, `npm run visual:mockup`, `npm run visual:layer9-real`. Report `wc -l` of every new and edited file. The jot-repo run is step `l9-real-check` and needs the user's go-ahead first.

## Decisions (user answers, 2026-11-05)

Intent: record what the user decided for each former open question, and where the plan applies it.

1. Commit by tree, not by patch. Build the tree from exact bytes; no `git apply`; the patch is `git diff <parent> <commit>`. Applied in Phase 3 (3c, 3d).
2. Pinned bytes by dot lookup: SUPERSEDED by Decision 19 (the commit's files come from the engine at the mark instant). The disk-mtime refusal that went with it is dropped (section 1 item 13).
3. Writes are locked unless the server starts with `--allow-jfred-writes`. Applied in Phase 4.
4. The fixture and test page stay DOM-only through the `isCanned` wire flag. SUPERSEDED for Commit by Decision 26 (the canned page posts Commit to the fixture server). Still true: the canned Delete stays DOM-only, the canned base is not saved, the canned view loads once. Applied in Phase 1, 5; section 8 (6b).
5. A mark range that changes no file is invalid; no commit is made. Superseded in how: Decision 21 (the server decides at Commit click; the page asks to move the mark). Applied in 3d, Phase 4, 5e.
6. Repo-only files stay: each tree starts from the parent tree. Applied in 3c.
7. The Delete branch button asks for confirmation first. Applied in 5d, through the Yes/No row of 5g (Decisions 15 and 16 widen it to the canned page).
8. A failed Commit shows a popup (toast) with the server's error text, keeps the pending mark, and throws the error again. Applied in 5d.
9. Author and committer name and email come from the repo's own git config; git fails loudly when none is set. Applied in Phase 3.
10. Two allowed exceptions to the no-`try/catch` rule: the route-body catch that answers 400 with the error text, and the `try/finally` that removes the scratch index folder. Applied in Phase 3 and 4.
11. The "Commit mode" button is visible whenever the repo is valid. Applied in Phase 2 and 5d.
12. (a) The author date drops milliseconds. (b) New files get mode 100644; symlinks are not special-cased. (c) The base chosen before the first Commit survives a page reload: new optional field `jfredBaseHash?: string` on `Layer1ProjectSettings`, saved through the existing `/api/layer1-settings` route, cleared on Delete. Applied in 3c, 5d, 5f.
13. Not in this task: the drawer diff view, and reading the jfred branch back as ruler items. They are logged as session tasks #603 and #604. No phase of this plan builds either.
14. Edit dots COUNT as a beacon. With Decision 19 this decides which ticks accept a mark and what the message lists, not any file's bytes. Applied in 5a0 (`isBeaconNode` and every caller, the refusal text, `layer9-probes.ts:39`, the existing tests it touches). Read dots stop mattering (Decision 19).
15. Yes/No questions (Delete, unchanged range) use ONE new in-page Yes/No row function in the house style of `webapp/app-progress.ts:56-78` and `webapp/layer1-components/loading-bar/layer1-progress.ts:73-87`, not `window.confirm`. It lives in the new file `webapp/layer1-components/popups/layer1-yes-no-row.ts` (5g).
16. The canned fixture and test page ALSO show the Delete question and the unchanged-range question (the latter through Decision 26's fixture reply). Applied in 5d, 5e, 6b.
17. A saved `jfredBaseHash` that matches no commit in the current view is CLEARED (saved as `""`). Applied in 5d and 5f.
18. Turning on Commit mode turns on EVERY node type, so edit dots are always loaded in Commit mode. Applied in 5h through `toggleKindBox`.
19. Commit does NOT pick one dot per file. The server builds the commit's files from the engine, `computeRepoStateAtTime(histories, markInstant)`, with `histories` from `buildReconstructionWithConsent(jsonlPaths, ...)` (the call `/api/range-patch` and `/api/step-files` make). The request carries the mark instant and message plus the view query (`location.search`: `dir`, `repo`, `ref`, `jsonl`, `time`). Applied in 3a, Phase 4, 5a, 5c. The per-dot lookup, `readLayer1FormBytes`, the file wire type and the disk-mtime refusal are dropped (the engine reads no working-tree file).
20. The engine drops each file's single final newline. The server adds it back when the file's last exact copy at or before the mark (a git commit blob, a file-history snapshot, or the disk file) ended with one. Applied in 3b, and the compare in 3c.
21. "Changes no file" is decided by the SERVER at Commit click, before any write: engine files at the mark (with the newline rule) against the parent commit's tree, by `git show parent:path` text compare; no ref, blob or object is written for the check. When nothing differs the server replies `unchanged` plus the first later engine instant at which some file's text differs (or none), and the page asks with `askYesNo` whether to move the range-end mark to the first markable ruler tick at or after that instant. Placing a mark sends no request. Applied in 3c, 3d, Phase 4, 5e.

22. The engine choice is settled: Commit gets every file's text from `computeRepoStateAtTime` (`src/reconstruction_steps.ts:72`) at the mark instant, with the inputs the plan names (the page's `jsonl` list, no new path overrides, script replay off). KNOWN LIMIT: script-run changes are not in the commit, and the engine finds the project through the process-wide overrides, not through the page's `dir` and `repo`. Applied in 3a, Phase 4.
23. A difference that is ONLY the re-added final newline COUNTS AS A CHANGE and makes a commit; there is no newline-only shortcut. Applied in 3c and 3d tests 12 and 13.
24. Turning Commit mode off does NOT restore the earlier hidden kinds; every kind stays shown (and arming saved "no kind hidden"). Applied in 5h.
25. Commit shows a step-by-step progress bar through the page's existing loading bar (`layer1-progress.ts`) and busy shield. The server streams NDJSON progress like `/api/layer1-edits?progress=1` (`sendNdjsonBuild`, with the engine's own progress events); the page reads it with `readLayer1ViewStream` extended by an `init` parameter for the POST. Applied in 4, 5c, 6c (R11a).
26. The fixture server ANSWERS the commit route (4b): `unchanged` plus `nextInstant` for the `early` mark (06-03 11:00, answer `late` 06-03 18:20), `committed` with the next canned hash for any other mark. The canned page therefore runs the real Commit client code. Supersedes the DOM-only part of Decision 4 for Commit. Canned Delete does NOT post (it stays DOM-only: the smaller change, no fixture delete route, nothing a check reads). Applied in 4b, 5d, 6b (F6 request-count check `isCommitRight` plus one, `COMMIT_CLICK` waits, one new `validateUnchangedRange` check).
