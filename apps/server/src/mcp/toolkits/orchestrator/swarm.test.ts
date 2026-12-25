import { OrchestratorMcpFailure } from "@t3tools/contracts/orchestratorMcp";
import { ProviderInstanceId } from "@t3tools/contracts/providerInstance";
import * as Effect from "effect/Effect";
import * as Schema from "effect/Schema";
import { expect, it } from "@effect/vitest";
import { launchSwarm, SwarmInput } from "./swarm.ts";

const workers = ["a", "b"].map((id) => ({
  providerInstanceId: ProviderInstanceId.make(id),
  task: "Test " + id,
}));
const input = { workers, batchId: "first" };
const eligible = new Set(["a", "b"]);

it.effect("rejects duplicate or unavailable providers before any launch", () =>
  Effect.gen(function* () {
    let starts = 0;
    for (const candidates of [[...workers, ...workers], workers]) {
      const result = yield* Effect.flip(
        launchSwarm(
          { ...input, workers: candidates },
          candidates === workers ? new Set(["a"]) : eligible,
          () => Effect.sync(() => ++starts),
        ),
      );
      expect(result.code).toBe("invalid_request");
    }
    expect(starts).toBe(0);
  }),
);

it.effect("starts worktrees concurrently and preserves successes on partial failure", () =>
  Effect.gen(function* () {
    const started: string[] = [];
    const gate = Promise.withResolvers<void>();
    const results = yield* launchSwarm(input, eligible, (request) =>
      Effect.gen(function* () {
        expect(request.isolation).toBe("worktree");
        expect(request.mode).toBe("async");
        started.push(String(request.clientRequestId));
        if (started.length === 2) gate.resolve();
        yield* Effect.promise(() => gate.promise);
        if (request.target?.providerInstanceId === "b")
          return yield* new OrchestratorMcpFailure({
            code: "provider_unavailable",
            message: "offline",
          });
        return "started";
      }),
    );
    expect(results).toEqual([
      { providerInstanceId: "a", result: "started" },
      { providerInstanceId: "b", error: "offline" },
    ]);
    expect(new Set(started).size).toBe(2);
    const again = yield* launchSwarm(input, eligible, (request) =>
      Effect.succeed(request.clientRequestId),
    );
    expect(again.map((x) => ("result" in x ? x.result : undefined))).toEqual(started);
  }),
);

const isSwarm = Schema.is(SwarmInput);
it("bounds the batch size", () => {
  for (const list of [[], Array(13).fill(workers[0])])
    expect(isSwarm({ ...input, workers: list })).toBe(false);
});
