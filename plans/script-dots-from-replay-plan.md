# Plan: script-run dots come from the replay, not the name search

All code paths are under `jfred/`. Match each file's existing 2-space indent.

## Context

Today a script-run dot sits on every file whose name is in the script text (`isPathNamedByRunSource`, `src/reconstruction_script_probe.ts`). Example: `audit/build_call_graph.py` gets 7 dots, but the script changes about 1 file.

The Docker replay already returns the files that a run changed: `WireScriptResult.files` (`webapp/layer1-wire-script-results.ts:32-47`), built by `listChangedFiles` + `compareChangedFiles` (`src/layer1_run_compare.ts`). The browser ignores that list for dot placement.

## User decisions (2026-11-06)

1. Guess first. Before a replay, the name-search dots stay. They are guesses.
2. After a run with outcome `replayed`, the run has dots on exactly the files in `result.files`.
3. A `replayed` run that changed no project file has no dot left.
4. Other outcomes (`replay-failed`, `not-replayed`, `original-failed`, cancelled) keep the guess dots.
5. Gap 1, fix A: a file that the replay deletes gets a dot with a "deleted" mark.
6. Gap 2, fix A: a changed file that is not text gets a dot with a "changed, not text" mark and no rating.
7. Gap 3, fix B: changed files with no bubble are listed in the script-run drawer. The new bubble rule ("a file in git or on disk that a JSONL file names gets a bubble") is a separate, later plan with a mockup first.
8. Gap 4, fix A: the server saves each replay result to disk. A page reload restores it. The Clear button wipes it.
9. Gap 5b: a repo path that is a subfolder of a repo uses the top folder of the repo. A repo path inside no repo is a loud error.
10. Gap 5a (lost backup folders) belongs to the "ruler gui new design 11" session. Gap 6 waits for the user's real tests through the Commit tool.

## Facts the design depends on

- The drawn view is a copy. `renderFilteredStage` (`webapp/layer1-view-render.ts:66-68`) rebuilds the stage from the original `view`, which `createStageRenderers` captures at `:116`. A change to the drawn copy's `pair.scriptRuns` is lost on the next redraw. So the move must happen at draw time.
- The same bug drops rating marks today. `writeRunConfidence` (`webapp/layer1-run-results.ts:187`) writes `confidence` on the drawn copy. A redraw builds new copies, and `appendScriptRunNode` (`webapp/layer1-components/bubbles/layer1-lane-nodes.ts:94-96`) paints from `run.confidence`, so the rating is lost.
- `setTailNodesAxisPx` (`webapp/layer1-components/ruler/layer1-axis-placement.ts:56-63`) sets `axisPx` on every redraw. A new run copy can start with `axisPx: 0`, the same as `webapp/layer1-script-runs.ts:22`.
- `listTrunkLadderInstants` (`webapp/layer1-wire-ladder.ts:13-25`) reads `pair.scriptRuns` from the same placed pair inside one `renderFilteredStage` call, so the ladder stays in step.
- A dot that is not replayed already shows the question-mark mark `RunMarkKey.notRun` (`webapp/layer1-components/bubbles/layer1-run-dot-marks.ts:4,22`). That mark is the "guess" look. Bash dots (`never-provable`) never replay, so they always stay guesses.
- `FINISHED_OUTCOMES` includes `replayed` (`webapp/layer1-run-order.ts:15`), so a replayed run with zero dots never blocks another run.
- Deleted and non-text files are lost in one place: `collectBoxPostState` (`src/reconstruction_script_sandbox_snapshot.ts:78`). The after-run snapshot is at `:81`, `baseline` is in scope, and non-text files are dropped at `:86-89`. Post keys are relative to the workdir (`:82`). Baseline keys are relative to the temp folder (`:83`).
- A file that a script really deleted is usually not on disk now, so it has no bubble. Its deleted entry then shows in the drawer list "Changed, no bubble" (package F), not as a dot. The deleted mark shows only when the file is on disk again, for example when a later step made it again. The later bubble rule makes deleted-file dots common.
- `findWorstConfidence` (`src/reconstruction_run_verdict.ts:74-80`) throws on any value outside mismatch, injected-unverified and verified. `findRunConfidence` (`src/layer1_run_compare.ts:103-109`) passes it every file.
- `clearFileStampCaches` (`src/file_stamp_cache.ts:33-39`) clears memory only, and the next read loads the old disk file again. So saved results need their own store with a real disk wipe.
- `createReplayStep` (`src/viewer_api_layer1_script_run.ts:54-60`) is the one place that knows the session file, the tool use id and the final result of each replay.
- `isGitRepository` (`src/reconstruction_script_sandbox_project.ts:24-26`) only checks for `<repo>/.git`. Its one caller is `buildSandboxBox` (`src/reconstruction_script_sandbox_box.ts:46`). `findRepoRoot` (`project.ts:28-30`) throws in a folder that is in no repo.

