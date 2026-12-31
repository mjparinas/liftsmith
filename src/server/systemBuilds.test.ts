import { readFileSync } from "node:fs";
import { afterEach, describe, expect, it, vi } from "vitest";

import { buildsCheck, countsAsBuildRun } from "./systemHealth";

const run = (sha: string, conclusion: string, title = "A change", event = "push") => ({
  status: "completed",
  conclusion,
  created_at: "2026-11-25T06:55:58Z",
  html_url: `https://github.com/x/runs/${sha}`,
  head_sha: sha,
  display_title: title,
  event,
  head_branch: "staging",
});

function github(mainRuns: object[], parentStatus: string | null, stagingRuns: object[] = [run("s", "success")]) {
  vi.stubGlobal(
    "fetch",
    vi.fn(async (url: string) => {
      const body = url.includes("/commits/main")
        ? {
            sha: "promo",
            parents: [{ sha: "oldmain" }, { sha: "staging1" }],
            commit: { message: "Promote staging to main", committer: { date: "2026-11-26T23:23:00Z" } },
          }
        : url.includes("/commits/staging1/statuses")
          ? parentStatus
            ? [{ context: "CI passed tree", state: parentStatus }]
            : []
          : url.includes("/statuses")
            ? []
            : {
                workflow_runs: url.includes("branch=main")
                  ? mainRuns
                  : url.includes("branch=staging")
                    ? stagingRuns
                    : [run("s", "success")],
              };
      return new Response(JSON.stringify(body), { status: 200, headers: { "content-type": "application/json" } });
    }),
  );
}

afterEach(() => vi.unstubAllGlobals());

describe("Builds card", () => {
  it("doesn't blame main for an old failed run once a promotion that passed on staging moved it", async () => {
    github([run("oldmain", "failure")], "success");
    const card = await buildsCheck();
    expect(card.state).toBe("ok");
    expect(card.rows.find((r) => r.label === "CI on main")?.value).toMatch(/^Passed on staging before promotion/);
  });

  it("still fails when the failed run tested main's current commit", async () => {
    github([run("promo", "failure")], "success");
    expect((await buildsCheck()).state).toBe("down");
  });

  it("still fails when nothing shows the promoted code passed", async () => {
    github([run("oldmain", "failure")], null);
    expect((await buildsCheck()).state).toBe("down");
  });

  it("doesn't treat the promotion pull request as CI on staging", async () => {
    github([run("oldmain", "success")], "success", [
      run("promo", "action_required", "Promote staging to main (2026-12-23)", "pull_request"),
      run("s", "success", "Merge pull request #962"),
    ]);
    const card = await buildsCheck();
    expect(card.state).toBe("ok");
    expect(card.rows.find((r) => r.label === "CI on staging")?.value).toMatch(/^Passed: Merge pull request #962/);
  });

  it("still fails when the staging push itself failed", async () => {
    github([run("oldmain", "success")], "success", [run("s", "failure", "Merge pull request #962")]);
    const card = await buildsCheck();
    expect(card.state).toBe("down");
    expect(card.rows.find((r) => r.label === "CI on staging")?.value).toMatch(/^Failed: Merge pull request #962/);
  });

  it("ignores cancelled, skipped, approval-waiting and staging promotion runs", () => {
    expect(countsAsBuildRun(run("s", "success"), "staging")).toBe(true);
    expect(countsAsBuildRun(run("s", "cancelled"), "staging")).toBe(false);
    expect(countsAsBuildRun(run("s", "skipped"), "")).toBe(false);
    expect(countsAsBuildRun(run("s", "action_required"), "staging")).toBe(false);
    expect(countsAsBuildRun(run("s", "failure", "Promote staging to main", "pull_request"), "staging")).toBe(false);
    expect(countsAsBuildRun(run("s", "failure", "A feature", "pull_request"), "")).toBe(true);
  });

  it("does not request a Mac for the iOS release until App Store secrets exist", () => {
    const yml = readFileSync(new URL("../../.github/workflows/release.yml", import.meta.url), "utf8");
    expect(yml).toMatch(/runs-on: ubuntu-latest/);
    expect(yml).toMatch(/if: needs\.ios-ready\.outputs\.ready == 'true'/);
    expect(yml).toMatch(/HAS_ASC: \$\{\{ secrets\.ASC_KEY_P8 != '' && secrets\.APPLE_TEAM_ID != '' \}\}/);
  });
});
