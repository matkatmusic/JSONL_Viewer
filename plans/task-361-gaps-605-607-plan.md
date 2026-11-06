# Task 361 follow-up: engine gaps #605, #606, #607 on the jfred Commit path (plan v2)

Project root: /Users/matkatmusicllc/Desktop/claude code src/RevEng/jfred (paths below are relative to it).
Shared helper rules: /private/tmp/claude-501/-Users-matkatmusicllc-Desktop-claude-code-src-RevEng/25e1a8f7-65db-48c5-b897-a1d57b7da718/scratchpad/briefs/rules.md and test-rules.md (same folder). Also ../plans/coding-requirements.md.
Test rule for THIS plan (overrides "run no tests" in rules.md): write the test first and run ONLY your own test file(s) with `node --import tsx --test <file>`: red before the code, green after. No test:ci, no visual runs, no tsc (the coordinator runs those).

## User decisions (2026-11-06, do not re-ask)
- D1 (#605): when a file's text at the Commit point is not known, the Commit writes nothing. The page shows a Yes/No row: "<file> could not be rebuilt here. Move the Commit point to <next beacon time>?" Yes moves the point. If the file has no later beacon, the Commit stops with an error that names the file. "Not known" = its change at the point failed, OR an older change failed and no beacon of that file came after it, before the point.
- D2 (#606): scripts count in a Commit only when the page's run-consent answer is "allowed". Commit mode keeps turning on the script-run dots.
- D3 (#607): pass the folders down as inputs. The Commit path must not read the shared setting.

## Order
1. #607. 2. #605. 3. #606. One helper per file at a time.

---

## Item 1: #607 pass folders down

Intent: the Commit build reads whichever project the last page request stored in the shared setting (`activePathOverrides`, src/reconstruction_overrides.ts), not the page's own folders.

Readers on the build path, each gets a `overrides: PathOverrides` parameter and reads it instead of `getPathOverrides()`:
- src/reconstruction_sidecar_reader.ts:53 `getFileHistoryRoot`
- src/reconstruction_git_evidence.ts:137 `findFallbackRepoDirs`
- src/reconstruction_base_commit.ts:35
- src/reconstruction_base_commit_evidence.ts:84
- src/viewer_api.ts:120 (`sources`)
- src/viewer_api_build_support.ts:31 (`formatPathOverrides(overrides)` in `computeBuildCacheKey`) and :48 `markPreBaselineSkipped`
- src/viewer_api_consent.ts:42
Leave alone (not on the Commit path): src/viewer_api_ladder.ts, src/reconstruction_cli.ts, src/viewer_api_layer1_script_needs.ts, src/viewer_api_layer1_script_run.ts.

Threading: use LSP find-references to carry the parameter up to `buildReconstructionWithConsent`, `buildDocumentWithConsent`, `buildProjectReconstruction` (src/viewer_api.ts). On those three entries add it as the LAST parameter, defaulted: `overrides: PathOverrides = getPathOverrides()`. These entries already use trailing defaulted parameters on purpose (task 56, task 194). So no existing caller changes.

New in src/viewer_api_layer1_jfred_engine.ts:
```ts
// The page's own folders; the shared setting from other pages is never read here.
export function buildCommitPathOverrides(dir: Path, repoDir: Path): PathOverrides {
    return { projectCwd: dir, repoDir, fileHistoryRoot: getEffectiveFileHistoryDir() };
}
```
`buildJfredReconstruction(jsonlPaths, overrides, allowScripts, onProgress)` passes `overrides` through. src/viewer_api_layer1_jfred_reply.ts passes `buildCommitPathOverrides(input.dir, input.repoDir)`.

Tests (red first):
- `test_commit_build_ignores_the_shared_setting_of_another_project`: `setPathOverrides` points `fileHistoryRoot` and `repoDir` at an empty temp folder; the Commit build for a fixture with blobs in the page's file-history folder still gives the right text at the mark. Restore in `finally`.
- `test_build_cache_key_uses_the_passed_folders`: two `computeBuildCacheKey` calls that differ only in `overrides` give different keys.
- `test_getFileHistoryRoot_returns_the_passed_root`.
Real gate (coordinator): `npm run visual:layer9-real` R4 text must stay "two\n" for a.txt.

## Item 2: #605 unknown file text at the Commit point

Intent: a revision with `unrecoverable` (src/reconstruction_events.ts:31) carries old lines forward, and `computeRepoStateAtTime` treats them as true, so a Commit can write old text with no warning.

2a. Investigate first, report to the coordinator before code: how does a beacon (git commit, on-disk backup, snapshot, full Read) show up in a `FileHistory`? Does a beacon whose content equals the carried-forward lines leave a revision? Which `EventKind` (src/structures/vocabulary.ts:100) members carry a whole file? The answer decides the rule in 2b.
2b. Server rule, new function in src/viewer_api_layer1_jfred_engine.ts: for each file inside the page folder, the file is "unknown at the mark" when a revision at or before the mark is `unrecoverable` and no whole-file beacon of that file lies after it and at or before the mark. Do not change `computeRepoStateAtTime`: other views use it.
2c. Next beacon: the first whole-file beacon of that file after the mark. With several unknown files, use the LATEST of their next beacons. If any unknown file has none, throw `Error("jfred commit stopped: the engine could not rebuild <relative path> at <mark ISO>: <reason>")`.
2d. New reply outcome in webapp/layer1-components/commits-column/layer1-wire-jfred.ts `JfredCommitOutcome`: `unrebuilt`, with the relative paths and `nextInstant`. `buildCommitReply` returns it before `writeJfredMarkCommit`, so nothing is written.
2e. Page: on `unrebuilt`, show the Yes/No row with `openYesNoQuestion` (webapp/layer1-components/popups/layer1-yes-no-row.ts), text "<paths> could not be rebuilt here. Move the Commit point to <time>?". Yes moves the pending mark the same way the existing `unchanged` outcome's Yes does (find that code in the strip/state files and reuse its move). No keeps the pending entry.

Tests (red first):
- `test_failure_at_the_mark_returns_unrebuilt_with_the_next_beacon`
- `test_older_failure_without_a_later_beacon_returns_unrebuilt`
- `test_beacon_after_the_failure_lets_the_commit_go_on`
- `test_unknown_file_with_no_later_beacon_throws_and_names_the_file`
- `test_file_outside_the_folder_never_blocks_the_commit`
- `test_unrebuilt_reply_writes_no_jfred_ref` (route level)
- page: `test_unrebuilt_reply_asks_to_move_and_yes_moves_the_pending_mark`

## Item 3: #606 scripts follow the page's run-consent answer

Intent: the Commit build passes `allowScripts=false`, so file changes made by recorded scripts never reach a jfred commit.

3a. `WireJfredCommitRequest` gets `allowScripts: boolean`.
3b. webapp/layer1-components/popups/layer1-run-consent.ts exports `isRunConsentAllowed(): boolean`: true only when `consentAnswer === "allowed"`.
3c. The page code that builds the Commit request sets `allowScripts: isRunConsentAllowed()`.
3d. `buildCommitReply` passes `input.request.allowScripts` to `buildJfredReconstruction`.
3e. Investigate first, report before code: what does a script with no saved run do in this build (the spawn guard, `EarlierRunNotSavedError`)? Do not catch it.

Tests (red first):
- `test_commit_with_consent_includes_the_script_change` (model on tests/exec-gate_git_evidence.test.ts; needs Docker)
- `test_commit_without_consent_leaves_the_script_change_out`
- `test_isRunConsentAllowed_is_false_until_the_user_says_yes`

## Gates (coordinator)
1. tsc main and webapp: exit 0. 2. `npm run test:ci`: all pass, Docker on, Resource Saver off. 3. `npm run visual:mockup`: only the 8 old fails. 4. `npm run visual:layer9-real`: all pass. One at a time; lsof 7343 first; settings hash 618eabd4... unchanged after.