## Build rules for every helper

Intent: helpers that build at the same time never edit the same file and never break each other's runs.

1. Each package owns its files. No helper edits a file that another package owns. A helper that needs a change in another package's file stops and reports to the coordinator.
2. Tests first: each helper writes the test functions with step comments, then the code. Name tests `test_<behavior>`.
3. Helpers do not run tests, `tsc` or browser checks. The coordinator runs them once, after all packages are done (user rule: no tests while helpers run).
4. A file must stay at 250 lines or fewer. Run `wc -l` on each file you edit.
5. Comment out old code. Do not delete it.
6. Use domain types (`Path`, `Uuid`, `Date`) on the server, and enum members, never bare strings, for wire values (`plans/coding-requirements.md`).
7. No `try/catch` and no fallbacks. Let errors throw.
8. Do not use git worktrees. All helpers work in the shared `jfred` folder.

## Files that other sessions own: do not edit

Intent: this build does not collide with the work of other sessions in the same `jfred` folder.

- "ruler gui new design 11": `src/layer1_run_replay.ts`, `src/layer1_run_needs.ts`, `src/reconstruction_script_runs.ts`, `src/reconstruction_sidecar_reader.ts`, `src/viewer_api_layer1_jfred_engine.ts`, `src/reconstruction_multi_source_roots.ts`, `src/reconstruction_cli_path_overrides.ts`, and their tests.
- Before package H starts, the coordinator asks that session whether it is done with `src/layer1_run_replay.ts`.

## Build order

Intent: the shared types are fixed first, the independent packages build at the same time, and the package that waits for another session builds last.

| Phase | Packages | Runs |
|---|---|---|
| 0 | A: shared wire types | Alone, first |
| 1 | B, C, D, E, F, G | All at the same time, after A |
| 2 | H: deleted and non-text files in the engine | After "ruler gui new design 11" is done with `src/layer1_run_replay.ts` |
| 3 | Checks and sign-off | Coordinator, after all packages |

## Package A: shared wire types (phase 0, alone)

Intent: every later package builds on one fixed wire shape, so that parallel helpers do not each change the same type.

Owns: `webapp/layer1-wire-script-results.ts`, `webapp/layer1-wire-script-runs.ts`, and only the lines that `tsc` reports as broken by these two changes. Do not edit `src/layer1_run_replay.ts`. If `tsc` needs a change there, stop and report.

1. In `webapp/layer1-wire-script-results.ts`, add the file-change vocabulary next to `WireRunOutcome`. Intent of the snippet: one source for the three words that say what a replay did to a file.

```ts
// What a replay did to one file; only a changed text file has a rating.
export const WireFileChange = {
  changed: "changed",
  deleted: "deleted",
  changedNotText: "changed-not-text",
} as const;
export type WireFileChange = (typeof WireFileChange)[keyof typeof WireFileChange];
```

