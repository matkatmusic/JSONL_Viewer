// Split from timelinePreItem66.ts: consent params and the cached range-patch fetch.
import { fetchText, getConsentChoice } from "../app.ts";
import type { TimelineContext } from "./timelinePreItem66Context.ts";

export function buildConsentParams(project: string): URLSearchParams {
    const params = new URLSearchParams({ project });
    const choice = getConsentChoice(project);
    if (choice === "1") {
        params.set("allowScripts", "1");
    }
    if (choice === "0") {
        params.set("declined", "1");
    }
    return params;
}

export async function fetchRangePatch(context: TimelineContext, fromStep: number, toStep: number): Promise<string> {
    const key = `${fromStep}-${toStep}`;
    if (context.cachedPatch.key !== key) {
        const params = buildConsentParams(context.project);
        params.set("fromStep", String(fromStep));
        params.set("toStep", String(toStep));
        context.cachedPatch = { key, text: await fetchText(`/api/range-patch?${params}`) };
    }
    return context.cachedPatch.text;
}