2. Change the `files` entry of `WireScriptResultOf` (`:40`) to `{ path: P; change: WireFileChange; confidence?: WireConfidence }`. Update its comment: `confidence` is present only when `change` is `changed`.
3. In `webapp/layer1-wire-script-runs.ts`, add `results: WireScriptResultOf<P, U>[]` to `WireScriptRunsViewOf` (`:33-35`), with the comment "replay results saved on the server; empty until a run replays".
4. Fix every place that `./node_modules/.bin/tsc --noEmit` reports (run it from `jfred/`; phase 0 is the one phase where the helper runs `tsc`, because no other helper runs):
   - Every builder of a result file entry sets `change: WireFileChange.changed`. Expected: `compareChangedFiles` (`src/layer1_run_compare.ts:91-101`), `createOriginalFailedResult` (`src/layer1_run_result.ts:30-40`), and the fixture builders in `src/viewer_api_layer6_fixture_*.ts`.
   - Every builder of a script-runs view sets `results: []`. Expected: `buildScriptRunsView` (`src/layer1_script_runs_wire.ts:134`) and `src/viewer_api_layer4_fixture_payload.ts`.
   - `findRunConfidence` (`src/layer1_run_compare.ts:103-109`) skips a file with no `confidence`.
   - `writeRunConfidence` (`webapp/layer1-run-results.ts:187`) and `readDotRating` (`:148`) skip a file with no `confidence`.
5. Run `wc -l` on every file you edited, test files too. Expected risk: `tests/layer1-run-results.test.ts` (246 lines) and `tests/layer6-real-checks.test.ts` (225 lines) get `change` in their fixtures. If a file passes 250 lines, do not split it (packages E and D own those tests). Report it.
6. Done when `tsc --noEmit` passes. Ignore errors in files that other sessions edit now, and list them in the report.

## Package B: place runs by results at draw time (phase 1)

Intent: every redraw puts each replayed run on exactly its changed files, and puts guess dots back when a result is removed.

Owns: `webapp/layer1-run-placement.ts` (new), `webapp/layer1-view-render.ts`, `tests/layer1-run-placement.test.ts` (new).

1. Create `tests/layer1-run-placement.test.ts`. Set up the DOM like `tests/layer1-run-results.test.ts` (`initLayer1Dom` from `tests/webapp-dom-test-helpers.ts`), because `storeRunResult` queries the document. Call `resetRunResults()` before each test. Every result file entry in the tests has `change: WireFileChange.changed`, except where a test says otherwise. Tests:
   - `test_applyReplayResultsToView_keeps_guess_dots_without_result`: a run on pairs A and B with no stored result stays on A and B.
   - `test_applyReplayResultsToView_moves_replayed_run_to_changed_files`: the run is on A and B. The stored `replayed` result lists B and C, and C is a pair without the run. Afterwards the run is on B and C, not on A. The copy on C has `axisPx: 0`. B and C have the `confidence` from `result.files`.
   - `test_applyReplayResultsToView_puts_a_dot_on_a_deleted_file`: a `replayed` result lists A with `change: WireFileChange.deleted` and no `confidence`. The run is on A, and the copy has no `confidence` key.
   - `test_applyReplayResultsToView_removes_every_dot_when_replay_changed_nothing`: a `replayed` result with `files: []` leaves the run on no pair.
   - `test_applyReplayResultsToView_keeps_guess_dots_when_replay_failed`: for each of `replay-failed`, `not-replayed` and `original-failed`, the run stays on A and B.
   - `test_applyReplayResultsToView_skips_changed_path_without_pair`: a result file with no pair in `view.pairs` adds nothing and does not throw.
   - `test_applyReplayResultsToView_returns_guess_dots_after_markRunUnreplayed`: store a `replayed` result, call `markRunUnreplayed`, then apply again. The run is back on A and B.
   - `test_applyReplayResultsToView_does_not_change_the_input_view`: the input view deep-equals a `structuredClone` taken before the call.
2. Create `webapp/layer1-run-placement.ts`. Use `getRunResult(id)` from `webapp/layer1-run-results.ts` (already exported; import only, package E owns that file). Use `WireRunOutcome.replayed`, never the string.

Intent of the snippet: return a new view whose `scriptRuns` follow the stored results, and never change the input.

```ts
// Before a replay a run's dots are name-search guesses; a replayed run sits on exactly its changed files.
export function applyReplayResultsToView(view: WireLayer1View): WireLayer1View {
  const runsById = collectFirstRunById(view);
  const pairs: WireLayer1View["pairs"] = [];
  for (const pair of view.pairs) {
    const scriptRuns: WireScriptRun[] = [];
    for (const run of pair.scriptRuns ?? []) {
      const result = getRunResult(run.toolUseId);
      if (result === undefined) {
        scriptRuns.push(run);
        continue;
      }
      if (result.outcome !== WireRunOutcome.replayed) {
        scriptRuns.push(run);
      }
    }
    for (const run of runsById.values()) {
      const result = getRunResult(run.toolUseId);
      if (result !== undefined) {
        if (result.outcome === WireRunOutcome.replayed) {
          const file = findResultFile(result, pair.path);
          if (file !== undefined) {
            scriptRuns.push(copyRunForFile(run, file));
          }
        }
      }
    }
    pairs.push({ ...pair, scriptRuns: scriptRuns.sort(compareRunInstants) });
  }
  return { ...view, pairs };
}
```

3. Write the helpers in the same file:
   - `collectFirstRunById(view)`: a `Map<string, WireScriptRun>` of the first run object seen for each `toolUseId`.
   - `findResultFile(result, path)`: the `result.files` entry whose `path` equals `path`, else `undefined`.
   - `copyRunForFile(run, file)`: `{ ...run, axisPx: 0 }`, plus `confidence: file.confidence` only when `file.confidence` is defined. An absent `confidence` must stay an absent key.
   - `compareRunInstants(left, right)`: compare the `instant` values. Check the type in `webapp/layer1-wire-script-runs.ts`. Browser instants are ISO strings, so use `Date.parse`.
4. A pair that had no `scriptRuns` key must keep no key. Check with `rg -n "scriptRuns ===|scriptRuns !==|scriptRuns\\?" webapp`. When the new list is empty and the old key was absent, push `pair` unchanged.
5. In `webapp/layer1-view-render.ts:66`, pass the view through the new function before the filter:

```ts
const renderFilteredStage = (): Promise<void> => renderLayer1Stage(filterLayer1ViewByTargets(
  applyReplayResultsToView(view), getIntersectedFilterTargets(onlySelectedIsOn ? folderTargets : [], listSessionFilterTargets()), readRulerExpansion(),
));
```

Do not change the first draw at `:122`. Script runs load later through the script-run box, which redraws through `renderFilteredStage`.

## Package C: redraw after a replay, and the reset branch (phase 1)

Intent: the moved dots appear as soon as a replay ends, the next queued run uses the new drawn view, and a reset earlier run with zero dots does not crash the route.

Owns: `webapp/layer1-run-queue.ts`, `webapp/layer1-run-route.ts`, `webapp/layer1-components/show-row/layer1-kind-filter.ts`, `tests/layer1-run-queue.test.ts`, `tests/layer1-run-route.test.ts`, and a new `tests/layer1-run-queue-redraw.test.ts` if `tests/layer1-run-queue.test.ts` (155 lines) would pass 250 lines.

1. In `layer1-kind-filter.ts`, export one function that awaits the stored redraw (`redrawStage`, `:42`, set at `:116`):

```ts
// The run queue and the run route redraw through the same function the Show row uses.
export async function refreshDrawnStage(): Promise<void> {
  await redrawStage!();
}
```

2. Test `test_refreshViewport_redraws_after_a_replayed_result_before_the_next_run`. Follow the fake-fetch pattern in `tests/layer1-run-queue.test.ts`. It proves that after a `replayed` reply, the stage redraws before `addRunsToQueue` runs, and that `addRunsToQueue` gets `readDrawnView()` (`webapp/layer1-run-viewport.ts:27`).
3. In `webapp/layer1-run-queue.ts`:
   - Make `refreshViewport` (`:58`) async. Order: `clearNeedsCache()`, `refreshRunConsole(toolUseId)`, then `await refreshDrawnStage()` only when `getRunOutcome(toolUseId) === WireRunOutcome.replayed`, then `void addRunsToQueue(readDrawnView()!, latestScroll!.ids)`.
   - In `executeNextRun` (`:79`), use `await refreshViewport(run.toolUseId)`, so that the next run's `paintRunDotsOfRun` finds the dots that a chunked redraw adds later.
   - In `executeQueue` (`:92-94`), pass `readDrawnView()!` to each `executeNextRun` call.
4. Test `test_computeRunRoutes_redraws_after_a_reset_need_before_routing_again` in `tests/layer1-run-route.test.ts`. The routed run's earlier need is a `replayed` run with zero changed files that `isNeedStale` resets. Assert: no throw, one redraw, and the second pass uses `readDrawnView()`.
5. In `computeRunRoutes` (`webapp/layer1-run-route.ts:121-131`): when `resetStaleNeeds` returns true for a run, skip `applyRunRoute` for that run. In the `didReset` branch, `await refreshDrawnStage()`, then `await computeRunRoutes(readDrawnView()!, ids)`. Today `renderFirstBlocker` (`:102-105`) throws "no bubble for script" for a blocker with no dot.

## Package D: the real-data check (phase 1)

Intent: `npm run visual:layer6-real` checks the new rule, not the old one.

Owns: `scripts/visual/layer6-real-checks.ts`, `tests/layer6-real-checks.test.ts`.

1. In `tests/layer6-real-checks.test.ts` (225 lines), change the `buildStateExpression` cases:
   - A replayed run passes only when its dot bubble paths equal the changed pair paths exactly. A dot on an unchanged file is a failure.
   - Empty `changedPaths` passes only when `dots.length === 0`. Today the expression starts with `dots.length > 0` (`layer6-real-checks.ts:49`).
   - A dot on a file with `change` deleted or changed-not-text shows `mark-deleted` or `mark-changed-not-text` and no `run-state-` class.
2. Change `buildStateExpression` (`scripts/visual/layer6-real-checks.ts:48-55`) to match.

## Package E: browser results, marks and restore after reload (phase 1)

Intent: dots for deleted and non-text files get their own marks, every dot keeps its mark after a redraw, and saved results come back after a page reload.

Owns: `webapp/layer1-run-results.ts`, a new `webapp/layer1-run-dot-paint.ts` if `layer1-run-results.ts` (228 lines) would pass 250 lines, `webapp/layer1-components/bubbles/layer1-run-dot-marks.ts`, `webapp/layer1-components/bubbles/node-states.css`, `webapp/layer1-components/bubbles/layer1-lane-nodes.ts` (only to fix an import if paint code moves), `webapp/layer1-components/bubbles/layer1-stage-render.ts`, `webapp/layer1-script-runs.ts`, and their tests (`tests/layer1-run-results.test.ts` is at 246 lines, so put new tests in `tests/layer1-run-dot-paint.test.ts`).

1. Tests:
   - `test_paintRunDotsOfRun_shows_the_deleted_mark_on_a_deleted_file_dot`
   - `test_paintRunDotsOfRun_shows_the_not_text_mark_on_a_changed_not_text_file_dot`
   - `test_paintAllStoredRunDots_keeps_the_rating_mark_after_a_redraw`: store a result with a `verified` file, rebuild the dot element, call `paintAllStoredRunDots()`, and the dot shows `mark-verified`.
   - `test_isRunnableRun_is_false_for_a_replayed_run`
   - `test_isRunnableRun_stays_true_for_a_replay_failed_run`
   - `test_loadScriptRunsOnce_restores_saved_results`: a fake `/api/layer1-script-runs` reply with one saved result. After the load, `getRunResult(id)` returns it.
2. In `layer1-run-dot-marks.ts`, add `RunMarkKey.deleted = "deleted"` and `RunMarkKey.changedNotText = "changed-not-text"`, each with an svg shape in `MARK_SHAPES` (`:21`). Use simple shapes in the 13 by 13 box: a trash-can outline for deleted, and a small square with a slash for not text. The user signs off on the look in phase 3.
3. In `layer1-run-results.ts`:
   - Change `readDotRating` (`:148`) to a function that returns the `RunMarkKey` for the dot: the rating mark for `change` changed, `RunMarkKey.deleted` for deleted, `RunMarkKey.changedNotText` for changed-not-text. Keep the `run-state-<rating>` class only for a changed file with a rating.
   - Add `export function paintAllStoredRunDots(): void`. It calls `paintRunDotsOfRun(id)` for every id in `resultsByRun`.
   - In `isRunnableRun` (`:69-73`), also return false when `getRunOutcome(run.toolUseId) === WireRunOutcome.replayed`. A placed copy for a deleted file has no `confidence`, so today it would look runnable. Do not block other outcomes: a `replay-failed` run must stay runnable, also after a reload restores its result. (Today only `startedRuns` keeps a finished run out of the queue, through `isRunTaken`, `webapp/layer1-run-route.ts:42-45`, and a reload empties `startedRuns`.)
   - Add `export function restoreRunResult(result: WireScriptResult): void`. It only does `resultsByRun.set(result.toolUseId, result)` and paints nothing.
4. In `webapp/layer1-components/bubbles/layer1-stage-render.ts`, call `paintAllStoredRunDots()` after `renderScriptConnectors(stage)` (`:101`), so that every redraw repaints the marks from the stored results.
5. In `webapp/layer1-script-runs.ts` `loadScriptRunsOnce` (`:28-63`), call `restoreRunResult(result)` for each entry of `payload.results` before `viewsWithScriptRuns.add(view)`.

## Package F: changed files with no bubble in the drawer (phase 1)

Intent: a replay that changed a file with no bubble still shows that file, in the script-run drawer.

Owns: `webapp/layer1-components/details-drawer/layer1-script-run-drawer.ts` (170 lines), `tests/layer1-script-run-drawer.test.ts`.

1. Test `test_script_run_drawer_lists_changed_files_with_no_bubble`: a `replayed` result lists A (a pair) and X (no pair). The drawer shows a section "Changed, no bubble" with X and its change kind, and does not list A there.
2. In the drawer, read the run's result with `getRunResult(toolUseId)`. List each `result.files` path that is not in `view.pairs`, with its change kind ("changed", "deleted", "changed, not text"). Show the section only when the list is not empty. Read the drawer code first to find where it gets the view.

## Package G: saved results on the server, and the repo folder (phase 1)

Intent: a replay result survives a page reload and a server restart, the Clear button wipes it, and a repo path that is a subfolder still gets a project copy.

Owns: `src/layer1_run_result_store.ts` (new), `src/viewer_api_layer1_script_run.ts`, `src/layer1_script_runs_wire.ts`, `src/viewer_api_clear_results.ts`, `src/viewer_server.ts`, `src/reconstruction_script_sandbox_project.ts`, `src/reconstruction_script_sandbox_box.ts`, and their tests (new `tests/layer1_run_result_store.test.ts`; existing `tests/reconstruction_script_sandbox_box.test.ts`, `tests/reconstruction_script_sandbox_project.test.ts`, `tests/layer1_script_runs_wire.test.ts`, `tests/viewer_api_clear_results.test.ts` if it exists).

G1. The saved results store. Tests:
- `test_storeRunResultForSession_then_listSavedRunResults_returns_it`
- `test_listSavedRunResults_is_empty_after_the_session_file_changes`: the stamp is `computeTranscriptFileStamp` (`src/viewer_api_records.ts:16-18`), which is path, change time and size.
- `test_clearRunResultStore_deletes_the_disk_file`
- `test_saved_results_survive_a_new_load_from_disk`

Create `src/layer1_run_result_store.ts`:
- Value per session file: `{ stamp: string; resultsByToolUseId: Map<string, WireScriptResultOf<Path, Uuid>> }`.
- `setRunResultStorePersistence(file: Path): void`, the same pattern as `setSandboxMemoPersistence` (`src/reconstruction_script_sandbox_memo.ts:47`).
- `storeRunResultForSession(sessionFile: Path, result): void`. It writes the disk file at once: a temp file, then a rename, as `saveFileStampCachesIfChanged` does (`src/file_stamp_cache.ts:59-71`).
- `listSavedRunResults(sessionFile: Path): WireScriptResultOf<Path, Uuid>[]`. It returns `[]` when the stamp no longer matches.
- `clearRunResultStore(): void`. It clears memory and deletes the disk file.
- JSON drops `Path` and `Uuid`. Decode them back, as `decodeWireRuns` does (`src/layer1_script_runs_wire.ts:81-89`).
- Add one line: `// ponytail: keyed by the run's own session file; a change in another session file or on disk can leave a rating stale until Clear.`

Wire it in:
- `src/viewer_server.ts`: call `setRunResultStorePersistence` with `.cache/layer1-run-results.json`, next to the memo setup (`:123-128`).
- `src/viewer_api_layer1_script_run.ts` `createReplayStep` (`:54-60`): when `executeRunReplay` returns a result, call `storeRunResultForSession(input.sessionFile, result)`.
- `src/layer1_script_runs_wire.ts` `buildScriptRunsView` (`:97-135`): set `results` to `listSavedRunResults(sessionFile)` for each session file in `orderedSessionFiles`.
- `src/viewer_api_clear_results.ts` `sendClearResultsResponse` (`:26-32`): call `clearRunResultStore()`.

G2. The repo folder (gap 5b). Tests:
- `test_buildSandboxBox_uses_the_repo_top_folder_for_a_subfolder_path`
- `test_buildSandboxBox_throws_for_a_repo_path_in_no_repo`

Code:
- In `src/reconstruction_script_sandbox_project.ts`, add `isInsideGitWorkTree(folder: Path): boolean`. It runs `spawnSync("git", ["rev-parse", "--is-inside-work-tree"], { cwd })` and returns true only when the status is 0 and the trimmed output is `true`. Use the same style as `:20`.
- In `buildSandboxBox` (`src/reconstruction_script_sandbox_box.ts:45-49`): when `repo` is defined and `isInsideGitWorkTree(repo)` is false, throw `new Error(\`repo folder ${repo} is not inside a git repository\`)`. Otherwise `repoRoot = findRepoRoot(repo)`. Comment out `isGitRepository` if it has no other caller.
- In the report, list every existing test that now throws because it passes a folder in no repo as `repo`. Do not change those tests. The coordinator asks the user about them.

## Package H: deleted and non-text files in the engine (phase 2)

Intent: the replay reports files that the script deleted and changed files that are not text.

Starts only after the user commits the "ruler gui new design 11" edits in `src/layer1_run_replay.ts` and `tests/layer1_run_replay.test.ts`. That session is done with both files (2026-11-06), but an edit before its commit would go into its commit. Check with `git status --short -- src/layer1_run_replay.ts tests/layer1_run_replay.test.ts`: both must be clean.

Owns: `src/reconstruction_script_sandbox_snapshot.ts`, `src/reconstruction_script_sandbox_stream.ts`, `src/reconstruction_script_sandbox.ts`, `src/reconstruction_script_sandbox_memo.ts`, `src/layer1_run_compare.ts`, `src/layer1_run_replay.ts`, `tests/layer1_run_replay.test.ts`, and their tests.

0. In `tests/layer1_run_replay.test.ts`, add `change: WireFileChange.changed` to the expected `files` entries of the `deepEqual` checks at lines 28 and 74. Package A's `change` key makes them fail. Keep `isBackupFolderLost` and `BACKUP_FOLDER_LOST_REASON` in `src/layer1_run_replay.ts`.

1. Tests:
   - `test_collectBoxPostState_lists_a_deleted_clone_file`: a file in the baseline that is gone after the run is in `deletedKeys`, with a workdir-relative key.
   - `test_collectBoxPostState_lists_a_changed_file_that_is_not_text`
   - `test_collectBoxPostState_never_lists_the_script_file_as_deleted`
   - `test_sandbox_memo_reads_an_old_entry_without_the_new_lists_as_empty`
   - `test_compareChangedFiles_reports_deleted_and_not_text_files_without_a_rating`
2. In `snapshot.ts`, `collectBoxPostState` returns `{ post: Map<string, string>; deletedKeys: string[]; notTextKeys: string[] }`:
   - `deletedKeys`: baseline paths missing from the after-run snapshot, converted to workdir keys the same way as `:82`, without the script key (`restoreScriptKey`, `:62-75`).
   - `notTextKeys`: changed paths that fail `isValidUtf8` (`:86-89`).
3. Carry both lists through `readStreamedPost` and `StreamedRun` (`src/reconstruction_script_sandbox_stream.ts:27,124`) and the sync path (`src/reconstruction_script_sandbox.ts:131`). `executeScriptAgainstState` keeps returning only `post`. Its three other callers (`src/reconstruction_script_runs.ts:120`, `src/reconstruction_git_replay.ts:78`, `src/reconstruction_script_beaconless.ts:62`) do not change.
4. In the memo (`src/reconstruction_script_sandbox_memo.ts`): add `deletedKeys` and `notTextKeys` to `SandboxOutcome` (`:10`) and to `PersistedSandboxOutcome` (`:21`). An old saved entry without them reads as two empty lists, the same as old entries without `output`. Add both to `storeSandboxOutcome` (`:36`) and its callers (`src/layer1_run_replay.ts:46`, `src/reconstruction_script_sandbox.ts:95`). `computeSandboxInputKey` does not change.
5. In `src/layer1_run_compare.ts`, `compareChangedFiles` (`:91-101`) also takes `deletedKeys` and `notTextKeys`. Each one becomes `{ path, change: WireFileChange.deleted }` or `{ path, change: WireFileChange.changedNotText }`, with no `confidence`. Keep the path rule of `:94-99`: a file outside the project is not on the wire.
6. In `createFinishedResult` (`src/layer1_run_replay.ts:50-57`), pass the two lists from the run or the memo to `compareChangedFiles`.

## Phase 3: checks and sign-off (coordinator)

Intent: prove that the feature works on real data, not only on test data.

1. Wait until no helper runs. Check with `ListAgents`.
2. From `jfred/`: `./node_modules/.bin/tsc --noEmit`. Fix only errors in this plan's files.
3. `npm run test:ci`. Fix failures in this plan's files. Report failures in other sessions' files to the user. Do not fix them.
4. Before each browser check, run `lsof -nP -iTCP:7343 -sTCP:LISTEN`. Run these one at a time: `npm run visual`, `npm run visual:layer2`, then `npm run visual:layer6-real -- --user-saw-blocked-popup`.
5. Failing check to design: the picked run `toolu_012rkdawoyX4UTJvKhwcMKG2` (`python3 audit/build_call_graph.py`) has 7 guess dots before the replay. After the replay, it has a dot only on the changed files that have a pair (`listPairChangedPaths`, `scripts/visual/layer6-real-pick.ts:105`). Read the screenshot too, not only the check output.
6. Reload test: after the layer6-real replay, reload the page and turn on the script-run box. The moved dots and their marks come back without a new replay.
7. User sign-off: the user hard-reloads and checks the new deleted and not-text marks and the drawer section "Changed, no bubble". Wait for the user.

## After the build

- Update the memory note `script-dot-means-named-not-changed.md`. The rule becomes: a dot is a guess until the run replays, then it means "changed".
- The user runs the commit with `!`. Stage only this plan's hunks with `git apply --cached`.

## Later (not in this plan)

1. The new bubble rule: a file that a JSONL file names and that is in git (at any commit) or on disk gets a bubble. Its own plan, with a mockup and user sign-off first.
2. Gap 5a: lost backup folders. "ruler gui new design 11" fixes it.
3. Gap 6: `listOtherRunWrites` (`src/layer1_run_compare.ts:54-62`) still counts other runs by the name search. Decide after the user's real tests through the Commit tool.
